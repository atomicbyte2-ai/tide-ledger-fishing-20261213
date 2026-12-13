// Game state and the one update loop the browser, the screenshot staging and
// the playtest bot all drive. Phases: title, aim, charge, castFly, wait,
// bite, fight, landed, snapped, missed, results. Overlays: ledger, shop,
// pause. Input is { held, pressed } plus named actions (applyAction).
import { seedRng } from './rng.js';
import { emptyLedger } from './speciesLedger.js';
import { advanceTideOneCast, TIDE_MINUTES_PER_RUN } from './tideClockSpots.js';
import { updateCharge, releaseCast, bobberPointForDistance } from './castPower.js';
import { beginWait, updateWait, updateBite, tryStrike } from './readTheBite.js';
import { beginFight, updateFight } from './tensionFight.js';
import { buyBait, buyGear } from './dockShop.js';
import { spawnSplash, spawnFloatText, updateEffects } from './juiceEffects.js';
import { fishPointForDistance } from './castPower.js';

export function createGame(seed) {
  const state = {
    phase: 'title',
    overlay: null,
    time: 0,
    phaseT: 0,
    rngState: 1,
    tideMinute: 0,
    casts: 0,
    coins: 60,
    bait: { worm: 8, shrimp: 3, paste: 3 },
    baitSel: 'worm',
    gear: { rod: false, line: false, reel: false, lantern: false, drag: false, sinker: false },
    ledger: emptyLedger(),
    catches: 0,
    totalKg: 0,
    snaps: 0,
    misses: 0,
    bestFish: null,
    charge: 0,
    chargeDir: 1,
    castDist: 0,
    zoneId: 'shallows',
    bobber: bobberPointForDistance(8),
    bobberDip: 0,
    pendingSpecies: null,
    biteAt: 0,
    nibbles: [],
    hooked: null,
    lastEvent: null,
    message: 'FILL THE LEDGER BEFORE THE PIER FLOODS',
    effects: [],
    prevHeld: false,
    seed,
  };
  seedRng(state, seed);
  return state;
}

export function startRun(state) {
  const seed = state.seed;
  const fresh = createGame(seed);
  Object.assign(state, fresh);
  state.phase = 'aim';
  state.message = 'HOLD TO CHARGE THE CAST - POWER PICKS THE ZONE';
}

function baitWithStock(state) {
  if (state.bait[state.baitSel] > 0) return state.baitSel;
  for (const id of ['worm', 'shrimp', 'paste']) {
    if (state.bait[id] > 0) { state.baitSel = id; return id; }
  }
  return null;
}

export function applyAction(state, action) {
  if (action === 'start' || action === 'retry') { startRun(state); return; }
  if (action === 'ledger') {
    state.overlay = state.overlay === 'ledger' ? null : 'ledger';
    return;
  }
  if (action === 'shop') {
    state.overlay = state.overlay === 'shop' ? null : 'shop';
    return;
  }
  if (action === 'pause') {
    state.overlay = state.overlay === 'pause' ? null : 'pause';
    return;
  }
  if (action === 'close') { state.overlay = null; return; }
  if (action.startsWith('bait:')) {
    const id = action.slice(5);
    if (state.bait[id] > 0) {
      state.baitSel = id;
      state.message = `BAIT: ${id.toUpperCase()} - ODDS UPDATED`;
    } else {
      state.message = `NO ${id.toUpperCase()} LEFT - PRESS S FOR THE DOCK SHOP`;
    }
    return;
  }
  if (action.startsWith('buyBait:')) { buyBait(state, action.slice(8)); return; }
  if (action.startsWith('buyGear:')) { buyGear(state, action.slice(8)); }
}

function afterCastResolves(state) {
  state.hooked = null;
  state.pendingSpecies = null;
  state.charge = 0;
  state.chargeDir = 1;
  if (state.tideMinute >= TIDE_MINUTES_PER_RUN) {
    state.phase = 'results';
    state.phaseT = 0;
    state.message = 'THE PIER IS UNDER WATER - THE DAY IS COUNTED';
  } else {
    state.phase = 'aim';
    state.message = 'HOLD TO CHARGE - B LEDGER - S DOCK SHOP';
  }
}

export function updateGame(state, input, dt) {
  state.time += dt;
  updateEffects(state, dt);
  if (state.overlay) { state.prevHeld = input.held; return; }
  const pressed = input.pressed || (input.held && !state.prevHeld);
  const released = !input.held && state.prevHeld;
  state.phaseT += dt;

  if (state.phase === 'title' || state.phase === 'results') {
    if (pressed) startRun(state);
  } else if (state.phase === 'aim') {
    if (pressed) {
      if (!baitWithStock(state)) {
        state.message = 'OUT OF BAIT - PRESS S AND BUY MORE AT THE DOCK SHOP';
      } else {
        state.phase = 'charge';
        state.phaseT = 0;
        state.charge = 0;
        state.chargeDir = 1;
      }
    }
  } else if (state.phase === 'charge') {
    updateCharge(state, dt);
    if (released) {
      releaseCast(state);
      advanceTideOneCast(state);
    }
  } else if (state.phase === 'castFly') {
    if (state.phaseT >= 0.7) {
      spawnSplash(state, state.bobber.x, state.bobber.y, 0.8);
      beginWait(state);
    }
  } else if (state.phase === 'wait') {
    if (pressed) {
      tryStrike(state);
    } else {
      const event = updateWait(state, dt);
      if (event === 'nibble') spawnSplash(state, state.bobber.x, state.bobber.y, 0.35);
      if (event === 'bite') spawnSplash(state, state.bobber.x, state.bobber.y, 1.1);
    }
  } else if (state.phase === 'bite') {
    if (pressed) {
      if (tryStrike(state) === 'hooked') {
        beginFight(state, state.pendingSpecies, state.castDist);
        const p = fishPointForDistance(state.hooked.dist, 0);
        spawnSplash(state, p.x, 320, 1.4);
      }
    } else {
      updateBite(state, dt);
    }
  } else if (state.phase === 'fight') {
    const before = state.hooked;
    const result = updateFight(state, input, dt);
    if (result === 'landed') {
      spawnSplash(state, 360, 320, 1.6);
      spawnFloatText(state, 430, 250, `+${state.lastEvent.coins} COINS`, '#ffd968');
    } else if (result === 'snapped' && before) {
      const p = fishPointForDistance(before.dist, before.lift);
      spawnSplash(state, p.x, 320, 1.2);
    }
  } else if (state.phase === 'landed' || state.phase === 'snapped' || state.phase === 'missed') {
    if (state.phaseT >= 2.4 || pressed) afterCastResolves(state);
  }
  state.prevHeld = input.held;
}
