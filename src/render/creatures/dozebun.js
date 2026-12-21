// Dozebun, Dreamhop, Hypnohare, Lunarhare, Astrabbit: a dreamy rabbit with star-dusted ears.
// A sleepy bunny with stars on its ears, then a little dream cloud and floating z's, then
// swirling dream marks, then a crescent moon between its ears, and at last a rabbit of the
// night sky with shooting stars around it.

const FUR = '#e2d4ee';
const DEEP = '#c6b2da';
const BELLY = '#f6f0fa';
const PINK = '#f2b6c4';
const STAR = '#f2d98a';
const CLOUD = '#f4f1fb';
const NIGHT = '#8f86c8';
const NIGHT_DEEP = '#7068ae';
const NIGHT_BELLY = '#c3bde8';
const MOON = '#f3f0d8';

function crescent(k, x, y, r, fill) {
  const pts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = ((50 + (i * 260) / 16) * Math.PI) / 180;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  for (let i = 16; i >= 0; i -= 1) {
    const a = ((70 + (i * 220) / 16) * Math.PI) / 180;
    pts.push([x + r * 0.42 + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78]);
  }
  k.poly(pts, fill, { width: k.line * 0.7 });
}

/** A letter z drifting up and fading. */
function zee(k, x, y, size, phase) {
  const rise = (k.t * 6 + phase * 7) % 14;
  const was = k.ctx.globalAlpha;
  k.ctx.globalAlpha = was * (1 - rise / 16);
  k.at(x + rise * 0.4, y - rise, -10, () => k.stroke([[-2, -2], [2, -2], [-2, 2], [2, 2]], '#8a7cb8', k.line * 0.7), size);
  k.ctx.globalAlpha = was;
}

function head(k, { fur, deep, belly, ears, spirals, lunar }) {
  k.at(0, -38 + k.nod, 0, () => {
    for (const side of [-1, 1]) {
      k.at(side * 6.5, -10.5, side * (8 + k.droop * 70) + k.sway(1.6, 3, side), () => {
        k.drop(0, 2, 25, 8, 0, fur, { width: k.line * 0.9 });
        k.drop(0, 0, 17, 4, 0, PINK, { outline: null });
        for (const [x, y, r] of ears) k.star(x * side, y, r, STAR, { outline: null });
      });
    }
    if (lunar) crescent(k, 0, -26, 7, MOON);
    k.blob(0, 0, 16, 13.5, fur, { shade: 3 });
    k.spot(0, 5, 7, 4, belly);
    if (spirals) for (const side of [-1, 1]) k.spiral(side * 10, -2, 3, 1.6, deep, k.line * 0.55, k.t * 2 * side);
    k.cheeks(0, 4.5, 21, 2.6);
    k.eyes(0, -1, 13, 4.2, { iris: '#9a7cc0' });
    k.spot(0, 3.5, 1.6, 1.1, PINK);
    k.mouth(0, 5.5, 2.2);
    for (const side of [-1, 1]) k.stroke([[side * 10, 6.5], [side * 17, 6]], deep, k.line * 0.45);
  });
}

/** A sitting rabbit facing us, with big flat feet and a puff of tail. */
function bunny(k, { s, fur = FUR, deep = DEEP, belly = BELLY, back = () => {}, coat = () => {}, ears = [[0, -10, 1.6]], ...look }) {
  k.at(0, 0, 0, () => {
    back();
    k.fluff(13, -8, 6, 6, 6, belly, { width: k.line * 0.8 });
    k.smooth([[-13, -2], [-14, -14], [-9, -28], [9, -28], [14, -14], [13, -2], [0, 0]], fur, { shade: 3 });
    k.blob(0, -13, 8, 10, belly, { outline: null });
    coat();
    k.blob(-8, -2.6, 7, 3.2, fur);
    k.blob(8, -2.6, 7, 3.2, fur);
    head(k, { fur, deep, belly, ears, ...look });
  }, s);
}

/** A little thought cloud above its head with a star dreamed inside. */
const cloud = (k, y) => {
  const bob = k.sway(1.4, 1.2);
  k.blob(-14, y + 14 + bob * 0.4, 1.6, 1.6, CLOUD, { width: k.line * 0.5 });
  k.blob(-18, y + 9 + bob * 0.7, 2.4, 2.4, CLOUD, { width: k.line * 0.5 });
  k.fluff(-26, y + bob, 9, 5.5, 6, CLOUD, { width: k.line * 0.7 });
  k.star(-26, y + bob, 2.6, STAR, { width: k.line * 0.4 });
};
const shooting = (k, n, r, y) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 0.8 + (i / n) * Math.PI * 2;
    const x = Math.cos(a) * r;
    const yy = y + Math.sin(a) * r * 0.4;
    k.stroke([[x, yy], [x - Math.sin(a) * 9, yy + Math.cos(a) * 3.6]], '#f6e9b8', k.line * 0.9);
    k.star(x, yy, 3, STAR, { width: k.line * 0.5 });
  }
};
const DUST = [[0, -10, 1.6], [1, -16, 1.2]];

export const dozebun = [
  {
    box: [-32, -74, 32, 2.5],
    draw(k) {
      bunny(k, { s: 1 });
    },
  },
  {
    box: [-41, -89, 35, 2.6],
    draw(k) {
      bunny(k, { s: 1.1, ears: DUST, back: () => cloud(k, -58) });
      zee(k, 16, -66, 1, 0);
      zee(k, 22, -72, 0.75, 1);
    },
  },
  {
    box: [-46, -97, 38, 2.9],
    draw(k) {
      bunny(k, { s: 1.22, ears: DUST, spirals: true, back: () => cloud(k, -62) });
      zee(k, 18, -74, 1.1, 0);
      zee(k, 25, -80, 0.8, 1);
    },
  },
  {
    box: [-45, -99, 45, 3.1],
    draw(k) {
      k.glow(0, -52, 36, '#e2dcf6');
      bunny(k, { s: 1.34, ears: DUST, spirals: true, lunar: true });
      shooting(k, 2, 40, -56);
    },
  },
  {
    box: [-53, -109, 53, 3.3],
    draw(k) {
      k.glow(0, -56, 46, '#d6d4f5');
      bunny(k, {
        s: 1.48,
        fur: NIGHT,
        deep: NIGHT_DEEP,
        belly: NIGHT_BELLY,
        ears: [[0, -8, 1.8], [1, -14, 1.4], [-0.5, -19, 1.1]],
        spirals: true,
        lunar: true,
        coat: () => [[-7, -20], [6, -16], [-3, -8], [8, -7]].forEach(([x, y]) => k.star(x, y, 1.8, STAR, { outline: null })),
      });
      shooting(k, 4, 48, -60);
    },
  },
];
