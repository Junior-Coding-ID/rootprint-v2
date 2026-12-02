// ROOTPRINT v2 — animation state. Tiny by design: the sweep water-drop
// timer and the hover pulse. Nothing here touches the sim.
export function newUi() {
  return {
    time: 0,
    selectedSeed: null,
    hoverBed: 0,
    hoverCard: -1,
    sweepAnim: 0, // ms remaining of the water-drop animation
    message: '',
    messageUntil: 0,
  };
}

export function tickUi(ui, dtMs) {
  ui.time += dtMs;
  if (ui.sweepAnim > 0) ui.sweepAnim = Math.max(0, ui.sweepAnim - dtMs);
  if (ui.message && ui.time > ui.messageUntil) ui.message = '';
}

export function flashMessage(ui, text) {
  ui.message = text;
  ui.messageUntil = ui.time + 2500;
}

export function startSweepAnim(ui) {
  ui.sweepAnim = 700;
}
