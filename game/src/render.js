// The renderer: everything the player sees, painted on one canvas. The two
// scenes are drawn with layered gradients and soft shapes for a painted dusk
// look; Wren and Bram read by silhouette, and every usable hotspot carries a
// warm glow so it looks clickable at a glance.
import {
  DIALOG_H, DIALOG_Y, FLOOR_Y, HEIGHT, INV_H, INV_SLOTS, INV_SLOT, INV_X0, INV_Y, PALETTE, WIDTH,
} from './config.js';
import { ITEMS } from './state.js';
import { visibleHotspots } from './scenes.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// ---------------------------------------------------------------- characters

function drawWren(ctx, x, y, facing, walking, time) {
  const bob = walking ? Math.sin(time * 10) * 3 : Math.sin(time * 2) * 1;
  const legSwing = walking ? Math.sin(time * 10) * 6 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // Cloak.
  ctx.fillStyle = '#3d8a7a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -52, -8, -62);
  ctx.lineTo(8, -62);
  ctx.quadraticCurveTo(20, -52, 16, 0);
  ctx.closePath();
  ctx.fill();
  // Cloak trim.
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.quadraticCurveTo(0, 4, 16, -4);
  ctx.stroke();
  // Hood and face.
  ctx.fillStyle = '#3d8a7a';
  ctx.beginPath();
  ctx.arc(0, -70, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -69, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(6, -73, 2, 0, Math.PI * 2);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-12 + legSwing, -8, 9, 8);
  ctx.fillRect(3 - legSwing, -8, 9, 8);
  // Lantern in the forward hand, with its glow.
  const glow = ctx.createRadialGradient(20, -38, 2, 20, -38, 34);
  glow.addColorStop(0, 'rgba(255, 214, 107, 0.85)');
  glow.addColorStop(1, 'rgba(255, 214, 107, 0)');
  ctx.fillStyle = glow;
  ellipse(ctx, 20, -38, 34, 34);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 2;
  ctx.strokeRect(15, -46, 10, 16);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(17, -44, 6, 12);
  ctx.restore();
}

