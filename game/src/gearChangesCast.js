// Six gear upgrades bought with coins. Each one changes the cast or the
// fight by a number the shop shows before buying: reach, tension cap, reel
// speed, bite window, surge load, deep odds.

export const GEAR = [
  { id: 'rod', name: 'LONG ROD', price: 90, effect: 'CAST 36 M -> 48 M', note: 'REACH THE WRECK' },
  { id: 'line', name: 'BRAIDED LINE', price: 70, effect: 'SNAP POINT 100% -> 125%', note: 'HOLD HARDER, LONGER' },
  { id: 'reel', name: 'FAST REEL', price: 65, effect: 'REEL 2.6 -> 3.6 M/S', note: 'LAND FISH FASTER' },
  { id: 'lantern', name: 'PIER LANTERN', price: 45, effect: 'STRIKE WINDOW 0.9 S -> 1.5 S', note: 'READ THE BITE LONGER' },
  { id: 'drag', name: 'BRASS DRAG', price: 80, effect: 'SURGE LOAD -35%', note: 'SURGE WITHOUT SNAPPING' },
  { id: 'sinker', name: 'DEEP SINKER', price: 55, effect: 'DEEP + WRECK ODDS x1.6', note: 'SINK TO THE BIG ONES' },
];

export function gearById(id) {
  return GEAR.find((g) => g.id === id);
}

// The numbers the simulation actually uses, derived from owned gear.
export function derivedStats(gear) {
  return {
    maxCastM: gear.rod ? 48 : 36,
    snapTension: gear.line ? 125 : 100,
    reelSpeed: gear.reel ? 3.6 : 2.6,
    strikeWindow: gear.lantern ? 1.5 : 0.9,
    surgeLoad: gear.drag ? 0.65 : 1.0,
  };
}
