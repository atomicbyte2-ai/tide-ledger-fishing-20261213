// End-of-run grade screen: the day counted in a stats table, the ledger
// species as a row of fish, and the grade big. Shown when the flood wins.
import { statsTable, gradeRun } from './runGrade.js';
import { SPECIES } from './speciesCatalog.js';
import { drawFish } from './fishRenderer.js';
import { roundRect } from './waterRenderer.js';

export function drawResultsScreen(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,28,0.58)';
  ctx.fillRect(0, 64, 1280, 620);
  ctx.fillStyle = '#f3ead8';
  roundRect(ctx, 250, 92, 780, 572, 16);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 4;
  roundRect(ctx, 250, 92, 780, 572, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1d2b3a';
  ctx.font = '900 42px Georgia, serif';
  ctx.fillText('THE DAY IS COUNTED', 640, 148);
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillStyle = '#7a5c22';
  ctx.fillText('THE PIER IS UNDER WATER - THE LEDGER SAYS WHAT IT WAS WORTH', 640, 176);

  const { grade, worth } = gradeRun(state);
  // Grade medallion.
  ctx.fillStyle = '#16283e';
  ctx.beginPath();
  ctx.arc(880, 268, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#ffd968';
  ctx.font = '900 72px Georgia, serif';
  ctx.fillText(grade, 880, 294);
  ctx.font = '900 15px Arial, sans-serif';
  ctx.fillStyle = '#7a5c22';
  ctx.fillText('GRADE', 880, 352);

  const rows = statsTable(state).filter(([label]) => label !== 'GRADE');
  rows.forEach(([label, value], i) => {
    const y = 222 + i * 34;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(22,40,62,0.06)';
      ctx.fillRect(300, y - 24, 470, 32);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5c4a26';
    ctx.font = '700 18px Arial, sans-serif';
    ctx.fillText(label, 316, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = label === 'DAY WORTH' ? '#8a5c00' : '#1d2b3a';
    ctx.font = '900 21px Arial, sans-serif';
    ctx.fillText(value, 754, y);
  });

  // The ledger row: caught species in colour, the rest as silhouettes.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a5c22';
  ctx.font = '900 15px Arial, sans-serif';
  ctx.fillText(`SPECIES LEDGER - DAY WORTH ${worth} COINS`, 640, 586);
  SPECIES.forEach((species, i) => {
    const cx = 356 + i * 52;
    drawFish(ctx, species, cx, 610, 42, { silhouette: state.ledger[species.id].count === 0 });
  });
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#8a5c00';
  ctx.font = '900 22px Arial, sans-serif';
  ctx.fillText('CLICK OR SPACE - FISH THE NEXT TIDE', 640, 652);
  ctx.globalAlpha = 1;
}
