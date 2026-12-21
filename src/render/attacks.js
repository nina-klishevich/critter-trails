// How attacks look that are neither a plain touch nor a plain flying special:
// water spurts, claws, rocks, a roar with falling water, a storm, and the fires of the owls.
//
// A fall (see `falls` in core/combat.js) shows a circle on the ground exactly as wide as the
// place where it hits. A mark (see `marks`) is what an attack leaves; its `age` runs 0..1.

import { INK, disc, shape } from './ink.js';
import { tint as shade } from './creatures/kit.js';

const WATER = '#7ebdde';
const FOAM = '#c1e4f1';
const CLOUD = '#999cb1';
const FIRE = '#ee8f5a';
const GLOW = '#fbdc92';
const CLOUD_HEIGHT = 205; // over the ground
// Where the single pieces of a fall come down, as shares of its radius, and how far behind
// the first one each starts. All reach the ground together.
const BLOBS = [[0, 0.1, 25, 0.2], [-0.6, -0.3, 20, 0], [0.58, -0.36, 21, 0.35], [-0.4, 0.55, 19, 0.5], [0.5, 0.5, 20, 0.1]];
const ROCKS = [[0, 0.15, 17, 0.1], [-0.55, -0.1, 13, 0.4], [0.5, -0.25, 14, 0], [0.15, 0.65, 11, 0.6]];

const clamp = (value) => Math.min(1, Math.max(0, value));

function line(ctx, points, width, color) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** Where a fall will land: drawn under the creatures, filling up until it does. */
export function drawFallMarker(ctx, { style, tint, x, y, radius, time, total }) {
  const share = 1 - time / total;
  ctx.save();
  disc(ctx, x, y, radius, radius, 'rgba(79, 59, 53, 0.2)', 0);
  disc(ctx, x, y, radius * share, radius * share, 'rgba(79, 59, 53, 0.24)', 0);
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius, 0, 0, Math.PI * 2);
  ctx.setLineDash([13, 9]);
  ctx.lineWidth = 5;
  ctx.strokeStyle = tint ? shade(tint, -0.4) : { rocks: '#9a795c', downpour: '#5091bf', embers: '#c4694a', dive: '#b9553f', sun: '#cf9440', storm: '#7d72af' }[style];
  ctx.stroke();
  ctx.restore();
}

function waterBlob(ctx, x, y, r, fill = WATER) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.9);
  ctx.bezierCurveTo(x + r * 0.5, y - r, x + r, y - r * 0.5, x + r, y);
  ctx.arc(x, y, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.5, y - r, x, y - r * 1.9);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.stroke();
  disc(ctx, x - r * 0.35, y - r * 0.15, r * 0.24, r * 0.34, '#ffffff', 0, 0.4);
}

/** A ball of fire with a pale heart, its flame streaming back against the direction it flies in. */
function ember(ctx, x, y, r, dx, dy, time = 0, fire = FIRE) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  const tail = r * (2.3 + Math.sin(time * 30 + r) * 0.25);
  ctx.beginPath();
  ctx.moveTo(-tail, 0);
  ctx.quadraticCurveTo(-r * 0.7, -r * 0.9, 0, -r);
  ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  ctx.quadraticCurveTo(-r * 0.7, r * 0.9, -tail, 0);
  ctx.closePath();
  ctx.fillStyle = fire;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.stroke();
  disc(ctx, r * 0.1, 0, r * 0.55, r * 0.5, fire === FIRE ? GLOW : shade(fire, 0.55), 0);
  ctx.restore();
}

/** Small flames standing in a ring where fire has landed; `age` is 0..1. */
function burst(ctx, x, y, age, reach) {
  disc(ctx, x, y, reach * (0.45 + age * 0.6), reach * (0.2 + age * 0.26), 'rgba(251, 220, 146, 0.6)', 0);
  for (let i = 0; i < 8; i += 1) {
    const turn = (i / 8) * Math.PI * 2 + 0.3;
    const far = reach * (0.35 + age * 0.6);
    const tall = (i % 2 ? 30 : 22) * Math.sin(Math.min(1, age * 1.15 + 0.12) * Math.PI);
    if (tall > 3) flame(ctx, x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.45, tall);
  }
}

