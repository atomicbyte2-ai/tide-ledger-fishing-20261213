// Brass-and-ledger HUD: big-number plates along the top, a centre banner
// stating the current decision in numbers, a ledger + dock-shop strip along
// the bottom pricing the day, and the content-count footer. It stays out of
// the water except for the tension gauge during a fight.
import { clockText, floodPercent, castsLeft, zoneWindowCallout, windowText } from './tideClockSpots.js';
import { ledgerSpeciesCount, dayWorthCoins } from './speciesLedger.js';
import { SPECIES } from './speciesCatalog.js';
import { ZONES, zoneById, zoneIsOpen } from './depthZones.js';
import { BAITS, baitById, zoneOdds, rarePercent } from './baitOdds.js';
import { GEAR, derivedStats } from './gearChangesCast.js';
import { chargeZone, chargeDistance } from './castPower.js';
import { surgeCallout } from './fishSurgeTelegraph.js';
import { drawFish } from './fishRenderer.js';
import { roundRect } from './waterRenderer.js';

const CREAM = '#f3ead8';
const INK = '#1d2b3a';
const BRASS = '#b8862e';

export function drawHud(ctx, state) {
  drawTopPlates(ctx, state);
  if (!state.overlay) drawDecisionBanner(ctx, state);
  if (state.phase === 'fight' && state.hooked && !state.overlay) drawTensionGauge(ctx, state);
  if ((state.phase === 'aim' || state.phase === 'charge') && !state.overlay) drawDecisionPanel(ctx, state);
  drawMessagePill(ctx, state);
  drawBottomStrip(ctx, state);
  drawFooter(ctx);
}

function plate(ctx, x, y, w, label, value, valueColour) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(x, y, w, 64);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, 62);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7a5c22';
  ctx.font = '900 13px Arial, sans-serif';
  ctx.fillText(label, x + 10, y + 19);
  ctx.fillStyle = valueColour || INK;
  ctx.font = '900 31px Arial, sans-serif';
  ctx.fillText(value, x + 10, y + 52);
}

function drawTopPlates(ctx, state) {
  ctx.fillStyle = '#241d3a';
  ctx.fillRect(0, 0, 1280, 64);
  plate(ctx, 0, 0, 196, 'TIDE LEDGER - CLOCK', clockText(state.tideMinute));
  plate(ctx, 196, 0, 196, `FLOOD - ${castsLeft(state)} CASTS LEFT`, `${floodPercent(state)}%`,
    floodPercent(state) > 75 ? '#c73e3a' : INK);
  // Flood bar under the number.
  ctx.fillStyle = '#d8cdb2';
  ctx.fillRect(206, 56, 176, 5);
  ctx.fillStyle = '#2e8aa8';
  ctx.fillRect(206, 56, 176 * floodPercent(state) / 100, 5);
  plate(ctx, 392, 0, 170, 'LEDGER SPECIES', `${ledgerSpeciesCount(state)} / 12`);
  plate(ctx, 562, 0, 160, 'COINS', String(state.coins), '#8a5c00');
  const bait = baitById(state.baitSel);
  plate(ctx, 722, 0, 250, `BAIT [1-3] - STOCK ${state.bait[state.baitSel]}`, bait.name);
  plate(ctx, 972, 0, 308, 'DAY WORTH - COINS + LEDGER', `${dayWorthCoins(state)} COINS`, '#8a5c00');
}

function bannerText(state) {
  if (state.phase === 'fight' && state.hooked) {
    const h = state.hooked;
    return {
      main: `${h.species.name.toUpperCase()} ${h.kg.toFixed(1)} KG - FISH ${h.dist.toFixed(1)} M`,
      sub: `${surgeCallout(h)} - TENSION ${Math.round(h.tension)}%`,
      alert: h.surgePhase !== 'calm' || h.tension > 82,
    };
  }
  if (state.phase === 'landed' && state.lastEvent) {
    return { main: state.lastEvent.text, sub: state.lastEvent.sub, alert: false };
  }
  if (state.phase === 'snapped' && state.lastEvent) {
    return { main: state.lastEvent.text, sub: state.lastEvent.sub, alert: true };
  }
  if (state.phase === 'bite') {
    return { main: 'BITE - STRIKE NOW', sub: 'CLICK OR SPACE INSIDE THE WINDOW', alert: true };
  }
  if (state.phase === 'wait') {
    const zone = zoneById(state.zoneId);
    return {
      main: `${zone.name} - WATCH THE BOBBER`,
      sub: 'SMALL DIPS ARE NIBBLES - STRIKE ON THE HARD DIP',
      alert: false,
    };
  }
  // Aim / charge: the decision in numbers.
  const zone = state.phase === 'charge' ? chargeZone(state) : zoneById(state.zoneId);
  const rare = rarePercent(zone.id, state.baitSel, state.tideMinute, state.gear.sinker);
  const wreck = zoneById('wreck');
  const dist = state.phase === 'charge' ? ` ${chargeDistance(state).toFixed(0)} M -` : '';
  return {
    main: `${zone.name}${dist} RARE ${rare}% - ${zoneWindowCallout(wreck, state.tideMinute)}`,
    sub: `${baitById(state.baitSel).name} ON THE HOOK - ${zone.note} - ${windowText(zone.window)}`,
    alert: !zoneIsOpen(zone, state.tideMinute),
  };
}

