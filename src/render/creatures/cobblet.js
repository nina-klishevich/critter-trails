// Cobblet, Cragroll, Monolodon: an armadillo plated with cobblestones. A little paved
// dome, then a rolling crag, then a walking ring of standing stones.

const STONES = ['#c4bfb6', '#b0aaa2', '#d1ccc1', '#a49f97'];
const SKIN = '#d7b89f';
const BELLY = '#eed8c2';
const DEEP = '#87827e';
const MOSS = '#9bb77c';
const RUNE = '#a1e4d5';

/** Rows of rounded stones: [y, width of a stone, xs]. */
function cobbles(k, rows) {
  rows.forEach(([y, r, xs], row) => xs.forEach((x, i) => k.blob(x, y, r, r * 0.8, STONES[(row * 2 + i * 3) % 4], { width: k.line * 0.8, turn: (i % 3) * 8 - 8, shade: r * 0.25 })));
}

const block = (k, points, color) => k.poly(points, color, { shade: 3 });

function head(k, x, y, s) {
  k.at(x, y + k.nod, 0, () => {
    for (const [ex, turn] of [[-7, -24], [5, 8]]) {
      k.drop(ex, -9, 19, 7, turn + Math.sign(turn) * k.droop * 55 + k.sway(2.6, 4, ex), SKIN);
      k.at(ex, -9, turn + Math.sign(turn) * k.droop * 55 + k.sway(2.6, 4, ex), () => k.drop(0, -3, 12, 3.4, 0, '#ebbbb0', { outline: null }));
    }
    k.smooth([[-16, 0], [-13, -12], [0, -15], [12, -11], [22, -2], [27, 5], [20, 11], [4, 13], [-12, 10]], SKIN, { shade: 3 });
    k.eyes(1, -3, 16, 6.2, { iris: '#788c67' });
    k.cheeks(3, 5, 22, 3.6);
    k.blob(26, 4, 3.4, 3, DEEP);
    k.mouth(14, 6, 4);
  }, s);
}

/** A standing slab with a glowing mark. */
function slab(k, x, y, w, h, turn, mark) {
  k.at(x, y, turn, () => {
    block(k, [[-w / 2, 2], [-w * 0.46, -h * 0.86], [-w * 0.2, -h], [w * 0.36, -h * 0.94], [w / 2, -h * 0.7], [w * 0.48, 2]], mark % 2 ? STONES[1] : STONES[0]);
    const m = w * 0.2;
    const y0 = -h * 0.6;
    const marks = [[[0, y0 - m * 1.6], [0, y0 + m * 1.6]], [[-m, y0 + m], [0, y0 - m], [0, y0 - m], [m, y0 + m]], [[-m, y0 - m], [m, y0], [m, y0], [-m, y0 + m]], [[m, y0 - m], [-m, y0 - m], [-m, y0 + m], [m, y0 + m]]];
    k.stroke(marks[mark % 4], '#659b92', k.line * 1.7);
    k.stroke(marks[mark % 4], RUNE, k.line * 0.9);
  });
}

