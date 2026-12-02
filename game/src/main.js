// ROOTPRINT v2 — bootstrap. One canvas, one loop. With ?shot=01..04 the
// page renders that frozen sim state (deterministic, for screenshots);
// without it, a fresh campaign starts at Day 1.
import { newGame } from './state.js';
import { drawGame } from './render.js';
import { drawHud } from './hud.js';
import { newUi, tickUi } from './anim.js';
import { handleClick, handleKey } from './input.js';
import { shotState } from './shots.js';
import { saveGame, loadGame } from './save.js';
import { W, H, bedRect } from './layout.js';
import { STRINGS } from './strings.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shotId = params.get('shot');
let state;
let ui = newUi();
let frozen = false;

if (shotId) {
  const found = shotState(shotId);
  if (found) {
    state = found.state;
    frozen = true;
    // The state is the morning after the shot's day (End Day ran); label
    // the frame as the day just completed.
    ui.dayLabel = found.shot.day;
    document.title = `ROOTPRINT — shot ${shotId} ${found.shot.name}`;
  } else {
    state = newGame();
  }
} else {
  state = newGame();
  state.orders[1] = 'open';
}

function draw(now) {
  tickUi(ui, 16);
  drawGame(ctx, state, ui);
  drawHud(ctx, state, ui);
  if (ui.message) {
    ctx.fillStyle = 'rgba(43,36,23,0.9)';
    ctx.beginPath(); ctx.roundRect(440, 596, 400, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ui.message, 640, 616);
  }
  if (!frozen) requestAnimationFrame(draw);
}

// Save/load for the console: ROOTPRINT.save() returns the campaign as
// JSON, ROOTPRINT.load(json) resumes it. The campaign also lives in one
// plain object, so a reload resumes the exact same garden.
window.ROOTPRINT = {
  save: () => saveGame(state),
  load: (json) => { state = loadGame(json); },
  get state() { return state; },
};

canvas.addEventListener('click', (e) => {
  if (frozen) return;
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  handleClick(state, ui, x, y);
});

canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  ui.hoverBed = 0;
  for (let id = 1; id <= 8; id++) {
    const b = bedRect(id);
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ui.hoverBed = id;
  }
});

document.addEventListener('keydown', (e) => {
  if (frozen) return;
  handleKey(state, ui, e.key);
});

// Frozen shots render once, synchronously, so a headless screenshot
// captures the exact frame without waiting on the animation loop.
if (frozen) {
  ui.time = 1200;
  const footer = document.querySelector('footer');
  if (footer) footer.style.display = 'none';
  drawGame(ctx, state, ui);
  drawHud(ctx, state, ui);
} else {
  requestAnimationFrame(draw);
}
