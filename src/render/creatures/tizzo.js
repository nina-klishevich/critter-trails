// Tizzo, Gufiamma, Fenifiamma: a fire that grows. A round orange owlet with a flame tuft,
// then a big red owl with flaming ear tufts, then a phoenix with a long burning tail. The big
// pale rings round the eyes, the yellow feet and the three-pronged flame on the head stay on.
// The first two follow their models in ../owls3d.js.

const ORANGE = '#f0a26e';
const RUST = '#dc8459';
const CREAM = '#fff3dc';
const BELLY = '#f8dcb0';
const YELLOW = '#f2c668';
const RED = '#d97a64';
const DARK = '#b25c4d';
const FLAME = '#ee8b58';
const GLOW = '#fbdc92';
const TEAL = '#4fa79c';
const AMBER = '#d9963f';

/** One flame with a pale heart, rooted at (0, 0). */
function flame(k, x, y, length, turn, phase = 0) {
  k.at(x, y, turn + k.sway(5, 4, phase), () => {
    const tall = length * (1 - k.droop * 0.3) + k.sway(9, length * 0.05, phase);
    k.flame(0, 0, tall, length * 0.3, 0, FLAME);
    k.form(() => {
      k.ctx.ellipse(0, -tall * 0.24, length * 0.13, tall * 0.2, 0, 0, Math.PI * 2);
    }, GLOW, { outline: null });
  });
}

/** Three flames, the middle one the tallest. */
function tuft(k, x, y, size) {
  k.glow(x, y - size * 0.5, size * 0.85 + k.sway(4, size * 0.05), GLOW);
  flame(k, x - size * 0.28, y, size * 0.72, -26, 1);
  flame(k, x + size * 0.28, y, size * 0.72, 26, 2);
  flame(k, x, y, size, 0);
}

const toes = (k, x, phase, s = 1) => {
  const step = k.swing(phase);
  const lift = Math.max(0, k.swing(phase + 1.57)) * 3;
  for (const dx of [-5, 0, 5]) k.blob(x + (dx + step * 3) * s, -3.7 * s - lift, 3.5 * s, 3.4 * s, YELLOW);
};

/** The pale rings, eyes and beak. */
function face(k, x, y, s, iris, beak = 1) {
  k.at(x, y, 0, () => {
    k.blob(-11, 0, 13.5, 14.5, CREAM, { width: k.line * 0.8 });
    k.blob(12, 0, 12.5, 14.5, CREAM, { width: k.line * 0.8 });
    k.spot(0.5, 0, 6, 8, CREAM);
    k.eyes(0.5, 0, 21, 8, { iris, far: 0.94 });
    if (k.open > 0) k.drop(1, 7 + k.open * 2.5, 9 * beak, 5, 180, DARK);
    k.drop(1, 5, 11 * beak, 7, 180, YELLOW);
    if (k.pose === 'hungry') k.drop(6, 13, 7, 3, 180, '#bfe0ec', { width: k.line * 0.5 });
  }, s);
}

/** Small arcs in the down of the chest. */
const down = (k, spots, color) => {
  for (const [x, y] of spots) k.stroke([[x - 3.6, y - 1.5], [x, y + 3], [x + 3.6, y - 1.5]], color, k.line);
};

