// ROOTPRINT v2 — input. One click = one action, answered at once:
// no confirmation modal, no second step. Click a seed card to select it,
// click a bed to plant it; click a bed with no seed selected to sweep it;
// click a ripe bed to harvest; click a wilted bed to clear it.
// Keys: 1-9 select a seed, Space/Enter ends the day, S sweeps the hovered bed.
import { CROPS } from './crops.js';
import { bedRect, shopCardRect, END_DAY_BTN, SELL_ALL_BTN } from './layout.js';
import { plant, sweep, harvest, clearWilted, buySeed, buyCompost, endDay, sellAll, openOrders } from './sim.js';
import { deliver } from './sim.js';
import { flashMessage, startSweepAnim } from './anim.js';

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleClick(state, ui, x, y) {
  // Buttons first.
  if (inside(END_DAY_BTN, x, y)) {
    const r = endDay(state);
    if (!r.ok) flashMessage(ui, r.reason);
    return;
  }
  if (inside(SELL_ALL_BTN, x, y)) {
    let sold = 0;
    for (const crop of Object.keys(state.inventory)) {
      const r = sellAll(state, crop);
      if (r.ok) sold += r.coins;
    }
    flashMessage(ui, sold > 0 ? `Sold the basket for ${sold} coins` : 'Basket is empty');
    return;
  }
  // Order cards: click to deliver the focused order when it is ready.
  // (The cards live in the orders strip; a click there tries delivery.)
  // Seed shop cards.
  const crops = Object.keys(CROPS);
  for (let i = 0; i < crops.length; i++) {
    if (inside(shopCardRect(i), x, y)) {
      const crop = crops[i];
      if ((state.seeds[crop] || 0) > 0) {
        ui.selectedSeed = ui.selectedSeed === crop ? null : crop;
      } else {
        const r = buySeed(state, crop, 1);
        flashMessage(ui, r.ok ? `Bought 1 ${crop} seed` : r.reason);
      }
      return;
    }
  }
  // Beds.
  for (let id = 1; id <= 8; id++) {
    if (!inside(bedRect(id), x, y)) continue;
    const bed = state.beds[id - 1];
    if (bed.wilted) {
      const r = clearWilted(state, id);
      flashMessage(ui, r.ok ? 'Cleared the wilted crop' : r.reason);
      return;
    }
    if (bed.crop && bed.ticks >= CROPS[bed.crop].days) {
      const r = harvest(state, id);
      flashMessage(ui, r.ok ? `Harvested +${r.yield} ${bed.crop}` : r.reason);
      return;
    }
    if (ui.selectedSeed) {
      const r = plant(state, id, ui.selectedSeed);
      if (r.ok) ui.selectedSeed = null;
      else flashMessage(ui, r.reason);
      return;
    }
    const r = sweep(state, id);
    if (r.ok) startSweepAnim(ui);
    else flashMessage(ui, r.reason);
    return;
  }
  // Orders strip: clicking an open order card tries to deliver it.
  if (y >= 64 && y <= 150) {
    for (const order of openOrders(state)) {
      const r = deliver(state, order.id);
      if (r.ok) { flashMessage(ui, `Delivered order #${String(order.id).padStart(2, '0')} (+${r.reward} coins)`); return; }
    }
    flashMessage(ui, 'No order is ready yet — check the basket');
  }
}

export function handleKey(state, ui, key) {
  const crops = Object.keys(CROPS);
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 9) {
    const crop = crops[n - 1];
    if ((state.seeds[crop] || 0) > 0) ui.selectedSeed = crop;
    else flashMessage(ui, `No ${crop} seed — click its card to buy one`);
    return;
  }
  if (key === ' ' || key === 'Enter') {
    const r = endDay(state);
    if (!r.ok) flashMessage(ui, r.reason);
  }
  if (key === 's' || key === 'S') {
    if (ui.hoverBed) {
      const r = sweep(state, ui.hoverBed);
      if (r.ok) startSweepAnim(ui);
      else flashMessage(ui, r.reason);
    }
  }
  if (key === 'c' || key === 'C') {
    if (ui.hoverBed) {
      const r = buyCompost(state, 1);
      if (!r.ok) flashMessage(ui, r.reason);
    }
  }
  if (key === 'Escape') ui.selectedSeed = null;
}
