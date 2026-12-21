// Toastling, Emberpaw, Flarepanda, Hearthguard, Suncoat: a red panda with a warm, glowing
// tail. A round cub, then a little climber, then a proud panda standing tall, then a
// guardian with a lantern, and at last a coat that shines like the sun.

const RED = '#d98a63';
const DARK = '#7d5350';
const WHITE = '#fbf1e4';
const RING = '#f2bf8c';
const GLOW = '#f6d38b';
const FLAME = ['#e07a61', '#eaa06e', '#eac46e', '#f5e9b6'];

/** A thick ringed tail built from overlapping rounds, from the tip in to the root. */
function tail(k, points, from, to, glow = 0) {
  if (glow) k.glow(...points[Math.floor(points.length / 2)], from * 1.6 * glow, GLOW);
  for (let i = points.length - 1; i >= 0; i -= 1) {
    const r = (from + ((to - from) * i) / (points.length - 1)) / 2;
    const [x, y] = points[i];
    k.blob(x, y, r, r * 0.95, i % 2 ? RING : RED, { width: k.line * 0.9 });
    if (glow && i % 2) k.spot(x - r * 0.2, y - r * 0.2, r * 0.45, r * 0.4, '#fbe3b4');
  }
}

/** A curling tail path from the hips at (x, y), `long` units, swaying. */
function tailPath(k, x, y, long, steps = 9) {
  const swing = k.sway(2, 0.25) - k.droop * 0.35;
  return Array.from({ length: steps }, (_, i) => {
    const a = Math.PI * (0.95 + (i / (steps - 1)) * 0.55) + swing * (i / steps);
    const r = long * (0.25 + (i / (steps - 1)) * 0.75) * 0.6;
    return [x + Math.cos(a) * r - long * 0.1, y + Math.sin(a) * r * 1.1 - (i / steps) * long * 0.35];
  });
}

function head(k, x, y, s) {
  k.at(x, y + k.nod, 0, () => {
    for (const [ex, turn] of [[-12, -34], [11, 30]]) {
      const angle = turn + Math.sign(turn) * k.droop * 40;
      k.drop(ex, -9, 15, 9, angle, WHITE);
      k.at(ex, -9, angle, () => k.drop(0, -2, 10, 5.5, 0, DARK, { outline: null }));
    }
    k.smooth([[-18, 2], [-15, -11], [0, -16], [14, -11], [19, 1], [15, 11], [3, 15], [-11, 12]], RED, { shade: 3 });
    // The white mask of a red panda: brows, cheeks and a pale muzzle, with red tear marks.
    k.smooth([[-2, 5], [6, 1], [17, 3], [18, 10], [9, 15], [-1, 12]], WHITE, { outline: null });
    k.spot(-6, -7, 3.4, 2.2, WHITE, -15);
    k.spot(11, -7.5, 3, 2, WHITE, 15);
    k.spot(-12, 4, 4, 5, WHITE);
    k.stroke([[-4, 2], [-5, 8]], '#b8644a', k.line * 0.9);
    k.cheeks(3, 6, 25, 3.4);
    k.eyes(3, -1, 16, 6, { iris: '#8c5a46' });
    k.blob(11, 6, 3, 2.2, DARK);
    k.mouth(10, 10, 3.2);
  }, s);
}

/** Standing on its hind legs, paws up; `s` scales it from the second stage. */
function panda(k, { s, tailLong, glow = 0, held = null, coat = null }) {
  k.at(0, 0, 0, () => {
    tail(k, tailPath(k, -6, -20, tailLong), 17, 12, glow);
    if (coat) coat('back');
    k.leg(-7, -18, 8, DARK, { phase: 0, size: 6 });
    k.smooth([[-15, -14], [-16, -32], [-8, -46], [6, -48], [15, -36], [14, -16], [4, -8], [-8, -8]], RED, { shade: 4 });
    k.blob(1, -26, 9, 12, DARK, { outline: null });
    k.leg(6, -18, 8, DARK, { phase: 3.1, size: 6 });
    if (coat) coat('front');
    const up = k.raise * 10;
    k.tube([[-6, -40], [-12, -30 - up], [-13, -40 - up * 1.4]], 6.5, DARK);
    k.blob(-13, -42 - up * 1.4, 4.2, 4, DARK);
    if (held) held(up);
    else {
      k.tube([[10, -40], [18, -32 - up], [21, -42 - up * 1.4]], 6.5, DARK);
      k.blob(21, -44 - up * 1.4, 4.2, 4, DARK);
    }
    head(k, 3, -62, 1);
  }, s);
}

