// Musowl, Riddlewing, Oracrest: an owl with a spiral-patterned face. A round owlet,
// then a curly-browed flier, then a sage with a fan of spiral feathers.

const PINK = '#ecbbd2';
const ROSE = '#d38cab';
const PLUM = '#9b6b99';
const CREAM = '#fcf1e4';
const GOLD = '#ecc97a';

/** The heart-shaped face with a spiral round each eye. */
function face(k, x, y, s) {
  k.at(x, y, 0, () => {
    k.smooth([[0, -11], [12, -17], [23, -8], [22, 6], [11, 15], [0, 18], [-11, 15], [-23, 6], [-24, -8], [-12, -17]], CREAM, { width: k.line * 0.8 });
    const turn = k.t * 0.5;
    k.spiral(-11, -1, 13, 2, ROSE, k.line * 0.75, -turn, 5);
    k.spiral(11.5, -1, 12.5, 2, ROSE, k.line * 0.75, turn, 5);
    k.eyes(0.5, -1, 22.5, 6, { iris: PLUM, far: 0.95 });
    k.drop(0.5, 4 + k.open * 1.5, 9, 5, 180, '#d29b60');
    k.drop(0.5, 3, 9, 6, 180, GOLD);
    if (k.pose === 'hungry') k.drop(5, 9, 7, 3, 180, '#c1e2f1', { width: k.line * 0.5 });
  }, s);
}

const toes = (k, x, phase, s = 1) => {
  const step = k.swing(phase);
  const lift = Math.max(0, k.swing(phase + 1.57)) * 3;
  for (const dx of [-4.5, 0, 4.5]) k.blob(x + (dx + step * 3) * s, -3.6 * s - lift, 3.2 * s, 3.4 * s, GOLD);
};

/** A feather ending in a spiral eye. */
function eyeFeather(k, x, y, length, turn, fill) {
  k.at(x, y, turn, () => {
    k.plume(0, 0, length, length * 0.24, 0, fill);
    k.blob(0, -length * 0.76, length * 0.135, length * 0.135, CREAM, { width: k.line * 0.6 });
    k.spiral(0, -length * 0.76, length * 0.1, 1.4, PLUM, k.line * 0.6);
  });
}

export const musowl = [
  {
    box: [-51, -75, 51, 1.4],
    draw(k) {
      toes(k, -10, 0);
      toes(k, 11, 3.1);
      k.smooth([[0, -67], [20, -60], [29, -38], [26, -15], [10, -5], [-10, -5], [-26, -15], [-29, -38], [-20, -60]], PINK, { shade: 5 });
      k.spiral(1, -15, 7, 1.7, ROSE, k.line * 0.9, 1);
      k.both((side) => k.at(26, -38, -k.raise * 62 + k.sway(3, 3, side) + k.droop * -4, () => k.smooth([[-3, -4], [5, 2], [8, 14], [2, 24], [-5, 14]], ROSE, { shade: 2 })));
      k.at(0, k.nod, 0, () => {
        k.both(() => k.drop(15, -57, 14, 7, 32 + k.droop * 40, ROSE));
        face(k, 1, -42, 1);
        k.stroke([[0, -65], [-2, -71], [4, -73], [6, -69]], PLUM, k.line * 1.2);
      });
    },
  },
  {
    box: [-58, -96, 58, 3.6],
    draw(k) {
      for (const turn of [196, 180, 164]) k.plume(0, -18, 20, 7, turn, ROSE);
      k.both((side) => k.at(20, -50, -18 - k.raise * 24 + k.droop * 34 + k.sway(3, 4), () => {
        // Feathers of a half-spread wing.
        for (const [turn, long] of [[152, 30], [132, 33], [112, 33], [92, 30]]) k.plume(0, 4, long, 7, turn, turn % 40 === 32 ? ROSE : PLUM);
        k.smooth([[-6, -6], [8, -7], [21, 0], [18, 11], [4, 17], [-6, 10]], PINK, { shade: 3 });
        k.spiral(8, 4, 5, 1.4, PLUM, k.line * 0.7, side);
      }));
      toes(k, -9, 0, 1.1);
      toes(k, 10, 3.1, 1.1);
      k.smooth([[0, -74], [19, -66], [26, -46], [21, -20], [9, -8], [-9, -8], [-21, -20], [-26, -46], [-19, -66]], PINK, { shade: 5 });
      k.smooth([[0, -36], [14, -32], [13, -18], [0, -10], [-13, -18], [-14, -32]], CREAM, { outline: null });
      for (const [x, y] of [[-6, -27], [6, -27], [0, -20]]) k.stroke([[x - 4, y - 2], [x, y + 2.5], [x + 4, y - 2]], ROSE, k.line * 0.9);
      k.at(0, k.nod, 0, () => {
        // Long brows that end in curls.
        k.both(() => k.at(12, -66, k.droop * 34 + k.sway(2.2, 3), () => {
          k.taper([[-4, 4], [8, -4], [17, -14], [17, -23]], 11, 5, PLUM);
          k.blob(13, -22, 5.6, 5.6, ROSE);
          k.spiral(13, -22, 3.8, 1.3, CREAM, k.line * 0.7);
        }));
        face(k, 0, -50, 1.06);
      });
    },
  },
  {
    box: [-68, -113, 68, 1.5],
    draw(k) {
      k.at(0, k.nod, k.sway(1.6, 1), () => {
        [-66, -44, -22, 0, 22, 44, 66].forEach((turn, i) => eyeFeather(k, turn * 0.16, -76, 35 - Math.abs(turn) * 0.06 - k.droop * 5, turn * (1 + k.droop * 0.2), i % 2 ? PINK : ROSE));
      });
      for (const [turn, long] of [[208, 25], [152, 25], [194, 27], [166, 27], [180, 24]]) k.plume(0, -27, long, 8, turn, PLUM);
      k.both((side) => k.at(22, -60, -14 - k.raise * 26 + k.droop * 30 + k.sway(2.4, 3), () => {
        for (const [turn, long, color] of [[164, 42, PLUM], [146, 42, ROSE], [128, 40, PLUM], [110, 37, ROSE], [92, 32, PLUM]]) k.plume(0, 4, long, 8, turn, color);
        k.smooth([[-8, -8], [8, -10], [23, -2], [22, 11], [6, 22], [-8, 12]], PINK, { shade: 4 });
        k.spiral(9, 3, 6.5, 1.6, PLUM, k.line * 0.8, side);
      }));
      toes(k, -11, 0, 1.25);
      toes(k, 12, 3.1, 1.25);
      k.smooth([[0, -84], [22, -76], [30, -54], [26, -24], [13, -9], [-13, -9], [-26, -24], [-30, -54], [-22, -76]], PINK, { shade: 6 });
      // A robe of overlapping feathers.
      for (const [y, xs] of [[-31, [-14, 0, 14]], [-40, [-8, 8]], [-47, [-14, 0, 14]]]) for (const x of xs) k.plume(x, y, 17, 10.5, 180, y === -40 ? GOLD : CREAM, { width: k.line * 0.8 });
      k.at(0, k.nod, 0, () => {
        face(k, 0, -62, 1.16);
        k.blob(0, -82, 5, 5, GOLD);
        k.spiral(0, -82, 3.4, 1.3, PLUM, k.line * 0.7);
      });
    },
  },
];

