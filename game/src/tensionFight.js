// The tension fight: hold to reel the fish in, release to cool the line.
// Tension climbs while reeling (faster against a strong fish, much faster
// in a surge), stamina drains while the line is loaded but safe, and the
// line snaps past the snap point. Land the fish at 2 m from the pier.
import { randomRange } from './rng.js';
import { derivedStats } from './gearChangesCast.js';
import { recordCatch } from './speciesLedger.js';
import { scheduleSurge, updateSurge } from './fishSurgeTelegraph.js';

export function beginFight(state, species, startDist) {
  const kg = Math.round(randomRange(state, species.kg[0], species.kg[1]) * 10) / 10;
  state.hooked = {
    species,
    kg,
    dist: startDist,
    tension: 34,
    stamina: 100,
    lift: 0,
    thrash: 0,
  };
  scheduleSurge(state, state.hooked);
  state.phase = 'fight';
  state.phaseT = 0;
  state.message = `HOOKED - HOLD TO REEL, RELEASE TO COOL THE LINE`;
  return state.hooked;
}

// One fight step. input.held = reel held. Returns 'landed' | 'snapped' | null.
export function updateFight(state, input, dt) {
  const hooked = state.hooked;
  const stats = derivedStats(state.gear);
  const surge = updateSurge(state, hooked, dt);
  hooked.thrash += dt * (4 + hooked.species.strength * 3);
  if (input.held) {
    const surgeLoad = surge === 'surge' ? 46 * stats.surgeLoad : 0;
    hooked.tension += (13 * hooked.species.strength + surgeLoad) * dt;
    const pull = stats.reelSpeed * (hooked.stamina > 25 ? 0.88 : 1.18);
    hooked.dist -= pull * dt;
    if (hooked.tension > 45 && hooked.tension < 95) {
      hooked.stamina -= 9.5 * dt * (2 - hooked.species.strength * 0.4);
    }
  } else {
    hooked.tension -= 30 * dt;
    hooked.dist += (surge === 'surge' ? 1.9 : 0.34) * hooked.species.strength * dt;
    hooked.stamina = Math.min(100, hooked.stamina + 2.2 * dt);
  }
  hooked.tension = Math.max(6, hooked.tension);
  hooked.stamina = Math.max(0, hooked.stamina);
  hooked.lift = Math.max(0, 26 - hooked.dist) * 1.1;
  if (hooked.tension >= stats.snapTension) {
    state.snaps += 1;
    state.lastEvent = {
      kind: 'snapped',
      text: `LINE SNAPPED AT ${Math.round(hooked.tension)}%`,
      sub: `${hooked.species.name.toUpperCase()} ${hooked.kg.toFixed(1)} KG GOT AWAY`,
    };
    state.hooked = null;
    state.phase = 'snapped';
    state.phaseT = 0;
    return 'snapped';
  }
  if (hooked.dist <= 2) {
    const result = recordCatch(state, hooked.species, hooked.kg);
    state.lastEvent = {
      kind: 'landed',
      species: hooked.species,
      kg: hooked.kg,
      coins: result.coins,
      text: `LANDED - ${hooked.kg.toFixed(1)} KG - +${result.coins} COINS`,
      sub: result.isNewSpecies
        ? `${hooked.species.name.toUpperCase()} IS NEW IN THE LEDGER`
        : `${hooked.species.name.toUpperCase()} COUNTED IN THE LEDGER`,
    };
    state.hooked = null;
    state.phase = 'landed';
    state.phaseT = 0;
    return 'landed';
  }
  if (hooked.dist > 52) {
    state.misses += 1;
    state.lastEvent = {
      kind: 'snapped',
      text: 'IT RAN TO THE WRECK AND SHOOK THE HOOK',
      sub: `${hooked.species.name.toUpperCase()} ESCAPED AT ${hooked.dist.toFixed(0)} M`,
    };
    state.hooked = null;
    state.phase = 'snapped';
    state.phaseT = 0;
    return 'snapped';
  }
  return null;
}
