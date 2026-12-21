// Breezle, Galefin, Stormcrest: a seahorse drifting on ribbon fins. A curl with two
// streamers, then a ribbon dancer, then a storm rider with a ruff of cloud.

const MINT = '#a0d9cd';
const TEAL = '#60b6aa';
const SAND = '#faefd8';
const CORAL = '#f3b6a7';
const PEACH = '#f7d6c1';
const CLOUD = '#f4fbff';

/** A ribbon fin rippling behind the body, from (x, y) towards `angle`. */
function ribbon(k, x, y, length, width, angle, fill, phase) {
  k.at(x, y, angle + k.droop * -16, () => {
    const points = Array.from({ length: 9 }, (_, i) => [(-length * i) / 8, Math.sin(i * 0.95 - (k.pose === 'faint' ? 0 : k.t * 4) + phase) * (i / 8) * width * 0.62]);
    k.along(points, [0.45, 0.62, 0.8, 0.95, 1, 0.95, 0.8, 0.5, 0.12].map((share) => share * width), fill);
    k.stroke(points.slice(0, 7), '#ffffff', k.line * 0.7);
  });
}

/** Body and curled tail in one line: spine points and the width at each. */
const trunk = (k, spine, fill, shade) => k.along(spine, spine.map(([, , w]) => w), fill, { shade });

function head(k, x, y, s, crest) {
  k.at(x, y + k.nod, k.droop * 8, () => {
    crest();
    k.along([[8, 3], [17, 5], [24, 5], [29, 4.5]], [13, 8, 7, 10], MINT);
    k.blob(29.5, 4.5, 2.4, 5.2, CORAL);
    k.smooth([[-16, 2], [-14, -11], [0, -16], [13, -11], [17, 2], [8, 12], [-8, 12]], MINT, { shade: 4 });
    k.cheeks(2, 7, 22, 3.8);
    k.eyes(3, -2, 16, 6.8, { iris: '#498f91' });
    // The mouth sits at the tip of the snout.
    if (k.open > 0.2) k.blob(30, 4.5, 1.6 + k.open * 0.6, 2.4 + k.open * 1.8, '#9b5663', { width: k.line * 0.7 });
    else k.stroke([[18, 9.5], [21, 11.5 - k.droop * 4], [24, 10]]);
  }, s);
}

const ridges = (k, list) => list.forEach(([x, y, w]) => k.stroke([[x - w, y - 1], [x, y + 2], [x + w, y - 1]], '#dcc2a3', k.line * 0.8));

