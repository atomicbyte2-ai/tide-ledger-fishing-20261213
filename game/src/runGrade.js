// End-of-run grade: S/A/B/C from ledger species, total weight and day worth,
// plus the stats table the results screen shows.
import { ledgerSpeciesCount, dayWorthCoins } from './speciesLedger.js';

export function gradeRun(state) {
  const species = ledgerSpeciesCount(state);
  const worth = dayWorthCoins(state);
  const score = species * 100 + state.totalKg * 6 + worth;
  let grade = 'C';
  if (score >= 1500) grade = 'S';
  else if (score >= 1050) grade = 'A';
  else if (score >= 650) grade = 'B';
  return { grade, score: Math.round(score), species, worth };
}

export function statsTable(state) {
  const { grade, score, species, worth } = gradeRun(state);
  return [
    ['SPECIES IN LEDGER', `${species} / 12`],
    ['FISH LANDED', String(state.catches)],
    ['TOTAL WEIGHT', `${state.totalKg.toFixed(1)} KG`],
    ['BEST FISH', state.bestFish ? `${state.bestFish.name} ${state.bestFish.kg.toFixed(1)} KG` : '-'],
    ['LINES SNAPPED', String(state.snaps)],
    ['BITES MISSED', String(state.misses)],
    ['CASTS MADE', String(state.casts)],
    ['COINS IN HAND', String(state.coins)],
    ['DAY WORTH', `${worth} COINS`],
    ['GRADE SCORE', String(score)],
    ['GRADE', grade],
  ];
}
