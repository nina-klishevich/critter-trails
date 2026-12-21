// Everything on screen except the creatures: areas, trainers, effects, bars,
// and the buttons and panels the screens share.

import { AREAS, getArea } from '../data/areas.js';
import { attacksOf, getSpecies, stageName } from '../data/species.js';
import { LAST_STAGE } from '../core/progress.js';
import { ballShare } from '../core/combat.js';
import { threat } from '../core/world.js';
import { drawFallMarker, drawFalling, drawMark, drawSplash, drawWhirl } from './attacks.js';
import { INK, disc, shape } from './ink.js';
import { drawCreature } from './creature.js';
import { drawChest, drawCrown, drawSky, drawSparkle } from './extras.js';

export { INK };
export const FONT = "ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
/** Side of the drawing box by stage, in world units. */
export const CREATURE_SIZE = { 1: 88, 2: 112, 3: 140, 4: 156, 5: 174 };

/** The same at the height of a giant special. */
export const GIANT_SIZE = { 1: 190, 2: 220, 3: 250, 4: 268, 5: 286 };
const BALL_RADIUS = 40;
const TAG_HEIGHT = 42; // room for the name and health over a trainer's creature

const THEMES = {
  meadow: { ground: '#c3d8a4', patch: '#b4cc94', edge: '#93b081', path: '#efe0bf' },
  forest: { ground: '#a3bf98', patch: '#95b28b', edge: '#6f9078', path: '#dfcdaa' },
  beach: { ground: '#f5e5c3', patch: '#eddab3', edge: '#a9d0d6', path: '#fdf3dd' },
  cave: { ground: '#bcb1cb', patch: '#aea2bf', edge: '#877b9d', path: '#d8cede' },
  snow: { ground: '#e9f0f2', patch: '#d9e5ea', edge: '#b0c9d6', path: '#f8f0e2' },
  embers: { ground: '#e8c4a8', patch: '#ddb496', edge: '#b98672', path: '#f5e0c6' },
};
const THREAT_COLORS = { easy: '#7ab86d', even: '#e9b44c', hard: '#d9675a' };
const TRAINER_LOOKS = [
  { shirt: '#e4938f', hair: '#765a4b', skin: '#edd1b8' }, { shirt: '#7dabd1', hair: '#4b464b', skin: '#b18768' },
  { shirt: '#9ebe71', hair: '#cf9f6a', skin: '#f2dcca' }, { shirt: '#bd9bd6', hair: '#4b464b', skin: '#d3ad8d' },
  { shirt: '#e3bc6c', hair: '#8d5f4e', skin: '#8f6c56' }, { shirt: '#6ebaad', hair: '#e1d198', skin: '#edd1b8' },
  { shirt: '#8e6fb3', hair: '#4b464b', skin: '#e3c2a6' }, // bosses
];

// ---------------------------------------------------------------- shared parts

export function drawText(ctx, text, x, y, { size = 22, color = INK, align = 'center', weight = 800, outline = null, maxWidth } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = size / 4;
    ctx.strokeStyle = outline;
    ctx.strokeText(text, x, y, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth);
}

export function drawPanel(ctx, { x, y, w, h }, { fill = '#fff8ec', radius = 22, line = 5 } = {}) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(radius, h / 2));
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = line;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function drawButton(ctx, box, label, { fill = '#f6d38b', size = 28 } = {}) {
  drawPanel(ctx, { ...box, y: box.y + 6 }, { fill: INK, radius: 26 });
  drawPanel(ctx, box, { fill, radius: 26 });
  drawText(ctx, label, box.x + box.w / 2, box.y + box.h / 2 + 1, { size, maxWidth: box.w - 24 });
}

export const inBox = (x, y, box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

/** opts: { x, y, w, h, value (0..1), color, label } */
export function drawBar(ctx, { x, y, w, h, value, color, label }) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.min(1, Math.max(0, value)), h);
  ctx.restore();
  ctx.lineWidth = Math.max(2, h / 6);
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (label) drawText(ctx, label, x + w / 2, y + h / 2 + 0.5, { size: Math.min(18, h * 0.72), maxWidth: w - 10 });
  ctx.restore();
}

export const healthColor = (share) => (share > 0.5 ? '#8cc07c' : (share > 0.25 && '#ecc25f') || '#dc7a6c');

const shadow = (ctx, x, y, r) => disc(ctx, x, y, r, r * 0.35, 'rgba(79, 59, 53, 0.18)', 0);

// --------------------------------------------------------------------- scenery