export const tizzo = [
  {
    box: [-40, -103, 40, 2.5],
    draw(k) {
      for (const turn of [196, 164]) k.plume(0, -12, 11, 7, turn, RUST);
      tuft(k, 0, -70 + k.nod, 29);
      toes(k, -11, 0, 1.05);
      toes(k, 12, 3.1, 1.05);
      k.smooth([[0, -76], [20, -69], [30, -46], [28, -21], [13, -6], [-13, -6], [-28, -21], [-30, -46], [-20, -69]], ORANGE, { shade: 5 });
      k.smooth([[1, -36], [15, -32], [18, -20], [11, -9], [-9, -9], [-16, -20], [-13, -32]], BELLY, { outline: null });
      down(k, [[-5, -25], [7, -25], [1, -17]], RUST);
      k.both((side) => k.at(27, -42, -k.raise * 66 + k.sway(3, 3, side) + 4 - k.droop * 5, () => {
        k.smooth([[-4, -4], [4, 0], [8, 12], [6, 24], [0, 22], [-4, 26], [-7, 12]], RUST, { shade: 2 });
      }));
      k.at(0, k.nod, 0, () => {
        face(k, 1, -48, 1, TEAL, 0.85);
        k.cheeks(1, -33, 42, 4);
      });
    },
  },
  {
    box: [-63, -114, 63, 3.5],
    draw(k) {
      for (const turn of [202, 180, 158]) k.plume(0, -12, 13, 8, turn, DARK);
      // Wings like a cloak: lifted wide in a fight, close to the body at rest.
      k.both((side) => k.at(23, -56, -12 - k.raise * 34 + k.droop * 12 + k.sway(2.4, 3), () => {
        for (const [turn, long] of [[172, 40], [154, 41], [136, 37]]) k.plume(0, 4, long, 9, turn, DARK);
        k.smooth([[-6, -9], [9, -8], [20, 5], [19, 22], [8, 27], [-4, 14]], RED, { shade: 3 });
        k.smooth([[2, 1], [11, 4], [13, 16], [7, 19], [1, 10]], BELLY, { outline: null });
      }));
      toes(k, -11, 0, 1.2);
      toes(k, 12, 3.1, 1.2);
      k.smooth([[0, -70], [20, -62], [29, -40], [26, -18], [12, -6], [-12, -6], [-26, -18], [-29, -40], [-20, -62]], RED, { shade: 5 });
      k.smooth([[1, -48], [15, -42], [18, -24], [11, -10], [-9, -10], [-16, -24], [-13, -42]], BELLY, { width: k.line * 0.7 });
      down(k, [[-6, -32], [7, -32], [0.5, -25], [-6, -18], [7, -18]], DARK);
      k.at(0, k.nod, 0, () => {
        k.both((side) => k.at(18, -84, 24 + k.droop * 34 + k.sway(2.2, 2), () => {
          flame(k, 0, -9, 17, 0, side);
          k.drop(0, 5, 19, 10, 0, RED);
        }));
        tuft(k, 0, -90, 18);
        k.smooth([[0, -95], [19, -90], [29, -75], [27, -58], [14, -48], [-13, -48], [-27, -58], [-29, -75], [-19, -90]], RED, { shade: 4 });
        // Brows that sweep up towards the ears.
        k.both(() => k.drop(3, -84, 20, 4.6, 66, DARK, { outline: null }));
        face(k, 0.5, -69, 1.06, AMBER, 1.1);
      });
    },
  },
  {
    box: [-67, -122, 63, 3],
    draw(k) {
      const wag = k.sway(1.8, 4);
      // The tail: long feathers that burn at the ends, trailing to the left.
      for (const [turn, long, color] of [[-104, 50, DARK], [-46, 50, DARK], [-90, 55, RED], [-60, 55, RED], [-75, 58, FLAME]]) {
        k.at(-8, -20, turn - k.droop * 8 + wag * (long / 58), () => {
          k.plume(0, 0, long, long * 0.17, 0, color);
          k.drop(0, -long * 0.5, long * 0.4, long * 0.13, 0, GLOW, { outline: null });
        });
      }
      const beat = -k.raise * 10 + k.droop * 60 + k.sway(2.4, 4);
      const spread = 1 - k.droop * 0.3;
      k.both((side) => k.at(18, -54, beat, () => {
        // Raised wings of flame-shaped feathers, the longest on top.
        for (const [turn, long, color] of [[118, 27, DARK], [92, 34, RED], [67, 40, FLAME], [43, 46, RED]]) {
          k.at(4, 0, turn + k.sway(3, 1.5, side + turn), () => {
            k.drop(0, 0, long, 15, 0, color);
            k.drop(0, -long * 0.4, long * 0.44, 7.5, 0, GLOW, { outline: null });
          });
        }
        k.smooth([[-8, -8], [6, -15], [19, -15], [20, -3], [10, 9], [-5, 12]], RED, { shade: 3 });
      }, spread));
      toes(k, -10, 0, 1.25);
      toes(k, 12, 3.1, 1.25);
      k.smooth([[0, -72], [19, -64], [27, -42], [24, -18], [11, -6], [-10, -6], [-24, -18], [-27, -42], [-18, -64]], RED, { shade: 5 });
      // A breast of golden feathers.
      for (const [y, xs] of [[-25, [-10, 1, 12]], [-34, [-5, 7]], [-42, [-10, 1, 12]]]) for (const x of xs) k.plume(x, y, 16, 9.5, 180, y === -36 ? GLOW : YELLOW, { width: k.line * 0.7 });
      k.at(0, k.nod, 0, () => {
        k.glow(0, -100, 14 + k.sway(3, 0.8), GLOW);
        for (const [turn, long] of [[-44, 21], [40, 20], [-22, 26], [20, 25], [0, 28]]) {
          k.at(0, -82, turn * (1 + k.droop * 0.5) + k.sway(4, 2, turn), () => {
            k.drop(0, 0, long, 9.5, 0, Math.abs(turn) > 30 ? RED : FLAME);
            k.drop(0, -long * 0.4, long * 0.42, 4.6, 0, GLOW, { outline: null });
          });
        }
        k.smooth([[0, -95], [19, -89], [28, -74], [25, -58], [13, -49], [-12, -49], [-25, -58], [-28, -74], [-19, -89]], RED, { shade: 4 });
        k.both(() => k.drop(3, -83, 17, 4.4, 70, YELLOW, { width: k.line * 0.6 }));
        face(k, 0.5, -70, 1.04, TEAL, 1.15);
      });
    },
  },
];

