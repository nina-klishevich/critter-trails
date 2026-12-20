// Live fighting, shared by the areas and the two-player arena. No drawing, no
// input devices, no randomness. Fighters are plain objects changed in place.
//
// Each step: call `stepFighter` for every fighter, then `resolveAttacks` once
// with everyone who may be hit.

import { attacksOf, getSpecies } from '../data/species.js';

export const FIGHTER_RADIUS = 26;
/** Times in seconds, distances in world units; `power` multiplies the attack value. */
export const ATTACKS = {
  quick: { windup: 0.1, cooldown: 0.55, range: 105, power: 1 },
  special: { windup: 0.3, cooldown: 3.5, range: 380, power: 2.2, shotSpeed: 520, shotRadius: 22 },
};
/**
 * A special marked `giant` in the species data: the creature swells while it winds up, forms a
 * big ball in the second half, and the ball splashes. It may walk all the while. The wider ball
 * makes up for the longer wait; strength and cooldown are those of any special.
 */
const GIANT = { ...ATTACKS.special, windup: 0.7, shotRadius: 36 };
/**
 * Attacks that fall from above. The place is fixed, and shown, `fall` seconds before they land;
 * then they hit one enemy whose feet are within `radius` of it. `lead` is how much of the enemy's
 * walk in that time is reckoned with, so that walking straight on is no sure escape. With nobody
 * in range they land `ahead` in front.
 */
const FALLING = {
  rocks: { ...ATTACKS.quick, windup: 0, fall: 0.25, radius: 48, lead: 0.6, ahead: 55 },
  downpour: { ...ATTACKS.special, fall: 0.55, radius: 74, lead: 0.6, ahead: 190 },
  storm: { ...ATTACKS.special, fall: 0.55, radius: 74, lead: 0.6, ahead: 190 },
  embers: { ...ATTACKS.quick, windup: 0, fall: 0.25, radius: 48, lead: 0.6, ahead: 55 },
  dive: { ...ATTACKS.special, fall: 0.55, radius: 74, lead: 0.6, ahead: 190 },
  sun: { ...ATTACKS.special, fall: 0.55, radius: 74, lead: 0.6, ahead: 190 },
};
const CLAW_REACH = 60; // how far in front claws swipe, and water spurts, when nobody is there
const JET_REACH = 95; // fireballs too
/** Seconds each mark stays on screen. */
const MARK_TIME = {
  jet: 0.32, claws: 0.34, rocks: 0.5, roar: 0.6, downpour: 0.6, storm: 0.75,
  fireballs: 0.4, wings: 0.36, embers: 0.5, dive: 0.6, sun: 0.75,
};
const GROW_TIME = 0.3;
const BALL_TIME = 0.35;
const SPLASH_TIME = 0.6;
const ATTACK_POSE = 0.28;
const HURT_POSE = 0.25;

const isGiant = (fighter) => Boolean(attacksOf(fighter).special.giant);
function attackOf(fighter, kind) {
  const { giant, style } = attacksOf(fighter)[kind];
  return (giant && GIANT) || FALLING[style] || ATTACKS[kind];
}
const isSwelling = (fighter) => fighter.pending?.kind === 'special' && isGiant(fighter);

/** 0..1: how far the ball of a giant special has formed. */
export const ballShare = (fighter) => (isSwelling(fighter)
  ? Math.max(0, 1 - fighter.pending.time / BALL_TIME) : 0);

/**
 * `factor` scales attack and speed (care, or a weaker rival).
 * Fighters with the same `team` never hurt each other.
 */
export function createFighter({ speciesId, stage, x, y, factor = 1, team }) {
  const stats = getSpecies(speciesId).stages[stage - 1];
  return {
    speciesId, stage, x, y, team,
    maxHp: stats.maxHp,
    hp: stats.maxHp,
    attack: stats.attack * factor,
    speed: stats.speed * factor,
    aim: { x: 1, y: 0 }, // unit vector, where it last moved or struck
    facing: 1, // 1 right, -1 left
    moving: false,
    cooldowns: { quick: 0, special: 0 },
    pending: null, // { kind, time } while winding up
    shots: [], // specials in flight: { x, y, vx, vy, travelled }
    growth: 0, // 0..1, for drawing only: how far a giant special has swollen it
    splashes: [], // where its balls burst: { x, y, age (0..1) }
    falls: [], // on their way down: { kind, style, x, y (where they land), radius, time (left), total }
    marks: [], // for drawing only, what its attacks leave: { style, x, y, atX, atY, age (0..1) }
    velocity: { x: 0, y: 0 }, // how it moved in the last step, units a second
    attackTime: 0, // above zero while the attack pose shows
    hurtTime: 0,
    fainted: false,
    faintTime: 0, // seconds since fainting
  };
}

