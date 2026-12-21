// The creature book: every line with its five stages. Stages you have seen are in colour,
// the rest are dark shapes; a rare colour you have beaten shows in its rare colours with a gold star.
// Tap a stage you have seen to read its powers.

import { LAST_STAGE } from '../core/progress.js';
import { bookCount, isRareCaught, isSeen } from '../core/collection.js';
import { SPECIES, attacksOf, stageName } from '../data/species.js';
import { drawCreature } from '../render/creature.js';
import { drawGoldStar } from '../render/extras.js';
import { INK, drawButton, drawPanel, drawText, inBox } from '../render/scene.js';

const ROWS = 5; // lines on one page

export function createBookScreen(app) {
  let time = 0;
  let page = 0;
  let chosen = null; // { speciesId, stage } whose powers are shown

  const pages = () => Math.ceil(SPECIES.length / ROWS);

  function boxes() {
    const { width, height } = app.size;
    const panel = { x: 18, y: 18, w: width - 36, h: height - 36 };
    const top = panel.y + 96;
    const rowH = (panel.h - 96 - 124) / ROWS;
    const nameW = Math.min(170, panel.w * 0.18);
    const cellW = (panel.w - 30 - nameW) / LAST_STAGE;
    return {
      panel,
      back: { x: panel.x + panel.w / 2 - 150, y: panel.y + panel.h - 80, w: 300, h: 66 },
      prev: { x: panel.x + 14, y: panel.y + 14, w: 64, h: 60 },
      next: { x: panel.x + panel.w - 78, y: panel.y + 14, w: 64, h: 60 },
      row: (i) => ({ x: panel.x + 14, y: top + i * rowH, w: panel.w - 28, h: rowH - 6 }),
      cell: (i, stage) => ({ x: panel.x + 14 + nameW + (stage - 1) * cellW, y: top + i * rowH, w: cellW - 6, h: rowH - 6 }),
      nameW,
    };
  }

  const linesOnPage = () => SPECIES.slice(page * ROWS, page * ROWS + ROWS);

  return {
    enter() {
      chosen = null;
      // Open where the active creature is.
      const at = SPECIES.findIndex(({ id }) => id === app.state.activeId);
      page = Math.max(0, Math.floor(at / ROWS));
    },
    update(dt) {
      time += dt;
    },
    draw(ctx) {
      const { width, height } = app.size;
      const { panel, back, prev, next, row, cell, nameW } = boxes();
      ctx.fillStyle = '#e8dcef';
      ctx.fillRect(0, 0, width, height);
      drawPanel(ctx, panel, { radius: 30 });
      const { seen, rare, all } = bookCount(app.state);
      drawText(ctx, `Creature book  ${page + 1}/${pages()}`, width / 2, panel.y + 36, { size: 32 });
      drawText(ctx, `Seen ${seen} / ${all}`, width / 2 - 100, panel.y + 72, { size: 22, weight: 700 });
      drawGoldStar(ctx, width / 2 + 14, panel.y + 70, 12);
      drawText(ctx, `Rare ${rare} / ${all}`, width / 2 + 100, panel.y + 72, { size: 22, weight: 700 });
      drawButton(ctx, prev, '‹', { fill: '#ffffff', size: 40 });
      drawButton(ctx, next, '›', { fill: '#ffffff', size: 40 });

      linesOnPage().forEach(({ id }, i) => {
        const line = row(i);
        drawPanel(ctx, line, { fill: i % 2 ? '#fffdf8' : '#fbf3e4', radius: 16, line: 3 });
        const any = isSeen(app.state, id, 1);
        drawText(ctx, any ? stageName({ speciesId: id, stage: 1 }) : '???', line.x + nameW / 2, line.y + line.h / 2, { size: 21, maxWidth: nameW - 16 });
        for (let stage = 1; stage <= LAST_STAGE; stage += 1) {
          const box = cell(i, stage);
          const known = isSeen(app.state, id, stage);
          const star = isRareCaught(app.state, id, stage);
          const picked = chosen?.speciesId === id && chosen?.stage === stage;
          if (picked) drawPanel(ctx, box, { fill: '#fbe7b8', radius: 14, line: 3 });
          const size = Math.min(box.h - 26, box.w - 10);
          drawCreature(ctx, id, stage, {
            x: box.x + box.w / 2, y: box.y + box.h - 22, size, facing: 1, time: time + i + stage, pose: 'idle',
            rare: star, silhouette: !known,
          });
          drawText(ctx, known ? stageName({ speciesId: id, stage }) : '?', box.x + box.w / 2, box.y + box.h - 9, {
            size: 15, weight: 700, maxWidth: box.w - 6, color: known ? INK : '#8a7f98',
          });
          if (star) drawGoldStar(ctx, box.x + box.w - 18, box.y + 18, 12);
        }
      });

      if (chosen) {
        const { quick, special } = attacksOf(chosen);
        drawText(ctx, `${stageName(chosen)}: ${quick.name} and ${special.name}`, width / 2, back.y - 18, { size: 22, maxWidth: panel.w - 40 });
      } else {
        drawText(ctx, 'Tap a creature you have seen to read its powers.', width / 2, back.y - 18, { size: 20, weight: 600, color: '#8a6f86' });
      }
      drawButton(ctx, back, 'Back to camp', { fill: '#b9d6a8' });
    },
    tap(x, y) {
      const { back, prev, next, cell } = boxes();
      if (inBox(x, y, back)) app.go('camp');
      else if (inBox(x, y, prev)) {
        page = (page + pages() - 1) % pages();
        chosen = null;
      } else if (inBox(x, y, next)) {
        page = (page + 1) % pages();
        chosen = null;
      } else {
        linesOnPage().forEach(({ id }, i) => {
          for (let stage = 1; stage <= LAST_STAGE; stage += 1) {
            if (inBox(x, y, cell(i, stage)) && isSeen(app.state, id, stage)) chosen = { speciesId: id, stage };
          }
        });
      }
    },
    leave() {},
  };
}
