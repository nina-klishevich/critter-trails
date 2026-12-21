// Digsy, Gemsnout, Crystamole, Geodelver, Diamole: a mole that grows crystals.
// A round mole with big digging paws and one little crystal, then a gem on its snout,
// then a cluster on its back, then a purple geode back on a heap of earth, and at last
// a mole covered in shining diamonds.

const FUR = '#a58a78';
const DEEP = '#8a705f';
const PINK = '#f2b6c4';
const PAW = '#f0c6b8';
const EARTH = '#b5967a';
const BLUE = '#a9d8ea';
const LILAC = '#c9b3ee';
const PURPLE = '#a68ad8';
const DIAMOND = '#e6f6fb';

/** A pointed crystal standing on (x, y), `h` tall and `w` wide, leaning by `turn`. */
function crystal(k, x, y, h, w, fill, turn = 0) {
  k.at(x, y, turn, () => {
    k.poly([[-w, 0], [-w, -h], [0, -h - w * 1.2], [w, -h], [w, 0]], fill, { width: k.line * 0.7 });
    k.poly([[-w * 0.2, -1], [-w * 0.2, -h], [0, -h - w * 0.9], [w * 0.55, -h], [w * 0.55, -1]], 'rgba(255,255,255,0.4)', { outline: null });
  });
}

function twinkle(k, x, y, r, phase) {
  const s = 0.5 + Math.max(0, Math.sin(k.t * 3 + phase)) * 0.7;
  k.star(x, y, r * s, '#ffffff', { points: 4, inner: 0.3, outline: null });
}

function head(k, { snout }) {
  k.at(0, -30 + k.nod, 0, () => {
    k.blob(0, 0, 13, 11, FUR, { shade: 3 });
    k.blob(0, 6, 6, 4.6, PAW);
    k.blob(0, 4.4, 3, 2.3, PINK);
    if (snout) crystal(k, 0, 3, 3, 2, BLUE);
    k.cheeks(0, 4, 20, 2.4);
    k.eyes(0, -2, 12, 3.4, { iris: '#5b4a48' });
    k.mouth(0, 9, 1.6);
  });
}

/** A round mole facing us, sitting with its big pink digging paws out in front. */
function mole(k, { s, fur = FUR, back = () => {}, top, snout, coat = () => {} }) {
  k.at(0, 0, 0, () => {
    back();
    k.blob(0, -16, 17, 16, fur, { shade: 3 });
    k.blob(0, -13, 10, 10, '#c9b2a2', { outline: null });
    coat();
    for (const side of [-1, 1]) k.foot(side * 8, -2.4, 5.5, 2.6, PAW, side > 0 ? 3.1 : 0);
    const dig = k.pose === 'attack' ? 4 : 0;
    for (const side of [-1, 1]) {
      k.at(side * (14 + dig), -14 - k.raise * 6 + k.sway(3, 1, side), side * 20, () => {
        k.blob(0, 0, 6.5, 5.5, PAW);
        for (const dx of [-3.4, -1.1, 1.1, 3.4]) k.drop(dx, 4, 3.4, 1.3, 180, '#f6efe6', { width: k.line * 0.4 });
      });
    }
    head(k, { snout });
    if (top) top();
  }, s);
}

const heap = (k, w) => k.smooth([[-w, 0], [-w * 0.7, -6], [-w * 0.2, -9], [w * 0.3, -8], [w * 0.8, -5], [w, 0]], EARTH, { shade: 2 });

export const digsy = [
  {
    box: [-27, -51, 27, 2.1],
    draw(k) {
      mole(k, { s: 1, top: () => crystal(k, 4, -40 + k.nod, 6, 2.6, BLUE, 15) });
    },
  },
  {
    box: [-30, -58, 30, 2.2],
    draw(k) {
      mole(k, { s: 1.1, snout: true, top: () => crystal(k, 4, -40 + k.nod, 7, 2.8, BLUE, 15) });
    },
  },
  {
    box: [-33, -63, 33, 2.4],
    draw(k) {
      mole(k, {
        s: 1.22,
        snout: true,
        back: () => [[-12, -24, 12, -30], [0, -30, 15, 0], [12, -24, 11, 30]].forEach(([x, y, h, t], i) => crystal(k, x, y, h, 3.6, i % 2 ? LILAC : BLUE, t)),
      });
    },
  },
  {
    box: [-36, -71, 40, 2.5],
    draw(k) {
      heap(k, 30);
      mole(k, {
        s: 1.32,
        snout: true,
        back: () => {
          k.blob(0, -24, 19, 12, PURPLE, { width: k.line * 0.8 });
          [[-14, -24, 12, -40], [-6, -30, 15, -14], [3, -31, 17, 6], [12, -27, 13, 28], [18, -20, 9, 50]].forEach(([x, y, h, t], i) => crystal(k, x, y, h, 3.4, i % 2 ? LILAC : PURPLE, t));
        },
      });
    },
  },
  {
    box: [-46, -96, 46, 2.7],
    draw(k) {
      k.glow(0, -50, 44, '#e6f2fb');
      heap(k, 36);
      mole(k, {
        s: 1.46,
        snout: true,
        back: () => {
          [[-16, -22, 12, -45], [-8, -30, 16, -18], [0, -33, 22, 0], [8, -30, 16, 18], [16, -22, 12, 45]].forEach(([x, y, h, t], i) => crystal(k, x, y, h, 4, i === 2 ? DIAMOND : i % 2 ? LILAC : BLUE, t));
        },
      });
      for (const [x, y, p] of [[-30, -60, 0], [26, -74, 2], [34, -40, 4], [-38, -34, 1]]) twinkle(k, x, y, 4, p);
    },
  },
];
