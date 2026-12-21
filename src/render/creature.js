// Places a creature on the canvas and gives it its pose. The creatures themselves
// are in ./creatures/, one file per line, built from the tools in ./creatures/kit.js.

import { createKit, INK } from './creatures/kit.js';
import { rareCanvas, silhouetteCanvas } from './rare.js';
import { fernip } from './creatures/fernip.js';
import { cindle } from './creatures/cindle.js';
import { puddlekin } from './creatures/puddlekin.js';
import { fizzbug } from './creatures/fizzbug.js';
import { glimsy } from './creatures/glimsy.js';
import { musowl } from './creatures/musowl.js';
import { scruffet } from './creatures/scruffet.js';
import { cobblet } from './creatures/cobblet.js';
import { breezle } from './creatures/breezle.js';
import { nippet } from './creatures/nippet.js';
import { scintillo } from './creatures/scintillo.js';
import { tizzo } from './creatures/tizzo.js';
import { fawnbud } from './creatures/fawnbud.js';
import { mossnooze } from './creatures/mossnooze.js';
import { toastling } from './creatures/toastling.js';
import { wickmouse } from './creatures/wickmouse.js';
import { axibub } from './creatures/axibub.js';
import { plippo } from './creatures/plippo.js';
import { zipwing } from './creatures/zipwing.js';
import { geckaglow } from './creatures/geckaglow.js';
import { flitnap } from './creatures/flitnap.js';
import { inkitten } from './creatures/inkitten.js';
import { thinkle } from './creatures/thinkle.js';
import { dozebun } from './creatures/dozebun.js';
import { hopjab } from './creatures/hopjab.js';
import { cubble } from './creatures/cubble.js';
import { gherkle } from './creatures/gherkle.js';
import { digsy } from './creatures/digsy.js';
import { cloudpup } from './creatures/cloudpup.js';
import { toucanty } from './creatures/toucanty.js';
import { pipsicle } from './creatures/pipsicle.js';
import { flakitten } from './creatures/flakitten.js';

/** Each stage is { box: [left, top, right, bottom] in its own units, draw(kit) }. */
const CREATURES = { fernip, cindle, puddlekin, fizzbug, glimsy, musowl, scruffet, cobblet, breezle, nippet, scintillo, tizzo, fawnbud, mossnooze, toastling, wickmouse, axibub, plippo, zipwing, geckaglow, flitnap, inkitten, thinkle, dozebun, hopjab, cubble, gherkle, digsy, cloudpup, toucanty, pipsicle, flakitten };
/** Share of the box a stage fills; the rest is room to hop and lunge. */
const FILL = [0.76, 0.84, 0.91, 0.93, 0.95];
const LINE = 0.023;
const FALL_SECONDS = 0.5;

/**
 * How the whole body moves: shifts in box widths, `lean` as a sideways share of the height,
 * `stretch` in height, and `shrink`, which makes room for the pose in the fuller boxes.
 */
function bodyMotion(pose, time) {
  switch (pose) {
    case 'walk': return { lift: Math.abs(Math.sin(time * 11)) * 0.035, lean: Math.sin(time * 11) * 0.035 };
    case 'attack': return { shift: 0.02 + Math.abs(Math.sin(time * 12)) * 0.015, lean: 0.07, stretch: 0.97, shrink: 0.92 };
    case 'hurt': return { shift: -0.015 + Math.sin(time * 55) * 0.012, lean: -0.07, stretch: 0.96, shrink: 0.94 };
    case 'happy': {
      const hop = Math.abs(Math.sin(time * 7));
      return { lift: hop * 0.065, stretch: 0.95 + hop * 0.045 };
    }
    case 'hungry': return { stretch: 0.96 + Math.sin(time * 2) * 0.012, shrink: 0.97 };
    case 'sad': return { stretch: 0.95 + Math.sin(time * 1.6) * 0.008, lean: 0.02, shrink: 0.96 };
    case 'faint': return {};
    default: return { stretch: 1 + Math.sin(time * 3) * 0.012 };
  }
}

const heart = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.1, x, y + r);
};

