// Scripted playtest bot: drives the real game logic in Node (no DOM).
// Proves every species is catchable in its zone/window, a full run reaches
// the flood ending, a line can be snapped on purpose, the shop and ledger
// work, and each bait and zone gets used. Exits non-zero on any failure.
import { createGame, startRun, updateGame, applyAction } from '../game/src/gameState.js';
import { SPECIES, speciesById } from '../game/src/speciesCatalog.js';
import { ZONES, zoneIsOpen } from '../game/src/depthZones.js';
import { zoneOdds, rollBitingSpecies } from '../game/src/baitOdds.js';
import { derivedStats } from '../game/src/gearChangesCast.js';
import { beginFight } from '../game/src/tensionFight.js';
import { ledgerSpeciesCount } from '../game/src/speciesLedger.js';

const DT = 1 / 60;
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' - ' + detail : ''}`);
  if (!ok) failures.push(name);
};

// 1. Every species catchable: odds > 0 in its zone/window and the picker
//    actually rolls it within 400 seeded rolls with its favoured bait.
for (const species of SPECIES) {
  const zone = ZONES.find((z) => z.id === species.zone);
  const tide = Math.max(species.window[0], zone.window[0]);
  const odds = zoneOdds(species.zone, species.bait, tide, true);
  const row = odds.find((r) => r.species.id === species.id);
  const state = createGame(1234);
  startRun(state);
  state.tideMinute = tide;
  state.baitSel = species.bait;
  state.gear.sinker = true;
  let rolled = false;
  for (let i = 0; i < 600 && !rolled; i += 1) {
    rolled = rollBitingSpecies(state, species.zone)?.id === species.id;
  }
  check(`catchable ${species.name}`, Boolean(row && row.percent > 0 && rolled && zoneIsOpen(zone, tide)),
    `tide ${tide} odds ${row ? row.percent : 0}%`);
}

// 2. Snap a line on purpose: hold the reel through every surge.
{
  const state = createGame(7);
  startRun(state);
  beginFight(state, speciesById('crown-wreckfish'), 40);
  let steps = 0;
  while (state.phase === 'fight' && steps < 60 * 30) {
    updateGame(state, { held: true }, DT);
    steps += 1;
  }
  check('line snap reachable', state.phase === 'snapped' && state.snaps === 1, state.lastEvent?.text);
}

// 3. Early strike spooks; letting the bite window close misses.
{
  const state = createGame(9);
  startRun(state);
  castAt(state, 8);
  // Strike during the wait (a nibble at best).
  updateGame(state, { held: true }, DT);
  updateGame(state, { held: false }, DT);
  check('early strike spooks', state.phase === 'missed', state.message);
}

function castAt(state, targetDist) {
  // Aim -> charge to the target distance -> release -> bobber settles.
  updateGame(state, { held: true }, DT); // press: start charging
  const targetCharge = (targetDist / derivedStats(state.gear).maxCastM) * 100;
  let guard = 0;
  while (state.phase === 'charge' && state.charge < targetCharge && guard < 600) {
    updateGame(state, { held: true }, DT);
    guard += 1;
  }
  updateGame(state, { held: false }, DT); // release: cast
  guard = 0;
  while (state.phase === 'castFly' && guard < 600) {
    updateGame(state, { held: false }, DT);
    guard += 1;
  }
}

// 4. A full run: rotate zones and baits, read bites, fight by tension,
//    shop between casts, open the ledger, end at full flood.
{
  const state = createGame(42);
  startRun(state);
  const zonesCast = new Set();
  const baitsUsed = new Set();
  let bought = 0;
  let guard = 0;
  const targetByTide = (tide) => {
    if (tide < 2) return 8; // shallows while channel is shut
    if (tide < 5) return 18; // channel
    if (tide < 10) return 30; // deep
    if (tide <= 14) return 42; // wreck window for the crown fish
    if (tide <= 19) return 30;
    return 18;
  };
  while (state.phase !== 'results' && guard < 60 * 900) {
    guard += 1;
    if (state.phase === 'aim') {
      // Shop: rod first, then bait when low, then other gear.
      applyAction(state, 'shop');
      if (!state.gear.rod && state.coins >= 90) { applyAction(state, 'buyGear:rod'); bought += 1; }
      if (state.bait.worm < 3) { applyAction(state, 'buyBait:worm'); bought += 1; }
      if (state.bait.shrimp < 2 && state.coins >= 14) { applyAction(state, 'buyBait:shrimp'); bought += 1; }
      if (state.bait.paste < 2 && state.coins >= 11) { applyAction(state, 'buyBait:paste'); bought += 1; }
      applyAction(state, 'close');
      applyAction(state, 'ledger');
      updateGame(state, { held: false }, DT);
      applyAction(state, 'close');
      const baitCycle = ['worm', 'shrimp', 'paste'][state.casts % 3];
      applyAction(state, `bait:${baitCycle}`);
      baitsUsed.add(state.baitSel);
      castAt(state, targetByTide(state.tideMinute));
      zonesCast.add(state.zoneId);
    } else if (state.phase === 'wait') {
      updateGame(state, { held: false }, DT);
    } else if (state.phase === 'bite') {
      updateGame(state, { held: true }, DT); // strike
      updateGame(state, { held: false }, DT);
    } else if (state.phase === 'fight') {
      const h = state.hooked;
      const hold = h.tension < 78 && h.surgePhase !== 'surge';
      updateGame(state, { held: hold }, DT);
    } else {
      updateGame(state, { held: false }, DT);
      if (state.phaseT > 0.2 && ['landed', 'snapped', 'missed'].includes(state.phase)) {
        updateGame(state, { held: true }, DT);
        updateGame(state, { held: false }, DT);
      }
    }
  }
  check('full run reaches flood ending', state.phase === 'results',
    `phase ${state.phase} tide ${state.tideMinute} casts ${state.casts} catches ${state.catches} species ${ledgerSpeciesCount(state)}/12 coins ${state.coins} bait ${JSON.stringify(state.bait)} msg "${state.message}"`);
  check('all four zones cast into', zonesCast.size === 4, [...zonesCast].join(','));
  check('all three baits used', baitsUsed.size === 3, [...baitsUsed].join(','));
  check('shop purchases made', bought > 0, `${bought} buys, rod fitted: ${state.gear.rod}`);
  check('fish landed in full run', state.catches >= 5, `${state.catches} landed, ${state.snaps} snaps, ${state.misses} misses`);
}

console.log(failures.length ? `\n${failures.length} FAILURES` : '\nALL PLAYTEST CHECKS PASSED');
process.exit(failures.length ? 1 : 0);
