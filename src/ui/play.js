// The main screen: walking through an area, fighting, evolving.
//
// enter({ events }) – optional progress events to announce first (a new game, or
// an evolution that happened at camp). Coming back from camp keeps the world.

import {
  LAST_STAGE, activeCreature, applyLoss, applyWin, celebrationDue, decay, markCelebrated, markWelcomed, newcomerDue,
  pointsNeeded, setArea, setHealth,
} from '../core/progress.js';
import { cooldownLeft } from '../core/combat.js';
import { dayOf, earnBadge, hasBadge, markRare, markSeen, openChest, openedChests } from '../core/collection.js';
import { phaseOf, pickWeather } from '../core/sky.js';
import { AREAS, getArea } from '../data/areas.js';
import { drawBadge, drawSkyIcon } from '../render/extras.js';
import { createWorld, fightingTrainer, playerHealth, stepWorld, syncPlayer } from '../core/world.js';
import { COUNT_WORD, attacksOf, stageName } from '../data/species.js';
import { createControls } from '../input/touch.js';
import { drawCreature } from '../render/creature.js';
import {
  GIANT_SIZE, drawBar, drawButton, drawPanel, drawStageDots, drawStars, drawText, drawWorld, healthColor, inBox,
} from '../render/scene.js';

const STILL = { moveX: 0, moveY: 0, quick: false, special: false };
const FAINT_PAUSE = 1.8;
const EVOLVE_TIME = 3;
const WATCH_FAINT = 1.3; // the beaten creature falls before any message covers it
const NOTE_TIME = 3;
const CLEAR_TOP = 156; // the status panel reaches down to here
const DISMISS_AFTER = 0.8; // so that a thumb still on a button cannot skip a message

