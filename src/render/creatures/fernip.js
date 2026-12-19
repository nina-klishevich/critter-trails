// Fernip, Brackle, Thornoak: a hedgehog with leaves for spines. A round leafling,
// then a bramble-backed walker, then a hulking beast under a whole oak crown.

const GREEN = '#7ccb5a';
const DEEP = '#4fa244';
const DARK = '#357a3c';
const CREAM = '#ffe9c4';
const BARK = '#a8744a';

/** A row of leaves fanned around (x, y), from angle `a` to `b`. */
function fan(k, x, y, radius, count, a, b, length, width, colors, lift = 0) {
  for (let i = 0; i < count; i += 1) {
    const angle = a + ((b - a) * i) / (count - 1);
    const r = (angle * Math.PI) / 180;
    const sag = k.droop * 14 * Math.sign(angle || 1);
    k.drop(x + Math.sin(r) * radius, y - Math.cos(r) * radius, length + (i % 2) * lift, width, angle + sag + k.sway(2.2, 2.5, i), colors[i % colors.length], { vein: DARK, shade: 0 });
  }
}

/** A lobed oak leaf. */
function oakLeaf(k, x, y, length, turn, fill) {
  const w = length * 0.3;
  k.at(x, y, turn, () => {
    k.smooth([[0, 0], [-w * 0.8, -length * 0.2], [-w * 0.45, -length * 0.36], [-w * 1.15, -length * 0.55], [-w * 0.5, -length * 0.7], [-w * 0.6, -length * 0.9], [0, -length],
      [w * 0.6, -length * 0.9], [w * 0.5, -length * 0.7], [w * 1.15, -length * 0.55], [w * 0.45, -length * 0.36], [w * 0.8, -length * 0.2]], fill);
    k.stroke([[0, -length * 0.1], [0, -length * 0.75]], DARK, k.line * 0.6);
  });
}

function snout(k, x, y, s) {
  k.at(x, y, 0, () => {
    k.smooth([[-18, -20], [-2, -24], [12, -17], [24, -5], [31, 3], [24, 11], [6, 14], [-14, 10], [-22, -4]], CREAM, { shade: 3 });
    k.cheeks(4, 6, 20, 4.5);
    k.eyes(3, -5, 16, 6.4, { iris: '#6b4a2f' });
    k.mouth(16, 6.5, 4.5);
    k.blob(30, 0, 4.6, 4, '#5a3a3a');
    k.spot(29, -1.4, 1.4, 1, '#ffffff');
  }, s);
}

export const fernip = [
  {
    box: [-50, -70, 51, 2.1],
    draw(k) {
      fan(k, -6, -28, 14, 9, -112, 38, 25, 10, [DEEP, GREEN], 3);
      k.foot(-14, -5, 8, 5, BARK, 0);
      k.foot(16, -5, 8, 5, BARK, 3.1);
      k.blob(-1, -25, 27, 20, CREAM, { shade: 4 });
      fan(k, -4, -26, 4, 7, -104, 30, 23, 10, [GREEN, '#9ade6e']);
      k.foot(-6, -4.5, 8, 5, BARK, 3.1);
      k.foot(24, -4.5, 8, 5, BARK, 0);
      k.at(0, k.nod, 0, () => {
        k.blob(5, -43, 6, 7, BARK, { turn: -20 - k.droop * 40 });
        snout(k, 14, -25, 1);
        k.drop(12, -46, 15, 6, 12 + k.sway(2.5, 5), '#9ade6e', { vein: DARK });
      });
    },
  },
  {
    box: [-63, -95, 57, 0.1],
    draw(k) {
      fan(k, -10, -42, 18, 10, -118, 42, 28, 9, [DARK, DEEP], 5);
      k.leg(-20, -24, 9, BARK, { phase: 0 });
      k.leg(16, -24, 9, BARK, { phase: 3.1 });
      k.blob(-4, -36, 30, 21, CREAM, { shade: 5 });
      fan(k, -8, -38, 8, 8, -108, 36, 28, 10, [GREEN, DEEP]);
      // Bramble vine with berries.
      k.tube([[-30, -28], [-14, -44], [4, -42], [14, -56]], 3, DARK);
      for (const [x, y] of [[-25, -33], [-8, -44], [7, -47]]) {
        k.blob(x, y, 4.6, 4.6, '#c2406f');
        k.spot(x - 1.4, y - 1.5, 1.3, 1.3, '#ffb3cd');
      }
      k.leg(-10, -22, 10, BARK, { phase: 3.1 });
      k.leg(24, -22, 10, BARK, { phase: 0 });
      k.at(0, k.nod, 0, () => {
        k.blob(8, -60, 6, 8, BARK, { turn: -24 - k.droop * 40 });
        for (const [x, turn, long] of [[12, -30, 18], [17, -4, 23], [24, 24, 18]]) k.drop(x, -58, long, 7, turn + k.sway(2.5, 4, x), GREEN, { vein: DARK });
        snout(k, 20, -40, 1.02);
      });
    },
  },
  {
    box: [-63, -102, 60, 0.1],
    draw(k) {
      const crown = [[-118, 26, '#c98a35'], [-98, 33, DARK], [-78, 36, DEEP], [-58, 39, DARK], [-38, 40, '#e0a640'], [-18, 40, DEEP], [2, 38, DARK], [22, 34, DEEP]];
      // Thorny branches between the leaves.
      for (const [x, y, turn, long] of [[-30, -60, -62, 30], [-18, -70, -28, 30], [2, -72, 8, 27]]) {
        k.drop(x, y, long, 5, turn, BARK);
      }
      crown.forEach(([angle, long, color], i) => {
        const r = (angle * Math.PI) / 180;
        oakLeaf(k, -8 + Math.sin(r) * 22, -50 - Math.cos(r) * 17, long * 0.86, angle + k.sway(1.8, 2, i) + k.droop * 10 * Math.sign(angle), color);
      });
      k.leg(-26, -30, 14, '#8a5c3a', { phase: 0, foot: BARK });
      k.leg(14, -30, 14, '#8a5c3a', { phase: 3.1, foot: BARK });
      k.smooth([[-36, -32], [-28, -58], [-4, -68], [20, -60], [30, -40], [22, -20], [-8, -14], [-30, -18]], CREAM, { shade: 6 });
      for (const [x, y, long, turn, color] of [[-26, -42, 27, -104, DEEP], [-20, -46, 30, -76, GREEN], [-12, -50, 31, -50, DEEP], [-2, -54, 30, -24, GREEN], [8, -58, 26, 0, DEEP]]) {
        oakLeaf(k, x, y, long, turn + k.sway(1.8, 2, x), color);
      }
      // Acorns.
      for (const [x, y] of [[-21, -35], [-7, -43]]) {
        k.at(x, y, k.sway(2, 8, x), () => {
          k.drop(0, 0, 13, 7, 180, '#e0a640');
          k.blob(0, -1, 6, 3.6, BARK);
        });
      }
      k.leg(-14, -26, 16, BARK, { phase: 3.1, foot: '#8a5c3a' });
      k.leg(24, -26, 16, BARK, { phase: 0, foot: '#8a5c3a' });
      k.at(0, k.nod, 0, () => {
        k.blob(6, -64, 7, 9, BARK, { turn: -30 - k.droop * 40 });
        for (const [x, turn, long, color] of [[10, -44, 20, GREEN], [17, -16, 25, '#e0a640'], [25, 12, 23, GREEN], [31, 36, 17, DEEP]]) oakLeaf(k, x, -63, long, turn + k.sway(2.2, 3, x), color);
        snout(k, 21, -45, 1.06);
      });
    },
  },
];
