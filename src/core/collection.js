// The creature book, the rare colours, the bosses' badges and the treasure chests.
// Pure, like ./progress.js: each rule takes a state and returns a new one.
//
// State fields, all optional so that older saves need nothing:
//   seen:   ['fernip:2', …]  stages met in a fight (stages you own count without being listed)
//   rare:   ['fernip:2', …]  stages beaten in their rare colour
//   badges: ['meadow', …]    areas whose boss has been beaten
//   chests: { 'meadow:0': '2026-12-21', … }  the day each chest was last opened

import { AREAS } from '../data/areas.js';
import { SPECIES } from '../data/species.js';
import { LAST_STAGE, applyBonus, applyTreat } from './progress.js';

const key = (speciesId, stage) => `${speciesId}:${stage}`;
const add = (list = [], item) => (list.includes(item) ? list : [...list, item]);

/** Seen means owned at this stage or higher, or met in a fight. */
export function isSeen(state, speciesId, stage) {
  const owned = state.roster.find((one) => one.speciesId === speciesId);
  return (owned && owned.stage >= stage) || (state.seen ?? []).includes(key(speciesId, stage));
}

export const isRareCaught = (state, speciesId, stage) => (state.rare ?? []).includes(key(speciesId, stage));

export const markSeen = (state, speciesId, stage) => (
  isSeen(state, speciesId, stage) ? state : { ...state, seen: add(state.seen, key(speciesId, stage)) }
);

/** A rare-coloured creature was beaten: seen, and a gold star in the book. */
export const markRare = (state, speciesId, stage) => {
  const seen = markSeen(state, speciesId, stage);
  return isRareCaught(seen, speciesId, stage) ? seen : { ...seen, rare: add(seen.rare, key(speciesId, stage)) };
};

/** Totals for the top of the book. */
export function bookCount(state) {
  const all = SPECIES.length * LAST_STAGE;
  let seen = 0;
  for (const { id } of SPECIES) for (let stage = 1; stage <= LAST_STAGE; stage += 1) if (isSeen(state, id, stage)) seen += 1;
  return { seen, rare: (state.rare ?? []).length, all };
}

export const hasBadge = (state, areaId) => (state.badges ?? []).includes(areaId);

/** The boss of `areaId` was beaten. The first time brings its badge, and all six a celebration. */
export function earnBadge(state, areaId) {
  if (hasBadge(state, areaId)) return { state, events: [] };
  const badges = add(state.badges, areaId);
  const events = [{ type: 'badge', areaId }];
  if (AREAS.every((area) => badges.includes(area.id))) events.push({ type: 'allBadges' });
  return { state: { ...state, badges }, events };
}

/** The iPad's own date, as 'YYYY-MM-DD': chests fill up again each new day. */
export const dayOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const chestOpened = (state, areaId, index, day) => (state.chests ?? {})[`${areaId}:${index}`] === day;

/** Indexes of the chests already opened today in this area. */
export const openedChests = (state, areaId, day) => (AREAS.find((area) => area.id === areaId)?.chests ?? [])
  .map((_, index) => index).filter((index) => chestOpened(state, areaId, index, day));

const CHEST_POINTS = 10; // times the area's strength
const CHARM_SECONDS = 300;

/**
 * Opens a chest. Returns { state, events, reward }: reward is { kind: 'points', points } ·
 * { kind: 'treat' } · { kind: 'charm', seconds }. Events are evolutions the points brought.
 */
export function openChest(state, areaId, index, day, rng) {
  if (chestOpened(state, areaId, index, day)) return { state, events: [], reward: null };
  const area = AREAS.find((one) => one.id === areaId);
  const marked = { ...state, chests: { ...(state.chests ?? {}), [`${areaId}:${index}`]: day } };
  const roll = rng();
  if (roll < 0.5) {
    const points = CHEST_POINTS * area.strength;
    return { ...applyBonus(marked, points, rng), reward: { kind: 'points', points } };
  }
  if (roll < 0.8) return { ...applyTreat(marked), reward: { kind: 'treat' } };
  return { state: marked, events: [], reward: { kind: 'charm', seconds: CHARM_SECONDS } };
}