// Each is drawn with its foot at (0, 0); r is the radius that blocks the way, time in seconds.
const SCENERY = {
  tree(ctx, r) {
    shape(ctx, [[-r * 0.25, 0], [-r * 0.2, -r * 1.1], [r * 0.2, -r * 1.1], [r * 0.25, 0]], '#b18862');
    disc(ctx, -r * 0.55, -r * 1.4, r * 0.65, r * 0.6, '#76b16f');
    disc(ctx, r * 0.55, -r * 1.4, r * 0.65, r * 0.6, '#76b16f');
    disc(ctx, 0, -r * 1.9, r * 0.85, r * 0.8, '#89c17e');
  },
  pine(ctx, r) {
    shape(ctx, [[-r * 0.2, 0], [-r * 0.2, -r * 0.6], [r * 0.2, -r * 0.6], [r * 0.2, 0]], '#9a7558');
    for (const [level, width, fill] of [[0.5, 1, '#578d69'], [1.2, 0.8, '#5f9c73'], [1.9, 0.58, '#6aac7f']]) {
      shape(ctx, [[-r * width, -r * level], [0, -r * (level + 1.2)], [r * width, -r * level]], fill);
    }
  },
  palm(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.5, -r * 1.2, r * 0.15, -r * 2.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.5;
    ctx.stroke();
    ctx.strokeStyle = '#c29c74';
    ctx.lineWidth = r * 0.32;
    ctx.stroke();
    for (const turn of [-2.7, -2.1, -1, -0.4, 0.3, 2.9]) {
      disc(ctx, r * 0.15 + Math.cos(turn) * r * 0.75, -r * 2.4 + Math.sin(turn) * r * 0.55, r * 0.75, r * 0.22, '#77b784', 4, turn);
    }
  },
  bush(ctx, r) {
    disc(ctx, -r * 0.5, -r * 0.45, r * 0.6, r * 0.55, '#82b87a');
    disc(ctx, r * 0.5, -r * 0.45, r * 0.6, r * 0.55, '#82b87a');
    disc(ctx, 0, -r * 0.7, r * 0.7, r * 0.65, '#93c785');
    for (const [x, y] of [[-0.45, -0.5], [0.1, -0.95], [0.5, -0.4]]) disc(ctx, x * r, y * r, 5, 5, '#f1a1b2', 2);
  },
  rock(ctx, r) {
    shape(ctx, [[-r, 0], [-r * 0.85, -r * 0.7], [-r * 0.2, -r * 1.15], [r * 0.6, -r * 0.9], [r, -r * 0.1], [r * 0.7, r * 0.15]], '#c2c2c6');
    shape(ctx, [[-r * 0.5, -r * 0.65], [-r * 0.15, -r * 0.9], [r * 0.2, -r * 0.75]], '#dcdbde', 0.01);
  },
  mushroom(ctx, r) {
    shape(ctx, [[-r * 0.3, 0], [-r * 0.22, -r * 0.9], [r * 0.22, -r * 0.9], [r * 0.3, 0]], '#fbf0dd');
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.8, r, r * 0.95, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#dd9382';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    for (const [x, y] of [[-0.5, -1.05], [0.05, -1.4], [0.5, -1.1]]) disc(ctx, x * r, y * r, r * 0.14, r * 0.12, '#fbf0dd', 0);
  },
  shell(ctx, r) {
    shape(ctx, [[-r * 0.3, 0], [-r, -r * 0.8], [-r * 0.6, -r * 1.3], [0, -r * 1.5], [r * 0.6, -r * 1.3], [r, -r * 0.8], [r * 0.3, 0]], '#f6c5bb');
    ctx.beginPath();
    for (const x of [-0.5, 0, 0.5]) {
      ctx.moveTo(0, -4);
      ctx.lineTo(x * r, -r * 1.2);
    }
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  stalagmite(ctx, r) {
    shape(ctx, [[-r, 0], [-r * 0.45, -r * 1.3], [-r * 0.2, -r * 0.8], [r * 0.15, -r * 2.2], [r * 0.5, -r * 0.8], [r, 0]], '#877e9b');
  },
  crystal(ctx, r) {
    shape(ctx, [[-r * 0.8, 0], [-r * 0.95, -r * 0.9], [-r * 0.5, -r * 1.3], [-r * 0.15, 0]], '#9ddbda');
    shape(ctx, [[r * 0.2, 0], [r * 0.45, -r * 1.1], [r * 0.85, -r * 0.8], [r * 0.8, 0]], '#ebb7dc');
    shape(ctx, [[-r * 0.35, 0], [-r * 0.35, -r * 1.6], [0, -r * 2.1], [r * 0.35, -r * 1.6], [r * 0.35, 0]], '#bee9e7');
  },
};

Object.assign(SCENERY, {
  snowpine(ctx, r) {
    shape(ctx, [[-r * 0.2, 0], [-r * 0.2, -r * 0.6], [r * 0.2, -r * 0.6], [r * 0.2, 0]], '#a98a72');
    for (const [level, width, fill] of [[0.5, 1, '#86a99b'], [1.2, 0.8, '#93b5a6'], [1.9, 0.58, '#a0c0b1']]) {
      const [foot, top] = [-r * level, -r * (level + 1.2)];
      shape(ctx, [[-r * width, foot], [0, top], [r * width, foot]], fill);
      // Snow on the upper part of each tier, with a wavy hem.
      const w = r * width * 0.62;
      const hem = top + r * 0.74;
      shape(ctx, [[0, top], [w, hem], [w * 0.5, hem - r * 0.1], [w * 0.1, hem + r * 0.08], [-w * 0.4, hem - r * 0.1], [-w, hem]], '#fdfaf4', 2.5);
    }
  },
  snowman(ctx, r) {
    disc(ctx, 0, -r * 0.7, r * 0.95, r * 0.85, '#fdfaf4');
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.75, -r * 1.75);
      ctx.lineTo(side * r * 1.25, -r * 2.15);
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    disc(ctx, 0, -r * 1.75, r * 0.72, r * 0.66, '#fdfaf4');
    disc(ctx, 0, -r * 2.6, r * 0.55, r * 0.52, '#fdfaf4');
    shape(ctx, [[-r * 0.6, -r * 2.25], [r * 0.6, -r * 2.25], [r * 0.52, -r * 1.98], [-r * 0.52, -r * 1.98]], '#dba3a0', 3);
    shape(ctx, [[r * 0.15, -r * 2.05], [r * 0.45, -r * 2.05], [r * 0.5, -r * 1.45], [r * 0.2, -r * 1.45]], '#dba3a0', 3);
    disc(ctx, -r * 0.2, -r * 2.7, 2.6, 3.2, INK, 0);
    disc(ctx, r * 0.2, -r * 2.7, 2.6, 3.2, INK, 0);
    shape(ctx, [[-r * 0.04, -r * 2.58], [r * 0.42, -r * 2.48], [-r * 0.02, -r * 2.42]], '#eaa36c', 2);
    for (const y of [1.85, 1.55]) disc(ctx, 0, -r * y, 2.6, 2.6, INK, 0);
  },
  icepond(ctx, r) {
    disc(ctx, 0, -r * 0.4, r * 1.04, r * 0.9, '#fdfaf4');
    disc(ctx, 0, -r * 0.4, r * 0.86, r * 0.7, '#bcdde6', 3);
    ctx.strokeStyle = '#f3fafa';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [x, y, long] of [[-0.5, -0.5, 0.34], [-0.3, -0.28, 0.2], [0.15, -0.72, 0.36], [0.3, -0.16, 0.28]]) {
      ctx.moveTo(x * r, y * r);
      ctx.lineTo((x + long) * r, (y - long * 0.45) * r);
    }
    ctx.stroke();
  },
  maple(ctx, r) {
    shape(ctx, [[-r * 0.25, 0], [-r * 0.2, -r * 1.1], [r * 0.2, -r * 1.1], [r * 0.25, 0]], '#a98a72');
    disc(ctx, -r * 0.55, -r * 1.4, r * 0.65, r * 0.6, '#dd9275');
    disc(ctx, r * 0.55, -r * 1.4, r * 0.65, r * 0.6, '#dd9275');
    disc(ctx, 0, -r * 1.9, r * 0.85, r * 0.8, '#ecb080');
    for (const [x, y] of [[-0.6, -1.5], [0.15, -2.1], [0.6, -1.35], [-0.2, -1.75]]) disc(ctx, x * r, y * r, 5, 3.5, '#f8dca0', 0, x * 3);
  },
  spring(ctx, r, time) {
    disc(ctx, 0, -r * 0.4, r * 1.04, r * 0.9, '#cdb3a3');
    disc(ctx, 0, -r * 0.4, r * 0.84, r * 0.69, '#a9d8d2', 3);
    ctx.strokeStyle = '#d6f0ea';
    ctx.lineWidth = 4;
    for (const start of [0, 0.5]) {
      const share = (time * 0.25 + start) % 1;
      ctx.save();
      ctx.globalAlpha *= 1 - share;
      ctx.beginPath();
      ctx.ellipse(r * 0.1, -r * 0.35, r * (0.12 + share * 0.55), r * (0.08 + share * 0.42), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const [x, y, size] of [[-0.92, -0.2, 0.2], [0.86, -0.02, 0.23], [0.6, -1.12, 0.17], [-0.5, 0.3, 0.2]]) disc(ctx, x * r, y * r, size * r, size * r * 0.8, '#b79c8e', 3);
    // Steam that rises and fades.
    for (let i = 0; i < 3; i += 1) {
      const share = (time * 0.3 + i / 3) % 1;
      ctx.save();
      ctx.globalAlpha *= Math.sin(share * Math.PI) * 0.6;
      disc(ctx, (i - 1) * r * 0.4 + Math.sin(time * 1.4 + i * 2) * 6, -r * (0.7 + share * 1.1), r * (0.14 + share * 0.14), r * (0.12 + share * 0.1), '#fffaf2', 0);
      ctx.restore();
    }
  },
  lavastone(ctx, r, time) {
    shape(ctx, [[-r, 0], [-r * 0.9, -r * 0.6], [-r * 0.35, -r * 1.1], [r * 0.45, -r * 1.05], [r * 0.95, -r * 0.5], [r, 0], [r * 0.5, r * 0.18], [-r * 0.5, r * 0.18]], '#9a7f7a');
    const warm = Math.sin(time * 2) > 0.2 ? '#f3bf7c' : '#f0b273';
    ctx.strokeStyle = warm;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.85);
    ctx.lineTo(-r * 0.2, -r * 0.5);
    ctx.lineTo(-r * 0.45, -r * 0.15);
    ctx.moveTo(-r * 0.2, -r * 0.5);
    ctx.lineTo(r * 0.3, -r * 0.4);
    ctx.lineTo(r * 0.55, -r * 0.7);
    ctx.stroke();
  },
  lantern(ctx, r, time) {
    const glow = 0.28 + Math.sin(time * 2.2) * 0.05;
    ctx.save();
    ctx.globalAlpha *= glow;
    disc(ctx, 0, -r * 2.6, r * 2.3, r * 2.3, '#fff0b8', 0);
    ctx.restore();
    shape(ctx, [[-r * 0.7, 0], [-r * 0.5, -r * 0.4], [r * 0.5, -r * 0.4], [r * 0.7, 0]], '#b79c8e');
    shape(ctx, [[-r * 0.16, -r * 0.4], [-r * 0.16, -r * 1.8], [r * 0.16, -r * 1.8], [r * 0.16, -r * 0.4]], '#a98a72');
    shape(ctx, [[-r * 0.6, -r * 1.8], [-r * 0.72, -r * 3.1], [r * 0.72, -r * 3.1], [r * 0.6, -r * 1.8]], '#fbe3a4');
    disc(ctx, 0, -r * 2.35, r * 0.24, r * 0.38, '#f0a877', 2);
    shape(ctx, [[-r, -r * 3.05], [0, -r * 3.9], [r, -r * 3.05]], '#c98873');
  },
});
/** These lie flat on the ground and cast no shadow. */
const FLAT = ['icepond', 'spring'];

