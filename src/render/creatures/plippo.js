// Plippo, Spoutlet, Wavewhale, Deepsong, Leviatune: a little whale that sings. A round
// calf with a tiny spout, then one whose spout sings notes, then a whale riding its own
// wave, then a deep-sea singer with glowing spots, and at last a great whale crowned with water.

const BLUE = '#9fc8e8';
const DEEP = '#7fb0d8';
const BELLY = '#eef5fb';
const SPOUT = '#cfe8f5';
const NIGHT = '#8b9fd6';
const NIGHT_DEEP = '#6f84c4';
const GLEAM = '#bfeef0';
const GOLD = '#f6d38b';

function note(k, x, y, s, color = '#ffffff') {
  k.at(x, y, k.sway(3, 10, x), () => {
    k.stroke([[2.6, 0], [2.6, -9], [7, -7]], undefined, k.line * 0.9);
    k.blob(0, 0, 3.4, 2.6, color, { turn: -20, width: k.line * 0.8 });
  }, s);
}

/** Water rising from the blowhole at (x, y): `size` 1 is a small puff. */
function spout(k, x, y, size, jets = 1) {
  const pulse = 1 + k.sway(4, 0.12);
  for (let j = 0; j < jets; j += 1) {
    const turn = (j - (jets - 1) / 2) * 30;
    k.drop(x, y, 13 * size * pulse, 5 * size, turn, SPOUT, { width: k.line * 0.8 });
    k.at(x, y, turn, () => {
      k.blob(-4 * size, -13 * size * pulse, 2.6 * size, 2.4 * size, SPOUT, { width: k.line * 0.6 });
      k.blob(4 * size, -12 * size * pulse, 2.2 * size, 2 * size, SPOUT, { width: k.line * 0.6 });
    });
  }
}

/** The whale resting on its belly, facing right; `s` scales it. */
function whale(k, { s, skin = BLUE, deep = DEEP, glow = false, top = () => {}, front = () => {} }) {
  k.at(0, 0, 0, () => {
    const flick = k.sway(2.2, 8) - k.droop * 10;
    // The tail rises behind, with two flukes.
    k.taper([[-24, -10], [-36, -16], [-42, -26]], 12, 6, deep, { shade: 2 });
    k.at(-42, -27, -20 + flick, () => {
      k.drop(0, 0, 15, 7, -62, deep);
      k.drop(0, 0, 15, 7, 38, deep);
    });
    top();
    k.smooth([[-28, -2], [-32, -16], [-24, -31], [-4, -38], [18, -33], [30, -19], [28, -4], [12, 1]], skin, { shade: 4 });
    k.smooth([[-20, -2], [-8, -9], [10, -11], [26, -9], [27, -3], [10, 1]], BELLY, { outline: null });
    for (let i = 0; i < 4; i += 1) k.stroke([[-6 + i * 7, -9], [-4 + i * 7, -2]], '#d4e4f1', k.line * 0.6);
    if (glow) for (const [x, y] of [[-16, -24], [-8, -30], [-20, -14], [0, -26]]) k.spot(x, y, 2, 2, GLEAM);
    k.drop(6, -12, 13, 6, 150 + k.raise * 40 + k.sway(3, 6), deep, { width: k.line * 0.9 });
    k.cheeks(17, -14, 20, 3.4);
    k.eyes(16, -21, 14, 5, { iris: glow ? '#5a6ab0' : '#5a78a0' });
    k.mouth(22, -12, 3);
  }, s);
  front();
}

/** Water it rides on, with foam on the crests. */
function wave(k, s) {
  k.at(0, 0, 0, () => {
    const roll = k.sway(2, 2);
    const crest = (x) => [[x - 12, 0], [x - 10, -7 + roll], [x - 2, -10 + roll], [x + 4, -6 + roll], [x + 2, -3], [x + 10, 0]];
    for (const x of [-26, -8, 10, 28]) k.smooth(crest(x), '#bfe0f1', { width: k.line * 0.9 });
    for (const x of [-26, -8, 10, 28]) k.spot(x - 3, -8 + roll, 2.6, 1.6, '#ffffff');
  }, s);
}

export const plippo = [
  {
    box: [-60, -51, 34, 2.9],
    draw(k) {
      whale(k, { s: 1, top: () => spout(k, -2, -37, 0.7) });
    },
  },
  {
    box: [-66, -70, 37, 3.2],
    draw(k) {
      whale(k, {
        s: 1.1,
        top: () => {
          spout(k, -2, -37, 1);
          note(k, -18, -46 - (k.t * 8) % 8, 1);
        },
      });
    },
  },
  {
    box: [-71, -74, 49, 3.4],
    draw(k) {
      whale(k, {
        front: () => wave(k, 1.2),
        s: 1.2,
        top: () => {
          spout(k, -2, -37, 1.1, 2);
          note(k, -16, -50, 1);
          note(k, 10, -52, 0.9);
        },
      });
    },
  },
  {
    box: [-77, -89, 53, 3.6],
    draw(k) {
      k.glow(0, -40, 36, '#c9d3ef');
      whale(k, {
        front: () => wave(k, 1.3),
        s: 1.3,
        skin: NIGHT,
        deep: NIGHT_DEEP,
        glow: true,
        top: () => {
          spout(k, -2, -37, 1.1, 2);
          for (const [x, y, size] of [[-18, -52, 1], [12, -54, 1], [-4, -60, 0.8]]) note(k, x, y, size, GLEAM);
        },
      });
    },
  },
  {
    box: [-89, -107, 61, 4.1],
    draw(k) {
      k.glow(0, -50, 40, '#c9d3ef');
      // Notes circling round it.
      for (let i = 0; i < 5; i += 1) {
        const a = k.t * 0.8 + (i / 5) * Math.PI * 2;
        note(k, Math.cos(a) * 40, -50 + Math.sin(a) * 14, 1.1, i % 2 ? GOLD : GLEAM);
      }
      whale(k, {
        front: () => wave(k, 1.5),
        s: 1.5,
        skin: NIGHT,
        deep: NIGHT_DEEP,
        glow: true,
        top: () => {
          spout(k, -2, -37, 1.9, 3);
          k.star(-2, -46, 5, GOLD, { width: k.line * 0.7 });
        },
      });
    },
  },
];