function lantern(k, up) {
  k.tube([[10, -40], [18, -36 - up * 0.5], [22, -38 - up]], 6.5, DARK);
  k.at(25, -38 - up, k.sway(2.4, 6), () => {
    k.stroke([[0, 0], [0, 6]], DARK, k.line);
    k.glow(0, 17, 15, GLOW);
    k.blob(0, 7, 5, 2.4, '#a7835f');
    k.smooth([[-6, 9], [6, 9], [7, 22], [-7, 22]], '#fbe3b4');
    k.flame(0, 20, 9 + k.sway(9, 1), 2.6, 0, FLAME[2]);
    k.blob(0, 23, 7, 2.6, '#a7835f');
  });
  k.blob(22, -39 - up, 4.2, 4, DARK);
}

export const toastling = [
  {
    box: [-27, -69, 31, 2.9],
    draw(k) {
      // Sitting in a round, with the tail wrapped up its side.
      k.at(0, 0, 0, () => {
        tail(k, tailPath(k, -4, -10, 34, 8), 15, 11);
        k.smooth([[-16, -2], [-17, -20], [-8, -34], [6, -34], [15, -20], [13, -4], [2, 1]], RED, { shade: 4 });
        k.blob(0, -14, 8, 10, DARK, { outline: null });
        k.foot(-6, -3.5, 7, 4.5, DARK, 0);
        k.foot(9, -3.5, 7, 4.5, DARK, 3.1);
        const up = k.raise * 7;
        k.tube([[-4, -26], [2, -20 - up], [6, -22 - up]], 5.5, DARK);
        k.tube([[10, -26], [15, -20 - up], [12, -22 - up]], 5.5, DARK);
        head(k, 3, -46, 1.04);
      }, 0.96);
    },
  },
  {
    box: [-34, -87, 31, 0.6],
    draw(k) {
      panda(k, { s: 1, tailLong: 40 });
    },
  },
  {
    box: [-61, -109, 37, 0.6],
    draw(k) {
      k.at(0, 0, 0, () => {
        panda(k, { s: 1, tailLong: 50, glow: 0.8 });
        k.at(3, -62 + k.nod, 0, () => k.flame(0, -15, 10 + k.sway(9, 1.5), 4, 0, FLAME[1]));
      }, 1.2);
    },
  },
  {
    box: [-73, -118, 55, 0.6],
    draw(k) {
      k.at(0, 0, 0, () => {
        panda(k, {
          s: 1,
          tailLong: 52,
          glow: 1,
          held: (up) => lantern(k, up),
          coat: (side) => {
            // A cosy scarf with a fringe.
            if (side !== 'front') return;
            k.smooth([[-12, -46], [0, -50], [13, -46], [12, -40], [0, -43], [-12, -40]], '#e9a49a', { shade: 2 });
            k.drop(-9, -42, 14, 5, 186 + k.sway(2, 6), '#e9a49a');
          },
        });
        k.at(3, -62 + k.nod, 0, () => k.flame(0, -15, 11 + k.sway(9, 1.5), 4.4, 0, FLAME[1]));
      }, 1.28);
    },
  },
  {
    box: [-84, -136, 60, 0.6],
    draw(k) {
      k.at(0, 0, 0, () => {
        k.at(-4, -54, k.t * 10, () => {
          k.glow(0, 0, 46, GLOW);
          for (let i = 0; i < 10; i += 1) k.drop(0, 0, 40 + (i % 2) * 7, 10, i * 36, i % 2 ? FLAME[2] : FLAME[3], { outline: '#e0a865', width: k.line * 0.8 });
        });
        panda(k, {
          s: 1,
          tailLong: 54,
          glow: 1.2,
          held: (up) => lantern(k, up),
          coat: (side) => {
            if (side !== 'front') return;
            // A golden mantle over the shoulders, fringed with flame.
            for (let i = 0; i < 6; i += 1) k.flame(-14 + i * 5.5, -38, 9 + k.sway(8, 1.5, i), 3, 180 + (i - 2.5) * 8, FLAME[2]);
            k.smooth([[-15, -46], [0, -52], [15, -46], [14, -38], [0, -42], [-14, -38]], GLOW, { shade: 2 });
          },
        });
        k.at(3, -62 + k.nod, 0, () => {
          k.flame(-6, -13, 9, 3.4, -24, FLAME[1]);
          k.flame(0, -15, 13 + k.sway(9, 1.5), 4.6, 0, FLAME[2]);
          k.flame(6, -13, 9, 3.4, 24, FLAME[1]);
        });
      }, 1.32);
    },
  },
];
