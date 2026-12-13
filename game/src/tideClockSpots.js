// The tide clock: spots and times that matter. A run lasts 24 tide-minutes;
// every cast advances the tide by one, the clock face runs 06:00 to 06:48,
// and the flood meter fills until the pier drowns and the run ends.

export const TIDE_MINUTES_PER_RUN = 24;
export const CLOCK_START_MINUTES = 6 * 60;

export function clockText(tideMinute) {
  const total = CLOCK_START_MINUTES + tideMinute * 2;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function windowText(window) {
  return `${clockText(window[0])}-${clockText(window[1])}`;
}

export function floodPercent(state) {
  return Math.min(100, Math.round((state.tideMinute / TIDE_MINUTES_PER_RUN) * 100));
}

export function castsLeft(state) {
  return Math.max(0, TIDE_MINUTES_PER_RUN - state.tideMinute);
}

// Advance the tide by one cast. Returns true when the flood ends the run.
export function advanceTideOneCast(state) {
  state.tideMinute += 1;
  state.casts += 1;
  return state.tideMinute >= TIDE_MINUTES_PER_RUN;
}

export function speciesWindowOpen(species, tideMinute) {
  return tideMinute >= species.window[0] && tideMinute <= species.window[1];
}

// "WRECK CLOSES IN 3 CASTS" / "DEEP OPENS IN 2 CASTS" / "WRECK CLOSED".
export function zoneWindowCallout(zone, tideMinute) {
  if (tideMinute < zone.window[0]) {
    const n = zone.window[0] - tideMinute;
    return `${zone.name} OPENS IN ${n} CAST${n === 1 ? '' : 'S'}`;
  }
  if (tideMinute > zone.window[1]) return `${zone.name} CLOSED`;
  const n = zone.window[1] - tideMinute;
  if (n === 0) return `${zone.name} LAST CAST`;
  return `${zone.name} CLOSES IN ${n} CAST${n === 1 ? '' : 'S'}`;
}
