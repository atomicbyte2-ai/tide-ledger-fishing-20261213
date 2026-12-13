// Three baits with limited stock. Each shifts the species odds in a zone:
// a species' favoured bait multiplies its weight, Glow Shrimp lifts rare
// fish, Crab Paste lifts heavy fish. The odds shown to the player are the
// exact weights the picker rolls against.
import { RARITY, speciesInZone } from './speciesCatalog.js';
import { speciesWindowOpen } from './tideClockSpots.js';
import { randomPickWeighted } from './rng.js';

export const BAITS = [
  { id: 'worm', name: 'WORM', price: 6, pack: 3, note: 'STEADY - COMMON FISH LOVE IT' },
  { id: 'shrimp', name: 'GLOW SHRIMP', price: 14, pack: 2, note: 'RARE FISH x2.2 ODDS' },
  { id: 'paste', name: 'CRAB PASTE', price: 11, pack: 2, note: 'HEAVY FISH x1.9 ODDS' },
];

export function baitById(id) {
  return BAITS.find((b) => b.id === id);
}

export function speciesWeight(species, baitId, tideMinute, deepSinker) {
  if (!speciesWindowOpen(species, tideMinute)) return 0;
  let weight = RARITY[species.rarity].baseWeight;
  if (species.bait === baitId) weight *= 2.4;
  if (baitId === 'shrimp' && (species.rarity === 'rare' || species.rarity === 'legendary')) weight *= 2.2;
  if (baitId === 'paste' && species.kg[1] >= 4) weight *= 1.9;
  if (baitId === 'worm' && species.rarity === 'common') weight *= 1.5;
  if (deepSinker && (species.zone === 'deep' || species.zone === 'wreck')) weight *= 1.6;
  return weight;
}

// [{ species, percent }] for every species that can bite in this zone now.
export function zoneOdds(zoneId, baitId, tideMinute, deepSinker) {
  const rows = speciesInZone(zoneId)
    .map((species) => ({ species, weight: speciesWeight(species, baitId, tideMinute, deepSinker) }))
    .filter((row) => row.weight > 0);
  const total = rows.reduce((sum, row) => sum + row.weight, 0);
  return rows.map((row) => ({
    species: row.species,
    percent: total > 0 ? Math.round((row.weight / total) * 100) : 0,
  }));
}

export function rarePercent(zoneId, baitId, tideMinute, deepSinker) {
  return zoneOdds(zoneId, baitId, tideMinute, deepSinker)
    .filter((row) => row.species.rarity === 'rare' || row.species.rarity === 'legendary')
    .reduce((sum, row) => sum + row.percent, 0);
}

// Roll which species takes the bait, or null when nothing in the zone is awake.
export function rollBitingSpecies(state, zoneId) {
  const entries = speciesInZone(zoneId)
    .map((species) => ({
      value: species,
      weight: speciesWeight(species, state.baitSel, state.tideMinute, state.gear.sinker),
    }))
    .filter((entry) => entry.weight > 0);
  if (entries.length === 0) return null;
  return randomPickWeighted(state, entries);
}
