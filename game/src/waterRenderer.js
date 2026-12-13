// The dusk scene: saturated sky, low sun, lighthouse, and water taking most
// of the frame with the four depth zones banded and buoyed. Zone windows are
// painted on the water so spots and times read at a glance.
import { ZONES, zoneIsOpen } from './depthZones.js';
import { windowText } from './tideClockSpots.js';
import { speciesInZone } from './speciesCatalog.js';
import { drawFish } from './fishRenderer.js';

export const SURFACE_Y = 318;
export const SCENE_TOP = 64;
export const SCENE_BOTTOM = 684;

const ZONE_TINT = {
  shallows: 'rgba(64,160,150,0.30)',
  channel: 'rgba(30,110,150,0.34)',
  deep: 'rgba(16,52,110,0.42)',
  wreck: 'rgba(10,34,84,0.48)',
};

export function drawSkyAndWater(ctx, state) {
  // Sky: dusk bands, sun low over the channel, cloud streaks, hills.
  const sky = ctx.createLinearGradient(0, SCENE_TOP, 0, SURFACE_Y);
  sky.addColorStop(0, '#2c2a5e');
  sky.addColorStop(0.45, '#8a3d6e');
  sky.addColorStop(0.78, '#e06a4a');
  sky.addColorStop(1, '#f7b733');
  ctx.fillStyle = sky;
  ctx.fillRect(0, SCENE_TOP, 1280, SURFACE_Y - SCENE_TOP);
  ctx.fillStyle = '#ffd968';
  ctx.beginPath();
  ctx.arc(880, SURFACE_Y - 6, 74, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,104,0.35)';
  ctx.beginPath();
  ctx.arc(880, SURFACE_Y - 6, 104, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(44,32,84,0.55)';
  const clouds = [[180, 120, 300], [560, 96, 380], [1020, 132, 320], [760, 168, 260]];
  for (const [cx, cy, cw] of clouds) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + cw * 0.22, cy + 12, cw / 3, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far headland + lighthouse on the right.
  ctx.fillStyle = '#3a2c5c';
  ctx.beginPath();
  ctx.moveTo(980, SURFACE_Y);
  ctx.quadraticCurveTo(1120, 238, 1280, 268);
  ctx.lineTo(1280, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(1176, 196, 26, 66);
  ctx.fillStyle = '#c73e3a';
  ctx.fillRect(1176, 212, 26, 12);
  ctx.fillRect(1176, 238, 26, 12);
  ctx.fillStyle = '#2c2a4a';
  ctx.fillRect(1172, 184, 34, 14);
  const beam = ctx.createLinearGradient(1189, 190, 900, 250);
  beam.addColorStop(0, 'rgba(255,240,180,0.5)');
  beam.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(1189, 190);
  ctx.lineTo(900, 232);
  ctx.lineTo(900, 272);
  ctx.closePath();
  ctx.fill();

  // Water body with depth gradient, then zone tints and separators.
  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, SCENE_BOTTOM);
  water.addColorStop(0, '#1d7a8c');
  water.addColorStop(0.35, '#14586e');
  water.addColorStop(1, '#082a3e');
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, 1280, SCENE_BOTTOM - SURFACE_Y);
  for (const zone of ZONES) {
    ctx.fillStyle = ZONE_TINT[zone.id];
    ctx.fillRect(zone.x[0], SURFACE_Y, zone.x[1] - zone.x[0], SCENE_BOTTOM - SURFACE_Y);
  }
  // Sun glitter path.
  ctx.fillStyle = 'rgba(255,190,90,0.30)';
  for (let i = 0; i < 26; i += 1) {
    const gy = SURFACE_Y + 8 + i * 13;
    const gw = 26 + ((i * 37) % 70);
    const gx = 880 - gw / 2 + Math.sin(state.time * 1.4 + i * 1.7) * 16;
    ctx.fillRect(gx, gy, gw, 3.5);
  }
  // Surface line + moving wave ticks.
  ctx.fillStyle = 'rgba(240,252,255,0.9)';
  ctx.fillRect(0, SURFACE_Y - 2, 1280, 3);
  ctx.strokeStyle = 'rgba(220,245,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i += 1) {
    const wx = ((i * 83 + state.time * 26) % 1320) - 20;
    const wy = SURFACE_Y + 14 + (i % 5) * 26;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 14, wy - 5, wx + 28, wy);
    ctx.stroke();
  }
  drawUnderwaterFeatures(ctx, state);
  drawZoneBuoys(ctx, state);
}