// Fenisole and Feniaurora: a sun rises behind the phoenix, then ribbons in the colours of dawn.
const fenifiamma = tizzo[2].draw;
function sunBehind(k, r) {
  k.at(0, -74, k.t * 10, () => {
    k.glow(0, 0, r * 1.5, GLOW);
    for (let i = 0; i < 12; i += 1) k.drop(0, 0, r * 1.3 + (i % 2) * 8, 11, i * 30, i % 2 ? FLAME : YELLOW);
    k.blob(0, 0, r, r, GLOW, { width: k.line * 0.8 });
  });
}
tizzo.push(
  {
    box: [-69, -134, 63, 5.2],
    draw(k) {
      sunBehind(k, 38);
      fenifiamma(k);
    },
  },
  {
    box: [-93, -146, 93, 5.2],
    draw(k) {
      // Great dawn-coloured feathers fanned out behind the wings.
      k.both(() => k.at(16, -62, k.sway(2, 3) - k.raise * 8 + k.droop * 30, () => {
        [[38, '#c9b8e8'], [58, '#f4b8c4'], [80, '#f6c3a0'], [102, '#f4b8c4']].forEach(([turn, color], i) => {
          k.drop(0, 0, 84 - i * 8, 22, turn - 12, color, { width: k.line * 0.8 });
          k.at(0, 0, turn - 12, () => k.drop(0, -22, 44 - i * 4, 8, 0, '#fff0f3', { outline: null }));
        });
      }));
      sunBehind(k, 30);
      fenifiamma(k);
      for (const [x, y] of [[-46, -96], [44, -104], [52, -24]]) k.star(x, y, 4 + k.sway(4, 1, x), '#f4b8c4', { points: 4, inner: 0.4, width: k.line * 0.5 });
    },
  },
);
