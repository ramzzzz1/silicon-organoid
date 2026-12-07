// The Silicon Organoid — renderer. Every scene is PAINTED with canvas code (gradients,
// seeded vein paths, brass and glass shapes): no image files, no network, instant load,
// and a look — deep maroon flesh against electric cyan nerve-light — that no pastel
// cottage scene can be confused with. The Probe, a palm-sized silver robot, stands in
// every room; hotspots shimmer faintly and outline on hover with their name.
import { FIELD, SCENE, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INK } from './config.js';
import { createRandom, range } from './random.js';
import { HOTSPOTS, ITEMS, ROOMS } from './world.js';

const SLOT = 76;
const SLOT_GAP = 10;
const SLOT_X = 16;
const SLOT_Y = INVENTORY_Y + 6;

/** Pre-grown texture per room (veins, speckles, motes) from the run's seed. */
function growTexture(seed, roomIndex) {
  const next = createRandom(seed * 31 + roomIndex * 1013 + 7);
  const veins = [];
  for (let i = 0; i < 7; i += 1) {
    const y = range(next, 20, SCENE.height - 40);
    const pts = [];
    for (let x = -20; x <= SCENE.width + 20; x += 80) pts.push([x, y + range(next, -26, 26)]);
    veins.push(pts);
  }
  const speckles = [];
  for (let i = 0; i < 130; i += 1) speckles.push([range(next, 0, SCENE.width), range(next, 0, SCENE.height), range(next, 0.6, 2.2)]);
  const motes = [];
  for (let i = 0; i < 26; i += 1) motes.push([range(next, 0, SCENE.width), range(next, 0, SCENE.height), range(next, 0.4, 1.4), range(next, 0, 6.28)]);
  return { veins, speckles, motes };
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const textures = { A: growTexture(seed, 0), B: growTexture(seed, 1), C: growTexture(seed, 2) };

  function fleshBackdrop(room, t) {
    const g = ctx.createLinearGradient(0, 0, 0, SCENE.height);
    g.addColorStop(0, INK.flesh);
    g.addColorStop(0.7, INK.fleshDark);
    g.addColorStop(1, INK.shadow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SCENE.width, SCENE.height);
    const tex = textures[room];
    // Veins: quiet darker rivers under the skin, one faintly lit nerve in cyan.
    for (let i = 0; i < tex.veins.length; i += 1) {
      const pts = tex.veins[i];
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let j = 1; j < pts.length; j += 1) ctx.lineTo(pts[j][0], pts[j][1]);
      ctx.strokeStyle = i === 2 ? INK.cyanDim : INK.vein;
      ctx.globalAlpha = i === 2 ? 0.5 + 0.18 * Math.sin(t * 1.7) : 0.55;
      ctx.lineWidth = i === 2 ? 2 : 5;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const [x, y, r] of tex.speckles) {
      ctx.fillStyle = INK.fleshLight;
      ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Floor: a darker walkway band.
    ctx.fillStyle = 'rgba(10,2,6,0.55)';
    ctx.fillRect(0, SCENE.height - 46, SCENE.width, 46);
    // Drifting glow motes.
    for (const [x, y, r, ph] of tex.motes) {
      ctx.fillStyle = INK.cyan;
      ctx.globalAlpha = 0.16 + 0.12 * Math.sin(t * 0.9 + ph);
      ctx.beginPath(); ctx.arc(x, y + 6 * Math.sin(t * 0.5 + ph), r, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function brassCircle(x, y, r) {
    const g = ctx.createRadialGradient(x - r / 3, y - r / 3, r / 6, x, y, r);
    g.addColorStop(0, '#e8bc62');
    g.addColorStop(0.7, INK.brass);
    g.addColorStop(1, INK.brassDark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  }

  function drawRoomA(state, t) {
    // The Intake Valve: a great brass wheel in the flesh wall.
    const cx = 206, cy = 230;
    brassCircle(cx, cy, 104);
    ctx.fillStyle = INK.fleshDark;
    ctx.beginPath(); ctx.arc(cx, cy, 78, 0, 6.29); ctx.fill();
    ctx.strokeStyle = INK.brass;
    ctx.lineWidth = 10;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * 6.283 + (state.flags.valveOpen ? 0.5 : 0);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 74 * Math.cos(a), cy + 74 * Math.sin(a));
      ctx.stroke();
    }
    brassCircle(cx, cy, 20);
    if (state.flags.valveOpen) {
      ctx.fillStyle = 'rgba(62,230,255,0.14)';
      ctx.fillRect(cx + 92, cy - 96, 26, 192);
    }
    // The Vocal Cord: a glowing glass cord strung across the upper wall, crystal inside.
    const sag = 10 + 3 * Math.sin(t * 2.2);
    ctx.strokeStyle = INK.cyan;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(596, 84);
    ctx.quadraticCurveTo(746, 84 + sag * 2, 896, 84);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK.steelDark;
    ctx.fillRect(588, 70, 16, 28);
    ctx.fillRect(888, 70, 16, 28);
    if (!state.flags.crystalTaken) {
      const x = 746, y = 84 + sag;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.2 * Math.sin(t * 2.2));
      ctx.fillStyle = INK.cyan;
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(13, 0); ctx.lineTo(0, 22); ctx.lineTo(-13, 0); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(6, -2); ctx.lineTo(-6, -2); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // The Breathing Vent: a dark slatted oval that slowly sighs.
    const vx = 750, vy = 305;
    ctx.fillStyle = '#170309';
    ctx.beginPath(); ctx.ellipse(vx, vy, 108, 52, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = INK.vein; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = INK.steelDark; ctx.lineWidth = 5;
    const open = 4 + 2.5 * Math.sin(t * 0.8);
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(vx - 84, vy + i * 16 - open / 2);
      ctx.lineTo(vx + 84, vy + i * 16 - open / 2);
      ctx.stroke();
    }
  }

  function drawRoomB(state, t) {
    // The Crusher: a brass housing with two rollers.
    ctx.fillStyle = INK.steelDark;
    ctx.fillRect(366, 102, 230, 170);
    ctx.fillStyle = '#39434a';
    ctx.fillRect(366, 102, 230, 26);
    ctx.fillStyle = INK.brass;
    ctx.fillRect(356, 84, 250, 18);
    const spin = t * (state.flags.ground ? 0 : 1.4);
    for (const [rx, dir] of [[446, 1], [516, -1]]) {
      ctx.save();
      ctx.translate(rx, 205);
      ctx.rotate(spin * dir);
      brassCircle(0, 0, 34);
      ctx.fillStyle = INK.brassDark;
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(1.571);
        ctx.fillRect(-5, -32, 10, 16);
      }
      ctx.restore();
    }
    ctx.fillStyle = '#170309';
    ctx.fillRect(426, 128, 110, 20);
    // The Acid Pool: a glowing green meniscus with rising bubbles.
    const px = 780, py = 322;
    ctx.fillStyle = '#0d2b18';
    ctx.beginPath(); ctx.ellipse(px, py + 16, 128, 40, 0, 0, 6.29); ctx.fill();
    const ag = ctx.createRadialGradient(px, py, 8, px, py, 128);
    ag.addColorStop(0, '#baffd2');
    ag.addColorStop(0.4, INK.acid);
    ag.addColorStop(1, '#1d7a44');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.ellipse(px, py, 126, 34, 0, 0, 6.29); ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      const bx = px - 90 + ((i * 37 + Math.floor(t * 22)) % 180);
      const by = py - 4 - ((t * 14 + i * 9) % 16);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 3), 0, 6.29); ctx.stroke();
    }
    // The Data Terminal: a bone-white cabinet, cyan screen, honest text.
    ctx.fillStyle = '#d8d2c2';
    ctx.fillRect(70, 118, 170, 150);
    ctx.fillStyle = '#0a1418';
    ctx.fillRect(84, 132, 142, 96);
    ctx.fillStyle = INK.cyan;
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText('SYNAPSE MENU', 94, 152);
    ctx.fillText('--------------', 94, 168);
    ctx.fillText('IONIC BILE =', 94, 186);
    ctx.fillText(' ACID + DUST', 94, 202);
    ctx.fillStyle = INK.cyanDim;
    ctx.fillRect(84, 240, 142, 8);
    // Hatches at floor level, both ends.
    for (const hx of [50, 910]) {
      ctx.fillStyle = '#241016';
      ctx.fillRect(hx - 34, 306, 68, 86);
      ctx.strokeStyle = INK.brass; ctx.lineWidth = 3; ctx.strokeRect(hx - 34, 306, 68, 86);
      ctx.fillStyle = INK.brass;
      ctx.beginPath(); ctx.arc(hx, 350, 6, 0, 6.29); ctx.fill();
    }
  }

  function drawRoomC(state, t) {
    // The Membrane: a vast translucent dome; open, it is a rift of white light.
    const cx = 506, cy = 190;
    if (state.flags.breachOpen) {
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 210);
      rg.addColorStop(0, 'rgba(255,255,255,0.98)');
      rg.addColorStop(0.35, 'rgba(190,245,255,0.85)');
      rg.addColorStop(1, 'rgba(62,230,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(cx, cy, 150, 168, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * 6.283 + 0.4 * Math.sin(t + i);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + 190 * Math.cos(a), cy + 196 * Math.sin(a));
        ctx.globalAlpha = 0.35;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      const mg = ctx.createRadialGradient(cx - 40, cy - 60, 20, cx, cy, 190);
      mg.addColorStop(0, 'rgba(142,47,69,0.95)');
      mg.addColorStop(0.75, 'rgba(74,18,32,0.92)');
      mg.addColorStop(1, 'rgba(42,10,18,0.9)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.ellipse(cx, cy, 148, 166, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = INK.cyanDim;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7 + 0.2 * Math.sin(t * 1.3);
      ctx.beginPath(); ctx.ellipse(cx, cy, 148, 166, 0, 0, 6.29); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(62,230,255,0.35)';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 60 + i * 26, 70 + i * 30, 0, 0, 6.29);
        ctx.stroke();
      }
    }
    // The Synapse Sensor: a bone pedestal with a brass tasting dish.
    ctx.fillStyle = '#d8d2c2';
    ctx.fillRect(150, 300, 42, 62);
    brassCircle(171, 292, 40);
    ctx.fillStyle = state.flags.breachOpen ? INK.acid : '#170309';
    ctx.beginPath(); ctx.ellipse(171, 290, 28, 10, 0, 0, 6.29); ctx.fill();
    // The Memory Bloom: a pale flower remembering other games.
    const bx = 809, by = 250;
    ctx.strokeStyle = '#7fae7a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(bx, 362); ctx.quadraticCurveTo(bx + 8, 300, bx, by + 26); ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * 6.283 + 0.15 * Math.sin(t * 0.9 + i);
      ctx.fillStyle = i % 2 ? '#e8d9f2' : '#c9a8e0';
      ctx.beginPath();
      ctx.ellipse(bx + 22 * Math.cos(a), by + 22 * Math.sin(a), 15, 8, a, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(bx, by, 9, 0, 6.29); ctx.fill();
    // Hatch back to the Forge.
    ctx.fillStyle = '#241016';
    ctx.fillRect(16, 306, 68, 86);
    ctx.strokeStyle = INK.brass; ctx.lineWidth = 3; ctx.strokeRect(16, 306, 68, 86);
    ctx.fillStyle = INK.brass;
    ctx.beginPath(); ctx.arc(50, 350, 6, 0, 6.29); ctx.fill();
  }

  /** The Probe: a palm-sized silver robot with one cyan eye and strong opinions. */
  function drawProbe(x, y, t, facing) {
    const bob = 3 * Math.sin(t * 2);
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing, 1);
    // Shadow stays on the floor while the body bobs.
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 34 - bob, 26, 6, 0, 0, 6.29); ctx.fill();
    // Legs and feet.
    ctx.fillStyle = INK.steelDark;
    ctx.fillRect(-13, 18, 9, 14);
    ctx.fillRect(4, 18, 9, 14);
    ctx.fillRect(-16, 30, 14, 5);
    ctx.fillRect(2, 30, 14, 5);
    // Body: a rounded silver capsule with a brass heart-light.
    const bg = ctx.createLinearGradient(-20, -18, 20, 24);
    bg.addColorStop(0, '#e6edf2');
    bg.addColorStop(0.55, INK.steel);
    bg.addColorStop(1, INK.steelDark);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(-20, -16, 40, 38, 12); ctx.fill();
    ctx.fillStyle = INK.brass;
    ctx.beginPath(); ctx.arc(0, 4, 5 + Math.sin(t * 3), 0, 6.29); ctx.fill();
    // Arms.
    ctx.strokeStyle = INK.steelDark; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(-27, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(27, 10); ctx.stroke();
    // Head: a dome with one great cyan eye.
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(0, -30, 17, 3.14, 0); ctx.fill();
    ctx.fillRect(-17, -30, 34, 6);
    ctx.fillStyle = '#0a1418';
    ctx.beginPath(); ctx.arc(4, -26, 9, 0, 6.29); ctx.fill();
    ctx.fillStyle = INK.cyan;
    ctx.beginPath(); ctx.arc(4, -26, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(6, -28, 2, 0, 6.29); ctx.fill();
    // Antenna with a blinking tip.
    ctx.strokeStyle = INK.steelDark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -56); ctx.stroke();
    ctx.fillStyle = Math.sin(t * 4) > 0 ? INK.cyan : INK.cyanDim;
    ctx.beginPath(); ctx.arc(0, -59, 3.4, 0, 6.29); ctx.fill();
    ctx.restore();
  }

  function drawItemIcon(item, x, y, size) {
    const cx = x + size / 2, cy = y + size / 2;
    ctx.save();
    ctx.translate(cx, cy);
    if (item === 'scalpel') {
      ctx.rotate(-0.7);
      ctx.fillStyle = INK.steel;
      ctx.beginPath(); ctx.moveTo(-4, -22); ctx.lineTo(5, 8); ctx.lineTo(-4, 12); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK.brassDark;
      ctx.fillRect(-5, 10, 9, 14);
    } else if (item === 'tube' || item === 'acid' || item === 'bile') {
      ctx.strokeStyle = '#dfe9ee'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-10, -22, 20, 44, 6); ctx.stroke();
      if (item !== 'tube') {
        ctx.fillStyle = item === 'acid' ? INK.acid : '#54f2d0';
        ctx.beginPath(); ctx.roundRect(-7, -4, 14, 24, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath(); ctx.arc(-2, 4, 2.4, 0, 6.29); ctx.arc(3, 12, 1.8, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = INK.brass;
      ctx.fillRect(-11, -26, 22, 6);
    } else if (item === 'crystal') {
      ctx.fillStyle = INK.cyan;
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(14, 0); ctx.lineTo(0, 24); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(7, -2); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill();
    } else if (item === 'powder') {
      ctx.fillStyle = '#8a6d3b';
      ctx.beginPath(); ctx.moveTo(-13, 20); ctx.lineTo(-8, -8); ctx.lineTo(8, -8); ctx.lineTo(13, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      for (const [sx, sy] of [[-6, -14], [0, -19], [6, -13], [-2, -10], [4, -17]]) {
        ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 6.29); ctx.fill();
      }
      ctx.strokeStyle = INK.brass; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Draw one frame. view = { line, hoverId, heldItem, ended, title (bool), time }.
   */
  function draw(state, view) {
    const t = view.time;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    fleshBackdrop(state.room, t);
    if (state.room === 'A') drawRoomA(state, t);
    else if (state.room === 'B') drawRoomB(state, t);
    else drawRoomC(state, t);

    // The Probe stands on the floor of whichever room it is in.
    const probeX = state.room === 'A' ? 430 : state.room === 'B' ? 250 : 300;
    drawProbe(probeX, 322, t, 1);

    // Hotspots: a faint shimmer on each, a clear outline + name for the hovered one.
    for (const spot of HOTSPOTS[state.room]) {
      ctx.strokeStyle = 'rgba(62,230,255,0.20)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -t * 12;
      ctx.beginPath(); ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 10); ctx.stroke();
      ctx.setLineDash([]);
      if (view.hoverId === spot.id) {
        ctx.strokeStyle = INK.cyan;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 10); ctx.stroke();
        ctx.font = '600 15px system-ui, sans-serif';
        const w = ctx.measureText(spot.label).width + 18;
        const lx = Math.min(spot.x, FIELD.width - w - 8);
        const ly = Math.max(6, spot.y - 30);
        ctx.fillStyle = 'rgba(8,10,16,0.88)';
        ctx.beginPath(); ctx.roundRect(lx, ly, w, 24, 6); ctx.fill();
        ctx.fillStyle = INK.cyan;
        ctx.fillText(spot.label, lx + 9, ly + 17);
      }
    }

    // Room title, top-left, small and confident.
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,233,220,0.92)';
    ctx.fillText(ROOMS[state.room].name, 16, 28);
    ctx.font = '12.5px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242,233,220,0.55)';
    ctx.fillText(ROOMS[state.room].sub, 16, 47);

    if (view.title) {
      ctx.textAlign = 'center';
      ctx.font = '800 44px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(10,4,8,0.55)';
      ctx.fillText('THE SILICON ORGANOID', 482, 106);
      ctx.fillStyle = INK.bone;
      ctx.fillText('THE SILICON ORGANOID', 480, 103);
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillStyle = INK.cyan;
      ctx.fillText('a point-and-click escape from inside a living computer', 480, 130);
      ctx.textAlign = 'left';
    }

    // Dialogue bar.
    ctx.fillStyle = '#0d0f16';
    ctx.fillRect(0, DIALOGUE_Y, FIELD.width, DIALOGUE_H);
    ctx.fillStyle = INK.cyan;
    ctx.fillRect(0, DIALOGUE_Y, FIELD.width, 2);
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillStyle = INK.brass;
    ctx.fillText('P R O B E', 16, DIALOGUE_Y + 18);
    ctx.font = '16.5px system-ui, sans-serif';
    ctx.fillStyle = INK.bone;
    wrapText(view.line, 16, DIALOGUE_Y + 40, FIELD.width - 150, 20);

    // Hint button, right end of the dialogue bar.
    ctx.fillStyle = view.hoverId === 'hint' ? INK.cyanDim : '#1a2230';
    ctx.beginPath(); ctx.roundRect(852, DIALOGUE_Y + 14, 92, 36, 8); ctx.fill();
    ctx.fillStyle = INK.bone;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText('HINT ?', 872, DIALOGUE_Y + 37);

    // Inventory strip.
    ctx.fillStyle = '#11141d';
    ctx.fillRect(0, INVENTORY_Y, FIELD.width, FIELD.height - INVENTORY_Y);
    state.inv.forEach((item, i) => {
      const x = SLOT_X + i * (SLOT + SLOT_GAP);
      const y = SLOT_Y;
      ctx.fillStyle = view.heldItem === item ? '#243447' : '#1a1f2b';
      ctx.beginPath(); ctx.roundRect(x, y, SLOT, SLOT - 4, 9); ctx.fill();
      ctx.strokeStyle = view.heldItem === item ? INK.cyan : 'rgba(242,233,220,0.18)';
      ctx.lineWidth = view.heldItem === item ? 2.5 : 1.2;
      ctx.beginPath(); ctx.roundRect(x, y, SLOT, SLOT - 4, 9); ctx.stroke();
      drawItemIcon(item, x + 4, y + 2, SLOT - 8);
    });
    if (view.heldItem) {
      ctx.fillStyle = INK.cyan;
      ctx.font = '13px system-ui, sans-serif';
      const label = `Using: ${ITEMS[view.heldItem].name} — click a hotspot, or click the item again to put it down.`;
      ctx.fillText(label, SLOT_X + state.inv.length * (SLOT + SLOT_GAP) + 10, INVENTORY_Y + 48);
    }

    // Ending card.
    if (view.ended) {
      ctx.fillStyle = 'rgba(6,4,10,0.62)';
      ctx.fillRect(0, 0, FIELD.width, SCENE.height);
      ctx.textAlign = 'center';
      ctx.font = '800 40px system-ui, sans-serif';
      ctx.fillStyle = INK.bone;
      ctx.fillText('THE PROBE LEAVES', 480, 168);
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillStyle = INK.cyan;
      ctx.fillText('Protocol complete. I am no longer only data.', 480, 204);
      ctx.fillStyle = 'rgba(242,233,220,0.8)';
      ctx.font = '14.5px system-ui, sans-serif';
      ctx.fillText('The Silicon Organoid — a complete escape in nine moves, proven softlock-free.', 480, 238);
      ctx.fillText('Click anywhere to play again.', 480, 264);
      ctx.textAlign = 'left';
    }
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = String(text).split(' ');
    let line = '';
    let ly = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, ly);
        line = word;
        ly += lineHeight;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, ly);
  }

  return { draw, slotRect: (i) => ({ x: SLOT_X + i * (SLOT + SLOT_GAP), y: SLOT_Y, w: SLOT, h: SLOT - 4 }) };
}
