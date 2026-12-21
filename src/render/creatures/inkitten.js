// Inkitten, Smudgecat, Shadepurr, Moonprowl, Umbralynx: a kitten made of ink and moonlight.
// A little cat dripping ink from its tail, then smudged cheeks and a moon mark, then shadow
// wisps rising from its back, then a crescent moon, and at last a starry lynx under a full moon.

const FUR = '#6f7299';
const DEEP = '#5a5d85';
const BELLY = '#a9acd0';
const PINK = '#f2b6c4';
const MOON = '#eef2fc';
const SHADE = '#4c4f78';
const STAR = '#f6e3a0';
const TAIL = [[0, 0], [-14, -2], [-22, -12], [-20, -26], [-12, -30]];

function crescent(k, x, y, r, fill, look = {}) {
  const pts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = ((50 + (i * 260) / 16) * Math.PI) / 180;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  for (let i = 16; i >= 0; i -= 1) {
    const a = ((70 + (i * 220) / 16) * Math.PI) / 180;
    pts.push([x + r * 0.42 + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78]);
  }
  k.poly(pts, fill, look);
}

function head(k, x, y, { mark, smudge, tufts, ruff }) {
  k.at(x, y + k.nod, 0, () => {
    if (ruff) k.fluff(0, 10, 17, 7, 7, DEEP, { width: k.line * 0.8 });
    for (const side of [-1, 1]) {
      k.at(side * 9, -9, side * (14 + k.droop * 25), () => {
        if (tufts) k.drop(0, -12, 9, 2.4, 0, DEEP, { width: k.line * 0.6 });
        k.poly([[-6.5, 2], [0, -14], [6.5, 2]], FUR, { width: k.line * 0.9 });
        k.poly([[-3.2, 0], [0, -8.5], [3.2, 0]], PINK, { outline: null });
      });
    }
    k.blob(0, 0, 15, 13, FUR, { shade: 3 });
    k.spot(0, 6, 8, 4.4, BELLY);
    if (smudge) for (const side of [-1, 1]) k.spot(side * 10, 4, 3.4, 2, SHADE);
    if (mark) crescent(k, 0, -8, 3.4, MOON, { width: k.line * 0.5 });
    k.cheeks(0, 3, 21, 2.8);
    k.eyes(0, -1, 14, 5.6, { iris: '#d9b45e' });
    k.mouth(0, 6, 3);
    for (const side of [-1, 1]) for (const dy of [-1, 1.5]) k.stroke([[side * 9, 5 + dy], [side * 19, 4 + dy * 2]], BELLY, k.line * 0.5);
  });
}

/** A sitting cat, facing us, with the tail curling up on its left. */
function cat(k, { s, back = () => {}, tail = () => {}, coat = () => {}, ...look }) {
  k.at(0, 0, 0, () => {
    back();
    const swing = k.sway(2, 6) - k.droop * 10;
    k.at(-10, -6, swing, () => {
      k.taper(TAIL, 7, 4.5, FUR, { shade: 2 });
      const [tx, ty] = TAIL[4];
      k.drop(tx + 1, ty + 4 + ((k.t * 8) % 6), 6, 2.4, 180, SHADE, { width: k.line * 0.6 });
      tail(TAIL);
    });
    k.spot(2, -0.5, 16, 2.4, SHADE);
    k.smooth([[-14, -2], [-15, -16], [-9, -30], [9, -30], [15, -16], [14, -2], [0, 0]], FUR, { shade: 3 });
    k.blob(0, -14, 8, 11, BELLY, { outline: null });
    coat();
    k.blob(-6, -2.4, 5, 3.4, FUR);
    k.blob(6, -2.4, 5, 3.4, FUR);
    head(k, 0, -40, look);
  }, s);
}

const wisps = (k) => {
  const was = k.ctx.globalAlpha;
  k.ctx.globalAlpha = was * 0.8;
  for (const [x, turn, i] of [[-13, -38, 0], [13, 38, 1]]) k.drop(x, -24, 20 + k.sway(3, 2, i), 5.5, turn + k.sway(2, 8, i), SHADE, { outline: DEEP, width: k.line * 0.6 });
  k.ctx.globalAlpha = was;
};
const sparkles = (k, n, r) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 0.6 + (i / n) * Math.PI * 2;
    k.star(Math.cos(a) * r, -40 + Math.sin(a) * r * 0.5, 3, STAR, { width: k.line * 0.5 });
  }
};

export const inkitten = [
  {
    box: [-42, -65, 21, 2.9],
    draw(k) {
      cat(k, { s: 1 });
    },
  },
  {
    box: [-46, -72, 23, 3.1],
    draw(k) {
      cat(k, { s: 1.1, smudge: true, mark: true });
    },
  },
  {
    box: [-50, -78, 37, 3.3],
    draw(k) {
      cat(k, { s: 1.2, smudge: true, mark: true, back: () => wisps(k) });
    },
  },
  {
    box: [-54, -86, 45, 3.5],
    draw(k) {
      k.glow(0, -46, 34, '#d6dcf5');
      crescent(k, 26, -74, 10, MOON, { width: k.line * 0.7 });
      cat(k, { s: 1.3, smudge: true, mark: true, back: () => wisps(k) });
      sparkles(k, 3, 40);
    },
  },
  {
    box: [-58, -100, 49, 3.8],
    draw(k) {
      k.glow(0, -50, 44, '#d6dcf5');
      k.blob(0, -60, 30, 30, MOON, { outline: null });
      cat(k, {
        s: 1.4,
        smudge: true,
        mark: true,
        tufts: true,
        ruff: true,
        back: () => wisps(k),
        coat: () => [[-7, -22], [6, -18], [-3, -10], [8, -8]].forEach(([x, y]) => k.star(x, y, 2, STAR, { outline: null })),
      });
      sparkles(k, 5, 44);
    },
  },
];