// Sagewing and Cosmowl: a second fan of spiral eyes, then small planets that circle it.
const oracrest = musowl[2].draw;
function bigFan(k) {
  k.at(0, k.nod, k.sway(1.4, 1.2), () => {
    [-80, -60, -40, -20, 0, 20, 40, 60, 80].forEach((turn, i) => eyeFeather(k, turn * 0.2, -70, 52 - Math.abs(turn) * 0.1 - k.droop * 6, turn * (1 + k.droop * 0.2), i % 2 ? GOLD : PLUM));
  });
}
function amulet(k) {
  k.blob(0, -38, 7, 7, GOLD);
  k.spiral(0, -38, 5, 1.4, PLUM, k.line * 0.7);
}
musowl.push(
  {
    box: [-68, -125, 68, 1.4],
    draw(k) {
      bigFan(k);
      oracrest(k);
      amulet(k);
    },
  },
  {
    box: [-72, -125, 72, 1.4],
    draw(k) {
      const planets = [[GOLD, 7, 0], ['#a9c7e6', 5.5, 2.1], [ROSE, 6, 4.2]].map(([color, r, start]) => {
        const a = k.t * 0.9 + start;
        return { color, r, x: Math.cos(a) * 62, y: -58 + Math.sin(a) * 16, front: Math.sin(a) > 0 };
      });
      const orbit = (from) => k.stroke(Array.from({ length: 13 }, (_, i) => {
        const a = from + (i / 12) * Math.PI;
        return [Math.cos(a) * 62, -58 + Math.sin(a) * 16];
      }), '#d9b5d8', k.line * 0.8);
      bigFan(k);
      orbit(Math.PI);
      for (const one of planets) if (!one.front) k.blob(one.x, one.y, one.r, one.r, one.color, { shade: 2 });
      oracrest(k);
      amulet(k);
      orbit(0);
      for (const one of planets) if (one.front) k.blob(one.x, one.y, one.r, one.r, one.color, { shade: 2 });
      for (const [x, y] of [[-50, -100], [48, -104], [56, -30]]) k.star(x, y, 4 + k.sway(4, 1, x), GOLD, { points: 4, inner: 0.4, width: k.line * 0.5 });
    },
  },
);
