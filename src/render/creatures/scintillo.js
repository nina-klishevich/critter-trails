// Scintillo, Scintigre, Scintidrago: a spark that keeps its gold. A teal ball with a gold
// orb on an antenna, then a white tiger with blue stripes, then a blue dragon with a white
// tummy. The orb becomes the gem on the forehead; the tiger's ruff and stripes stay on.

const TEAL = '#55beb1';
const AQUA = '#aae3d8';
const GOLD = '#e9c667';
const GLINT = '#f9f2d3';
const WHITE = '#fbfdff';
const STRIPE = '#6e98cd';
const BLUE = '#729bd3';
const DEEP = '#5375b3';
const SKY = '#a1c8ec';
const HORN = '#f9eed3';

/** The gold orb, shining. */
function orb(k, x, y, r) {
  k.glow(x, y, r * 1.75 + k.sway(3, r * 0.15), GOLD);
  k.blob(x, y, r, r, GOLD, { shade: r * 0.3 });
  k.spot(x - r * 0.32, y - r * 0.36, r * 0.3, r * 0.24, GLINT, -30);
}

/** The orb again, now cut as a gem and set in the forehead. */
function gem(k, x, y, r) {
  k.poly([[x, y - r * 1.25], [x + r * 0.85, y - r * 0.1], [x, y + r * 1.15], [x - r * 0.85, y - r * 0.1]], GOLD, { width: k.line * 0.8 });
  k.poly([[x, y - r * 0.8], [x + r * 0.1, y - r * 0.1], [x - r * 0.5, y - r * 0.1]], GLINT, { outline: null });
}

/** A tapered stripe from the edge of a shape inwards. */
const stripe = (k, x, y, length, width, turn, color = STRIPE) => k.drop(x, y, length, width, turn, color, { outline: null });

/** Pointed tufts of white fur on both cheeks. */
function ruff(k, x, y, reach, size, tufts = [[-3, 78], [4, 104], [10, 130]]) {
  for (const side of [-1, 1]) {
    for (const [dy, turn] of tufts) {
      k.drop(x + side * reach, y + dy, size, size * 0.42, side * (turn + k.droop * 18), WHITE);
    }
  }
}

function tigerHead(k, x, y, s) {
  k.at(x, y + k.nod, 0, () => {
    for (const [ex, turn] of [[-15, -26], [14, 22]]) {
      k.at(ex, -13, turn + Math.sign(turn) * k.droop * 36, () => {
        k.blob(0, -5, 8, 9, WHITE);
        k.spot(0, -4.5, 4.4, 5.4, SKY);
      });
    }
    ruff(k, -1, 3, 16, 15);
    k.smooth([[-23, 1], [-19, -14], [-2, -20], [15, -15], [21, 0], [15, 13], [-1, 18], [-17, 13]], WHITE, { shade: 4 });
    for (const [sx, sy, turn] of [[-21, -5, 100], [-22, 2, 88], [19.5, -5, 260], [20, 2, 272]]) stripe(k, sx, sy, 9, 3, turn);
    for (const [sx, turn] of [[-10, 160], [9, 200]]) stripe(k, sx, -18, 8.5, 3, turn);
    gem(k, 0, -13.5, 6.4);
    k.eyes(1, -1, 20, 6.4, { iris: '#42a3a1' });
    k.cheeks(0, 8, 32, 3.8);
    k.smooth([[-2.5, 5], [2, 4], [6.5, 5], [2, 8.6]], '#5590a0', { width: k.line * 0.6 });
    k.mouth(2, 11, 4.4);
  }, s);
}

