// ROOTPRINT v2 — market prices. One rule, no exceptions:
//   P(crop, season) = sell + 3 when the crop is in season,
//                     max(1, sell - 2) when it is out of season.
// An order's market value is its items priced in-season (the price the
// player would get selling the produce in the season it was grown).
import { CROPS, seasonOf } from './crops.js';

export function sellPrice(cropName, day) {
  const crop = CROPS[cropName];
  const season = seasonOf(day).name;
  if (crop.season === season) return crop.sell + 3;
  return Math.max(1, crop.sell - 2);
}

export function inSeasonPrice(cropName) {
  return CROPS[cropName].sell + 3;
}

export function marketValue(items) {
  let total = 0;
  for (const [crop, qty] of Object.entries(items)) total += qty * inSeasonPrice(crop);
  return total;
}

// Net coins of growing one plant and selling its whole yield in-season.
export function plantProfitPerDay(cropName) {
  const crop = CROPS[cropName];
  const net = crop.yield * inSeasonPrice(cropName) - crop.seed;
  return net / crop.days;
}