function drawGround(ctx, area, view) {
  const theme = THEMES[area.id];
  ctx.fillStyle = theme.edge;
  ctx.fillRect(view.x, view.y, view.width, view.height);
  ctx.beginPath();
  ctx.roundRect(0, 0, area.width, area.height, 60);
  ctx.fillStyle = theme.ground;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Paths join the camp with every exit.
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.path;
  ctx.lineWidth = 78;
  for (const exit of area.exits) {
    ctx.beginPath();
    ctx.moveTo(area.camp.x, area.camp.y);
    ctx.quadraticCurveTo((area.camp.x + exit.x) / 2, exit.y, exit.x, exit.y);
    ctx.stroke();
  }

  // Tufts, flowers and pebbles on a fixed, uneven grid.
  for (let row = 0; row * 130 < area.height; row += 1) {
    for (let column = 0; column * 150 < area.width; column += 1) {
      const jitter = Math.sin(row * 12.9 + column * 78.2) * 43758.5;
      const x = column * 150 + 40 + (jitter - Math.floor(jitter)) * 80;
      const y = row * 130 + 50 + ((column * 37 + row * 19) % 50);
      if (x < view.x - 50 || x > view.x + view.width + 50 || y < view.y - 50 || y > view.y + view.height + 50) continue;
      if (x > area.width - 40 || y > area.height - 40) continue;
      disc(ctx, x, y, 26, 10, theme.patch, 0);
      if (area.id === 'snow' && (row + column) % 3 === 0) star(ctx, x, y - 4, 7, '#ffffff', 0.01);
      if (area.id === 'embers' && (row + column) % 3 === 0) disc(ctx, x + 6, y - 3, 8, 4.5, ['#dd9275', '#f0c183', '#d9a08c'][(row * 2 + column) % 3], 2, column + row);
      if (area.id === 'meadow' && (row + column) % 3 === 0) {
        disc(ctx, x, y - 6, 7, 7, ['#ffffff', '#f6d38b', '#f5b8c9'][(row * 2 + column) % 3], 2);
        disc(ctx, x, y - 6, 2.5, 2.5, '#e1ac6d', 0);
      }
    }
  }
}

