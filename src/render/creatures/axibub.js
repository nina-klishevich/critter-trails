// Axibub, Frillgill, Lagoonotl, Coralotl, Abyssotl: an axolotl with frilly coral gills.
// A tiny smiling one, then longer frills, then a lagoon swimmer, then one grown over with
// coral, and at last a deep-sea axolotl that glows in the dark.

import { tint } from './kit.js';

const SKIN = '#f4bcc6';
const BELLY = '#fde6e8';
const GILL = '#e98aa3';
const CORAL = ['#f2a7b8', '#f6c38f', '#f4dd9a'];
const DEEP = '#a7a8de';
const DEEP_BELLY = '#d8dcf4';
const GLEAM = '#bfeef0';

/** One frilly gill: a stalk with little fronds down its sides. */
function gill(k, x, y, long, turn, color, i) {
  k.at(x, y, turn + k.sway(3, 6, i) - k.droop * 20, () => {
    for (let j = 1; j <= 3; j += 1) {
      k.drop(0, -long * j * 0.24, long * 0.32, 3, -55, color, { width: k.line * 0.6 });
      k.drop(0, -long * j * 0.24, long * 0.32, 3, 55, color, { width: k.line * 0.6 });
    }
    k.drop(0, 0, long, 4.2, 0, color, { width: k.line * 0.8 });
  });
}

function head(k, x, y, s, { skin, belly, frills, long, glow = false }) {
  k.at(x, y + k.nod, 0, () => {
    const color = glow ? GLEAM : frills;
    if (glow) k.glow(0, -4, 34, GLEAM);
    // Three frilly gills on each side of the head, fanned out like a crown.
    [-1, 1].forEach((side) => [0, 1, 2].forEach((i) => gill(k, side * (15 - i), -9 + i * 7, long - i * 3, side * (28 + i * 30), color, i + side)));
    k.smooth([[-19, 2], [-16, -11], [0, -15], [16, -11], [20, 2], [15, 12], [0, 14], [-15, 12]], skin, { shade: 3 });
    k.spot(1, 8, 13, 5, belly);
    if (glow) for (const [sx, sy] of [[-10, -6], [9, -8], [-3, -10]]) k.spot(sx, sy, 1.8, 1.8, GLEAM);
    k.cheeks(1, 4, 27, 3.6);
    k.eyes(1, -3, 20, 5, { iris: glow ? '#5a6ab0' : '#6a5c7d' });
    // The wide axolotl smile.
    if (k.pose === 'idle' || k.pose === 'walk') k.stroke([[-6, 5], [1, 9], [8, 5]], undefined, k.line);
    else k.mouth(1, 6, 4);
  }, s);
}

/** Sitting up, with a finned tail curled round to the side; `s` scales it. */
function axolotl(k, { s, skin = SKIN, belly = BELLY, frills = GILL, long = 13, back = () => {}, glow = false }) {
  k.at(0, 0, 0, () => {
    const swish = k.sway(2.6, 5) - k.droop * 5;
    const path = [[-6, -6], [-20, -5], [-30, -12 + swish * 0.4], [-34, -24 + swish]];
    k.along(path, [14, 14, 11, 3], tint(skin, 0.3));
    k.taper(path, 10, 2, skin, { shade: 2 });
    k.foot(-5, -3.5, 7, 4, tint(skin, -0.1), 0);
    k.smooth([[-12, -3], [-14, -17], [-7, -28], [7, -28], [13, -17], [11, -3], [0, 0]], skin, { shade: 3 });
    k.blob(0, -13, 8, 10, belly, { outline: null });
    if (glow) for (let i = 0; i < 3; i += 1) k.spot(-9 + i * 2, -22 + i * 6, 1.8, 1.8, GLEAM);
    k.foot(7, -3.5, 7, 4, skin, 3.1);
    const up = k.raise * 8;
    k.tube([[-6, -22], [-1, -16 - up], [3, -17 - up]], 4.4, skin);
    k.tube([[7, -22], [12, -16 - up], [9, -18 - up]], 4.4, skin);
    back();
    head(k, 1, -40, 1, { skin, belly, frills, long, glow });
  }, s);
}

function coral(k, x, y, size, color, i) {
  k.at(x, y, k.sway(1.4, 3, i), () => {
    k.tube([[0, 0], [-1, -size * 0.5], [-size * 0.4, -size]], 3, color);
    k.tube([[-1, -size * 0.5], [size * 0.35, -size * 0.85]], 2.6, color);
    k.blob(-size * 0.4, -size, 2.4, 2.4, color, { width: k.line * 0.6 });
    k.blob(size * 0.35, -size * 0.85, 2.2, 2.2, color, { width: k.line * 0.6 });
  });
}

function bubbles(k, count, spread, high) {
  for (let i = 0; i < count; i += 1) {
    const rise = (k.t * 0.4 + i / count) % 1;
    const r = 2 + (i % 3);
    k.blob(-spread / 2 + ((i * 37) % spread) + Math.sin(k.t * 2 + i) * 3, -20 - rise * high, r, r, '#e7f4fa', { width: k.line * 0.5 });
  }
}

export const axibub = [
  {
    box: [-39, -62, 26, 4.9],
    draw(k) {
      axolotl(k, { s: 1, long: 11 });
    },
  },
  {
    box: [-43, -74, 33, 5.3],
    draw(k) {
      axolotl(k, { s: 1.1, long: 16 });
    },
  },
  {
    box: [-47, -85, 39, 5.8],
    draw(k) {
      bubbles(k, 4, 60, 60);
      axolotl(k, { s: 1.22, long: 19, frills: '#e57a98' });
    },
  },
  {
    box: [-50, -94, 42, 6.2],
    draw(k) {
      bubbles(k, 5, 70, 70);
      axolotl(k, {
        s: 1.3,
        long: 20,
        frills: CORAL[0],
        back: () => {
          coral(k, -6, -52, 10, CORAL[1], 0);
          coral(k, 1, -54, 13, CORAL[0], 1);
          coral(k, 8, -52, 9, CORAL[2], 2);
        },
      });
    },
  },
  {
    box: [-54, -111, 50, 8.6],
    draw(k) {
      k.glow(0, -40, 48, '#c9d3ef');
      bubbles(k, 6, 80, 80);
      axolotl(k, {
        s: 1.4,
        long: 22,
        skin: DEEP,
        belly: DEEP_BELLY,
        glow: true,
        back: () => {
          coral(k, -6, -52, 10, '#9fd8ea', 0);
          coral(k, 1, -54, 13, GLEAM, 1);
          coral(k, 8, -52, 9, '#c6b8ee', 2);
        },
      });
    },
  },
];
