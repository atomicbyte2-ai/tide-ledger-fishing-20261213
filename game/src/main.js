// Boot and the one loop: Tide Ledger on a 1280x800 canvas. ?seed=N fixes
// the run; ?shot=cover|decision|ledger|grade stages a scene through the
// real game code, paints it and sets window.__shotReady for screenshots.
import { createGame, updateGame, applyAction } from './gameState.js';
import { createInput } from './input.js';
import { drawSkyAndWater, roundRect } from './waterRenderer.js';
import { drawPierAndAngler, drawLineAndBobber } from './pierRenderer.js';
import { drawHud } from './hudGauges.js';
import { drawLedgerBoard, drawShopBoard, SHOP_ROW_Y, SHOP_ROW_H } from './ledgerBoard.js';
import { drawTitleScreen } from './titleScreen.js';
import { drawResultsScreen } from './resultsScreen.js';
import { drawEffects } from './juiceEffects.js';
import { shopRows } from './dockShop.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createGame(seed);
window.__gameState = state;

function draw() {
  drawSkyAndWater(ctx, state);
  drawPierAndAngler(ctx, state);
  drawLineAndBobber(ctx, state);
  drawEffects(ctx, state);
  drawHud(ctx, state);
  if (state.phase === 'title') drawTitleScreen(ctx, state);
  if (state.phase === 'results') drawResultsScreen(ctx, state);
  if (state.overlay === 'ledger') drawLedgerBoard(ctx, state);
  if (state.overlay === 'shop') drawShopBoard(ctx, state);
  if (state.overlay === 'pause') drawPause();
}

function drawPause() {
  ctx.fillStyle = 'rgba(10,16,28,0.6)';
  ctx.fillRect(0, 64, 1280, 620);
  ctx.fillStyle = '#f3ead8';
  roundRect(ctx, 440, 300, 400, 150, 14);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 3;
  roundRect(ctx, 440, 300, 400, 150, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1d2b3a';
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText('PAUSED', 640, 362);
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText('ESC TO KEEP FISHING', 640, 402);
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  let painted = 0;
  const paint = () => {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas, () => state, (action) => applyAction(state, action), (point) => {
    if (state.overlay === 'shop') {
      const row = Math.floor((point.y - SHOP_ROW_Y) / SHOP_ROW_H);
      const rows = shopRows(state);
      if (rows[row] && point.x > 150 && point.x < 1130) applyAction(state, rows[row].action);
    } else if (state.overlay === 'ledger') {
      applyAction(state, 'close');
    }
  });
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(state, input, dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