function drawCamp(ctx, { x, y, r }, time) {
  disc(ctx, x, y, r, r * 0.92, '#fdf0d3', 6);
  ctx.setLineDash([16, 14]);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#e1b479';
  ctx.beginPath();
  ctx.ellipse(x, y, r - 14, r * 0.92 - 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Tent
  shape(ctx, [[x - 92, y - 22], [x - 40, y - 108], [x + 12, y - 22]], '#efa890', 5);
  shape(ctx, [[x - 58, y - 22], [x - 40, y - 74], [x - 22, y - 22]], '#8e6163', 4);
  // Campfire
  shape(ctx, [[x + 42, y - 18], [x + 88, y - 30], [x + 90, y - 22], [x + 44, y - 10]], '#b18862', 3);
  const flicker = Math.sin(time * 9) * 5;
  shape(ctx, [[x + 50, y - 24], [x + 58, y - 50], [x + 66, y - 66 - flicker], [x + 76, y - 48], [x + 82, y - 26]], '#eab76d', 3);
  shape(ctx, [[x + 59, y - 25], [x + 66, y - 44 - flicker / 2], [x + 73, y - 26]], '#f5e9b6', 1);
  drawText(ctx, 'Camp', x, y - r - 16, { size: 24, outline: '#ffffff' });
}

function star(ctx, x, y, r, fill, line = r / 4.5) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const reach = i % 2 ? r * 0.48 : r;
    points.push([x + Math.sin((i * Math.PI) / 5) * reach, y - Math.cos((i * Math.PI) / 5) * reach]);
  }
  shape(ctx, points, fill, line);
}

