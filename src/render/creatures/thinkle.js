// Thinkle, Puzzlepus, Enigmopus, Octoracle, Dreamkraken: a clever octopus that loves puzzles.
// A small octopus holding a puzzle piece, then one in each of two arms, then question-mark
// spots and a mystery swirl, then a crystal ball and a seeing-gem, and at last a starry
// dream kraken with puzzle pieces circling it.

const SKIN = '#c9a6e0';
const DEEP = '#a983c7';
const SPOT = '#e3c9f0';
const NIGHT = '#7d76bf';
const NIGHT_DEEP = '#5f5aa3';
const NIGHT_SPOT = '#a9a3e0';
const GEM = '#9fe3dc';
const STAR = '#f6e3a0';
const PIECES = ['#f2c1d8', '#a9d8ea', '#f6e3a0', '#b8e0a8'];

/** A jigsaw piece: a square with a round knob on its top and right sides. */
function piece(k, x, y, r, fill, turn = 0) {
  const pts = [[-r, -r]];
  const knob = (cx, cy, from) => {
    for (let i = 0; i <= 8; i += 1) {
      const a = ((from + (i * 180) / 8) * Math.PI) / 180;
      pts.push([cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36]);
    }
  };
  knob(0, -r, 180);
  pts.push([r, -r]);
  knob(r, 0, 270);
  pts.push([r, r], [-r, r]);
  k.at(x, y, turn, () => k.poly(pts, fill, { width: k.line * 0.7 }));
}

/** A question mark drawn as a line with a dot under it. */
function query(k, x, y, size, color) {
  k.at(x, y, 0, () => {
    k.stroke([[-2, -3], [-1.4, -5], [0, -5.7], [1.8, -5], [2.1, -3.2], [0.6, -1.8], [0, 0]], color, k.line * 0.7);
    k.spot(0, 2, 0.9, 0.9, color);
  }, size);
}

/** One arm lying on the ground and curling up at its tip. */
function arm(k, x, side, len, fill, phase, tip) {
  const c = k.sway(2.4, 3, phase);
  const pts = [[x, -14], [x + side * 3, -6], [x + side * len * 0.45, -2], [x + side * len * 0.8, -2.2], [x + side * (len + 1), -7 + c], [x + side * len * 0.72, -10 + c]];
  k.taper(pts, 7, 2.2, fill, { shade: 1 });
  if (tip) k.spot(pts[5][0], pts[5][1], 1.6, 1.6, tip);
}

/** An arm lifted to the side, holding something up at (side * 24, -38). */
function lift(k, side, fill, hold) {
  const up = -k.raise * 5 + k.sway(2, 1.5, side);
  k.taper([[side * 11, -17], [side * 18, -19], [side * 24, -25 + up], [side * 24, -32 + up]], 6, 3, fill, { shade: 1 });
  hold(side * 24, -38 + up);
}

function octo(k, { s, skin = SKIN, deep = DEEP, spot = SPOT, back = () => {}, hold = [], marks, gem, starry, tip }) {
  k.at(0, 0, 0, () => {
    back();
    arm(k, -4, -1, 17, deep, 0, tip);
    arm(k, 4, 1, 17, deep, 1.4, tip);
    for (const [side, what] of hold) lift(k, side, skin, what);
    k.at(0, k.sway(2, 1.4) + k.nod, 0, () => {
      k.blob(0, -32, 18, 20, skin, { shade: 3 });
      for (const [x, y, r] of [[-9, -43, 3], [8, -45, 2.2], [11, -36, 1.8], [-12, -34, 1.6]]) k.spot(x, y, r, r, spot);
      if (marks) {
        query(k, -11, -38, 0.8, deep);
        query(k, 12, -40, 0.65, deep);
      }
      if (starry) for (const [x, y] of [[-6, -46], [4, -40], [-13, -30], [13, -30]]) k.star(x, y, 1.8, STAR, { outline: null });
      if (gem) {
        k.glow(0, -44, 8, GEM);
        k.poly([[0, -48.5], [3.2, -44], [0, -39.5], [-3.2, -44]], GEM, { width: k.line * 0.6 });
      }
      k.cheeks(0, -20, 22, 2.8);
      k.eyes(0, -25, 13, 5.2, { iris: '#7a5aa8' });
      k.mouth(0, -18.5, 2.4);
    });
    arm(k, -9, -1, 20, skin, 0.7, tip);
    arm(k, 9, 1, 20, skin, 2.1, tip);
    arm(k, -3, -1, 9, skin, 2.8, tip);
    arm(k, 3, 1, 9, skin, 3.5, tip);
  }, s);
}

const swirl = (k, y) => k.spiral(0, y + k.sway(1.5, 1.5), 7, 2.2, '#b996df', k.line * 0.8, k.t * 1.5);
const ball = (k) => (x, y) => {
  k.glow(x, y, 10, GEM);
  k.blob(x, y, 6.5, 6.5, '#c9f0ec', { width: k.line * 0.7 });
  k.spot(x - 2, y - 2.2, 1.8, 1.4, '#ffffff');
};
const circling = (k, n, r, y) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 0.7 + (i / n) * Math.PI * 2;
    piece(k, Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 3.4, PIECES[i % PIECES.length], k.t * 40 + i * 90);
  }
};

export const thinkle = [
  {
    box: [-34, -56, 34, 2.7],
    draw(k) {
      octo(k, { s: 1, hold: [[1, (x, y) => piece(k, x, y, 4.4, PIECES[0], 10)]] });
    },
  },
  {
    box: [-38, -63, 38, 3],
    draw(k) {
      octo(k, {
        s: 1.12,
        hold: [[-1, (x, y) => piece(k, x, y, 4.4, PIECES[1], -12)], [1, (x, y) => piece(k, x, y, 4.4, PIECES[0], 10)]],
      });
    },
  },
  {
    box: [-42, -90, 42, 3.3],
    draw(k) {
      octo(k, {
        s: 1.25,
        marks: true,
        back: () => swirl(k, -62),
        hold: [[-1, (x, y) => piece(k, x, y, 4.4, PIECES[1], -12)], [1, (x, y) => piece(k, x, y, 4.4, PIECES[2], 10)]],
      });
    },
  },
  {
    box: [-47, -105, 48, 3.6],
    draw(k) {
      k.glow(0, -44, 34, '#d8d2f2');
      octo(k, {
        s: 1.38,
        skin: '#a98ad6',
        deep: '#8c6dbd',
        spot: '#cbb6ee',
        marks: true,
        gem: true,
        tip: GEM,
        back: () => swirl(k, -66),
        hold: [[1, ball(k)], [-1, (x, y) => piece(k, x, y, 4.4, PIECES[3], -12)]],
      });
    },
  },
  {
    box: [-56, -98, 56, 3.9],
    draw(k) {
      k.glow(0, -50, 46, '#cfd2f5');
      circling(k, 4, 40, -62);
      octo(k, {
        s: 1.55,
        skin: NIGHT,
        deep: NIGHT_DEEP,
        spot: NIGHT_SPOT,
        marks: true,
        gem: true,
        starry: true,
        tip: STAR,
        hold: [[1, ball(k)], [-1, ball(k)]],
      });
    },
  },
];
