// Camp: feed, pet and play ball with the active creature, see how it is, and
// choose which of the owned creatures to play with.
//
// Anything that evolves or brings a new creature is handed to the play screen
// as events (`go('play', { events })`), which announces it, once.

import {
  LAST_STAGE, activeCreature, applyCare, careFactor, pointsNeeded, setHealth, switchTo,
} from '../core/progress.js';
import { hasBadge } from '../core/collection.js';
import { AREAS } from '../data/areas.js';
import { stageName } from '../data/species.js';
import { drawBadge } from '../render/extras.js';
import { drawCreature } from '../render/creature.js';
import { PER_PAGE, drawPageTurn, pageOf, shownPerPage, turnPage, withPage } from './pages.js';
import {
  INK, drawBar, drawButton, drawPanel, drawStageDots, drawText, inBox,
} from '../render/scene.js';

const REACTION_TIME = 1.1;
const HAND_OVER_DELAY = 1.2; // lets the reaction be seen before the announcement
const ROUND_TIME = 12;
const HITS_TO_WIN = 4;
const GRAVITY = 1400;
const BALL_RADIUS = 44;
const KICK = -820;
const LEAST_ROW = 64; // the smallest comfortable touch target
const WORDS_END = 262; // the lines about the creature's needs stay above this

/**
 * The ball game, apart from drawing. `field` is { x, y, w, h } where the ball may fly.
 * Tap the ball to keep it up; `won` is true if enough taps landed before time ran out.
 */
export function createBallGame(field, rng = Math.random) {
  const game = {
    field, hits: 0, left: ROUND_TIME, over: false, won: false,
    ball: { x: field.x + field.w / 2, y: field.y + field.h * 0.3, vx: 0, vy: 0 },
    step(dt) {
      if (game.over) return;
      game.left -= dt;
      const { ball } = game;
      ball.vy += GRAVITY * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      const floor = field.y + field.h - BALL_RADIUS;
      if (ball.y > floor) {
        ball.y = floor;
        ball.vy = Math.abs(ball.vy) > 200 ? -ball.vy * 0.45 : 0;
        ball.vx *= 0.8;
      }
      const [left, right] = [field.x + BALL_RADIUS, field.x + field.w - BALL_RADIUS];
      if (ball.x < left || ball.x > right) {
        ball.x = Math.min(right, Math.max(left, ball.x));
        ball.vx = -ball.vx * 0.7;
      }
      if (game.left <= 0) {
        game.left = 0;
        game.over = true;
        game.won = game.hits >= HITS_TO_WIN;
      }
    },
    tap(x, y) {
      if (game.over) return false;
      const { ball } = game;
      // A little generous: a fingertip is bigger than a point.
      if (Math.hypot(x - ball.x, y - ball.y) > BALL_RADIUS + 34) return false;
      ball.vy = KICK;
      ball.vx = (ball.x - x) * 5 + (rng() - 0.5) * 160;
      game.hits += 1;
      return true;
    },
  };
  return game;
}

/** What a creature is short of, or null while it is content. Uses the same rule as the fights. */
function need(one) {
  if (careFactor(one) >= 1) return null;
  return one.food <= one.mood ? 'food' : 'mood';
}

const REACTIONS = {
  feed: { say: 'Yum!', none: 'is not hungry right now.' },
  pet: { say: 'That feels lovely!', none: 'is already feeling great.' },
};

