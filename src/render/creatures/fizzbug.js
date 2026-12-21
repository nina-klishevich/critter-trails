// Fizzbug, Staticle, Thundermite: a round beetle with crackling antennae. A button of
// a bug, then one that has learnt to fly, then an armoured upright storm-bringer.

const YELLOW = '#ecd278';
const AMBER = '#e0ae5b';
const HONEY = '#ccaa5a';
const DARK = '#6c6482';
const DEEP = '#5a5370';
const SPARK = '#aee8ee';

/** A jagged antenna ending in a glowing ball that spits sparks. */
function antenna(k, points, ball, phase) {
  k.stroke(points, DEEP, k.line * 1.6);
  const [x, y] = points[points.length - 1];
  k.glow(x, y, ball * (2 + k.sway(13, 0.3, phase)), SPARK);
  k.blob(x, y, ball, ball, SPARK);
  k.spot(x - ball * 0.3, y - ball * 0.3, ball * 0.35, ball * 0.35, '#ffffff');
}

/** A lightning zigzag between two points, redrawn many times a second. */
function arc(k, x1, y1, x2, y2, wild) {
  const beat = Math.floor(k.t * 14);
  const points = Array.from({ length: 7 }, (_, i) => {
    const side = i % 6 ? (i % 2 ? 1 : -1) * wild * (0.6 + 0.4 * Math.sin(beat * 2.3 + i * 4)) : 0;
    return [x1 + ((x2 - x1) * i) / 6, y1 + ((y2 - y1) * i) / 6 + side];
  });
  for (const [color, width] of [['#6daec9', 2.1], ['#eef9f8', 0.95]]) {
    k.ctx.beginPath();
    points.forEach(([x, y], i) => k.ctx[i ? 'lineTo' : 'moveTo'](x, y));
    k.ctx.lineWidth = k.line * width;
    k.ctx.strokeStyle = color;
    k.ctx.stroke();
  }
}

const bolt = (k, x, y, s, turn, fill) => k.at(x, y, turn, () => k.poly([[-1, -9], [5, -9], [2, -2], [6, -2], [-3, 10], [-1, 1.5], [-5, 1.5]], fill, { width: k.line * 0.7 / s }), s);

function face(k, x, y, s) {
  k.at(x, y + k.nod, 0, () => {
    k.blob(0, 0, 17, 15.5, DARK, { shade: 3 });
    k.eyes(3, -2, 16, 6.8, { iris: '#d19a54', lid: '#f9efd0' });
    k.cheeks(3, 6, 24, 3.6, '#efc27c');
    k.mouth(5, 7, 3.8, { lid: '#f9efd0' });
  }, s);
}

const shortLegs = (k, xs, length, shift = 0) => xs.forEach((x, i) => {
  const step = k.swing(i * 2.1 + shift) * 3;
  k.tube([[x, -14], [x - 2 + step, -7], [x + 2 + step, -length]], 3.6, DEEP);
});

