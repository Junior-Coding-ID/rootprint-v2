// ROOTPRINT v2 — save/load. The campaign lives in one plain object; a save
// is its JSON snapshot (Sets become arrays) so a reload resumes the exact
// same garden. No cookies, no service worker, no network.
import { snapshot } from './state.js';

export function saveGame(state) {
  return JSON.stringify({ snapshot: JSON.parse(snapshot(state)), log: state.log });
}

export function loadGame(json) {
  const data = JSON.parse(json);
  const s = data.snapshot;
  s.missed = new Set(s.missed);
  s.log = data.log || [];
  return s;
}
