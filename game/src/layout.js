// ROOTPRINT v2 — geometry. One canvas, 1280x800, fixed layout so a
// screenshot is the same game on every run. Beds are 270x230 with the
// AIR/SOIL chips on a parchment strip at the BOTTOM of each bed — the
// plant owns the upper two thirds, so the chips never cover the crop.
export const W = 1280;
export const H = 800;

export const TOP_BAR = { x: 0, y: 0, w: W, h: 64 };
export const ORDERS_BAR = { x: 0, y: 64, w: W, h: 86 };
export const GARDEN = { x: 82, y: 150, w: 1116, h: 472 };
export const BOTTOM_BAR = { x: 0, y: 622, w: W, h: 178 };

export const BED_W = 270;
export const BED_H = 230;
export const BED_GAP_X = 12;
export const BED_GAP_Y = 12;
export const BED_MARGIN_X = 82;
export const BED_TOP = 150;

export function bedRect(bedId) {
  const col = (bedId - 1) % 4;
  const row = Math.floor((bedId - 1) / 4);
  return {
    x: BED_MARGIN_X + col * (BED_W + BED_GAP_X),
    y: BED_TOP + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

// Chip strip at the bottom of a bed: two lines, AIR on top, SOIL below.
export function chipRect(bedId) {
  const r = bedRect(bedId);
  return { x: r.x + 10, y: r.y + r.h - 66, w: r.w - 20, h: 56 };
}

// Seed-shop cards along the bottom bar.
export const SHOP = { x: 24, y: 640, cardW: 96, cardH: 118, gap: 8 };
export function shopCardRect(i) {
  return { x: SHOP.x + i * (SHOP.cardW + SHOP.gap), y: SHOP.y, w: SHOP.cardW, h: SHOP.cardH };
}

// Buttons on the bottom bar, right side.
export const END_DAY_BTN = { x: 1110, y: 640, w: 146, h: 56 };
export const SELL_ALL_BTN = { x: 1110, y: 704, w: 146, h: 54 };

// Order cards in the orders strip.
export const ORDER_CARDS = [
  { x: 24, y: 72, w: 330, h: 70 },
  { x: 366, y: 72, w: 330, h: 70 },
  { x: 708, y: 72, w: 250, h: 70 },
];
export const TICKER = { x: 970, y: 72, w: 286, h: 70 };
