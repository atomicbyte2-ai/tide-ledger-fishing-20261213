// Title screen over the live dusk scene: name, the one-sentence hook, and
// the controls. The scene behind it is the real game at rest.
import { roundRect } from './waterRenderer.js';

export function drawTitleScreen(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,28,0.45)';
  ctx.fillRect(0, 64, 1280, 620);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd968';
  ctx.font = '900 92px Georgia, serif';
  ctx.strokeStyle = '#16283e';
  ctx.lineWidth = 10;
  ctx.strokeText('TIDE LEDGER', 640, 232);
  ctx.fillText('TIDE LEDGER', 640, 232);
  ctx.font = '700 24px Arial, sans-serif';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText('Fill the 12-species ledger before the tide floods the pier.', 640, 272);
  ctx.fillText('Every cast advances the tide - zones and species open and close.', 640, 304);

  const rows = [
    ['HOLD + RELEASE', 'Charge the cast - power picks Shallows / Channel / Deep / Wreck'],
    ['CLICK / SPACE', 'Strike on the hard dip - small dips are nibbles, wait them out'],
    ['HOLD / RELEASE', 'Reel in / cool the line - ease off when a surge is telegraphed'],
    ['1 - 3', 'Choose bait: Worm, Glow Shrimp, Crab Paste (odds shown)'],
    ['B / S', 'Species ledger / dock shop between casts'],
    ['ESC', 'Pause'],
  ];
  ctx.fillStyle = 'rgba(243,234,216,0.96)';
  roundRect(ctx, 330, 336, 620, 252, 14);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 3;
  roundRect(ctx, 330, 336, 620, 252, 14);
  ctx.stroke();
  rows.forEach(([key, text], i) => {
    const y = 372 + i * 38;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8a5c00';
    ctx.font = '900 18px Arial, sans-serif';
    ctx.fillText(key, 512, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d2b3a';
    ctx.font = '700 17px Arial, sans-serif';
    ctx.fillText(text, 532, y);
  });
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd968';
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText('CLICK OR PRESS SPACE TO CAST OFF', 640, 646);
  ctx.globalAlpha = 1;
}