function drawUnderwaterFeatures(ctx, state) {
  // Reeds in the shallows.
  ctx.strokeStyle = 'rgba(46,110,70,0.9)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 16; i += 1) {
    const rx = 316 + i * 13;
    const sway = Math.sin(state.time * 1.2 + i) * 7;
    ctx.beginPath();
    ctx.moveTo(rx, SCENE_BOTTOM);
    ctx.quadraticCurveTo(rx + sway, 560, rx + sway * 1.6, 452 + (i % 4) * 26);
    ctx.stroke();
  }
  // Channel current arrows.
  ctx.fillStyle = 'rgba(190,235,255,0.55)';
  ctx.font = '900 22px Arial, sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < 4; i += 1) {
    const ax = 560 + ((i * 150 + state.time * 34) % 190);
    ctx.fillText('>>>', ax, 470 + i * 44);
  }
  // Deep rocks.
  ctx.fillStyle = '#12303e';
  const rocks = [[800, 684, 120, 66], [930, 684, 150, 88], [760, 684, 80, 44]];
  for (const [rx, ry, rw, rh] of rocks) {
    ctx.beginPath();
    ctx.moveTo(rx - rw / 2, ry);
    ctx.quadraticCurveTo(rx - rw * 0.2, ry - rh, rx + rw * 0.18, ry - rh * 0.8);
    ctx.quadraticCurveTo(rx + rw / 2, ry - rh * 0.4, rx + rw / 2, ry);
    ctx.closePath();
    ctx.fill();
  }
  // The sunken wreck: hull, broken mast, portholes.
  ctx.fillStyle = '#0d2436';
  ctx.beginPath();
  ctx.moveTo(1030, 640);
  ctx.lineTo(1268, 640);
  ctx.lineTo(1228, 684);
  ctx.lineTo(1072, 684);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1096, 566, 12, 78);
  ctx.save();
  ctx.translate(1102, 566);
  ctx.rotate(0.5);
  ctx.fillRect(-4, -64, 8, 68);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,205,110,0.85)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(1086 + i * 46, 656, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ambient fish silhouettes drifting in each open zone.
  for (const zone of ZONES) {
    if (!zoneIsOpen(zone, state.tideMinute)) continue;
    const species = speciesInZone(zone.id);
    species.forEach((sp, i) => {
      const span = zone.x[1] - zone.x[0] - 90;
      const drift = ((state.time * (9 + i * 4) + i * 130) % (span * 2));
      const fx = zone.x[0] + 45 + (drift > span ? span * 2 - drift : drift);
      const fy = 500 + i * 52 + Math.sin(state.time * 1.6 + i * 2.1) * 9;
      ctx.globalAlpha = 0.5;
      drawFish(ctx, sp, fx, fy, 74, { silhouette: true, flip: drift > span, thrash: state.time * 3 + i });
      ctx.globalAlpha = 1;
    });
  }
  // Rising bubbles in the deep.
  ctx.fillStyle = 'rgba(210,240,255,0.6)';
  for (let i = 0; i < 18; i += 1) {
    const bx = 790 + ((i * 61) % 420);
    const by = SCENE_BOTTOM - ((state.time * 26 + i * 47) % 330);
    ctx.beginPath();
    ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawZoneBuoys(ctx, state) {
  for (const zone of ZONES) {
    const open = zoneIsOpen(zone, state.tideMinute);
    const cx = (zone.x[0] + zone.x[1]) / 2;
    // Dashed separator at the zone's left edge.
    if (zone.x[0] > 300) {
      ctx.strokeStyle = 'rgba(240,250,255,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 9]);
      ctx.beginPath();
      ctx.moveTo(zone.x[0], SURFACE_Y + 6);
      ctx.lineTo(zone.x[0], SCENE_BOTTOM - 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Buoy.
    const bob = Math.sin(state.time * 2 + cx * 0.01) * 3;
    ctx.fillStyle = open ? '#e4572e' : '#5a6270';
    ctx.beginPath();
    ctx.moveTo(cx - 15, SURFACE_Y + bob);
    ctx.lineTo(cx + 15, SURFACE_Y + bob);
    ctx.lineTo(cx + 8, SURFACE_Y - 20 + bob);
    ctx.lineTo(cx - 8, SURFACE_Y - 20 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7ead2';
    ctx.fillRect(cx - 12, SURFACE_Y - 9 + bob, 24, 5);
    // Zone plate: name, depth, window, open/closed.
    const label = `${zone.name} ${zone.depth}`;
    const sub = open ? `OPEN ${windowText(zone.window)}` : `CLOSED - ${windowText(zone.window)}`;
    ctx.font = '900 17px Arial, sans-serif';
    const w = Math.max(ctx.measureText(label).width, 128) + 22;
    ctx.fillStyle = open ? 'rgba(18,38,54,0.88)' : 'rgba(40,44,52,0.88)';
    roundRect(ctx, cx - w / 2, SURFACE_Y + 12, w, 44, 8);
    ctx.fill();
    ctx.strokeStyle = open ? '#e8b34b' : '#7a828e';
    ctx.lineWidth = 2;
    roundRect(ctx, cx - w / 2, SURFACE_Y + 12, w, 44, 8);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e0';
    ctx.fillText(label, cx, SURFACE_Y + 32);
    ctx.font = '700 13px Arial, sans-serif';
    ctx.fillStyle = open ? '#9fe8c0' : '#f0a8a0';
    ctx.fillText(sub, cx, SURFACE_Y + 50);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
