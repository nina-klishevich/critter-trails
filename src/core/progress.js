// Every rule about raising creatures. Pure: each rule takes a state and returns
// `{ state, events }` with a new state, leaving the given one untouched.
//
// State:   { activeId, areaId, won, celebrated?, newcomerId?, roster: [Creature],
//            seen?, rare?, badges?, chests? }  (the last four belong to ./collection.js)
//          `won`: every line is fully evolved; `celebrated`: the winning screen has been shown
//          `newcomerId`: a creature that joined while loading and has not been announced yet
// Creature: { speciesId, stage: 1..5, points, food, mood, health }  (last three 0..100)
// Events:  { type: 'evolved' | 'joined' | 'won', speciesId, stage }

import { SPECIES } from '../data/species.js';

export const LAST_STAGE = 5;
/** Reaching this stage brings a new creature; the stages after it are for later. */
export const JOIN_STAGE = 3;
const POINTS_NEEDED = { 1: 100, 2: 200, 3: 200, 4: 200 };
const WIN_POINTS = { 1: 20, 2: 30, 3: 45, 4: 60, 5: 75, 6: 90 };
const LOSS_SHARE = 0.15;
const CARE = {
  feed: { need: 'food', amount: 30 },
  pet: { need: 'mood', amount: 15 },
  play: { need: 'mood', amount: 25 },
};
const RESTORED_PER_POINT = 10;
const FALL_IN_PLAY = { food: 4 / 60, mood: 3 / 60 }; // per second
const FALL_AWAY = { food: 80 / 86400, mood: 80 / 86400 }; // full to the floor in a day
const AWAY_FLOOR = 20;
const WORST_FACTOR = 0.6;
const CONTENT_FROM = 50; // needs above this do not weaken the creature

const limit = (value, low, high) => Math.min(high, Math.max(low, value));

/** Points that fill the bar at this stage, or 0 when fully evolved. */
export const pointsNeeded = (stage) => POINTS_NEEDED[stage] ?? 0;

export const createCreature = (speciesId) => ({
  speciesId, stage: 1, points: 0, food: 100, mood: 100, health: 100,
});

export const activeCreature = (state) => state.roster.find((one) => one.speciesId === state.activeId);

export const hasWon = (state) => state.roster.length === SPECIES.length
  && state.roster.every((one) => one.stage === LAST_STAGE);

/** Every line is fully evolved and the winning screen is still owed, even if the game was closed meanwhile. */
export const celebrationDue = (state) => hasWon(state) && !state.celebrated;

export const markCelebrated = (state) => ({ state: { ...state, celebrated: true }, events: [] });

/** The id of a creature that joined while the save was loaded and still needs its joining card, or null. */
export const newcomerDue = (state) => state.newcomerId ?? null;

export function markWelcomed({ newcomerId, ...state }) {
  return { state, events: [] };
}

const updateActive = (state, changes) => ({
  ...state,
  roster: state.roster.map((one) => (one.speciesId === state.activeId ? { ...one, ...changes } : one)),
});

const pick = (list, rng) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** Starts over with one random creature. `now` is when the game began, in milliseconds. */
export function newGame(rng, now) {
  const { id } = pick(SPECIES, rng);
  return {
    state: { activeId: id, areaId: 'meadow', won: false, startedAt: now, roster: [createCreature(id)] },
    events: [{ type: 'joined', speciesId: id, stage: 1 }],
  };
}

export function switchTo(state, speciesId) {
  const owned = state.roster.some((one) => one.speciesId === speciesId);
  return { state: owned ? { ...state, activeId: speciesId } : state, events: [] };
}

/** Notes which area the player is in, so that "Continue" returns there. */
export const setArea = (state, areaId) => ({ state: { ...state, areaId }, events: [] });

/** Notes the active creature's health, 0..100. */
export const setHealth = (state, health) => ({
  state: updateActive(state, { health: limit(health, 0, 100) }), events: [],
});

function addPoints(state, gained, rng) {
  let { stage, points, speciesId } = activeCreature(state);
  if (stage === LAST_STAGE || gained <= 0) return { state, events: [] };
  const from = stage;
  const events = [];
  points += gained;
  while (stage < LAST_STAGE && points >= pointsNeeded(stage)) {
    points -= pointsNeeded(stage);
    stage += 1;
    events.push({ type: 'evolved', speciesId, stage });
  }
  if (stage === LAST_STAGE) points = 0;
  let next = updateActive(state, { stage, points });
  const unowned = SPECIES.filter(({ id }) => !next.roster.some((one) => one.speciesId === id));
  if (from < JOIN_STAGE && stage >= JOIN_STAGE && unowned.length > 0) {
    const { id } = pick(unowned, rng);
    next = { ...next, roster: [...next.roster, createCreature(id)] };
    events.push({ type: 'joined', speciesId: id, stage: 1 });
  } else if (hasWon(next) && !next.won) {
    next = { ...next, won: true };
    events.push({ type: 'won', speciesId, stage });
  }
  return { state: next, events };
}

/** A fight won against a trainer of `strength` 1..6; `times` multiplies the points (a boss beaten for the first time). */
export const applyWin = (state, strength, rng, times = 1) => addPoints(state, WIN_POINTS[limit(Math.round(strength), 1, 6)] * times, rng);

/** Points from somewhere else than a fight, such as a treasure chest. */
export const applyBonus = (state, points, rng) => addPoints(state, points, rng);

/** A treat from a chest: the active creature is full and happy. */
export const applyTreat = (state) => ({ state: updateActive(state, { food: 100, mood: 100 }), events: [] });

/** `action` is 'feed', 'pet' or 'play'. Only what was really missing is restored and scored. */
export function applyCare(state, action, rng) {
  const { need, amount } = CARE[action];
  const before = activeCreature(state)[need];
  const after = Math.min(100, before + amount);
  return addPoints(updateActive(state, { [need]: after }), (after - before) / RESTORED_PER_POINT, rng);
}

/** The active creature was knocked out: it wakes healed, with part of its bar gone. */
export function applyLoss(state) {
  const { points } = activeCreature(state);
  return { state: updateActive(state, { points: points * (1 - LOSS_SHARE), health: 100 }), events: [] };
}

/**
 * Food and mood of the active creature fall with time. Resting creatures keep theirs.
 * `away` means the game was closed: slower, and never below 20 by itself.
 */
export function decay(state, seconds, { away = false } = {}) {
  const rates = away ? FALL_AWAY : FALL_IN_PLAY;
  const floor = away ? AWAY_FLOOR : 0;
  const one = activeCreature(state);
  const fall = (need) => Math.max(Math.min(one[need], floor), one[need] - rates[need] * Math.max(0, seconds));
  return { state: updateActive(state, { food: fall('food'), mood: fall('mood') }), events: [] };
}

/** Multiplier for attack and speed: 1 when content, 0.6 when a need is empty. */
export function careFactor({ food, mood }) {
  const lowest = limit(Math.min(food, mood), 0, CONTENT_FROM);
  return WORST_FACTOR + (1 - WORST_FACTOR) * (lowest / CONTENT_FROM);
}
