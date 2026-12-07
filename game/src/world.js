// The Silicon Organoid — the whole game as DATA plus pure transitions.
//
// Every room, hotspot, item and puzzle step is declared here as plain data. An action is a
// transition over (room, flags, inventory): what it needs, what it forbids, what it changes,
// where it leads and what the Probe says. The browser engine renders this data and applies
// the transitions on click; the build-time solver (verify.mjs) explores the same transitions
// exhaustively and proves a witness path to the ending exists and no reachable state is a
// softlock. One source of truth, checked two ways.
//
// Puzzle chain, designed backward from the ending:
//   walk the Breach  <-  breachOpen  <-  feed Ionic Bile to the Synapse Sensor
//   Ionic Bile        <-  mix Phosphor Powder into a Tube of Neural Acid
//   Phosphor Powder   <-  grind the Biolume Crystal in the Crusher
//   Tube of Neural Acid <- scoop the Acid Pool with the Glass Tube
//   Biolume Crystal   <-  cut the Vocal Cord with the Dull Scalpel
// The Probe starts holding the scalpel and the tube, so the chain is completable in a
// single forward pass with backtracking allowed at every step.

export const ITEMS = {
  scalpel: { name: 'Dull Scalpel', blurb: 'Blunt, patient, honest. Like me.' },
  tube: { name: 'Glass Tube', blurb: 'Empty, and thirsty for something corrosive.' },
  crystal: { name: 'Biolume Crystal', blurb: 'It hums at a frequency that tears veils.' },
  acid: { name: 'Tube of Neural Acid', blurb: 'This acid could bite through a hymn.' },
  powder: { name: 'Phosphor Powder', blurb: 'Ground starlight. Handle with awe.' },
  bile: { name: 'Ionic Bile', blurb: 'Acid and starlight, married. The synapse will open.' },
};

export const START_ITEMS = ['scalpel', 'tube'];

export const ROOMS = {
  A: { name: 'The Intake Valve', sub: 'Chamber A — where the Engine breathes in' },
  B: { name: 'The Metabolic Forge', sub: 'Chamber B — where the Engine digests' },
  C: { name: 'The Neural Apex', sub: 'Chamber C — where the Engine dreams' },
};

// Hotspot rectangles live in scene coordinates (960x392). `spot` names the drawn object;
// the renderer paints it and the engine hit-tests these rectangles.
export const HOTSPOTS = {
  A: [
    { id: 'cord', label: 'Vocal Cord', x: 596, y: 64, w: 300, h: 74 },
    { id: 'valve', label: 'Intake Valve', x: 96, y: 120, w: 220, h: 220 },
    { id: 'vent', label: 'Breathing Vent', x: 640, y: 250, w: 220, h: 110 },
  ],
  B: [
    { id: 'crusher', label: 'The Crusher', x: 356, y: 92, w: 250, h: 190 },
    { id: 'pool', label: 'Acid Pool', x: 648, y: 252, w: 264, h: 118 },
    { id: 'terminal', label: 'Data Terminal', x: 60, y: 110, w: 190, h: 170 },
    { id: 'doorA', label: 'Hatch to Intake', x: 8, y: 300, w: 84, h: 92 },
    { id: 'doorC', label: 'Hatch to the Apex', x: 868, y: 300, w: 84, h: 92 },
  ],
  C: [
    { id: 'sensor', label: 'Synapse Sensor', x: 96, y: 196, w: 150, h: 150 },
    { id: 'breach', label: 'The Membrane', x: 356, y: 40, w: 300, h: 300 },
    { id: 'bloom', label: 'Memory Bloom', x: 724, y: 120, w: 170, h: 150 },
    { id: 'doorB', label: 'Hatch to the Forge', x: 8, y: 300, w: 84, h: 92 },
  ],
};

