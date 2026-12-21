// Cindle, Scorrel, Blazetail: a squirrel with a glowing ember tail. A kit hugging a
// live coal, then a lanky leaper, then a prowler under a tail like a bonfire.

const RUST = '#d48d6a';
const CREAM = '#f8e7ce';
const SOOT = '#76575d';
const FLAME = ['#e07a61', '#eaa06e', '#eac46e', '#f5e9b6'];

/** A row of flame tongues: [x, y, length, width, angle]. */
function flames(k, tongues, color) {
  tongues.forEach(([x, y, length, width, turn], i) => {
    // Rooted a little way in, so the base stays behind the tail.
    const r = (turn * Math.PI) / 180;
    k.flame(x - Math.sin(r) * 3, y + Math.cos(r) * 3, (length + 4) * (1 + k.sway(9, 0.08, i * 1.7)) * (1 - k.droop * 0.25), width, turn + k.sway(6, 4, i), color, k.sway(7, width * 0.3, i * 2) + width * 0.3);
  });
}

function head(k, x, y, s, earTuft) {
  k.at(x, y + k.nod, 0, () => {
    for (const [ex, turn] of [[-11, -20], [10, 14]]) {
      const angle = turn + Math.sign(turn) * k.droop * 34;
      k.drop(ex, -10, 22, 9, angle, RUST);
      k.at(ex, -10, angle, () => k.drop(0, -12, 13, 4.5, 0, earTuft));
    }
    k.smooth([[-20, 0], [-17, -13], [-3, -19], [12, -16], [19, -5], [18, 7], [4, 14], [-14, 11]], RUST, { shade: 4 });
    k.smooth([[-2, 4], [8, -1], [18, 2], [19, 9], [9, 14], [-1, 12]], CREAM, { outline: null });
    k.cheeks(3, 5, 27, 4);
    k.eyes(5, -4, 17, 6.6, { iris: '#b97153' });
    k.blob(13, 2.5, 3, 2.3, SOOT);
    k.mouth(11, 7.5, 4);
  }, s);
}

