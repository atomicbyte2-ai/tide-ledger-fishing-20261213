// The 12 species of the ledger: three per depth zone, each with its own tide
// window, weight range, rarity, fight strength and drawn silhouette. Windows
// are tide-minutes (0-24); the clock shows 06:00 + 2 minutes per tide-minute.

export const RARITY = {
  common: { label: 'COMMON', coinsPerKg: 9, baseWeight: 100 },
  uncommon: { label: 'UNCOMMON', coinsPerKg: 16, baseWeight: 55 },
  rare: { label: 'RARE', coinsPerKg: 30, baseWeight: 24 },
  legendary: { label: 'LEGENDARY', coinsPerKg: 55, baseWeight: 8 },
};

export const SPECIES = [
  // Shallows — always open, gentle fights, the ledger's first entries.
  { id: 'ember-minnow', name: 'Ember Minnow', zone: 'shallows', rarity: 'common',
    window: [0, 24], kg: [0.2, 0.9], strength: 0.55, bait: 'worm',
    body: '#f2a541', belly: '#ffe3ae', fin: '#c96a1e', pattern: 'stripe', len: 0.62, tall: 0.34 },
  { id: 'reed-darter', name: 'Reed Darter', zone: 'shallows', rarity: 'common',
    window: [0, 18], kg: [0.4, 1.4], strength: 0.7, bait: 'worm',
    body: '#7fae4c', belly: '#e6f0c0', fin: '#4c7a2e', pattern: 'spots', len: 0.95, tall: 0.3 },
  { id: 'copper-kitefish', name: 'Copper Kitefish', zone: 'shallows', rarity: 'uncommon',
    window: [3, 15], kg: [0.8, 2.2], strength: 0.9, bait: 'shrimp',
    body: '#c96f3b', belly: '#f7cf9f', fin: '#8a4520', pattern: 'kite', len: 0.8, tall: 0.62 },
  // Channel — the current runs here; ribbon and glass shapes.
  { id: 'silver-ribbon', name: 'Silver Ribbon Eel', zone: 'channel', rarity: 'common',
    window: [2, 22], kg: [0.6, 2.0], strength: 0.95, bait: 'paste',
    body: '#b9cdd6', belly: '#eef6f8', fin: '#7d99a8', pattern: 'ribbon', len: 1.25, tall: 0.22 },
  { id: 'glassfin', name: 'Glassfin Runner', zone: 'channel', rarity: 'uncommon',
    window: [4, 20], kg: [1.0, 3.0], strength: 1.1, bait: 'shrimp',
    body: '#5fb8b0', belly: '#d8f4ee', fin: '#2e7f78', pattern: 'glass', len: 1.0, tall: 0.4 },
  { id: 'channel-pikelet', name: 'Channel Pikelet', zone: 'channel', rarity: 'rare',
    window: [6, 16], kg: [1.8, 4.6], strength: 1.35, bait: 'paste',
    body: '#4e7d5a', belly: '#d9e8c8', fin: '#2f5238', pattern: 'jaw', len: 1.15, tall: 0.36 },
  // Deep — dark water, lanterns and heavy bodies.
  { id: 'inkbelly', name: 'Inkbelly Codling', zone: 'deep', rarity: 'uncommon',
    window: [4, 19], kg: [1.6, 4.2], strength: 1.25, bait: 'paste',
    body: '#3d4a6b', belly: '#aebad6', fin: '#232c44', pattern: 'spots', len: 1.0, tall: 0.5 },
  { id: 'violet-lanternfish', name: 'Violet Lanternfish', zone: 'deep', rarity: 'rare',
    window: [7, 17], kg: [2.2, 5.4], strength: 1.5, bait: 'shrimp',
    body: '#7a4fa3', belly: '#e3ccff', fin: '#4c2c73', pattern: 'lantern', len: 1.05, tall: 0.55 },
  { id: 'stonejaw', name: 'Stonejaw Grouper', zone: 'deep', rarity: 'rare',
    window: [9, 15], kg: [3.4, 8.0], strength: 1.8, bait: 'paste',
    body: '#6b6257', belly: '#d8cfc0', fin: '#453f36', pattern: 'jaw', len: 1.1, tall: 0.62 },
  // Wreck — the sunken hull, open only while the tide is right.
  { id: 'rustplate', name: 'Rustplate Angler', zone: 'wreck', rarity: 'uncommon',
    window: [5, 20], kg: [2.0, 5.0], strength: 1.55, bait: 'worm',
    body: '#8a5a44', belly: '#e0c2a8', fin: '#5c3a2a', pattern: 'plate', len: 1.0, tall: 0.58 },
  { id: 'brass-bellfish', name: 'Brass Bellfish', zone: 'wreck', rarity: 'rare',
    window: [8, 18], kg: [2.6, 6.4], strength: 1.7, bait: 'shrimp',
    body: '#c9a13b', belly: '#f7e3a1', fin: '#8f6d1d', pattern: 'bell', len: 0.95, tall: 0.66 },
  { id: 'crown-wreckfish', name: 'Crown Wreckfish', zone: 'wreck', rarity: 'legendary',
    window: [10, 14], kg: [5.0, 11.0], strength: 2.2, bait: 'shrimp',
    body: '#274b73', belly: '#cfe6ff', fin: '#d9a441', pattern: 'crown', len: 1.3, tall: 0.6 },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

export function speciesInZone(zoneId) {
  return SPECIES.filter((s) => s.zone === zoneId);
}

export function fishValueCoins(species, kg) {
  return Math.max(2, Math.round(kg * RARITY[species.rarity].coinsPerKg));
}
