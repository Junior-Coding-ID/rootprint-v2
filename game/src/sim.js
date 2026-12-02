// ROOTPRINT v2 — pure simulation. No DOM, no canvas, no network: the same
// module runs in the browser game and in the Node playtest, so the gates
// prove the game you play is the game that was tested.
//
// THE 10-STEP DAILY RESOLUTION (locked; the playtest replays it exactly):
//  1. Dawn: season-change wither is applied at the previous End Day (step 8),
//     so a new day starts with sweeps refilled and newly-opened orders.
//  2. Player acts (plant / sweep / compost / harvest / sell / deliver) in
//     any order; every action answers at once, no confirmation modal.
//  3. Planting applies growth tick 1 at once, so a crop planted today can
//     ripen and be harvested the same day its last tick lands.
//  4. End Day: one growth tick for every crop planted on an earlier day
//     whose bed holds moisture >= 40% and fertility >= 25%; a tick that
//     cannot pay is BLOCKED (the crop waits, nothing is spent).
//  5. Ripe crops past their 2-day harvest window wither (WILTED).
//  6. Orders whose deadline is today and are still open become MISSED:
//     reward lost, the customer's trust seal cracks (next order -4), and
//     any ripe target crop of that order withers on the spot.
//  7. Evaporation: every bed loses the season's rate of moisture.
//  8. Empty beds rest (+10 fertility); the season turns at dawn, and any
//     crop out of season withers, ripe or not.
//  9. Day + 1; sweeps refill to 3; orders whose opens day arrived open.
// 10. Campaign ends after End Day 24; the results screen shows the line.
import { CROPS, tickCost, seasonOf, SEASONS } from './crops.js';
import { sellPrice } from './prices.js';
import { ORDERS, orderById, effectiveReward } from './orders.js';

export const SWEEPS_PER_DAY = 3;
export const SWEEP_BONUS = 45;
export const MOISTURE_MIN = 40;
export const FERTILITY_MIN = 25;
export const COMPOST_BONUS = 30;
export const COMPOST_PRICE = 6;
export const LEGUME_BONUS = 18;
export const REST_BONUS = 10;
export const HARVEST_WINDOW_DAYS = 2;
export const ROOTPRINT_SURCHARGE = 6;

function log(state, text) {
  state.log.push({ day: state.day, text });
}

function bedOf(state, bedId) {
  return state.beds.find((b) => b.id === bedId);
}

function growthCost(bed, cropName) {
  const base = tickCost(cropName);
  const same = bed.memory && bed.memory === CROPS[cropName].family;
  return base + (same ? ROOTPRINT_SURCHARGE : 0);
}

// One growth tick for a bed, at End Day. Returns 'grew' | 'ripe' | 'blocked' | 'none'.
export function growthTick(state, bed) {
  if (!bed.crop) return 'none';
  const crop = CROPS[bed.crop];
  if (bed.ticks >= crop.days) return 'none';
  if (bed.moisture < MOISTURE_MIN || bed.fertility < FERTILITY_MIN) {
    state.stats.blockedTicks += 1;
    return 'blocked';
  }
  bed.fertility -= growthCost(bed, bed.crop);
  bed.ticks += 1;
  if (bed.ticks >= crop.days) {
    bed.ripeDay = state.day;
    return 'ripe';
  }
  return 'grew';
}

export function plant(state, bedId, cropName) {
  const bed = bedOf(state, bedId);
  const crop = CROPS[cropName];
  if (!bed || !crop) return { ok: false, reason: 'no such bed or crop' };
  if (bed.crop) return { ok: false, reason: 'bed is occupied' };
  if ((state.seeds[cropName] || 0) < 1) return { ok: false, reason: 'no seed — buy one first' };
  if (bed.moisture < MOISTURE_MIN) return { ok: false, reason: 'TOO DRY — sweep this bed first' };
  if (bed.fertility < FERTILITY_MIN) return { ok: false, reason: 'POOR SOIL — compost this bed first' };
  state.seeds[cropName] -= 1;
  bed.crop = cropName;
  bed.ticks = 0;
  bed.plantedDay = state.day;
  bed.ripeDay = 0;
  bed.wilted = false;
  // Tick 1 lands at planting: a crop planted today counts its first day now.
  bed.fertility -= growthCost(bed, cropName);
  bed.ticks = 1;
  if (bed.ticks >= crop.days) bed.ripeDay = state.day;
  state.stats.planted += 1;
  const warn = crop.season !== seasonOf(state.day).name
    ? ` — dies when ${seasonOf(state.day).name} ends`
    : '';
  log(state, `Planted ${cropName} in bed ${bedId}${warn}`);
  return { ok: true };
}