export const cindle = [
  {
    box: [-59, -87, 37, 2],
    draw(k) {
      k.at(0, 0, k.sway(2, 2) - k.droop * 8, () => {
        k.glow(-24, -50, 25 + k.sway(5, 1.5), '#ecb978');
        flames(k, [[-34, -22, 14, 6, -80], [-39, -40, 14, 7, -62], [-36, -56, 17, 7, -34], [-25, -65, 17, 7, -4]], FLAME[1]);
        k.smooth([[-4, -8], [-24, -6], [-40, -22], [-42, -46], [-32, -64], [-16, -68], [-8, -58], [-16, -50], [-22, -38], [-16, -26], [-4, -20]], FLAME[0], { shade: 4 });
        k.smooth([[-12, -13], [-27, -15], [-35, -32], [-33, -48], [-24, -60], [-17, -60], [-25, -48], [-28, -35], [-22, -22]], FLAME[2], { outline: null });
      });
      k.foot(-3, -4.5, 10, 5, SOOT, 0);
      k.smooth([[-12, -12], [-8, -32], [6, -38], [18, -30], [20, -12], [6, -4]], RUST, { shade: 3 });
      k.blob(8, -19, 9, 12, CREAM, { outline: null });
      k.foot(14, -4.5, 10, 5, SOOT, 3.1);
      // Paws round a live coal.
      const up = k.raise * 8;
      k.glow(12.5, -25 - up, 11, '#ecb978');
      k.blob(12.5, -25 - up, 7.5, 7, FLAME[2]);
      k.spot(11, -27 - up, 3.6, 3, FLAME[3]);
      k.tube([[-3, -29], [-1, -20 - up * 0.5], [6, -19.5 - up]], 5, RUST);
      k.tube([[18, -30], [24, -22 - up * 0.5], [19, -19.5 - up]], 5, RUST);
      head(k, 6, -51, 1, SOOT);
    },
  },
  {
    box: [-67, -112, 44, 0],
    draw(k) {
      k.at(-6, -16, k.sway(2, 3) - k.droop * 5, () => {
        k.glow(-24, -50, 28 + k.sway(5, 2), '#ecb978');
        flames(k, [[-30, -18, 16, 7, -84], [-38, -34, 18, 8, -66], [-38, -54, 19, 8, -44], [-27, -68, 21, 8, -14], [-12, -70, 17, 7, 20]], FLAME[0]);
        k.smooth([[4, 4], [-16, 4], [-34, -12], [-40, -36], [-34, -58], [-18, -72], [-4, -68], [-1, -56], [-9, -50], [-16, -54], [-23, -44], [-20, -24], [-10, -12], [4, -10]], FLAME[1], { shade: 5 });
        k.smooth([[-8, -3], [-22, -7], [-33, -25], [-32, -46], [-22, -62], [-11, -64], [-17, -59], [-26, -45], [-25, -24], [-14, -10]], FLAME[2], { outline: null });
      });
      // Long leaping legs in sooty stockings.
      k.leg(-8, -22, 7, SOOT, { phase: 0, size: 6.5 });
      k.smooth([[-18, -20], [-12, -38], [2, -56], [16, -52], [18, -36], [10, -20], [-6, -14]], RUST, { shade: 4 });
      k.smooth([[4, -50], [14, -48], [15, -36], [7, -22], [0, -22], [2, -36]], CREAM, { outline: null });
      k.blob(-8, -20, 11, 10, RUST, { turn: 20 });
      k.leg(6, -18, 7, SOOT, { phase: 3.1, size: 6.5 });
      const up = k.raise * 10;
      k.tube([[-1, -46], [-5, -37], [4, -31 - up]], 5, RUST);
      k.blob(5, -31 - up, 4.5, 4.2, SOOT);
      k.tube([[15, -46], [25, -40 - up * 0.4], [30, -42 - up]], 5, RUST);
      k.blob(31, -43 - up, 4.5, 4.2, SOOT);
      head(k, 14, -67, 0.98, FLAME[2]);
      k.at(0, k.nod, 0, () => flames(k, [[8, -83, 13, 5, -24], [14, -84, 17, 6, 2], [20, -82, 12, 5, 26]], FLAME[1]));
    },
  },
  {
    box: [-70, -120, 57, 0.1],
    draw(k) {
      k.at(-22, -32, k.sway(1.7, 2.5), () => {
        k.glow(4, -40, 38 + k.sway(5, 2), '#ecb978');
        flames(k, [[-16, -10, 20, 10, -82], [-22, -24, 23, 11, -62], [-20, -42, 26, 11, -38], [-8, -52, 27, 11, -14], [10, -56, 26, 11, 8], [26, -52, 22, 10, 34], [34, -42, 18, 8, 62]], FLAME[0]);
        k.smooth([[10, 6], [-10, 6], [-24, -12], [-26, -34], [-14, -54], [8, -62], [28, -56], [36, -44], [28, -38], [18, -42], [6, -34], [4, -20], [12, -8]], FLAME[1], { shade: 6 });
        for (const [x, y, long, w, turn] of [[-8, -8, 22, 9, -50], [-7, -22, 25, 10, -28], [2, -33, 23, 9, 0], [14, -41, 17, 7, 26]]) k.drop(x, y, long, w, turn + k.sway(6, 3, x), FLAME[2], { bend: 2 });
        k.smooth([[4, 0], [-8, -2], [-16, -16], [-13, -32], [-2, -42], [8, -44], [-1, -32], [-2, -16]], FLAME[3], { outline: null });
      });
      k.leg(-20, -26, 9, SOOT, { phase: 0 });
      k.leg(16, -26, 8, SOOT, { phase: 3.1 });
      k.smooth([[-34, -26], [-28, -42], [-8, -44], [14, -52], [28, -44], [26, -28], [10, -20], [-12, -20], [-28, -14]], RUST, { shade: 5 });
      k.blob(-22, -26, 13, 13, RUST, { shade: 3 });
      k.leg(-16, -18, 9, SOOT, { phase: 3.1 });
      k.leg(25, -26, 8, SOOT, { phase: 0 });
      // A cream ruff with ember tips.
      for (const [x, y, turn] of [[12, -42, 214], [19, -40, 192], [27, -41, 168], [33, -45, 146]]) k.drop(x, y, 17, 7, turn + k.sway(2, 3, x), CREAM);
      head(k, 25, -58, 1.04, FLAME[2]);
      k.at(0, k.nod, 0, () => {
        flames(k, [[14, -73, 16, 6, -40], [20, -76, 20, 7, -14], [27, -76, 18, 6, 12]], FLAME[1]);
      });
    },
  },
];

// Pyrebrush and Solarquill: a second burning tail, then a tail like a rising sun.
const blazetail = cindle[2].draw;
function secondTail(k) {
  k.at(-8, -66, -24 + k.sway(1.7, 3, 2), () => {
    k.smooth([[6, 4], [-8, 4], [-18, -12], [-18, -32], [-6, -48], [12, -52], [24, -42], [16, -36], [6, -38], [0, -24], [8, -8]], FLAME[0], { shade: 5 });
    for (const [x, y, long, turn] of [[-6, -10, 18, -46], [-6, -24, 20, -22], [4, -36, 18, 6]]) k.drop(x, y, long, 8, turn + k.sway(6, 3, x), FLAME[2], { bend: 2 });
  });
}
function sparks(k, count) {
  for (let i = 0; i < count; i += 1) {
    const rise = (k.t * 0.5 + i / count) % 1;
    const r = 3 * (1 - rise);
    if (r > 0.4) k.blob(-30 + ((i * 23) % 70) + Math.sin(k.t * 2 + i) * 4, -40 - rise * 70, r, r, FLAME[2], { width: k.line * 0.5 });
  }
}
cindle.push(
  {
    box: [-69, -122, 57, 0.4],
    draw(k) {
      secondTail(k);
      blazetail(k);
      sparks(k, 5);
    },
  },
  {
    box: [-89, -149, 57, 0.4],
    draw(k) {
      k.at(-26, -86, k.t * 12, () => {
        k.glow(0, 0, 58, '#f5d38a');
        for (let i = 0; i < 12; i += 1) k.drop(0, 0, 50 + (i % 2) * 10, 10, i * 30, i % 2 ? FLAME[1] : FLAME[2]);
        k.blob(0, 0, 26, 26, FLAME[3], { width: k.line * 0.8 });
      });
      secondTail(k);
      blazetail(k);
      sparks(k, 7);
    },
  },
);
