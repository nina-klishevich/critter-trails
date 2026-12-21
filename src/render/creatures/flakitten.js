// Flakitten, Frostspot, Snowpard, Blizzpard, Everwhite: a snow leopard with snowflake spots.
// A white kitten with grey snowflake spots and a thick tail, then spots that glow ice blue,
// then a swirl of snow around it, then an icy ruff and ear tufts, and at last a great white
// leopard under the northern lights with a crown of snowflakes.

const FUR = '#eef1f4';
const DEEP = '#d3dae2';
const SPOT = '#8f9bab';
const ICY = '#7fb8dc';
const PINK = '#f2b6c4';
const ICE = '#bfe0f0';
const TAIL = [[0, 0], [-14, -2], [-24, -10], [-24, -24], [-16, -30]];

/** A snowflake spot: three crossing lines with a dot in the middle. */
function flake(k, x, y, r, color) {
  k.at(x, y, 0, () => {
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      k.stroke([[Math.cos(a) * r, Math.sin(a) * r], [-Math.cos(a) * r, -Math.sin(a) * r]], color, k.line * 0.55);
    }
    k.spot(0, 0, r * 0.3, r * 0.3, color);
  });
}

function head(k, { spots, tufts, ruff, crown }) {
  k.at(0, -40 + k.nod, 0, () => {
    if (ruff) k.fluff(0, 10, 17, 7, 8, ICE, { width: k.line * 0.8 });
    for (const side of [-1, 1]) {
      k.at(side * 9, -8, side * (12 + k.droop * 25), () => {
        if (tufts) k.drop(0, -10, 8, 2.2, 0, ICE, { width: k.line * 0.6 });
        k.poly([[-6, 2], [0, -11], [6, 2]], FUR, { width: k.line * 0.9 });
        k.poly([[-3, 0], [0, -6.5], [3, 0]], PINK, { outline: null });
      });
    }
    if (crown) for (const [x, y, r] of [[-8, -16, 3], [0, -19, 4], [8, -16, 3]]) flake(k, x, y, r, '#ffffff');
    k.blob(0, 0, 15, 13, FUR, { shade: 3 });
    for (const [x, y] of [[-8, -7], [8, -7], [0, -9]]) flake(k, x, y, 2, spots);
    k.spot(0, 6, 8, 4.4, '#ffffff');
    k.cheeks(0, 3, 21, 2.8);
    k.eyes(0, -1, 14, 5.4, { iris: '#7fb8dc' });
    k.blob(0, 3, 1.8, 1.3, PINK, { outline: null });
    k.mouth(0, 5.6, 2.6);
  });
}

/** A sitting snow leopard facing us, its thick spotted tail curling up on its left. */
function leopard(k, { s, spots = SPOT, back = () => {}, ...look }) {
  k.at(0, 0, 0, () => {
    back();
    k.at(-10, -6, k.sway(2, 6) - k.droop * 10, () => {
      k.taper(TAIL, 9, 7, FUR, { shade: 2 });
      for (const [x, y] of TAIL.slice(1)) flake(k, x, y, 2.2, spots);
    });
    k.smooth([[-14, -2], [-15, -16], [-9, -30], [9, -30], [15, -16], [14, -2], [0, 0]], FUR, { shade: 3 });
    k.blob(0, -14, 8, 11, '#ffffff', { outline: null });
    for (const [x, y] of [[-10, -18], [10, -20], [-11, -9], [11, -8]]) flake(k, x, y, 2.4, spots);
    k.blob(-6, -2.4, 5, 3.4, FUR);
    k.blob(6, -2.4, 5, 3.4, FUR);
    head(k, { spots, ...look });
  }, s);
}

const flurry = (k, n, r, y) => {
  for (let i = 0; i < n; i += 1) {
    const a = k.t * 0.8 + (i / n) * Math.PI * 2;
    flake(k, Math.cos(a) * r, y + Math.sin(a) * r * 0.4, 3, '#ffffff');
  }
};
const aurora = (k, y) => {
  const colours = ['#9fd8b0', '#a9c8f0', '#c9a6e0'];
  colours.forEach((c, i) => {
    const was = k.ctx.globalAlpha;
    k.ctx.globalAlpha = was * 0.5;
    const pts = [];
    for (let j = 0; j <= 12; j += 1) pts.push([-44 + j * 7.3, y - i * 5 + Math.sin(k.t * 1.2 + j * 0.8 + i) * 4]);
    k.stroke(pts, c, 4);
    k.ctx.globalAlpha = was;
  });
};

export const flakitten = [
  {
    box: [-46, -61, 18, 2.9],
    draw(k) {
      leopard(k, { s: 1 });
    },
  },
  {
    box: [-51, -67, 28, 3.1],
    draw(k) {
      k.glow(0, -30, 26, '#e0eef8');
      leopard(k, { s: 1.1, spots: ICY });
    },
  },
  {
    box: [-56, -75, 41, 3.3],
    draw(k) {
      leopard(k, { s: 1.22, spots: ICY });
      flurry(k, 4, 36, -36);
    },
  },
  {
    box: [-60, -89, 45, 3.6],
    draw(k) {
      k.glow(0, -46, 34, '#dcecf6');
      leopard(k, { s: 1.32, spots: ICY, tufts: true, ruff: true });
      flurry(k, 4, 40, -40);
    },
  },
  {
    box: [-66, -102, 49, 3.8],
    draw(k) {
      k.glow(0, -50, 44, '#dcecf6');
      aurora(k, -84);
      leopard(k, { s: 1.44, spots: ICY, tufts: true, ruff: true, crown: true });
      flurry(k, 5, 44, -44);
    },
  },
];
