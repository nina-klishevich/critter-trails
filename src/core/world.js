// One area at play: the player's creature, roaming trainers and what they
// decide, escape, healing, the camp and the exits. The world is changed in
// place by `stepWorld`, which returns what happened during the step.
//
// Events: noticed {trainerId} · fightStarted {trainerId, by:'player'|'trainer'} ·
// escaped {trainerId} · rivalFainted {trainerId, strength, speciesId, stage} ·
// playerFainted {trainerId} · enteredCamp · leftCamp · exit {to, arriveAt} · chestFound {index}
// rivalFainted also says whether the creature was rare and whether its trainer was the area's boss.

import { getArea } from '../data/areas.js';
import { SPECIES } from '../data/species.js';
import { careFactor } from './progress.js';
import { liftOf, rareChance } from './sky.js';
import { confine, createFighter, dropAttacks, resolveAttacks, stepFighter } from './combat.js';

const TRAINER_COUNT = 5;
const TRAINER_NAMES = ['Mina', 'Otto', 'Priya', 'Jago', 'Lena', 'Tariq', 'Wren', 'Hugo', 'Suki', 'Basil', 'Noor', 'Felix'];
const TRAINER_RADIUS = 18;
const NOTICE_AHEAD = 270;
const NOTICE_BEHIND = 120;
const WARNING_TIME = 0.9;
const ESCAPE_DISTANCE = 480;
const CHASE_SHARE = 0.7; // of the player's speed, so running away always works
const CALM_TIME = 6; // before a trainer may start again
const HEAL_IN_CAMP = 0.3; // share of full health a second
const HEAL_OUTSIDE = 0.02;
const HEAL_DELAY = 2.5;
const LEAVING_TIME = 4.5;
const EFFECT_TIME = 0.7;
// By area strength: how hard rivals hit and how long they hesitate between attacks.
const RIVAL_FACTOR = { 1: 0.7, 2: 0.78, 3: 0.8, 4: 0.84, 5: 0.9, 6: 1 };
const RIVAL_PAUSE = { 1: 1.1, 2: 0.9, 3: 0.88, 4: 0.8, 5: 0.78, 6: 0.76 };
// A boss hits a little harder and lasts longer than the area's trainers, and comes back after a rest.
const BOSS_FACTOR = 1.2;
const BOSS_HEALTH = 1.4;
const BOSS_PAUSE = 0.9; // of the area's usual pause between attacks
const BOSS_BACK = 25;
const BOSS_LOOK = 6; // the boss's own clothes in the drawing
const CHEST_REACH = 62;

const STILL = { moveX: 0, moveY: 0, quick: false, special: false };
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const between = (rng, low, high) => low + rng() * (high - low);
const pick = (list, rng) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

function moodOf({ food, mood }) {
  if (food < 30 && food <= mood) return 'hungry';
  return mood < 30 ? 'sad' : null;
}

const typeOf = (speciesId) => SPECIES.find((one) => one.id === speciesId).type;

/** Night and weather lift some types a little, rivals as much as the player's own. */
function lift(world, fighter) {
  const { attack, speed } = liftOf(typeOf(fighter.speciesId), world.phase, world.weather);
  fighter.attack *= attack;
  fighter.speed *= speed;
  return fighter;
}

function playerFighter(world, one, x, y) {
  const fighter = lift(world, createFighter({ speciesId: one.speciesId, stage: one.stage, x, y, factor: careFactor(one), team: 'player' }));
  fighter.hp = fighter.maxHp * Math.max(0.01, one.health / 100);
  return fighter;
}

/**
 * `arriveAt` defaults to the camp. Options:
 *   phase: 'day' | 'evening' | 'night'   weather: 'sun' | 'rain' | 'snow' | 'embers' | 'none'
 *   boss: place the area's boss            openChests: indexes of chests already opened today
 *   rareRng: decides rare colours (none without it, so that the rules stay predictable)
 */