function flame(ctx, x, y, tall) {
  const w = tall * 0.36;
  ctx.beginPath();
  ctx.moveTo(x, y - tall);
  ctx.quadraticCurveTo(x + w * 1.6, y - tall * 0.3, x + w * 0.7, y);
  ctx.lineTo(x - w * 0.7, y);
  ctx.quadraticCurveTo(x - w * 1.6, y - tall * 0.3, x, y - tall);
  ctx.closePath();
  ctx.fillStyle = FIRE;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.stroke();
  disc(ctx, x, y - tall * 0.26, w * 0.5, tall * 0.2, GLOW, 0);
}

/** The flying fire tornado: stacked rings, wider to the top, that sway as they turn. */
export function drawWhirl(ctx, { x, y, travelled }, time, tint = null) {
  const [fire, glow] = tint ? [tint, shade(tint, 0.55)] : [FIRE, GLOW];
  const grown = Math.min(1, 0.45 + travelled / 160);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(grown, grown);
  disc(ctx, 0, 2, 26, 9, 'rgba(79, 59, 53, 0.2)', 0);
  for (let i = 0; i < 6; i += 1) {
    const sway = Math.sin(time * 13 + i * 0.9) * (3 + i);
    const [rx, ry] = [11 + i * 5.5, 6 + i * 1.7];
    disc(ctx, sway, -7 - i * 14, rx, ry, i % 2 ? glow : fire, 3.5);
    // A streak that runs round the front of the ring.
    const at = (time * 2.2 + i * 0.31) % 1;
    disc(ctx, sway + (at - 0.5) * rx * 1.5, -5 - i * 14, rx * 0.2, ry * 0.3, '#fff6dc', 0);
  }
  for (let i = 0; i < 4; i += 1) {
    const turn = time * 8 + (i * Math.PI) / 2;
    disc(ctx, Math.cos(turn) * 42, -44 - i * 10 + Math.sin(turn) * 9, 4.5, 4.5, i % 2 ? glow : fire, 2.5);
  }
  ctx.restore();
}

/** A small sun with turning rays, hanging at (x, y). */
function smallSun(ctx, x, y, r, time, tint = null) {
  const [ray, face, shine] = tint ? [shade(tint, -0.12), tint, shade(tint, 0.6)] : [FIRE, '#f7cf7c', '#fff0c0'];
  ctx.save();
  ctx.translate(x, y);
  disc(ctx, 0, 0, r * 2, r * 2, 'rgba(251, 220, 146, 0.35)', 0);
  ctx.rotate(time * 1.2);
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    shape(ctx, [[-r * 0.3, -r * 0.9], [0, -r * 1.55], [r * 0.3, -r * 0.9]], ray, 3);
  }
  disc(ctx, 0, 0, r, r, face, 4);
  disc(ctx, -r * 0.25, -r * 0.25, r * 0.4, r * 0.34, shine, 0);
  ctx.restore();
}

function rock(ctx, x, y, r, turn, fill = '#bc9f82') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  shape(ctx, [[-r, r * 0.2], [-r * 0.7, -r * 0.7], [r * 0.1, -r], [r * 0.9, -r * 0.45], [r, r * 0.35], [r * 0.2, r * 0.95], [-r * 0.6, r * 0.8]], fill, 3.5);
  shape(ctx, [[-r * 0.5, -r * 0.45], [r * 0.05, -r * 0.7], [r * 0.4, -r * 0.35], [-r * 0.1, -r * 0.1]], fill === '#bc9f82' ? '#dac2a5' : shade(fill, 0.4), 0.01);
  ctx.restore();
}

/** The cloud hangs lower near the top of the screen, but never so low that it hides who is under it. */
const cloudAt = (y, view) => Math.min(y - 135, Math.max(view.y + 40, y - CLOUD_HEIGHT));

function cloud(ctx, x, y, size, fill = CLOUD) {
  const puffs = [[-50, 6, 30, 22], [50, 6, 30, 22], [-22, -12, 32, 27], [24, -14, 34, 28], [0, 10, 44, 22]];
  for (const edge of [8, 0]) {
    for (const [px, py, rx, ry] of puffs) disc(ctx, x + px * size, y + py * size, rx * size, ry * size, fill, edge);
  }
  disc(ctx, x + 16 * size, y - 22 * size, 18 * size, 9 * size, '#b7bacc', 0, 0.2);
}

function rain(ctx, x, top, bottom, radius, time) {
  for (let i = 0; i < 22; i += 1) {
    const at = x + (((i * 5) % 22) / 21 - 0.5) * radius * 1.8;
    const floor = bottom + (((i * 3) % 7) / 6 - 0.5) * radius;
    const share = (time * 2.6 + i * 0.37) % 1;
    const y = top + (floor - top) * share;
    line(ctx, [[at, y], [at - 4, Math.min(floor, y + 24)]], 6, INK);
    line(ctx, [[at, y], [at - 4, Math.min(floor, y + 24)]], 3, '#aed6ee');
  }
}

