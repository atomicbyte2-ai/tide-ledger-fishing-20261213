// The four depth zones along the pier: cast distance picks the zone, and each
// zone is only fishable while its tide window is open. Distances are metres
// from the rod tip; x bands are where the zone sits on the 1280-wide canvas.

export const ZONES = [
  { id: 'shallows', name: 'SHALLOWS', dist: [0, 12], window: [0, 24],
    x: [300, 520], depth: '1-3 M', note: 'REEDS + WARM WATER' },
  { id: 'channel', name: 'CHANNEL', dist: [12, 24], window: [2, 22],
    x: [520, 760], depth: '4-8 M', note: 'THE CURRENT RUNS' },
  { id: 'deep', name: 'DEEP', dist: [24, 36], window: [4, 19],
    x: [760, 1010], depth: '9-16 M', note: 'DARK + COLD' },
  { id: 'wreck', name: 'WRECK', dist: [36, 48], window: [5, 20],
    x: [1010, 1280], depth: '12-20 M', note: 'SUNKEN HULL' },
];

export function zoneById(id) {
  return ZONES.find((z) => z.id === id);
}

export function zoneForDistance(metres) {
  for (const zone of ZONES) {
    if (metres >= zone.dist[0] && metres < zone.dist[1]) return zone;
  }
  return ZONES[ZONES.length - 1];
}

export function zoneIsOpen(zone, tideMinute) {
  return tideMinute >= zone.window[0] && tideMinute <= zone.window[1];
}

// Casts left before a zone closes (or until it opens), for the banner text.
export function castsUntilZoneChange(zone, tideMinute) {
  if (tideMinute < zone.window[0]) return { opens: true, casts: zone.window[0] - tideMinute };
  if (tideMinute > zone.window[1]) return { opens: false, casts: 0 };
  return { opens: false, casts: zone.window[1] - tideMinute };
}

export function zoneCentreX(zone) {
  return (zone.x[0] + zone.x[1]) / 2;
}
