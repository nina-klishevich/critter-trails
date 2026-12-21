// Scruffet, Grapplin, Ironbrawn: a badger with big wrapped paws. A scrappy cub, then
// a ring fighter with a sash, then a broad champion in iron-studded wraps.

const FUR = '#c1b2a2';
const GREY = '#938b93';
const SOOT = '#6a616f';
const WHITE = '#fff8ec';
const WRAP = '#faefd8';
const RED = '#d57f75';

/** A fist bound in cloth. */
function fist(k, x, y, r, turn, { band = null, studs = false } = {}) {
  k.at(x, y, turn, () => {
    k.smooth([[-r, -r * 0.2], [-r * 0.6, -r * 0.95], [r * 0.5, -r * 0.95], [r * 1.1, -r * 0.2], [r * 0.9, r * 0.7], [0, r], [-r * 0.9, r * 0.7]], WRAP, { shade: r * 0.2 });
    k.stroke([[-r * 0.75, -r * 0.1], [0, -r * 0.45], [r * 0.8, -r * 0.6]], '#cab393', k.line * 0.8);
    k.stroke([[-r * 0.65, r * 0.4], [0, r * 0.05], [r * 0.95, -r * 0.05]], '#cab393', k.line * 0.8);
    if (band) k.stroke([[-r * 0.8, r * 0.1], [0, -r * 0.2], [r * 0.9, -r * 0.32]], band, r * 0.32);
    if (studs) for (const [sx, sy] of [[r * 0.55, -r * 0.62], [r * 0.95, -r * 0.1], [r * 0.75, r * 0.45]]) k.blob(sx, sy, r * 0.2, r * 0.2, '#c7ccd4', { width: k.line * 0.7 });
  });
}

function head(k, x, y, s, { crest = 0, scar = false } = {}) {
  k.at(x, y + k.nod, 0, () => {
    for (const ex of [-17, 15]) {
      k.blob(ex, -12 + k.droop * 4, 6.5, 6.5, SOOT);
      k.spot(ex, -11 + k.droop * 4, 3, 3, '#eabcb4');
    }
    for (let i = 0; i < crest; i += 1) k.drop(-6 + i * 4, -14, 14 + (i % 2) * 5, 5, -26 + i * 13 + k.sway(2.4, 3, i), WHITE);
    k.smooth([[-22, 1], [-17, -13], [-2, -18], [11, -14], [20, -4], [30, 4], [29, 10], [17, 13], [-4, 14], [-18, 11]], WHITE, { shade: 3 });
    // The badger's two dark stripes, running from the ears through the eyes to the nose.
    k.smooth([[-18, -11], [-11, -16], [-1, -9], [9, -1], [24, 5], [10, 6], [-5, 6], [-14, 0]], SOOT, { outline: null });
    k.smooth([[6, -16], [12, -13], [20, -4], [28, 3], [20, 3], [12, -3]], SOOT, { outline: null });
    k.eyes(5, -3, 19, 6.2, { iris: '#c79163', lid: '#fbf2e1' });
    k.blob(29, 5, 4.6, 3.8, SOOT);
    k.spot(28, 3.7, 1.3, 0.9, '#ffffff');
    k.cheeks(-4, 9, 20, 3.4);
    k.mouth(17, 9, 4.2);
    if (scar) k.stroke([[-13, 5], [-8, 11]], '#e1b0a3', k.line);
  }, s);
}