function bolt(ctx, fromX, fromY, x, y) {
  const at = (share, side) => [fromX + (x - fromX) * share + side, fromY + (y - fromY) * share];
  const points = [at(0, -2), at(0.34, -26), at(0.4, -6), at(0.7, -24), at(1, 0), at(0.66, 4), at(0.6, -9), at(0.36, 16), at(0.28, -2), at(0, 22)];
  shape(ctx, points, '#ecd778', 4);
}

/** The pieces on their way down, over the creatures. `view` as in `drawWorld`. */
export function drawFalling(ctx, { style, tint, x, y, radius, time: left, total }, view, time) {
  const share = clamp(1 - left / total);
  ctx.save();
  if (style === 'storm') {
    const top = cloudAt(y, view);
    ctx.globalAlpha = clamp(share * 4);
    if (share > 0.2) rain(ctx, x, top + 20, y, radius, time);
    cloud(ctx, x, top, 0.55 + 0.45 * clamp(share * 3), tint ? shade(tint, -0.25) : CLOUD);
  } else if (style === 'sun') {
    smallSun(ctx, x, cloudAt(y, view) + 10, 8 + 26 * clamp(share * 1.6), time, tint);
  } else if (style === 'embers') {
    for (const [dx, dy, r, late] of ROCKS) {
      const above = (1 - share ** 1.4) * 200 * (1 + late * 0.5);
      ember(ctx, x + dx * radius - above * 0.35, y + dy * radius - above - r * 0.6, r * 0.8, 0.35, 1, time, tint ?? FIRE);
    }
  } else if (style !== 'dive') { // a dive is the creature itself, see `drawnAt` in scene.js
    const [pieces, height] = style === 'rocks' ? [ROCKS, 190] : [BLOBS, 330];
    for (const [dx, dy, r, late] of pieces) {
      const above = (1 - share ** 1.4) * height * (1 + late * 0.5);
      const [px, py] = [x + dx * radius, y + dy * radius - above - r * 0.6];
      if (style === 'rocks') rock(ctx, px, py, r, time * 7 + dx * 9, tint ?? '#bc9f82');
      else waterBlob(ctx, px, py, r, tint ?? WATER);
    }
  }
  ctx.restore();
}

