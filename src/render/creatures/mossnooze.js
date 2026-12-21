// Mossnooze, Drowsifern, Slothgrove, Canopaw, Jungledream: a sleepy sloth with a garden
// on its back. A tuft of moss, then ferns, then a little garden with toadstools, then a
// palm tree, and at last a whole jungle with vines and flowers.

const FUR = '#bfa68a';
const DEEP = '#a08a72';
const FACE = '#f1e5d0';
const MASK = '#8f7865';
const CLAW = '#f6ead6';
const MOSS = '#a2cf86';
const FERN = '#7fb46a';
const CAP = '#e9a49a';
const BLOOM = '#f3bccb';
const GOLD = '#f6d38b';
const TRUNK = '#b58a65';

function head(k, x, y) {
  k.at(x, y + k.nod, k.sway(1.2, 3), () => {
    k.blob(0, 0, 17, 15.5, FUR, { shade: 3 });
    k.fluff(-3, -14, 7, 3.6, 5, MOSS, { width: k.line * 0.8 });
    k.smooth([[-8, 2], [-5, -7], [5, -9], [15, -5], [17, 4], [12, 11], [2, 12], [-6, 9]], FACE, { outline: null });
    // The sleepy dark streaks a sloth has under its eyes.
    k.spot(-0.5, 0.5, 6, 3.4, MASK, 24);
    k.spot(11, 0.5, 5.2, 3.2, MASK, -24);
    k.eyes(5, -1.5, 11.5, 4.6, { iris: '#6b5a4c' });
    k.blob(5.5, 5.5, 2.8, 2, '#5f4a44');
    k.mouth(5.5, 8.6, 2.8);
  });
}

/** An arm that hangs from the shoulder and hugs the tummy, three pale claws at the end. */
function arm(k, from, to, fill, wave = 0) {
  const end = [to[0], to[1] - wave];
  k.tube([from, [(from[0] + end[0]) / 2 + 4, (from[1] + end[1]) / 2], end], 7.5, fill);
  for (let i = -1; i <= 1; i += 1) k.drop(end[0] + 2, end[1] + 1 + i * 2.2, 6, 2.4, 105 + i * 18, CLAW, { width: k.line * 0.7 });
}

function fern(k, x, y, long, turn, i = 0) {
  k.at(x, y, turn + k.sway(1.6, 4, i), () => {
    k.stroke([[0, 0], [1, -long * 0.5], [3, -long]], FERN, k.line * 0.9);
    for (let j = 1; j < 5; j += 1) {
      const up = -long * (0.2 + j * 0.18);
      k.drop(1 + j * 0.4, up, long * (0.36 - j * 0.05), 3, -62, MOSS, { width: k.line * 0.6 });
      k.drop(1 + j * 0.4, up, long * (0.36 - j * 0.05), 3, 62, MOSS, { width: k.line * 0.6 });
    }
  });
}

function toadstool(k, x, y, r) {
  k.tube([[x, y], [x, y - r * 1.1]], r * 0.55, FACE);
  k.smooth([[x - r, y - r], [x - r * 0.7, y - r * 1.7], [x, y - r * 2], [x + r * 0.7, y - r * 1.7], [x + r, y - r]], CAP);
  k.spot(x - r * 0.3, y - r * 1.55, r * 0.22, r * 0.18, '#ffffff');
}

function palm(k, x, y, tall) {
  k.taper([[x, y], [x - 3, y - tall * 0.5], [x + 2, y - tall]], 7, 5, TRUNK);
  for (let i = 0; i < 4; i += 1) k.stroke([[x - 4, y - tall * (0.2 + i * 0.2)], [x + 3, y - tall * (0.22 + i * 0.2)]], '#8f6a4e', k.line * 0.6);
  for (const [turn, long] of [[-80, 26], [-35, 24], [10, 22], [55, 24], [100, 22]]) k.drop(x + 2, y - tall, long, 7, turn + k.sway(1.4, 5, turn), FERN, { vein: '#5f9a56', bend: turn > 0 ? 4 : -4 });
  k.blob(x + 4, y - tall + 4, 3.6, 3.6, '#9a7356');
  k.blob(x - 1, y - tall + 5, 3.6, 3.6, '#9a7356');
}

