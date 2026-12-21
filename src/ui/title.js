// Title screen: continue, begin again after a confirmation, play with a friend, or see the owls in 3D.

import { activeCreature, newGame } from '../core/progress.js';
import { hasBadge } from '../core/collection.js';
import { AREAS } from '../data/areas.js';
import { drawBadge } from '../render/extras.js';
import { COUNT_WORD, SPECIES, stageName } from '../data/species.js';
import { drawCreature } from '../render/creature.js';
import { INK, drawButton, drawPanel, drawText, inBox } from '../render/scene.js';

/** The one place the game's title is written. manifest.webmanifest repeats it: change both. */
export const GAME_TITLE = 'Critter Trails';

// Four creatures line up on the grass, two each side; which four is just the first four in the data.
const PARADE = SPECIES.slice(0, 4).map(({ id }) => id);

/** True when the game was opened from the Home Screen icon, where the hint is no longer needed. */
const fromHomeScreen = () => typeof navigator !== 'undefined' && navigator.standalone === true;

export function createTitleScreen(app) {
  let confirming = false;
  let time = 0;

  function boxes() {
    const { width, height } = app.size;
    const button = (row, column = 0) => ({ x: width / 2 - 170 + column, y: height * 0.5 + row * 100, w: 340, h: 78 });
    return {
      first: button(0),
      second: button(1),
      third: button(2),
      yes: { ...button(1, -185) },
      no: { ...button(1, 185) },
      owls: { x: width - 218, y: 18, w: 200, h: 64 },
    };
  }

  function begin() {
    const { state, events } = newGame(app.rng, app.now());
    app.setState(state);
    app.go('play', { events });
  }

  return {
    enter() {
      confirming = false;
    },
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      const { width, height } = app.size;
      const { first, second, third, yes, no, owls } = boxes();
      ctx.fillStyle = '#cfe5ea';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#c3d8a4';
      ctx.beginPath();
      ctx.ellipse(width / 2, height * 1.12, width * 0.85, height * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      drawText(ctx, GAME_TITLE, width / 2, height * 0.2, { size: 92, color: '#f6d38b', outline: INK });
      drawText(ctx, `Raise them. Battle with them. Find all ${COUNT_WORD}.`, width / 2, height * 0.32, { size: 26 });
      PARADE.forEach((id, i) => {
        const x = width * [0.1, 0.22, 0.78, 0.9][i];
        drawCreature(ctx, id, 1, { x, y: height * 0.88, size: 140, facing: i < 2 ? 1 : -1, time: time + i, pose: 'idle' });
      });

      if (confirming) {
        drawPanel(ctx, { x: width / 2 - 400, y: first.y - 60, w: 800, h: 260 });
        drawText(ctx, 'Start over?', width / 2, first.y - 15, { size: 36 });
        drawText(ctx, 'All your creatures and progress will be gone.', width / 2, first.y + 35, { size: 24, weight: 600 });
        drawButton(ctx, yes, 'Yes, start over', { fill: '#eaa499' });
        drawButton(ctx, no, 'No, keep playing', { fill: '#b9d6a8' });
      } else if (app.state) {
        AREAS.forEach((area, i) => drawBadge(ctx, area.boss.badge, width / 2 + (i - 2.5) * 46, first.y - 42, 16, hasBadge(app.state, area.id)));
        drawButton(ctx, first, `Continue with ${stageName(activeCreature(app.state))}`, { size: 26 });
        drawButton(ctx, second, 'Start over', { fill: '#ffffff' });
        drawButton(ctx, third, 'Play with a friend', { fill: '#bfd9e6' });
      } else {
        drawButton(ctx, first, 'New game');
        drawButton(ctx, second, 'Play with a friend', { fill: '#bfd9e6' });
      }
      if (!confirming) drawButton(ctx, owls, 'Owls in 3D', { fill: '#f6c3a0', size: 24 });
      if (!fromHomeScreen()) {
        drawText(ctx, 'Before you start: tap Share, then Add to Home Screen, and play from the new icon.', width / 2, height - 26, { size: 18, weight: 600 });
      }
    },
    tap(x, y) {
      const { first, second, third, yes, no, owls } = boxes();
      if (confirming) {
        if (inBox(x, y, yes)) begin();
        else if (inBox(x, y, no)) confirming = false;
      } else if (inBox(x, y, owls)) app.go('viewer');
      else if (inBox(x, y, first)) {
        if (app.state) app.go('play');
        else begin();
      } else if (app.state && inBox(x, y, second)) confirming = true;
      else if (inBox(x, y, app.state ? third : second)) app.go('friend');
    },
    leave() {},
  };
}
