// ROOTPRINT v2 — crop catalogue (single source of truth for crop numbers).
// Fresh write for the v2.1 FINAL LOCK. Prices fixed by the Gemini audit:
// Sunflower/Pumpkin sell base raised 11 -> 17 so a 4-day crop earns
// 8.25 coins/day, level with a 3-day crop (8.33/day) instead of 5.25/day.
export const CROPS = {
  Radish:     { family: 'Root',   season: 'Spring', days: 2, yield: 2, seed: 3, sell: 4 },
  Pea:        { family: 'Legume', season: 'Spring', days: 3, yield: 3, seed: 5, sell: 7 },
  Basil:      { family: 'Leaf',   season: 'Summer', days: 2, yield: 2, seed: 3, sell: 4 },
  Tomato:     { family: 'Fruit',  season: 'Summer', days: 3, yield: 3, seed: 5, sell: 7 },
  Sunflower:  { family: 'Flower', season: 'Summer', days: 4, yield: 2, seed: 7, sell: 17 },
  'Broad Bean': { family: 'Legume', season: 'Autumn', days: 3, yield: 3, seed: 5, sell: 7 },
  Pumpkin:    { family: 'Fruit',  season: 'Autumn', days: 4, yield: 2, seed: 7, sell: 17 },
  Spinach:    { family: 'Leaf',   season: 'Winter', days: 2, yield: 2, seed: 3, sell: 4 },
  Leek:       { family: 'Allium', season: 'Winter', days: 3, yield: 3, seed: 5, sell: 7 },
};

export const CROP_NAMES = Object.keys(CROPS);

// Growth-tick fertility cost by crop length, before the Rootprint surcharge.
export function tickCost(cropName) {
  const days = CROPS[cropName].days;
  if (days <= 2) return 8;
  if (days === 3) return 12;
  return 16;
}

// Season of a campaign day (1..24). Returns { name, evaporation }.
export const SEASONS = [
  { name: 'Spring', from: 1, to: 6, evaporation: 20 },
  { name: 'Summer', from: 7, to: 12, evaporation: 25 },
  { name: 'Autumn', from: 13, to: 18, evaporation: 20 },
  { name: 'Winter', from: 19, to: 24, evaporation: 10 },
];

export function seasonOf(day) {
  for (const s of SEASONS) if (day >= s.from && day <= s.to) return s;
  return SEASONS[SEASONS.length - 1];
}

export function seasonEndsOn(day) {
  const s = seasonOf(day);
  return s.to;
}

// Days left before this crop dies at its season's end, from `day`.
// A crop planted today ripens after `days` ticks; it dies at dawn on the
// first day of the next season, ripe or not.
export function daysUntilSeasonEnd(cropName, day) {
  const crop = CROPS[cropName];
  const s = seasonOf(day);
  if (crop.season !== s.name) return -1; // not its season at all
  return s.to - day;
}