export const scruffet = [
  {
    box: [-37, -73, 39, 1.7],
    draw(k) {
      k.drop(-12, -11, 22, 8, -72 + k.sway(3, 7) - k.droop * 30, GREY);
      k.foot(-8, -5, 10, 5.5, SOOT, 0);
      k.smooth([[-18, -14], [-15, -34], [2, -42], [18, -34], [21, -14], [10, -4], [-8, -4]], FUR, { shade: 4 });
      k.blob(4, -18, 10, 12, WHITE, { outline: null });
      k.foot(12, -5, 10, 5.5, SOOT, 3.1);
      const up = k.raise * 13;
      const jab = k.sway(3, 1);
      k.tube([[-14, -32], [-22, -29 - up * 0.4], [-23, -23 - up]], 6, GREY);
      fist(k, -23, -21 - up - jab, 12, -10);
      head(k, 2, -53, 1);
      k.tube([[17, -32], [23, -28 - up * 0.4], [24, -23 - up]], 6, GREY);
      fist(k, 24, -21 - up + jab, 12, 10);
    },
  },
  {
    box: [-48, -102, 50, 0.1],
    draw(k) {
      const up = k.raise * 12 - k.droop * 12;
      const jab = k.sway(3.4, 1.8);
      k.drop(-16, -18, 24, 9, -76 + k.sway(2.6, 6) - k.droop * 24, GREY);
      k.leg(-12, -22, 13, GREY, { phase: 0, foot: SOOT });
      k.leg(14, -22, 13, GREY, { phase: 3.1, foot: SOOT });
      k.smooth([[-19, -20], [-25, -44], [-14, -58], [6, -60], [25, -54], [28, -38], [20, -20], [0, -14]], FUR, { shade: 5 });
      k.smooth([[-8, -22], [-10, -42], [4, -50], [18, -42], [15, -24], [4, -18]], WHITE, { outline: null });
      // Red sash with a fluttering knot.
      k.taper([[-14, -22], [-24, -16 + k.sway(3, 2)], [-32, -18 + k.sway(3, 3)]], 7, 4, RED);
      k.taper([[-19, -24], [0, -18], [21, -24]], 8, 8, RED);
      k.tube([[-20, -50], [-33, -46], [-32, -40 - up]], 9, GREY);
      fist(k, -32, -39 - up - jab, 13.5, -16, { band: RED });
      head(k, 3, -67, 1.02, { crest: 4 });
      k.tube([[23, -48], [35, -43], [34, -40 - up]], 9, GREY);
      fist(k, 33, -39 - up + jab, 13.5, 12, { band: RED });
    },
  },
  {
    box: [-56, -111, 61, 1.2],
    draw(k) {
      const up = k.raise * 26;
      const jab = k.sway(2.2, 1);
      k.leg(-12, -24, 17, GREY, { phase: 0, foot: SOOT });
      k.leg(16, -24, 17, GREY, { phase: 3.1, foot: SOOT });
      // Shoulders as wide as a door.
      k.smooth([[-18, -18], [-30, -40], [-42, -56], [-34, -74], [-12, -82], [16, -82], [38, -74], [45, -56], [32, -40], [20, -18], [0, -13]], FUR, { shade: 7 });
      k.smooth([[-10, -20], [-18, -44], [-12, -60], [4, -64], [20, -60], [24, -44], [14, -20], [2, -16]], WHITE, { outline: null });
      for (const [x, y] of [[-6, -44], [3, -38], [12, -44], [3, -30]]) k.drop(x, y - 4, 10, 5, 180, '#e9dfd2', { outline: null });
      k.taper([[-20, -22], [1, -16], [23, -22]], 11, 11, RED);
      k.taper([[12, -17], [17, -10], [14 + k.sway(2.4, 2), -2]], 8, 5, RED);
      k.taper([[12, -17], [23, -13], [25 + k.sway(2.4, 2, 1), -5]], 8, 5, RED);
      k.blob(13, -18, 6, 5.5, RED);
      for (const side of [-1, 1]) {
        const x = 1.5 + side * 38;
        k.tube([[1.5 + side * 33, -64], [x + side * 5, -48 - up * 0.4], [x, -30 - up]], 15, GREY);
        fist(k, x, -19 - up + jab * side, 17, side * 8, { band: RED, studs: true });
        k.blob(1.5 + side * 33, -68, 13, 9, '#c7ccd4', { turn: side * 34, shade: 3 });
        k.spot(1.5 + side * 33, -70, 2.4, 2.4, '#ffffff');
      }
      head(k, 2, -74, 1.06, { crest: 5, scar: true });
    },
  },
];

// Steelmaul and Titansett: steel gauntlets and a cape, then a champion's belt.
const ironbrawn = scruffet[2].draw;
function cape(k, long) {
  k.smooth([[-34, -76], [34, -76], [44, -60], [40 + k.sway(2, 3), -60 + long], [0, -56 + long + k.sway(2, 2, 1)], [-44 + k.sway(2, 3, 2), -60 + long], [-46, -60]], RED, { shade: 5 });
}
function gauntlets(k) {
  const up = k.raise * 26;
  const jab = k.sway(2.2, 1);
  for (const side of [-1, 1]) {
    const [x, y] = [1.5 + side * 38, -19 - up + jab * side];
    k.blob(x, y, 19, 17, '#c7ccd4', { turn: side * 8, shade: 4 });
    for (const dx of [-8, 0, 8]) k.blob(x + dx, y - 12, 3, 3, '#eef0f4', { width: k.line * 0.6 });
    k.stroke([[x - 14, y + 4], [x + 14, y + 4]], '#938b93', k.line * 0.9);
  }
}
scruffet.push(
  {
    box: [-58, -111, 61, 1.3],
    draw(k) {
      cape(k, 40);
      ironbrawn(k);
      gauntlets(k);
    },
  },
  {
    box: [-58, -111, 61, 2.4],
    draw(k) {
      cape(k, 54);
      ironbrawn(k);
      k.taper([[-22, -24], [1, -18], [25, -24]], 13, 13, '#e3b45f');
      k.blob(1, -21, 12, 10, '#f3d58b', { shade: 3 });
      k.star(1, -21, 6, '#fff3cf', { width: k.line * 0.6 });
      gauntlets(k);
      k.at(0, k.nod, 0, () => {
        for (const side of [-1, 1]) for (let i = 0; i < 4; i += 1) k.drop(2 + side * (10 + i * 7), -94 + i * 4, 10, 4.5, side * (30 + i * 18), '#9bb77c', { width: k.line * 0.6 });
      });
    },
  },
);
