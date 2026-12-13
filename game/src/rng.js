// Deterministic seeded RNG (mulberry32). The state lives on the game state so a
// ?seed=N run, a screenshot staging and the playtest bot all replay identically.

export function seedRng(state, seed) {
  state.rngState = (seed >>> 0) || 1;
}

export function nextRandom(state) {
  state.rngState = (state.rngState + 0x6d2b79f5) >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randomRange(state, low, high) {
  return low + nextRandom(state) * (high - low);
}

export function randomPickWeighted(state, entries) {
  // entries: [{ value, weight }] with weight > 0. Returns the picked value.
  let total = 0;
  for (const entry of entries) total += entry.weight;
  let roll = nextRandom(state) * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry.value;
  }
  return entries[entries.length - 1].value;
}