export const fizzbug = [
  {
    box: [-36, -74, 50, 1.1],
    draw(k) {
      shortLegs(k, [-16, 0, 14], 3.4, 1.5);
      k.smooth([[-34, -18], [-29, -38], [-12, -50], [8, -46], [20, -30], [20, -14], [2, -8], [-24, -8]], YELLOW, { shade: 5 });
      k.stroke([[17, -36], [-4, -26], [-33, -20]], '#997445', k.line * 0.9);
      bolt(k, -13, -33, 1.05, 8, AMBER);
      k.spot(-24, -27, 3, 3.6, AMBER);
      k.spot(4, -38, 3.4, 3, AMBER);
      shortLegs(k, [-22, -6, 10], 3.4);
      k.at(0, k.nod, k.droop * 10, () => {
        antenna(k, [[16, -37], [10, -48], [17, -54], [10, -64 + k.droop * 5]], 4.2, 0);
        antenna(k, [[26, -38], [25, -50], [33, -54], [31, -63 + k.droop * 8]], 4.2, 2);
        if (k.pose !== 'faint') arc(k, 13, -64 + k.droop * 5, 28, -63 + k.droop * 8, 4);
      });
      face(k, 22, -25, 1);
    },
  },
  {
    box: [-50, -101, 59, 1.8],
    draw(k) {
      const hover = k.pose === 'faint' ? 0 : -5 + k.sway(5, 2);
      k.at(0, hover, 0, () => {
        // Buzzing wings under the raised shell.
        const buzz = k.sway(40, 9);
        for (const [turn, long] of [[-74 + buzz, 46], [-46 - buzz, 50]]) k.plume(-4, -42, long * 0.92, 11, turn - k.droop * 20, '#e1f4f6', { width: k.line * 0.7 });
        for (const x of [-12, 2, 14]) k.tube([[x, -18], [x - 3, -9 + k.swing(x) * 2], [x + 1, -3]], 3.6, DEEP);
        k.smooth([[-34, -18], [-28, -32], [-8, -42], [12, -40], [20, -26], [12, -13], [-12, -9]], AMBER, { shade: 4 });
        for (const [x, y, h] of [[-20, -23, 8], [-9, -25, 12], [3, -26, 13]]) k.stroke([[x - 2, y - h], [x + 2, y], [x - 1, y + h]], DARK, k.line * 2);
        // Two shell halves, lifted.
        k.at(8, -40, -24 - k.raise * 14 + k.droop * 18, () => {
          k.smooth([[2, 3], [-14, 1], [-33, -7], [-40, -18], [-30, -25], [-12, -21], [2, -10]], HONEY);
        });
        k.at(8, -40, -2 - k.raise * 14 + k.droop * 18, () => {
          k.smooth([[2, 4], [-14, 3], [-34, -4], [-42, -14], [-32, -22], [-12, -20], [4, -10]], YELLOW, { shade: 4 });
          bolt(k, -18, -10, 0.95, 60, AMBER);
        });
        k.at(0, k.nod, k.droop * 10, () => {
          antenna(k, [[18, -56], [10, -66], [18, -72], [9, -83 + k.droop * 5]], 4.4, 0);
          antenna(k, [[30, -57], [30, -68], [39, -72], [36, -83 + k.droop * 8]], 4.4, 2);
          k.stroke([[18, -72], [25, -78]], DEEP, k.line * 1.5);
          k.stroke([[30, -68], [24, -71]], DEEP, k.line * 1.5);
          if (k.pose !== 'faint') arc(k, 12, -83 + k.droop * 5, 33, -83 + k.droop * 8, 5);
        });
        face(k, 25, -43, 1.06);
      });
    },
  },
  {
    box: [-41, -114, 45, 0],
    draw(k) {
      const up = k.raise;
      // Half-open shell like a cape.
      for (const side of [-1, 1]) {
        k.at(side * 12, -66, side * (16 + up * 14 - k.droop * 12) + k.sway(2, 1.5), () => {
          k.smooth([[side * -8, -2], [side * 8, -8], [side * 22, 4], [side * 26, 26], [side * 18, 46], [side * 2, 50], [side * -8, 26]], YELLOW, { shade: 5 });
          bolt(k, side * 12, 20, 1.5, 0, AMBER);
        });
      }
      k.leg(-9, -24, 10, DARK, { phase: 0, foot: DEEP, size: 8 });
      k.leg(12, -24, 10, DARK, { phase: 3.1, foot: DEEP, size: 8 });
      k.smooth([[-18, -34], [-14, -56], [2, -64], [18, -56], [22, -34], [12, -18], [-8, -18]], AMBER, { shade: 5 });
      for (const [y, w] of [[-27, 13], [-37, 17], [-47, 16]]) k.stroke([[2 - w, y - 2], [2, y + 4], [2 + w, y - 2]], DARK, k.line * 2);
      // Four arms.
      for (const side of [-1, 1]) {
        k.tube([[2 + side * 15, -42], [2 + side * 25, -34], [2 + side * 22, -25 - up * 6]], 5, DARK);
        k.blob(2 + side * 22, -24 - up * 6, 4.6, 4.6, AMBER);
        k.tube([[2 + side * 15, -56], [2 + side * 30, -54 - up * 6], [2 + side * 34, -44 - up * 24]], 7, DARK);
        k.blob(2 + side * 34, -42 - up * 25, 7, 7, YELLOW);
        k.blob(2 + side * 16, -60, 10, 7.5, YELLOW, { turn: side * 24, shade: 3 });
      }
      k.at(0, k.nod, 0, () => {
        const sag = k.droop * 8;
        antenna(k, [[-7, -80], [-18, -86], [-12, -94], [-27, -102 + sag]], 5, 0);
        antenna(k, [[13, -80], [24, -86], [18, -94], [33, -102 + sag]], 5, 2);
        for (const side of [-1, 1]) k.stroke([[3 + side * 21, -86], [3 + side * 31, -84], [3 + side * 34, -90]], DEEP, k.line * 1.6);
        if (k.pose !== 'faint') arc(k, -23, -102 + sag, 29, -102 + sag, 6);
        k.poly([[-12, -82], [-8, -96], [-1, -87], [4, -99], [9, -87], [16, -96], [19, -82]], YELLOW);
      });
      face(k, 3, -73, 1.12);
    },
  },
];

// Voltshell and Tempestarab: armour that hums with light, then wings made of lightning.
const thundermite = fizzbug[2].draw;
function armour(k) {
  for (const side of [-1, 1]) {
    k.blob(2 + side * 24, -54, 10, 7, YELLOW, { turn: side * 30, shade: 3 });
    bolt(k, 2 + side * 24, -54, 0.7, side * 30, SPARK);
  }
  k.smooth([[-12, -52], [2, -58], [16, -52], [14, -40], [2, -36], [-10, -40]], '#d7c3e0', { shade: 3 });
  k.blob(2, -46, 5, 5, SPARK, { width: k.line * 0.7 });
}
fizzbug.push(
  {
    box: [-54, -116, 58, 0.4],
    draw(k) {
      k.glow(2, -60, 52 + k.sway(6, 3), SPARK);
      thundermite(k);
      armour(k);
    },
  },
  {
    box: [-79, -131, 79, 0.4],
    draw(k) {
      k.both(() => k.at(10, -70, -k.raise * 14 + k.droop * 26 + k.sway(5, 3), () => {
        for (const [turn, long] of [[30, 60], [60, 66], [92, 54]]) {
          k.at(0, 0, turn, () => {
            k.drop(0, 0, long, 18, 0, '#d8f4f6');
            k.stroke([[0, -6], [-4, -long * 0.35], [4, -long * 0.55], [0, -long * 0.85]], '#7cc8d8', k.line * 1.2);
          });
        }
      }));
      thundermite(k);
      armour(k);
      if (k.pose !== 'faint') {
        for (const side of [-1, 1]) bolt(k, 2 + side * (40 + k.sway(9, 2)), -96, 1.3, side * 12, YELLOW);
      }
    },
  },
);
