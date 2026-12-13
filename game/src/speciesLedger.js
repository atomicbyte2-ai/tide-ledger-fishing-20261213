// The 12-species ledger: every landed fish is counted here with its best
// weight, and the day's worth is coins in hand plus 40 coins per species
// entered in the book. The ledger strip on the cover reads from this.
import { SPECIES, fishValueCoins } from './speciesCatalog.js';

export const LEDGER_SPECIES_BONUS = 40;

export function emptyLedger() {
  const ledger = {};
  for (const species of SPECIES) ledger[species.id] = { count: 0, bestKg: 0, totalKg: 0 };
  return ledger;
}

export function ledgerSpeciesCount(state) {
  return SPECIES.filter((s) => state.ledger[s.id].count > 0).length;
}

// Record a landed fish: ledger entry, coins from selling it, run totals.
// Returns { coins, isNewSpecies, isBest } for the landed burst text.
export function recordCatch(state, species, kg) {
  const entry = state.ledger[species.id];
  const isNewSpecies = entry.count === 0;
  const isBest = kg > entry.bestKg;
  entry.count += 1;
  entry.totalKg += kg;
  if (isBest) entry.bestKg = kg;
  const coins = fishValueCoins(species, kg);
  state.coins += coins;
  state.catches += 1;
  state.totalKg += kg;
  if (!state.bestFish || kg > state.bestFish.kg) {
    state.bestFish = { name: species.name, kg };
  }
  return { coins, isNewSpecies, isBest };
}

export function dayWorthCoins(state) {
  return state.coins + ledgerSpeciesCount(state) * LEDGER_SPECIES_BONUS;
}
