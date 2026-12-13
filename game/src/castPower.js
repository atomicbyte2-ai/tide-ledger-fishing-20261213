// Cast power chooses the spot: hold to charge, release to throw. The landing
// distance picks the depth zone, so power is a decision, not a dice roll.
// Charging sweeps up and down so stopping in a zone takes timing.
import { derivedStats } from './gearChangesCast.js';
import { zoneForDistance } from './depthZones.js';

export const CHARGE_SECONDS = 1.6;

export function chargeDistance(state) {
  return (state.charge / 100) * derivedStats(state.gear).maxCastM;
}

export function chargeZone(state) {
  return zoneForDistance(chargeDistance(state));
}

export function updateCharge(state, dt) {
  state.charge += state.chargeDir * (100 / CHARGE_SECONDS) * dt;
  if (state.charge >= 100) { state.charge = 100; state.chargeDir = -1; }
  if (state.charge <= 0) { state.charge = 0; state.chargeDir = 1; }
}

// Release the cast: the lure flies for a moment, then the bobber settles in
// the chosen zone and one bait is spent. The tide advances on the cast.
export function releaseCast(state) {
  const dist = Math.max(3, chargeDistance(state));
  state.castDist = dist;
  state.zoneId = zoneForDistance(dist).id;
  state.phase = 'castFly';
  state.phaseT = 0;
  state.flyFrom = { x: 338, y: 196 };
  state.bobber = bobberPointForDistance(dist);
  if (state.bait[state.baitSel] > 0) state.bait[state.baitSel] -= 1;
}

// Where a cast of this many metres lands on screen (pier tip at x=300).
export function bobberPointForDistance(dist) {
  return { x: 330 + (dist / 48) * 900, y: 318 };
}

export function fishPointForDistance(dist, lift) {
  return { x: 330 + (dist / 48) * 900, y: 356 - lift };
}