/** A row of stars, one for each area there is, `count` of them lit, centred on x. */
export function drawStars(ctx, count, x, y, r = 10, fill = '#f6d38b') {
  for (let i = 0; i < AREAS.length; i += 1) star(ctx, x + (i - (AREAS.length - 1) / 2) * r * 2.3, y, r, i < count ? fill : '#e6dcd0');
}

function drawExit(ctx, area, exit, time) {
  const next = getArea(exit.to);
  const pulse = 1 + Math.sin(time * 3) * 0.04;
  disc(ctx, exit.x, exit.y, exit.r * pulse, exit.r * 0.8 * pulse, THEMES[next.id].ground, 6);
  disc(ctx, exit.x, exit.y, exit.r * 0.68 * pulse, exit.r * 0.5 * pulse, THEMES[next.id].edge, 4);
  // The sign stands towards the middle of the area so that it is never cut off.
  const x = Math.min(area.width - 105, Math.max(105, exit.x));
  const y = exit.y > area.height / 2 ? exit.y - 165 : exit.y + 145;
  drawPanel(ctx, { x: x - 85, y: y - 38, w: 170, h: 76 }, { fill: '#e9d1ab', radius: 14 });
  drawText(ctx, next.name, x, y - 13, { size: 25 });
  drawStars(ctx, next.strength, x, y + 17, 10);
}

// ------------------------------------------------------------ people and fights

