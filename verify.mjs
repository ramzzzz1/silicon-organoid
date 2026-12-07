// verify.mjs — build-time proof that The Silicon Organoid is finishable and softlock-free.
//
// The game's content is data (game/src/world.js), so the whole game is a finite state
// graph over (room, flags, inventory). This script explores EVERY reachable state and
// checks three things:
//   1. WITNESS   — at least one action sequence leads from the start to the ending.
//   2. NO SOFTLOCK — every reachable state can still reach the ending (reverse
//      reachability from all ending states over the same edges).
//   3. NO DEAD CONTENT — every room and every item appears in some reachable state.
// Any failure prints the offending state and exits 1. Run: node verify.mjs
import { createState, applyAction, usableActions, stateKey, ITEMS, ROOMS } from './game/src/world.js';

const start = createState();
const startKey = stateKey(start);

// Forward exploration: collect every reachable state and every edge.
const states = new Map([[startKey, start]]);
const edges = new Map(); // key -> [nextKey]
const queue = [start];
while (queue.length > 0) {
  const state = queue.shift();
  const key = stateKey(state);
  const nextKeys = [];
  for (const action of usableActions(state)) {
    const next = applyAction(state, action);
    const nextKey = stateKey(next);
    nextKeys.push(nextKey);
    if (!states.has(nextKey)) {
      states.set(nextKey, next);
      queue.push(next);
    }
  }
  edges.set(key, nextKeys);
}

// Reverse reachability from every ending state.
const canFinish = new Set();
const reverse = new Map();
for (const [from, tos] of edges) {
  for (const to of tos) {
    if (!reverse.has(to)) reverse.set(to, []);
    reverse.get(to).push(from);
  }
}
const stack = [];
for (const [key, state] of states) if (state.ended) { canFinish.add(key); stack.push(key); }
while (stack.length > 0) {
  const key = stack.pop();
  for (const prev of reverse.get(key) ?? []) {
    if (!canFinish.has(prev)) { canFinish.add(prev); stack.push(prev); }
  }
}

// Witness path: BFS from the start to the nearest ending state, remembering parents.
const parent = new Map([[startKey, null]]);
const bfs = [startKey];
let witnessEnd = null;
while (bfs.length > 0 && witnessEnd === null) {
  const key = bfs.shift();
  if (states.get(key).ended) { witnessEnd = key; break; }
  for (const nextKey of edges.get(key) ?? []) {
    if (!parent.has(nextKey)) { parent.set(nextKey, key); bfs.push(nextKey); }
  }
}

let failed = false;
const fail = (msg) => { console.error(`verify: FAIL — ${msg}`); failed = true; };

if (witnessEnd === null) fail('no witness: no action sequence reaches the ending');
const softlocks = [...states.keys()].filter((k) => !canFinish.has(k));
if (softlocks.length > 0) fail(`${softlocks.length} softlocked state(s), e.g. ${softlocks[0]}`);
const seenRooms = new Set([...states.values()].map((s) => s.room));
for (const room of Object.keys(ROOMS)) if (!seenRooms.has(room)) fail(`room ${room} is unreachable`);
const seenItems = new Set([...states.values()].flatMap((s) => s.inv));
for (const item of Object.keys(ITEMS)) if (!seenItems.has(item)) fail(`item ${item} never appears in any reachable state`);

if (failed) process.exit(1);

let length = 0;
for (let k = witnessEnd; parent.get(k) !== null && parent.get(k) !== undefined; k = parent.get(k)) length += 1;
console.log(`verify: OK — ${states.size} reachable states, 0 softlocks, witness path to the ending in ${length} actions, all rooms and items reachable.`);