function drawDecisionBanner(ctx, state) {
  if (state.phase === 'title' || state.phase === 'results') return;
  const { main, sub, alert } = bannerText(state);
  ctx.font = '900 27px Arial, sans-serif';
  const w = Math.min(920, Math.max(560, ctx.measureText(main).width + 64));
  const x = (1280 - w) / 2;
  const y = 74;
  ctx.fillStyle = alert ? '#7a2318' : '#16283e';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 22, y + 58);
  ctx.lineTo(x + 22, y + 58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd968';
  ctx.fillText(main, 640, y + 30);
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = '#f3ead8';
  ctx.fillText(sub, 640, y + 51);
}

function drawTensionGauge(ctx, state) {
  const h = state.hooked;
  const stats = derivedStats(state.gear);
  const x = 16;
  const y = 492;
  const w = 316;
  ctx.fillStyle = 'rgba(18,32,48,0.92)';
  roundRect(ctx, x, y, w, 132, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, 132, 10);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f3ead8';
  ctx.font = '900 15px Arial, sans-serif';
  ctx.fillText('LINE TENSION', x + 14, y + 24);
  ctx.textAlign = 'right';
  ctx.font = '900 34px Arial, sans-serif';
  ctx.fillStyle = h.tension > 82 ? '#ff6b4a' : '#ffd968';
  ctx.fillText(`${Math.round(h.tension)}%`, x + w - 14, y + 36);
  // Tension bar with the snap zone marked.
  const bx = x + 14;
  const bw = w - 28;
  ctx.fillStyle = '#33465c';
  ctx.fillRect(bx, y + 46, bw, 18);
  const snapX = bx + bw * (100 / stats.snapTension);
  ctx.fillStyle = '#c73e3a';
  ctx.fillRect(snapX, y + 46, bx + bw - snapX, 18);
  const fill = Math.min(1, h.tension / stats.snapTension);
  ctx.fillStyle = h.tension > 82 ? '#ff6b4a' : '#f2a541';
  ctx.fillRect(bx, y + 46, bw * fill, 18);
  ctx.fillStyle = '#f3ead8';
  ctx.font = '700 12px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`SNAPS ${stats.snapTension}%`, bx + bw, y + 78);
  ctx.textAlign = 'left';
  ctx.fillText('FISH STAMINA', bx, y + 78);
  ctx.fillStyle = '#33465c';
  ctx.fillRect(bx, y + 84, bw, 12);
  ctx.fillStyle = '#5fb8b0';
  ctx.fillRect(bx, y + 84, bw * h.stamina / 100, 12);
  ctx.fillStyle = '#f3ead8';
  ctx.font = '900 15px Arial, sans-serif';
  ctx.fillText(`FISH ${h.dist.toFixed(1)} M - HOLD REEL, RELEASE TO COOL`, bx, y + 120);
}