/** Moves a point out of obstacles and back inside the bounds. Changes it in place. */
export function confine(point, radius, { width, height, obstacles = [] }) {
  for (const obstacle of obstacles) {
    const dx = point.x - obstacle.x;
    const dy = point.y - obstacle.y;
    const distance = Math.hypot(dx, dy);
    const least = obstacle.r + radius;
    if (distance >= least) continue;
    const scale = distance > 0 ? least / distance : 0;
    point.x = distance > 0 ? obstacle.x + dx * scale : obstacle.x + least;
    point.y = distance > 0 ? obstacle.y + dy * scale : obstacle.y;
  }
  point.x = Math.min(width - radius, Math.max(radius, point.x));
  point.y = Math.min(height - radius, Math.max(radius, point.y));
}

function turn(fighter, dx, dy) {
  const length = Math.hypot(dx, dy);
  if (length === 0) return;
  fighter.aim = { x: dx / length, y: dy / length };
  if (Math.abs(dx) > length * 0.1) fighter.facing = dx > 0 ? 1 : -1;
}

/** Moves one fighter and starts an attack if asked and ready. `bounds`: { width, height, obstacles }. */
export function stepFighter(fighter, { moveX, moveY, quick, special }, dt, bounds) {
  fighter.attackTime = Math.max(0, fighter.attackTime - dt);
  fighter.hurtTime = Math.max(0, fighter.hurtTime - dt);
  const change = dt / GROW_TIME;
  fighter.growth = isSwelling(fighter) && !fighter.fainted ? Math.min(1, fighter.growth + change) : Math.max(0, fighter.growth - change);
  fighter.splashes = fighter.splashes.map((one) => ({ ...one, age: one.age + dt / SPLASH_TIME })).filter((one) => one.age < 1);
  fighter.marks = fighter.marks.map((one) => ({ ...one, age: one.age + dt / MARK_TIME[one.style] })).filter((one) => one.age < 1);
  if (fighter.fainted) {
    fighter.faintTime += dt;
    fighter.moving = false;
    fighter.velocity = { x: 0, y: 0 };
    return;
  }
  for (const kind of ['quick', 'special']) fighter.cooldowns[kind] = Math.max(0, fighter.cooldowns[kind] - dt);

  const { x, y } = fighter;
  const push = Math.hypot(moveX, moveY);
  fighter.moving = push > 0.05;
  if (fighter.moving) {
    const scale = (fighter.speed * dt) / Math.max(1, push);
    fighter.x += moveX * scale;
    fighter.y += moveY * scale;
    turn(fighter, moveX, moveY);
  }
  confine(fighter, FIGHTER_RADIUS, bounds);
  fighter.velocity = { x: (fighter.x - x) / dt, y: (fighter.y - y) / dt };

  if (fighter.pending) return;
  const kind = (special && fighter.cooldowns.special === 0 && 'special') || (quick && fighter.cooldowns.quick === 0 && 'quick');
  if (!kind) return;
  const { cooldown, windup } = attackOf(fighter, kind);
  fighter.cooldowns[kind] = cooldown;
  fighter.pending = { kind, time: windup };
  fighter.attackTime = windup + ATTACK_POSE;
  if (attacksOf(fighter)[kind].style === 'downpour') leaveMark(fighter, 'roar', fighter);
}

/** `at` is where it struck; `centre` the middle of what fell, if it fell. */
function leaveMark(fighter, style, at, centre = at) {
  fighter.marks.push({ style, x: at.x, y: at.y, atX: centre.x, atY: centre.y, age: 0 });
}

/** Takes back everything still on its way to a target. */
export function dropAttacks(fighter) {
  fighter.shots = [];
  fighter.falls = [];
}

/** 0 when the attack is ready, 1 when it has just been used. */
export const cooldownLeft = (fighter, kind) => fighter.cooldowns[kind] / attackOf(fighter, kind).cooldown;

