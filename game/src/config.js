// Shared constants for The Last Light of Gullrock: the stage size, the palette
// of the dusk coast, and the geometry of the inventory strip and dialogue box.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const FLOOR_Y = 560;
export const INV_Y = 628;
export const INV_H = 76;
export const INV_SLOTS = 5;
export const INV_SLOT = 84;
export const INV_X0 = (WIDTH - INV_SLOTS * INV_SLOT) / 2;
export const DIALOG_Y = 20;
export const DIALOG_H = 132;

export const PALETTE = {
  duskTop: '#2b2350',
  duskMid: '#7a4a6e',
  duskLow: '#e08a4e',
  sea: '#23395e',
  seaLight: '#3d5a86',
  wall: '#6b4536',
  wallDark: '#4a2f28',
  floor: '#5d3d24',
  floorDark: '#4a2d1a',
  wood: '#7a5230',
  woodDark: '#5d3d22',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  fire: '#ff9a3c',
  fireCore: '#ffd76b',
  lampGlass: '#ffe9a8',
  ink: '#f4e8d0',
  inkDim: '#cbb98f',
  panel: 'rgba(20, 12, 24, 0.88)',
  panelEdge: '#8a6a3f',
  hotspot: '#ffd76b',
};

export const WALK_SPEED = 260; // game pixels per second
export const ARRIVE = 6; // pixels: close enough to count as arrived
