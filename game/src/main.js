// main.js — bootstrap: canvas setup, mouse input, the game loop, and the
// ?shot= staging used to photograph the game for its screenshots.
// Exposes window.__game so a headless play-test can drive and inspect it.

import { state, resetState } from './state.js';
import { SCENES, visibleHotspots, hotspotById } from './scenes.js';
import { hasDialogue, advanceDialogue, sayLines, say } from './dialogue.js';
import { slotAt } from './inventory.js';
import { handleHotspot, goToScene } from './puzzles.js';
import { drawGame } from './render.js';
import { ensureAudio, blip } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const WIN_BUTTON = { x: 540, y: 480, w: 200, h: 52 };

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * 1280,
    y: ((e.clientY - r.top) / r.height) * 800,
  };
}

function hotspotAt(x, y) {
  for (const h of visibleHotspots(state)) {
    const r = h.r * 0.42 + 14;
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= r * r) return h;
  }
  return null;
}

function updateHover(x, y) {
  state.hover = null;
  state.hoverSlot = -1;
  if (!state.started || state.won) return;
  if (y >= 724) {
    state.hoverSlot = slotAt(x, y);
    return;
  }
  if (hasDialogue()) return;
  const h = hotspotAt(x, y);
  if (h) state.hover = h.id;
  canvas.style.cursor = h ? 'pointer' : state.hoverSlot >= 0 ? 'pointer' : 'default';
}

function walkTo(x, then) {
  const floorY = SCENES[state.scene].floorY;
  state.wren.targetX = Math.max(60, Math.min(1220, x));
  state.wren.dir = state.wren.targetX >= state.wren.x ? 1 : -1;
  state.pendingAction = then || null;
}

function onClick(e) {
  ensureAudio();
  state.clicks++;
  const { x, y } = toGameCoords(e);
  if (!state.started) {
    state.started = true;
    state.startTime = Date.now();
    sayLines([
      ['Wren', 'Gull Rock. Three days of storm, and the lamp has been dark for all of them.'],
      ['Wren', 'Mara would never let the light go out\u2026 unless she couldn\u2019t.'],
    ]);
    blip(440, 0.1);
    return;
  }
  if (state.won && state.dialogue.length === 0) {
    if (x >= WIN_BUTTON.x && x <= WIN_BUTTON.x + WIN_BUTTON.w && y >= WIN_BUTTON.y && y <= WIN_BUTTON.y + WIN_BUTTON.h) {
      resetState();
      state.started = true;
      state.startTime = Date.now();
    }
    return;
  }
  // Inventory clicks always work, even while a line is showing.
  if (y >= 724) {
    const slot = slotAt(x, y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      state.selected = state.selected === id ? null : id;
      blip(state.selected ? 520 : 380, 0.07);
    }
    return;
  }
  if (hasDialogue()) {
    advanceDialogue();
    blip(600, 0.05);
    return;
  }
  const h = hotspotAt(x, y);
  if (h) {
    // Walk over, then use: walking and using answer at once.
    const dist = Math.abs(state.wren.x - h.x);
    if (dist < 120 || state.scene === 'lamp') {
      handleHotspot(h.id);
    } else {
      walkTo(h.x - 90 * state.wren.dir, h.id);
    }
    return;
  }
  walkTo(x, null);
}

function tick(t) {
  // walking
  const w = state.wren;
  if (w.targetX !== null) {
    const step = 4.2;
    const dx = w.targetX - w.x;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.targetX = null;
      if (state.pendingAction) {
        const action = state.pendingAction;
        state.pendingAction = null;
        handleHotspot(action);
      }
    } else {
      w.x += Math.sign(dx) * step;
      w.dir = Math.sign(dx);
    }
  }
  drawGame(ctx, t);
  requestAnimationFrame(tick);
}

// ---- screenshot staging --------------------------------------------------
// ?shot=cover | dialogue | puzzle | win stages a real game state so the
// screenshots are true renders of the game's own code.

function applyShot(shot) {
  state.shot = shot;
  state.started = true;
  state.startTime = Date.now() - 1000 * 60 * 4;
  state.clicks = shot === 'win' ? 41 : 23;
  if (shot === 'cover') {
    state.scene = 'cliff';
    state.inventory = ['oilcan', 'key'];
    state.flags.oilTaken = true;
    state.flags.talkedToTom = true;
    state.flags.hasKey = true;
    state.wren.x = 600;
    sayLines([['Old Tom', 'The lamp\u2019ll want oil before it\u2019ll want a match. Mara kept a can by the crates. Mind the wind on the stairs.']]);
  } else if (shot === 'dialogue') {
    state.scene = 'cliff';
    state.inventory = ['oilcan', 'key'];
    state.flags.oilTaken = true;
    state.flags.talkedToTom = true;
    state.flags.hasKey = true;
    state.wren.x = 760;
    sayLines([
      ['Old Tom', 'Gone up the rock Tuesday and never came back down. Take this \u2014 her spare key. The door\u2019s been locked since.'],
      ['Wren', 'Then I\u2019ll climb it for her. The light doesn\u2019t stay dark on my watch.'],
    ]);
  } else if (shot === 'puzzle') {
    state.scene = 'lamp';
    state.flags.oilTaken = true;
    state.flags.hasKey = true;
    state.flags.lensTaken = true;
    state.flags.matchesTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.lampOiled = true;
    state.flags.lampLens = true;
    state.flags.enteredLampRoom = true;
    state.inventory = ['oilcan', 'lens', 'matches'];
    state.selected = 'matches';
    state.wren.x = 520;
    sayLines([['Wren', 'The lamp is oiled, the lens is seated. One spark and the night ends.']]);
  } else if (shot === 'win') {
    state.scene = 'lamp';
    state.flags.oilTaken = true;
    state.flags.hasKey = true;
    state.flags.lensTaken = true;
    state.flags.matchesTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.enteredLampRoom = true;
    state.flags.lampLit = true;
    state.flags.lampOiled = true;
    state.flags.lampLens = true;
    state.won = true;
    state.winShownAt = Date.now();
    state.inventory = ['oilcan', 'lens', 'matches'];
    state.wren.x = 520;
  }
}

canvas.addEventListener('mousemove', (e) => {
  const { x, y } = toGameCoords(e);
  updateHover(x, y);
});
canvas.addEventListener('click', onClick);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);

requestAnimationFrame(tick);

// Test hooks for the headless play-test: drive clicks and read state.
window.__game = {
  state,
  clickGame(x, y) {
    const r = canvas.getBoundingClientRect();
    onClick({ clientX: r.left + (x / 1280) * r.width, clientY: r.top + (y / 800) * r.height });
  },
  hotspot(id) {
    return hotspotById(state, id);
  },
  goToScene,
  handleHotspot,
};