export function sweep(state, bedId) {
  if (state.sweepsLeft < 1) return { ok: false, reason: 'no sweeps left today' };
  const bed = bedOf(state, bedId);
  if (!bed) return { ok: false, reason: 'no such bed' };
  state.sweepsLeft -= 1;
  state.stats.swept += 1;
  const row = bedId <= 4 ? [1, 2, 3, 4] : [5, 6, 7, 8];
  const idx = row.indexOf(bedId);
  const targets = [bedId];
  if (idx + 1 < row.length) targets.push(row[idx + 1]);
  for (const id of targets) {
    const b = bedOf(state, id);
    b.moisture = Math.min(100, b.moisture + SWEEP_BONUS);
  }
  log(state, `Water Sweep on bed${targets.length > 1 ? 's' : ''} ${targets.join(' + ')} (+${SWEEP_BONUS}% moisture)`);
  return { ok: true, beds: targets };
}

export function compost(state, bedId) {
  const bed = bedOf(state, bedId);
  if (!bed) return { ok: false, reason: 'no such bed' };
  if (state.compost < 1) return { ok: false, reason: 'no compost — buy some first' };
  state.compost -= 1;
  state.stats.compostUsed += 1;
  bed.fertility = Math.min(100, bed.fertility + COMPOST_BONUS);
  log(state, `Compost on bed ${bedId} (+${COMPOST_BONUS} fertility)`);
  return { ok: true };
}

export function buySeed(state, cropName, qty = 1) {
  const crop = CROPS[cropName];
  if (!crop) return { ok: false, reason: 'no such crop' };
  const cost = crop.seed * qty;
  if (state.coins < cost) return { ok: false, reason: `need ${cost} coins` };
  state.coins -= cost;
  state.seeds[cropName] = (state.seeds[cropName] || 0) + qty;
  return { ok: true };
}

export function buyCompost(state, qty = 1) {
  const cost = COMPOST_PRICE * qty;
  if (state.coins < cost) return { ok: false, reason: `need ${cost} coins` };
  state.coins -= cost;
  state.compost += qty;
  return { ok: true };
}

export function harvest(state, bedId) {
  const bed = bedOf(state, bedId);
  if (!bed || !bed.crop) return { ok: false, reason: 'nothing to harvest' };
  if (bed.wilted) return { ok: false, reason: 'wilted — clear it first' };
  const crop = CROPS[bed.crop];
  if (bed.ticks < crop.days) return { ok: false, reason: `not ripe yet (${bed.ticks}/${crop.days})` };
  if (state.day > bed.ripeDay + HARVEST_WINDOW_DAYS - 1) {
    return { ok: false, reason: 'harvest window passed — it withered' };
  }
  const cropName = bed.crop;
  state.inventory[cropName] = (state.inventory[cropName] || 0) + crop.yield;
  if (crop.family === 'Legume') bed.fertility = Math.min(100, bed.fertility + LEGUME_BONUS);
  bed.memory = crop.family;
  bed.crop = null;
  bed.ticks = 0;
  bed.plantedDay = 0;
  bed.ripeDay = 0;
  state.stats.harvested += 1;
  log(state, `Harvested bed ${bedId} (+${crop.yield} ${cropName})`);
  return { ok: true, yield: crop.yield };
}

export function clearWilted(state, bedId) {
  const bed = bedOf(state, bedId);
  if (!bed || !bed.wilted) return { ok: false, reason: 'nothing wilted here' };
  const crop = CROPS[bed.crop];
  const cropName = bed.crop;
  bed.memory = crop.family;
  bed.crop = null;
  bed.ticks = 0;
  bed.plantedDay = 0;
  bed.ripeDay = 0;
  bed.wilted = false;
  log(state, `Cleared wilted ${cropName} from bed ${bedId}`);
  return { ok: true };
}

export function sell(state, cropName, qty = 1) {
  const have = state.inventory[cropName] || 0;
  if (have < qty) return { ok: false, reason: `only ${have} ${cropName} in the basket` };
  const price = sellPrice(cropName, state.day);
  state.inventory[cropName] -= qty;
  state.coins += price * qty;
  log(state, `Sold ${qty} ${cropName} for ${price * qty} coins`);
  return { ok: true, coins: price * qty };
}

export function sellAll(state, cropName) {
  return sell(state, cropName, state.inventory[cropName] || 0);
}