export function createPlayScreen(app) {
  let world = null;
  let controls = null;
  let laidOutFor = '';
  let time = 0;
  let sinceCare = 0;
  let faintLeft = 0;
  let cards = []; // messages that pause the game, shown one by one
  let cardsIn = 0; // seconds until they may show
  let note = null; // a short line that does not
  let camera = null;
  let attackHeld = false;

  const one = () => activeCreature(app.state);
  const homeBox = () => ({ x: app.size.width - 112, y: 18, w: 94, h: 64 });
  const campBox = () => ({ x: app.size.width / 2 - 150, y: app.size.height - 106, w: 300, h: 78 });

  function layout() {
    const { width, height } = app.size;
    const { quick, special } = attacksOf(one());
    return {
      players: [{
        zone: { x: 0, y: height * 0.35, width: width * 0.45, height: height * 0.65 },
        stick: { x: 140, y: height - 150, r: 78 },
        quick: { x: width - 120, y: height - 130, r: 68, label: quick.name, color: quick.color },
        special: { x: width - 265, y: height - 105, r: 54, label: special.name, color: special.color },
      }],
    };
  }

  function layOut() {
    const { width, height } = app.size;
    const wanted = `${width}x${height}:${one().speciesId}:${one().stage}`;
    if (wanted === laidOutFor) return;
    laidOutFor = wanted;
    controls.setLayout(layout());
  }

  const say = (text) => { note = { text, left: NOTE_TIME }; };

  const cardShown = () => cards.length > 0 && cardsIn <= 0;

  function announce(events, delay = 0) {
    if (events.length > 0 && cards.length === 0) cardsIn = delay;
    for (const event of events) cards.push({ ...event, age: 0 });
  }

  const today = () => new Date(app.now());

  function openArea(areaId, arriveAt) {
    app.setState(setArea(app.state, areaId).state);
    world = createWorld(areaId, one(), app.rng, arriveAt, {
      phase: phaseOf(today()),
      weather: pickWeather(getArea(areaId), app.rng),
      boss: true,
      openChests: openedChests(app.state, areaId, dayOf(today())),
      rareRng: app.rng,
    });
    app.world = world; // read by browser tests only
    camera = null;
    say(world.area.name);
  }

  function keepHealth() {
    app.setState(setHealth(app.state, playerHealth(world)).state);
  }

  function handle(event) {
    if (event.type === 'noticed') say('A trainer has spotted you!');
    else if (event.type === 'fightStarted') {
      const { fighter, boss, name } = fightingTrainer(world);
      app.setState(markSeen(app.state, fighter.speciesId, fighter.stage));
      if (boss) say(`Boss ${name} accepts your challenge!`);
      else if (fighter.rare) say('A rare colour! Win to add a gold star to your book.');
      else if (event.by === 'trainer') say('Fight! Or run away if they are too strong.');
    } else if (event.type === 'chestFound') findChest(event.index);
    else if (event.type === 'escaped') say('You got away.');
    else if (event.type === 'enteredCamp') say('Safe at camp. Trainers cannot follow you here.');
    else if (event.type === 'playerFainted') faintLeft = FAINT_PAUSE;
    else if (event.type === 'exit') {
      keepHealth();
      openArea(event.to, event.arriveAt);
    } else if (event.type === 'rivalFainted') {
      keepHealth();
      const before = one();
      const first = event.boss && !hasBadge(app.state, world.areaId);
      const won = applyWin(app.state, event.strength, app.rng, first ? 3 : 1);
      let state = markSeen(won.state, event.speciesId, event.stage);
      if (event.rare) state = markRare(state, event.speciesId, event.stage);
      const badge = first ? earnBadge(state, world.areaId) : { state, events: [] };
      app.setState(badge.state);
      syncPlayer(world, one());
      const full = before.stage === LAST_STAGE;
      if (event.rare) say(`You won! A gold star for ${stageName(event)} in your book.`);
      else if (event.boss && !first) say(`You beat Boss ${getArea(world.areaId).boss.name} again!`);
      else say(full ? `You won! ${stageName(before)} is fully evolved: raise another at camp.` : `You won! ${stageName(event)} fainted.`);
      announce([...badge.events, ...won.events], WATCH_FAINT);
    }
  }

  function findChest(index) {
    const before = one();
    const { state, events, reward } = openChest(app.state, world.areaId, index, dayOf(today()), app.rng);
    if (!reward) return;
    app.setState(state);
    syncPlayer(world, one());
    if (reward.kind === 'points') {
      say(before.stage === LAST_STAGE
        ? `Treasure! ${reward.points} points, but ${stageName(before)} is fully evolved.`
        : `Treasure! ${reward.points} points for ${stageName(before)}.`);
    } else if (reward.kind === 'treat') say(`Treasure! A treat: ${stageName(before)} is full and happy.`);
    else {
      world.charm = reward.seconds;
      say('A lucky charm! Rare colours are five times as common here for 5 minutes.');
    }
    announce(events, 0.6);
  }

  function wakeAtCamp() {
    const before = one().points;
    app.setState(applyLoss(app.state).state);
    openArea(world.areaId);
    note = null;
    cardsIn = 0;
    cards.push({ type: 'rested', lost: Math.round(before - one().points), age: 0 });
  }

  function nextCard() {
    const card = cards.shift();
    if (card?.type === 'won') celebrate();
  }

  function celebrate() {
    if (!celebrationDue(app.state)) return;
    app.setState(markCelebrated(app.state).state);
    app.go('celebration');
  }

  function view() {
    const { width, height } = app.size;
    const { area, player } = world;
    // Looking past the edge keeps a creature in a corner clear of the panels and thumbs.
    const along = (middle, seen, whole, margin) => Math.min(whole - seen + margin, Math.max(-margin, middle - seen / 2));
    const goal = { x: along(player.x, width, area.width, 70), y: along(player.y - 30, height, area.height, 190) };
    // During a giant special the view moves up or down to take all of the giant in, the player still on screen.
    const giant = [player, fightingTrainer(world)?.fighter].find((one) => one?.growth > 0);
    if (giant) {
      const highest = giant.y - GIANT_SIZE[giant.stage] - CLEAR_TOP - 50;
      const lowest = giant.y - height + 20;
      const wanted = Math.max(Math.min(goal.y, highest), lowest);
      const kept = Math.min(player.y - CLEAR_TOP - 140, Math.max(player.y - height + 60, wanted));
      goal.y += (kept - goal.y) * giant.growth;
    }
    return { ...goal, width, height, clearTop: CLEAR_TOP };
  }

  return {
    enter({ events = [] } = {}) {
      controls = createControls(app.canvas, layout());
      laidOutFor = '';
      sinceCare = 0;
      const { areaId } = app.state;
      // A new game, or a world left over from an earlier one, begins afresh at camp.
      const fresh = !world || world.areaId !== areaId || events.some((event) => event.type === 'joined' && app.state.roster.length === 1);
      if (fresh) {
        cards = [];
        faintLeft = 0;
        openArea(areaId);
      } else {
        syncPlayer(world, one());
        world.player.hp = (world.player.maxHp * Math.max(1, one().health)) / 100;
      }
      announce(events);
      const newcomer = newcomerDue(app.state);
      if (newcomer) {
        app.setState(markWelcomed(app.state).state);
        announce([{ type: 'joined', speciesId: newcomer, stage: 1 }]);
      }
    },

    update(dt) {
      time += dt;
      layOut();
      const [input] = controls.read();
      const attackPressed = (input.quick || input.special) && !attackHeld;
      attackHeld = input.quick || input.special;
      if (cardShown()) {
        cards[0].age += dt;
        return;
      }
      // Still owed from before the game was closed; otherwise its card leads there.
      if (cards.length === 0 && celebrationDue(app.state)) {
        celebrate();
        return;
      }
      cardsIn -= dt;
      if (world.inCamp && attackPressed) say('Fights start outside camp. Walk out to find a trainer.');
      if (note) {
        note.left -= dt;
        if (note.left <= 0) note = null;
      }
      sinceCare += dt;
      if (sinceCare >= 1) {
        world.phase = phaseOf(today());
        app.setState(decay(app.state, sinceCare, { away: false }).state);
        sinceCare = 0;
        syncPlayer(world, one());
        if (!world.player.fainted) keepHealth();
      }
      if (faintLeft > 0) {
        faintLeft -= dt;
        stepWorld(world, STILL, dt, app.rng);
        if (faintLeft <= 0) wakeAtCamp();
        return;
      }
      for (const event of stepWorld(world, input, dt, app.rng)) handle(event);
    },

    draw(ctx) {
      const seen = view();
      // The view glides instead of snapping, except on arrival.
      camera = camera ? { ...seen, x: camera.x + (seen.x - camera.x) * 0.18, y: camera.y + (seen.y - camera.y) * 0.18 } : seen;
      drawWorld(ctx, world, camera, time);
      drawStatus(ctx, app, world);
      drawButton(ctx, homeBox(), 'Menu', { fill: '#ffffff', size: 22 });

      const { width, height } = app.size;
      const rival = fightingTrainer(world);
      if (rival) drawText(ctx, `Battle with ${rival.name}`, width / 2, 96, { size: 24, color: '#b9493a', outline: '#ffffff' });
      if (note) drawText(ctx, note.text, width / 2, height * 0.24, { size: 30, outline: '#ffffff', maxWidth: width - 80 });
      if (world.charm > 0) {
        const left = Math.ceil(world.charm);
        drawText(ctx, `Lucky charm ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, width / 2, 100 + (rival ? 26 : 0), { size: 20, color: '#7d5aa6', outline: '#ffffff' });
      }
      controls.draw(ctx, [{ quick: cooldownLeft(world.player, 'quick'), special: cooldownLeft(world.player, 'special') }]);
      if (world.inCamp) drawButton(ctx, campBox(), 'Rest and care', { fill: '#b9d6a8' });
      if (cardShown()) drawCard(ctx, app.size, cards[0], time);
    },

    tap(x, y) {
      if (cardShown()) {
        const wait = cards[0].type === 'evolved' ? EVOLVE_TIME : DISMISS_AFTER;
        if (cards[0].age > wait) nextCard();
      } else if (faintLeft > 0) return;
      else if (inBox(x, y, homeBox())) app.go('title');
      else if (world.inCamp && inBox(x, y, campBox())) app.go('camp');
    },

    leave() {
      if (!world.player.fainted) keepHealth();
      controls.destroy();
      controls = null;
    },
  };
}

function drawStatus(ctx, app, world) {
  const one = activeCreature(app.state);
  const { width } = app.size;
  const share = world.player.hp / world.player.maxHp;
  drawPanel(ctx, { x: 18, y: 18, w: 350, h: 138 });
  drawText(ctx, stageName(one), 38, 44, { size: 25, align: 'left', maxWidth: 220 });
  drawStageDots(ctx, one.stage, 285, 44, 6);
  drawBar(ctx, { x: 36, y: 64, w: 314, h: 22, value: share, color: healthColor(share), label: `Health ${Math.ceil(share * 100)}%` });
  const needed = pointsNeeded(one.stage);
  drawBar(ctx, {
    x: 36, y: 92, w: 314, h: 22,
    value: needed ? one.points / needed : 1,
    color: '#efc27c',
    label: needed ? `Evolution ${Math.floor(one.points)} / ${needed}` : 'Fully evolved',
  });
  drawBar(ctx, { x: 36, y: 120, w: 152, h: 20, value: one.food / 100, color: '#f0ab90', label: 'Food' });
  drawBar(ctx, { x: 198, y: 120, w: 152, h: 20, value: one.mood / 100, color: '#eab8c4', label: 'Mood' });

  drawPanel(ctx, { x: width / 2 - 110, y: 14, w: 220, h: 62 });
  drawText(ctx, world.area.name, width / 2, 35, { size: 24, maxWidth: 196 });
  drawStars(ctx, world.area.strength, width / 2 - 12, 59, 9);
  drawSkyIcon(ctx, world.phase, world.weather, width / 2 + 72, 57);
}

function drawCard(ctx, { width, height }, card, time) {
  const { speciesId, stage, age } = card;
  ctx.fillStyle = 'rgba(79, 59, 53, 0.55)';
  ctx.fillRect(0, 0, width, height);
  const box = { x: width / 2 - 310, y: height / 2 - 240, w: 620, h: 480 };
  drawPanel(ctx, box, { radius: 34 });
  const middle = width / 2;
  const line = (text, y, size, color) => drawText(ctx, text, middle, box.y + y, { size, color, maxWidth: box.w - 50 });
  const creature = (shownStage, pose, size) => drawCreature(ctx, speciesId, shownStage, {
    x: middle, y: box.y + 340, size, facing: 1, time, pose,
  });

  if (card.type === 'rested') {
    line('Time for a rest', 80, 42);
    line('You woke up at camp, fully healed.', 190, 27);
    if (card.lost > 0) line(`The evolution bar dropped by ${card.lost}.`, 240, 25);
    line('Try a trainer with fewer stars, or run when it gets hard.', 300, 22);
  } else if (card.type === 'badge') {
    const area = getArea(card.areaId);
    drawRays(ctx, middle, box.y + 250, time);
    drawBadge(ctx, area.boss.badge, middle, box.y + 230 + Math.sin(time * 3) * 6, 70);
    line(`You beat Boss ${area.boss.name}!`, 70, 40);
    line(`The ${area.name} badge is yours.`, 385, 28);
  } else if (card.type === 'allBadges') {
    drawRays(ctx, middle, box.y + 240, time);
    AREAS.forEach((area, i) => drawBadge(ctx, area.boss.badge, middle - 225 + i * 90, box.y + 230 + Math.sin(time * 3 + i) * 6, 36));
    line('All six badges!', 70, 42);
    line('You beat every boss. What a trainer!', 385, 28);
  } else if (card.type === 'won') {
    line(`All ${COUNT_WORD} are fully evolved!`, 220, 40);
  } else if (card.type === 'evolved') {
    const done = age >= EVOLVE_TIME * 0.75;
    const before = stageName({ speciesId, stage: stage - 1 });
    line(done ? `${before} evolved into ${stageName(card)}!` : `${before} is evolving…`, 70, 36);
    // The two shapes swap faster and faster, then a burst of rays.
    const swap = Math.sin(age * age * 9) > 0;
    if (done) drawRays(ctx, middle, box.y + 240, time);
    creature(done || swap ? stage : stage - 1, done ? 'happy' : 'idle', done || swap ? 220 : 180);
    if (done) line('Stronger, tougher and faster.', 385, 25);
  } else {
    drawRays(ctx, middle, box.y + 240, time);
    creature(stage, 'happy', 210);
    line(`Surprise! Meet ${stageName(card)}`, 70, 40);
    line(`${stageName(card)} has joined you.`, 385, 26);
  }
  const ready = age > (card.type === 'evolved' ? EVOLVE_TIME : DISMISS_AFTER);
  if (ready) line('Tap to go on', 440, 24, '#8a6f86');
}

function drawRays(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.4);
  ctx.fillStyle = '#fbe7b8';
  for (let i = 0; i < 10; i += 1) {
    ctx.rotate(Math.PI / 5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-18, -132);
    ctx.lineTo(18, -132);
    ctx.fill();
  }
  ctx.restore();
}