export function createCampScreen(app) {
  let time = 0;
  let reaction = null; // { kind, age, gained } for feed and pet
  let game = null; // the ball game while one is on
  let result = null; // { text, left } after a round
  let handOver = null; // { events, left }
  let turned = null; // the list page chosen with the arrows; until then, the active creature's page

  const one = () => activeCreature(app.state);
  const wide = () => app.size.width >= 1100;
  const panelW = () => (wide() ? 418 : 400);
  const zoneW = () => app.size.width - panelW() - 22;
  const middle = () => zoneW() / 2;
  const statusW = () => Math.min(380, zoneW() - 36);

  function boxes() {
    const { width, height } = app.size;
    const w = Math.min(200, (zoneW() - 40) / 3 - 12);
    const gap = w + 10;
    const row = (index) => ({ x: middle() - w / 2 + (index - 1) * gap, y: height - 172, w, h: 78 });
    return {
      feed: row(0), pet: row(1), play: row(2),
      back: { x: middle() - 170, y: height - 84, w: 340, h: 64 },
      // Right of the status panel: the badges, and the way into the book.
      badges: { x: statusW() + 30, y: 18, w: zoneW() - statusW() - 42, h: 76 },
      book: { x: statusW() + 30, y: 102, w: zoneW() - statusW() - 42, h: 66 },
      list: { x: width - panelW() - 18, y: 18, w: panelW(), h: height - 36 },
    };
  }

  const page = () => turned ?? pageOf(app.state.roster.findIndex((one2) => one2.speciesId === app.state.activeId));
  const onPage = (index) => pageOf(index) === page();

  /** One creature's place in the list: rows while they fit at a tappable height, else tiles in two columns. */
  const rowBox = (index) => {
    const { list } = boxes();
    const count = Math.max(1, shownPerPage(app.state.roster.length));
    index %= PER_PAGE;
    const room = list.h - 80;
    const columns = room / count >= LEAST_ROW ? 1 : 2;
    const h = Math.min(columns === 1 ? 78 : 116, room / Math.ceil(count / columns));
    const w = (list.w - 20) / columns;
    return { x: list.x + 10 + (index % columns) * w, y: list.y + 70 + Math.floor(index / columns) * h, w, h, tile: columns > 1 };
  };

  const field = () => ({ x: 40, y: 200, w: zoneW() - 80, h: app.size.height - 360 });

  function afterCare(kind) {
    const before = one();
    const { state, events } = applyCare(app.state, kind, app.rng);
    app.setState(state);
    const after = one();
    const gained = kind === 'feed' ? after.food - before.food : after.mood - before.mood;
    return { events, gained };
  }

  function care(kind) {
    const { events, gained } = afterCare(kind);
    reaction = { kind, age: 0, gained };
    if (events.length > 0) handOver = { events, left: HAND_OVER_DELAY };
  }

  function startBall() {
    game = createBallGame(field(), app.rng);
    app.ballGame = game; // read by browser tests only
    result = null;
  }

  function finishBall() {
    const { won } = game;
    const hits = game.hits;
    game = null;
    app.ballGame = null;
    if (!won) {
      result = { text: hits === 0 ? 'Next time, tap the ball to keep it up!' : 'So close! Keep the ball up a bit more.', left: 3.5 };
      return;
    }
    const { events, gained } = afterCare('play');
    reaction = { kind: 'play', age: 0, gained };
    result = { text: gained > 0 ? 'What a game!' : `What a game! ${stageName(one())} was already as happy as can be.`, left: 3.5 };
    if (events.length > 0) handOver = { events, left: HAND_OVER_DELAY };
  }

  function choose(speciesId) {
    if (speciesId === app.state.activeId) return;
    const { state } = switchTo(app.state, speciesId);
    app.setState(setHealth(state, 100).state);
    reaction = null;
    result = null;
  }

  const poseNow = () => {
    if (reaction && reaction.age < REACTION_TIME) return 'happy';
    if (game) return 'happy';
    return { food: 'hungry', mood: 'sad' }[need(one())] ?? 'idle';
  };

  return {
    enter() {
      app.setState(setHealth(app.state, 100).state);
      reaction = null;
      game = null;
      result = null;
      handOver = null;
      turned = null;
      app.ballGame = null;
    },

    update(dt) {
      time += dt;
      if (reaction) reaction.age += dt;
      if (result) {
        result.left -= dt;
        if (result.left <= 0) result = null;
      }
      if (game) {
        game.step(dt);
        if (game.over) finishBall();
      }
      if (handOver) {
        handOver.left -= dt;
        if (handOver.left <= 0) {
          const { events } = handOver;
          handOver = null;
          app.go('play', { events });
        }
      }
    },

    draw(ctx) {
      const { width, height } = app.size;
      const creature = one();
      const cx = middle();
      const { feed, pet, play, back, list, badges, book } = boxes();

      ctx.fillStyle = '#fdf0d3';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#c3d8a4';
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.9, zoneW() * 0.62, height * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Status panel
      drawPanel(ctx, { x: 18, y: 18, w: Math.min(380, zoneW() - 36), h: 150 });
      drawText(ctx, stageName(creature), 38, 44, { size: 26, align: 'left', maxWidth: 220 });
      drawStageDots(ctx, creature.stage, 313, 44, 6);
      const barW = Math.min(380, zoneW() - 36) - 40;
      drawBar(ctx, { x: 38, y: 66, w: barW, h: 24, value: creature.food / 100, color: '#f0ab90', label: `Food ${Math.round(creature.food)}%` });
      drawBar(ctx, { x: 38, y: 96, w: barW, h: 24, value: creature.mood / 100, color: '#eab8c4', label: `Mood ${Math.round(creature.mood)}%` });
      const needed = pointsNeeded(creature.stage);
      drawBar(ctx, {
        x: 38, y: 126, w: barW, h: 24,
        value: needed ? creature.points / needed : 1,
        color: '#efc27c',
        label: needed ? `Evolution ${Math.floor(creature.points)} / ${needed}` : 'Fully evolved',
      });

      // Badges and the book
      drawPanel(ctx, badges, { fill: '#fff8ec', radius: 18, line: 4 });
      const twoRows = badges.w < 260;
      const across = twoRows ? 3 : 6;
      const step = (badges.w - 16) / across;
      const r = Math.min(twoRows ? 13 : 18, step * 0.36);
      AREAS.forEach((area, i) => {
        const x = badges.x + 8 + step * ((i % across) + 0.5);
        const y = twoRows ? badges.y + 22 + Math.floor(i / across) * 34 : badges.y + badges.h / 2 - 4;
        drawBadge(ctx, area.boss.badge, x, y, r, hasBadge(app.state, area.id));
      });
      drawButton(ctx, book, 'Creature book', { fill: '#d9c8ec', size: 24 });

      // The creature and the little shows
      const wanted = creature.stage === LAST_STAGE ? 300 : 260;
      const groundY = Math.min(feed.y - 18, Math.max(height * 0.64, WORDS_END + wanted));
      const size = Math.min(wanted, groundY - WORDS_END);
      drawCreature(ctx, creature.speciesId, creature.stage, { x: cx, y: groundY, size, facing: 1, time, pose: poseNow() });
      if (reaction && reaction.age < REACTION_TIME) drawShow(ctx, reaction, cx, groundY, size);

      if (game) {
        drawBall(ctx, game);
        drawBar(ctx, { x: cx - 140, y: groundY + 40, w: 280, h: 22, value: game.left / ROUND_TIME, color: '#a9cfe0', label: 'Time' });
      } else {
        const locked = handOver !== null;
        drawButton(ctx, feed, 'Feed', { fill: locked ? '#e3dbd1' : '#f6c3a0' });
        drawButton(ctx, pet, 'Pet', { fill: locked ? '#e3dbd1' : '#eab8c4' });
        drawButton(ctx, play, 'Play ball', { fill: locked ? '#e3dbd1' : '#bfd9e6', size: 26 });
        drawButton(ctx, back, 'Back outside', { fill: '#b9d6a8' });
      }

      // Words for what it needs, or what just happened; last, so that nothing covers them
      const lacking = need(creature);
      let line = null;
      if (result) line = { text: result.text, color: INK };
      else if (reaction && reaction.age < REACTION_TIME * 2) {
        const set = REACTIONS[reaction.kind];
        if (set) line = { text: reaction.gained > 0 ? set.say : `${stageName(creature)} ${set.none}`, color: INK };
      }
      if (!line && lacking === 'food') line = { text: `${stageName(creature)} is hungry. Give it some food!`, color: '#b9493a' };
      if (!line && lacking === 'mood') line = { text: `${stageName(creature)} is sad. Pet it or play ball!`, color: '#b9493a' };
      if (!line && game) line = { text: `Tap the ball! Taps: ${game.hits}`, color: INK };
      if (line) drawText(ctx, line.text, cx, 210, { size: 30, color: line.color, outline: '#ffffff', maxWidth: zoneW() - 60 });
      if (lacking && !game) {
        drawText(ctx, 'Hungry or sad creatures fight more weakly.', cx, 246, { size: 20, weight: 600, maxWidth: zoneW() - 60 });
      }

      // The creatures you own
      drawPanel(ctx, list);
      const count = app.state.roster.length;
      drawText(ctx, withPage('Your creatures', page(), count), list.x + list.w / 2, list.y + 34, { size: 28, maxWidth: list.w - 150 });
      drawPageTurn(ctx, list, count);
      app.state.roster.forEach((one2, index) => {
        if (!onPage(index)) return;
        const box = rowBox(index);
        const active = one2.speciesId === app.state.activeId;
        drawPanel(ctx, box, { fill: active ? '#fbe7b8' : '#ffffff', radius: 18, line: active ? 5 : 3 });
        const target = pointsNeeded(one2.stage);
        // In a tile the name, dots and bar are stacked beside the drawing; in a row they stand side by side.
        const at = box.tile
          ? { feet: box.y + box.h - 10, nameX: box.x + 70, nameW: box.w - 80, dotsX: box.x + 78, dotsY: box.y + box.h / 2, barX: box.x + 70, barY: box.y + box.h - 32, barW: box.w - 80 }
          : { feet: box.y + box.h - 8, nameX: box.x + 90, nameW: box.w - 248, dotsX: box.x + 98, dotsY: box.y + box.h - 20, barX: box.x + box.w - 150, barY: box.y + box.h / 2 - 11, barW: 136 };
        drawCreature(ctx, one2.speciesId, one2.stage, {
          x: box.x + (box.tile ? 37 : 44), y: at.feet, size: Math.min(62, at.feet - box.y - 6), facing: 1, time, pose: 'idle',
        });
        drawText(ctx, stageName(one2), at.nameX, box.y + 22, { size: box.tile ? 19 : 22, align: 'left', maxWidth: at.nameW });
        drawStageDots(ctx, one2.stage, at.dotsX, at.dotsY, 6);
        drawBar(ctx, {
          x: at.barX, y: at.barY, w: at.barW, h: 22,
          value: target ? one2.points / target : 1, color: '#efc27c', label: target ? `${Math.floor(one2.points)}/${target}` : 'Evolved',
        });
      });
    },

    tap(x, y) {
      if (handOver) return;
      if (game) {
        game.tap(x, y);
        return;
      }
      const { feed, pet, play, back, list, book } = boxes();
      const turnedTo = turnPage(x, y, list, page(), app.state.roster.length);
      if (turnedTo !== null) turned = turnedTo;
      else if (inBox(x, y, feed)) care('feed');
      else if (inBox(x, y, pet)) care('pet');
      else if (inBox(x, y, play)) startBall();
      else if (inBox(x, y, back)) app.go('play', { events: [] });
      else if (inBox(x, y, book)) app.go('book');
      else {
        const index = app.state.roster.findIndex((_, i) => onPage(i) && inBox(x, y, rowBox(i)));
        if (index >= 0) choose(app.state.roster[index].speciesId);
      }
    },

    leave() {
      game = null;
      app.ballGame = null;
    },
  };
}