// Aim-phase panel: zone windows, bait odds for the aimed zone, gear prices.
function drawDecisionPanel(ctx, state) {
  const zone = state.phase === 'charge' ? chargeZone(state) : zoneById(state.zoneId);
  const x = 932;
  const y = 142;
  const w = 332;
  const h = 462;
  ctx.fillStyle = 'rgba(243,234,216,0.96)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText('WHERE + WHEN + BAIT', x + 16, y + 30);
  let cy = y + 58;
  for (const z of ZONES) {
    const open = zoneIsOpen(z, state.tideMinute);
    const aimed = z.id === zone.id;
    ctx.fillStyle = aimed ? '#16283e' : 'rgba(22,40,62,0.08)';
    roundRect(ctx, x + 12, cy - 19, w - 24, 27, 6);
    ctx.fill();
    ctx.font = '900 16px Arial, sans-serif';
    ctx.fillStyle = aimed ? '#ffd968' : INK;
    ctx.fillText(`${z.name} ${z.depth}`, x + 20, cy);
    ctx.textAlign = 'right';
    ctx.fillStyle = aimed ? '#f3ead8' : (open ? '#2e7d4f' : '#c73e3a');
    ctx.fillText(open ? windowText(z.window) : `CLOSED ${windowText(z.window)}`, x + w - 20, cy);
    ctx.textAlign = 'left';
    cy += 33;
  }
  cy += 6;
  ctx.fillStyle = INK;
  ctx.font = '900 17px Arial, sans-serif';
  ctx.fillText(`${zone.name} ODDS - ${baitById(state.baitSel).name}`, x + 16, cy);
  cy += 10;
  const odds = zoneOdds(zone.id, state.baitSel, state.tideMinute, state.gear.sinker);
  if (odds.length === 0) {
    ctx.font = '700 15px Arial, sans-serif';
    ctx.fillStyle = '#c73e3a';
    ctx.fillText('NOTHING BITES HERE AT THIS TIDE', x + 16, cy + 22);
    cy += 34;
  }
  for (const row of odds) {
    cy += 30;
    drawFish(ctx, row.species, x + 42, cy - 6, 50, {});
    ctx.fillStyle = INK;
    ctx.font = '700 15px Arial, sans-serif';
    ctx.fillText(row.species.name, x + 80, cy - 2);
    ctx.fillStyle = '#d8cdb2';
    ctx.fillRect(x + 80, cy + 4, 150, 8);
    ctx.fillStyle = '#2e8aa8';
    ctx.fillRect(x + 80, cy + 4, 150 * row.percent / 100, 8);
    ctx.font = '900 17px Arial, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`${row.percent}%`, x + 244, cy + 8);
  }
  cy += 30;
  ctx.font = '900 15px Arial, sans-serif';
  ctx.fillStyle = '#7a5c22';
  ctx.fillText('BAIT [1-3]        STOCK      SHOP [S]', x + 16, cy);
  for (const bait of BAITS) {
    cy += 24;
    ctx.font = bait.id === state.baitSel ? '900 16px Arial, sans-serif' : '700 16px Arial, sans-serif';
    ctx.fillStyle = bait.id === state.baitSel ? '#8a5c00' : INK;
    ctx.fillText(`${bait.id === state.baitSel ? '> ' : '  '}${bait.name}`, x + 16, cy);
    ctx.textAlign = 'right';
    ctx.fillText(`x${state.bait[bait.id]}   ${bait.price}c`, x + w - 16, cy);
    ctx.textAlign = 'left';
  }
  cy += 28;
  ctx.font = '700 14px Arial, sans-serif';
  ctx.fillStyle = '#5c4a26';
  const nextGear = GEAR.find((g) => !state.gear[g.id]);
  if (nextGear) {
    ctx.fillText(`NEXT GEAR: ${nextGear.name} - ${nextGear.price} COINS`, x + 16, cy);
    ctx.fillText(nextGear.effect, x + 16, cy + 19);
  } else {
    ctx.fillText('ALL 6 GEAR UPGRADES FITTED', x + 16, cy);
  }
}

function drawMessagePill(ctx, state) {
  if (state.phase === 'title' || state.phase === 'results' || state.overlay) return;
  ctx.font = '900 17px Arial, sans-serif';
  const w = ctx.measureText(state.message).width + 44;
  const x = (1280 - w) / 2;
  ctx.fillStyle = 'rgba(18,32,48,0.88)';
  roundRect(ctx, x, 640, w, 34, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.8)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, 640, w, 34, 17);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(state.message, 640, 662);
}

function drawBottomStrip(ctx, state) {
  const y = 684;
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, y, 1280, 92);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, y, 1280, 4);
  // Ledger mini-strip: all 12 species, caught in colour with counts.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7a5c22';
  ctx.font = '900 14px Arial, sans-serif';
  ctx.fillText(`SPECIES LEDGER ${ledgerSpeciesCount(state)}/12 - [B] FULL BOARD`, 14, y + 22);
  SPECIES.forEach((species, i) => {
    const cx = 44 + i * 58;
    const entry = state.ledger[species.id];
    drawFish(ctx, species, cx, y + 52, 44, { silhouette: entry.count === 0 });
    ctx.textAlign = 'center';
    ctx.font = '900 14px Arial, sans-serif';
    ctx.fillStyle = entry.count > 0 ? '#2e7d4f' : '#9a8f74';
    ctx.fillText(entry.count > 0 ? `x${entry.count}` : '-', cx, y + 84);
  });
  // Dock shop strip pricing the day.
  const sx = 742;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7a5c22';
  ctx.font = '900 14px Arial, sans-serif';
  ctx.fillText('DOCK SHOP [S] - BAIT + GEAR', sx, y + 22);
  ctx.fillStyle = INK;
  ctx.font = '700 16px Arial, sans-serif';
  ctx.fillText('WORM 6c - GLOW SHRIMP 14c - CRAB PASTE 11c', sx, y + 46);
  const fitted = GEAR.filter((g) => state.gear[g.id]).length;
  ctx.fillText(`GEAR FITTED ${fitted}/6 - ROD 90c - LINE 70c - REEL 65c`, sx, y + 70);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8a5c00';
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText(`${dayWorthCoins(state)}c`, 1266, y + 52);
  ctx.font = '900 13px Arial, sans-serif';
  ctx.fillStyle = '#7a5c22';
  ctx.fillText('DAY WORTH', 1266, y + 72);
}

function drawFooter(ctx) {
  ctx.fillStyle = '#14101f';
  ctx.fillRect(0, 776, 1280, 24);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '900 14px Arial, sans-serif';
  ctx.fillText(
    '12 SPECIES - 4 DEPTH ZONES - 3 BAITS - 6 GEAR UPGRADES - 24 TIDE-MINUTES - 1 FLOODING PIER',
    640, 793,
  );
}
