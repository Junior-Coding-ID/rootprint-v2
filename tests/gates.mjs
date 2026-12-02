// ROOTPRINT v2 — G1–G13 evidence gate. Every gate is checked from the
// files on disk, not from a claim: catalogue, prices, rewards,
// determinism, save/load, offline references, screenshots, the two-run
// byte-identical main.ts, the dossier match, and the glance-test record.
// Run: node tests/gates.mjs   (exit 0 = pass, 1 = fail)
// Note: G8/G9/G10/G11/G12 need screenshots/ filled first (tests/shots.mjs).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CROPS, seasonOf } from '../game/src/crops.js';
import { sellPrice } from '../game/src/prices.js';
import { ORDERS, rewardMargins } from '../game/src/orders.js';
import { newGame, snapshot } from '../game/src/state.js';
import { playLine, MAIN_LINE } from '../game/src/line.js';
import { saveGame, loadGame } from '../game/src/save.js';
import { buildDossier } from '../vendor/makefun-game.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
}
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

// G1 — catalogue.
check('G1 nine crops', Object.keys(CROPS).length === 9, Object.keys(CROPS).join(', '));
const expected = {
  Radish: [2, 2, 3, 4], Pea: [3, 3, 5, 7], Basil: [2, 2, 3, 4],
  Tomato: [3, 3, 5, 7], Sunflower: [4, 2, 7, 17], 'Broad Bean': [3, 3, 5, 7],
  Pumpkin: [4, 2, 7, 17], Spinach: [2, 2, 3, 4], Leek: [3, 3, 5, 7],
};
let g1ok = true;
for (const [name, [days, yld, seed, sell]] of Object.entries(expected)) {
  const c = CROPS[name];
  if (!c || c.days !== days || c.yield !== yld || c.seed !== seed || c.sell !== sell) g1ok = false;
}
check('G1 crop numbers match FINAL LOCK (Sunflower/Pumpkin sell 17)', g1ok);

// G2 — prices.
let g2ok = true;
for (const [name, c] of Object.entries(CROPS)) {
  const inDay = { Spring: 3, Summer: 9, Autumn: 15, Winter: 21 }[c.season];
  if (sellPrice(name, inDay) !== c.sell + 3) g2ok = false;
  const offDay = c.season === 'Spring' ? 9 : 3;
  if (sellPrice(name, offDay) !== Math.max(1, c.sell - 2)) g2ok = false;
}
check('G2 price rule P = sell+3 in-season, max(1, sell-2) off-season', g2ok);

// G3 — rewards (full detail in tests/playtest.mjs).
const margins = rewardMargins();
check('G3 every order +30% or more over market', margins.every((m) => m.margin >= 0.30), `min +${(Math.min(...margins.map((m) => m.margin)) * 100).toFixed(1)}%`);
check('G3 total 556 vs market 420', ORDERS.reduce((n, o) => n + o.reward, 0) === 556);

// G4 — determinism.
const a = playLine(MAIN_LINE);
const b = playLine(MAIN_LINE);
check('G4 same line twice, identical snapshot', snapshot(a) === snapshot(b));

// G5 — save/load round-trip.
const loaded = loadGame(saveGame(a));
check('G5 save/load round-trip identical', snapshot(loaded) === snapshot(a));

// G6 — the playtest headline numbers (full log in tests/playtest.mjs).
check('G6 9/9 orders, 0 blocked, 541 coins', a.delivered.length === 9 && a.stats.blockedTicks === 0 && a.coins === 541, `${a.delivered.length}/9, ${a.stats.blockedTicks} blocked, ${a.coins} coins`);

// G7 — offline references only.
const srcFiles = readdirSync(join(root, 'game', 'src')).map((f) => join(root, 'game', 'src', f));
const allCode = [readFileSync(join(root, 'game', 'index.html'), 'utf8'),
  ...srcFiles.map((f) => readFileSync(f, 'utf8'))].join('\n');
