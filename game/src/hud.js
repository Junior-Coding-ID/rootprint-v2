// ROOTPRINT v2 — HUD: top bar, order cards, market ticker, seed shop,
// basket, buttons, results overlay. All text is drawn, so the screenshots
// carry the same information the player sees.
import { CROPS, seasonOf } from './crops.js';
import { inSeasonPrice, sellPrice } from './prices.js';
import { ORDERS, orderById, effectiveReward, orderUnits } from './orders.js';
import { openOrders, orderProgress } from './sim.js';
import { STRINGS } from './strings.js';
import { W, TOP_BAR, ORDER_CARDS, TICKER, SHOP, shopCardRect, END_DAY_BTN, SELL_ALL_BTN } from './layout.js';

const INK = '#2b2417';
const PARCHMENT = '#f2e7c9';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}

function drawTopBar(ctx, state, ui) {
  const season = seasonOf(state.day);
  const dayShown = ui.dayLabel ?? state.day;
  ctx.fillStyle = 'rgba(43,36,23,0.92)';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7c9';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('ROOTPRINT', 24, 42);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${season.name.toUpperCase()} · DAY ${dayShown}/24 · ${24 - dayShown} DAYS LEFT`, W / 2, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`${state.coins} COINS`, W - 24, 30);
  ctx.fillStyle = '#9ecfff';
  ctx.font = 'bold 15px sans-serif';
  const sub = state.trophy
    ? `SWEEPS ${state.sweepsLeft}/3 · COMPOST ${state.compost} · ★ GOLDEN CAN`
    : `SWEEPS ${state.sweepsLeft}/3 · COMPOST ${state.compost}`;
  ctx.fillText(sub, W - 24, 54);
}

function drawOrderCard(ctx, state, order, rect, focused, mode) {
  const progress = orderProgress(state, order);
  const reward = effectiveReward(order, state.missed);
  const cracked = reward < order.reward;
  ctx.fillStyle = mode === 'soon' ? '#e8dcc0' : focused ? '#fff6dd' : '#f7efda';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
  ctx.strokeStyle = mode === 'done' ? '#1d5c2e' : focused ? '#c9a227' : 'rgba(43,36,23,0.3)';
  ctx.lineWidth = focused || mode === 'done' ? 2.5 : 1;
  ctx.stroke();
  const items = Object.entries(order.items).map(([c, q]) => `${q} ${c}`).join(' + ');
  // Line 1: id + customer, reward right.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`#${String(order.id).padStart(2, '0')} ${order.customer.toUpperCase()}`, rect.x + 12, rect.y + 20);
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = mode === 'done' ? '#1d5c2e' : '#1d5c2e';
  ctx.fillText(mode === 'done' ? `✓ +${reward}` : `+${reward}`, rect.x + rect.w - 12, rect.y + 20);
  // Line 2: the items, small enough to fit the narrow card.
  ctx.textAlign = 'left';
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#5a4a2f';
  ctx.fillText(items, rect.x + 12, rect.y + 38);
  // Line 3: deadline/progress left, status tag right.
  ctx.font = '11px sans-serif';
  const left = mode === 'done' ? 'DELIVERED'
    : mode === 'soon' ? `OPENS DAY ${order.opens}`
    : `DUE DAY ${order.deadline} · ${progress.have}/${progress.want} in basket`;
  ctx.fillStyle = '#5a4a2f';
  ctx.fillText(left, rect.x + 12, rect.y + 54);
  const tag = mode === 'done' ? (order.trophy ? '★ TROPHY' : 'DONE')
    : mode === 'soon' ? 'SOON'
    : cracked ? 'SEAL −4' : order.trophy ? '★ TROPHY' : 'REWARD';
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = cracked && mode === 'open' ? '#b3261e' : '#8a6d3b';
  ctx.fillText(tag, rect.x + rect.w - 12, rect.y + 54);
  // Progress bar.
  ctx.fillStyle = 'rgba(43,36,23,0.15)';
  roundRect(ctx, rect.x + 12, rect.y + rect.h - 8, rect.w - 24, 5, 2); ctx.fill();
  const frac = mode === 'done' ? 1 : progress.want ? progress.have / progress.want : 0;
  if (frac > 0) {
    ctx.fillStyle = mode === 'done' ? '#1d5c2e' : '#2f5d3a';
    roundRect(ctx, rect.x + 12, rect.y + rect.h - 8, (rect.w - 24) * frac, 5, 2); ctx.fill();
  }
}

