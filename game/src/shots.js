// Screenshot staging behind ?shot=cover|decision|ledger|grade. Each scene
// drives the real game code: startRun, recordCatch for the ledger and coins,
// buyGear at the dock shop, beginFight for the hooked fish. Numbers progress
// consistently - the same seven catches on cover, decision and ledger, two
// more by the grade screen - because the game's own code computes them.
import { startRun } from './gameState.js';
import { speciesById } from './speciesCatalog.js';
import { recordCatch } from './speciesLedger.js';
import { buyGear } from './dockShop.js';
import { beginFight } from './tensionFight.js';
import { spawnSplash, updateEffects } from './juiceEffects.js';
import { fishPointForDistance } from './castPower.js';

const FIRST_SEVEN = [
  ['ember-minnow', 0.7],
  ['reed-darter', 1.1],
  ['copper-kitefish', 1.8],
  ['silver-ribbon', 1.6],
  ['glassfin', 2.4],
  ['inkbelly', 3.1],
  ['rustplate', 3.8],
];

function playFirstSeven(state) {
  startRun(state);
  for (const [id, kg] of FIRST_SEVEN) recordCatch(state, speciesById(id), kg);
  buyGear(state, 'rod');
  buyGear(state, 'lantern');
  state.bait = { worm: 5, shrimp: 2, paste: 2 };
  state.baitSel = 'shrimp';
  state.snaps = 1;
  state.misses = 2;
  state.time = 12.3;
}

export function stageShot(name, state) {
  playFirstSeven(state);
  if (name === 'decision') {
    state.tideMinute = 12;
    state.casts = 12;
    state.phase = 'charge';
    state.charge = 62;
    state.chargeDir = 1;
    state.zoneId = 'deep';
    state.message = 'RELEASE TO CAST - POWER PICKS THE ZONE';
    return;
  }
  if (name === 'ledger') {
    state.tideMinute = 13;
    state.casts = 13;
    state.phase = 'aim';
    state.zoneId = 'deep';
    state.overlay = 'ledger';
    return;
  }
  if (name === 'grade') {
    recordCatch(state, speciesById('violet-lanternfish'), 3.9);
    recordCatch(state, speciesById('brass-bellfish'), 4.8);
    state.tideMinute = 24;
    state.casts = 24;
    state.phase = 'results';
    state.zoneId = 'wreck';
    return;
  }
  // Cover: mid-fight in the Deep, surge telegraphed, line bent to the fish.
  state.tideMinute = 13;
  state.casts = 13;
  state.zoneId = 'deep';
  state.castDist = 29.8;
  beginFight(state, speciesById('violet-lanternfish'), 18.4);
  state.hooked.kg = 3.9;
  state.hooked.tension = 72;
  state.hooked.stamina = 58;
  state.hooked.surgePhase = 'warn';
  state.hooked.surgeT = 1.2;
  state.hooked.thrash = 2.1;
  state.hooked.lift = 8.4;
  state.message = 'HOLD TO REEL - EASE OFF BEFORE THE SURGE';
  const p = fishPointForDistance(18.4, 8.4);
  spawnSplash(state, p.x, 320, 1.5);
  updateEffects(state, 0.22);
}
