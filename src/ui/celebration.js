// The winning screen: every creature fully evolved. Shown once, then play carries on.

import { LAST_STAGE } from '../core/progress.js';
import { COUNT_WORD, SPECIES } from '../data/species.js';
import { drawCreature } from '../render/creature.js';
import {
  drawButton, drawStageDots, drawText, inBox,
} from '../render/scene.js';

const COLORS = ['#ff6b6b', '#ffd65c', '#5fce62', '#4fa8f0', '#b07be0', '#ff9f43'];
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
      ctx.fillStyle = '#ffe99a';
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
      drawText(ctx, 'You did it!', width / 2, height * 0.1, { size: 74, color: '#ffffff', outline: '#2b2f45' });
      drawText(ctx, `All ${COUNT_WORD} are fully evolved.`, width / 2, height * 0.19, { size: 32, maxWidth: width - 60 });

      const columns = Math.ceil(SPECIES.length / 2);
      const size = Math.min(130, (width - 120) / columns - 20);
      SPECIES.forEach((species, i) => {
        const inRow = i < columns ? columns : SPECIES.length - columns;
        const x = width / 2 + ((i % columns) - (inRow - 1) / 2) * (width / (columns + 0.5));
        const ground = height * (i < columns ? 0.46 : 0.72);
        drawCreature(ctx, species.id, LAST_STAGE, {
          x, y: ground, size, facing: 1, time: time + i * 0.4, pose: 'happy',
        });
        drawText(ctx, species.stages[LAST_STAGE - 1].name, x, ground + 24, { size: 21, maxWidth: width / columns - 20 });
        drawStageDots(ctx, LAST_STAGE, x - 25, ground + 46, 6);
      });
      drawButton(ctx, keepPlaying(), 'Keep playing', { fill: '#9be08a' });
    },
    tap(x, y) {
      if (inBox(x, y, keepPlaying())) app.go('play');
    },
    leave() {},
  };
}