/** Sitting sloth, `s` times the size of the first stage's body. */
function sloth(k, { s, garden, front = () => {} }) {
  const breathe = k.sway(1.3, 0.8);
  k.at(0, 0, 0, () => {
    k.blob(-14, -5, 10, 6, DEEP);
    k.smooth([[-22, -2], [-27, -20], [-20, -40], [-6, -49 - breathe], [10, -45], [20, -26], [19, -6], [6, 1]], FUR, { shade: 4 });
    k.blob(2, -22, 12, 15, FACE, { outline: null });
    garden();
    k.foot(8, -4, 9, 5, DEEP, 0);
    for (let i = 0; i < 3; i += 1) k.drop(15, -3 + i * 0.5, 5, 2.2, 95 + i * 4 - 8, CLAW, { width: k.line * 0.6 });
    arm(k, [-6, -38], [12, -18], DEEP, k.raise * 14);
    arm(k, [12, -36], [20, -16], FUR, k.raise * 18);
    head(k, 6, -54);
    front();
  }, s);
}

/** The garden grows on the hump of its back, behind the head. */
const BACK = [-15, -40];
const at = (dx, dy) => [BACK[0] + dx, BACK[1] + dy];

function patch(k, r) {
  k.fluff(...at(0, 2), r, r * 0.55, 7, MOSS, { shade: 2 });
}

export const mossnooze = [
  {
    box: [-28, -68, 28, 3],
    draw(k) {
      sloth(k, { s: 0.92, garden: () => patch(k, 8) });
    },
  },
  {
    box: [-37, -77, 32, 3.3],
    draw(k) {
      sloth(k, {
        s: 1.04,
        garden: () => {
          fern(k, ...at(-4, 0), 24, -30, 1);
          fern(k, ...at(3, -2), 20, 6, 2);
          patch(k, 10);
        },
      });
    },
  },
  {
    box: [-50, -84, 34, 3.5],
    draw(k) {
      sloth(k, {
        s: 1.12,
        garden: () => {
          fern(k, ...at(-7, 2), 28, -42, 1);
          fern(k, ...at(0, -2), 30, -10, 2);
          patch(k, 12);
          toadstool(k, ...at(-6, 0), 5);
          toadstool(k, ...at(6, -2), 4);
          k.star(...at(1, -4), 4, BLOOM, { inner: 0.6, width: k.line * 0.7 });
        },
      });
    },
  },
  {
    box: [-63, -120, 38, 3.9],
    draw(k) {
      sloth(k, {
        s: 1.28,
        garden: () => {
          palm(k, ...at(-4, 0), 30);
          fern(k, ...at(-9, 2), 28, -50, 1);
          patch(k, 13);
          toadstool(k, ...at(-8, 0), 5);
          toadstool(k, ...at(7, -2), 4);
          k.star(...at(2, -4), 4.5, BLOOM, { inner: 0.6, width: k.line * 0.7 });
        },
      });
    },
  },
  {
    box: [-77, -141, 43, 4.5],
    draw(k) {
      k.glow(-14, -86, 38, '#d8efc0');
      sloth(k, {
        s: 1.4,
        garden: () => {
          palm(k, ...at(-10, 0), 26);
          palm(k, ...at(2, -2), 34);
          fern(k, ...at(-12, 3), 28, -58, 1);
          patch(k, 15);
          toadstool(k, ...at(-9, 0), 5);
          for (const [x, y] of [[-3, -4], [6, -3], [-14, -1]]) k.star(...at(x, y), 4.5, BLOOM, { inner: 0.6, width: k.line * 0.7 });
          // Short vines with flowers hang from the tall palm's crown.
          for (const [dx, len] of [[-12, 16], [14, 20]]) {
            const swing = k.sway(1.5, 2, dx);
            const [x, y] = at(4 + dx, -34);
            k.stroke([[x, y], [x + swing, y + len / 2], [x + swing * 1.6, y + len]], FERN, k.line * 0.9);
            k.star(x + swing * 1.6, y + len, 3.6, GOLD, { inner: 0.6, width: k.line * 0.6 });
          }
        },
      });
    },
  },
];
