// ROOTPRINT v2 — the canonical 24-day play lines, as data.
// One source of truth: tests/playtest.mjs replays MAIN_LINE and asserts
// 9/9 + 0 blocked + 541 coins; game/src/shots.js replays the same lines
// to render the deterministic screenshots. The lines were derived from
// the v2.1 FINAL LOCK + the Gemini audit fixes and verified against the
// sim before any pixel was drawn.
//
// MAIN_LINE (9/9, 0 blocked, 541 coins):
//   Spring: Radish B1 + Pea B2/B3 from the starting seeds (free).
//   Summer: 6 beds — Basil B1/B2, Tomato B3/B4, Sunflower B5/B6.
//   Autumn: Broad Bean B1 + Pumpkin B2/B3 (compost B3 on D15).
//   Winter: Spinach B4/B5 + Leek B6/B7 (fertility-100 rested beds).
//   Sweeps water a bed AND its right neighbour, so 3 sweeps cover 6 beds.
// FAIL_LINE (shot 04): the same line through D12, then no Pumpkin is
//   ever planted — #06 misses D17, #05 misses D18, and two Spinach are
//   left to wither on D21. It proves the consequence branch is real.
export const MAIN_LINE = [
  { day: 1, do: 'plant', bed: 1, crop: 'Radish' },
  { day: 1, do: 'plant', bed: 2, crop: 'Pea' },
  { day: 1, do: 'plant', bed: 3, crop: 'Pea' },
  { day: 2, do: 'sweep', bed: 1 },
  { day: 2, do: 'sweep', bed: 3 },
  { day: 3, do: 'harvest', bed: 1 },
  { day: 3, do: 'sweep', bed: 1 },
  { day: 3, do: 'sweep', bed: 3 },
  { day: 4, do: 'harvest', bed: 2 },
  { day: 4, do: 'harvest', bed: 3 },
  { day: 4, do: 'deliver', order: 1 },
  { day: 5, do: 'deliver', order: 2 },
  { day: 7, do: 'sweep', bed: 1 },
  { day: 7, do: 'sweep', bed: 3 },
  { day: 7, do: 'sweep', bed: 5 },
  { day: 7, do: 'buy', crop: 'Basil', qty: 2 },
  { day: 7, do: 'buy', crop: 'Tomato', qty: 2 },
  { day: 7, do: 'buy', crop: 'Sunflower', qty: 2 },
  { day: 7, do: 'plant', bed: 1, crop: 'Basil' },
  { day: 7, do: 'plant', bed: 2, crop: 'Basil' },
  { day: 7, do: 'plant', bed: 3, crop: 'Tomato' },
  { day: 7, do: 'plant', bed: 4, crop: 'Tomato' },
  { day: 7, do: 'plant', bed: 5, crop: 'Sunflower' },
  { day: 7, do: 'plant', bed: 6, crop: 'Sunflower' },
  { day: 8, do: 'sweep', bed: 1 },
  { day: 8, do: 'sweep', bed: 3 },
  { day: 8, do: 'sweep', bed: 5 },
  { day: 9, do: 'harvest', bed: 1 },
  { day: 9, do: 'harvest', bed: 2 },
  { day: 9, do: 'sweep', bed: 3 },
  { day: 9, do: 'sweep', bed: 5 },
  { day: 10, do: 'harvest', bed: 3 },
  { day: 10, do: 'harvest', bed: 4 },
  { day: 10, do: 'sweep', bed: 5 },
  { day: 11, do: 'harvest', bed: 5 },
  { day: 11, do: 'harvest', bed: 6 },
  { day: 11, do: 'deliver', order: 3 },
  { day: 11, do: 'deliver', order: 4 },
  { day: 12, do: 'sell', crop: 'Tomato', qty: 1 },
  { day: 13, do: 'sweep', bed: 1 },
  { day: 13, do: 'sweep', bed: 3 },
  { day: 13, do: 'buy', crop: 'Broad Bean', qty: 1 },
  { day: 13, do: 'buy', crop: 'Pumpkin', qty: 2 },
  { day: 13, do: 'plant', bed: 1, crop: 'Broad Bean' },
  { day: 13, do: 'plant', bed: 2, crop: 'Pumpkin' },
  { day: 13, do: 'plant', bed: 3, crop: 'Pumpkin' },
  { day: 14, do: 'sweep', bed: 1 },
  { day: 14, do: 'sweep', bed: 3 },
  { day: 15, do: 'compost', bed: 3 },
  { day: 15, do: 'sweep', bed: 1 },
  { day: 15, do: 'sweep', bed: 3 },
  { day: 16, do: 'harvest', bed: 1 },
  { day: 16, do: 'sweep', bed: 1 },
  { day: 16, do: 'sweep', bed: 3 },
  { day: 17, do: 'harvest', bed: 2 },
  { day: 17, do: 'harvest', bed: 3 },
  { day: 17, do: 'deliver', order: 6 },
  { day: 17, do: 'deliver', order: 5 },
  { day: 19, do: 'sweep', bed: 4 },
  { day: 19, do: 'sweep', bed: 5 },
  { day: 19, do: 'sweep', bed: 6 },
  { day: 19, do: 'buy', crop: 'Spinach', qty: 2 },
  { day: 19, do: 'buy', crop: 'Leek', qty: 2 },
  { day: 19, do: 'plant', bed: 4, crop: 'Spinach' },
  { day: 19, do: 'plant', bed: 5, crop: 'Spinach' },
  { day: 19, do: 'plant', bed: 6, crop: 'Leek' },
  { day: 19, do: 'plant', bed: 7, crop: 'Leek' },
  { day: 20, do: 'sweep', bed: 4 },
  { day: 20, do: 'sweep', bed: 5 },
  { day: 20, do: 'sweep', bed: 6 },
  { day: 21, do: 'harvest', bed: 4 },
  { day: 21, do: 'harvest', bed: 5 },
  { day: 21, do: 'sweep', bed: 6 },
  { day: 22, do: 'harvest', bed: 6 },
  { day: 22, do: 'harvest', bed: 7 },
  { day: 22, do: 'deliver', order: 8 },
  { day: 23, do: 'deliver', order: 7 },
  { day: 24, do: 'deliver', order: 9 },
  { day: 24, do: 'sell', crop: 'Leek', qty: 1 },
];

