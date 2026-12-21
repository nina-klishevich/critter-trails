// Fawnbud, Sprigstep, Bramblehart, Blossomcrown, Verdantler: a fawn whose antlers grow
// and blossom. Two leaf buds, then twigs, then thorny branches, then branches in
// flower, and at last a crown like a whole flowering tree.

import { tint } from './kit.js';

const FAWN = '#dca77c';
const CREAM = '#fbeedc';
const HOOF = '#7d5d55';
const BARK = '#a8805f';
const LEAF = '#a2cf86';
const VEIN = '#7fb46a';
const PINK = '#f3bccb';
const GOLD = '#f6d38b';

function flower(k, x, y, r) {
  k.star(x, y, r, PINK, { points: 5, inner: 0.62, turn: x, width: k.line * 0.7 });
  k.spot(x, y, r * 0.32, r * 0.32, GOLD);
}

/**
 * One antler, drawn on the right of the head and mirrored. `branches` are paths of
 * [x, y]; `leaves` are [x, y, length, angle]; `flowers` are [x, y, r].
 */
function antlers(k, { branches = [], leaves = [], flowers = [], width = 3.4, canopy = false }, size = 1) {
  // Drawn wide and low: the points are spread outwards from the middle of the head.
  const out = (x, y) => [x * 1.2 - 1, (y + 12) * 0.62];
  k.at(0, -12, 0, () => k.both(() => {
    if (canopy) for (const [x, y, r] of [[30, -62, 13], [44, -50, 10], [16, -72, 11]]) k.fluff(...out(x, y), r, r * 0.8, 7, LEAF, { shade: 2 });
    branches.forEach((points, i) => k.tube(points.map(([x, y]) => out(x, y)), i ? width * 0.75 : width, BARK));
    leaves.forEach(([x, y, long, turn], i) => k.drop(...out(x, y), long * 1.25, long * 0.58, turn + k.sway(2.4, 4, i), i % 2 ? VEIN : LEAF, { vein: i % 2 ? null : VEIN, width: k.line * 0.8 }));
    flowers.forEach(([x, y, r]) => flower(k, ...out(x, y), r * 1.3));
  }), size);
}

function head(k, x, y, s, crown) {
  k.at(x, y + k.nod, 0, () => {
    crown();
    // Long soft ears that hang lower when it is sad.
    k.drop(-12, -6, 18, 7, -78 - k.droop * 40 + k.sway(2.2, 5), FAWN);
    k.drop(12, -7, 16, 6.5, 74 + k.droop * 40 - k.sway(2.2, 5), FAWN);
    k.at(-12, -6, -78 - k.droop * 40 + k.sway(2.2, 5), () => k.drop(0, -3, 11, 3.6, 0, '#f3c8b8', { outline: null }));
    k.smooth([[-15, 0], [-13, -13], [0, -17], [13, -12], [17, 0], [21, 8], [12, 14], [-3, 13], [-12, 8]], FAWN, { shade: 3 });
    k.smooth([[4, 5], [12, 1], [21, 6], [19, 12], [10, 14], [4, 11]], CREAM, { outline: null });
    k.spot(-3, -12, 3, 2, CREAM);
    k.cheeks(1, 5, 24, 3.6);
    k.eyes(3, -3, 16, 6.4, { iris: '#8a6a4f' });
    k.blob(19, 5, 3, 2.2, HOOF);
    k.mouth(13, 9, 3.4);
  }, s);
}

/** The body on four legs: `w` and `h` its size, `legs` how long they are, `at` the head. */
function deer(k, { w, h, legs, legW, at, s, crown, ruff = 0, spots = 3 }) {
  const top = -legs - h * 0.55;
  const far = tint(FAWN, -0.12);
  k.leg(-w * 0.55, top + h * 0.6, legW, far, { phase: 3.1, foot: HOOF });
  k.leg(w * 0.45, top + h * 0.6, legW, far, { phase: 0, foot: HOOF });
  k.drop(-w * 0.95, top - h * 0.2, h * 0.55, h * 0.28, -60 + k.sway(5, 10) - k.droop * 30, CREAM);
  k.blob(0, top, w, h * 0.55, FAWN, { shade: 3 });
  k.spot(w * 0.15, top + h * 0.28, w * 0.6, h * 0.22, CREAM);
  for (let i = 0; i < spots; i += 1) k.spot(-w * 0.55 + i * w * 0.42, top - h * 0.22 + (i % 2) * h * 0.14, 2.4 + h * 0.03, 2 + h * 0.025, CREAM);
  k.leg(-w * 0.45, top + h * 0.6, legW, FAWN, { phase: 0, foot: HOOF });
  k.leg(w * 0.6, top + h * 0.6, legW, FAWN, { phase: 3.1, foot: HOOF });
  k.tube([[w * 0.6, top - h * 0.1], [at[0] - 4, at[1] + 6 * s]], h * 0.42, FAWN);
  // A collar of leaves where the neck meets the body.
  for (let i = 0; i < ruff; i += 1) {
    const [x, y] = [w * 0.4 + i * 4.2, top - h * 0.36 + i * 1.6];
    if (ruff > 4 && i % 2) flower(k, x, y + 5, 4.2);
    else k.drop(x, y, 12, 6, 172 - i * 8 + k.sway(2, 3, i), LEAF, { vein: VEIN, width: k.line * 0.8 });
  }
  head(k, at[0], at[1], s, crown);
}

