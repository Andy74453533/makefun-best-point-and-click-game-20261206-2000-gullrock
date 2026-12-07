// Scenes and hotspots: what can be clicked, where Wren walks to use it, and
// what happens. An action returns what the main loop should do next: a
// dialogue to open, a toast to show, a sound to play, or a scene to enter.
import { addItem, hasItem, openDialogue, removeItem, showToast } from './state.js';
import { bramLines, wrenAside } from './dialogue.js';

// A hotspot: { id, label, rect, walkX, visible(state), act(state, itemId) }.
// act returns { sound } and may open dialogue, change flags or move scenes.
function hotspot(id, label, rect, walkX, visible, act) {
  return { id, label, rect, walkX, visible, act };
}

function takeItem(state, itemId, takenFlag, toastText) {
  state.flags[takenFlag] = true;
  addItem(state, itemId);
  showToast(state, toastText);
  return { sound: 'pickup' };
}

export const SCENES = {
  cottage: [
    hotspot('bram', 'Old Bram', { x: 120, y: 360, w: 150, h: 200 }, 300,
      () => true,
      (state) => {
        const first = !state.flags.metBram;
        state.flags.metBram = true;
        openDialogue(state, 'Bram', bramLines(state));
        return { sound: first ? 'talk' : 'talk' };
      }),
    hotspot('key-hook', 'Brass Key', { x: 1000, y: 285, w: 90, h: 90 }, 1030,
      (state) => !state.flags.keyTaken,
      (state) => takeItem(state, 'key', 'keyTaken', 'Picked up the Brass Key.')),
    hotspot('oil-shelf', 'Oil Can', { x: 820, y: 300, w: 110, h: 90 }, 870,
      (state) => !state.flags.oilTaken,
      (state) => takeItem(state, 'oil', 'oilTaken', 'Picked up the Oil Can.')),
    hotspot('logbook', "Bram's Logbook", { x: 545, y: 425, w: 130, h: 60 }, 610,
      () => true,
      (state) => {
        state.flags.readLogbook = true;
        openDialogue(state, 'Wren', wrenAside(state, 'logbook'));
        return { sound: 'page' };
      }),
    hotspot('tower-door', 'Tower Door', { x: 1090, y: 250, w: 130, h: 310 }, 1120,
      () => true,
      (state, itemId) => {
        if (!state.flags.doorUnlocked) {
          if (itemId === 'key' || hasItem(state, 'key')) {
            state.flags.doorUnlocked = true;
            removeItem(state, 'key');
            openDialogue(state, 'Wren', wrenAside(state, 'door-unlocked'));
            return { sound: 'door' };
          }
          openDialogue(state, 'Wren', wrenAside(state, 'door-locked'));
          return { sound: 'locked' };
        }
        return { sound: 'door', scene: 'lamp' };
      }),
    hotspot('window', 'Storm Window', { x: 630, y: 170, w: 200, h: 170 }, 730,
      () => true,
      (state) => {
        state.flags.sawShip = true;
        openDialogue(state, 'Wren', wrenAside(state, 'window-cottage'));
        return { sound: 'talk' };
      }),
  ],
  lamp: [
    hotspot('great-lamp', 'The Great Lamp', { x: 540, y: 220, w: 220, h: 300 }, 640,
      () => true,
      (state, itemId) => {
        const f = state.flags;
        if (f.lampLit) {
          openDialogue(state, 'Wren', wrenAside(state, 'lamp-lit'));
          return { sound: 'talk' };
        }
        if (!f.lampOiled) {
          if (itemId === 'oil' || hasItem(state, 'oil')) {
            f.lampOiled = true;
            removeItem(state, 'oil');
            openDialogue(state, 'Wren', wrenAside(state, 'lamp-oiled'));
            return { sound: 'pour' };
          }
          openDialogue(state, 'Wren', wrenAside(state, 'lamp-dry'));
          return { sound: 'talk' };
        }
        if (itemId === 'flint' || hasItem(state, 'flint')) {
          f.lampLit = true;
          openDialogue(state, 'Wren', wrenAside(state, 'lamp-lit'));
          return { sound: 'ignite', win: true };
        }
        openDialogue(state, 'Wren', wrenAside(state, 'lamp-oiled'));
        return { sound: 'talk' };
      }),
    hotspot('flint-ledge', 'Flint Striker', { x: 170, y: 410, w: 110, h: 70 }, 230,
      (state) => !state.flags.flintTaken,
      (state) => takeItem(state, 'flint', 'flintTaken', 'Picked up the Flint Striker.')),
    hotspot('ship-window', 'The Merryweather', { x: 890, y: 130, w: 240, h: 220 }, 1000,
      () => true,
      (state) => {
        openDialogue(state, 'Wren', wrenAside(state, 'ship'));
        return { sound: 'talk' };
      }),
    hotspot('stairs', 'Stairs Down', { x: 40, y: 420, w: 140, h: 140 }, 110,
      () => true,
      () => ({ sound: 'steps', scene: 'cottage' })),
  ],
};

export function visibleHotspots(state) {
  return SCENES[state.scene].filter((h) => h.visible(state));
}

export function hotspotAt(state, x, y) {
  return visibleHotspots(state).find((h) => x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) ?? null;
}
