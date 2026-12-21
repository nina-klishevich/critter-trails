// Long creature lists shown a page at a time, with an arrow in each top corner of the panel.
// The arrows go round: past the last page comes the first again.

import { drawButton, inBox } from '../render/scene.js';

/** Twelve still fit at a size a finger can tap: two columns of six. */
export const PER_PAGE = 12;

export const pageCount = (count) => Math.max(1, Math.ceil(count / PER_PAGE));
export const pageOf = (index) => Math.max(0, Math.floor(index / PER_PAGE));
/** How many of `count` stand on one page: all of them while they fit on one. */
export const shownPerPage = (count) => Math.min(count, PER_PAGE);

const arrowBoxes = (panel) => ({
  back: { x: panel.x + 10, y: panel.y + 10, w: 58, h: 54 },
  next: { x: panel.x + panel.w - 68, y: panel.y + 10, w: 58, h: 54 },
});

/** A title with the page in it, such as "Your creatures 1/2" when there is more than one. */
export const withPage = (title, page, count) => (pageCount(count) < 2 ? title : `${title} ${page + 1}/${pageCount(count)}`);

/** The two arrows, only when there is more than one page. */
export function drawPageTurn(ctx, panel, count) {
  const pages = pageCount(count);
  if (pages < 2) return;
  const { back, next } = arrowBoxes(panel);
  drawButton(ctx, back, '‹', { fill: '#ffffff', size: 38 });
  drawButton(ctx, next, '›', { fill: '#ffffff', size: 38 });
}

/** The page after a tap on an arrow, or null when the tap missed both. */
export function turnPage(x, y, panel, page, count) {
  const pages = pageCount(count);
  if (pages < 2) return null;
  const { back, next } = arrowBoxes(panel);
  if (inBox(x, y, back)) return (page + pages - 1) % pages;
  if (inBox(x, y, next)) return (page + 1) % pages;
  return null;
}
