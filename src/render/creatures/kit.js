// The drawing tools every creature is built from: rounded outlined shapes, limbs,
// fur, feathers, and a face that shows the pose. Creatures are drawn facing right,
// about 100 units tall, standing on y = 0 with up as negative y. Angles are degrees;
// 0 points a leaf, feather or horn straight up and positive turns it to the right.

import { INK } from '../ink.js';

export { INK };

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

const MOODS = {
  idle: {},
  walk: { walking: true },
  attack: { raise: 1, open: 1 },
  hurt: { droop: 0.4, raise: 0.5, open: 0.5 },
  faint: { droop: 0.7 },
  happy: { raise: 1, open: 1, lively: 2.2 },
  hungry: { droop: 0.65, nod: 2.5, open: 0.35, lively: 0.6 },
  sad: { droop: 1, nod: 4, lively: 0.5 },
};

const shadeCache = new Map();
/** A '#rrggbb' colour made darker (share below 0) or lighter (above 0). */
export function tint(color, share) {
  const key = color + share;
  let made = shadeCache.get(key);
  if (!made) {
    const part = (at) => {
      const n = parseInt(color.slice(at, at + 2), 16);
      return Math.round(share < 0 ? n * (1 + share) : n + (255 - n) * share).toString(16).padStart(2, '0');
    };
    made = `#${part(1)}${part(3)}${part(5)}`;
    shadeCache.set(key, made);
  }
  return made;
}