function drawBram(ctx, x, y, time) {
  const breathe = Math.sin(time * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Chair.
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(-34, -58, 10, 58);
  ctx.fillRect(24, -58, 10, 58);
  ctx.fillRect(-36, -62, 72, 10);
  // Seated body, shawl over shoulders.
  ctx.fillStyle = '#6e4a7a';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -46, -10, -52);
  ctx.lineTo(12, -52);
  ctx.quadraticCurveTo(28, -46, 26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.moveTo(-26, -46);
  ctx.quadraticCurveTo(0, -58 + breathe, 26, -46);
  ctx.lineTo(26, -30);
  ctx.quadraticCurveTo(0, -40, -26, -30);
  ctx.closePath();
  ctx.fill();
  // Head, white beard, cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -64, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f0e6';
  ctx.beginPath();
  ctx.moveTo(-11, -58);
  ctx.quadraticCurveTo(0, -34, 11, -58);
  ctx.quadraticCurveTo(0, -50, -11, -58);
  ctx.fill();
  ctx.fillStyle = '#4a2f28';
  ctx.beginPath();
  ctx.arc(0, -72, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -74, 26, 5);
  // Eyes, closed in a doze.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-7, -64);
  ctx.lineTo(-3, -64);
  ctx.moveTo(3, -64);
  ctx.lineTo(7, -64);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- scenes

function drawFireplace(ctx, time) {
  // Stone fireplace on the left wall.
  ctx.fillStyle = '#6b5a52';
  ctx.fillRect(28, 300, 170, 260);
  ctx.fillStyle = '#7d6c62';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillRect(38 + col * 52, 310 + row * 48, 44, 40);
    }
  }
  ctx.fillStyle = '#241a16';
  ctx.fillRect(58, 420, 110, 140);
  // Fire: three flickering tongues.
  const flick = Math.sin(time * 7) * 4 + Math.sin(time * 13) * 2;
  const glow = ctx.createRadialGradient(113, 480, 4, 113, 480, 120);
  glow.addColorStop(0, 'rgba(255, 154, 60, 0.55)');
  glow.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = glow;
  ellipse(ctx, 113, 480, 120, 120);
  ctx.fillStyle = PALETTE.fire;
  ctx.beginPath();
  ctx.moveTo(83, 540);
  ctx.quadraticCurveTo(88, 480 + flick, 103, 452);
  ctx.quadraticCurveTo(113, 430 + flick, 123, 452);
  ctx.quadraticCurveTo(138, 480 - flick, 143, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(96, 540);
  ctx.quadraticCurveTo(100, 500, 110, 482);
  ctx.quadraticCurveTo(120, 500, 128, 540);
  ctx.closePath();
  ctx.fill();
  // Mantel with a candle.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(20, 288, 186, 14);
  ctx.fillStyle = '#f4e8d0';
  ctx.fillRect(170, 262, 8, 26);
  ctx.fillStyle = PALETTE.fireCore;
  ellipse(ctx, 174, 258, 4, 6 + Math.sin(time * 9) * 1.5);
}

function drawCottage(ctx, state) {
  skyGradient(ctx, PALETTE.wallDark, PALETTE.wall, '#7a4430');
  // Framed sea chart on the wall, and dried herbs by the fire.
  ctx.fillStyle = '#2c1e1a';
  ctx.fillRect(300, 150, 130, 100);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(308, 158, 114, 84);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(318, 220);
  ctx.quadraticCurveTo(350, 180, 412, 200);
  ctx.quadraticCurveTo(380, 220, 340, 232);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 168);
  ctx.lineTo(330, 232);
  ctx.moveTo(400, 168);
  ctx.lineTo(400, 232);
  ctx.stroke();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.arc(365, 205, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d7a3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const hx = 240 + i * 18;
    ctx.beginPath();
    ctx.moveTo(hx, 240);
    ctx.lineTo(hx, 300);
    ctx.stroke();
    ctx.fillStyle = '#7a9a4a';
    ellipse(ctx, hx, 292, 8, 14);
  }
  // Wooden floor and a woven rug.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FLOOR_Y, WIDTH, HEIGHT - FLOOR_Y);
  ctx.strokeStyle = PALETTE.floorDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 18 + i * 18);
    ctx.lineTo(WIDTH, FLOOR_Y + 18 + i * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a2f3a';
  ctx.beginPath();
  ctx.ellipse(640, 594, 260, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 594, 230, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Round storm window: sea, lighthouse, rain.
  ctx.save();
  ctx.beginPath();
  ctx.arc(730, 255, 92, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 170, 0, 350);
  sea.addColorStop(0, PALETTE.duskMid);
  sea.addColorStop(0.5, PALETTE.duskLow);
  sea.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(630, 160, 200, 190);
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(630, 290, 200, 60);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 8, 300 + i * 12);
    ctx.quadraticCurveTo(700, 296 + i * 12, 780, 302 + i * 12);
    ctx.stroke();
  }
  // The lighthouse across the bay, dark for now.
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(688, 210, 16, 84);
  ctx.fillRect(684, 200, 24, 12);
  ctx.fillStyle = '#3a2a3e';
  ctx.beginPath();
  ctx.moveTo(684, 200);
  ctx.lineTo(696, 186);
  ctx.lineTo(708, 200);
  ctx.closePath();
  ctx.fill();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(244, 232, 208, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const rx = 645 + ((i * 53) % 170);
    const ry = 175 + ((i * 29 + state.time * 40) % 160);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(730, 255, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(730, 163);
  ctx.lineTo(730, 347);
  ctx.moveTo(638, 255);
  ctx.lineTo(822, 255);
  ctx.stroke();

  drawFireplace(ctx, state.time);

  // Table with the logbook.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(520, 470, 180, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(535, 484, 12, 76);
  ctx.fillRect(673, 484, 12, 76);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(610, 462);
  ctx.rotate(-0.06);
  ctx.fillRect(-34, -12, 68, 24);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 1;
  ctx.strokeRect(-34, -12, 68, 24);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();

  // Shelf with the oil can.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(800, 388, 150, 10);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(800, 330, 150, 8);
  if (!state.flags.oilTaken) drawOilCan(ctx, 872, 372, 1);

  // Tower door, right, with the key hook beside it.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(1085, 245, 140, 315);
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(1097, 257, 116, 303);
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(1097, 300 + i * 62);
    ctx.lineTo(1213, 300 + i * 62);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1196, 420, 7, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.keyTaken) {
    drawKey(ctx, 1042, 330, 1);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(1036, 312, 12, 6);
  }
  if (state.flags.doorUnlocked) {
    ctx.fillStyle = 'rgba(255, 214, 107, 0.25)';
    ctx.fillRect(1097, 257, 116, 303);
  }

  drawBram(ctx, 195, FLOOR_Y, state.time);
}