export function createWorld(areaId, playerCreature, rng, arriveAt, {
  phase = 'day', weather = 'none', boss = false, openChests = [], rareRng = null,
} = {}) {
  const area = getArea(areaId);
  const { x, y } = arriveAt ?? area.camp;
  const world = {
    areaId,
    area,
    time: 0,
    phase,
    weather,
    rareRng,
    charm: 0, // seconds left of a chest's charm
    bossBack: boss ? 0 : null, // seconds until the boss is back, or null without a boss
    chests: (area.chests ?? []).map((chest, index) => ({ ...chest, index, open: openChests.includes(index) })),
    player: null,
    playerMood: moodOf(playerCreature), // 'hungry', 'sad' or null
    trainers: [], // { id, name, look, strength, state, x, y, fighter, ... }
    fight: null, // { trainerId } while fighting
    inCamp: gap({ x, y }, area.camp) < area.camp.r,
    effects: [], // for drawing: { x, y, damage, big, age, life }
    nextTrainerId: 1,
    respawns: [], // seconds until each new trainer arrives
    calmFor: HEAL_DELAY,
    left: false,
  };
  world.player = playerFighter(world, playerCreature, x, y);
  world.bounds = { width: area.width, height: area.height, obstacles: area.obstacles };
  world.rivalBounds = {
    ...world.bounds,
    obstacles: [...area.obstacles, { x: area.camp.x, y: area.camp.y, r: area.camp.r + 14 }],
  };
  for (let i = 0; i < TRAINER_COUNT; i += 1) addTrainer(world, rng, 520);
  if (boss) addBoss(world);
  return world;
}

/** Brings the player's creature up to date after care, evolving or switching. Place and health share stay. */
export function syncPlayer(world, playerCreature) {
  const old = world.player;
  world.playerMood = moodOf(playerCreature);
  const next = playerFighter(world, playerCreature, old.x, old.y);
  if (old.speciesId === next.speciesId) {
    const share = old.hp / old.maxHp;
    if (old.stage === next.stage) {
      old.attack = next.attack;
      old.speed = next.speed;
      return;
    }
    next.hp = next.maxHp * share;
  }
  next.facing = old.facing;
  next.aim = old.aim;
  next.splashes = old.splashes; // the winning splash is still falling when it evolves
  next.marks = old.marks;
  world.player = next;
}

/** The player's health, 0..100. */
export const playerHealth = (world) => (world.player.hp / world.player.maxHp) * 100;

export const fightingTrainer = (world) => world.trainers.find((one) => one.id === world.fight?.trainerId) ?? null;

/** How a trainer compares with the player: 'easy', 'even' or 'hard'. */
export function threat(world, trainer) {
  const power = (fighter) => fighter.maxHp * fighter.attack;
  const ratio = power(trainer.fighter) / power(world.player);
  if (ratio < 0.85) return 'easy';
  return ratio < 1.5 ? 'even' : 'hard';
}

function isOpen(world, spot) {
  const { area } = world;
  return gap(spot, area.camp) > area.camp.r + 120
    && area.exits.every((exit) => gap(spot, exit) > exit.r + 150)
    && area.obstacles.every((obstacle) => gap(spot, obstacle) > obstacle.r + 60)
    && (!area.boss || gap(spot, area.boss) > 300);
}

function findSpot(world, rng, fromPlayer) {
  const { width, height } = world.area;
  const margin = 110;
  let best = null;
  for (let i = 0; i < 60; i += 1) {
    const spot = { x: between(rng, margin, width - margin), y: between(rng, margin, height - margin) };
    if (!isOpen(world, spot)) continue;
    if (gap(spot, world.player) > fromPlayer && world.trainers.every((one) => gap(spot, one) > 260)) return spot;
    if (!best || gap(spot, world.player) > gap(best, world.player)) best = spot;
  }
  return best ?? { x: width / 2, y: height / 2 };
}