// Each takes (ctx, mark, body, view, time); `body` is the attacker as drawn: { x, y, size, facing }.
const MARKS = {
  jet(ctx, { x, y, age }, body) {
    const from = [body.x + body.facing * body.size * 0.28, body.y - body.size * 0.36];
    const to = [x, y - 30];
    const [head, tail] = [clamp(age * 3.2), clamp((age - 0.6) * 2.5)];
    const at = (share) => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share - Math.sin(share * Math.PI) * 9];
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const across = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long];
    // Thin at the mouth, wide and ruffled where it arrives.
    const steps = Array.from({ length: 13 }, (_, i) => i / 12);
    const edge = (side, width) => steps.map((step) => {
      const share = tail + (head - tail) * step;
      const [px, py] = at(share);
      const half = (4 + share * 10 + Math.sin(share * 17 - age * 26 + side) * 2.2) * width * side;
      return [px + across[0] * half, py + across[1] * half];
    });
    shape(ctx, [...edge(1, 1), ...edge(-1, 1).reverse()], WATER);
    shape(ctx, [...edge(1, 0.4), ...edge(-1, 0.4).reverse()], '#e3f3f6', 0.01);
    if (head < 1) return;
    for (let i = 0; i < 7; i += 1) {
      const turn = (i / 7) * Math.PI * 2 + 0.4;
      const far = 12 + (age - 0.3) * 62;
      const r = 8 * (1 - age * 0.6);
      disc(ctx, to[0] + Math.cos(turn) * far, to[1] + Math.sin(turn) * far * 0.8, r, r, i % 2 ? WATER : FOAM, 3);
    }
  },

  fireballs(ctx, { x, y, age }, body, view, time) {
    const from = [body.x + body.facing * body.size * 0.28, body.y - body.size * 0.36];
    const [dx, dy] = [x - from[0], y - 32 - from[1]];
    for (const [late, side] of [[0, -11], [0.16, 10], [0.32, 0]]) {
      const share = clamp((age - late) / 0.42);
      if (share <= 0) continue;
      if (share < 1) {
        const lift = side * Math.sin(share * Math.PI);
        ember(ctx, from[0] + dx * share, from[1] + dy * share + lift, 10, dx, dy, time);
        continue;
      }
      const puff = clamp((age - late - 0.42) / 0.26);
      ctx.globalAlpha = 1 - puff;
      for (let i = 0; i < 5; i += 1) {
        const turn = (i / 5) * Math.PI * 2 + late * 9;
        disc(ctx, x + Math.cos(turn) * (8 + puff * 28), y - 32 + side * 0.6 + Math.sin(turn) * (8 + puff * 24), 7 * (1 - puff * 0.5), 7 * (1 - puff * 0.5), i % 2 ? GLOW : FIRE, 2.5);
      }
      ctx.globalAlpha = 1;
    }
  },

  wings(ctx, { x, y, age }, { x: fromX, facing }) {
    const side = Math.sign(x - fromX) || facing;
    ctx.globalAlpha = clamp((1 - age) * 2.5);
    ctx.translate(x, y - 34);
    ctx.scale(side, 1);
    // Two crescents of fire, one after the other, sweeping through.
    for (const [late, tip] of [[0, -0.28], [0.25, 0.28]]) {
      const share = clamp((age - late) / 0.6);
      if (share <= 0) continue;
      ctx.save();
      ctx.translate(-46 + share * 62, tip * 30);
      ctx.rotate(tip);
      for (const [size, fill, width] of [[1, FIRE, 3.5], [0.6, GLOW, 0.01]]) {
        ctx.beginPath();
        ctx.moveTo(-8 * size, -46 * size);
        ctx.quadraticCurveTo(44 * size, 0, -8 * size, 46 * size);
        ctx.quadraticCurveTo(14 * size, 0, -8 * size, -46 * size);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = INK;
        if (width > 1) ctx.stroke();
      }
      ctx.restore();
    }
  },

  embers(ctx, { atX, atY, age }) {
    ctx.globalAlpha = clamp((1 - age) * 2);
    burst(ctx, atX, atY + 4, age, 52);
  },

  dive(ctx, { atX, atY, age }) {
    ctx.globalAlpha = clamp((1 - age) * 2);
    ctx.beginPath();
    ctx.ellipse(atX, atY, 30 + age * 62, 15 + age * 34, 0, 0, Math.PI * 2);
    ctx.lineWidth = 10 * (1 - age) + 1;
    ctx.strokeStyle = GLOW;
    ctx.stroke();
    burst(ctx, atX, atY + 4, age, 78);
  },

  sun(ctx, { x, y, atX, atY, age }, body, view, time) {
    const top = cloudAt(atY, view) + 10;
    // One soft beam that stays and fades: nothing flickers.
    ctx.globalAlpha = clamp((0.8 - age) * 3) * 0.8;
    shape(ctx, [[atX - 14, top], [atX + 14, top], [x + 34, y - 4], [x - 34, y - 4]], '#fbe3a4', 0.01);
    ctx.globalAlpha = clamp((1 - age) * 2);
    burst(ctx, x, y + 2, age, 60);
    smallSun(ctx, atX, top, 34 * (1 - age * 0.35), time);
  },

  claws(ctx, { x, y, age }, { facing }) {
    ctx.globalAlpha = clamp((1 - age) * 2.5);
    ctx.translate(x, y - 34);
    ctx.scale(facing, 1);
    for (const [i, offset] of [-21, 0, 21].entries()) {
      const reach = clamp(age * 4.5 - i * 0.35);
      if (reach <= 0) continue;
      // A curved cut, thick in the middle, from upper left to lower right.
      const cut = (share, side) => {
        const t = share * reach;
        const thick = Math.sin(share * Math.PI) * 7 * side;
        return [-30 + t * 56 + offset * 0.75 + Math.sin(t * Math.PI) * 12 + thick, -34 + t * 68 - offset * 0.5 - thick * 0.6];
      };
      const steps = Array.from({ length: 9 }, (_, n) => n / 8);
      shape(ctx, [...steps.map((share) => cut(share, 1)), ...steps.reverse().map((share) => cut(share, -1))], '#ffffff', 3.5);
    }
  },

  rocks(ctx, { atX, atY, age }) {
    ctx.globalAlpha = clamp((1 - age) * 2);
    for (let i = 0; i < 6; i += 1) {
      const side = (i - 2.5) / 2.5;
      const r = 9 + age * 9 - Math.abs(side) * 3;
      disc(ctx, atX + side * (30 + age * 34), atY + 4 - age * 12 + (i % 2) * 8, r, r * 0.75, '#e9dcc8', 2.5);
    }
    for (const [dx, dy, r] of ROCKS) {
      const hop = Math.sin(clamp(age * 1.6) * Math.PI) * 16;
      rock(ctx, atX + dx * 48 * (1 + age * 0.6), atY + dy * 48 - r * 0.6 - hop, r, dx * 9 + age * 3 * Math.sign(dx));
    }
  },

  roar(ctx, { age }, { x, y, size, facing }) {
    ctx.translate(x + facing * size * 0.3, y - size * 0.52);
    ctx.scale(facing, 1);
    for (const late of [0, 0.22, 0.44]) {
      const share = clamp((age - late) / 0.56);
      if (share <= 0 || share >= 1) continue;
      ctx.globalAlpha = clamp((1 - share) * 2);
      for (const [width, color] of [[11, INK], [6, '#ffffff']]) {
        ctx.beginPath();
        ctx.arc(0, 0, 16 + share * 62, -0.75, 0.75);
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.strokeStyle = color;
        ctx.stroke();
      }
    }
  },

  downpour(ctx, { atX, atY, age }) {
    for (const [dx, dy] of [...BLOBS].sort((a, b) => a[1] - b[1])) drawSplash(ctx, { x: atX + dx * 74, y: atY + dy * 74 + 6, age }, 0.5);
  },

  storm(ctx, { x, y, atX, atY, age }, body, view, time) {
    const top = cloudAt(atY, view);
    // One bolt that stays and fades: nothing flickers, and nothing beyond the spot lights up.
    ctx.globalAlpha = clamp((1 - age) * 2.2);
    if (age < 0.6) rain(ctx, atX, top + 20, atY, 68, time);
    if (age < 0.62) {
      ctx.globalAlpha = clamp((0.62 - age) * 4);
      disc(ctx, x, y - 6, 38, 17, '#f5ecba', 3);
      bolt(ctx, atX, top + 14, x, y - 8);
    }
    ctx.globalAlpha = clamp((1 - age) * 2.2);
    cloud(ctx, atX, top, 1);
  },
};

