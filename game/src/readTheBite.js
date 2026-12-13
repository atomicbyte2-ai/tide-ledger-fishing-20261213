// A catch that needs reading, not mashing: after the cast the bobber gives
// fake nibbles (small dips - strike now and you spook the fish), then the
// real bite dips hard with a "!" ring. Strike inside the window to hook up.
import { nextRandom, randomRange } from './rng.js';
import { derivedStats } from './gearChangesCast.js';
import { rollBitingSpecies } from './baitOdds.js';
import { zoneById, zoneIsOpen } from './depthZones.js';

export function beginWait(state) {
  state.phase = 'wait';
  state.phaseT = 0;
  const zone = zoneById(state.zoneId);
  const open = zoneIsOpen(zone, state.tideMinute);
  state.pendingSpecies = open ? rollBitingSpecies(state, state.zoneId) : null;
  state.biteAt = state.pendingSpecies ? randomRange(state, 1.6, 4.2) : 3.2;
  state.nibbles = [];
  if (state.pendingSpecies) {
    const count = 1 + Math.floor(nextRandom(state) * 3);
    for (let i = 0; i < count; i += 1) {
      state.nibbles.push({ at: randomRange(state, 0.5, state.biteAt - 0.4), shown: 0 });
    }
  }
  state.bobberDip = 0;
  state.message = open
    ? `CAST INTO THE ${zone.name} - WATCH THE BOBBER`
    : `${zone.name} IS CLOSED AT THIS TIDE - NOTHING BITES`;
}

// Returns 'bite' when the real bite starts, 'nibble' on a fake dip, else null.
export function updateWait(state, dt) {
  state.phaseT += dt;
  state.bobberDip = Math.max(0, state.bobberDip - dt * 3);
  for (const nibble of state.nibbles) {
    if (!nibble.shown && state.phaseT >= nibble.at) {
      nibble.shown = 1;
      state.bobberDip = 0.45;
      return 'nibble';
    }
  }
  if (state.phaseT >= state.biteAt) {
    if (state.pendingSpecies) {
      state.phase = 'bite';
      state.phaseT = 0;
      state.bobberDip = 1;
      return 'bite';
    }
    state.phase = 'missed';
    state.phaseT = 0;
    state.misses += 1;
    state.message = 'NO BITE - THE ZONE WAS ASLEEP AT THIS TIDE';
    return 'none';
  }
  return null;
}

export function strikeWindowSeconds(state) {
  return derivedStats(state.gear).strikeWindow;
}

// Strike during the bite window. Early (during wait) spooks the fish.
export function tryStrike(state) {
  if (state.phase === 'wait') {
    state.phase = 'missed';
    state.phaseT = 0;
    state.misses += 1;
    state.message = 'TOO EARLY - THAT WAS ONLY A NIBBLE, FISH SPOOKED';
    return 'spooked';
  }
  if (state.phase === 'bite') return 'hooked';
  return null;
}

export function updateBite(state, dt) {
  state.phaseT += dt;
  state.bobberDip = 1;
  if (state.phaseT > strikeWindowSeconds(state)) {
    state.phase = 'missed';
    state.phaseT = 0;
    state.misses += 1;
    state.message = 'TOO LATE - THE BITE WINDOW CLOSED';
    return 'missed';
  }
  return null;
}
