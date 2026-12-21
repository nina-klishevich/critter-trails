// Cloudpup, Nimbark, Cirrhound, Cumulhowl, Zephyrwolf: a puppy made of cloud.
// A fluffy white puppy, then a grey rain cloud dripping a few drops, then a long wispy
// hound with streaks of wind, then a dark thundercloud with a lightning bolt, and at last
// a tall wind wolf with swirls in its mane.

const WHITE = '#f4f7fb';
const SOFT = '#dfe8f1';
const RAIN = '#c3cfdd';
const RAIN_DEEP = '#a9b8cb';
const STORM = '#8f9bb3';
const STORM_DEEP = '#78849c';
const SKY = '#a9d4ea';
const BOLT = '#f2d27a';

function bolt(k, x, y, size) {
  k.at(x, y, 0, () => k.poly([[1, -8], [-3, 0], [0, 0], [-2, 8], [4, -2], [1, -2], [3, -8]], BOLT, { width: k.line * 0.6 }), size);
}

function head(k, { fur, deep, wolf }) {
  k.at(0, -36 + k.nod, 0, () => {
    for (const side of [-1, 1]) {
      if (wolf) k.at(side * 9, -9, side * (18 + k.droop * 40), () => k.poly([[-5, 2], [0, -13], [5, 2]], fur, { width: k.line * 0.8 }));
      else k.at(side * 12, -4, side * (10 + k.droop * 20) + k.sway(2.5, 6, side), () => k.fluff(0, 7, 5, 8.5, 5, deep, { width: k.line * 0.8 }));
    }
    k.fluff(0, 0, 14, 12, 9, fur, { width: k.line * 0.9 });
    k.blob(0, 5, 6.5, 4.6, WHITE);
    k.blob(0, 2.6, 2.4, 1.7, '#5b4a48');
    k.cheeks(0, 4, 19, 2.4);
    k.eyes(0, -2, 12, 4.4, { iris: '#5f7fa8' });
    k.mouth(0, 6.4, 1.8);
  });
}

/** A sitting dog made of puffs, facing us, tail wagging behind. */
function pup(k, { s, fur = WHITE, deep = SOFT, back = () => {}, coat = () => {}, wolf }) {
  k.at(0, 0, 0, () => {
    back();
    k.at(12, -8, k.sway(6, 18), () => k.fluff(6, -5, 7, 5, 5, deep, { width: k.line * 0.8 }));
    k.fluff(0, -14, 14, 13, 9, fur, { width: k.line * 0.9 });
    if (wolf) k.fluff(0, -25, 15, 7, 8, deep, { width: k.line * 0.8 });
    coat();
    for (const side of [-1, 1]) k.fluff(side * 7, -3, 5.6, 3, 4, fur, { width: k.line * 0.8 });
    head(k, { fur, deep, wolf });
  }, s);
}

const drops = (k, n, w) => {
  for (let i = 0; i < n; i += 1) {
    const fall = (k.t * 14 + i * 9) % 18;
    k.drop(-w + (i * 2 * w) / Math.max(1, n - 1), -56 + fall, 4, 2, 180, SKY, { width: k.line * 0.4 });
  }
};
const cloudlet = (k, y, fill) => k.fluff(0, y + k.sway(1.5, 1), 16, 6, 7, fill, { width: k.line * 0.8 });
const streaks = (k, n, x) => {
  for (let i = 0; i < n; i += 1) {
    const slide = (k.t * 20 + i * 11) % 26;
    const was = k.ctx.globalAlpha;
    k.ctx.globalAlpha = was * (1 - slide / 30);
    k.stroke([[x - slide, -12 - i * 12], [x - slide - 12, -13 - i * 12]], '#ffffff', k.line * 0.8);
    k.ctx.globalAlpha = was;
  }
};
const swirls = (k, r, y) => {
  for (let i = 0; i < 3; i += 1) {
    const a = k.t * 0.9 + (i / 3) * Math.PI * 2;
    k.spiral(Math.cos(a) * r, y + Math.sin(a) * r * 0.4, 4.5, 1.6, SKY, k.line * 0.7, k.t * 2 + i);
  }
};

export const cloudpup = [
  {
    box: [-19, -52, 29, 2.2],
    draw(k) {
      pup(k, { s: 1 });
    },
  },
  {
    box: [-21, -75, 31, 2.3],
    draw(k) {
      drops(k, 3, 10);
      pup(k, { s: 1.08, fur: RAIN, deep: RAIN_DEEP, back: () => cloudlet(k, -60, RAIN_DEEP) });
    },
  },
  {
    box: [-57, -62, 34, 2.5],
    draw(k) {
      streaks(k, 3, -18);
      pup(k, { s: 1.2, fur: '#eaf1f8', deep: '#cfdbe8', coat: () => k.stroke([[-8, -16], [0, -13], [8, -17]], '#ffffff', k.line * 0.8) });
    },
  },
  {
    box: [-36, -94, 37, 2.7],
    draw(k) {
      k.glow(0, -48, 34, '#d8dcec');
      pup(k, { s: 1.32, fur: STORM, deep: STORM_DEEP, coat: () => bolt(k, 0, -14, 1.1), back: () => cloudlet(k, -62, STORM_DEEP) });
      bolt(k, 26, -66 + k.sway(3, 2), 1.3);
    },
  },
  {
    box: [-48, -98, 47, 3],
    draw(k) {
      k.glow(0, -52, 44, '#dcecf6');
      swirls(k, 42, -54);
      pup(k, { s: 1.5, wolf: true, coat: () => k.spiral(0, -16, 4, 1.6, SKY, k.line * 0.7, k.t * 2) });
    },
  },
];
