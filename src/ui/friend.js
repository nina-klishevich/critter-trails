// Two players on one iPad. Player 1 (left) picks one of their own creatures, player 2
// (right) any creature at the same stage; then both fight live, each with their own
// stick and two buttons on their own side. The saved game is never changed here.

import {
  cooldownLeft, createFighter, resolveAttacks, stepFighter,
} from '../core/combat.js';
import { SPECIES, attacksOf, stageName } from '../data/species.js';
import { createControls } from '../input/touch.js';
import { drawCreature } from '../render/creature.js';
import { PER_PAGE, drawPageTurn, pageOf, shownPerPage, turnPage, withPage } from './pages.js';
import {
  INK, drawArena, drawBar, drawButton, drawPanel, drawStageDots, drawText, healthColor, inBox,
} from '../render/scene.js';

const COUNTDOWN = 3;
const FINISH_PAUSE = 1.6; // the beaten creature falls before the result covers it
const EFFECT_TIME = 0.8;
const SIDES = [
  { label: 'Player 1', fill: '#e4eef1', color: '#4a7896' },
  { label: 'Player 2', fill: '#fae6df', color: '#b45a4c' },
];

export function createFriendScreen(app) {
  let phase = 'pick'; // 'pick' | 'countdown' | 'fight' | 'finish' | 'result'
  let picks = [null, null];
  let ready = [false, false];
  let pages = [0, 0]; // the list page each player is looking at
  let controls = null;
  let match = null; // { fighters, effects }
  let clock = 0; // seconds in the current phase
  let time = 0;
  let winner = null; // 0 or 1

  /** What player 1 may choose from: their saved creatures, or every one if there is no save. */
  const owned = () => app.state?.roster ?? SPECIES.map(({ id }) => ({ speciesId: id, stage: 1 }));
  /** What each player picks from; the second player's creatures stand at the first one's stage. */
  const pickList = (side, shown = 1) => (side === 0 ? owned() : SPECIES.map(({ id }) => ({ speciesId: id, stage: shown })));
  const stage = () => owned().find((one) => one.speciesId === picks[0])?.stage ?? 1;

  function boxes() {
    const { width, height } = app.size;
    const half = width / 2;
    const tileW = (half - 27 - 24 - 10) / 2;
    const rowH = (height - 250) / Math.ceil(shownPerPage(SPECIES.length) / 2);
    const tile = (side, index) => ({
      x: (side === 0 ? 30 : half + 21) + ((index % PER_PAGE) % 2) * (tileW + 10),
      y: 140 + Math.floor((index % PER_PAGE) / 2) * rowH,
      w: tileW,
      h: rowH - 9,
    });
    return {
      tile,
      panel: (side) => ({ x: side === 0 ? 18 : width / 2 + 9, y: 12, w: width / 2 - 27, h: height - 24 }),
      ready: [0, 1].map((side) => ({ x: (side === 0 ? half / 2 : half + half / 2) - 140, y: height - 100, w: 280, h: 78 })),
      back: { x: half - 60, y: height - 100, w: 120, h: 78 },
      leave: { x: half - 60, y: 12, w: 120, h: 64 },
      again: { x: half - 360, y: height * 0.6, w: 340, h: 78 },
      exit: { x: half + 20, y: height * 0.6, w: 340, h: 78 },
    };
  }

  function layout() {
    const { width, height } = app.size;
    // Far enough from the middle that neither Attack button can be pressed from the other half.
    const attackX = Math.min(440, width / 2 - 98);
    const one = (side) => {
      const sign = side === 0 ? 1 : -1;
      const at = (x) => (side === 0 ? x : width - x);
      const { quick, special } = attacksOf({ speciesId: picks[side], stage: stage() });
      return {
        zone: side === 0
          ? { x: 0, y: height * 0.3, width: width / 2 - 30, height: height * 0.7 }
          : { x: width / 2 + 30, y: height * 0.3, width: width / 2 - 30, height: height * 0.7 },
        stick: { x: at(130), y: height - 150, r: 78 },
        quick: { x: at(attackX), y: height - 80, r: 68, label: quick.name, color: quick.color },
        special: { x: at(attackX - 140), y: height - 85, r: 54, label: special.name, color: special.color },
      };
    };
    return { players: [one(0), one(1)] };
  }

  function enterPhase(next) {
    phase = next;
    clock = 0;
  }

  function prepare() {
    const { width, height } = app.size;
    const shown = stage();
    const fighters = [0, 1].map((side) => createFighter({
      speciesId: picks[side], stage: shown, x: width * (side === 0 ? 0.25 : 0.75), y: height * 0.45, team: side,
    }));
    fighters[1].facing = -1;
    fighters[1].aim = { x: -1, y: 0 };
    match = { fighters, effects: [] };
    app.match = match; // read by browser tests only
    controls?.destroy();
    controls = createControls(app.canvas, layout());
    winner = null;
    enterPhase('countdown');
  }

  function stopControls() {
    controls?.destroy();
    controls = null;
  }

  function choose(side, speciesId) {
    if (picks[side] === speciesId) return;
    picks[side] = speciesId;
    // A different stage changes what the friend's choices look like, so both think again.
    ready = side === 0 ? [false, false] : [ready[0], false];
  }

  function fightStep(dt, inputs) {
    const bounds = { width: app.size.width, height: app.size.height };
    const { fighters } = match;
    fighters.forEach((fighter, side) => stepFighter(fighter, inputs[side], dt, bounds));
    for (const event of resolveAttacks(fighters, dt)) {
      if (event.type === 'hit') {
        match.effects.push({
          x: event.target.x, y: event.target.y, damage: Math.max(1, Math.round(event.damage)),
          big: event.damage > event.attacker.attack * 1.5, age: 0, life: EFFECT_TIME,
        });
      } else if (winner === null) {
        winner = event.attacker.team;
        enterPhase('finish');
      }
    }
  }

  function cleanUp() {
    stopControls();
    match = null;
    app.match = null;
  }

  return {
    enter() {
      const first = app.state?.activeId ?? SPECIES[0].id;
      picks = [first, SPECIES.find(({ id }) => id !== first).id];
      ready = [false, false];
      pages = [0, 1].map((side) => pageOf(pickList(side).findIndex((one) => one.speciesId === picks[side])));
      match = null;
      app.match = null;
      stopControls();
      enterPhase('pick');
    },

    update(dt) {
      time += dt;
      clock += dt;
      const inputs = controls ? controls.read() : [];
      if (!match) return;
      for (const effect of match.effects) effect.age += dt;
      match.effects = match.effects.filter((effect) => effect.age < effect.life);
      if (phase === 'countdown') {
        if (clock >= COUNTDOWN) enterPhase('fight');
      } else if (phase === 'fight') {
        fightStep(dt, inputs);
      } else if (phase === 'finish') {
        fightStep(dt, [{ moveX: 0, moveY: 0, quick: false, special: false }, { moveX: 0, moveY: 0, quick: false, special: false }]);
        if (clock >= FINISH_PAUSE) {
          stopControls();
          enterPhase('result');
        }
      }
    },

    draw(ctx) {
      const { width, height } = app.size;
      if (phase === 'pick') {
        drawPick(ctx);
        return;
      }
      const view = { x: 0, y: 0, width, height, clearTop: 80 };
      drawArena(ctx, { width, height, fighters: match.fighters, effects: match.effects }, view, time);
      match.fighters.forEach((fighter, side) => {
        const x = side === 0 ? 18 : width - 418;
        const share = fighter.hp / fighter.maxHp;
        drawPanel(ctx, { x, y: 12, w: 400, h: 66 }, { fill: SIDES[side].fill });
        drawText(ctx, `${SIDES[side].label}: ${stageName(fighter)}`, x + 16, 33, { size: 21, align: 'left', maxWidth: 370, color: SIDES[side].color });
        drawBar(ctx, { x: x + 16, y: 46, w: 368, h: 20, value: share, color: healthColor(share), label: `${Math.ceil(share * 100)}%` });
      });
      if (controls) {
        controls.draw(ctx, match.fighters.map((fighter) => ({
          quick: cooldownLeft(fighter, 'quick'), special: cooldownLeft(fighter, 'special'),
        })));
      }
      if (phase === 'countdown') {
        const left = Math.max(1, Math.ceil(COUNTDOWN - clock));
        drawText(ctx, String(left), width / 2, height * 0.4, { size: 150, color: '#f6d38b', outline: INK });
        drawText(ctx, 'Get ready!', width / 2, height * 0.4 - 110, { size: 36, outline: '#ffffff' });
      } else if (phase === 'fight') {
        drawButton(ctx, boxes().leave, 'Leave', { fill: '#ffffff', size: 22 });
      } else if (phase === 'result') {
        drawResult(ctx);
      }
    },

    tap(x, y) {
      const { tile, panel, ready: readyBoxes, back, leave, again, exit } = boxes();
      if (phase === 'pick') {
        if (inBox(x, y, back)) {
          app.go('title');
          return;
        }
        [0, 1].forEach((side) => {
          if (inBox(x, y, readyBoxes[side])) {
            ready[side] = !ready[side];
            return;
          }
          const list = pickList(side);
          const turnedTo = turnPage(x, y, panel(side), pages[side], list.length);
          if (turnedTo !== null) {
            pages[side] = turnedTo;
            return;
          }
          const index = list.findIndex((_, i) => pageOf(i) === pages[side] && inBox(x, y, tile(side, i)));
          if (index >= 0) choose(side, list[index].speciesId);
        });
        if (ready[0] && ready[1]) prepare();
      } else if (phase === 'fight' || phase === 'finish') {
        if (inBox(x, y, leave)) {
          cleanUp();
          app.go('title');
        }
      } else if (phase === 'result') {
        if (inBox(x, y, again)) prepare();
        else if (inBox(x, y, exit)) {
          cleanUp();
          app.go('title');
        }
      }
    },

    leave: cleanUp,
  };

  function drawPick(ctx) {
    const { width, height } = app.size;
    const { tile, ready: readyBoxes, back } = boxes();
    ctx.fillStyle = '#cfe5ea';
    ctx.fillRect(0, 0, width, height);
    const shown = stage();
    [0, 1].forEach((side) => {
      const left = side === 0 ? 18 : width / 2 + 9;
      drawPanel(ctx, { x: left, y: 12, w: width / 2 - 27, h: height - 24 }, { fill: SIDES[side].fill });
      const list = pickList(side, shown);
      drawText(ctx, withPage(SIDES[side].label, pages[side], list.length), left + (width / 2 - 27) / 2, 44, { size: 34, color: SIDES[side].color });
      drawPageTurn(ctx, boxes().panel(side), list.length);
      drawText(
        ctx,
        side === 0 ? 'Pick one of your own creatures' : `Pick any creature (stage ${shown})`,
        left + (width / 2 - 27) / 2, 92, { size: 22, weight: 600, maxWidth: width / 2 - 60 },
      );
      list.forEach((one, index) => {
        if (pageOf(index) !== pages[side]) return;
        const box = tile(side, index);
        const chosen = one.speciesId === picks[side];
        drawPanel(ctx, box, { fill: chosen ? '#fbe7b8' : '#ffffff', radius: 18, line: chosen ? 6 : 3 });
        drawCreature(ctx, one.speciesId, one.stage, {
          x: box.x + 52, y: box.y + box.h - 10, size: Math.min(80, box.h - 16), facing: side === 0 ? 1 : -1, time, pose: chosen ? 'happy' : 'idle',
        });
        drawText(ctx, stageName(one), box.x + 104, box.y + box.h / 2 - 12, { size: 22, align: 'left', maxWidth: box.w - 112 });
        drawStageDots(ctx, one.stage, box.x + 112, box.y + box.h / 2 + 16, 6);
      });
      drawButton(ctx, readyBoxes[side], ready[side] ? 'Ready! (tap to undo)' : 'Ready', {
        fill: ready[side] ? '#b9d6a8' : '#f6d38b', size: ready[side] ? 22 : 30,
      });
    });
    drawButton(ctx, back, 'Back', { fill: '#ffffff', size: 24 });
    if (ready[0] !== ready[1]) {
      drawText(ctx, 'Waiting for the other player…', width / 2, height - 109, { size: 17, outline: '#ffffff', maxWidth: 240 });
    }
  }

  function drawResult(ctx) {
    const { width, height } = app.size;
    const { again, exit } = boxes();
    ctx.fillStyle = 'rgba(79, 59, 53, 0.5)';
    ctx.fillRect(0, 0, width, height);
    drawPanel(ctx, { x: width / 2 - 400, y: height * 0.12, w: 800, h: height * 0.6 }, { radius: 34 });
    const fighter = match.fighters[winner];
    drawText(ctx, `${SIDES[winner].label} wins!`, width / 2, height * 0.2, { size: 52, color: SIDES[winner].color });
    drawCreature(ctx, fighter.speciesId, fighter.stage, { x: width / 2, y: height * 0.5, size: 190, facing: 1, time, pose: 'happy' });
    drawText(ctx, `${stageName(fighter)} is the champion.`, width / 2, height * 0.545, { size: 26 });
    drawButton(ctx, again, 'Rematch', { fill: '#b9d6a8' });
    drawButton(ctx, exit, 'Leave', { fill: '#ffffff' });
  }
}