function dragonHead(k, x, y, s) {
  k.at(x, y + k.nod, 0, () => {
    // Horns that sweep back, and ear fins below them.
    for (const side of [-1, 1]) {
      k.at(0, 0, 0, () => {
        k.drop(10, -13, 23, 6, 26, HORN, { bend: 6 });
        k.drop(16, -6, 18, 8, 60 + k.droop * 46 + k.sway(2, 4), SKY, { bend: 3 });
      }, side, 1);
    }
    ruff(k, 0, 5, 14, 15, [[3, 104], [9, 132]]);
    k.smooth([[-21, -1], [-17, -15], [0, -21], [17, -15], [21, -1], [17, 11], [1, 17], [-16, 11]], BLUE, { shade: 4 });
    k.smooth([[-9, 7], [-5, 2], [4, 1], [13, 2], [17, 7], [13, 14], [4, 17], [-5, 14]], WHITE, { width: k.line * 0.7 });
    for (const [sx, turn] of [[-10, 158], [10, 202]]) stripe(k, sx, -18, 8, 3, turn, DEEP);
    gem(k, 0, -14, 6.4);
    k.eyes(1, -2, 20, 6.3, { iris: '#42a3a1' });
    k.cheeks(1, 6, 33, 3.6);
    k.spot(2, 4.6, 1.2, 0.9, DEEP);
    k.spot(7.5, 4.6, 1.2, 0.9, DEEP);
    k.mouth(5, 9, 4.6);
  }, s);
}

/** A wing rooted at (0, 0), opening up and to the right: an arm bone with a scalloped sail. */
function wing(k) {
  k.smooth([[0, 4], [5, -20], [20, -40], [40, -50], [42, -34], [47, -22], [36, -16], [35, -4], [23, -3], [16, 8]], SKY, { shade: 4 });
  for (const end of [[41, -34], [35, -16], [22, -3]]) k.stroke([[17, -34], [(17 + end[0]) / 2 + 2, (-34 + end[1]) / 2 - 2], end], STRIPE, k.line * 0.7);
  k.taper([[1, 4], [5, -18], [19, -38], [42, -52]], 9, 3, BLUE);
}

export const scintillo = [
  {
    box: [-38, -97, 38, 2.5],
    draw(k) {
      const lean = k.sway(2.4, 4) + k.droop * 13;
      const tip = [9 + lean, -87 + k.droop * 12 + k.nod];
      k.tube([[0, -54 + k.nod * 0.5], [-5, -70 + k.nod * 0.5], [3 + lean * 0.5, -83 + k.droop * 9], tip], 3, TEAL);
      orb(k, ...tip, 8);
      k.taper([[-24, -15], [-32, -15 + k.sway(3, 1.5)], [-35, -24 + k.sway(3, 3) + k.droop * 7]], 9, 5, TEAL);
      k.foot(-12, -4.5, 10, 5, TEAL, 0);
      k.foot(13, -4.5, 10, 5, TEAL, 3.1);
      k.blob(0, -31, 29, 27, TEAL, { shade: 5 });
      k.spot(3, -17, 16, 10.5, AQUA);
      for (const [x, y, r] of [[-20, -44, 2.6], [-14.5, -49, 1.9], [-23, -37.5, 1.7]]) k.spot(x, y, r, r, AQUA);
      const up = k.raise * 13;
      for (const side of [-1, 1]) k.drop(side * 25, -27, 15, 6.5, side * (128 - up * 5), TEAL);
      k.at(0, k.nod * 0.6, 0, () => {
        k.eyes(4, -36, 24, 7.6, { iris: '#488398' });
        k.cheeks(3, -26, 39, 4.4);
        k.mouth(5, -26, 5);
      });
    },
  },
  {
    box: [-59, -91, 51, 0.3],
    draw(k) {
      const wag = k.sway(2.2, 5);
      const tail = [[-27, -32], [-41, -31], [-50, -43 + wag * 0.4 + k.droop * 12], [-47, -60 + wag + k.droop * 34]];
      k.taper(tail, 11, 9, WHITE, { shade: 2 });
      stripe(k, -39, -26, 10, 4, -8);
      stripe(k, -54, -41 + wag * 0.4 + k.droop * 12, 10, 4, 92);
      k.blob(tail[3][0], tail[3][1] - 1, 6.5, 7, STRIPE);
      k.leg(-17, -22, 10, WHITE, { phase: 0 });
      k.leg(14, -22, 10, WHITE, { phase: 3.1 });
      k.smooth([[-34, -28], [-28, -43], [-8, -46], [12, -50], [27, -44], [30, -28], [17, -15], [-8, -14], [-28, -16]], WHITE, { shade: 5 });
      for (const [x, y, long, turn] of [[-26, -42.5, 15, 172], [-16, -45, 18, 178], [-5, -46, 16, 184]]) stripe(k, x, y, long, 5, turn);
      k.leg(-24, -20, 11, WHITE, { phase: 3.1 });
      k.leg(22, -22, 11, WHITE, { phase: 0 });
      stripe(k, -31, -22, 11, 4, 84);
      stripe(k, 16, -16, 9, 3.6, 92);
      stripe(k, 28, -18, 8, 3.4, 268);
      // A bib of fur under the chin.
      for (const [x, turn] of [[12, 204], [20, 182], [28, 160]]) k.drop(x, -40, 15, 7, turn + k.sway(2, 3, x), WHITE);
      tigerHead(k, 18, -58, 1.12);
    },
  },
  {
    box: [-65, -113, 64, 3.8],
    draw(k) {
      const beat = k.sway(2.4, 4) - k.raise * 8 + k.droop * 34;
      // Hanging wings are half folded, or they would reach too far sideways.
      const spread = 0.92 - k.droop * 0.36;
      k.at(-13, -56, -beat - 4, () => wing(k), -spread, 0.92);
      k.at(13, -56, beat + 4, () => wing(k), spread, 0.92);
      const wag = k.sway(1.8, 3);
      k.taper([[-10, -15], [-30, -8], [-43, -12 + wag * 0.4], [-47, -25 + wag + k.droop * 8]], 22, 7, BLUE, { shade: 3 });
      k.drop(-47, -22 + wag + k.droop * 8, 17, 8, -8 + wag * 2, SKY, { bend: -2 });
      k.foot(-15, -6, 14, 7, BLUE, 0);
      k.foot(17, -6, 14, 7, BLUE, 3.1);
      k.smooth([[-28, -17], [-26, -38], [-15, -58], [1, -63], [17, -58], [28, -38], [30, -17], [16, -5], [-14, -5]], BLUE, { shade: 6 });
      for (const [x, y, turn] of [[-26.5, -32, 84], [-28, -22, 88], [28, -32, 276], [29.5, -22, 272]]) stripe(k, x, y, 10, 4.2, turn, DEEP);
      k.smooth([[-14, -14], [-14, -34], [-5, -51], [9, -51], [18, -34], [18, -14], [2, -7]], WHITE, { width: k.line * 0.7 });
      for (const [y, half] of [[-18, 12], [-28, 11.5], [-38, 8.5]]) k.stroke([[2 - half, y], [2, y + 3], [2 + half, y]], '#cddbe8', k.line * 0.8);
      const up = k.raise * 17;
      for (const [x, side] of [[-21, -1], [24, 1]]) {
        k.tube([[x, -45], [x + side * 8, -36 - up * 0.5], [x + side * 3, -27 - up]], 7.5, BLUE);
        k.blob(x + side * 2, -26 - up, 6.4, 5.6, BLUE);
      }
      dragonHead(k, 3, -74, 1.12);
    },
  },
];