function addTrainer(world, rng, fromPlayer) {
  const { strength, rivalStage: [low, high], gentleTrainers = 0 } = world.area;
  const spot = findSpot(world, rng, fromPlayer);
  const drawn = Math.min(high, low + Math.floor(rng() * (high - low + 1)));
  // Beaten trainers are replaced, unbeaten ones stay: left to chance, only the hardest would remain.
  const gentle = world.trainers.filter((one) => one.state !== 'leaving' && one.fighter.stage === low).length;
  const stage = gentle < gentleTrainers ? low : drawn;
  const id = world.nextTrainerId;
  world.nextTrainerId += 1;
  const fighter = lift(world, createFighter({
    speciesId: pick(SPECIES, rng).id, stage, x: spot.x, y: spot.y, factor: RIVAL_FACTOR[strength], team: 'rival',
  }));
  if (world.rareRng) fighter.rare = world.rareRng() < rareChance(world.phase, world.charm > 0);
  fighter.aim = rng() < 0.5 ? { x: 1, y: 0 } : { x: -1, y: 0 };
  fighter.facing = fighter.aim.x;
  world.trainers.push({
    id,
    name: pick(TRAINER_NAMES, rng),
    look: Math.floor(rng() * 6),
    strength,
    state: 'roam', // 'roam' | 'alert' | 'fight' | 'leaving'
    x: spot.x - 60 * fighter.aim.x,
    y: spot.y,
    moving: false,
    fighter,
    ownSpeed: fighter.speed,
    target: null,
    timer: between(rng, 0.5, 2.5), // what it counts depends on the state
    noticeCooldown: 1,
    pause: 0,
    sway: 1,
  });
}

/** The boss stands at their own spot and waits to be challenged. */
function addBoss(world) {
  const { boss, strength } = world.area;
  const fighter = lift(world, createFighter({
    speciesId: boss.speciesId, stage: boss.stage, x: boss.x, y: boss.y, factor: RIVAL_FACTOR[strength] * BOSS_FACTOR, team: 'rival',
  }));
  fighter.maxHp *= BOSS_HEALTH;
  fighter.hp = fighter.maxHp;
  fighter.aim = { x: -1, y: 0 };
  fighter.facing = -1;
  const id = world.nextTrainerId;
  world.nextTrainerId += 1;
  world.trainers.push({
    id, name: boss.name, look: BOSS_LOOK, strength, boss: true, home: { x: boss.x, y: boss.y },
    state: 'roam', x: boss.x + 62, y: boss.y, moving: false, fighter, ownSpeed: fighter.speed,
    target: null, timer: 1, noticeCooldown: 0, pause: 0, sway: 1,
  });
}

/** Back to the spot after a fight, then waiting there, facing the player. */
function guard(world, trainer) {
  const { fighter, home } = trainer;
  if (gap(fighter, home) > 14) return { ...STILL, ...steer(fighter, home, 0.6) };
  fighter.facing = world.player.x >= fighter.x ? 1 : -1;
  fighter.aim = { x: fighter.facing, y: 0 };
  return STILL;
}

function walkTrainer(world, trainer, target, speed, dt) {
  const distance = gap(trainer, target);
  trainer.moving = distance > 6;
  if (trainer.moving) {
    const step = Math.min(distance, speed * dt) / distance;
    trainer.x += (target.x - trainer.x) * step;
    trainer.y += (target.y - trainer.y) * step;
  }
  confine(trainer, TRAINER_RADIUS, world.rivalBounds);
}

/** The trainer keeps a few steps behind their creature. */
function follow(world, trainer, distance, dt) {
  const { fighter } = trainer;
  const away = gap(trainer, fighter) || 1;
  trainer.moving = false;
  if (Math.abs(away - distance) < 14) return;
  walkTrainer(world, trainer, {
    x: fighter.x + ((trainer.x - fighter.x) / away) * distance,
    y: fighter.y + ((trainer.y - fighter.y) / away) * distance,
  }, 190, dt);
}

const steer = (from, to, pace = 1) => {
  const distance = gap(from, to) || 1;
  return { moveX: ((to.x - from.x) / distance) * pace, moveY: ((to.y - from.y) / distance) * pace };
};

function notices(world, trainer) {
  const { fighter } = trainer;
  const { player } = world;
  if (trainer.boss || world.fight || world.inCamp || player.fainted || trainer.noticeCooldown > 0) return false;
  if (world.trainers.some((one) => one.state === 'alert')) return false;
  const distance = gap(fighter, player);
  const ahead = (player.x - fighter.x) * fighter.aim.x + (player.y - fighter.y) * fighter.aim.y > 0;
  return distance < (ahead ? NOTICE_AHEAD : NOTICE_BEHIND);
}