/** Small signs around the creature that make the pose readable from afar; units are box widths. */
function drawMood(ctx, pose, time, top) {
  ctx.lineWidth = 0.018;
  ctx.strokeStyle = INK;
  const alpha = ctx.globalAlpha;
  if (pose === 'happy') {
    for (const [x, start] of [[-0.39, 0], [0.4, 0.5]]) {
      const rise = (time * 0.8 + start) % 1;
      ctx.globalAlpha = alpha * Math.min(1, (1 - rise) * 2.5);
      heart(ctx, x, -0.62 - rise * 0.28, 0.05);
      ctx.fillStyle = '#f095a7';
      ctx.fill();
      ctx.stroke();
    }
  } else if (pose === 'attack') {
    // Rushing air behind the lunge.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    for (const [y, start] of [[-0.5, 0], [-0.34, 0.4], [-0.18, 0.7]]) {
      const slide = ((time * 4 + start) % 1) * 0.06;
      ctx.moveTo(-0.48 + slide, y);
      ctx.lineTo(-0.36 + slide, y);
    }
    ctx.stroke();
  } else if (pose === 'hurt') {
    ctx.strokeStyle = '#ec857b';
    ctx.lineWidth = 0.028;
    ctx.beginPath();
    for (const [x, y, dx, dy] of [[0.4, -0.66, 0.06, -0.05], [0.42, -0.54, 0.055, 0], [0.4, -0.42, 0.06, 0.05]]) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y + dy);
    }
    ctx.stroke();
  } else if (pose === 'hungry') {
    // A rumbling tummy.
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const x = side * (0.43 + Math.sin(time * 9) * 0.01);
      ctx.moveTo(x, -0.34);
      ctx.quadraticCurveTo(x + side * 0.05, -0.29, x, -0.24);
      ctx.quadraticCurveTo(x - side * 0.05, -0.19, x, -0.14);
    }
    ctx.stroke();
  } else if (pose === 'sad') {
    // A small rain cloud of its own.
    const y = Math.max(-0.9, -top - 0.02);
    ctx.fillStyle = '#c8ccd5';
    ctx.beginPath();
    ctx.ellipse(-0.35, y, 0.1, 0.05, 0, 0, Math.PI * 2);
    ctx.ellipse(-0.36, y - 0.035, 0.055, 0.05, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();
    ctx.strokeStyle = '#7dacd1';
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    for (const i of [0, 1, 2]) {
      const fall = (time * 1.4 + i * 0.37) % 1;
      ctx.moveTo(-0.41 + i * 0.06, y + 0.08 + fall * 0.1);
      ctx.lineTo(-0.42 + i * 0.06, y + 0.12 + fall * 0.1);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
}

function drawDizzyStars(ctx, time, share) {
  ctx.lineWidth = 0.014;
  ctx.strokeStyle = INK;
  ctx.fillStyle = '#ecd47a';
  for (let i = 0; i < 3; i += 1) {
    const a = time * 3 + (i * Math.PI * 2) / 3;
    const [x, y] = [-0.3 + Math.cos(a) * 0.13, -0.88 + Math.sin(a) * 0.04];
    ctx.beginPath();
    for (let p = 0; p < 10; p += 1) {
      const r = (p % 2 ? 0.02 : 0.045) * share;
      ctx.lineTo(x + Math.sin((p * Math.PI) / 5) * r, y - Math.cos((p * Math.PI) / 5) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * Draws one creature standing on the point (x, y): x is its middle, y the ground
 * under its feet. It fits a square of side `size` above that point.
 * `facing` is 1 (right) or -1 (left); `time` is in seconds.
 * `pose`: 'idle' | 'walk' | 'attack' | 'hurt' | 'faint' | 'happy' | 'hungry' | 'sad'.
 * For 'faint', `time` counts from the moment of fainting. `rare` draws it in its rare colours,
 * `silhouette` as a plain dark shape.
 */
export function drawCreature(ctx, speciesId, stage, { x, y, size, facing = 1, time = 0, pose = 'idle', rare = false, silhouette = false }) {
  const { box: [left, top, right, bottom], draw } = CREATURES[speciesId][stage - 1];
  const unit = FILL[stage - 1] / Math.max(right - left, bottom - top);
  const wide = (right - left) * unit;
  const high = (bottom - top) * unit;
  const { shift = 0, lift = 0, lean = 0, stretch = 1, shrink = 1 } = bodyMotion(pose, time);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * size, size);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.save();
  if (pose === 'faint') {
    // Topples on to its back, kept inside the box all the way down.
    const fall = Math.min(1, Math.max(0, time) / FALL_SECONDS) ** 2;
    const turn = (fall * Math.PI) / 2;
    const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
    const fit = Math.min(1, 0.91 / Math.max(high * sin + wide * cos, high * cos + wide * sin));
    ctx.scale(fit, fit);
    ctx.translate((high * sin) / 2, (-wide / 2) * sin);
    ctx.rotate(-turn);
  } else {
    ctx.translate(shift, -lift);
    // Leaning slides the top sideways and leaves the feet where they are.
    ctx.transform(1, 0, -lean, 1, 0, 0);
    const room = 1 - (1 - shrink) * ((FILL[stage - 1] - FILL[0]) / (FILL[2] - FILL[0]));
    ctx.scale((2 - stretch) * room, stretch * room);
  }
  ctx.scale(unit, unit);
  ctx.translate(-(left + right) / 2, -bottom);
  const canvas = (silhouette && silhouetteCanvas(ctx)) || (rare && rareCanvas(ctx, speciesId)) || ctx;
  draw(createKit(canvas, { time, pose, line: LINE / unit }));
  ctx.restore();

  if (pose === 'faint') {
    const share = Math.min(1, Math.max(0, time - FALL_SECONDS) * 4);
    if (share > 0) drawDizzyStars(ctx, time, share);
  } else drawMood(ctx, pose, time, high);
  ctx.restore();
}