function drawBall(ctx, { ball, field: area }) {
  ctx.fillStyle = 'rgba(79,59,53,0.12)';
  ctx.beginPath();
  ctx.ellipse(ball.x, area.y + area.h + 8, BALL_RADIUS * 0.8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.x / 40);
  ctx.beginPath();
  ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#ef9290';
  ctx.fillRect(-BALL_RADIUS, -BALL_RADIUS, BALL_RADIUS * 2, BALL_RADIUS * 0.7);
  ctx.fillStyle = '#7fb3dc';
  ctx.fillRect(-BALL_RADIUS, BALL_RADIUS * 0.3, BALL_RADIUS * 2, BALL_RADIUS);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Berries drop in for feeding, hearts float up for petting and playing. */
function drawShow(ctx, { kind, age }, x, groundY, size) {
  const share = age / REACTION_TIME;
  ctx.save();
  ctx.globalAlpha = Math.min(1, 2.5 * (1 - share));
  if (kind === 'feed') {
    for (let i = 0; i < 3; i += 1) {
      const fall = Math.min(1, share * 1.6 - i * 0.18);
      if (fall <= 0) continue;
      const bx = x - 70 + i * 70 + (1 - fall) * 20;
      const by = groundY - size * 1.15 + fall * size * 0.7;
      ctx.beginPath();
      ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#d9746b';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(bx + 6, by - 18, 9, 5, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = '#8cc07c';
      ctx.fill();
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 5; i += 1) {
      const rise = share * 60 + i * 8;
      drawHeart(ctx, x - 90 + i * 45, groundY - size * 0.8 - rise * (0.6 + (i % 2) * 0.4), 12 + (i % 3) * 4);
    }
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 2, y - r * 0.2, x - r * 0.6, y - r * 1.6, x, y - r * 0.5);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.6, x + r * 2, y - r * 0.2, x, y + r);
  ctx.fillStyle = '#f095b4';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}
