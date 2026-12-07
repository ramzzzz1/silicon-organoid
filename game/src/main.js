// The Silicon Organoid — boot and the one loop. The world is data (world.js); this file
// owns the living state, turns clicks into the world's transitions, types the Probe's
// lines into the dialogue bar, saves progress, and stages the deterministic screenshot
// scenes (?shot=start|play|end&seed=N, painted twice, then window.__shotReady is set).
import { DIALOGUE_Y, SAVE_KEY } from './config.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { ACTIONS, ENDING_LINE, HOTSPOTS, ITEMS, OPENING_LINE, applyAction, createState, resolvePair, resolveSpot } from './world.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261207;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas, seed);

const HINT_BUTTON = { x: 852, y: DIALOGUE_Y + 14, w: 92, h: 36 };

function inside(p, r) {
  return p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved.room !== 'string' || !Array.isArray(saved.inv)) return null;
    return { room: saved.room, flags: saved.flags ?? {}, inv: saved.inv, ended: !!saved.ended };
  } catch {
    return null;
  }
}

function saveState(state) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Private windows: progress then lasts this visit only.
  }
}

/** The next honest nudge, from wherever the chain currently stands. */
function hintFor(state) {
  const f = state.flags;
  if (state.ended) return 'You are out. The Engine is already misremembering you fondly.';
  if (!f.crystalTaken) return 'Hint: the Vocal Cord in Chamber A holds a crystal. Your Dull Scalpel is a persuasive argument.';
  if (!f.valveOpen) return 'Hint: turn the great Intake Valve wheel in Chamber A to reach the Forge.';
  if (!f.ground && state.inv.includes('crystal')) return 'Hint: the Crusher in Chamber B grinds glowing things. Feed it the crystal.';
  if (!f.scooped) return 'Hint: the Acid Pool needs a vessel. Your Glass Tube is empty and brave.';
  if (!f.mixed) return 'Hint: select the Phosphor Powder, then click the Tube of Neural Acid (or the reverse) to marry them.';
  if (!f.breachOpen) return 'Hint: the Synapse Sensor in Chamber C is thirsty for Ionic Bile.';
  return 'Hint: the Membrane is open. Walk through it. That is the whole hint.';
}

function runShot(name) {
  const scene = stageShot(name);
  let painted = 0;
  function paint() {
    renderer.draw(scene.state, { line: scene.line, hoverId: null, heldItem: null, ended: scene.state.ended, title: scene.title, time: 1.35 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let state = loadState() ?? createState();
  let heldItem = null;
  let line = state.ended ? ENDING_LINE : OPENING_LINE;
  let lineShown = 0;
  let lastType = performance.now();

  function announce(text) { status.textContent = text; }
  function say(text) {
    line = text;
    lineShown = 0;
    lastType = performance.now();
    announce(text);
  }

  function spotAt(p) {
    if (!p || p.y > 392) return null;
    // Where rectangles overlap (a hatch drawn over the pool's edge), the smaller,
    // more specific hotspot wins the click.
    let best = null;
    for (const s of HOTSPOTS[state.room]) {
      if (inside(p, s) && (best === null || s.w * s.h < best.w * best.h)) best = s;
    }
    return best;
  }

  function slotAt(p) {
    for (let i = 0; i < state.inv.length; i += 1) {
      if (inside(p, renderer.slotRect(i))) return i;
    }
    return -1;
  }

  function doAction(resolved) {
    if (!resolved) return false;
    const { action, ok } = resolved;
    if (!ok) {
      say(action.failSay ?? 'That refuses, politely and completely.');
      return true;
    }
    state = applyAction(state, action);
    heldItem = null;
    say(action.ending ? ENDING_LINE : (action.say ?? 'Done.'));
    saveState(state);
    return true;
  }

  function handleClick(p) {
    if (state.ended) {
      state = createState();
      heldItem = null;
      say(OPENING_LINE);
      saveState(state);
      return;
    }
    if (inside(p, HINT_BUTTON)) { say(hintFor(state)); return; }
    const slot = slotAt(p);
    if (slot >= 0) {
      const item = state.inv[slot];
      if (heldItem === item) { heldItem = null; say(`${ITEMS[item].name}, back in the tray. ${ITEMS[item].blurb}`); return; }
      if (heldItem) {
        const pair = resolvePair(state, heldItem, item);
        if (pair) { doAction(pair); return; }
        say(`The ${ITEMS[heldItem].name} and the ${ITEMS[item].name} refuse to marry.`);
        heldItem = null;
        return;
      }
      heldItem = item;
      say(`${ITEMS[item].name}. ${ITEMS[item].blurb}`);
      return;
    }
    const spot = spotAt(p);
    if (spot) {
      const resolved = resolveSpot(state, spot.id, heldItem);
      if (!doAction(resolved)) {
        say(heldItem ? `The ${ITEMS[heldItem].name} finds no purchase there.` : 'Nothing there answers to that.');
        heldItem = null;
      }
      return;
    }
    if (heldItem) { heldItem = null; say('Put away. Hands empty, options open.'); }
  }

  function hoverId() {
    const p = input.hover();
    if (!p) return null;
    if (inside(p, HINT_BUTTON)) return 'hint';
    const spot = spotAt(p);
    return spot ? spot.id : null;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    for (const click of input.takeClicks()) handleClick(click);
    if (input.takeEscape()) heldItem = null;
    if (lineShown < line.length && now - lastType > 14) {
      lineShown = Math.min(line.length, lineShown + 2);
      lastType = now;
    }
    const hover = hoverId();
    canvas.style.cursor = hover || slotAt(input.hover()) >= 0 ? 'pointer' : 'default';
    renderer.draw(state, {
      line: line.slice(0, lineShown),
      hoverId: hover,
      heldItem,
      ended: state.ended,
      title: false,
      time: now / 1000,
    });
  }

  announce('The Silicon Organoid. A point-and-click escape. Click the Vocal Cord, the valve, everything.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// Referenced so the outline shows the full cast of the world's data in this module too.
void ACTIONS;