export const FAIL_LINE = [
  ...MAIN_LINE.filter((a) => a.day <= 12),
  { day: 13, do: 'sweep', bed: 1 },
  { day: 13, do: 'buy', crop: 'Broad Bean', qty: 1 },
  { day: 13, do: 'plant', bed: 1, crop: 'Broad Bean' },
  { day: 14, do: 'sweep', bed: 1 },
  { day: 15, do: 'sweep', bed: 1 },
  { day: 16, do: 'harvest', bed: 1 },
  // D17: #06 MISSES (no Pumpkin). D18: #05 MISSES (no Pumpkin).
  { day: 19, do: 'sweep', bed: 1 },
  { day: 19, do: 'buy', crop: 'Spinach', qty: 2 },
  { day: 19, do: 'plant', bed: 1, crop: 'Spinach' },
  { day: 19, do: 'plant', bed: 2, crop: 'Spinach' },
  { day: 20, do: 'sweep', bed: 1 },
  // D21: the Spinach is ripe and left unharvested — it withers at End Day.
];

// Replay a line against a fresh state. Returns the state. Throws on the
// first action that fails, naming the day and the action, so a broken line
// is loud instead of silently wrong.
import { newGame } from './state.js';
import { plant, sweep, compost, buySeed, harvest, sell, deliver, endDay } from './sim.js';

export function playLine(line, state = newGame()) {
  // Orders open on their opens day; D1 orders open at campaign start.
  for (const o of [1]) state.orders[o] = 'open';
  for (const action of line) {
    while (state.day < action.day) {
      const r = endDay(state);
      if (!r.ok) throw new Error(`endDay failed on day ${state.day}: ${r.reason}`);
    }
    if (state.day !== action.day) throw new Error(`line desync: at day ${state.day}, action wants ${action.day}`);
    let r;
    switch (action.do) {
      case 'plant': r = plant(state, action.bed, action.crop); break;
      case 'sweep': r = sweep(state, action.bed); break;
      case 'compost': r = compost(state, action.bed); break;
      case 'buy': r = buySeed(state, action.crop, action.qty); break;
      case 'harvest': r = harvest(state, action.bed); break;
      case 'sell': r = sell(state, action.crop, action.qty); break;
      case 'deliver': r = deliver(state, action.order); break;
      default: throw new Error(`unknown action ${action.do}`);
    }
    if (!r.ok) throw new Error(`D${action.day} ${action.do} ${JSON.stringify(action)} failed: ${r.reason}`);
  }
  // Finish the campaign (or the line's last day).
  while (!state.over && state.day <= 24) endDay(state);
  return state;
}

// Replay only up to (and including) the End Day of `day`, for screenshots:
// the returned state is the morning of day+1, labelled as `day` (the day
// just completed) by the frozen renderer via ui.dayLabel.
export function playToDay(line, day, state = newGame()) {
  for (const o of [1]) state.orders[o] = 'open';
  for (const action of line) {
    if (action.day > day) break;
    while (state.day < action.day) endDay(state);
    let r;
    switch (action.do) {
      case 'plant': r = plant(state, action.bed, action.crop); break;
      case 'sweep': r = sweep(state, action.bed); break;
      case 'compost': r = compost(state, action.bed); break;
      case 'buy': r = buySeed(state, action.crop, action.qty); break;
      case 'harvest': r = harvest(state, action.bed); break;
      case 'sell': r = sell(state, action.crop, action.qty); break;
      case 'deliver': r = deliver(state, action.order); break;
      default: throw new Error(`unknown action ${action.do}`);
    }
    if (!r.ok) throw new Error(`D${action.day} ${action.do} failed: ${r.reason}`);
  }
  while (state.day <= day) endDay(state);
  return state;
}
