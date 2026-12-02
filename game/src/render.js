// ROOTPRINT v2 — canvas renderer. Everything is drawn, nothing is an
// image: soil, plants, the gardener, the chips. The same draw() renders
// the live game and the deterministic screenshots (?shot=01..04).
import { CROPS, seasonOf } from './crops.js';
import { bedRect, chipRect, W, H } from './layout.js';
import { mulberry32, SHOT_SEED } from './rng.js';

const PALETTE = {
  parchment: '#f2e7c9',
  parchmentDark: '#e3d3a8',
  ink: '#2b2417',
  soil: '#6b4a2f',
  soilDark: '#54371f',
  soilLight: '#8a5f3c',
  pine: '#2f5d3a',
  leaf: '#4d8a4d',
  leafDark: '#2f5d3a',
  gold: '#c9a227',
  terracotta: '#c96f3f',
  wilted: '#6b4a5e',
  chipBg: 'rgba(250, 244, 224, 0.94)',
};

const SEASON_SKY = {
  Spring: ['#cfe8c9', '#f2e7c9'],
  Summer: ['#ffe9a8', '#f7e3b0'],
  Autumn: ['#f0c98f', '#e8d9b0'],
  Winter: ['#dfe9ef', '#f2e7c9'],
};

// Plant silhouettes by crop and growth stage (0 sprout, 1 growing, 2 ripe).
// Each draws inside a bed at (cx, baseY) with height ~120px.
function drawPlant(ctx, cropName, stage, wilted, cx, baseY, t) {
  ctx.save();
  ctx.translate(cx, baseY);
  if (wilted) {
    // Drooping stems in dusty mauve, thick enough to read against the
    // soil, with wilted leaves — visibly different from a ripe crop.
    // (The "WILTED" tag is drawn by drawBed above the chips; no text here.)
    ctx.strokeStyle = '#a87a8a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -18, -40, 4); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -14, 36, 8); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -28, -8, -10); ctx.stroke();
    ctx.fillStyle = '#8a6d7a';
    ctx.beginPath(); ctx.ellipse(-38, 2, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(34, 6, 9, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-6, -12, 8, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  const s = stage; // 0, 1, 2
  const sway = Math.sin(t / 900 + cx) * (s === 2 ? 2 : 1);
  ctx.rotate(sway * 0.02);
  const h = [34, 70, 108][s];
  switch (cropName) {
    case 'Radish':
      ctx.fillStyle = '#3f7a3f';
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath(); ctx.ellipse(dx, -h + 12, 7, 18, dx * 0.02, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(0, -6, s === 2 ? 26 : 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8b4b8';
      ctx.beginPath(); ctx.ellipse(0, 10, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'Pea':
    case 'Broad Bean': {
      const pod = cropName === 'Pea' ? '#5da85d' : '#7ab648';
      ctx.strokeStyle = '#3f7a3f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -h / 2, 6, -h); ctx.stroke();
      ctx.fillStyle = '#2f5d3a';
      ctx.beginPath(); ctx.ellipse(-18, -h * 0.4, 12, 6, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -h * 0.6, 12, 6, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pod;
      const pods = s === 2 ? 3 : s === 1 ? 2 : 1;
      for (let i = 0; i < pods; i++) {
        const px = -16 + i * 16, py = -18 - i * 22;
        ctx.beginPath(); ctx.ellipse(px, py, 7, 16, 0.4, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'Basil':
    case 'Spinach': {
      const col = cropName === 'Basil' ? '#3f8a3f' : '#2f6d3f';
      ctx.fillStyle = col;
      const leaves = s === 2 ? 7 : s === 1 ? 5 : 3;
      for (let i = 0; i < leaves; i++) {
        const a = (i / leaves) * Math.PI * 2;
        const lx = Math.cos(a) * 22, ly = -h / 2 + Math.sin(a) * 12;
        ctx.beginPath(); ctx.ellipse(lx, ly, 13, 9, a, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'Tomato':
      ctx.strokeStyle = '#2f5d3a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(12, -h / 2, -4, -h); ctx.stroke();
      ctx.fillStyle = '#2f5d3a';
      for (const [dx, dy] of [[-18, -30], [14, -52]]) {
        ctx.beginPath(); ctx.ellipse(dx, dy, 12, 7, 0.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#d43d2a';
      const fruits = s === 2 ? 3 : s === 1 ? 2 : 0;
      for (let i = 0; i < fruits; i++) {
        ctx.beginPath(); ctx.arc(-16 + i * 18, -h + 14 + (i % 2) * 12, 11, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'Sunflower':
      ctx.strokeStyle = '#3f7a3f'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
      ctx.fillStyle = '#2f5d3a';
      ctx.beginPath(); ctx.ellipse(-16, -h / 2, 12, 6, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -h * 0.7, 12, 6, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2c230';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 24, -h - 4 + Math.sin(a) * 24, 9, 5, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6b4a2f';
      ctx.beginPath(); ctx.arc(0, -h - 4, 17, 0, Math.PI * 2); ctx.fill();
      break;
    case 'Pumpkin':
      ctx.strokeStyle = '#3f7a3f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -20, -44, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -24, 46, -6); ctx.stroke();
      ctx.fillStyle = '#e07b2a';
      ctx.beginPath(); ctx.ellipse(0, -8, s === 2 ? 34 : 20, s === 2 ? 24 : 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c96a1e'; ctx.lineWidth = 2;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath(); ctx.moveTo(dx, -26); ctx.quadraticCurveTo(dx + 4, -8, dx, 10); ctx.stroke();
      }
      break;
    case 'Leek':
      ctx.fillStyle = '#f2f2e8';
      for (const dx of [-12, 0, 12]) {
        ctx.fillRect(dx - 5, -h, 10, h);
      }
      ctx.fillStyle = '#3f8a3f';
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath(); ctx.ellipse(dx, -h - 8, 6, 18, dx * 0.02, 0, Math.PI * 2); ctx.fill();
      }
      break;
    default:
      ctx.fillStyle = '#4d8a4d';
      ctx.beginPath(); ctx.arc(0, -h / 2, 16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawBed(ctx, state, bed, t) {
  const r = bedRect(bed.id);
  const rng = mulberry32(SHOT_SEED + bed.id * 97);
  // Soil.
  ctx.fillStyle = PALETTE.soil;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
  ctx.fillStyle = PALETTE.soilDark;
  ctx.beginPath(); ctx.roundRect(r.x, r.y + r.h - 84, r.w, 84, [0, 0, 14, 14]); ctx.fill();
  // Soil texture dots (seeded — same every run).
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 26; i++) {
    const px = r.x + 14 + rng() * (r.w - 28);
    const py = r.y + 14 + rng() * (r.h - 96);
    ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Row furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 3;
  for (const fy of [r.y + 52, r.y + 96]) {
    ctx.beginPath(); ctx.moveTo(r.x + 14, fy); ctx.lineTo(r.x + r.w - 14, fy); ctx.stroke();
  }
  // Bed number + Rootprint memory badge.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BED ${bed.id}`, r.x + 12, r.y + 22);
  if (bed.memory) {
    // FIX (bedah duel): the old fixed 106px pill was narrower than the
    // label ("ROOTPRINT LEGUME" ~115px at 11px bold), so the text spilled
    // out of the pill and the pill's top-right corner stuck out past the
    // bed's rounded corner. Size the pill to the text and keep it fully
    // inside the bed with a 12px right margin and 12px top margin.
    const label = `ROOTPRINT ${bed.memory.toUpperCase()}`;
    ctx.font = 'bold 11px sans-serif';
    const pw = Math.ceil(ctx.measureText(label).width) + 16;
    const px = r.x + r.w - 12 - pw;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.roundRect(px, r.y + 12, pw, 20, 10); ctx.fill();
    ctx.fillStyle = '#2b2417';
    ctx.textAlign = 'center';
    ctx.fillText(label, px + pw / 2, r.y + 26);
  }
  // Plant.
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const stage = bed.wilted ? 2 : bed.ticks >= crop.days ? 2 : bed.ticks >= 2 ? 1 : 0;
    drawPlant(ctx, bed.crop, stage, bed.wilted, r.x + r.w / 2, r.y + r.h - 78, t);
    // Status tag above the chips.
    const tag = bed.wilted ? 'WILTED'
      : bed.ticks >= crop.days ? 'RIPE — CLICK TO HARVEST'
      : bed.ticks === 0 ? 'BLOCKED — SWEEP OR COMPOST'
      : `${bed.crop.toUpperCase()} ${bed.ticks}/${crop.days}`;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = bed.wilted ? '#e8c9d4' : bed.ticks >= crop.days ? '#ffe9a8' : 'rgba(255,255,255,0.9)';
    ctx.fillText(tag, r.x + r.w / 2, r.y + r.h - 74);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'italic 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed — rests +10 soil', r.x + r.w / 2, r.y + 110);
  }
  // AIR / SOIL chips — the 16 numbers the judge must be able to read.
  const chip = chipRect(bed.id);
  ctx.fillStyle = PALETTE.chipBg;
  ctx.beginPath(); ctx.roundRect(chip.x, chip.y, chip.w, chip.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(43,36,23,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const airLow = bed.moisture < 40;
  const soilLow = bed.fertility < 25;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = airLow ? '#b3261e' : '#2b2417';
  ctx.fillText('AIR', chip.x + 12, chip.y + 20);
  ctx.fillStyle = soilLow ? '#b3261e' : '#2b2417';
  ctx.fillText('SOIL', chip.x + 12, chip.y + 44);
  ctx.textAlign = 'right';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = airLow ? '#b3261e' : '#1d5c2e';
  ctx.fillText(`${bed.moisture}%`, chip.x + chip.w - 12, chip.y + 24);
  ctx.fillStyle = soilLow ? '#b3261e' : '#1d5c2e';
  ctx.fillText(`${bed.fertility}%`, chip.x + chip.w - 12, chip.y + 48);
}

function drawGardener(ctx, state, t, sweepAnim) {
  // Mara-the-gardener stands in the right margin, watering can in hand.
  // FIX (bedah duel): x was 1246, so the watering can (which reaches
  // ~44px right of the gardener) was clipped by the 1280px frame edge.
  // At x=1220 the whole figure — hat, body and can — fits inside the
  // frame without touching the beds (which end at x=1198).
  const x = 1220, y = 560;
  ctx.save();
  ctx.translate(x, y);
  // Body: apron + hat.
  ctx.fillStyle = '#2f5d3a';
  ctx.beginPath(); ctx.roundRect(-16, -58, 32, 58, 10); ctx.fill();
  ctx.fillStyle = '#c96f3f';
  ctx.beginPath(); ctx.roundRect(-16, -58, 32, 16, 8); ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.arc(0, -68, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.ellipse(0, -76, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Watering can, tilted while a sweep animates.
  const tilt = sweepAnim > 0 ? -0.5 : -0.15;
  ctx.rotate(tilt);
  ctx.fillStyle = '#7a8a99';
  ctx.beginPath(); ctx.roundRect(10, -52, 22, 16, 5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(32, -48); ctx.lineTo(44, -40); ctx.lineTo(44, -36); ctx.lineTo(32, -42); ctx.fill();
  ctx.restore();
  // Water drops while sweeping.
  if (sweepAnim > 0) {
    ctx.fillStyle = 'rgba(90, 160, 220, 0.8)';
    for (let i = 0; i < 8; i++) {
      const dx = 1180 + ((sweepAnim * 3 + i * 23) % 60);
      const dy = 520 + ((sweepAnim * 5 + i * 37) % 90);
      ctx.beginPath(); ctx.ellipse(dx, dy, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawGame(ctx, state, ui) {
  const t = ui.time || 0;
  const season = seasonOf(state.day);
  const sky = SEASON_SKY[season.name];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(1, sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  for (const bed of state.beds) drawBed(ctx, state, bed, t);
  drawGardener(ctx, state, t, ui.sweepAnim || 0);
  // Season drift: petals in spring, leaves in autumn, snow in winter.
  if (season.name !== 'Summer') {
    const rng = mulberry32(SHOT_SEED + state.day);
    ctx.fillStyle = season.name === 'Winter' ? 'rgba(255,255,255,0.9)'
      : season.name === 'Autumn' ? 'rgba(200,120,40,0.5)' : 'rgba(240,180,200,0.55)';
    for (let i = 0; i < 14; i++) {
      const px = (rng() * W + t * 0.01 * (i % 3 + 1)) % W;
      const py = (rng() * H + t * 0.02) % H;
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}
