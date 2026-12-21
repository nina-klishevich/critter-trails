// Nippet, Frostuft, Glacihorn: a mountain goat kid with icicle horns. A woolly kid,
// then a shaggy climber, then a mountain lord crowned with curling ice.

const SNOW = '#f4fbff';
const FLEECE = '#dcebf5';
const SHADE = '#b6d1e5';
const ICE = '#aedbee';
const GLINT = '#edf8f7';
const HOOF = '#6e7b9d';
const SKIN = '#cad0e3';

function icicle(k, x, y, length, width, turn, look) {
  k.drop(x, y, length, width, turn, ICE, look);
  k.at(x, y, turn, () => k.stroke([[-width * 0.12, -length * 0.2], [-width * 0.08, -length * 0.62]], '#ffffff', k.line * 0.8));
}

/** A curved horn of ice with growth rings. */
function horn(k, points, from, to, fill = ICE) {
  k.taper(points, from, to, fill, { shade: 2 });
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const [dx, dy] = [points[i + 1][0] - points[i - 1][0], points[i + 1][1] - points[i - 1][1]];
    const long = Math.hypot(dx, dy);
    const half = (from + ((to - from) * i) / (points.length - 1)) * 0.3;
    k.stroke([[x - (dy / long) * half, y + (dx / long) * half], [x + (dy / long) * half, y - (dx / long) * half]], '#ffffff', k.line * 0.9);
  }
}

function head(k, x, y, s, { horns, beard = 0, fringe = 3 }) {
  k.at(x, y + k.nod, 0, () => {
    horns();
    k.drop(-13, -4, 19, 7, -100 - k.droop * 40 + k.sway(2.6, 6), SKIN);
    k.drop(14, -5, 14, 6, 98 + k.droop * 40 - k.sway(2.6, 6), SKIN);
    for (let i = 0; i < beard; i += 1) k.drop(2 + i * 5, 11, 13 + (i === 1 ? 6 : 0), 5, 190 - i * 10 + k.sway(2, 3, i), SNOW);
    k.smooth([[-16, -2], [-12, -15], [2, -18], [14, -13], [18, 0], [19, 9], [10, 15], [-4, 13], [-13, 8]], SNOW, { shade: 3 });
    k.smooth([[3, 5], [10, 2], [18, 4], [20, 10], [12, 15], [4, 13]], SKIN, { outline: null });
    k.cheeks(1, 5, 25, 3.8);
    k.eyes(3, -3, 17, 6.7, { iris: '#6e8abb' });
    k.spot(14.5, 5.5, 2.6, 1.8, HOOF);
    k.mouth(11, 9.5, 3.6);
    for (let i = 0; i < fringe; i += 1) k.drop(-7 + i * 6, -17, 10, 5, 196 - i * 12, FLEECE, { width: k.line * 0.8 });
  }, s);
}