const badRefs = [];
for (const m of allCode.matchAll(/(https?:)?\/\/[a-z0-9.-]+/gi)) badRefs.push(m[0]);
for (const m of allCode.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
  if (!m[1].startsWith('./') && !m[1].startsWith('../')) badRefs.push(`bare import ${m[1]}`);
}
check('G7 no network references, all imports relative', badRefs.length === 0, badRefs.slice(0, 3).join(', ') || 'clean');
check('G7 index.html <= 1 MiB', statSync(join(root, 'game', 'index.html')).size <= 1024 * 1024);

// G8 — screenshots.
const shotDir = join(root, 'screenshots');
const shots = existsSync(shotDir) ? readdirSync(shotDir).filter((f) => !f.startsWith('.')).sort() : [];
check('G8 3-4 screenshots', shots.length >= 3 && shots.length <= 4, `${shots.length} files`);
let g8ok = shots.length >= 3;
for (const f of shots) {
  const buf = readFileSync(join(shotDir, f));
  const png = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  const ok = png && buf.length <= 262144 && Math.max(w, h) <= 1280 && Math.min(w, h) >= 480;
  if (!ok) g8ok = false;
  console.log(`     ${f}: ${buf.length} bytes, ${w}x${h}, PNG=${png}`);
}
check('G8 each screenshot PNG, <=256 KiB, 1280x800', g8ok);

// G9 — main.ts runs twice, byte-identical.
const out1 = '/tmp/rootprint-v2-out1';
const out2 = '/tmp/rootprint-v2-out2';
execSync(`rm -rf ${out1} ${out2} && MAKEFUN_OUTPUT_DIR=${out1} node main.ts && MAKEFUN_OUTPUT_DIR=${out2} node main.ts`, { cwd: root, stdio: 'pipe' });
function treeHash(dir) {
  const files = [];
  const walk = (d, rel = '') => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p, `${rel}${e.name}/`);
      else files.push(`${rel}${e.name}:${sha256(readFileSync(p))}`);
    }
  };
  walk(dir);
  return sha256(files.join('\n'));
}
check('G9 main.ts two runs byte-identical', treeHash(out1) === treeHash(out2), `out1 ${treeHash(out1).slice(0, 12)} vs out2 ${treeHash(out2).slice(0, 12)}`);

// G10 — dossier matches buildDossier and is <= 1.5 MiB.
const dossierOnDisk = readFileSync(join(out1, 'dossier.json'));
const dossierFresh = buildDossier(out1, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
check('G10 dossier.json byte-identical to buildDossier', Buffer.compare(dossierOnDisk, Buffer.from(dossierFresh)) === 0, `${dossierOnDisk.length} bytes`);
check('G10 dossier.json <= 1.5 MiB', dossierOnDisk.length <= 1.5 * 1024 * 1024, `${dossierOnDisk.length} bytes`);

// G11 — screenshots are distinct real renders.
const hashes = shots.map((f) => sha256(readFileSync(join(shotDir, f))));
check('G11 four distinct screenshots', new Set(hashes).size === shots.length, `${new Set(hashes).size} unique of ${shots.length}`);
check('G11 screenshots non-blank (>10 KiB each)', shots.every((f) => statSync(join(shotDir, f)).size > 10240));

// G12 — glance test record (manual inspection of the contact sheet).
const verdictPath = join(root, 'tests', 'glance-verdict.json');
const verdict = existsSync(verdictPath) ? JSON.parse(readFileSync(verdictPath, 'utf8')) : null;
check('G12 glance-test verdict recorded', !!verdict && verdict.verdict === 'GO', verdict ? verdict.verdict : 'no verdict file');
if (verdict) console.log(`     glance: ${verdict.note}`);

// G13 — fault injection lives in tests/interactions.mjs.
console.log('     G13: see tests/interactions.mjs (run it separately)');

console.log(failures === 0 ? '\nGATES: ALL PASS' : `\nGATES: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
