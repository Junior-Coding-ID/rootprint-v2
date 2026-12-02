// ROOTPRINT v2 — campaign state. One factory, one shape; the sim mutates
// it, the renderer reads it, the tests snapshot it.
export function newGame() {
  return {
    day: 1,
    coins: 30,
    sweepsLeft: 3,
    seeds: { Radish: 3, Pea: 3 },
    compost: 3,
    inventory: {}, // crop name -> units of produce
    beds: Array.from({ length: 8 }, (_, i) => ({
      id: i + 1,
      moisture: 60,
      fertility: 80,
      memory: null, // last crop family grown here (Rootprint)
      crop: null, // crop name or null
      ticks: 0,
      plantedDay: 0,
      ripeDay: 0,
      wilted: false,
    })),
    orders: {}, // order id -> 'locked' | 'open' | 'done' | 'missed'
    missed: new Set(),
    delivered: [], // order ids, in delivery order
    trophy: false,
    log: [], // { day, text } event feed
    over: false,
    stats: { planted: 0, harvested: 0, swept: 0, blockedTicks: 0, compostUsed: 0 },
  };
}

// Plain-JSON snapshot for determinism checks (Sets become arrays).
export function snapshot(state) {
  return JSON.stringify({
    day: state.day, coins: state.coins, sweepsLeft: state.sweepsLeft,
    seeds: state.seeds, compost: state.compost, inventory: state.inventory,
    beds: state.beds, orders: state.orders, missed: [...state.missed].sort(),
    delivered: state.delivered, trophy: state.trophy, over: state.over,
    stats: state.stats,
  });
}
