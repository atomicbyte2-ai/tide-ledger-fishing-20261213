// Fish surges are telegraphed, never random punishment: 1.2 s before a surge
// the banner warns "SURGE IN 1.2 S - EASE OFF" and the line shivers; during
// the surge, holding the reel spikes tension. Reading it is the skill.
import { randomRange } from './rng.js';

export const SURGE_WARN_SECONDS = 1.2;
export const SURGE_SECONDS = 1.0;

export function scheduleSurge(state, hooked) {
  hooked.surgeIn = randomRange(state, 2.6, 4.6) / hooked.species.strength;
  hooked.surgePhase = 'calm'; // calm -> warn -> surge -> calm
  hooked.surgeT = 0;
}

// Advance the surge clock. Returns the phase after the step.
export function updateSurge(state, hooked, dt) {
  if (hooked.surgePhase === 'calm') {
    hooked.surgeIn -= dt;
    if (hooked.surgeIn <= SURGE_WARN_SECONDS) {
      hooked.surgePhase = 'warn';
      hooked.surgeT = SURGE_WARN_SECONDS;
    }
  } else if (hooked.surgePhase === 'warn') {
    hooked.surgeT -= dt;
    if (hooked.surgeT <= 0) {
      hooked.surgePhase = 'surge';
      hooked.surgeT = SURGE_SECONDS;
    }
  } else if (hooked.surgePhase === 'surge') {
    hooked.surgeT -= dt;
    if (hooked.surgeT <= 0) scheduleSurge(state, hooked);
  }
  return hooked.surgePhase;
}

export function surgeCallout(hooked) {
  if (!hooked) return '';
  if (hooked.surgePhase === 'warn') {
    return `SURGE IN ${Math.max(0, hooked.surgeT).toFixed(1)} S - EASE OFF`;
  }
  if (hooked.surgePhase === 'surge') return 'SURGE - LET THE LINE RUN';
  return `NEXT SURGE IN ${Math.max(0, hooked.surgeIn).toFixed(1)} S`;
}
