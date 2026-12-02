# ROOTPRINT v2

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Junior-Coding-ID/rootprint-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Junior-Coding-ID/rootprint-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Every bed remembers. Every order has a deadline. Every season changes the market.**

ROOTPRINT is a complete gardening game for the [make.fun best-gardening-game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200): 9 crops, 4 seasons, 24 days, 8 beds, 9 deadline orders. $100 in prizes — top 50 paid.

## How it plays

- **Plant** — click a seed card, click a bed. A crop planted today takes its first growth tick at once.
- **Water Sweep** — 3 a day. One sweep waters a bed *and* its right neighbour (+45% moisture). Crops only grow when moisture is at least 40%.
- **Soil Ledger** — every growth tick costs fertility (8/12/16 by crop length). Empty beds rest (+10/day), legumes feed the soil (+18), compost adds +30.
- **Rootprint** — a bed remembers the last crop family it grew. Plant the same family again and each tick costs +6. Rotation is the game.
- **Deadline orders** — 9 orders from 3 customers (Mara, Neri Vale, Tovan Reed). Every order pays **more than the market** (+30–43% over the in-season value). Miss one and the customer's trust seal cracks: their next order pays 4 less, and any ripe target crop withers.
- **Seasons** — Spring, Summer, Autumn, Winter, 6 days each. Crops out of season wither at dawn; the market price follows the season (in-season +3, out of season −2).

## The numbers (verified by the playtest)

- Market value of all 9 orders: **420 coins**. Total rewards: **556 coins** (+32.4%).
- Profit per day is level: 2-day crops 5.50/day, 3-day 8.33/day, 4-day 8.25/day.
- The canonical line delivers **9/9 orders, 0 blocked ticks, 541 coins** (see `tests/playtest.mjs`).
- The failure branch is real too: skip the Pumpkins and orders #05/#06 miss, the seal cracks, and two Spinach wither in Winter (screenshot 04).

## Play it

```sh
node serve.ts   # http://localhost:8080
```

Mouse and keyboard: click to plant/sweep/harvest/deliver, `1–9` select a seed, `Space` ends the day, `S` sweeps the hovered bed, `C` buys compost for it.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`. Run it twice — both runs write the same bytes.

## Files

| File | Job |
| --- | --- |
| `game/src/crops.js` | Crop catalogue, seasons, tick costs |
| `game/src/prices.js` | Market prices, order market values |
| `game/src/orders.js` | The 9 orders, customers, chains, rewards |
| `game/src/sim.js` | The pure simulation, 10-step daily resolution |
| `game/src/state.js` | Campaign state factory + snapshots |
| `game/src/line.js` | Canonical 24-day play lines (main + failure) |
| `game/src/layout.js` | Canvas geometry (1280×800) |
| `game/src/render.js` | Soil, plants, gardener, chips |
| `game/src/hud.js` | Top bar, order cards, market ticker, seed shop |
| `game/src/input.js` | Mouse + keyboard, one click = one action |
| `game/src/anim.js` | Sweep animation + messages |
| `game/src/shots.js` | Deterministic screenshot states |
| `game/src/strings.js` | Every word the player reads |
| `game/src/save.js` | Save/load as JSON |
| `game/src/main.js` | Bootstrap + loop |
| `tests/playtest.mjs` | G6: replays the line, asserts 9/9 + 541 |
| `tests/gates.mjs` | G1–G13 evidence checks |
| `tests/interactions.mjs` | K3 + G13 fault injection |

## License

MIT — see `LICENSE`.
