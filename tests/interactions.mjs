// ROOTPRINT v2 — G13 fault injection + K3 interaction evidence.
// G13: three missed-sweep cases must still be solvable (the campaign
// recovers to 9/9 with 0 blocked ticks):
//   (a) skip ALL D2 sweeps — recover by sweeping on D3 morning;
//   (b) try to plant into dry beds on D7 — refused, then sweep, then plant;
//   (c) skip the D15 compost on B3 — recover by composting on D16 morning.
// K3: every action answers at once (synchronous, < 350 ms), no modal
// anywhere in the UI code, and End Day is a single action.
// Run: node tests/interactions.mjs   (exit 0 = pass, 1 = fail)
import { readFileSync } from 'node:fs';
import { newGame } from '../game/src/state.js';
import { MAIN_LINE, playLine } from '../game/src/line.js';
import { plant, sweep, compost, endDay, harvest, deliver, buySeed, sell } from '../game/src/sim.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
}

// ---- K3: actions answer at once ---------------------------------------
{
  const state = newGame();
  state.orders[1] = 'open';
  const t0 = performance.now();
  for (let i = 0; i < 1000; i++) {
    const s = newGame();
    s.orders[1] = 'open';
    plant(s, 1, 'Radish');
    sweep(s, 1);
    endDay(s);
  }
  const t1 = performance.now();
  const perAction = (t1 - t0) / 3000;
  check('K3 actions answer at once (< 350 ms each)', perAction < 350, `${perAction.toFixed(3)} ms/action over 3000 actions`);
}
{
  // No modal anywhere in the UI code: no confirm()/alert()/prompt()/modal.
  const code = ['game/src/input.js', 'game/src/main.js', 'game/src/hud.js', 'game/src/render.js']
    .map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n');
  const bad = ['confirm(', 'alert(', 'prompt(', 'showModal'].filter((w) => code.includes(w));
  check('K3 no modal in the UI code', bad.length === 0, bad.join(', ') || 'none found');
}
{
  // End Day is one action: a single call moves the day by exactly 1.
  const state = newGame();
  state.orders[1] = 'open';
  const before = state.day;
  endDay(state);
  check('K3 End Day is one action', state.day === before + 1, `day ${before} -> ${state.day}`);
}

// ---- G13 fault injection ----------------------------------------------
{
  // (a) Skip all D2 sweeps; sweep on D3 morning instead.
  const variant = MAIN_LINE.filter((a) => !(a.day === 2 && a.do === 'sweep'));
  const state = playLine(variant);
  check('G13(a) missed D2 sweeps still 9/9', state.delivered.length === 9, `${state.delivered.length}/9`);
  check('G13(a) missed D2 sweeps, 0 blocked', state.stats.blockedTicks === 0, `${state.stats.blockedTicks}`);
  check('G13(a) missed D2 sweeps, 541 coins', state.coins === 541, `${state.coins}`);
}
{
  // (b) Plant into a dry bed on D7: refused, then sweep, then plant.
  const state = newGame();
  state.orders[1] = 'open';
  // Replay the line up to D7 morning (all actions with day < 7).
  const prefix = MAIN_LINE.filter((a) => a.day < 7);
  const p = plant, sw = sweep, hv = harvest, dl = deliver, buy = buySeed, ed = endDay;
  for (const a of prefix) {
    while (state.day < a.day) ed(state);
    if (a.do === 'plant') p(state, a.bed, a.crop);
    else if (a.do === 'sweep') sw(state, a.bed);
    else if (a.do === 'harvest') hv(state, a.bed);
    else if (a.do === 'deliver') dl(state, a.order);
    else if (a.do === 'buy') buy(state, a.crop, a.qty);
  }
  while (state.day < 7) ed(state);
  // D7 buys first (the real flow), then the fault: plant into a dry bed.
  buy(state, 'Basil', 2);
  buy(state, 'Tomato', 2);
  buy(state, 'Sunflower', 2);
  const refused = plant(state, 1, 'Basil');
  check('G13(b) planting into a dry bed is refused', !refused.ok && refused.reason.includes('TOO DRY'), refused.reason || 'planted anyway');
  const swept = sweep(state, 1);
  const planted = plant(state, 1, 'Basil');
  check('G13(b) sweep then plant recovers', swept.ok && planted.ok, `sweep ${swept.ok}, plant ${planted.ok}`);
  // Continue the line from D7: the remaining D7 sweeps (B3, B5) and plants
  // (B2-B6), then everything from D8 on. The B1 sweep and B1 plant are done.
  const rest = [
    ...MAIN_LINE.filter((a) => a.day === 7 && a.do === 'sweep' && a.bed !== 1),
    ...MAIN_LINE.filter((a) => a.day === 7 && a.do === 'plant' && a.bed !== 1),
    ...MAIN_LINE.filter((a) => a.day > 7),
  ];
  for (const a of rest) {
    while (state.day < a.day) ed(state);
    let r;
    if (a.do === 'plant') r = p(state, a.bed, a.crop);
    else if (a.do === 'sweep') r = sw(state, a.bed);
    else if (a.do === 'harvest') r = hv(state, a.bed);
    else if (a.do === 'deliver') r = dl(state, a.order);
    else if (a.do === 'buy') r = buy(state, a.crop, a.qty);
    else if (a.do === 'sell') r = sell(state, a.crop, a.qty);
    else if (a.do === 'compost') r = compost(state, a.bed);
    if (!r.ok) throw new Error(`G13(b) continuation failed D${a.day} ${a.do}: ${r.reason}`);
  }
  while (!state.over && state.day <= 24) ed(state);
  check('G13(b) recovered line still 9/9', state.delivered.length === 9, `${state.delivered.length}/9`);
  check('G13(b) recovered line, 0 blocked', state.stats.blockedTicks === 0, `${state.stats.blockedTicks}`);
}
{
  // (c) Skip the D15 compost on B3; compost on D16 morning instead.
  const variant = MAIN_LINE.filter((a) => !(a.day === 15 && a.do === 'compost'));
  const d16 = variant.findIndex((a) => a.day === 16);
  variant.splice(d16, 0, { day: 16, do: 'compost', bed: 3 });
  const state = playLine(variant);
  check('G13(c) compost a day late still 9/9', state.delivered.length === 9, `${state.delivered.length}/9`);
  check('G13(c) compost a day late, 0 blocked', state.stats.blockedTicks === 0, `${state.stats.blockedTicks}`);
  check('G13(c) compost a day late, 541 coins', state.coins === 541, `${state.coins}`);
}

console.log(failures === 0 ? '\nINTERACTIONS: ALL PASS' : `\nINTERACTIONS: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