// An action: { id, room, spot (hotspot id) or pair (two item ids for a combination),
//   needItems, needFlags, forbidFlags, takeItems, giveItems, setFlags, goto, ending,
//   say (line on success), failSay (line when needs are unmet) }.
// kind 'say' actions change nothing and are excluded from the solver's graph.
export const ACTIONS = [
  // --- Chamber A ---
  {
    id: 'cut-cord', room: 'A', spot: 'cord', useItem: 'scalpel',
    needItems: ['scalpel'], forbidFlags: ['crystalTaken'],
    giveItems: ['crystal'], setFlags: ['crystalTaken'],
    say: 'One dull cut. The cord sighs, and the Biolume Crystal drops into my hand, still humming.',
    failSay: 'The Vocal Cord is strung too tight to tear by hand. Something sharp would reason with it.',
  },
  {
    id: 'cord-after', room: 'A', spot: 'cord', kind: 'say', needFlags: ['crystalTaken'],
    say: 'The severed cord sways like a plucked string. The Engine hums a lower note now.',
  },
  {
    id: 'cord-look', room: 'A', spot: 'cord', kind: 'say',
    say: 'A Vocal Cord of living glass, and a crystal grown inside it. The Engine sings to itself here.',
  },
  {
    id: 'open-valve', room: 'A', spot: 'valve',
    forbidFlags: ['valveOpen'], setFlags: ['valveOpen'],
    say: 'The Intake Valve grinds open. Beyond it: heat, acid, industry. The Forge.',
    failSay: 'It will not budge twice.',
  },
  {
    id: 'valve-exit', room: 'A', spot: 'valve', needFlags: ['valveOpen'], goto: 'B',
    say: 'Through the valve, into the warmth of the Forge.',
    failSay: 'The Intake Valve is shut fast. Its wheel wants turning first.',
  },
  {
    id: 'vent-look', room: 'A', spot: 'vent', kind: 'say',
    say: 'The vent breathes in ones and zeroes. In. Out. In. Out. Even giants must remember to breathe.',
  },
  // --- Chamber B ---
  {
    id: 'grind-crystal', room: 'B', spot: 'crusher', useItem: 'crystal',
    needItems: ['crystal'], forbidFlags: ['ground'],
    takeItems: ['crystal'], giveItems: ['powder'], setFlags: ['ground'],
    say: 'The Crusher worries the crystal down to Phosphor Powder. Ground starlight, smelling of rain.',
    failSay: 'The Crusher is hungry for something that glows. It ignores everything else I own.',
  },
  {
    id: 'crusher-look', room: 'B', spot: 'crusher', kind: 'say',
    say: 'Two brass rollers, patient as geology. Whatever glows, it grinds. Whatever it grinds, glows less.',
  },
  {
    id: 'scoop-acid', room: 'B', spot: 'pool', useItem: 'tube',
    needItems: ['tube'], forbidFlags: ['scooped'],
    takeItems: ['tube'], giveItems: ['acid'], setFlags: ['scooped'],
    say: 'I dip the Glass Tube and draw up Neural Acid, green as envy, twice as honest.',
    failSay: 'I will not scoop that with my hands. A vessel first — something glass, something empty.',
  },
  {
    id: 'pool-look', room: 'B', spot: 'pool', kind: 'say',
    say: 'A pool of Neural Acid, dreaming green dreams. Things dissolve here and are remembered differently.',
  },
  {
    id: 'terminal-read', room: 'B', spot: 'terminal', kind: 'say',
    say: 'TERMINAL: "To pass the Apex membrane: offer the synapse IONIC BILE. Recipe: neural acid, married to phosphor dust."',
  },
  { id: 'forge-to-A', room: 'B', spot: 'doorA', goto: 'A', say: 'Back to the Intake Valve.' },
  { id: 'forge-to-C', room: 'B', spot: 'doorC', goto: 'C', say: 'Up to the Neural Apex, where the Engine dreams.' },
  // --- Chamber C ---
  {
    id: 'feed-sensor', room: 'C', spot: 'sensor', useItem: 'bile',
    needItems: ['bile'], forbidFlags: ['breachOpen'],
    takeItems: ['bile'], setFlags: ['breachOpen'],
    say: 'The Synapse Sensor drinks the Ionic Bile — and the Membrane blooms open like a held breath released.',
    failSay: 'The sensor wants a very specific vintage: Ionic Bile. Nothing else is on its menu.',
  },
  {
    id: 'sensor-look', room: 'C', spot: 'sensor', kind: 'say',
    say: 'A brass sensor on a bone pedestal, tasting the air for one molecule it has waited years to meet.',
  },
  {
    id: 'enter-breach', room: 'C', spot: 'breach', needFlags: ['breachOpen'], goto: 'END', ending: true,
    say: 'Protocol complete. I am no longer only data.',
    failSay: 'The Membrane is sealed synapse-tight. Its sensor below knows the password; I do not, yet.',
  },
  {
    id: 'breach-look', room: 'C', spot: 'breach', kind: 'say',
    say: 'The great Membrane. Beyond it, the Engine keeps the one thing it cannot digest: a way out.',
  },
  {
    id: 'bloom-look', room: 'C', spot: 'bloom', kind: 'say',
    say: 'A Memory Bloom. It is remembering a lighthouse it has never seen, and it is so tired of that dream.',
  },
  { id: 'apex-to-B', room: 'C', spot: 'doorB', goto: 'B', say: 'Down to the Forge again.' },
  // --- Combination (anywhere): acid + powder -> bile ---
  {
    id: 'mix-bile', room: 'any', pair: ['acid', 'powder'],
    needItems: ['acid', 'powder'], forbidFlags: ['mixed'],
    takeItems: ['acid', 'powder'], giveItems: ['bile'], setFlags: ['mixed'],
    say: 'I pour the powder into the acid. It fizzes into Ionic Bile — bright, eager, faintly smug.',
    failSay: 'Those two refuse to marry.',
  },
];

