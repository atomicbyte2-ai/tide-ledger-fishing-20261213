// The pier, the angler and the line: the rod bends under load, the line sags
// or sings taut with tension, the bobber dips on nibbles and plunges on the
// bite. Flood water creeps over the planks as the tide clock runs out.
import { drawFish } from './fishRenderer.js';
import { chargeDistance, chargeZone, fishPointForDistance } from './castPower.js';
import { floodPercent } from './tideClockSpots.js';
import { SURFACE_Y } from './waterRenderer.js';

export const ROD_TIP = { x: 338, y: 196 };

export function rodTipFor(state) {
  const bend = state.phase === 'fight' && state.hooked
    ? Math.min(46, state.hooked.tension * 0.42)
    : state.phase === 'bite' ? 16 : 0;
  return { x: ROD_TIP.x - bend * 0.35, y: ROD_TIP.y + bend };
}

export function drawPierAndAngler(ctx, state) {
  // Pier deck and piles, lantern posts.
  ctx.fillStyle = '#5c3d28';
  ctx.fillRect(0, SURFACE_Y - 14, 318, 16);
  ctx.fillStyle = '#7a5136';
  for (let x = 4; x < 318; x += 42) ctx.fillRect(x, SURFACE_Y - 14, 36, 5);
  ctx.fillStyle = '#3d281a';
  for (const px of [36, 128, 224, 298]) ctx.fillRect(px, SURFACE_Y, 16, 150);
  ctx.strokeStyle = '#3d281a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(44, SURFACE_Y + 120);
  ctx.lineTo(132, SURFACE_Y + 8);
  ctx.moveTo(232, SURFACE_Y + 120);
  ctx.lineTo(306, SURFACE_Y + 8);
  ctx.stroke();
  // Flood water over the deck as the run ends.
  const flood = floodPercent(state) / 100;
  if (flood > 0.35) {
    ctx.fillStyle = 'rgba(40,140,160,0.55)';
    const fh = (flood - 0.35) * 26;
    ctx.fillRect(0, SURFACE_Y - 14 - fh + 14, 318, fh);
  }
  drawLantern(ctx, 62, SURFACE_Y - 14, state);
  drawLantern(ctx, 282, SURFACE_Y - 14, state);
  // Crates, bucket and the ledger book on a stand.
  ctx.fillStyle = '#8a623e';
  ctx.fillRect(18, SURFACE_Y - 52, 52, 38);
  ctx.strokeStyle = '#5c3d28';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, SURFACE_Y - 52, 52, 38);
  ctx.beginPath();
  ctx.moveTo(18, SURFACE_Y - 52);
  ctx.lineTo(70, SURFACE_Y - 14);
  ctx.moveTo(70, SURFACE_Y - 52);
  ctx.lineTo(18, SURFACE_Y - 14);
  ctx.stroke();
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(96, SURFACE_Y - 40);
  ctx.lineTo(130, SURFACE_Y - 40);
  ctx.lineTo(124, SURFACE_Y - 14);
  ctx.lineTo(102, SURFACE_Y - 14);
  ctx.closePath();
  ctx.fill();
  drawAngler(ctx, state);
}

function drawLantern(ctx, x, deckY, state) {
  ctx.fillStyle = '#2c2a3a';
  ctx.fillRect(x - 3, deckY - 86, 6, 86);
  const flicker = 0.85 + Math.sin(state.time * 7 + x) * 0.15;
  const glow = ctx.createRadialGradient(x, deckY - 96, 2, x, deckY - 96, 62);
  glow.addColorStop(0, `rgba(255,214,120,${0.75 * flicker})`);
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, deckY - 96, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd968';
  ctx.fillRect(x - 9, deckY - 108, 18, 24);
  ctx.strokeStyle = '#2c2a3a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 9, deckY - 108, 18, 24);
  ctx.beginPath();
  ctx.moveTo(x - 13, deckY - 108);
  ctx.lineTo(x, deckY - 120);
  ctx.lineTo(x + 13, deckY - 108);
  ctx.stroke();
}

