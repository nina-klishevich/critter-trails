// Zipwing, Hummavolt, Flashfeather, Arcplume, Lightningale: a hummingbird with lightning
// feathers. A buzzing fluffball, then a quick little darter, then wings edged with
// lightning, then a crest of crackling plumes, and at last a long tail of lightning ribbons.

const TEAL = '#8fd3c0';
const DEEP = '#6cbfa8';
const BELLY = '#f4f1e0';
const THROAT = '#f2a7b8';
const BOLT = '#f3d76b';
const SPARK = '#fbf3c4';

/** A zigzag bolt from (x, y), `long` units, turned. */
function bolt(k, x, y, long, turn, fill = BOLT) {
  const w = long * 0.22;
  k.at(x, y, turn, () => k.poly([[-w * 0.5, 0], [w * 0.6, 0], [w * 0.2, -long * 0.4], [w * 1.1, -long * 0.42], [-w * 0.2, -long], [0, -long * 0.55], [-w, -long * 0.53]], fill, { outline: '#b8973f', width: k.line * 0.6 }));
}

/** Wings beating so fast they blur: drawn twice, one see-through. */
function wings(k, x, y, long, edge = 0) {
  const beat = Math.sin(k.t * 38) * 18 - k.droop * 30 + k.raise * 10;
  const was = k.ctx.globalAlpha;
  for (const [a, alpha] of [[beat + 18, 0.35], [beat, 1]]) {
    k.ctx.globalAlpha = was * alpha;
    k.drop(x, y, long, long * 0.34, -28 - a, DEEP, { vein: TEAL });
    if (edge) for (let i = 0; i < edge; i += 1) k.at(x, y, -28 - a, () => bolt(k, 2, -long * (0.4 + i * 0.2), 8, 30, BOLT));
  }
  k.ctx.globalAlpha = was;
}

function head(k, x, y, s, beak, crest = () => {}) {
  k.at(x, y + k.nod, 0, () => {
    crest();
    // The long, thin beak.
    k.poly([[10, -1], [10 + beak, 1.5], [10, 4]], '#5f4a44', { width: k.line * 0.7 });
    k.blob(0, 0, 13, 12, TEAL, { shade: 3 });
    k.smooth([[-2, 6], [6, 3], [13, 5], [10, 11], [1, 12]], THROAT, { outline: null });
    k.cheeks(3, 3, 18, 2.8);
    k.eyes(3, -2, 12, 4.6, { iris: '#3f6a62' });
    if (k.pose !== 'idle' && k.pose !== 'walk') k.mouth(10, 5, 2);
  }, s);
}

/** Perched on tiny feet; `s` scales it, `tail` and `top` add to the stage. */
function bird(k, { s, beak = 12, edge = 0, wingLong = 20, tail, crest, glow = 0 }) {
  k.at(0, 0, 0, () => {
    if (glow) k.glow(0, -32, 24 * glow, SPARK);
    tail();
    for (const x of [-3, 4]) k.stroke([[x, -10], [x + 1, -2], [x + 4, -1]], '#5f4a44', k.line * 0.9);
    k.smooth([[-14, -14], [-10, -26], [2, -30], [12, -24], [12, -12], [2, -8], [-8, -8]], TEAL, { shade: 3 });
    k.blob(3, -15, 8, 6, BELLY, { outline: null });
    wings(k, -4, -24, wingLong, edge);
    head(k, 8, -36, 1, beak, crest);
  }, s);
}

const forkTail = (long, fill = BOLT) => (k) => {
  for (const turn of [-118, -98]) k.drop(-12, -14, long, 4.5, turn + k.sway(4, 4, turn), fill, { width: k.line * 0.8 });
};

export const zipwing = [
  {
    box: [-26, -51, 29, 0.7],
    draw(k) {
      bird(k, { s: 1, beak: 9, wingLong: 16, tail: () => forkTail(12, DEEP)(k) });
    },
  },
  {
    box: [-35, -57, 37, 0.7],
    draw(k) {
      bird(k, { s: 1.12, beak: 13, wingLong: 20, tail: () => forkTail(17)(k) });
    },
  },
  {
    box: [-42, -70, 44, 0.8],
    draw(k) {
      bird(k, {
        s: 1.24,
        beak: 15,
        wingLong: 24,
        edge: 1,
        tail: () => forkTail(20)(k),
        crest: () => k.drop(-4, -10, 9, 3.5, -30 + k.sway(5, 6), BOLT, { width: k.line * 0.8 }),
      });
    },
  },
  {
    box: [-48, -77, 48, 0.8],
    draw(k) {
      bird(k, {
        s: 1.32,
        beak: 16,
        wingLong: 26,
        edge: 2,
        glow: 1,
        tail: () => {
          forkTail(22)(k);
          bolt(k, -12, -14, 18, -112 + k.sway(5, 6));
        },
        crest: () => [-50, -24, 2].forEach((turn, i) => k.drop(-3 + i * 3, -9, 13 - i, 4.5, turn + k.sway(5, 6, i), i % 2 ? SPARK : BOLT, { outline: '#b8973f', width: k.line * 0.7 })),
      });
    },
  },
  {
    box: [-83, -96, 55, 0.8],
    draw(k) {
      // Little sparks dancing round it.
      for (let i = 0; i < 6; i += 1) {
        const a = k.t * 1.4 + (i / 6) * Math.PI * 2;
        k.star(Math.cos(a) * 40, -44 + Math.sin(a) * 20, 3.6, SPARK, { outline: '#b8973f', width: k.line * 0.6 });
      }
      bird(k, {
        s: 1.5,
        beak: 17,
        wingLong: 28,
        edge: 3,
        glow: 1.3,
        tail: () => {
          // Long ribbons of lightning trailing behind.
          for (const [turn, long] of [[-100, 34], [-86, 40], [-72, 30]]) {
            const wave = k.sway(3, 6, turn);
            k.at(-12, -14, turn + wave, () => k.taper([[0, 0], [4, -long * 0.35], [-4, -long * 0.7], [2, -long]], 7, 2, BOLT, { outline: '#b8973f', width: k.line * 0.7 }));
          }
        },
        crest: () => [-60, -32, -6, 18].forEach((turn, i) => k.drop(-4 + i * 3, -9, 15 - i, 5, turn + k.sway(5, 6, i), i % 2 ? SPARK : BOLT, { outline: '#b8973f', width: k.line * 0.7 })),
      });
    },
  },
];
