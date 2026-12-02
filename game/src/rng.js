// ROOTPRINT v2 — seeded RNG for decoration only (pebbles, grass tufts,
// petal drift). The simulation itself is deterministic and never rolls:
// the same inputs always play the same 24 days.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SHOT_SEED = 20261202;
