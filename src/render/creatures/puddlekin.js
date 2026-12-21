// Puddlekin, Rivulet, Torrentusk: an otter with a river-shell collar. A pup on its
// haunches, then a long sleek swimmer, then a tusked giant in a ruff of fan shells.

const BLUE = '#85bddc';
const DEEP = '#50a0a2';
const PALE = '#ecf4f7';
const NAVY = '#546887';
const INKY = '#607592';
const WEED = '#85be91';
const SHELLS = ['#f5dbb6', '#f7c8c1', '#fbf2e1'];

/** A coiled river snail shell. */
function snail(k, x, y, r, fill) {
  k.blob(x, y, r, r * 0.95, fill);
  k.spiral(x, y, r * 0.66, 1.5, '#af827a', k.line * 0.65);
}

/** A ribbed fan shell opening along `turn`. */
function fanShell(k, x, y, size, turn, fill) {
  k.at(x, y, turn, () => {
    k.smooth([[0, 2], [-size * 0.5, -size * 0.4], [-size * 0.56, -size * 0.8], [-size * 0.2, -size], [size * 0.2, -size], [size * 0.56, -size * 0.8], [size * 0.5, -size * 0.4]], fill);
    for (const s of [-0.28, 0, 0.28]) k.stroke([[0, -size * 0.12], [s * size, -size * 0.78]], '#c29588', k.line * 0.6);
  });
}

/** A strand of river weed hanging from (x, y). */
const weed = (k, x, y, length, turn, phase) => k.drop(x, y, length, length * 0.3, turn + k.sway(2.2, 7, phase), WEED, { bend: 2 });

function head(k, x, y, s, { tusks = false, sprig = true } = {}) {
  k.at(x, y + k.nod, 0, () => {
    for (const ex of [-17, 16]) k.blob(ex, -11 + k.droop * 5, 6, 6, DEEP);
    if (sprig) for (const [turn, long] of [[-46, 13], [-8, 17], [30, 13]]) weed(k, -2, -16, long, turn - k.droop * 20, turn);
    k.smooth([[-23, 2], [-19, -13], [-3, -20], [13, -17], [22, -5], [21, 8], [6, 16], [-14, 14]], BLUE, { shade: 4 });
    if (tusks) for (const [tx, turn] of [[2, 190], [14, 172]]) k.drop(tx, 8, 21, 5.5, turn, '#fefaf1', { bend: turn > 180 ? -2 : 2 });
    k.smooth([[-7, 5], [-3, -2], [6, -3], [15, -3], [20, 4], [16, 11], [6, 12], [-4, 11]], PALE, { width: k.line * 0.7 });
    k.eyes(3, -6, 20, 6.6, { iris: '#4d84a3' });
    k.cheeks(0, 3, 34, 4);
    k.smooth([[3, -2.5], [8, -4], [13, -2.5], [8, 2]], NAVY, { width: k.line * 0.6 });
    k.mouth(8, 6, 4.2);
    for (const [wx, wy, dx, dy] of [[-3, 4, -13, -1], [-3, 7, -12, 4], [18, 4, 8, -1], [18, 7, 7, 3]]) k.stroke([[wx, wy], [wx + dx, wy + dy]], INKY, k.line * 0.55);
  }, s);
}