function calmDown(trainer) {
  trainer.state = 'roam';
  trainer.target = null;
  trainer.timer = 1;
  trainer.noticeCooldown = CALM_TIME;
  trainer.fighter.hp = trainer.fighter.maxHp;
  dropAttacks(trainer.fighter);
  trainer.fighter.pending = null;
  trainer.fighter.speed = trainer.ownSpeed;
}

function startFight(world, trainer, by, events) {
  for (const one of world.trainers) if (one !== trainer && one.state === 'alert') calmDown(one);
  world.fight = { trainerId: trainer.id };
  trainer.state = 'fight';
  trainer.pause = by === 'player' ? 0.6 : 0.2;
  events.push({ type: 'fightStarted', trainerId: trainer.id, by });
}

function rivalInput(world, trainer, dt, rng) {
  const { fighter } = trainer;
  const { player } = world;
  const distance = gap(fighter, player);
  trainer.pause -= dt;
  trainer.timer -= dt;
  if (trainer.timer <= 0) {
    trainer.timer = between(rng, 0.6, 1.6);
    trainer.sway = rng() < 0.5 ? -1 : 1;
  }
  const input = { ...STILL };
  const { moveX, moveY } = steer(fighter, player);
  if (distance > 85) {
    // A slight sideways lean keeps it from getting stuck behind trees.
    input.moveX = moveX - moveY * 0.25 * trainer.sway;
    input.moveY = moveY + moveX * 0.25 * trainer.sway;
  } else {
    input.moveX = -moveY * 0.45 * trainer.sway;
    input.moveY = moveX * 0.45 * trainer.sway;
  }
  if (trainer.pause <= 0) {
    if (distance < 95) input.quick = true;
    else if (distance > 130 && distance < 360 && fighter.cooldowns.special === 0) input.special = true;
    if (input.quick || input.special) trainer.pause = RIVAL_PAUSE[trainer.strength] * (trainer.boss ? BOSS_PAUSE : 1) * between(rng, 0.8, 1.3);
  }
  return input;
}

function stepTrainer(world, trainer, dt, rng, events) {
  const { fighter } = trainer;
  const { player } = world;
  trainer.noticeCooldown = Math.max(0, trainer.noticeCooldown - dt);
  let input = STILL;

  if (trainer.state === 'leaving') {
    trainer.timer -= dt;
    if (trainer.timer < LEAVING_TIME - 1.4) {
      const side = trainer.x < world.area.width / 2 ? -1 : 1;
      walkTrainer(world, trainer, { x: trainer.x + side * 200, y: trainer.y + 40 }, 150, dt);
    }
  } else if (trainer.state === 'alert') {
    trainer.timer -= dt;
    trainer.moving = false;
    fighter.facing = player.x >= fighter.x ? 1 : -1;
    if (trainer.timer <= 0) {
      if (world.fight || world.inCamp || gap(fighter, player) > ESCAPE_DISTANCE) calmDown(trainer);
      else startFight(world, trainer, 'trainer', events);
    }
  } else if (trainer.state === 'fight') {
    fighter.speed = Math.min(trainer.ownSpeed, player.speed * CHASE_SHARE);
    input = rivalInput(world, trainer, dt, rng);
    follow(world, trainer, 120, dt);
  } else if (notices(world, trainer)) {
    trainer.state = 'alert';
    trainer.timer = WARNING_TIME;
    events.push({ type: 'noticed', trainerId: trainer.id });
  } else if (trainer.boss) {
    input = guard(world, trainer);
    follow(world, trainer, 62, dt);
  } else {
    trainer.timer -= dt;
    if (trainer.target && (gap(fighter, trainer.target) < 12 || trainer.timer <= 0)) {
      trainer.target = null;
      trainer.timer = between(rng, 0.8, 2.6);
    } else if (trainer.target) {
      input = { ...STILL, ...steer(fighter, trainer.target, 0.42) };
    } else if (trainer.timer <= 0) {
      trainer.target = findSpot(world, rng, 0);
      trainer.timer = between(rng, 4, 8);
    }
    follow(world, trainer, 62, dt);
  }
  stepFighter(fighter, input, dt, world.rivalBounds);
}

function endFight(world) {
  world.fight = null;
  world.calmFor = 0;
  dropAttacks(world.player);
}

