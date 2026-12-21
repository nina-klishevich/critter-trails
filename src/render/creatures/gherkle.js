// Gherkle, Dillyjig, Brinebounce, Picklord, Grand Gherkin: a silly pickle that wobbles and grins.
// A bumpy little pickle with a dill sprig and a big grin, then a dancing one with a bow tie,
// then a bouncing one splashing brine, then a lord with a jar-lid crown and a curly
// moustache, and at last a grand gherkin with a monocle, a dill cape and brine bubbles.

const SKIN = '#9cbf6a';
const DEEP = '#7ea353';
const LIGHT = '#c4dc94';
const WART = '#6f9448';
const DILL = '#7fb26a';
const BRINE = '#d8ecc4';
const LID = '#e8c45c';
const TIE = '#e2665e';
const TASH = '#6b5848';

function sprig(k, x, y, size, turn) {
  k.at(x, y, turn + k.sway(3, 8), () => {
    k.stroke([[0, 0], [0, -9]], DILL, k.line * 0.7);
    for (const [dy, side] of [[-3, -1], [-5.5, 1], [-8, -1]]) k.drop(0, dy, 5, 1.4, side * 55, DILL, { outline: null });
    k.drop(0, -9, 4, 1.4, 0, DILL, { outline: null });
  }, size);
}

/** A wide open grin with teeth while idle; the other moods use the usual mouth. */
function grin(k, y) {
  if (k.pose !== 'idle' && k.pose !== 'walk') {
    k.mouth(0, y, 3.2);
    return;
  }
  const pts = [[-7, y]];
  for (let i = 1; i < 12; i += 1) {
    const a = (i / 12) * Math.PI;
    pts.push([-Math.cos(a) * 7, y + Math.sin(a) * 6]);
  }
  pts.push([7, y]);
  k.poly(pts, '#9b5663', { width: k.line * 0.8 });
  k.spot(0, y + 4.2, 3.4, 1.6, '#f3acb4');
  k.poly([[-5.6, y + 0.6], [5.6, y + 0.6], [5, y + 2.2], [-5, y + 2.2]], '#ffffff', { outline: null });
}

function moustache(k, y) {
  for (const side of [-1, 1]) {
    k.taper([[side * 1, y], [side * 5, y - 0.6], [side * 9, y + 1.2], [side * 10.6, y - 1.6], [side * 9, y - 3]], 3.4, 1.2, TASH, { width: k.line * 0.5 });
  }
}

/** An upright pickle wobbling on its stubby feet. */
function pickle(k, { s, hop = 0, dance, tie, crown, tash, monocle, cape, sprigs = 1 }) {
  const lift = hop ? Math.abs(k.sway(4.5, hop)) : 0;
  const lean = k.sway(dance ? 5 : 3, dance ? 9 : 5);
  k.at(0, 0, 0, () => {
    for (const side of [-1, 1]) {
      const step = dance ? Math.max(0, k.sway(5, 3, side > 0 ? 0 : Math.PI)) : 0;
      k.foot(side * 6, -2.4 - step, 5, 2.6, DEEP);
    }
    k.at(0, -3 - lift, lean, () => {
      if (cape) for (const side of [-1, 1]) k.drop(side * 8, -34, 26, 9, side * 150 + k.sway(3, 6, side), DILL, { width: k.line * 0.7 });
      for (let i = 0; i < sprigs; i += 1) sprig(k, (i - (sprigs - 1) / 2) * 5, -45, 1, (i - (sprigs - 1) / 2) * 25);
      if (crown) {
        k.blob(0, -48, 9, 2.6, LID, { width: k.line * 0.8 });
        k.smooth([[-8, -48], [-8, -55], [8, -55], [8, -48]], LID, { shade: 1, width: k.line * 0.8 });
        for (const x of [-5, -1.7, 1.7, 5]) k.stroke([[x, -54], [x, -49]], '#c9a23e', k.line * 0.45);
        k.star(0, -51.6, 2.2, '#fff3c4', { width: k.line * 0.4 });
      }
      k.blob(0, -22, 13, 23, SKIN, { shade: 3, turn: 4 });
      k.spot(-5, -26, 3, 14, LIGHT, 4);
      for (const [x, y, r] of [[-8, -36], [7, -38], [9, -14], [-9, -12], [4, -6], [-3, -42], [10, -26]].map(([x, y]) => [x, y, 1.4])) k.spot(x, y, r, r, WART);
      for (const side of [-1, 1]) {
        const wave = (dance ? k.sway(5, 18, side) : k.sway(2, 6, side)) - k.raise * 30;
        k.at(side * 12, -20, side * (60 + wave), () => k.drop(0, 0, 9, 3.4, 0, DEEP, { width: k.line * 0.8 }));
      }
      if (tie) {
        k.poly([[0, -12], [-6, -15.5], [-6, -8.5]], TIE, { width: k.line * 0.7 });
        k.poly([[0, -12], [6, -15.5], [6, -8.5]], TIE, { width: k.line * 0.7 });
        k.blob(0, -12, 1.8, 1.8, TIE, { width: k.line * 0.6 });
      }
      k.cheeks(0, -24, 20, 2.6);
      k.eyes(0, -30 + k.nod, 11, 4.6, { iris: '#5f7a3c' });
      if (monocle) {
        k.blob(5.5, -30 + k.nod, 5.6, 6.2, 'rgba(220,240,250,0.35)', { width: k.line * 0.7, outline: LID });
        k.stroke([[10.6, -28], [12, -18]], LID, k.line * 0.5);
      }
      grin(k, -23);
      if (tash) moustache(k, -24.4);
    });
  }, s);
}

const splash = (k, n, r, y) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 1.2 + (i / n) * Math.PI * 2;
    const x = Math.cos(a) * r;
    k.drop(x, y + Math.sin(a) * r * 0.3, 5, 2.4, x > 0 ? 30 : -30, BRINE, { width: k.line * 0.5 });
  }
};
const bubbles = (k, n, r) => {
  for (let i = 0; i < n; i += 1) {
    const rise = (k.t * 8 + i * 13) % 40;
    const x = (i % 2 ? 1 : -1) * (r + (i % 3) * 4) + k.sway(2, 2, i);
    const was = k.ctx.globalAlpha;
    k.ctx.globalAlpha = was * (1 - rise / 44);
    k.blob(x, -14 - rise, 2.6 + (i % 3), 2.6 + (i % 3), BRINE, { width: k.line * 0.5 });
    k.ctx.globalAlpha = was;
  }
};

export const gherkle = [
  {
    box: [-25, -62, 25, 2.1],
    draw(k) {
      pickle(k, { s: 1 });
    },
  },
  {
    box: [-28, -69, 29, 2.2],
    draw(k) {
      pickle(k, { s: 1.1, dance: true, tie: true, sprigs: 2 });
    },
  },
  {
    box: [-31, -82, 31, 3.1],
    draw(k) {
      splash(k, 4, 26, -6);
      pickle(k, { s: 1.22, hop: 5, tie: true, sprigs: 2 });
    },
  },
  {
    box: [-32, -83, 33, 2.5],
    draw(k) {
      pickle(k, { s: 1.34, tie: true, crown: true, tash: true });
    },
  },
  {
    box: [-47, -93, 47, 2.8],
    draw(k) {
      k.glow(0, -50, 40, '#e4f1cc');
      bubbles(k, 6, 30);
      pickle(k, { s: 1.5, tie: true, crown: true, tash: true, monocle: true, cape: true });
    },
  },
];