// Scintiluna and Scintistella: still the blue dragon with blue wings and a white tummy. A pale moon
// rises behind it, then a ring of golden stars turns about its head.
const scintidrago = scintillo[2].draw;
function moonBehind(k) {
  const [x, y, r] = [-36, -104, 25];
  k.glow(x, y, r * 1.6, '#dfe8fb');
  k.blob(x, y, r, r, '#eef2fc', { shade: 3 });
  for (const [dx, dy, size] of [[-8, -6, 6], [7, 4, 4.5], [-3, 11, 3.5]]) k.spot(x + dx, y + dy, size, size, '#d6def2');
}
scintillo.push(
  {
    box: [-80, -147, 69, 2.7],
    draw(k) {
      moonBehind(k);
      scintidrago(k);
      for (const [x, y] of [[-52, -60], [44, -98], [50, -40]]) k.star(x, y, 4 + k.sway(4, 1, x), '#eef2fc', { points: 4, inner: 0.4, width: k.line * 0.5 });
    },
  },
  {
    box: [-67, -141, 67, 2.7],
    draw(k) {
      k.glow(3, -84, 56, GLINT);
      scintidrago(k);
      for (let i = 0; i < 7; i += 1) {
        const a = k.t * 0.8 + (i / 7) * Math.PI * 2;
        k.star(3 + Math.cos(a) * 54, -112 + Math.sin(a) * 12, 6.5, GOLD, { turn: a, width: k.line * 0.6 });
      }
    },
  },
);
