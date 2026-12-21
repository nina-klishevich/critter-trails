// Keeps the game in the browser. A save that cannot be read never breaks the
// game: what can be repaired is repaired, anything else counts as "no save".

import { getArea } from '../data/areas.js';
import { SPECIES, getSpecies } from '../data/species.js';
import { JOIN_STAGE, LAST_STAGE, createCreature, decay, hasWon, pointsNeeded } from './progress.js';

const KEY = 'critter-trails-save';
const VERSION = 1;

const number = (value, low, high, fallback) => (
  Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback
);

function repairCreature(raw) {
  if (!raw || !getSpecies(raw.speciesId)) return null;
  const stage = Math.round(number(raw.stage, 1, LAST_STAGE, 1));
  return {
    speciesId: raw.speciesId,
    stage,
    points: number(raw.points, 0, Math.max(0, pointsNeeded(stage) - 1), 0),
    food: number(raw.food, 0, 100, 100),
    mood: number(raw.mood, 0, 100, 100),
    health: number(raw.health, 1, 100, 100),
  };
}

function repairState(raw) {
  if (!raw || !Array.isArray(raw.roster)) return null;
  const roster = [];
  for (const one of raw.roster.map(repairCreature)) {
    if (one && !roster.some((other) => other.speciesId === one.speciesId)) roster.push(one);
  }
  if (roster.length === 0) return null;
  let newcomerId = roster.some((one) => one.speciesId === raw.newcomerId) ? raw.newcomerId : null;
  // With everyone past the stage that brings a friend and some lines missing, nobody new could
  // ever join. So it is with a save from before a line was added to the game.
  if (roster.length < SPECIES.length && roster.every((one) => one.stage >= JOIN_STAGE)) {
    newcomerId = SPECIES.find(({ id }) => !roster.some((one) => one.speciesId === id)).id;
    roster.push(createCreature(newcomerId));
  }
  const state = {
    activeId: roster.some((one) => one.speciesId === raw.activeId) ? raw.activeId : roster[0].speciesId,
    areaId: getArea(raw.areaId) ? raw.areaId : 'meadow',
    won: false,
    roster,
  };
  if (newcomerId) state.newcomerId = newcomerId;
  state.won = hasWon(state);
  // Older saves do not say whether the winning screen was seen: better once too often than never.
  if (state.won && raw.celebrated === true) state.celebrated = true;
  if (Number.isFinite(raw.startedAt)) state.startedAt = raw.startedAt;
  return state;
}

/** The saved state with the time away already applied, or null. `now` is in milliseconds. */
export function load(storage, now) {
  try {
    const record = JSON.parse(storage.getItem(KEY));
    if (record?.version !== VERSION) return null;
    const state = repairState(record.state);
    if (!state) return null;
    const seconds = Number.isFinite(record.savedAt) ? (now - record.savedAt) / 1000 : 0;
    return decay(state, seconds, { away: true }).state;
  } catch {
    return null; // unreadable or blocked storage: the title screen offers a new game
  }
}

/** Returns whether the save worked; private browsing or a full disk may refuse it. */
export function save(storage, state, now) {
  try {
    storage.setItem(KEY, JSON.stringify({ version: VERSION, savedAt: now, state }));
    return true;
  } catch {
    return false;
  }
}

export function clear(storage) {
  try {
    storage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