export const breezle = [
  {
    box: [-42, -90, 38, 0.1],
    draw(k) {
      k.at(0, k.pose === 'faint' ? 0 : -2 + k.sway(2.6, 2), 0, () => {
        ribbon(k, -5, -38, 34, 12, 14 + k.raise * 16, CORAL, 0);
        ribbon(k, -6, -28, 28, 10, -12 + k.raise * 10, PEACH, 2);
        trunk(k, [[3, -52, 17], [2, -43, 23], [0, -33, 23], [-3, -24, 18], [-4, -15, 13], [1, -7.5, 10.5], [10, -6.5, 9], [15, -12, 7.5], [12, -18, 6], [7, -15, 4]], MINT, 4);
        k.smooth([[5, -50], [11.5, -42], [9.5, -30], [3, -20], [0, -22], [2, -36]], SAND, { outline: null });
        ridges(k, [[7, -42, 4], [6, -34, 4], [3, -26, 3.4]]);
        k.drop(0, -33, 14, 6, -118 + k.sway(7, 14) - k.raise * 20, PEACH);
        head(k, 4, -58, 1, () => {
          k.taper([[-4, -12], [-8, -20], [-1, -24 + k.droop * 3], [4, -19]], 8, 3, CORAL);
        });
      });
    },
  },
  {
    box: [-54, -111, 42, 0],
    draw(k) {
      k.at(0, k.pose === 'faint' ? 0 : -2 + k.sway(2.4, 2), 0, () => {
        ribbon(k, -4, -60, 43, 13, 24 + k.raise * 14, CORAL, 0);
        ribbon(k, -8, -44, 42, 13, 4 + k.raise * 10, PEACH, 1.6);
        ribbon(k, -8, -31, 35, 11, -14 + k.raise * 6, CORAL, 3.2);
        trunk(k, [[4, -70, 17], [4, -60, 25], [2, -48, 27], [-1, -36, 23], [-5, -25, 17], [-4, -14, 14], [4, -8, 12], [14, -8.5, 10.5], [20, -15, 9], [17, -23, 7.5], [10, -22, 6], [9, -17, 3.5]], MINT, 5);
        k.smooth([[7, -66], [15, -57], [13, -43], [5, -28], [0, -28], [4, -46]], SAND, { outline: null });
        ridges(k, [[10, -58, 4.4], [10, -50, 4.4], [8, -42, 4.4], [5, -34, 4]]);
        for (const [x, y, turn] of [[-11, -56, -70], [-13, -46, -84], [-10, -36, -98]]) k.drop(x + 3, y, 11, 5, turn, TEAL);
        k.plume(1, -46, 20, 9, 224 + k.sway(6, 12) + k.raise * 40, PEACH);
        head(k, 8, -74, 1, () => {
          for (const [x, turn, long] of [[-10, -62, 19], [-5, -34, 23], [2, -8, 22]]) k.drop(x, -9, long, 7, turn - k.droop * 24 + k.sway(2.4, 3, x), CORAL, { bend: -3 });
        });
      });
    },
  },
  {
    box: [-61, -121, 46, 0],
    draw(k) {
      k.at(0, k.pose === 'faint' ? 0 : -2 + k.sway(2, 1.5), 0, () => {
        ribbon(k, -6, -72, 48, 15, 30 + k.raise * 10, CORAL, 0);
        ribbon(k, -12, -58, 45, 15, 12 + k.raise * 8, PEACH, 1.3);
        ribbon(k, -14, -44, 43, 14, -4 + k.raise * 6, CORAL, 2.6);
        ribbon(k, -10, -30, 38, 12, -18 + k.raise * 4, PEACH, 3.9);
        trunk(k, [[4, -80, 18], [5, -68, 30], [3, -54, 36], [-1, -41, 31], [-6, -29, 23], [-5, -17, 18], [4, -10, 15], [16, -10, 13], [25, -17, 11], [24, -28, 9], [15, -30, 7.5], [11, -24, 6], [15, -20, 3.5]], TEAL, 6);
        k.smooth([[10, -72], [20, -60], [17, -46], [8, -33], [1, -32], [7, -50]], SAND, { outline: null });
        ridges(k, [[14, -58, 5], [13, -50, 5], [10, -42, 5], [6, -35, 4]]);
        // A gust mark on the flank and a big side fin.
        k.spiral(-7, -50, 7, 1.6, '#d0efe7', k.line * 1.1, k.t * 1.5);
        k.plume(-2, -38, 25, 10, 222 + k.sway(5, 10) + k.raise * 44, CORAL);
        k.fluff(5, -70, 23, 10, 11, CLOUD, { shade: 3 });
        head(k, 10, -83, 1.06, () => {
          for (const [x, turn, long] of [[-13, -84, 22], [-11, -62, 27], [-6, -38, 28], [0, -14, 25]]) k.drop(x, -7, long, 8, turn - k.droop * 18 + k.sway(2.2, 3, x), x === -11 || x === 0 ? CLOUD : CORAL, { bend: -4 });
          // A curl of cloud over the brow.
          k.taper([[4, -12], [9, -22], [19, -23], [20, -16], [15, -15]], 9, 4, CLOUD);
        });
      });
    },
  },
];

// Cyclonfin and Skyregent: a whirl of wind around it, then a cape of cloud and a small crown.
const stormcrest = breezle[2].draw;
function whirlwind(k) {
  k.spiral(-8, -64, 56, 1.15, '#ffffff', k.line * 3.4, k.t * 1.8, 30);
  k.spiral(-8, -64, 56, 1.15, MINT, k.line * 1.8, k.t * 1.8, 30);
}
breezle.push(
  {
    box: [-70, -124, 50, 0],
    draw(k) {
      whirlwind(k);
      stormcrest(k);
      for (const [x, y] of [[30, -40], [-50, -96]]) k.spiral(x, y, 7, 1.4, TEAL, k.line, k.t * 3);
    },
  },
  {
    box: [-76, -124, 50, 0],
    draw(k) {
      for (const [x, y, rx, ry] of [[-34, -76, 26, 18], [-44, -48, 24, 18], [-46, -22, 22, 16], [-24, -98, 22, 15]]) {
        k.fluff(x + k.sway(1.4, 2, x), y, rx, ry, 9, CLOUD, { shade: 3 });
      }
      whirlwind(k);
      stormcrest(k);
      k.at(10, -110 + k.nod, k.sway(2, 3), () => {
        k.poly([[-10, 4], [-12, -8], [-5, -2], [0, -12], [5, -2], [12, -8], [10, 4]], '#f2d36b', { width: k.line * 0.8 });
        k.spot(0, -1, 2.2, 2.2, CORAL);
      });
    },
  },
);
