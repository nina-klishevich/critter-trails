// The winning screen: every creature fully evolved. Shown once, then play carries on.

import { LAST_STAGE } from '../core/progress.js';
import { COUNT_WORD, SPECIES } from '../data/species.js';
import { drawCreature } from '../render/creature.js';
import {
  INK, drawButton, drawStageDots, drawText, inBox,
} from '../render/scene.js';

const COLORS = ['#ef9290', '#f6d38b', '#8cc07c', '#7fb3dc', '#bd9bd6', '#ebae73'];
const CONFETTI = 60;

export function createCelebrationScreen(app) {
  let time = 0;
  const keepPlaying = () => ({ x: app.size.width / 2 - 170, y: app.size.height - 104, w: 340, h: 78 });

  return {
    enter() {
      time = 0;
    },
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      const { width, height } = app.size;
      ctx.fillStyle = '#fbe7b8';
      ctx.fillRect(0, 0, width, height);
      // Paper confetti, falling and turning; each piece's path is fixed by its number.
      for (let i = 0; i < CONFETTI; i += 1) {
        const x = ((i * 137.5) % width) + Math.sin(time * 1.5 + i) * 18;
        const y = ((i * 71 + time * (60 + (i % 5) * 18)) % (height + 40)) - 20;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(time * 2 + i);
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.fillRect(-7, -4, 14, 8);
        ctx.restore();
      }
      drawText(ctx, 'You did it!', width / 2, height * 0.1, { size: 74, color: '#ffffff', outline: INK });
      drawText(ctx, `All ${COUNT_WORD} are fully evolved.`, width / 2, height * 0.19, { size: 32, maxWidth: width - 60 });

      // A third row once there are too many for two, so the pictures stay big enough to tell apart.
      const rows = Math.max(2, Math.ceil(SPECIES.length / 11));
      const columns = Math.ceil(SPECIES.length / rows);
      const grounds = rows === 2 ? [0.46, 0.72] : Array.from({ length: rows }, (_, r) => 0.39 + (r * 0.38) / (rows - 1));
      const size = Math.min(130, (width - 120) / columns - 20, (height * 0.38) / (rows - 1) - 60);
      SPECIES.forEach((species, i) => {
        const row = Math.floor(i / columns);
        const inRow = Math.min(columns, SPECIES.length - row * columns);
        const x = width / 2 + ((i % columns) - (inRow - 1) / 2) * (width / (columns + 0.5));
        const ground = height * grounds[row];
        drawCreature(ctx, species.id, LAST_STAGE, {
          x, y: ground, size, facing: 1, time: time + i * 0.4, pose: 'happy',
        });
        drawText(ctx, species.stages[LAST_STAGE - 1].name, x, ground + 24, { size: 21, maxWidth: width / columns - 20 });
        drawStageDots(ctx, LAST_STAGE, x - 25, ground + 46, 6);
      });
      drawButton(ctx, keepPlaying(), 'Keep playing', { fill: '#b9d6a8' });
    },
    tap(x, y) {
      if (inBox(x, y, keepPlaying())) app.go('play');
    },
    leave() {},
  };
}