function nearestEnemy(fighter, fighters, range) {
  let best = null;
  let bestDistance = range;
  for (const other of fighters) {
    if (other.team === fighter.team || other.fainted) continue;
    const distance = Math.hypot(other.x - fighter.x, other.y - fighter.y);
    if (distance <= bestDistance) {
      best = other;
      bestDistance = distance;
    }
  }
  return best;
}

function strike(attacker, target, power, events) {
  const damage = attacker.attack * power;
  target.hp = Math.max(0, target.hp - damage);
  target.hurtTime = HURT_POSE;
  events.push({ type: 'hit', attacker, target, damage });
  if (target.hp > 0) return;
  target.fainted = true;
  target.pending = null;
  dropAttacks(target); // so that two fighters can never knock each other out
  events.push({ type: 'faint', attacker, target, damage });
}

function launch(fighter, kind, fighters, events) {
  const { style } = attacksOf(fighter)[kind];
  const { range, power, shotSpeed, fall, radius, lead, ahead } = attackOf(fighter, kind);
  const target = nearestEnemy(fighter, fighters, range);
  if (target) turn(fighter, target.x - fighter.x, target.y - fighter.y);
  const inFront = (distance) => ({ x: fighter.x + fighter.aim.x * distance, y: fighter.y + fighter.aim.y * distance });
  if (fall) {
    const place = target
      ? { x: target.x + target.velocity.x * fall * lead, y: target.y + target.velocity.y * fall * lead }
      : inFront(ahead);
    fighter.falls.push({ kind, style, ...place, radius, time: fall, total: fall });
    return;
  }
  if (kind === 'quick') {
    if (style) leaveMark(fighter, style, target ?? inFront(['jet', 'fireballs'].includes(style) ? JET_REACH : CLAW_REACH));
    if (target) strike(fighter, target, power, events);
    return;
  }
  fighter.shots.push({
    x: fighter.x, y: fighter.y, vx: fighter.aim.x * shotSpeed, vy: fighter.aim.y * shotSpeed, travelled: 0,
  });
}

function moveShots(fighter, fighters, dt, events) {
  const { range, power, shotSpeed, shotRadius } = attackOf(fighter, 'special');
  fighter.shots = fighter.shots.filter((shot) => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.travelled += shotSpeed * dt;
    const target = nearestEnemy({ x: shot.x, y: shot.y, team: fighter.team }, fighters, FIGHTER_RADIUS + shotRadius);
    const spent = shot.travelled >= range * 1.15;
    if ((target || spent) && isGiant(fighter)) fighter.splashes.push({ x: (target ?? shot).x, y: (target ?? shot).y, age: 0 });
    if (target) strike(fighter, target, power, events);
    return !target && !spent;
  });
}

function landFalls(fighter, fighters, dt, events) {
  for (const one of fighter.falls) one.time -= dt;
  const landed = fighter.falls.filter((one) => one.time <= 0);
  fighter.falls = fighter.falls.filter((one) => one.time > 0);
  for (const { kind, style, x, y, radius } of landed) {
    const target = nearestEnemy({ x, y, team: fighter.team }, fighters, radius);
    leaveMark(fighter, style, target ?? { x, y }, { x, y });
    if (target) strike(fighter, target, attackOf(fighter, kind).power, events);
  }
}

/** Lands wound-up attacks and moves what is in the air. Returns 'hit' and 'faint' events in order. */
export function resolveAttacks(fighters, dt) {
  const events = [];
  for (const fighter of fighters) {
    if (fighter.fainted) continue;
    moveShots(fighter, fighters, dt, events);
    landFalls(fighter, fighters, dt, events);
    if (!fighter.pending) continue;
    fighter.pending.time -= dt;
    if (fighter.pending.time > 0) {
      // A giant keeps its eyes on whoever the ball is meant for.
      const target = isSwelling(fighter) && nearestEnemy(fighter, fighters, GIANT.range);
      if (target && Math.abs(target.x - fighter.x) > 10) fighter.facing = target.x > fighter.x ? 1 : -1;
      continue;
    }
    const { kind } = fighter.pending;
    fighter.pending = null;
    launch(fighter, kind, fighters, events);
  }
  return events;
}