function applyHits(world, hits, rng, events) {
  const { player } = world;
  for (const { type, attacker, target, damage } of hits) {
    const trainer = world.trainers.find((one) => one.fighter === (target === player ? attacker : target));
    if (type === 'hit') {
      world.effects.push({
        x: target.x, y: target.y, damage: Math.max(1, Math.round(damage)), big: damage > attacker.attack * 1.5, age: 0, life: EFFECT_TIME,
      });
      if (!world.fight) startFight(world, trainer, 'player', events);
    } else if (target === player) {
      endFight(world);
      calmDown(trainer);
      events.push({ type: 'playerFainted', trainerId: trainer.id });
    } else {
      endFight(world);
      trainer.state = 'leaving';
      trainer.timer = LEAVING_TIME;
      if (trainer.boss) world.bossBack = BOSS_BACK;
      else world.respawns.push(between(rng, 10, 18));
      events.push({
        type: 'rivalFainted', trainerId: trainer.id, strength: trainer.strength, speciesId: target.speciesId, stage: target.stage,
        rare: Boolean(target.rare), boss: Boolean(trainer.boss),
      });
    }
  }
}

function stepPlaces(world, events) {
  const { player, area } = world;
  const toCamp = gap(player, area.camp);
  if (!world.inCamp && toCamp < area.camp.r) {
    world.inCamp = true;
    player.pending = null;
    dropAttacks(player);
    events.push({ type: 'enteredCamp' });
  } else if (world.inCamp && toCamp > area.camp.r + 8) {
    world.inCamp = false;
    events.push({ type: 'leftCamp' });
  }
  const rival = fightingTrainer(world);
  if (rival && (world.inCamp || gap(player, rival.fighter) > ESCAPE_DISTANCE)) {
    endFight(world);
    calmDown(rival);
    events.push({ type: 'escaped', trainerId: rival.id });
  }
  for (const chest of world.chests) {
    if (!chest.open && gap(player, chest) < CHEST_REACH) {
      chest.open = true;
      events.push({ type: 'chestFound', index: chest.index });
    }
  }
  const exit = area.exits.find((one) => gap(player, one) < one.r);
  if (exit && !world.left) {
    world.left = true;
    events.push({ type: 'exit', to: exit.to, arriveAt: { ...exit.arriveAt } });
  }
}

/** `input`: { moveX, moveY, quick, special }. */
export function stepWorld(world, input, dt, rng) {
  const events = [];
  const { player } = world;
  world.time += dt;
  world.effects = world.effects.filter((effect) => {
    effect.age += dt;
    return effect.age < effect.life;
  });

  // The camp is a place of peace for both sides.
  stepFighter(player, world.inCamp ? { ...input, quick: false, special: false } : input, dt, world.bounds);
  for (const trainer of world.trainers) stepTrainer(world, trainer, dt, rng, events);

  if (!player.fainted) {
    const rival = fightingTrainer(world);
    const rivals = rival ? [rival] : world.trainers.filter((one) => one.state !== 'leaving');
    // Only one fight at a time: bystanders can neither hit nor be hit.
    const hits = world.inCamp ? [] : resolveAttacks([player, ...rivals.map((one) => one.fighter)], dt);
    applyHits(world, hits, rng, events);
  }
  if (!player.fainted) {
    stepPlaces(world, events);
    world.calmFor = world.fight ? 0 : world.calmFor + dt;
    const heal = (world.inCamp && HEAL_IN_CAMP) || (world.calmFor >= HEAL_DELAY && HEAL_OUTSIDE) || 0;
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * heal * dt);
  }

  world.trainers = world.trainers.filter((one) => one.state !== 'leaving' || one.timer > 0);
  world.respawns = world.respawns.map((seconds) => seconds - dt);
  for (const seconds of world.respawns) if (seconds <= 0) addTrainer(world, rng, 620);
  world.respawns = world.respawns.filter((seconds) => seconds > 0);
  world.charm = Math.max(0, world.charm - dt);
  if (world.bossBack !== null && !world.trainers.some((one) => one.boss)) {
    world.bossBack -= dt;
    if (world.bossBack <= 0) addBoss(world);
  }
  return events;
}

