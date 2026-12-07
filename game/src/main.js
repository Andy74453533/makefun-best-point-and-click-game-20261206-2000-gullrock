// Boot and the one loop: the world advances in fixed 1/60 s steps, Wren walks
// to the spot she was sent to and only then uses it, and the renderer paints
// what is there. ?shot=title|cottage|lamp|lit stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady.
import { ARRIVE, INV_H, INV_SLOT, INV_X0, INV_Y, WALK_SPEED } from './config.js';
import { advanceDialogue, createGameState, hasItem, resetForScene, showToast } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { hotspotAt, visibleHotspots } from './scenes.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
const renderer = createRenderer(canvas);

let pending = null; // { hotspot, itemId } waiting for Wren to arrive
let pendingWin = false;

function announce(message) {
  status.textContent = message;
}

function useHotspot(hotspot) {
  state.focusIndex = -1;
  state.wren.targetX = hotspot.walkX;
  state.wren.walking = true;
  pending = { hotspot, itemId: state.selected };
  announce(`Wren walks to the ${hotspot.label}.`);
}

function runPending() {
  if (!pending) return;
  const { hotspot, itemId } = pending;
  pending = null;
  const result = hotspot.act(state, itemId) ?? {};
  if (result.sound) playSound(result.sound);
  if (result.win) pendingWin = true;
  if (result.scene) {
    resetForScene(state, result.scene);
    announce(result.scene === 'lamp' ? 'Up the tower stairs, into the lamp room.' : 'Down the stairs, back to the cottage.');
  }
  if (state.dialogue) announce(`${state.dialogue.speaker}: ${state.dialogue.lines[state.dialogue.index]}`);
}

function clickAt(x, y) {
  if (state.screen === 'title') {
    state.screen = 'play';
    playSound('talk');
    announce('Playing. Click the glowing spots to explore the cottage.');
    return;
  }
  if (state.screen === 'won') {
    const fresh = createGameState();
    Object.assign(state, fresh);
    state.screen = 'play';
    announce('Playing again. The lamp is dark, and the storm is coming.');
    return;
  }
  // Inventory slots first: pick an item up in the hand, or put it back.
  if (y >= INV_Y && y <= INV_Y + INV_H) {
    for (let i = 0; i < 5; i++) {
      const sx = INV_X0 + i * INV_SLOT;
      if (x >= sx && x <= sx + 72) {
        const itemId = state.inventory[i];
        if (itemId) {
          state.selected = state.selected === itemId ? null : itemId;
          playSound('talk');
          announce(state.selected ? `Holding the ${itemId}. Click a glowing spot to use it.` : 'Put the item back.');
        }
        return;
      }
    }
    return;
  }
  if (state.dialogue) {
    if (advanceDialogue(state)) {
      announce(`${state.dialogue.speaker}: ${state.dialogue.lines[state.dialogue.index]}`);
    } else if (pendingWin) {
      pendingWin = false;
      state.screen = 'won';
      playSound('win');
      announce('The light is lit! The Merryweather turns for home.');
    }
    return;
  }
  const h = hotspotAt(state, x, y);
  if (h) {
    useHotspot(h);
    return;
  }
  // An empty click just walks Wren over, like any good adventure game.
  pending = null;
  state.wren.targetX = Math.max(40, Math.min(1240, x));
  state.wren.walking = true;
}

const input = createInput(canvas, {
  state: () => state,
  click: clickAt,
  useHotspot,
  selectSlot(index) {
    const itemId = state.inventory[index];
    if (itemId) {
      state.selected = state.selected === itemId ? null : itemId;
      announce(state.selected ? `Holding the ${itemId}.` : 'Put the item back.');
    }
  },
  closeDialogue() {
    state.dialogue = null;
    if (pendingWin) {
      pendingWin = false;
      state.screen = 'won';
      playSound('win');
    }
  },
});

function step(dt) {
  state.time += dt;
  const w = state.wren;
  if (w.targetX !== null) {
    const dx = w.targetX - w.x;
    if (Math.abs(dx) <= ARRIVE) {
      w.x = w.targetX;
      w.targetX = null;
      w.walking = false;
      runPending();
    } else {
      w.facing = dx > 0 ? 1 : -1;
      w.walking = true;
      w.x += Math.sign(dx) * WALK_SPEED * dt;
    }
  } else {
    w.walking = false;
  }
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    input.updateHover(state);
    renderer.draw(state);
  }
  announce('The Last Light of Gullrock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