const SPROUT = { leaves: [[4, -14, 12, 20], [3, -13, 9, -30]] };
const TWIG = {
  branches: [[[4, -12], [7, -22], [13, -31]], [[7, -21], [15, -24]]],
  leaves: [[13, -31, 11, 30], [15, -24, 9, 80], [6, -18, 8, -40]],
  width: 3,
};
const BRAMBLE = {
  branches: [[[4, -12], [8, -26], [17, -40], [27, -50]], [[8, -26], [20, -29]], [[17, -40], [15, -53]], [[23, -46], [33, -44]]],
  leaves: [[27, -50, 13, 40], [20, -29, 11, 84], [15, -53, 11, -6], [33, -44, 10, 70], [11, -33, 9, -40]],
  width: 3.6,
};
const BLOSSOM = {
  ...BRAMBLE,
  flowers: [[27, -51, 6], [20, -30, 5], [15, -54, 5], [33, -45, 4.5], [9, -24, 4]],
};
const GROVE = {
  branches: [[[4, -12], [8, -28], [18, -44], [30, -56], [38, -66]], [[8, -28], [24, -32], [32, -28]], [[18, -44], [16, -60], [20, -72]], [[30, -56], [44, -54]], [[24, -32], [28, -42]]],
  leaves: [[38, -66, 14, 40], [32, -28, 12, 96], [20, -72, 13, 4], [44, -54, 12, 74], [28, -42, 11, 30], [12, -36, 10, -46], [26, -62, 10, -20]],
  flowers: [[38, -67, 6.5], [32, -29, 5], [20, -73, 6], [44, -55, 5], [28, -43, 4.5], [10, -22, 4], [24, -50, 4]],
  width: 4,
  canopy: true,
};

export const fawnbud = [
  {
    box: [-32, -80, 48, 0.6],
    draw(k) {
      deer(k, { w: 17, h: 24, legs: 16, legW: 5, at: [17, -50], s: 1, crown: () => antlers(k, SPROUT), spots: 3 });
    },
  },
  {
    box: [-38, -110, 56, 0.6],
    draw(k) {
      deer(k, { w: 22, h: 26, legs: 26, legW: 5.6, at: [24, -70], s: 1.04, crown: () => antlers(k, TWIG), spots: 4 });
    },
  },
  {
    box: [-55, -146, 89, 0.6],
    draw(k) {
      deer(k, { w: 34, h: 36, legs: 30, legW: 7.6, at: [36, -90], s: 1.24, crown: () => antlers(k, BRAMBLE, 0.8), ruff: 4, spots: 4 });
    },
  },
  {
    box: [-61, -155, 98, 0.6],
    draw(k) {
      for (let i = 0; i < 5; i += 1) {
        const fall = (k.t * 0.3 + i / 5) % 1;
        k.at(-40 + i * 19 + Math.sin(k.t + i) * 6, -110 + fall * 100, k.t * 90 + i * 70, () => k.drop(0, 0, 7, 4, 0, PINK, { width: k.line * 0.6 }));
      }
      deer(k, { w: 38, h: 39, legs: 32, legW: 8.4, at: [40, -96], s: 1.3, crown: () => antlers(k, BLOSSOM, 0.8), ruff: 5, spots: 4 });
    },
  },
  {
    box: [-70, -178, 123, 0.6],
    draw(k) {
      k.glow(28, -130, 46, '#f5e3a0');
      for (let i = 0; i < 7; i += 1) {
        const fall = (k.t * 0.28 + i / 7) % 1;
        k.at(-56 + i * 19 + Math.sin(k.t + i) * 6, -140 + fall * 130, k.t * 90 + i * 70, () => k.drop(0, 0, 7, 4, 0, PINK, { width: k.line * 0.6 }));
      }
      deer(k, { w: 42, h: 42, legs: 33, legW: 9, at: [44, -101], s: 1.36, crown: () => antlers(k, GROVE, 0.8), ruff: 7, spots: 5 });
    },
  },
];
