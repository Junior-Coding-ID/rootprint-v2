// ROOTPRINT v2 — deterministic screenshots. Each shot replays a real
// play line through the real sim and freezes the state at the End Day of
// the shot's day — no hand-placed pixels, no mock states.
//   01 Living Orders      — end of Summer D8: Basil ripe in B1, Mara 0/9.
//   02 Festival Complete  — end of Summer D11: Mara 9/9 +128 + trophy,
//                           Tovan 4/4 +78, basket holds 1 Tomato.
//   03 Rootprint in Autumn— end of Autumn D15: Broad Bean ripe in B1,
//                           both Pumpkins 3/4, B3 composted, Fruit→Fruit.
//   04 Winter Consequences— end of Winter D21 (FAIL_LINE): B1/B2 WILTED,
//                           #05 and #06 MISSED, trust seal cracked,
//                           Neri's next order pays 16 instead of 20.
import { MAIN_LINE, FAIL_LINE, playToDay } from './line.js';

export const SHOTS = [
  { id: '01', line: MAIN_LINE, day: 8, name: 'Living Orders' },
  { id: '02', line: MAIN_LINE, day: 11, name: 'Festival Complete' },
  { id: '03', line: MAIN_LINE, day: 15, name: 'Rootprint in Autumn' },
  { id: '04', line: FAIL_LINE, day: 21, name: 'Winter Consequences' },
];

export function shotState(shotId) {
  const shot = SHOTS.find((s) => s.id === shotId);
  if (!shot) return null;
  const state = playToDay(shot.line, shot.day);
  return { shot, state };
}