function drawAngler(ctx, state) {
  const x = 196;
  const deckY = SURFACE_Y - 14;
  const lean = state.phase === 'fight' ? -0.1 : state.phase === 'charge' ? 0.07 : 0;
  ctx.save();
  ctx.translate(x, deckY);
  ctx.rotate(lean);
  // Boots and legs.
  ctx.fillStyle = '#33404f';
  ctx.fillRect(-16, -58, 13, 58);
  ctx.fillRect(5, -58, 13, 58);
  ctx.fillStyle = '#1e2733';
  ctx.fillRect(-20, -8, 20, 8);
  ctx.fillRect(3, -8, 20, 8);
  // Oilskin coat.
  ctx.fillStyle = '#d98e2b';
  ctx.beginPath();
  ctx.moveTo(-24, -118);
  ctx.lineTo(24, -118);
  ctx.lineTo(19, -52);
  ctx.lineTo(-19, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b56f1c';
  ctx.fillRect(-24, -86, 48, 7);
  // Head, beard, sou'wester hat.
  ctx.fillStyle = '#e8b58a';
  ctx.beginPath();
  ctx.arc(2, -134, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.arc(8, -122, 12, 0.2, Math.PI * 0.95);
  ctx.fill();
  ctx.fillStyle = '#c73e3a';
  ctx.beginPath();
  ctx.ellipse(2, -148, 30, 8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -150, 17, Math.PI, 0);
  ctx.fill();
  // Arms to the rod grip.
  ctx.strokeStyle = '#d98e2b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -108);
  ctx.lineTo(44, -82);
  ctx.stroke();
  ctx.strokeStyle = '#b56f1c';
  ctx.beginPath();
  ctx.moveTo(10, -96);
  ctx.lineTo(30, -66);
  ctx.stroke();
  ctx.restore();
  // Rod, bent by the fight.
  const tip = rodTipFor(state);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 22, deckY - 58);
  ctx.quadraticCurveTo(x + 92, deckY - 118, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a623e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 60, deckY - 92);
  ctx.quadraticCurveTo(x + 104, deckY - 126, tip.x, tip.y);
  ctx.stroke();
}

export function drawLineAndBobber(ctx, state) {
  const tip = rodTipFor(state);
  ctx.lineCap = 'round';
  if (state.phase === 'aim') {
    // Lure dangling, ready.
    const sway = Math.sin(state.time * 2.2) * 6;
    drawLine(ctx, tip, { x: tip.x + sway, y: tip.y + 52 }, 6, '#e8f2f8');
    drawLure(ctx, tip.x + sway, tip.y + 58);
  } else if (state.phase === 'charge') {
    const dist = chargeDistance(state);
    const zone = chargeZone(state);
    const landX = 330 + (dist / 48) * 900;
    // Dotted cast arc to the landing marker.
    ctx.strokeStyle = 'rgba(255,246,220,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([3, 10]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + landX) / 2, tip.y - 130 - dist * 2, landX, SURFACE_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd968';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(landX, SURFACE_Y + 4, 30, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '900 24px Arial, sans-serif';
    ctx.textAlign = 'center';
    const label = `${zone.name} ${dist.toFixed(0)} M`;
    const labelW = ctx.measureText(label).width + 28;
    const labelX = Math.min(landX, 838);
    ctx.fillStyle = 'rgba(18,38,54,0.92)';
    ctx.beginPath();
    ctx.roundRect(labelX - labelW / 2, SURFACE_Y - 62, labelW, 36, 9);
    ctx.fill();
    ctx.strokeStyle = '#ffd968';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd968';
    ctx.fillText(label, labelX, SURFACE_Y - 36);
    drawPowerMeter(ctx, state);
  } else if (state.phase === 'castFly') {
    const t = Math.min(1, state.phaseT / 0.7);
    const lx = tip.x + (state.bobber.x - tip.x) * t;
    const ly = tip.y + (state.bobber.y - tip.y) * t - Math.sin(t * Math.PI) * 150;
    drawLine(ctx, tip, { x: lx, y: ly }, 10, '#e8f2f8');
    drawLure(ctx, lx, ly);
  } else if (state.phase === 'wait' || state.phase === 'bite') {
    const dip = state.bobberDip * 13;
    const bobY = state.bobber.y + dip + Math.sin(state.time * 2.4) * 2.5;
    drawLine(ctx, tip, { x: state.bobber.x, y: bobY }, state.phase === 'bite' ? 2 : 16, '#e8f2f8');
    // Bobber: red top, white bottom, ring on the bite.
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.arc(state.bobber.x, bobY - 4, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.arc(state.bobber.x, bobY - 4, 10, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#2c2a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.bobber.x, bobY - 4, 10, 0, Math.PI * 2);
    ctx.stroke();
    if (state.phase === 'bite') {
      const pulse = 26 + Math.sin(state.time * 14) * 6;
      ctx.strokeStyle = '#ffd968';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(state.bobber.x, SURFACE_Y + 4, pulse + 16, (pulse + 16) * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '900 54px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd968';
      ctx.strokeStyle = '#7a2c14';
      ctx.lineWidth = 6;
      ctx.strokeText('!', state.bobber.x, SURFACE_Y - 44);
      ctx.fillText('!', state.bobber.x, SURFACE_Y - 44);
    }
  } else if (state.phase === 'fight' && state.hooked) {
    const hooked = state.hooked;
    const p = fishPointForDistance(hooked.dist, hooked.lift);
    const mouth = { x: p.x - hooked.species.len * 88, y: p.y - 6 };
    const taut = hooked.tension > 82;
    drawLine(ctx, tip, mouth, Math.max(0, 26 - hooked.tension * 0.3), taut ? '#ff6b4a' : '#f2f8fc');
    // Splash rings where the line enters and around the thrashing fish.
    ctx.strokeStyle = 'rgba(235,250,255,0.85)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const r = 34 + i * 26 + Math.sin(state.time * 6 + i) * 5;
      ctx.beginPath();
      ctx.ellipse(p.x, SURFACE_Y + 5, r, r * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawFish(ctx, hooked.species, p.x, p.y, 172, { thrash: hooked.thrash });
  } else if (state.phase === 'landed' && state.lastEvent) {
    // The catch held up at the pier, weight burst handled by the HUD banner.
    drawFish(ctx, state.lastEvent.species, 430, 238, 210, { thrash: state.time * 5 });
    drawLine(ctx, tip, { x: 430 - state.lastEvent.species.len * 96, y: 230 }, 4, '#f2f8fc');
  }
}

function drawLine(ctx, from, to, sag, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo((from.x + to.x) / 2, Math.max(from.y, to.y) + sag, to.x, to.y);
  ctx.stroke();
}

function drawLure(ctx, x, y) {
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.ellipse(x, y, 7, 11, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8dee6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x + 3, y + 14, 6, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
}

function drawPowerMeter(ctx, state) {
  const x = 120;
  const y = 470;
  const h = 190;
  ctx.fillStyle = 'rgba(18,38,54,0.9)';
  ctx.fillRect(x - 34, y - h - 72, 92, h + 104);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 34, y - h - 72, 92, h + 104);
  ctx.font = '900 16px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText('CAST', x + 12, y - h - 20);
  ctx.fillText('POWER', x + 12, y + 28);
  const bands = [['#7fae4c', 0.25], ['#5fb8b0', 0.5], ['#4a7fc9', 0.75], ['#7a4fa3', 1]];
  let from = 0;
  for (const [colour, to] of bands) {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y - h * to, 24, h * (to - from));
    from = to;
  }
  const py = y - (state.charge / 100) * h;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - 6, py);
  ctx.lineTo(x + 30, py - 8);
  ctx.lineTo(x + 30, py + 8);
  ctx.closePath();
  ctx.fill();
  ctx.font = '900 20px Arial, sans-serif';
  ctx.fillStyle = '#ffd968';
  ctx.fillText(`${Math.round(state.charge)}%`, x + 12, y - h - 52);
}
