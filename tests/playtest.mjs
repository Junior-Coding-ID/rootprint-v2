// ROOTPRINT v2 — G6 playtest. Replays the canonical 24-day line through
// the real sim and asserts the numbers the gates require:
//   9/9 orders delivered, 0 blocked ticks, 541 coins, trophy earned,
//   2 compost left, basket empty at the end.
// Also replays the failure line and asserts its consequences are real:
//   #05 and #06 missed, B1/B2 wilted at end of D21, Neri's next order
//   pays 16 (20 - 4 cracked seal).
// Run: node tests/playtest.mjs   (exit 0 = pass, 1 = fail)
import { newGame, snapshot } from '../game/src/state.js';
import { playLine, playToDay, MAIN_LINE, FAIL_LINE } from '../game/src/line.js';
import { CROPS } from '../game/src/crops.js';
import { marketValue, plantProfitPerDay } from '../game/src/prices.js';
import { ORDERS, rewardMargins, effectiveReward } from '../game/src/orders.js';
import { orderProgress } from '../game/src/sim.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
}

const state = playLine(MAIN_LINE);
check('G6 main line: 9/9 orders delivered', state.delivered.length === 9, `${state.delivered.length}/9`);
check('G6 main line: 0 blocked ticks', state.stats.blockedTicks === 0, `${state.stats.blockedTicks}`);
check('G6 main line: 541 coins', state.coins === 541, `${state.coins}`);
check('G6 main line: trophy earned', state.trophy === true);
check('G6 main line: compost left 2', state.compost === 2, `${state.compost}`);
check('G6 main line: basket empty', Object.values(state.inventory).every((q) => q === 0), JSON.stringify(state.inventory));
check('G6 main line: campaign over', state.over === true);
check('G6 main line: no missed orders', state.missed.size === 0);

// Determinism: the same line twice gives the same snapshot.
const again = playLine(MAIN_LINE);
check('G4 determinism: identical snapshots', snapshot(state) === snapshot(again));

// Rewards: every order pays above its market value.
const margins = rewardMargins();
for (const m of margins) {
  check(`G3 order #${String(m.id).padStart(2, '0')} margin >= +29%`, m.margin >= 0.29, `market ${m.market}, reward ${m.reward}, +${(m.margin * 100).toFixed(1)}%`);
}
const totalMarket = ORDERS.reduce((n, o) => n + marketValue(o.items), 0);
const totalReward = ORDERS.reduce((n, o) => n + o.reward, 0);
check('G3 total rewards beat total market value', totalReward > totalMarket, `${totalReward} vs ${totalMarket} (+${((totalReward / totalMarket - 1) * 100).toFixed(1)}%)`);

// Profit curve: 4-day crops earn ~8.25/day, level with 3-day 8.33/day.
const p2 = plantProfitPerDay('Radish');
const p3 = plantProfitPerDay('Pea');
const p4 = plantProfitPerDay('Sunflower');
check('G3 profit curve level: 4-day ≈ 3-day', Math.abs(p4 - p3) < 0.2, `2d ${p2.toFixed(2)}, 3d ${p3.toFixed(2)}, 4d ${p4.toFixed(2)}`);

// Fix #06: opens D13, deadline D17, 4-day Pumpkin planted D13 is ripe D16.
const o6 = ORDERS.find((o) => o.id === 6);
check('G3 fix #06: opens D13 with D17 deadline', o6.opens === 13 && o6.deadline === 17, `opens D${o6.opens}, deadline D${o6.deadline}`);
check('G3 fix #06: delivered in the line', state.delivered.includes(6));

// Shot states: the four screenshots come from real sim states.
const s1 = playToDay(MAIN_LINE, 8);
check('Shot 01: Basil ripe in B1 at end of D8', s1.beds[0].crop === 'Basil' && s1.beds[0].ticks >= CROPS.Basil.days);
const s1o3 = orderProgress(s1, ORDERS.find((o) => o.id === 3));
check('Shot 01: Mara order #03 at 0/9 (crate empty)', s1o3.have === 0 && s1o3.want === 9, `${s1o3.have}/${s1o3.want}`);
const s2 = playToDay(MAIN_LINE, 11);
check('Shot 02: #03 and #04 delivered by end of D11', s2.delivered.includes(3) && s2.delivered.includes(4));
check('Shot 02: trophy earned', s2.trophy === true);
const s3 = playToDay(MAIN_LINE, 15);
check('Shot 03: Broad Bean ripe in B1 at end of D15', s3.beds[0].crop === 'Broad Bean' && s3.beds[0].ticks >= CROPS['Broad Bean'].days);
check('Shot 03: both Pumpkins 3/4 at end of D15', s3.beds[1].ticks === 3 && s3.beds[2].ticks === 3);
check('Shot 03: B3 composted (fertility 50)', s3.beds[2].fertility === 50, `fertility ${s3.beds[2].fertility}`);

// Failure line: consequences are real.
const fail = playToDay(FAIL_LINE, 21);
check('FAIL line: #05 and #06 missed', fail.missed.has(5) && fail.missed.has(6), `missed: ${[...fail.missed]}`);
check('FAIL line: B1 and B2 wilted at end of D21', fail.beds[0].wilted && fail.beds[1].wilted);
const o8 = ORDERS.find((o) => o.id === 8);
check('FAIL line: Neri next order pays 16 (cracked seal)', effectiveReward(o8, fail.missed) === 16, `${effectiveReward(o8, fail.missed)}`);

console.log(failures === 0 ? '\nPLAYTEST: ALL PASS' : `\nPLAYTEST: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
