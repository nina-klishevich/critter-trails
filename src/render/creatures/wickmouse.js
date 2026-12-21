// Wickmouse, Tallowtail, Candelabrat, Chandelmaus, Beaconmane: a mouse with a candle flame
// on its tail. One small wick, then a dripping candle, then a candelabra of three, then a
// crown of candles, and at last a mane of flame with a beacon held high.

const FUR = '#d6c4b8';
const DEEP = '#b9a397';
const PINK = '#f3b8bf';
const WAX = '#fbf1dc';
const DRIP = '#f1dfbd';
const BRASS = '#e3bb6a';
const GLOW = '#f6d38b';
const FLAME = ['#e07a61', '#eaa06e', '#eac46e', '#f5e9b6'];

/** A candle standing at (x, y): wax, a drip, the wick and a flickering flame. */
function candle(k, x, y, tall, wide, i = 0) {
  k.glow(x, y - tall - 9, 10 + wide, GLOW);
  k.smooth([[x - wide, y], [x - wide, y - tall], [x + wide, y - tall], [x + wide, y]], WAX, { shade: 2 });
  k.drop(x + wide * 0.4, y - tall, tall * 0.45, wide * 0.5, 180, DRIP, { width: k.line * 0.6 });
  k.stroke([[x, y - tall], [x, y - tall - 3]], '#5f4a44', k.line * 0.8);
  const lean = k.sway(6, 6, i);
  k.drop(x, y - tall - 1, 9 + wide * 1.6 + k.sway(10, 1.5, i), 3 + wide * 0.9, lean, FLAME[2], { outline: '#d98c5a', width: k.line * 0.6 });
  k.drop(x, y - tall - 1, 4 + wide + k.sway(10, 1, i), 1.5 + wide * 0.45, lean, FLAME[3], { outline: null });
}

function head(k, x, y, s, crown = () => {}) {
  k.at(x, y + k.nod, 0, () => {
    for (const [ex, ey, r] of [[-11, -12, 10], [10, -14, 9]]) {
      k.at(ex, ey, (ex > 0 ? 1 : -1) * k.droop * 30, () => {
        k.blob(0, 0, r, r, FUR, { shade: 2 });
        k.spot(0.5, 0.5, r * 0.62, r * 0.62, PINK);
      });
    }
    crown();
    k.smooth([[-14, 2], [-12, -10], [0, -14], [12, -9], [17, 0], [24, 6], [16, 11], [2, 13], [-10, 10]], FUR, { shade: 3 });
    k.spot(9, 7, 9, 5, '#f4ebe4');
    k.cheeks(2, 4, 22, 3.4);
    k.eyes(2, -2, 15, 5.8, { iris: '#7a6170' });
    k.blob(24, 5.5, 2.6, 2.2, PINK);
    for (const dy of [-1.5, 1.5]) k.stroke([[19, 7 + dy], [29, 6 + dy * 2.4]], DEEP, k.line * 0.55);
    k.mouth(14, 9, 3);
  }, s);
}

/** Standing up on big feet, with the long tail curling up behind; `end` draws what it holds. */
function mouse(k, { s, end, crown, mane = null }) {
  k.at(0, 0, 0, () => {
    const swing = k.sway(1.8, 4) - k.droop * 8;
    const tip = [-30 + swing * 0.4, -52 + Math.abs(swing) * 0.2];
    k.stroke([[-6, -10], [-24, -10], [-34, -26], [tip[0], tip[1] + 6]], DEEP, 6.5);
    k.stroke([[-6, -10], [-24, -10], [-34, -26], [tip[0], tip[1] + 6]], PINK, 4);
    end(...tip);
    if (mane) mane();
    k.foot(-3, -3.5, 9, 4.5, PINK, 0);
    k.smooth([[-11, -6], [-13, -22], [-5, -34], [7, -34], [13, -22], [11, -6], [0, -2]], FUR, { shade: 3 });
    k.blob(1, -17, 7, 10, '#f4ebe4', { outline: null });
    k.foot(9, -3.5, 9, 4.5, PINK, 3.1);
    const up = k.raise * 8;
    k.tube([[-4, -28], [3, -22 - up], [7, -24 - up]], 4.5, FUR);
    k.tube([[8, -28], [14, -22 - up], [11, -25 - up]], 4.5, FUR);
    head(k, 2, -47, 1, crown);
  }, s);
}

