// Pipsicle, Slidewaddle, Chillguin, Blizzwaddle, Emperice: a penguin that slides on its tummy.
// A round chick with a snowball, then a scarf and an ice patch to slide on, then an icicle
// crest, then frosty brows and a swirl of snow, and at last a tall emperor with an ice crown.

const NAVY = '#5f6f8f';
const DEEP = '#4c5a78';
const TUMMY = '#f6f8fb';
const ORANGE = '#f2a672';
const ICE = '#bfe0f0';
const SCARF = '#e2665e';
const GOLD = '#f2d27a';

function icicle(k, x, y, len, turn) {
  k.drop(x, y, len, len * 0.3, turn, ICE, { width: k.line * 0.6 });
}

function snowflake(k, x, y, r) {
  k.at(x, y, k.t * 30, () => {
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI) / 3;
      k.stroke([[Math.cos(a) * r, Math.sin(a) * r], [-Math.cos(a) * r, -Math.sin(a) * r]], '#ffffff', k.line * 0.55);
    }
  });
}

function penguin(k, { s, scarf, crest, brows, emperor, crown }) {
  const waddle = k.sway(4, 5);
  k.at(0, 0, 0, () => {
    for (const side of [-1, 1]) k.foot(side * 6, -2.2, 5, 2.4, ORANGE, side > 0 ? 3.1 : 0);
    k.at(0, -2, waddle, () => {
      const tall = emperor ? 1.15 : 1;
      k.blob(0, -20 * tall, 15, 20 * tall, NAVY, { shade: 3 });
      k.blob(0, -16 * tall, 10.5, 15 * tall, TUMMY, { outline: null });
      if (emperor) for (const side of [-1, 1]) k.spot(side * 9, -34, 3, 5, GOLD, side * 20);
      for (const side of [-1, 1]) {
        const flap = k.raise * 50 + k.sway(5, 8, side);
        k.at(side * 13.5, -24 * tall, side * (20 + flap), () => k.drop(0, 0, 15, 5, 180, DEEP, { width: k.line * 0.8 }));
      }
      const y = -36 * tall + k.nod;
      const top = -40 * tall + k.nod + 1.5;
      if (crest) for (const [x, t, l] of [[-4, -25, 8], [0, 0, 10], [4, 25, 8]]) icicle(k, x, top + Math.abs(x) * 0.3, l, t);
      if (crown) {
        k.poly([[-8, top + 1], [-8, top - 7], [-4, top - 3], [0, top - 10], [4, top - 3], [8, top - 7], [8, top + 1]], ICE, { width: k.line * 0.7 });
        k.star(0, top - 2.5, 2, '#ffffff', { outline: null });
      }
      k.spot(-5.5, y + 1, 4.6, 5.2, TUMMY);
      k.spot(5.5, y + 1, 4.2, 5.2, TUMMY);
      k.cheeks(0, y + 5, 18, 2.4);
      k.eyes(0, y + 0.6, 11, 3.8, { iris: '#4b5a78' });
      if (brows) for (const side of [-1, 1]) k.stroke([[side * 3, y - 4.6], [side * 8.5, y - 5.8]], '#ffffff', k.line * 0.8);
      k.at(0, y + 5.5, 0, () => {
        k.poly([[-3.6, 0], [3.6, 0], [0, 4 + k.open * 2]], ORANGE, { width: k.line * 0.7 });
      });
      if (scarf) {
        k.blob(0, y + 13, 12.5, 2.8, SCARF, { width: k.line * 0.8 });
        k.drop(7, y + 13.5, 9, 3, 160 + k.sway(4, 10), SCARF, { width: k.line * 0.7 });
      }
    });
  }, s);
}

const slide = (k, w) => k.blob(0, -0.6, w, 2.2, ICE, { outline: null });
const snowball = (k) => {
  k.blob(-20, -5, 5, 5, '#ffffff', { width: k.line * 0.7 });
};
const flurry = (k, n, r) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 0.9 + (i / n) * Math.PI * 2;
    snowflake(k, Math.cos(a) * r, -44 + Math.sin(a) * r * 0.45, 3);
  }
};

export const pipsicle = [
  {
    box: [-27, -47, 20, 2],
    draw(k) {
      snowball(k);
      penguin(k, { s: 1 });
    },
  },
  {
    box: [-28, -51, 28, 2.2],
    draw(k) {
      slide(k, 26);
      penguin(k, { s: 1.1, scarf: true });
    },
  },
  {
    box: [-32, -64, 32, 2.4],
    draw(k) {
      slide(k, 30);
      penguin(k, { s: 1.22, scarf: true, crest: true });
    },
  },
  {
    box: [-41, -78, 41, 2.5],
    draw(k) {
      k.glow(0, -44, 32, '#e6f2fa');
      slide(k, 32);
      penguin(k, { s: 1.32, scarf: true, crest: true, brows: true });
      flurry(k, 4, 36);
    },
  },
  {
    box: [-47, -96, 47, 2.7],
    draw(k) {
      k.glow(0, -52, 42, '#e0eef8');
      slide(k, 36);
      penguin(k, { s: 1.44, emperor: true, crown: true });
      flurry(k, 5, 42);
    },
  },
];