function drawLampRoom(ctx, state) {
  skyGradient(ctx, '#2a1c40', '#5a3a6e', '#8a5a4a');
  ctx.fillStyle = '#3d2b26';
  ctx.fillRect(0, FLOOR_Y, WIDTH, HEIGHT - FLOOR_Y);
  ctx.strokeStyle = '#2c1e1a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 18 + i * 18);
    ctx.lineTo(WIDTH, FLOOR_Y + 18 + i * 18);
    ctx.stroke();
  }
  // A round woven rug under the great lamp.
  ctx.fillStyle = '#5a2f4a';
  ctx.beginPath();
  ctx.ellipse(640, 600, 220, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 600, 190, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Rivets studding the gallery wall.
  ctx.fillStyle = 'rgba(217, 164, 65, 0.5)';
  for (let i = 0; i < 12; i++) {
    ellipse(ctx, 60 + i * 104, 300, 3, 3);
  }
  // Curved gallery wall.
  ctx.fillStyle = '#33241f';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(WIDTH, 0);
  ctx.lineTo(WIDTH, 180);
  ctx.quadraticCurveTo(WIDTH / 2, 260, 0, 180);
  ctx.closePath();
  ctx.fill();
  // Storm window: the Merryweather running for the rocks.
  ctx.save();
  ctx.beginPath();
  ctx.rect(890, 130, 240, 220);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 130, 0, 350);
  sea.addColorStop(0, '#5a3a5e');
  sea.addColorStop(0.6, '#c96a3a');
  sea.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(890, 130, 240, 220);
  ctx.fillStyle = '#1c1430';
  ctx.beginPath();
  ctx.moveTo(900, 330);
  ctx.lineTo(960, 300);
  ctx.lineTo(1030, 330);
  ctx.lineTo(1120, 315);
  ctx.lineTo(1130, 350);
  ctx.lineTo(890, 350);
  ctx.closePath();
  ctx.fill();
  // The ship.
  ctx.fillStyle = '#120d1e';
  ctx.fillRect(960, 268, 110, 12);
  ctx.fillRect(1000, 210, 6, 60);
  ctx.fillStyle = '#f4e8d0';
  ctx.beginPath();
  ctx.moveTo(1006, 216);
  ctx.lineTo(1006, 252);
  ctx.lineTo(1048, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cbb98f';
  ctx.beginPath();
  ctx.moveTo(1000, 222);
  ctx.lineTo(1000, 252);
  ctx.lineTo(972, 252);
  ctx.closePath();
  ctx.fill();
  // Rain.
  ctx.strokeStyle = 'rgba(244, 232, 208, 0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 22; i++) {
    const rx = 895 + ((i * 47) % 230);
    const ry = 135 + ((i * 31 + state.time * 60) % 210);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.strokeRect(890, 130, 240, 220);

  // Stairs down, left.
  ctx.fillStyle = '#4a2f28';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(50 + i * 6, 520 - i * 22, 110 - i * 6, 18);
  }
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(46, 408, 8, 116);

  // Flint on the ledge.
  if (!state.flags.flintTaken) drawFlint(ctx, 225, 440, 1);

  // The great lamp: brass, glass, and (once lit) its beam.
  const lit = state.flags.lampLit;
  const oiled = state.flags.lampOiled;
  if (lit) {
    state.beamAngle = state.time * 0.5;
    const bx = 640 + Math.cos(state.beamAngle) * 340;
    const by = 330 + Math.sin(state.beamAngle) * 80;
    const beam = ctx.createLinearGradient(640, 330, bx, by);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 290);
    ctx.lineTo(bx, by - 56);
    ctx.lineTo(bx, by + 56);
    ctx.lineTo(640, 370);
    ctx.closePath();
    ctx.fill();
    const halo = ctx.createRadialGradient(640, 330, 10, 640, 330, 220);
    halo.addColorStop(0, 'rgba(255, 233, 168, 0.7)');
    halo.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = halo;
    ellipse(ctx, 640, 330, 220, 220);
  }
  // Chart table under the storm window.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1030, 470, 200, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1045, 484, 12, 76);
  ctx.fillRect(1203, 484, 12, 76);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(1130, 462);
  ctx.rotate(0.05);
  ctx.fillRect(-52, -10, 104, 20);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 1;
  ctx.strokeRect(-52, -10, 104, 20);
  ctx.restore();
  ctx.fillStyle = '#2c1e1a';
  ctx.fillRect(590, 470, 100, 90);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(580, 452, 120, 24);
  ctx.beginPath();
  ctx.moveTo(610, 452);
  ctx.lineTo(640, 380);
  ctx.lineTo(670, 452);
  ctx.closePath();
  ctx.fill();
  // Glass panels.
  ctx.fillStyle = lit ? PALETTE.lampGlass : 'rgba(120, 140, 160, 0.55)';
  ctx.beginPath();
  ctx.moveTo(572, 452);
  ctx.lineTo(596, 280);
  ctx.lineTo(684, 280);
  ctx.lineTo(708, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(596, 280);
  ctx.lineTo(572, 452);
  ctx.moveTo(684, 280);
  ctx.lineTo(708, 452);
  ctx.moveTo(572, 452);
  ctx.lineTo(708, 452);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(590, 280);
  ctx.lineTo(640, 238);
  ctx.lineTo(690, 280);
  ctx.closePath();
  ctx.fill();
  // The wick: dry grey, dark with oil, or burning.
  ctx.fillStyle = lit ? PALETTE.fireCore : oiled ? '#4a2f1a' : '#8a8a7a';
  ctx.fillRect(632, 372, 16, 40);
  if (lit) {
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath();
    ctx.moveTo(624, 380);
    ctx.quadraticCurveTo(640, 336 + Math.sin(state.time * 11) * 5, 656, 380);
    ctx.closePath();
    ctx.fill();
  }
}