function drawTrainer(ctx, trainer, time) {
  const { shirt, hair, skin } = TRAINER_LOOKS[trainer.look % TRAINER_LOOKS.length];
  const step = trainer.moving ? Math.sin(time * 12) * 6 : 0;
  ctx.save();
  ctx.translate(trainer.x, trainer.y);
  if (trainer.state === 'leaving') ctx.globalAlpha = Math.min(1, Math.max(0, trainer.timer));
  shadow(ctx, 0, 0, 20);
  disc(ctx, -8, -5 - Math.max(0, step), 8, 6, '#6b6c7d', 3);
  disc(ctx, 8, -5 - Math.max(0, -step), 8, 6, '#6b6c7d', 3);
  disc(ctx, 0, -25, 17, 20, shirt);
  disc(ctx, 0, -56, 18, 18, skin);
  ctx.beginPath();
  ctx.arc(0, -59, 18.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.stroke();
  const look = trainer.fighter.x >= trainer.x ? 5 : -5;
  disc(ctx, look - 5, -52, 2, 3, INK, 0);
  disc(ctx, look + 5, -52, 2, 3, INK, 0);
  if (trainer.boss) drawCrown(ctx, 0, -76);
  ctx.restore();
}

function poseOf(fighter, resting) {
  if (fighter.fainted) return 'faint';
  if (fighter.hurtTime > 0) return 'hurt';
  if (fighter.attackTime > 0) return 'attack';
  return fighter.moving ? 'walk' : resting;
}

const BESIDE = 0.84; // a dive ends a little short of the place, so that whom it hits stays in sight
/**
 * A creature in a dive, or null: { x, y, share, height }, the place it dives at, how far it is
 * on its way there (0..1) and how high above the ground. For drawing only: in the rules it stays put.
 */
function diving(fighter) {
  if (fighter.fainted) return null;
  const fall = fighter.falls.find(({ style }) => style === 'dive');
  if (fall) {
    const share = 1 - fall.time / fall.total;
    return { x: fall.x, y: fall.y, share: share * share * BESIDE, height: Math.sin(Math.PI * share ** 0.75) * 150 };
  }
  const mark = fighter.marks.find(({ style }) => style === 'dive');
  if (!mark) return null;
  const back = Math.min(1, Math.max(0, mark.age - 0.25) / 0.75);
  return { x: mark.atX, y: mark.atY, share: (1 - back * back * (3 - 2 * back)) * BESIDE, height: Math.sin(Math.PI * back) * 46 };
}

/**
 * Where and how big a fighter is drawn: { x, y, size }, its feet at (x, y). Only a giant special
 * or a dive changes it: the creature swells, and near an edge it leans inwards to stay whole and
 * clear of the bars; or it flies to the place and back. `view.clearTop` is how much of the top of
 * the screen the bars take.
 */
function drawnAt(fighter, view, above = 0) {
  const { x, y, stage, growth } = fighter;
  const normal = CREATURE_SIZE[stage];
  const dive = diving(fighter);
  if (dive) {
    const ground = { x: x + (dive.x - x) * dive.share, y: y + (dive.y - y) * dive.share };
    return { x: ground.x, y: ground.y - dive.height, size: normal, height: dive.height };
  }
  if (growth === 0) return { x, y, size: normal };
  const giant = GIANT_SIZE[stage];
  const eased = growth * growth * (3 - 2 * growth);
  const half = giant / 2 + 6;
  const wholeX = Math.max(view.x + half, Math.min(view.x + view.width - half, x));
  const wholeY = Math.max(view.y + (view.clearTop ?? 0) + above + giant + 6, Math.min(view.y + view.height - 12, y));
  return { x: x + (wholeX - x) * eased, y: y + (wholeY - y) * eased, size: normal + (giant - normal) * eased };
}

/** The middle of the ball a giant holds in front of itself. */
const heldBall = (fighter, { x, y, size }) => ({ x: x + fighter.facing * size * 0.4, y: y - size * 0.42 });

function waterBall(ctx, x, y, r, time) {
  const wobble = Math.sin(time * 14) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  disc(ctx, 0, 0, r * (1 + wobble), r * (1 - wobble), '#7ebdde');
  ctx.beginPath();
  ctx.ellipse(0, r * 0.22, r * 0.72, r * 0.52, 0, 0.25, Math.PI - 0.25);
  ctx.lineWidth = r * 0.16;
  ctx.strokeStyle = '#629dc6';
  ctx.stroke();
  disc(ctx, -r * 0.34, -r * 0.4, r * 0.27, r * 0.18, '#ffffff', 0, -0.6);
  for (const [bx, by, size] of [[0.35, -0.15, 0.13], [0.1, 0.3, 0.1], [-0.35, 0.12, 0.08]]) {
    disc(ctx, bx * r, (by + Math.sin(time * 5 + bx * 9) * 0.06) * r, size * r, size * r, '#d8eef4', 0);
  }
  ctx.restore();
}

function drawFighter(ctx, fighter, view, time, { resting = 'idle', alpha = 1, above = 0 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const at = drawnAt(fighter, view, above);
  const { x, y, size } = at;
  shadow(ctx, x, y + (at.height ?? 0), size * 0.36);
  drawCreature(ctx, fighter.speciesId, fighter.stage, {
    x, y, size, facing: fighter.facing, time: fighter.fainted ? fighter.faintTime : time, pose: poseOf(fighter, resting), rare: fighter.rare,
  });
  if (fighter.rare && !fighter.fainted) drawSparkle(ctx, x, y, size, time);
  const ball = ballShare(fighter);
  if (ball > 0) {
    const held = heldBall(fighter, at);
    waterBall(ctx, held.x, held.y, BALL_RADIUS * (0.2 + 0.8 * ball), time);
  }
  ctx.restore();
}

function drawShots(ctx, fighter, view, time, above = 0) {
  const { type } = getSpecies(fighter.speciesId);
  const { color, giant, style } = attacksOf(fighter).special;
  for (const shot of fighter.shots) {
    if (giant) {
      // It leaves the giant's hands and soon joins its true path.
      const held = heldBall(fighter, drawnAt(fighter, view, above));
      const left = Math.max(0, 1 - shot.travelled / 120);
      for (let i = 3; i > 0; i -= 1) {
        if (shot.travelled < i * 34) continue;
        disc(ctx, shot.x - shot.vx * 0.066 * i, shot.y - 32 - shot.vy * 0.066 * i + i * 4, 13 - i * 3, 13 - i * 3, '#aedbee', 2);
      }
      waterBall(ctx, shot.x + (held.x - shot.x) * left, shot.y - 32 + (held.y - shot.y + 32) * left, BALL_RADIUS, time);
      continue;
    }
    if (style === 'whirl') {
      drawWhirl(ctx, shot, time, attacksOf(fighter).special.tint);
      continue;
    }
    const y = shot.y - 32;
    for (let i = 3; i > 0; i -= 1) {
      ctx.globalAlpha = 0.5 - i * 0.12;
      disc(ctx, shot.x - shot.vx * 0.03 * i, y - shot.vy * 0.03 * i, 18 - i * 3, 18 - i * 3, color, 0);
    }
    ctx.globalAlpha = 1;
    if (['spark', 'frost', 'fire', 'mind'].includes(type)) {
      ctx.save();
      ctx.translate(shot.x, y);
      ctx.rotate(time * 8);
      star(ctx, 0, 0, 25, color);
      ctx.restore();
    } else disc(ctx, shot.x, y, 20, 20, color);
    disc(ctx, shot.x, y, 8, 8, '#ffffff', 0);
  }
}

/** Where things will fall, on the ground under every creature. */
function drawFallMarkers(ctx, fighters) {
  for (const one of fighters) for (const fall of one.falls) drawFallMarker(ctx, fall);
}

/** Everything attacks leave in the air, over every creature. Returns what covers an enemy it hit. */
function drawAttacks(ctx, fighters, view, time) {
  for (const one of fighters) {
    const { x, y, size } = drawnAt(one, view);
    const body = { x, y, size, facing: one.facing };
    for (const fall of one.falls) drawFalling(ctx, fall, view, time);
    for (const mark of one.marks) drawMark(ctx, mark, body, view, time);
    for (const splash of one.splashes) drawSplash(ctx, splash);
  }
  return fighters.flatMap((one) => [...one.splashes, ...one.marks]);
}

/** Giants stand behind everyone near them, so that they never hide whom they fight. */
const depth = (fighter, others) => (fighter.growth > 0
  ? Math.min(fighter.y, ...others.filter((one) => Math.hypot(one.x - fighter.x, one.y - fighter.y) < GIANT_SIZE[fighter.stage] * 1.4).map((one) => one.y)) - 1
  : fighter.y);

function drawEffects(ctx, effects, marks = []) {
  for (const { x, y, damage, big, age, life } of effects) {
    const share = age / life;
    ctx.globalAlpha = 1 - share;
    const marked = marks.some((one) => one.x === x && one.y === y); // the attack's own look is sign enough
    if (share < 0.45 && !marked) star(ctx, x, y - 38, (big ? 42 : 28) * (0.6 + share), big ? '#eab76d' : '#f5ecba');
    drawText(ctx, String(damage), x, y - 78 - share * 46, { size: big ? 36 : 26, color: big ? '#b9493a' : INK, outline: '#ffffff' });
  }
  ctx.globalAlpha = 1;
}

/** Name, strength and, in a fight, health over a trainer's creature. */
function drawTag(ctx, world, trainer, view, time) {
  const { fighter } = trainer;
  const { x, y, size } = drawnAt(fighter, view, TAG_HEIGHT);
  const top = y - size - 14;
  if (trainer.state === 'leaving') return;
  if (trainer.state === 'fight') {
    const share = fighter.hp / fighter.maxHp;
    drawText(ctx, stageName(fighter), x, top - 14, { size: 19, outline: '#ffffff' });
    drawBar(ctx, { x: x - 52, y: top - 2, w: 104, h: 14, value: share, color: healthColor(share) });
    return;
  }
  drawStars(ctx, trainer.strength, fighter.x, top, 9, THREAT_COLORS[threat(world, trainer)]);
  if (trainer.boss) drawText(ctx, `Boss ${trainer.name}`, fighter.x, top - 26, { size: 20, color: '#7d5aa6', outline: '#ffffff' });
  if (trainer.state === 'alert') {
    const jump = Math.abs(Math.sin(time * 10)) * 8;
    // Near the top of the screen it drops clear of the panels, so the warning is always seen.
    drawText(ctx, '!', fighter.x, Math.max(view.y + 130, top - 42) - jump, { size: 60, color: '#d8503f', outline: '#ffffff' });
  }
}

/** `view`: { x, y, width, height, clearTop? }, the part of the world on screen; its top left lands on (0, 0). */
export function drawWorld(ctx, world, view, time) {
  const { area, player } = world;
  ctx.save();
  ctx.translate(-view.x, -view.y);
  drawGround(ctx, area, view);
  for (const exit of area.exits) drawExit(ctx, area, exit, time);
  drawCamp(ctx, area.camp, time);
  const fighters = [player, ...world.trainers.map((one) => one.fighter)];
  drawFallMarkers(ctx, fighters);

  const items = area.obstacles.map((one) => ({
    x: one.x,
    y: one.y + one.r * 0.4,
    draw() {
      ctx.save();
      ctx.translate(one.x, one.y + one.r * 0.4);
      if (!FLAT.includes(one.kind)) shadow(ctx, 0, 0, one.r * 1.05);
      SCENERY[one.kind](ctx, one.r, time);
      ctx.restore();
    },
  }));
  for (const chest of world.chests ?? []) items.push({ x: chest.x, y: chest.y, draw: () => drawChest(ctx, chest.x, chest.y, chest.open, time) });
  for (const trainer of world.trainers) {
    const alpha = trainer.state === 'leaving' ? Math.min(1, Math.max(0, trainer.timer - 1)) : 1;
    items.push({ x: trainer.x, y: trainer.y, draw: () => drawTrainer(ctx, trainer, time) });
    items.push({
      x: trainer.fighter.x,
      y: depth(trainer.fighter, [player]),
      draw: () => drawFighter(ctx, trainer.fighter, view, time + trainer.id, { alpha, above: TAG_HEIGHT }),
    });
  }
  items.push({ x: player.x, y: depth(player, world.trainers.map((one) => one.fighter)), draw: () => drawFighter(ctx, player, view, time, { resting: world.playerMood ?? 'idle' }) });
  items
    .filter(({ x, y }) => x > view.x - 160 && x < view.x + view.width + 160 && y > view.y - 60 && y < view.y + view.height + 200)
    .sort((a, b) => a.y - b.y)
    .forEach((item) => item.draw());

  for (const trainer of world.trainers) {
    drawShots(ctx, trainer.fighter, view, time, TAG_HEIGHT);
    drawTag(ctx, world, trainer, view, time);
  }
  drawShots(ctx, player, view, time);
  drawEffects(ctx, world.effects, drawAttacks(ctx, fighters, view, time));
  ctx.restore();
  drawSky(ctx, world, view, time);
}

/**
 * The two-player arena. `arena`: { width, height, fighters: [Fighter], effects?: same as in the world,
 * obstacles?: same as in an area }. `view` as in `drawWorld`.
 */
export function drawArena(ctx, arena, view, time) {
  ctx.save();
  ctx.translate(-view.x, -view.y);
  ctx.fillStyle = '#a9cad6';
  ctx.fillRect(view.x, view.y, view.width, view.height);
  ctx.beginPath();
  ctx.roundRect(0, 0, arena.width, arena.height, 70);
  ctx.fillStyle = '#f7e6c4';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const x = arena.width / 2;
  const y = arena.height / 2;
  ctx.strokeStyle = '#e8c795';
  ctx.beginPath();
  ctx.ellipse(x, y, 120, 90, 0, 0, Math.PI * 2);
  ctx.moveTo(x, 8);
  ctx.lineTo(x, arena.height - 8);
  ctx.stroke();
  for (const one of arena.obstacles ?? []) {
    ctx.save();
    ctx.translate(one.x, one.y + one.r * 0.4);
    SCENERY[one.kind](ctx, one.r, time);
    ctx.restore();
  }
  const { fighters } = arena;
  drawFallMarkers(ctx, fighters);
  const depths = new Map(fighters.map((fighter) => [fighter, depth(fighter, fighters.filter((one) => one !== fighter))]));
  for (const fighter of [...fighters].sort((a, b) => depths.get(a) - depths.get(b))) drawFighter(ctx, fighter, view, time);
  for (const fighter of fighters) drawShots(ctx, fighter, view, time);
  drawEffects(ctx, arena.effects ?? [], drawAttacks(ctx, fighters, view, time));
  ctx.restore();
}

/** One dot per stage, showing how far a creature has evolved, starting at x. */
export function drawStageDots(ctx, stage, x, y, r = 7) {
  for (let i = 0; i < LAST_STAGE; i += 1) disc(ctx, x + i * r * 2.6, y, r, r, i < stage ? '#ebae73' : '#ffffff', 3);
}
