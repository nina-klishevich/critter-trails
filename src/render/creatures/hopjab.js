// Hopjab, Boxaroo, Kangaclout, Jumbrawl, Champaroo: a kangaroo with boxing gloves.
// A bouncy joey in red gloves, then a sweatband, then striped boxing shorts, then gold-trimmed
// gloves and a cape, and at last a champion with a big gold belt and a sparkle of stars.

const FUR = '#d9b38c';
const DEEP = '#bf9670';
const BELLY = '#f2dcc0';
const GLOVE = '#e2665e';
const CUFF = '#fbf3ea';
const BAND = '#6fa8dc';
const SHORTS = '#5f84c4';
const GOLD = '#f2d27a';
const CAPE = '#c95a63';

function glove(k, x, y, r, gold) {
  k.blob(x, y, r, r * 1.05, GLOVE, { shade: 2 });
  k.blob(x - r * 0.55, y - r * 0.1, r * 0.42, r * 0.5, GLOVE);
  k.blob(x, y + r * 1.05, r * 0.7, r * 0.34, gold ? GOLD : CUFF, { width: k.line * 0.7 });
}

function head(k, { band, crown }) {
  k.at(0, -46 + k.nod, 0, () => {
    for (const side of [-1, 1]) {
      k.at(side * 6.5, -8.5, side * (14 + k.droop * 50), () => {
        k.drop(0, 2, 15, 6.5, 0, FUR, { width: k.line * 0.9 });
        k.drop(0, 0, 9, 3, 0, '#f2c2b4', { outline: null });
      });
    }
    k.blob(0, 0, 12.5, 11, FUR, { shade: 3 });
    if (band) {
      k.blob(0, -7.5, 11.4, 2.4, BAND, { width: k.line * 0.7 });
      k.drop(-11, -7, 7, 2.4, -110 + k.sway(5, 12), BAND, { width: k.line * 0.6 });
    }
    if (crown) k.poly([[-6, -10], [-6, -16], [-3, -13], [0, -17.5], [3, -13], [6, -16], [6, -10]], GOLD, { width: k.line * 0.7 });
    k.blob(0, 4.5, 6.5, 4.6, BELLY);
    k.spot(0, 1.8, 2, 1.4, '#5b4a48');
    k.cheeks(0, 3, 17, 2.4);
    k.eyes(0, -1.5, 11, 3.9, { iris: '#7a5a3c' });
    k.mouth(0, 5.6, 1.8);
  });
}

/** An upright kangaroo facing us, gloves up, bouncing on big feet with its tail behind. */
function roo(k, { s, band, shorts, gold, cape, belt, crown }) {
  const hop = Math.abs(k.sway(4.2, 3));
  k.at(0, 0, 0, () => {
    k.taper([[-6, -10], [-18, -6], [-28, -2], [-34, -2.6]], 8, 3, DEEP, { shade: 1 });
    for (const side of [-1, 1]) k.blob(side * 11, -2.6, 10, 3.2, DEEP);
    k.at(0, -hop, 0, () => {
      if (cape) k.smooth([[-12, -40], [-22, -16 + k.sway(3, 2)], [-16, -8], [16, -8], [22, -16 + k.sway(3, 2, 1)], [12, -40]], CAPE, { shade: 2 });
      for (const side of [-1, 1]) k.blob(side * 9, -9, 7.5, 8, FUR, { shade: 2 });
      k.smooth([[-11, -8], [-13, -20], [-9, -38], [9, -38], [13, -20], [11, -8], [0, -6]], FUR, { shade: 3 });
      k.blob(0, -20, 7.5, 10, BELLY, { outline: null });
      if (shorts) {
        k.smooth([[-12.5, -16], [12.5, -16], [12, -7], [2, -6], [0, -9], [-2, -6], [-12, -7]], SHORTS, { width: k.line * 0.8 });
        k.stroke([[-12, -14], [-11.6, -7.5]], CUFF, k.line * 0.8);
        k.stroke([[12, -14], [11.6, -7.5]], CUFF, k.line * 0.8);
      }
      if (belt) {
        k.blob(0, -17, 13, 3, GOLD, { width: k.line * 0.8 });
        k.blob(0, -17, 5.5, 4.6, GOLD, { shade: 1, width: k.line * 0.8 });
        k.star(0, -17, 2.6, '#fff3c4', { width: k.line * 0.4 });
      }
      head(k, { band, crown });
      const up = k.raise * 6;
      const jab = k.pose === 'attack' ? 6 : 0;
      for (const side of [-1, 1]) {
        const y = -30 - up + k.sway(4.2, 1.2, side * 1.5);
        k.tube([[side * 9, -33], [side * 12, -29], [side * 10 + side * jab * 0.2, y + 2]], 4.4, FUR);
        glove(k, side * (9 + (side > 0 ? jab : 0)), y, 5.2, gold);
      }
    });
  }, s);
}

const sparkle = (k, n, r) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 0.7 + (i / n) * Math.PI * 2;
    k.star(Math.cos(a) * r, -48 + Math.sin(a) * r * 0.45, 3, GOLD, { width: k.line * 0.5 });
  }
};

export const hopjab = [
  {
    box: [-38, -73, 24, 2.5],
    draw(k) {
      roo(k, { s: 1 });
    },
  },
  {
    box: [-41, -80, 26, 2.6],
    draw(k) {
      roo(k, { s: 1.1, band: true });
    },
  },
  {
    box: [-45, -88, 29, 2.9],
    draw(k) {
      roo(k, { s: 1.22, band: true, shorts: true });
    },
  },
  {
    box: [-50, -97, 33, 3.1],
    draw(k) {
      roo(k, { s: 1.34, band: true, shorts: true, gold: true, cape: true });
    },
  },
  {
    box: [-55, -107, 51, 3.3],
    draw(k) {
      k.glow(0, -50, 40, '#f6e6b4');
      roo(k, { s: 1.48, shorts: true, gold: true, cape: true, belt: true, crown: true });
      sparkle(k, 4, 46);
    },
  },
];
