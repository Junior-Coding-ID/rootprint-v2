// ROOTPRINT v2 — the nine named deadline orders and their three customers.
// Rewards fixed by the Gemini audit: every order pays +30..43% ABOVE its
// in-season market value (old rewards paid below market on all nine — a
// perverse incentive that made ignoring orders the winning move).
// Total market value 420 coins, total rewards 556 coins (+32.4%).
// Fix #06: order #06 opens D13 (was D14) so its 4-day Pumpkin can ripen
// by the D17 deadline when planted the day the order opens.
import { marketValue } from './prices.js';

export const CUSTOMERS = {
  Mara: { name: 'Mara', title: 'Festival steward', color: '#c96f3f' },
  Neri: { name: 'Neri Vale', title: 'Herb merchant', color: '#2f5d3a' },
  Tovan: { name: 'Tovan Reed', title: 'Market cook', color: '#8a6d3b' },
};

export const ORDERS = [
  { id: 1, customer: 'Mara', opens: 1, deadline: 5,
    items: { Radish: 2, Pea: 3 }, reward: 58, trophy: null },
  { id: 2, customer: 'Neri', opens: 2, deadline: 6,
    items: { Pea: 3 }, reward: 40, trophy: null },
  { id: 3, customer: 'Mara', opens: 7, deadline: 12,
    items: { Basil: 4, Tomato: 3, Sunflower: 2 }, reward: 128, trophy: 'Golden Watering Can' },
  { id: 4, customer: 'Tovan', opens: 6, deadline: 13,
    items: { Tomato: 2, Sunflower: 2 }, reward: 78, trophy: null },
  { id: 5, customer: 'Neri', opens: 13, deadline: 18,
    items: { 'Broad Bean': 3, Pumpkin: 2 }, reward: 92, trophy: null },
  { id: 6, customer: 'Tovan', opens: 13, deadline: 17,
    items: { Pumpkin: 2 }, reward: 54, trophy: null },
  { id: 7, customer: 'Mara', opens: 19, deadline: 23,
    items: { Spinach: 2, Leek: 3 }, reward: 58, trophy: null },
  { id: 8, customer: 'Neri', opens: 20, deadline: 22,
    items: { Spinach: 2 }, reward: 20, trophy: null },
  { id: 9, customer: 'Tovan', opens: 19, deadline: 24,
    items: { Leek: 2 }, reward: 28, trophy: null },
];

// Chain links: an order opens on its `opens` day only when the previous
// order of the same customer was delivered; when the previous order was
// MISSED the next one still opens, but its reward is cut by 4 (cracked
// trust seal) and the customer shows the crack on its card.
export const CHAINS = {
  Mara: [1, 3, 7],
  Neri: [2, 5, 8],
  Tovan: [4, 6, 9],
};

export function orderById(id) {
  return ORDERS.find((o) => o.id === id);
}

export function orderUnits(order) {
  return Object.values(order.items).reduce((a, b) => a + b, 0);
}

// Effective reward of an order given the campaign's missed-order record.
// `missed` is a Set of order ids the player missed.
export function effectiveReward(order, missed) {
  const chain = CHAINS[order.customer];
  const idx = chain.indexOf(order.id);
  if (idx <= 0) return order.reward;
  const prev = chain[idx - 1];
  return missed.has(prev) ? order.reward - 4 : order.reward;
}

// Margin of every order over its market value, for the gates log.
export function rewardMargins() {
  return ORDERS.map((o) => {
    const mv = marketValue(o.items);
    return { id: o.id, market: mv, reward: o.reward, margin: +(o.reward / mv - 1).toFixed(3) };
  });
}
