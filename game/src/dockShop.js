// The dock shop between casts: bait packs and the six gear upgrades, each
// with its price and effect shown before buying. Buying is a state action so
// the keyboard, the mouse and the playtest bot all shop the same way.
import { BAITS, baitById } from './baitOdds.js';
import { GEAR, gearById } from './gearChangesCast.js';

export function buyBait(state, baitId) {
  const bait = baitById(baitId);
  if (!bait || state.coins < bait.price) return false;
  state.coins -= bait.price;
  state.bait[baitId] += bait.pack;
  state.message = `BOUGHT ${bait.pack} x ${bait.name} FOR ${bait.price} COINS`;
  return true;
}

export function buyGear(state, gearId) {
  const gear = gearById(gearId);
  if (!gear || state.gear[gearId] || state.coins < gear.price) return false;
  state.coins -= gear.price;
  state.gear[gearId] = true;
  state.message = `${gear.name} FITTED - ${gear.effect}`;
  return true;
}

export function shopRows(state) {
  const baitRows = BAITS.map((bait, i) => ({
    key: ['Q', 'W', 'E'][i],
    action: `buyBait:${bait.id}`,
    name: `${bait.pack} x ${bait.name}`,
    detail: bait.note,
    price: bait.price,
    owned: `STOCK ${state.bait[bait.id]}`,
    affordable: state.coins >= bait.price,
  }));
  const gearRows = GEAR.map((gear, i) => ({
    key: String(i + 1),
    action: `buyGear:${gear.id}`,
    name: gear.name,
    detail: gear.effect,
    price: gear.price,
    owned: state.gear[gear.id] ? 'FITTED' : gear.note,
    affordable: !state.gear[gear.id] && state.coins >= gear.price,
  }));
  return [...baitRows, ...gearRows];
}