function drawOrdersBar(ctx, state) {
  ctx.fillStyle = 'rgba(242,231,201,0.85)';
  ctx.fillRect(0, 64, W, 86);
  // Fill the strip: open orders first, then the most recent done ones,
  // then the next upcoming order — the strip is never empty.
  const cards = [];
  for (const o of openOrders(state)) cards.push({ order: o, mode: 'open' });
  const done = ORDERS.filter((o) => state.orders[o.id] === 'done')
    .sort((a, b) => state.delivered.indexOf(b.id) - state.delivered.indexOf(a.id));
  for (const o of done) if (cards.length < 3) cards.push({ order: o, mode: 'done' });
  if (cards.length < 3) {
    const upcoming = ORDERS.filter((o) => !state.orders[o.id]).sort((a, b) => a.opens - b.opens)[0];
    if (upcoming) cards.push({ order: upcoming, mode: 'soon' });
  }
  cards.slice(0, 3).forEach(({ order, mode }, i) => {
    drawOrderCard(ctx, state, order, ORDER_CARDS[i], mode === 'open' && i === 0, mode);
  });
  // Market ticker: the three in-season crops and their price today.
  ctx.fillStyle = '#fff6dd';
  roundRect(ctx, TICKER.x, TICKER.y, TICKER.w, TICKER.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(43,36,23,0.3)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('MARKET TODAY', TICKER.x + 12, TICKER.y + 20);
  ctx.font = '13px sans-serif';
  const season = seasonOf(state.day).name;
  const inSeason = Object.keys(CROPS).filter((c) => CROPS[c].season === season);
  ctx.fillText(inSeason.map((c) => `${c} ${sellPrice(c, state.day)}c`).join(' · '), TICKER.x + 12, TICKER.y + 42);
  ctx.fillStyle = '#5a4a2f';
  ctx.fillText('orders pay MORE than market', TICKER.x + 12, TICKER.y + 60);
}

function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = 'rgba(43,36,23,0.92)';
  ctx.fillRect(0, 622, W, 178);
  // Seed shop.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7c9';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(STRINGS.shop, 24, 636);
  const season = seasonOf(state.day).name;
  Object.keys(CROPS).forEach((crop, i) => {
    const r = shopCardRect(i);
    const c = CROPS[crop];
    const owned = state.seeds[crop] || 0;
    const selected = ui.selectedSeed === crop;
    const inSeason = c.season === season;
    ctx.fillStyle = selected ? '#ffe9a8' : inSeason ? '#fff6dd' : '#e8dcc0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#c9a227' : 'rgba(43,36,23,0.25)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(crop.toUpperCase(), r.x + r.w / 2, r.y + 18);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#5a4a2f';
    ctx.fillText(`${c.season} · ${c.days}d · ${c.yield}x`, r.x + r.w / 2, r.y + 36);
    ctx.fillText(`seed ${c.seed}c · sells ${inSeasonPrice(crop)}c`, r.x + r.w / 2, r.y + 52);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = owned > 0 ? '#1d5c2e' : '#b3261e';
    ctx.fillText(`OWN ${owned}`, r.x + r.w / 2, r.y + 72);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#8a6d3b';
    ctx.fillText(owned > 0 ? 'click, then a bed' : 'click to buy', r.x + r.w / 2, r.y + 90);
    if (!inSeason) {
      ctx.fillStyle = '#b3261e';
      ctx.fillText('OUT OF SEASON', r.x + r.w / 2, r.y + 106);
    }
  });
  // Basket.
  const basketX = 24 + 9 * (96 + 8) + 16;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7c9';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(STRINGS.basket, basketX, 636);
  ctx.font = '12px sans-serif';
  const items = Object.entries(state.inventory).filter(([, q]) => q > 0);
  if (items.length === 0) {
    ctx.fillStyle = '#d9c48a';
    ctx.fillText('empty — harvest to fill it', basketX, 660);
  } else {
    items.slice(0, 4).forEach(([crop, qty], i) => {
      ctx.fillStyle = '#f2e7c9';
      ctx.fillText(`${crop} x${qty} (${sellPrice(crop, state.day)}c)`, basketX, 660 + i * 18);
    });
  }
  ctx.fillStyle = '#d9c48a';
  ctx.fillText(STRINGS.help, 24, 788);
  // Buttons.
  for (const [btn, label, sub] of [
    [END_DAY_BTN, STRINGS.endDay, `DAY ${state.day} → ${state.day + 1}`],
    [SELL_ALL_BTN, STRINGS.sellAll, 'sell the basket now'],
  ]) {
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + 24);
    ctx.font = '11px sans-serif';
    ctx.fillText(sub, btn.x + btn.w / 2, btn.y + 42);
  }
}

function drawResults(ctx, state) {
  ctx.fillStyle = 'rgba(43,36,23,0.75)';
  ctx.fillRect(0, 0, W, 800);
  ctx.fillStyle = PARCHMENT;
  roundRect(ctx, 340, 180, 600, 440, 18); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('HARVEST COMPLETE', 640, 240);
  ctx.font = '20px sans-serif';
  ctx.fillText(`${state.delivered.length}/9 orders delivered`, 640, 280);
  ctx.fillText(`${state.coins} coins earned`, 640, 312);
  ctx.fillText(state.trophy ? '★ GOLDEN WATERING CAN EARNED' : 'No trophy this season', 640, 344);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#5a4a2f';
  ctx.fillText(`Planted ${state.stats.planted} · Harvested ${state.stats.harvested} · Sweeps ${state.stats.swept}`, 640, 390);
  ctx.fillText(`Blocked ticks ${state.stats.blockedTicks} · Compost used ${state.stats.compostUsed}`, 640, 414);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = state.delivered.length === 9 ? '#1d5c2e' : '#b3261e';
  ctx.fillText(state.delivered.length === 9 ? 'A PERFECT SEASON — EVERY ORDER ON TIME'
    : 'Some orders were missed. The garden remembers.', 640, 470);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#5a4a2f';
  ctx.fillText('Refresh to plant a new season.', 640, 560);
}

export function drawHud(ctx, state, ui) {
  drawTopBar(ctx, state, ui);
  drawOrdersBar(ctx, state);
  drawBottomBar(ctx, state, ui);
  if (state.over) drawResults(ctx, state);
}