export const cobblet = [
  {
    box: [-47, -53, 51, 2],
    draw(k) {
      k.taper([[-22, -14], [-34, -10], [-44, -12 + k.sway(2.6, 3) + k.droop * 4]], 11, 4, SKIN);
      k.foot(-12, -5, 7.5, 5, DEEP, 0);
      k.foot(13, -5, 7.5, 5, DEEP, 3.1);
      k.smooth([[-30, -10], [-31, -28], [-18, -46], [2, -51], [18, -42], [24, -24], [20, -9], [-6, -6]], DEEP, { shade: 0 });
      cobbles(k, [[-45, 8, [-7, 6]], [-36, 8.4, [-19, -4, 11]], [-25, 8.6, [-24, -9, 6, 18]], [-14, 8, [-24, -10, 4]]]);
      k.foot(-18, -4.5, 8, 5, SKIN, 3.1);
      k.foot(9, -4.5, 8, 5, SKIN, 0);
      head(k, 20, -21, 0.98);
    },
  },
  {
    box: [-47, -85, 48, 0.5],
    draw(k) {
      k.taper([[-18, -14], [-30, -7], [-43, -8 + k.sway(2.4, 2)]], 14, 5, SKIN);
      // A wheel of crags, the creature peeping out of it.
      k.at(-3, -42, k.sway(1.5, 2) + k.swing(0) * 7, () => {
        for (let i = 0; i < 9; i += 1) {
          k.at(0, 0, i * 40 - 170, () => block(k, [[-15, -22], [-12, -35], [-3, -41], [8, -37], [15, -25], [8, -18], [-8, -18]], STONES[i % 4]));
        }
        k.blob(0, 0, 25, 25, DEEP);
        cobbles(k, [[-14, 7.5, [-11, 2]], [-2, 7.5, [-16, -3]], [10, 7.5, [-13, 0]]]);
      });
      for (const [x, y, r] of [[-22, -70, 6], [-14, -76, 7], [-5, -77, 5]]) k.fluff(x, y, r, r * 0.7, 7, MOSS, { width: k.line * 0.8 });
      k.leg(-12, -14, 10, SKIN, { phase: 0, foot: DEEP });
      k.leg(15, -14, 10, SKIN, { phase: 3.1, foot: DEEP });
      k.smooth([[4, -18], [2, -34], [14, -44], [26, -34], [24, -16], [12, -11]], BELLY, { shade: 3 });
      const up = k.raise * 12;
      k.tube([[12, -30], [21, -25 - up * 0.5], [29, -25 - up]], 7, SKIN);
      for (const dy of [-3, 1, 5]) k.drop(30, -25 - up + dy, 8, 3, 90 + dy * 5, DEEP, { width: k.line * 0.7 });
      head(k, 17, -48, 1);
    },
  },
  {
    box: [-69, -98, 62, 0],
    draw(k) {
      // Club tail.
      k.at(-32, -24, k.sway(1.6, 4) - k.droop * 12, () => {
        k.taper([[4, 4], [-8, 2], [-16, -8]], 13, 9, SKIN);
        for (const [x, y, turn] of [[-20, -16, -80], [-17, -20, -30], [-13, -17, 30]]) k.drop(x, y + 4, 12, 5, turn, STONES[2]);
        k.blob(-16, -14, 9, 8.5, STONES[3], { shade: 3 });
      });
      slab(k, -26, -50, 15, 30, -26, 1);
      slab(k, 12, -62, 16, 30, 12, 3);
      k.leg(-22, -26, 16, '#bc9d86', { phase: 0, foot: DEEP });
      k.leg(18, -26, 16, '#bc9d86', { phase: 3.1, foot: DEEP });
      k.smooth([[-38, -22], [-36, -46], [-20, -62], [4, -67], [24, -58], [34, -38], [30, -22], [0, -15]], DEEP);
      slab(k, -8, -59, 19, 37, -6, 0);
      cobbles(k, [[-57, 9, [-15, 12]], [-47, 10, [-25, -8, 8, 23]], [-34, 10.5, [-30, -13, 4, 21]], [-23, 9, [-26, -10, 6, 22]]]);
      for (const [x, y, r] of [[-21, -59, 6], [2, -63, 7], [22, -55, 5]]) k.fluff(x, y, r * 1.2, r * 0.7, 7, MOSS, { width: k.line * 0.8 });
      k.leg(-13, -20, 18, SKIN, { phase: 3.1, foot: DEEP });
      k.leg(26, -20, 18, SKIN, { phase: 0, foot: DEEP });
      head(k, 31, -42, 0.98);
      // A stone brow plate.
      k.at(0, k.nod, 0, () => block(k, [[19, -53], [23, -62], [33, -65], [42, -60], [45, -52], [33, -55]], STONES[2]));
    },
  },
];

// Citadillo and Everpeak: a little castle on its back, then a snow-capped mountain.
const monolodon = cobblet[2].draw;
function tower(k, x, base, high, w) {
  const top = base - high;
  k.poly([[x - w, base], [x - w, top], [x - w, top - 7], [x - w * 0.45, top - 7], [x - w * 0.45, top], [x + w * 0.1, top], [x + w * 0.1, top - 7], [x + w * 0.6, top - 7], [x + w * 0.6, top], [x + w, top], [x + w, base]], STONES[0], { shade: 4 });
  k.blob(x, top + high * 0.35, w * 0.28, w * 0.42, '#6d6472');
  for (const y of [top + high * 0.6, top + high * 0.8]) k.stroke([[x - w, y], [x + w, y]], DEEP, k.line * 0.6);
}
cobblet.push(
  {
    box: [-69, -129, 62, 0.4],
    draw(k) {
      tower(k, -30, -40, 52, 12);
      tower(k, 2, -56, 46, 11);
      k.stroke([[2, -109], [2, -126]], DEEP, k.line * 1.2);
      k.poly([[2, -126], [20 + k.sway(4, 3), -121], [2, -114]], '#e39b8c', { width: k.line * 0.8 });
      monolodon(k);
    },
  },
  {
    box: [-69, -125, 62, 0.4],
    draw(k) {
      k.poly([[-64, -30], [-36, -86], [-18, -76], [-4, -122], [24, -64], [40, -40]], STONES[1], { shade: 6 });
      k.poly([[-14, -96], [-4, -122], [8, -94], [2, -98], [-4, -90], [-8, -98]], '#ffffff');
      k.poly([[-44, -70], [-36, -86], [-28, -72], [-36, -76]], '#ffffff');
      for (const [x, y] of [[-22, -66], [8, -76]]) k.spot(x, y, 4 + k.sway(3, 1, x), 4 + k.sway(3, 1, x), RUNE);
      monolodon(k);
      for (const [x, y, r] of [[-50, -42, 6], [26, -50, 5]]) k.fluff(x, y, r * 1.2, r * 0.7, 7, MOSS, { width: k.line * 0.8 });
    },
  },
);