export const nippet = [
  {
    box: [-38, -81, 41, 0.1],
    draw(k) {
      k.leg(-13, -16, 6, SNOW, { phase: 0, foot: HOOF, size: 5.5 });
      k.leg(9, -16, 6, SNOW, { phase: 3.1, foot: HOOF, size: 5.5 });
      k.drop(-24, -32, 12, 6, -52 + k.sway(5, 12) - k.droop * 60, SNOW);
      k.fluff(-5, -26, 23, 15, 11, FLEECE, { shade: 4 });
      k.leg(-18, -14, 6.5, SNOW, { phase: 3.1, foot: HOOF, size: 5.5 });
      k.leg(5, -14, 6.5, SNOW, { phase: 0, foot: HOOF, size: 5.5 });
      k.stroke([[-18, -27], [-13, -24], [-9, -28]], SHADE);
      k.stroke([[-8, -19], [-3, -16], [1, -20]], SHADE);
      head(k, 11, -46, 1, {
        horns: () => { icicle(k, -5, -14, 20, 7, -16); icicle(k, 8, -14, 18, 6.5, 14); },
      });
    },
  },
  {
    box: [-49, -101, 45, 0],
    draw(k) {
      k.leg(-17, -20, 8, SNOW, { phase: 0, foot: HOOF });
      k.leg(13, -20, 8, SNOW, { phase: 3.1, foot: HOOF });
      k.drop(-30, -46, 17, 8, -48 + k.sway(4, 9) - k.droop * 60, SNOW);
      k.fluff(-6, -39, 28, 18, 13, FLEECE, { shade: 5 });
      k.leg(-22, -18, 9, SNOW, { phase: 3.1, foot: HOOF });
      k.leg(8, -18, 9, SNOW, { phase: 0, foot: HOOF });
      // A long shaggy skirt of wool.
      [-31, -23, -15, -7, 1, 9, 17].forEach((x, i) => k.drop(x, -35, 20 + (i % 2) * 6, 8, 184 - i * 2 + k.sway(2.4, 3, i), i % 2 ? SNOW : FLEECE));
      k.fluff(-7, -43, 24, 11, 11, SNOW, { outline: null });
      for (const [x, y] of [[-21, -45], [-8, -48], [-13, -39]]) k.stroke([[x - 4, y - 1], [x, y + 2], [x + 4, y - 2]], SHADE);
      head(k, 15, -58, 1, {
        beard: 3,
        horns: () => {
          horn(k, [[9, -12], [14, -24], [12, -34], [4, -40]], 9, 2.5);
          horn(k, [[-5, -12], [-5, -24], [-11, -33], [-21, -36]], 10, 2.5);
        },
      });
    },
  },
  {
    box: [-56, -110, 56, 0.1],
    draw(k) {
      // Ice crystals along the back.
      for (const [x, y, long, turn] of [[-36, -52, 24, -50], [-27, -60, 29, -32], [-15, -64, 27, -14]]) icicle(k, x, y, long, 9, turn);
      k.leg(-22, -26, 11, SKIN, { phase: 0, foot: HOOF });
      k.leg(14, -26, 11, SKIN, { phase: 3.1, foot: HOOF });
      k.fluff(-8, -47, 33, 20, 14, FLEECE, { shade: 6 });
      k.leg(-27, -22, 12, SNOW, { phase: 3.1, foot: HOOF });
      k.leg(8, -22, 12, SNOW, { phase: 0, foot: HOOF });
      [-38, -30, -22, -14, -6].forEach((x, i) => k.drop(x, -43, 21 + (i % 2) * 5, 8, 188 - i * 3 + k.sway(2, 3, i), i % 2 ? SNOW : FLEECE));
      for (const [x, y] of [[-30, -53], [-17, -57], [-23, -46]]) k.stroke([[x - 4, y - 1], [x, y + 2], [x + 4, y - 2]], SHADE);
      // A deep mane hung with ice.
      [[-2, -56, 214], [4, -50, 200], [12, -47, 186], [20, -47, 174], [28, -50, 160]].forEach(([x, y, turn], i) => k.drop(x, y, 29 - Math.abs(i - 2) * 2, 10, turn + k.sway(2, 2, i), i % 2 ? FLEECE : SNOW));
      icicle(k, 8, -32, 12, 4.5, 190);
      icicle(k, 19, -32, 12, 4.5, 174);
      head(k, 15, -66, 1.04, {
        beard: 3,
        fringe: 4,
        horns: () => {
          // Great horns that sweep back and curl forward again.
          horn(k, [[9, -11], [19, -27], [32, -25], [34, -12], [26, -6]], 12, 3, '#94c8e1');
          horn(k, [[-6, -11], [-13, -30], [-30, -35], [-42, -22], [-38, -7], [-27, -6], [-26, -14]], 15, 3);
          k.star(1, -23, 8, GLINT, { points: 4, inner: 0.45 });
        },
      });
    },
  },
];

// Avalanchorn and Polarcrown: horns of ice as big as boughs, then northern lights in its fleece.
const glacihorn = nippet[2].draw;
function bigHorns(k) {
  k.at(15, -66 + k.nod, 0, () => {
    horn(k, [[-4, -10], [-16, -40], [-42, -56], [-66, -44], [-66, -20], [-52, -14], [-50, -26]], 20, 4);
    horn(k, [[8, -12], [22, -38], [44, -44], [52, -28], [44, -18]], 14, 3, '#94c8e1');
  });
}
nippet.push(
  {
    box: [-74, -132, 73, 0.4],
    draw(k) {
      bigHorns(k);
      for (const [x, y, long, turn] of [[-44, -44, 30, -64], [-6, -64, 26, 4]]) icicle(k, x, y, long, 10, turn);
      glacihorn(k);
    },
  },
  {
    box: [-77, -140, 75, 0.4],
    draw(k) {
      const was = k.ctx.globalAlpha;
      k.ctx.globalAlpha = was * 0.75;
      ['#b9e6c9', '#c6b8ec', '#aedbee'].forEach((color, i) => {
        k.taper(Array.from({ length: 7 }, (_, j) => [-70 + j * 20, -100 - i * 12 + Math.sin(k.t * 1.4 + j + i) * 6 + Math.abs(j - 3) * 8]), 12, 12, color, { outline: null });
      });
      k.ctx.globalAlpha = was;
      bigHorns(k);
      for (const [x, y, long, turn] of [[-44, -44, 30, -64], [-6, -64, 26, 4]]) icicle(k, x, y, long, 10, turn);
      glacihorn(k);
      k.at(15, -66 + k.nod, 0, () => {
        for (const [x, r] of [[-4, 7], [8, 9], [20, 7]]) k.star(x, -28 - r, r, GLINT, { points: 6, inner: 0.45, width: k.line * 0.6 });
      });
    },
  },
);
