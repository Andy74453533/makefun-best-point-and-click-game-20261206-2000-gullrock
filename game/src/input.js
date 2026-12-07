// Input: mouse and keyboard for the point-and-click game. Clicks land on
// inventory slots, on dialogue, or on a hotspot (Wren walks there first, then
// the hotspot acts). Tab cycles the glowing spots, Enter uses the focused one,
// number keys pick inventory items, Escape closes dialogue.
import { INV_H, INV_SLOTS, INV_SLOT, INV_X0, INV_Y, WIDTH, HEIGHT } from './config.js';
import { hotspotAt, visibleHotspots } from './scenes.js';

function toGame(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * WIDTH,
    y: ((clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function inventorySlotAt(x, y) {
  if (y < INV_Y || y > INV_Y + INV_H) return -1;
  for (let i = 0; i < INV_SLOTS; i++) {
    const sx = INV_X0 + i * INV_SLOT;
    if (x >= sx && x <= sx + 72) return i;
  }
  return -1;
}

export function createInput(canvas, hooks) {
  let mouse = { x: WIDTH / 2, y: HEIGHT / 2 };

  function updateHover(state) {
    const p = mouse;
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0 || state.dialogue || state.screen !== 'play') {
      state.hover = null;
      canvas.style.cursor = slot >= 0 ? 'pointer' : 'default';
      return;
    }
    const h = hotspotAt(state, p.x, p.y);
    state.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = toGame(canvas, event.clientX, event.clientY);
    updateHover(hooks.state());
  });

  canvas.addEventListener('click', (event) => {
    const p = toGame(canvas, event.clientX, event.clientY);
    mouse = p;
    hooks.click(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const state = hooks.state();
    if (event.key === 'Escape' && state.dialogue) {
      hooks.closeDialogue();
      event.preventDefault();
      return;
    }
    if (event.key >= '1' && event.key <= String(INV_SLOTS)) {
      hooks.selectSlot(Number(event.key) - 1);
      return;
    }
    if (event.key === 'Tab') {
      const spots = visibleHotspots(state);
      if (spots.length === 0) return;
      state.focusIndex = (state.focusIndex + 1) % spots.length;
      state.hover = spots[state.focusIndex].id;
      event.preventDefault();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && state.screen === 'play') {
      const spots = visibleHotspots(state);
      if (state.focusIndex >= 0 && spots[state.focusIndex]) {
        hooks.useHotspot(spots[state.focusIndex]);
        event.preventDefault();
      }
    }
  });

  return { updateHover };
}
