// The game's state: where Wren is, what she carries, what she has learned,
// and what Bram remembers. One object, created fresh for every new game.
import { FLOOR_Y, WIDTH } from './config.js';

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from the fire. It fits the tower door.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, half full. Enough for one long night.' },
  flint: { id: 'flint', name: 'Flint', blurb: 'A grey flint striker. One good spark is all it takes.' },
};

export function createGameState() {
  return {
    screen: 'title', // title | play | won
    scene: 'cottage', // cottage | lamp
    time: 0,
    wren: { x: WIDTH / 2, y: FLOOR_Y, targetX: null, facing: 1, walking: false },
    inventory: [],
    selected: null, // id of the selected inventory item, or null
    flags: {
      metBram: false,
      keyTaken: false,
      oilTaken: false,
      flintTaken: false,
      readLogbook: false,
      doorUnlocked: false,
      lampOiled: false,
      lampLit: false,
      sawShip: false,
    },
    dialogue: null, // { speaker, lines, index } while a conversation is open
    toast: '', // one short line shown above the inventory strip
    toastUntil: 0,
    hover: null, // id of the hovered hotspot, or null
    focusIndex: -1, // keyboard-cycled hotspot index, -1 when none
    beamAngle: 0, // the lamp beam sweeps once the lamp is lit
    rain: [], // lamp-room rain streaks, seeded per frame from time
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 3.2;
}

export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

export function resetForScene(state, scene) {
  state.scene = scene;
  state.dialogue = null;
  state.selected = null;
  state.hover = null;
  state.focusIndex = -1;
  state.wren.targetX = null;
  state.wren.walking = false;
  state.wren.x = scene === 'cottage' ? 240 : 640;
  state.wren.facing = 1;
}