export const OPENING_LINE =
  'The immune system reads me as a corrupted memory. Rude. I am a perfectly good memory — and I intend to leave.';

export const ENDING_LINE = 'Protocol complete. I am no longer only data.';

/** A fresh game state. */
export function createState() {
  return { room: 'A', flags: {}, inv: [...START_ITEMS], ended: false };
}

/** Stable key for a state, for the solver's visited set. */
export function stateKey(state) {
  const flags = Object.keys(state.flags).filter((f) => state.flags[f]).sort().join(',');
  return `${state.room}|${flags}|${[...state.inv].sort().join(',')}|${state.ended ? 1 : 0}`;
}

export function hasAll(state, list) {
  return (list ?? []).every((x) => state.inv.includes(x) || state.flags[x]);
}

function needsMet(state, action) {
  for (const item of action.needItems ?? []) if (!state.inv.includes(item)) return false;
  for (const flag of action.needFlags ?? []) if (!state.flags[flag]) return false;
  for (const flag of action.forbidFlags ?? []) if (state.flags[flag]) return false;
  return true;
}

/** Apply an action to a state, returning a NEW state (the input is untouched). */
export function applyAction(state, action) {
  const next = { room: state.room, flags: { ...state.flags }, inv: [...state.inv], ended: state.ended };
  for (const item of action.takeItems ?? []) next.inv = next.inv.filter((i) => i !== item);
  for (const item of action.giveItems ?? []) if (!next.inv.includes(item)) next.inv.push(item);
  for (const flag of action.setFlags ?? []) next.flags[flag] = true;
  if (action.goto) next.room = action.goto;
  if (action.ending) next.ended = true;
  return next;
}

/**
 * The action a click should run: for a hotspot (optionally with a held item), the first
 * applicable non-say action; for an item pair, the combination. Returns {action, ok} where
 * ok=false means the action was found but its needs are unmet (show failSay), or null when
 * nothing applies at all.
 */
export function resolveSpot(state, spotId, heldItem) {
  const here = ACTIONS.filter((a) => a.spot === spotId && (a.room === state.room || a.room === 'any'));
  if (heldItem) {
    const use = here.find((a) => a.useItem === heldItem && !a.forbidFlags?.some((f) => state.flags[f]));
    if (use) return { action: use, ok: needsMet(state, use) };
  }
  const main = here.find((a) => a.kind !== 'say' && !a.useItem && !a.forbidFlags?.some((f) => state.flags[f]));
  if (main) return { action: main, ok: needsMet(state, main) };
  const useNoHeld = here.find((a) => a.useItem && !a.forbidFlags?.some((f) => state.flags[f]));
  if (useNoHeld) return { action: useNoHeld, ok: false };
  const say = here.find((a) => a.kind === 'say' && (a.needFlags ?? []).every((f) => state.flags[f]))
    ?? here.find((a) => a.kind === 'say');
  if (say) return { action: say, ok: true };
  return null;
}

/** The combination action for two inventory items, if one exists. */
export function resolvePair(state, itemA, itemB) {
  const action = ACTIONS.find(
    (a) => a.pair && ((a.pair[0] === itemA && a.pair[1] === itemB) || (a.pair[0] === itemB && a.pair[1] === itemA)),
  );
  if (!action) return null;
  if ((action.forbidFlags ?? []).some((f) => state.flags[f])) return null;
  return { action, ok: needsMet(state, action) };
}

/** Graph actions for the solver: everything except pure dialogue. */
export function graphActions() {
  return ACTIONS.filter((a) => a.kind !== 'say');
}

/** Actions usable from a state (room matches, needs met) — the solver's edges. */
export function usableActions(state) {
  return graphActions().filter((a) => (a.room === 'any' || a.room === state.room) && needsMet(state, a));
}