/** What an attack leaves. `body`: the attacker as drawn, { x, y, size, facing }. */
export function drawMark(ctx, mark, body, view, time) {
  ctx.save();
  MARKS[mark.style](ctx, mark, body, view, time);
  ctx.restore();
}

/** Water bursting over (x, y), `scale` times the size of a big ball's: a spreading ring, a crown of jets and flying drops; `age` is 0..1. */
export function drawSplash(ctx, { x, y, age }, scale = 1) {
  const out = 1 - (1 - age) ** 2;
  ctx.save();
  ctx.translate(x, y - 6);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.min(1, (1 - age) * 2);
  ctx.beginPath();
  ctx.ellipse(0, 0, 30 + out * 66, 12 + out * 26, 0, 0, Math.PI * 2);
  ctx.lineWidth = 9 * (1 - age) + 1;
  ctx.strokeStyle = '#aedbee';
  ctx.stroke();
  // Low, round-tipped jets: the creature they fall on stays in sight.
  for (const i of [0, 6, 1, 5, 2, 4, 3]) {
    const side = (i - 3) / 3;
    const rise = Math.sin(Math.min(1, age * 1.2) * Math.PI) * (i % 2 ? 46 : 32);
    if (rise < 5) continue;
    const foot = side * (30 + out * 30);
    const tip = side * (46 + out * 50);
    ctx.beginPath();
    ctx.moveTo(foot - 13, 4);
    ctx.bezierCurveTo(foot - 8, -rise * 0.5, tip - 13, -rise * 0.6, tip - 9, -rise);
    ctx.bezierCurveTo(tip - 7, -rise - 13, tip + 7, -rise - 13, tip + 9, -rise);
    ctx.bezierCurveTo(tip + 13, -rise * 0.6, foot + 8, -rise * 0.5, foot + 13, 4);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? WATER : FOAM;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  for (let i = 0; i < 10; i += 1) {
    const a = Math.PI * (1.05 + i * 0.1);
    const far = 40 + out * (58 + (i % 3) * 16);
    const r = (9 - (i % 3) * 2) * (1 - age * 0.5);
    disc(ctx, Math.cos(a) * far, -20 + Math.sin(a) * far + age * age * 70, r, r * 1.15, i % 2 ? WATER : FOAM, 3);
  }
  ctx.restore();
}
