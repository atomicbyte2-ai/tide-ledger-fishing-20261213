// The full ledger board and the dock-shop board: breadth catalogues the
// player opens between casts with B and S. All 12 named species with zone,
// tide window, weight range, rarity, best weight and count; the shop lists
// every bait and gear price with its effect before buying.
import { SPECIES, RARITY } from './speciesCatalog.js';
import { zoneById } from './depthZones.js';
import { windowText } from './tideClockSpots.js';
import { ledgerSpeciesCount, dayWorthCoins } from './speciesLedger.js';
import { shopRows } from './dockShop.js';
import { drawFish } from './fishRenderer.js';
import { roundRect } from './waterRenderer.js';

export const SHOP_ROW_Y = 196;
export const SHOP_ROW_H = 44;

function boardFrame(ctx, title, sub) {
  ctx.fillStyle = 'rgba(10,16,28,0.62)';
  ctx.fillRect(0, 64, 1280, 620);
  ctx.fillStyle = '#f3ead8';
  roundRect(ctx, 70, 92, 1140, 572, 16);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 4;
  roundRect(ctx, 70, 92, 1140, 572, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1d2b3a';
  ctx.font = '900 38px Georgia, serif';
  ctx.fillText(title, 640, 140);
  ctx.font = '700 17px Arial, sans-serif';
  ctx.fillStyle = '#7a5c22';
  ctx.fillText(sub, 640, 166);
}

export function drawLedgerBoard(ctx, state) {
  boardFrame(
    ctx,
    `SPECIES LEDGER ${ledgerSpeciesCount(state)} / 12`,
    `DAY WORTH ${dayWorthCoins(state)} COINS - COINS ${state.coins} + 40 PER SPECIES - [B] CLOSE`,
  );
  SPECIES.forEach((species, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 96 + col * 566;
    const y = 186 + row * 78;
    const entry = state.ledger[species.id];
    const caught = entry.count > 0;
    ctx.fillStyle = caught ? 'rgba(46,125,79,0.13)' : 'rgba(22,40,62,0.06)';
    roundRect(ctx, x, y, 546, 68, 10);
    ctx.fill();
    ctx.strokeStyle = caught ? '#2e7d4f' : '#c9bb98';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, 546, 68, 10);
    ctx.stroke();
    drawFish(ctx, species, x + 66, y + 34, 78, { silhouette: !caught });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d2b3a';
    ctx.font = '900 21px Arial, sans-serif';
    ctx.fillText(species.name, x + 128, y + 28);
    ctx.font = '700 15px Arial, sans-serif';
    ctx.fillStyle = '#5c4a26';
    ctx.fillText(
      `${zoneById(species.zone).name} - ${windowText(species.window)} - ${species.kg[0].toFixed(1)}-${species.kg[1].toFixed(1)} KG - ${RARITY[species.rarity].label}`,
      x + 128, y + 52,
    );
    ctx.textAlign = 'right';
    ctx.font = '900 19px Arial, sans-serif';
    ctx.fillStyle = caught ? '#2e7d4f' : '#9a8f74';
    ctx.fillText(caught ? `BEST ${entry.bestKg.toFixed(1)} KG x${entry.count}` : 'NOT CAUGHT', x + 530, y + 28);
  });
}

export function drawShopBoard(ctx, state) {
  boardFrame(
    ctx,
    'DOCK SHOP',
    `COINS ${state.coins} - DAY WORTH ${dayWorthCoins(state)} - KEYS BUY, [S] CLOSE`,
  );
  shopRows(state).forEach((row, i) => {
    const y = SHOP_ROW_Y + i * SHOP_ROW_H;
    ctx.fillStyle = row.affordable ? 'rgba(46,125,79,0.12)' : 'rgba(22,40,62,0.05)';
    roundRect(ctx, 150, y, 980, 38, 8);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#16283e';
    ctx.font = '900 19px Arial, sans-serif';
    ctx.fillText(`[${row.key}]`, 172, y + 26);
    ctx.fillText(row.name, 228, y + 26);
    ctx.font = '700 16px Arial, sans-serif';
    ctx.fillStyle = '#5c4a26';
    ctx.fillText(row.detail, 520, y + 26);
    ctx.textAlign = 'right';
    ctx.font = '900 19px Arial, sans-serif';
    ctx.fillStyle = row.owned === 'FITTED' ? '#2e7d4f' : (row.affordable ? '#8a5c00' : '#b0a284');
    ctx.fillText(row.owned === 'FITTED' ? 'FITTED' : `${row.price}c - ${row.owned}`, 1108, y + 26);
  });
}
