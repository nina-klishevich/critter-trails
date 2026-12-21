// Geckaglow, Neontoe, Wattail, Surgescale, Electrosaur: a gecko that glows like a neon sign.
// Glowing dots on its back, then toe pads that light up pink, then a tail with bright bands
// and a zigzag stripe, then a crest of glowing scales, and at last a neon frill and sparks.

const SKIN = '#a6dcb0';
const DEEP = '#83c497';
const BELLY = '#eef7dc';
const PAD = '#f2a7d0';
const NEON = '#9fe3c4';
const VOLT = '#ecd778';
const EDGE = '#5fae8f';
const TAIL = [[0, 0], [-14, 2], [-24, -4], [-26, -14], [-20, -20]];

function toes(k, x, y, fill, glow) {
  if (glow) k.glow(x, y - 3, 4, fill);
  for (const dx of [-3.4, 0, 3.4]) k.blob(x + dx, y, 2, 1.7, fill, { width: k.line * 0.6 });
}

function bolt(k, x, y, long, turn) {
  const w = long * 0.22;
  k.at(x, y, turn, () => k.poly([[-w * 0.5, 0], [w * 0.6, 0], [w * 0.2, -long * 0.4], [w * 1.1, -long * 0.42], [-w * 0.2, -long], [0, -long * 0.55], [-w, -long * 0.53]], VOLT, { outline: '#b8973f', width: k.line * 0.6 }));
}

function head(k, x, y, top) {
  k.at(x, y + k.nod, 0, () => {
    top();
    k.smooth([[-12, 4], [-13, -6], [-4, -13], [8, -12], [17, -6], [19, 2], [12, 7], [0, 8]], SKIN, { shade: 3 });
    k.cheeks(6, 2, 18, 3);
    k.eyes(5, -5, 15, 6.4, { iris: '#3f7a62' });
    k.mouth(12, 4, 4);
  });
}

/** Crouched on four sticky feet, facing right. */
function gecko(k, { s, spots = [], glowPads = false, tail = () => {}, back = () => {}, top = () => {}, aura = 0 }) {
  k.at(0, 0, 0, () => {
    if (aura) k.glow(6, -30, 26 * aura, NEON);
    const flick = k.sway(2, 6) - k.droop * 8;
    k.at(-10, -8, flick, () => {
      k.taper(TAIL, 9, 3, SKIN, { shade: 2 });
      tail(TAIL);
    });
    const pad = glowPads ? PAD : DEEP;
    k.tube([[-6, -8], [-12, -4], [-14, -1.5]], 5, DEEP);
    toes(k, -14, -1.2, pad, glowPads);
    k.tube([[10, -8], [15, -4], [17, -1.5]], 5, DEEP);
    toes(k, 17, -1.2, pad, glowPads);
    back();
    k.smooth([[-14, -6], [-14, -14], [-4, -20], [10, -20], [18, -14], [16, -6], [2, -3]], SKIN, { shade: 3 });
    k.blob(3, -7, 10, 3.6, BELLY, { outline: null });
    for (const [x, y, r] of spots) {
      k.glow(x, y, r * 2.4, NEON);
      k.spot(x, y, r, r, NEON);
    }
    k.tube([[-2, -8], [-6, -4], [-8, -1.5]], 5.5, SKIN);
    toes(k, -8, -1.2, glowPads ? PAD : SKIN, glowPads);
    k.tube([[14, -10], [19, -5], [21, -1.5]], 5.5, SKIN);
    toes(k, 21, -1.2, glowPads ? PAD : SKIN, glowPads);
    head(k, 20, -26, top);
  }, s);
}

const DOTS = [[-6, -15, 2], [2, -17, 2.2], [10, -15, 1.8]];
const bands = (k, path) => path.slice(1, 4).forEach(([x, y]) => k.spot(x, y, 3, 4, VOLT));
const zigzag = (k) => k.stroke([[-10, -15], [-6, -18], [-2, -15], [2, -18], [6, -15], [10, -18], [13, -15]], VOLT, k.line * 1.1);
const crest = (k) => {
  for (let i = 0; i < 5; i += 1) k.drop(-10 + i * 6, -18, 8 + (i === 2 ? 2 : 0), 3.6, -14 + i * 7 + k.sway(4, 3, i), NEON, { outline: EDGE, width: k.line * 0.7 });
};

export const geckaglow = [
  {
    box: [-44, -43, 42, 4.4],
    draw(k) {
      gecko(k, { s: 1, spots: DOTS, tail: (path) => k.glow(...path[4], 6, NEON) });
    },
  },
  {
    box: [-49, -48, 47, 4.8],
    draw(k) {
      gecko(k, { s: 1.12, spots: DOTS, glowPads: true });
    },
  },
  {
    box: [-54, -54, 52, 5.3],
    draw(k) {
      gecko(k, {
        s: 1.24,
        glowPads: true,
        tail: (path) => bands(k, path),
        back: () => {},
        spots: [],
        top: () => {},
      });
      k.at(0, 0, 0, () => zigzag(k), 1.24);
    },
  },
  {
    box: [-58, -76, 56, 5.6],
    draw(k) {
      gecko(k, { s: 1.34, glowPads: true, aura: 1, tail: (path) => bands(k, path), back: () => crest(k), spots: DOTS });
    },
  },
  {
    box: [-62, -90, 61, 6],
    draw(k) {
      for (let i = 0; i < 4; i += 1) {
        const a = k.t * 1.2 + (i / 4) * Math.PI * 2;
        bolt(k, Math.cos(a) * 50, -44 + Math.sin(a) * 16, 13, a * 40);
      }
      gecko(k, {
        s: 1.44,
        glowPads: true,
        aura: 1.2,
        tail: (path) => bands(k, path),
        back: () => crest(k),
        spots: DOTS,
        // A neon frill fanned out behind the head.
        top: () => [-80, -50, -20, 10, 40].forEach((turn, i) => k.drop(-6, 0, 17, 6, turn + k.sway(3, 4, i), i % 2 ? PAD : NEON, { outline: EDGE, width: k.line * 0.7 })),
      });
    },
  },
];