export const wickmouse = [
  {
    box: [-49, -76, 33, 2.8],
    draw(k) {
      mouse(k, { s: 0.98, end: (x, y) => candle(k, x, y + 4, 6, 3.4) });
    },
  },
  {
    box: [-55, -92, 36, 3],
    draw(k) {
      mouse(k, { s: 1.08, end: (x, y) => candle(k, x, y + 6, 14, 4.6) });
    },
  },
  {
    box: [-72, -109, 38, 3.2],
    draw(k) {
      mouse(k, {
        s: 1.16,
        end: (x, y) => {
          // A little brass candelabra: three candles on a curled bar.
          k.tube([[x - 12, y - 2], [x - 12, y + 4], [x, y + 8], [x + 12, y + 4], [x + 12, y - 2]], 2.6, BRASS);
          k.tube([[x, y + 8], [x, y - 4]], 2.6, BRASS);
          candle(k, x - 12, y - 2, 10, 3.6, 0);
          candle(k, x + 12, y - 2, 10, 3.6, 2);
          candle(k, x, y - 4, 14, 4, 4);
        },
      });
    },
  },
  {
    box: [-83, -127, 43, 3.6],
    draw(k) {
      mouse(k, {
        s: 1.32,
        crown: () => {
          k.blob(0, -14, 14, 4, BRASS, { width: k.line * 0.8 });
          for (const [x, h] of [[-9, 7], [0, 10], [9, 7]]) candle(k, x, -15, h, 2.6, x);
        },
        end: (x, y) => {
          k.tube([[x - 13, y - 2], [x - 13, y + 4], [x, y + 9], [x + 13, y + 4], [x + 13, y - 2]], 2.8, BRASS);
          k.tube([[x, y + 9], [x, y - 4]], 2.8, BRASS);
          candle(k, x - 13, y - 2, 12, 3.8, 0);
          candle(k, x + 13, y - 2, 12, 3.8, 2);
          candle(k, x, y - 4, 16, 4.2, 4);
        },
      });
    },
  },
  {
    box: [-89, -140, 55, 4.1],
    draw(k) {
      mouse(k, {
        s: 1.42,
        mane: () => {
          // A mane of flame behind the head.
          k.at(2, -47 + k.nod, 0, () => {
            k.glow(0, -4, 30, GLOW);
            for (let i = 0; i < 9; i += 1) k.drop(Math.cos((i / 8) * Math.PI) * 14, -6 - Math.sin((i / 8) * Math.PI) * 12, 16 + (i % 2) * 5 + k.sway(9, 2, i), 7, 90 - (i / 8) * 180, i % 2 ? FLAME[1] : FLAME[2], { outline: '#d98c5a', width: k.line * 0.7 });
          });
        },
        crown: () => {
          k.blob(0, -14, 14, 4, BRASS, { width: k.line * 0.8 });
          for (const [x, h] of [[-9, 7], [0, 10], [9, 7]]) candle(k, x, -15, h, 2.6, x);
        },
        end: (x, y) => {
          // A beacon: a big brass lamp with a great flame and rays.
          k.at(x, y - 18, k.t * 20, () => {
            for (let i = 0; i < 8; i += 1) k.drop(0, 0, 26, 5, i * 45, FLAME[3], { outline: '#e0a865', width: k.line * 0.6 });
          });
          k.smooth([[x - 9, y + 6], [x - 11, y - 4], [x + 11, y - 4], [x + 9, y + 6]], BRASS, { shade: 2 });
          candle(k, x, y - 4, 6, 6, 1);
        },
      });
    },
  },
];