// ---------------------------------------------------------------- items

export function drawKey(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-8, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(20, 0);
  ctx.moveTo(14, 0);
  ctx.lineTo(14, 8);
  ctx.moveTo(20, 0);
  ctx.lineTo(20, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a7a82';
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.lineTo(10, -8);
  ctx.lineTo(14, 12);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a5a62';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -6);
  ctx.lineTo(22, -16);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.quadraticCurveTo(-22, -14, -18, -20);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-4, -14, 8, 6);
  ctx.restore();
}

export function drawFlint(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6a6a72';
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(-4, -10);
  ctx.lineTo(10, -6);
  ctx.lineTo(12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8a92';
  ctx.beginPath();
  ctx.moveTo(-4, -10);
  ctx.lineTo(10, -6);
  ctx.lineTo(4, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, scale) {
  if (id === 'key') drawKey(ctx, x, y, scale);
  else if (id === 'oil') drawOilCan(ctx, x, y, scale);
  else if (id === 'flint') drawFlint(ctx, x, y, scale);
}

// ---------------------------------------------------------------- overlays

function drawHotspotGlows(ctx, state) {
  for (const h of visibleHotspots(state)) {
    const cx = h.rect.x + h.rect.w / 2;
    const cy = h.rect.y + h.rect.h / 2;
    const pulse = 0.5 + Math.sin(state.time * 2.4 + cx) * 0.22;
    const hovered = state.hover === h.id || visibleHotspots(state)[state.focusIndex]?.id === h.id;
    const alpha = hovered ? 0.95 : 0.45 * pulse + 0.15;
    ctx.strokeStyle = `rgba(255, 215, 107, ${alpha})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 26 : 20 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 215, 107, ${alpha})`;
    ellipse(ctx, cx, cy, 4, 4);
    if (hovered) {
      ctx.font = '600 15px Georgia, serif';
      const label = h.label;
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(20, 12, 24, 0.9)';
      roundRect(ctx, cx - w / 2, cy - 52, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy - 38);
    }
  }
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 20, 0.85)';
  ctx.fillRect(0, INV_Y, WIDTH, INV_H);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INV_Y);
  ctx.lineTo(WIDTH, INV_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 28, INV_Y + INV_H / 2);
  for (let i = 0; i < INV_SLOTS; i++) {
    const x = INV_X0 + i * INV_SLOT;
    const y = INV_Y + 8;
    ctx.fillStyle = 'rgba(244, 232, 208, 0.08)';
    roundRect(ctx, x, y, 72, 60, 8);
    ctx.fill();
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    ctx.strokeStyle = selected ? PALETTE.hotspot : 'rgba(138, 106, 63, 0.8)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, 72, 60, 8);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, x + 36, y + 26, 1.1);
      ctx.fillStyle = selected ? PALETTE.hotspot : PALETTE.ink;
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, x + 36, y + 52);
    }
  }
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item, then a glowing spot — or press 1–5, Tab, Enter', WIDTH - 28, INV_Y + INV_H / 2);
  if (state.toast && state.time < state.toastUntil) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, WIDTH / 2, INV_Y - 14);
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const line = d.lines[d.index];
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 60, DIALOG_Y, 700, DIALOG_H, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 60, DIALOG_Y, 700, DIALOG_H, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker, 86, DIALOG_Y + 32);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  wrapText(ctx, line, 86, DIALOG_Y + 62, 648, 26);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(d.index + 1 < d.lines.length ? 'click to continue ▸' : 'click to close ▸', 734, DIALOG_Y + DIALOG_H - 16);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawTitle(ctx, state) {
  skyGradient(ctx, '#1c1430', '#7a4a6e', '#e08a4e');
  // Sea and rocks.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 480, WIDTH, 240);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 500 + i * 30);
    ctx.quadraticCurveTo(320, 494 + i * 30, 640, 502 + i * 30);
    ctx.quadraticCurveTo(960, 510 + i * 30, 1280, 500 + i * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.lineTo(180, 500);
  ctx.lineTo(320, 720);
  ctx.closePath();
  ctx.fill();
  // The lighthouse, its beam sweeping.
  const bx = 980 + Math.cos(state.time * 0.4) * 420;
  const beam = ctx.createLinearGradient(980, 300, bx, 260);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.7)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(980, 280);
  ctx.lineTo(bx, 220);
  ctx.lineTo(bx, 300);
  ctx.lineTo(980, 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e8d0';
  ctx.fillRect(952, 180, 56, 320);
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(952, 230, 56, 34);
  ctx.fillRect(952, 310, 56, 34);
  ctx.fillRect(952, 390, 56, 34);
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(940, 140, 80, 44);
  ctx.fillStyle = PALETTE.lampGlass;
  ctx.fillRect(948, 148, 64, 28);
  ctx.beginPath();
  ctx.moveTo(940, 140);
  ctx.lineTo(980, 112);
  ctx.lineTo(1020, 140);
  ctx.closePath();
  ctx.fillStyle = '#241a2e';
  ctx.fill();
  // Gulls.
  ctx.strokeStyle = 'rgba(244, 232, 208, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const gx = 240 + i * 90 + Math.sin(state.time * 0.7 + i) * 12;
    const gy = 150 + i * 36;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 7, gx + 10, gy);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('The Last Light', WIDTH / 2, 120);
  ctx.fillText('of Gullrock', WIDTH / 2, 190);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('A point-and-click tale of one dark lamp and one long night', WIDTH / 2, 232);
  const pulse = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.fillStyle = `rgba(255, 215, 107, ${pulse})`;
  ctx.font = '600 24px Georgia, serif';
  ctx.fillText('Click to begin', WIDTH / 2, 660);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to explore · Tab to find the glowing spots · Enter to use them', WIDTH / 2, 692);
}

function drawWon(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 20, 0.55)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText('The light is lit!', WIDTH / 2, 300);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The beam sweeps out over the sea — the Merryweather turns for home.', WIDTH / 2, 350);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('Gullrock shines again, because Wren climbed the stairs.', WIDTH / 2, 390);
  const pulse = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.fillStyle = `rgba(255, 215, 107, ${pulse})`;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('Click to play again', WIDTH / 2, 460);
}

// ---------------------------------------------------------------- entry point

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(state) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (state.screen === 'title') {
      drawTitle(ctx, state);
      return;
    }
    if (state.scene === 'cottage') drawCottage(ctx, state);
    else drawLampRoom(ctx, state);
    drawHotspotGlows(ctx, state);
    drawWren(ctx, state.wren.x, FLOOR_Y, state.wren.facing, state.wren.walking, state.time);
    drawInventory(ctx, state);
    drawDialogue(ctx, state);
    if (state.screen === 'won') drawWon(ctx, state);
  }

  return { draw, resize };
}
