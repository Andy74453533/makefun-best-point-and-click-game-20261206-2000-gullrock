// Staged screenshot states: each ?shot= name sets the game to a moment its own
// code can reach, paints it, and signals window.__shotReady. The shots are
// renders of this game, never edited images.
import { addItem, openDialogue } from './state.js';
import { bramLines, wrenAside } from './dialogue.js';

export function stageShot(name, state) {
  state.time = 3.2; // a fixed moment, so every render of a shot agrees
  state.dialogue = null;
  state.toast = '';
  state.selected = null;
  state.hover = null;
  state.focusIndex = -1;
  if (name === 'title') {
    state.screen = 'title';
    return;
  }
  state.screen = 'play';
  if (name === 'cottage') {
    // The cover: mid-game in the cottage, Bram talking, key and oil carried.
    state.scene = 'cottage';
    state.flags.metBram = true;
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.readLogbook = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    state.selected = 'key';
    state.wren.x = 330;
    state.wren.facing = 1;
    state.hover = 'tower-door';
    openDialogue(state, 'Bram', bramLines(state));
    state.dialogue.index = 0;
    return;
  }
  if (name === 'lamp') {
    // In the lamp room: oil and flint carried, the lamp still dark.
    state.scene = 'lamp';
    state.flags.metBram = true;
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.flintTaken = true;
    addItem(state, 'oil');
    addItem(state, 'flint');
    state.selected = 'oil';
    state.wren.x = 470;
    state.wren.facing = 1;
    state.hover = 'great-lamp';
    openDialogue(state, 'Wren', wrenAside(state, 'lamp-dry'));
    return;
  }
  if (name === 'lit') {
    // The ending: the lamp burning, the beam out over the sea.
    state.time = 11.0; // the beam sweeps up and out to the right at this moment
    state.scene = 'lamp';
    state.screen = 'won';
    state.flags.metBram = true;
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.flintTaken = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    addItem(state, 'flint');
    state.wren.x = 470;
    state.wren.facing = 1;
    return;
  }
  state.screen = 'title';
}
