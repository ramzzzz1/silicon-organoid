// The screenshot scenes behind ?shot=start|play|end. Each stages a REAL state of the
// game — one the solver's graph contains — and the renderer paints it exactly as play
// would: start is the untouched opening (Probe, two starting items, opening line), play
// is the Forge mid-chain (crystal cut free, valve open, the acid waiting), end is the
// Membrane bloomed open with the Probe stepping out. Same seed, same frame, forever.
import { createState } from './world.js';

export function stageShot(name) {
  if (name === 'play') {
    const state = createState();
    state.room = 'B';
    state.flags = { valveOpen: true, crystalTaken: true };
    state.inv = ['scalpel', 'tube', 'crystal'];
    return {
      state,
      line: 'The terminal was blunt: acid, married to phosphor dust. The Crusher is hungry — and this crystal glows.',
      title: false,
    };
  }
  if (name === 'end') {
    const state = createState();
    state.room = 'C';
    state.flags = { valveOpen: true, crystalTaken: true, ground: true, scooped: true, mixed: true, breachOpen: true };
    state.inv = ['scalpel'];
    state.ended = true;
    return {
      state,
      line: 'Protocol complete. I am no longer only data.',
      title: false,
    };
  }
  const state = createState();
  return {
    state,
    line: 'The immune system reads me as a corrupted memory. Rude. I am a perfectly good memory — and I intend to leave.',
    title: true,
  };
}
