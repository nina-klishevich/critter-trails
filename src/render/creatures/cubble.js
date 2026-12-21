// Cubble, Honeyclaw, Burlybear, Grizzlord, Colossursa: a bear cub with honey on its paws.
// A round cub with sticky honey paws, then golden claws, then a honey pot beside it, then a
// honeycomb chest and a shaggy ruff, and at last a huge bear with a honeycomb crown and bees.

const FUR = '#b98e6a';
const DEEP = '#9a7253';
const MUZZLE = '#e8cfb0';
const HONEY = '#f0c45c';
const HONEY_DEEP = '#d9a23e';
const POT = '#d98a63';
const DARK = '#8a6248';
const DARK_DEEP = '#6f4c37';

function hex(k, x, y, r, fill) {
  const pts = [];
  for (let i = 0; i < 6; i += 1) {
    const a = ((30 + i * 60) * Math.PI) / 180;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  k.poly(pts, fill, { width: k.line * 0.55 });
}

function bee(k, x, y) {
  k.blob(x - 1, y - 3, 2.4, 1.6, '#eef6fb', { width: k.line * 0.4 });
  k.blob(x + 1.5, y - 3, 2.4, 1.6, '#eef6fb', { width: k.line * 0.4 });
  k.blob(x, y, 3.4, 2.6, HONEY, { width: k.line * 0.6 });
  k.stroke([[x - 0.6, y - 2.2], [x - 0.6, y + 2.2]], '#5b4a48', k.line * 0.5);
  k.stroke([[x + 1.3, y - 2], [x + 1.3, y + 2]], '#5b4a48', k.line * 0.5);
}

function paw(k, x, y, honey, claws) {
  k.blob(x, y, 5.6, 4.6, honey ? FUR : FUR, { shade: 1 });
  if (honey) {
    k.spot(x, y - 1.6, 4.4, 2.4, HONEY);
    k.drop(x + 2, y + 3 + ((k.t * 5) % 3), 4.5, 2.2, 180, HONEY, { width: k.line * 0.5 });
  }
  if (claws) for (const dx of [-2.6, 0, 2.6]) k.drop(x + dx, y + 3.4, 3, 1.4, 180, HONEY_DEEP, { width: k.line * 0.4 });
}

function head(k, { fur, deep, ruff, crown }) {
  k.at(0, -38 + k.nod, 0, () => {
    if (ruff) k.fluff(0, 9, 18, 6, 8, deep, { width: k.line * 0.8 });
    for (const side of [-1, 1]) {
      k.blob(side * 11, -10 + k.droop * 3, 5.4, 5.4, fur);
      k.spot(side * 11, -9.6 + k.droop * 3, 2.8, 2.8, MUZZLE);
    }
    k.blob(0, 0, 15, 13, fur, { shade: 3 });
    if (crown) {
      k.glow(0, -14, 9, HONEY);
      for (const [x, y] of [[-6, -13], [0, -15.5], [6, -13]]) hex(k, x, y, 3.2, HONEY);
    }
    k.blob(0, 5.5, 7, 5, MUZZLE);
    k.blob(0, 2.6, 2.8, 2, '#5b4a48');
    k.cheeks(0, 4, 21, 2.8);
    k.eyes(0, -2, 13, 4.6, { iris: '#7a5a3c' });
    k.mouth(0, 7, 1.8);
  });
}

/** A sitting bear cub facing us, honey paws held up at its tummy. */
function bear(k, { s, fur = FUR, deep = DEEP, back = () => {}, honey = true, claws, comb, ...look }) {
  k.at(0, 0, 0, () => {
    back();
    k.smooth([[-15, -2], [-17, -16], [-11, -30], [11, -30], [17, -16], [15, -2], [0, 0]], fur, { shade: 3 });
    k.blob(0, -13, 9, 10, MUZZLE, { outline: null });
    if (comb) for (const [x, y] of [[-3, -18], [3, -18], [0, -12.8], [-6, -12.8], [6, -12.8]]) hex(k, x, y, 3, HONEY);
    k.blob(-8, -3, 6.5, 3.6, fur);
    k.blob(8, -3, 6.5, 3.6, fur);
    k.spot(-8, -3.4, 3, 1.8, MUZZLE);
    k.spot(8, -3.4, 3, 1.8, MUZZLE);
    const up = k.raise * 5 + k.sway(2, 0.8);
    paw(k, -10, -16 - up, honey, claws);
    paw(k, 10, -16 - up, false, claws);
    head(k, { fur, deep, ...look });
  }, s);
}

const pot = (k, x) => {
  k.at(x, 0, 0, () => {
    k.smooth([[-7, -1], [-8.5, -8], [-6, -14], [6, -14], [8.5, -8], [7, -1], [0, 0]], POT, { shade: 2 });
    k.blob(0, -14, 6.6, 2.2, POT);
    k.spot(0, -14.4, 5, 1.3, HONEY);
    k.drop(-4, -13.4, 5 + k.sway(2, 0.6), 2.4, 180, HONEY, { width: k.line * 0.5 });
    k.stroke([[-7.6, -9], [7.6, -9]], '#f2c69a', k.line * 0.8);
  });
};
const bees = (k, n, r, y) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 1.1 + (i / n) * Math.PI * 2;
    bee(k, Math.cos(a) * r, y + Math.sin(a) * r * 0.4 + k.sway(6, 1.2, i));
  }
};

export const cubble = [
  {
    box: [-20, -56, 20, 2.5],
    draw(k) {
      bear(k, { s: 1 });
    },
  },
  {
    box: [-22, -63, 22, 2.7],
    draw(k) {
      bear(k, { s: 1.12, claws: true });
    },
  },
  {
    box: [-47, -70, 25, 2.9],
    draw(k) {
      bear(k, { s: 1.26, claws: true, back: () => pot(k, -26) });
    },
  },
  {
    box: [-50, -78, 30, 3.2],
    draw(k) {
      bear(k, { s: 1.4, fur: DARK, deep: DARK_DEEP, claws: true, comb: true, ruff: true, back: () => pot(k, -25) });
    },
  },
  {
    box: [-40, -97, 40, 3.5],
    draw(k) {
      k.glow(0, -46, 34, '#f6e6b4');
      bear(k, { s: 1.56, fur: DARK, deep: DARK_DEEP, claws: true, comb: true, ruff: true, crown: true });
      bees(k, 3, 34, -50);
    },
  },
];