/** `line` is the outline width in the creature's own units. */
export function createKit(ctx, { time, pose, line }) {
  const mood = { droop: 0, raise: 0, open: 0, nod: 0, lively: 1, walking: false, ...MOODS[pose] };
  const still = pose === 'faint';
  const t = still ? 0 : time;

  const k = {
    ctx, pose, t, line,
    /** 0..1: how far ears, wings and tails hang. */
    droop: mood.droop,
    /** 0..1: how far arms and wings are lifted. */
    raise: mood.raise,
    /** 0..1: how far a mouth or beak opens. */
    open: mood.open,
    /** How many units the head sinks. */
    nod: mood.nod,

    /** A gentle swing to and fro, quicker when happy and slower when low. */
    sway: (speed, amount, phase = 0) => Math.sin(t * speed * mood.lively + phase) * amount,
    /** -1..1 while walking, otherwise 0. */
    swing: (phase = 0) => (mood.walking ? Math.sin(t * 11 + phase) : 0),

    /** Draws `fn` moved to (x, y), turned and scaled. */
    at(x, y, turn, fn, sx = 1, sy = sx) {
      ctx.save();
      ctx.translate(x, y);
      if (turn) ctx.rotate(turn * RAD);
      if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
      fn();
      ctx.restore();
    },
    /** Draws `fn` on both sides of the middle line; `fn` gets 1 or -1. */
    both(fn) {
      k.at(0, 0, 0, () => fn(-1), -1, 1);
      fn(1);
    },

    /** Fills and outlines the shape `trace` puts on the path. `shade` adds a soft darker edge below. */
    form(trace, fill, { shade = 0, outline = INK, width = line } = {}) {
      ctx.beginPath();
      trace();
      ctx.fillStyle = shade ? tint(fill, -0.17) : fill;
      ctx.fill();
      if (shade) {
        ctx.save();
        ctx.clip();
        ctx.translate(-shade * 0.6, -shade);
        ctx.beginPath();
        trace();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        trace();
      }
      if (outline) {
        ctx.lineWidth = width;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }
    },

    blob(x, y, rx, ry, fill, { turn = 0, ...look } = {}) {
      k.form(() => ctx.ellipse(x, y, rx, ry, turn * RAD, 0, TAU), fill, look);
    },
    /** A plain spot of colour, without an outline. */
    spot(x, y, rx, ry, fill, turn = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, turn * RAD, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
    },
    /** A soft glow made of two see-through discs. */
    glow(x, y, r, color) {
      const was = ctx.globalAlpha;
      ctx.globalAlpha = was * 0.28;
      k.spot(x, y, r, r, color);
      k.spot(x, y, r * 0.68, r * 0.68, color);
      ctx.globalAlpha = was;
    },

    /** A closed, rounded shape through all the points. */
    smooth(points, fill, look) {
      k.form(() => {
        const n = points.length;
        const p = (i) => points[(i + n) % n];
        ctx.moveTo(...points[0]);
        for (let i = 0; i < n; i += 1) {
          const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
          ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
        }
        ctx.closePath();
      }, fill, look);
    },
    /** A closed shape with straight sides. */
    poly(points, fill, look) {
      k.form(() => {
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
      }, fill, look);
    },
    /** An open rounded stroke through the points. */
    stroke(points, color = INK, width = line) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (let i = 1; i < points.length - 1; i += 1) {
        const last = i === points.length - 2;
        const end = last ? points[i + 1] : [(points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2];
        ctx.quadraticCurveTo(...points[i], ...end);
      }
      if (points.length === 2) ctx.lineTo(...points[1]);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    },
    /** A limb of even thickness. */
    tube(points, width, color) {
      k.stroke(points, INK, width + line * 2);
      k.stroke(points, color, width);
    },
    /** A tail, horn or ribbon that narrows from `from` to `to` along the points. */
    taper: (points, from, to, fill, look) => k.along(points, points.map((_, i) => from + ((to - from) * i) / (points.length - 1)), fill, look),
    /** A shape that follows the points with its own width at each of them. */
    along(points, widths, fill, look) {
      const n = points.length;
      const left = [];
      const right = [];
      for (let i = 0; i < n; i += 1) {
        const [ax, ay] = points[Math.max(0, i - 1)];
        const [bx, by] = points[Math.min(n - 1, i + 1)];
        const long = Math.hypot(bx - ax, by - ay) || 1;
        const half = widths[i] / 2;
        const [nx, ny] = [(-(by - ay) / long) * half, ((bx - ax) / long) * half];
        left.push([points[i][0] + nx, points[i][1] + ny]);
        right.unshift([points[i][0] - nx, points[i][1] - ny]);
      }
      k.smooth([...left, ...right], fill, look);
    },
    /** A leaf, flame, feather, ear or icicle: rooted at (x, y), pointed at the far end. */
    drop(x, y, length, width, turn, fill, { bend = 0, vein = null, ...look } = {}) {
      k.at(x, y, turn, () => {
        k.form(() => {
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-width, -length * 0.12, -width * 0.62, -length * 0.66, bend, -length);
          ctx.bezierCurveTo(width * 0.62, -length * 0.66, width, -length * 0.12, 0, 0);
          ctx.closePath();
        }, fill, look);
        if (vein) k.stroke([[0, -length * 0.14], [bend * 0.2, -length * 0.45], [bend * 0.6, -length * 0.74]], vein, line * 0.6);
      });
    },
    /** A tongue of flame with a broad base to hide behind a body or tail. */
    flame(x, y, length, width, turn, fill, bend = 0) {
      k.at(x, y, turn, () => k.form(() => {
        ctx.moveTo(-width * 0.8, 0);
        ctx.bezierCurveTo(-width * 1.1, -length * 0.45, bend - width * 0.1, -length * 0.55, bend, -length);
        ctx.bezierCurveTo(bend + width * 0.25, -length * 0.6, width * 1.1, -length * 0.4, width * 0.8, 0);
        ctx.closePath();
      }, fill));
    },
    /** A round feather: rooted at (x, y), blunt at the far end. */
    plume(x, y, length, width, turn, fill, look) {
      k.at(x, y, turn, () => k.form(() => {
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-width * 0.5, -length * 0.3, -width * 1.1, -length, 0, -length);
        ctx.bezierCurveTo(width * 1.1, -length, width * 0.5, -length * 0.3, 0, 0);
        ctx.closePath();
      }, fill, look));
    },
    /** A cloud-edged oval of `bumps` tufts. */
    fluff(x, y, rx, ry, bumps, fill, look) {
      k.form(() => {
        const point = (i, out) => {
          const a = (i / bumps) * TAU;
          return [x + Math.cos(a) * rx * out, y + Math.sin(a) * ry * out];
        };
        ctx.moveTo(...point(0, 0.9));
        for (let i = 0; i < bumps; i += 1) ctx.bezierCurveTo(...point(i + 0.05, 1.28), ...point(i + 0.95, 1.28), ...point(i + 1, 0.9));
        ctx.closePath();
      }, fill, look);
    },
    /** A spiral line of `turns` turns, from radius `from` out to `r`. */
    spiral(x, y, r, turns, color, width = line * 0.8, start = 0, from = 0) {
      ctx.beginPath();
      const steps = Math.ceil(turns * 16);
      for (let i = 0; i <= steps; i += 1) {
        const a = start + (i / 16) * TAU;
        const far = from + ((r - from) * i) / steps;
        ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * far, y + Math.sin(a) * far);
      }
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    },
    star(x, y, r, fill, { points = 5, inner = 0.48, turn = 0, ...look } = {}) {
      k.poly(Array.from({ length: points * 2 }, (_, i) => {
        const a = (i / (points * 2)) * TAU - Math.PI / 2 + turn;
        const far = i % 2 ? r * inner : r;
        return [x + Math.cos(a) * far, y + Math.sin(a) * far];
      }), fill, look);
    },

    /** A rounded foot that steps while walking. */
    foot(x, y, rx, ry, fill, phase = 0) {
      const step = k.swing(phase);
      k.blob(x + step * rx * 0.55, y - Math.max(0, k.swing(phase + 1.57)) * ry * 0.9, rx, ry, fill);
    },
    /** A leg from (x, top) to the ground that swings while walking; the hoof or paw ends on the ground line. */
    leg(x, top, width, fill, { phase = 0, foot = fill, size = width * 0.68, reach = 0 } = {}) {
      const step = k.swing(phase) * width * 0.55;
      const lift = Math.max(0, k.swing(phase + 1.57)) * 4;
      const floor = -size * 0.6 - line / 2 - lift;
      const ankle = Math.min(floor, -width / 2 - line - lift);
      k.tube([[x, top], [x + step * 0.4, (top + ankle) / 2], [x + step + reach, ankle]], width, fill);
      k.blob(x + step + reach + size * 0.25, floor, size * 1.15, size * 0.6, foot);
    },

    /**
     * Two big eyes centred on (x, y), `gap` apart. The far one, on the right, is a little
     * narrower. `lid` colours closed eyes and brows on dark faces.
     */
    eyes(x, y, gap, r, { iris = '#6a5c7d', lid = INK, far = 0.86, white = '#ffffff' } = {}) {
      const pairs = [[x - gap / 2, r, -1], [x + gap / 2, r * far, 1]];
      const thick = Math.max(line * 1.05, r * 0.3);
      const blink = pose === 'idle' || pose === 'walk' ? (time + 0.6) % 3.6 < 0.13 : false;
      for (const [ex, er, side] of pairs) {
        if (pose === 'happy') k.stroke([[ex - er, y + er * 0.35], [ex, y - er * 1.35], [ex + er, y + er * 0.35]], lid, thick);
        else if (pose === 'hurt') k.stroke([[ex + side * er * 0.9, y - er * 0.85], [ex - side * er * 0.75, y], [ex - side * er * 0.75, y], [ex + side * er * 0.9, y + er * 0.85]], lid, thick);
        else if (blink || pose === 'faint') k.stroke([[ex - er, y - er * 0.1], [ex, y + er * 1.1], [ex + er, y - er * 0.1]], lid, thick);
        else {
          const tall = pose === 'hungry' ? 0.95 : 1.18;
          const look = pose === 'hungry' || pose === 'sad' ? 0.3 : 0;
          k.blob(ex, y, er, er * tall, white);
          k.spot(ex + er * 0.12, y + er * (0.08 + look), er * 0.78, er * tall * 0.78, iris);
          k.spot(ex + er * 0.16, y + er * (0.04 + look), er * 0.5, er * tall * 0.56, INK);
          k.spot(ex - er * 0.12, y - er * (0.34 - look), er * 0.3, er * 0.34, '#ffffff');
          k.spot(ex + er * 0.38, y + er * (0.4 + look * 0.6), er * 0.15, er * 0.16, '#ffffff');
          if (pose === 'sad') k.spot(ex, y + er * 0.95, er * 0.62, er * 0.26, '#c1e2f1');
          // Brows: down to the nose in anger, up to it in sorrow.
          const brow = { attack: [-1.5, -0.65], sad: [-1.25, -2.0], hungry: [-1.15, -1.6] }[pose];
          if (brow) k.stroke([[ex + side * er * 1.15, y + er * brow[0]], [ex - side * er * 0.85, y + er * brow[1]]], lid, thick);
        }
      }
    },
    /** The mouth, its middle at (x, y); `width` is half its breadth. */
    mouth(x, y, width, { lid = INK } = {}) {
      const w = width;
      const hole = (rx, ry, dy = 0, tongue = true) => {
        k.form(() => { ctx.moveTo(x - rx, y + dy); ctx.quadraticCurveTo(x, y + dy - ry * 0.25, x + rx, y + dy); ctx.quadraticCurveTo(x + rx * 0.8, y + dy + ry * 1.9, x, y + dy + ry * 1.5); ctx.quadraticCurveTo(x - rx * 0.8, y + dy + ry * 1.9, x - rx, y + dy); ctx.closePath(); }, '#9b5663', { outline: lid, width: line * 0.85 });
        if (tongue) k.spot(x, y + dy + ry * 1.05, rx * 0.5, ry * 0.34, '#f3acb4');
      };
      if (pose === 'happy') hole(w * 1.15, w * 0.95, -w * 0.2);
      else if (pose === 'attack') hole(w * 1.25, w * 1.1, -w * 0.4);
      else if (pose === 'hurt') k.stroke([[x - w, y + w * 0.5], [x - w * 0.5, y - w * 0.3], [x, y + w * 0.6], [x + w * 0.5, y - w * 0.3], [x + w, y + w * 0.5]], lid, line);
      else if (pose === 'hungry') {
        k.blob(x, y + w * 0.25, w * 0.55, w * 0.62, '#9b5663', { outline: lid, width: line * 0.85 });
        k.drop(x + w * 0.75, y + w * 0.1, w * 1.5, w * 0.6, 180, '#c1e2f1', { width: line * 0.5 });
      } else if (pose === 'sad') k.stroke([[x - w * 0.8, y + w * 0.6], [x, y - w * 0.6], [x + w * 0.8, y + w * 0.6]], lid, line);
      else if (pose === 'faint') {
        k.stroke([[x - w * 0.8, y + w * 0.1], [x, y + w * 0.3], [x + w * 0.8, y]], lid, line);
        k.blob(x + w * 0.35, y + w * 0.65, w * 0.36, w * 0.55, '#f3acb4', { width: line * 0.7 });
      } else k.stroke([[x - w, y - w * 0.15], [x, y + w * 0.95], [x + w, y - w * 0.15]], lid, line);
    },
    /** Rosy cheeks, brighter when happy. */
    cheeks(x, y, gap, r, color = '#f4b4ba') {
      const was = ctx.globalAlpha;
      ctx.globalAlpha = was * (pose === 'happy' ? 0.95 : 0.6);
      k.spot(x - gap / 2, y, r, r * 0.68, color);
      k.spot(x + gap / 2, y, r * 0.85, r * 0.68, color);
      ctx.globalAlpha = was;
    },
  };
  return k;
}