export function canDeliver(state, orderId) {
  const order = orderById(orderId);
  if (!order) return { ok: false, reason: 'no such order' };
  if (state.orders[orderId] !== 'open') return { ok: false, reason: 'order is not open' };
  for (const [crop, qty] of Object.entries(order.items)) {
    if ((state.inventory[crop] || 0) < qty) return { ok: false, reason: `need ${qty} ${crop}` };
  }
  return { ok: true };
}

export function deliver(state, orderId) {
  const check = canDeliver(state, orderId);
  if (!check.ok) return check;
  const order = orderById(orderId);
  for (const [crop, qty] of Object.entries(order.items)) state.inventory[crop] -= qty;
  const reward = effectiveReward(order, state.missed);
  state.coins += reward;
  state.orders[orderId] = 'done';
  state.delivered.push(orderId);
  if (order.trophy) state.trophy = true;
  log(state, `Delivered order #${String(orderId).padStart(2, '0')} (+${reward} coins${order.trophy ? ' + Golden Watering Can' : ''})`);
  return { ok: true, reward, trophy: !!order.trophy };
}

function witherBed(state, bed, why) {
  if (!bed.crop || bed.wilted) return;
  bed.wilted = true;
  log(state, `${bed.crop} in bed ${bed.id} withered (${why})`);
}

// End the day: steps 4-10 of the daily resolution.
export function endDay(state) {
  if (state.over) return { ok: false, reason: 'campaign is over' };
  const today = state.day;
  const season = seasonOf(today);

  // Step 4 — growth ticks for crops planted on an earlier day.
  for (const bed of state.beds) {
    if (bed.crop && bed.plantedDay < today) growthTick(state, bed);
  }
  // Step 5 — ripe crops past their 2-day harvest window wither: a crop
  // ripe on day R may be harvested on R or R+1; at End Day R+1 it withers.
  for (const bed of state.beds) {
    if (bed.crop && !bed.wilted && bed.ticks >= CROPS[bed.crop].days
      && today >= bed.ripeDay + HARVEST_WINDOW_DAYS - 1) {
      witherBed(state, bed, 'harvest window passed');
    }
  }
  // Step 6 — open orders whose deadline is today become MISSED.
  for (const order of ORDERS) {
    if (order.deadline === today && state.orders[order.id] === 'open') {
      state.orders[order.id] = 'missed';
      state.missed.add(order.id);
      log(state, `Order #${String(order.id).padStart(2, '0')} MISSED — reward lost, trust seal cracked`);
      for (const bed of state.beds) {
        if (bed.crop && !bed.wilted && bed.ticks >= CROPS[bed.crop].days
          && order.items[bed.crop]) {
          witherBed(state, bed, `order #${String(order.id).padStart(2, '0')} failed`);
        }
      }
    }
  }
  // Step 7 — evaporation.
  for (const bed of state.beds) bed.moisture = Math.max(0, bed.moisture - season.evaporation);
  // Step 8 — empty beds rest; the season turns at dawn.
  for (const bed of state.beds) {
    if (!bed.crop) bed.fertility = Math.min(100, bed.fertility + REST_BONUS);
  }
  const nextDay = today + 1;
  if (nextDay <= 24) {
    const nextSeason = seasonOf(nextDay);
    if (nextSeason.name !== season.name) {
      for (const bed of state.beds) {
        if (bed.crop && CROPS[bed.crop].season !== nextSeason.name) {
          witherBed(state, bed, `${season.name} ended`);
        }
      }
      log(state, `${nextSeason.name} begins — out-of-season crops withered`);
    }
  }
  // Step 9 — new day: sweeps refill, orders open.
  state.day = nextDay;
  state.sweepsLeft = SWEEPS_PER_DAY;
  for (const order of ORDERS) {
    if (order.opens === nextDay && !state.orders[order.id]) state.orders[order.id] = 'open';
  }
  if (nextDay > 24) {
    state.over = true;
    log(state, `Campaign over — ${state.delivered.length}/9 orders delivered, ${state.coins} coins`);
  }
  return { ok: true, day: state.day };
}

// Orders visible right now (open), soonest deadline first.
export function openOrders(state) {
  return ORDERS.filter((o) => state.orders[o.id] === 'open')
    .sort((a, b) => a.deadline - b.deadline);
}

// Progress of an order against the basket: delivered units / wanted units.
export function orderProgress(state, order) {
  let have = 0;
  let want = 0;
  for (const [crop, qty] of Object.entries(order.items)) {
    want += qty;
    have += Math.min(state.inventory[crop] || 0, qty);
  }
  return { have, want };
}