export const puddlekin = [
  {
    box: [-42, -92, 34, 2.8],
    draw(k) {
      k.taper([[-2, -8], [-18, -6], [-30, -10 + k.sway(2.4, 3)], [-37, -20 + k.sway(2.4, 5) + k.droop * 10]], 15, 7, DEEP, { shade: 3 });
      k.smooth([[-18, -14], [-14, -34], [2, -42], [18, -34], [22, -14], [12, -3], [-8, -3]], BLUE, { shade: 4 });
      k.blob(5, -18, 12, 14, PALE, { outline: null });
      k.foot(-9, -4.5, 10, 5, DEEP, 0);
      k.foot(17, -4.5, 10, 5, DEEP, 3.1);
      const up = k.raise * 12;
      k.tube([[-12, -30], [-15, -22 - up * 0.6], [-6, -19 - up]], 6, BLUE);
      k.tube([[17, -30], [22, -22 - up * 0.6], [15, -18 - up]], 6, BLUE);
      head(k, 2, -57, 1);
      weed(k, -11, -36, 17, 192, 0);
      weed(k, 1, -33, 20, 180, 2);
      weed(k, 12, -36, 16, 168, 4);
      [[-14, -39], [-5, -35.5], [5, -35], [14, -38]].forEach(([x, y], i) => snail(k, x, y + k.nod * 0.5, 5.6, SHELLS[i % 3]));
    },
  },
  {
    box: [-56, -94, 50, 0],
    draw(k) {
      const wag = k.sway(2.4, 5);
      k.taper([[-18, -26], [-32, -22], [-43, -28 + wag * 0.4], [-50, -42 + wag + k.droop * 22]], 18, 8, DEEP, { shade: 3 });
      // A row of water drops for a back fin.
      k.leg(-16, -20, 8, DEEP, { phase: 0 });
      k.leg(16, -22, 8, DEEP, { phase: 3.1 });
      [[-30, -34, -34], [-18, -40, -22], [-6, -43, -14], [5, -46, -8]].forEach(([x, y, turn], i) => k.drop(x, y, 18, 8, turn + k.sway(3, 5, i) - k.droop * 25, '#bfe2f1'));
      k.smooth([[-32, -22], [-26, -36], [-6, -41], [10, -50], [24, -48], [28, -32], [16, -18], [-8, -15], [-26, -14]], BLUE, { shade: 5 });
      k.smooth([[22, -44], [27, -34], [16, -21], [-6, -17], [4, -24], [14, -32]], PALE, { outline: null });
      k.leg(-23, -18, 9, BLUE, { phase: 3.1, foot: DEEP });
      k.leg(22, -22, 9, BLUE, { phase: 0, foot: DEEP });
      head(k, 22, -60, 0.96);
      weed(k, 8, -36, 20, 196, 0);
      weed(k, 25, -34, 19, 176, 2);
      [[4, -45, 206], [12, -40, 192], [21, -38, 180], [30, -39, 166], [37, -43, 152]].forEach(([x, y, turn], i) => fanShell(k, x, y + k.nod * 0.5, 12.5, turn, SHELLS[i % 3]));
    },
  },
  {
    box: [-54, -104, 49, 3.4],
    draw(k) {
      const wag = k.sway(1.8, 4);
      k.taper([[-8, -14], [-28, -10], [-40, -16 + wag * 0.4], [-47, -34 + wag + k.droop * 14]], 26, 10, DEEP, { shade: 4 });
      // Breaking wave down the back of the head.
      k.at(0, k.nod, k.sway(2, 1.5), () => {
        k.smooth([[10, -84], [2, -98], [-14, -99], [-27, -88], [-33, -70], [-34, -50], [-20, -44], [-4, -60]], DEEP, { shade: 4 });
        for (const [x, y, r] of [[-31, -62, 6], [-29, -76, 6.5], [-22, -88, 7], [-11, -96, 6.5], [1, -94, 5.5]]) k.blob(x, y, r, r, '#ffffff', { width: k.line * 0.8 });
      });
      k.foot(-14, -6, 15, 7, DEEP, 0);
      k.smooth([[-31, -18], [-29, -42], [-16, -62], [8, -68], [28, -56], [35, -34], [32, -12], [14, -4], [-14, -4]], BLUE, { shade: 7 });
      k.smooth([[-8, -12], [-8, -34], [6, -48], [22, -42], [27, -22], [18, -8], [4, -6]], PALE, { outline: null });
      for (const y of [-14, -22]) k.stroke([[-3, y], [9, y + 3.5], [22, y]], '#bfdae5', k.line * 0.8);
      k.foot(20, -6, 15, 7, DEEP, 3.1);
      const up = k.raise * 20;
      k.tube([[-25, -46], [-36, -34 - up * 0.5], [-33, -21 - up]], 12, BLUE);
      k.blob(-32, -19 - up, 9, 7.5, DEEP, { turn: 20 });
      k.tube([[31, -44], [40, -33 - up * 0.5], [36, -21 - up]], 12, BLUE);
      k.blob(36, -19 - up, 9, 7.5, DEEP, { turn: -20 });
      [[-22, -55, 232], [-16, -50, 212], [-6, -46, 196], [5, -44.5, 182], [16, -46, 168], [25, -51, 150], [30, -57, 130]].forEach(([x, y, turn], i) => fanShell(k, x, y + k.nod * 0.4, 17, turn, SHELLS[i % 3]));
      head(k, 3, -71, 1.1, { tusks: true, sprig: false });
    },
  },
];

// Tidewarden and Oceanarch: a shell shield on a breaking wave, then a crown of waves.
const torrentusk = puddlekin[2].draw;
function wave(k) {
  k.smooth([[-50, 0], [-52, -10], [-38, -22], [-22, -14], [-6, -20], [12, -12], [28, -20], [40, -14], [48, -4], [42, 2]], DEEP, { shade: 3 });
  for (const [x, y] of [[-38, -22], [-6, -20], [28, -20]]) k.blob(x + k.sway(2, 2, x), y, 6, 4.5, '#ffffff', { width: k.line * 0.7 });
}
function shield(k) {
  const up = k.raise * 20;
  k.at(36, -42 - up, -12 + k.sway(1.6, 3), () => {
    fanShell(k, 0, 16, 32, 0, SHELLS[0]);
    k.blob(0, -4, 4, 4, SHELLS[1]);
  });
}
puddlekin.push(
  {
    box: [-61, -105, 57, 3.9],
    draw(k) {
      wave(k);
      torrentusk(k);
      shield(k);
    },
  },
  {
    box: [-61, -133, 57, 3.9],
    draw(k) {
      k.at(3, -96 + k.nod, 0, () => {
        [-60, -30, 0, 30, 60].forEach((turn, i) => {
          k.drop(0, 0, 34 - Math.abs(turn) * 0.15, 14, turn + k.sway(2, 4, i), i % 2 ? BLUE : DEEP, { bend: 5 });
          const r = (turn * Math.PI) / 180;
          k.blob(Math.sin(r) * (30 - Math.abs(turn) * 0.13), -Math.cos(r) * (30 - Math.abs(turn) * 0.13), 4.5, 4.5, '#ffffff', { width: k.line * 0.6 });
        });
      });
      wave(k);
      torrentusk(k);
      shield(k);
      k.at(3, -96 + k.nod, 0, () => k.star(0, -6, 7, SHELLS[2], { width: k.line * 0.7 }));
    },
  },
);
