// Toucanty, Huebeak, Rainbill, Prismplume, Aurorarch: a toucan with a rainbow beak.
// A small toucan with an orange beak, then a beak in two colours, then a full rainbow beak,
// then rainbow wing and tail feathers, and at last a great bird under an arch of aurora light.

const BODY = '#5d6478';
const DEEP = '#4a5064';
const CHEST = '#fbf3ea';
const FEET = '#7fb2d6';
const RAINBOW = ['#e98f86', '#f2a672', '#f2d27a', '#9fd8b0', '#a9c8f0', '#c9a6e0'];

/** The big beak pointing right from (x, y), striped in the given colours from base to tip. */
function beak(k, x, y, len, colours) {
  const open = k.open * 4;
  k.at(x, y, -4 - open, () => {
    k.smooth([[0, -5.5], [len * 0.5, -6.5], [len, -1.5], [len * 0.92, 0.6], [len * 0.4, 0.4], [0, 1.4]], colours[0], { width: k.line * 0.8 });
    const n = colours.length;
    for (let i = 1; i < n; i += 1) {
      const from = (len * i) / n;
      const to = (len * (i + 1)) / n;
      k.poly([[from, -6.3 + (from / len) * 4.5], [Math.min(to, len * 0.96), -6.3 + (to / len) * 4.5], [Math.min(to, len * 0.94), 0.5], [from, 0.4]], colours[i], { outline: null });
    }
    k.stroke([[0, 1.4], [len * 0.4, 0.4], [len * 0.92, 0.6], [len, -1.5], [len * 0.5, -6.5], [0, -5.5]], '#4b3a36', k.line * 0.8);
    k.stroke([[2, -1.8], [len * 0.85, -1.2]], '#4b3a36', k.line * 0.45);
  });
  if (open) k.at(x, y + 1, 8 + open * 2, () => k.smooth([[0, -1], [len * 0.7, -1], [len * 0.85, 0.6], [0, 2.4]], colours[colours.length - 1], { width: k.line * 0.7 }));
}

function bird(k, { s, beakColours, wingColours, tailColours }) {
  const hop = Math.abs(k.swing()) * 2;
  k.at(0, 0, 0, () => {
    for (const side of [-1, 1]) k.foot(side * 4 - 2, -2.2, 3.6, 2.2, FEET, side > 0 ? 3.1 : 0);
    k.at(0, -hop, 0, () => {
      const tail = tailColours || [DEEP];
      tail.forEach((c, i) => k.drop(-9, -17, 15 - i * 0.6, 4, 228 - (i - (tail.length - 1) / 2) * 7 + k.sway(2, 3), c, { width: k.line * 0.7 }));
      k.blob(-1, -20, 12, 15, BODY, { shade: 3, turn: -10 });
      k.blob(3, -24, 7, 9, CHEST, { outline: null, turn: -10 });
      const flap = k.raise * 40 + k.sway(3, 5);
      k.at(-4, -24, -flap, () => {
        k.drop(0, 0, 18, 7, 215, DEEP, { width: k.line * 0.8 });
        if (wingColours) wingColours.forEach((c, i) => k.drop(-4 - i * 1.6, 7 + i * 1.8, 7, 2.6, 215, c, { outline: null }));
      });
      k.at(2, -36 + k.nod, 0, () => {
        k.blob(0, 0, 9.5, 9, BODY, { shade: 2 });
        k.spot(3, 2, 6, 5.4, CHEST);
        k.blob(3, -1.4, 4.2, 4.2, '#9fd8b0', { outline: null });
        k.eyes(3, -1.4, 0.01, 3.2, { iris: '#4b3a36', far: 1 });
        beak(k, 7, 0, 22, beakColours);
      });
    });
  }, s);
}

const arch = (k, r, y) => {
  RAINBOW.forEach((c, i) => {
    const was = k.ctx.globalAlpha;
    k.ctx.globalAlpha = was * 0.55;
    const rr = r - i * 3;
    const pts = [];
    for (let j = 0; j <= 20; j += 1) {
      const a = Math.PI + (j / 20) * Math.PI;
      pts.push([Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]);
    }
    k.stroke(pts, c, 3.2);
    k.ctx.globalAlpha = was;
  });
};

export const toucanty = [
  {
    box: [-23, -50, 34, 1.9],
    draw(k) {
      bird(k, { s: 1, beakColours: ['#f2a672', '#f2a672', '#e98f86'] });
    },
  },
  {
    box: [-25, -55, 37, 2],
    draw(k) {
      bird(k, { s: 1.1, beakColours: ['#f2d27a', '#f2a672', '#e98f86'] });
    },
  },
  {
    box: [-27, -59, 41, 2.1],
    draw(k) {
      bird(k, { s: 1.2, beakColours: RAINBOW });
    },
  },
  {
    box: [-32, -65, 45, 2.3],
    draw(k) {
      bird(k, { s: 1.32, beakColours: RAINBOW, wingColours: RAINBOW.slice(0, 4), tailColours: [DEEP, '#e98f86', '#f2d27a', '#a9c8f0'] });
    },
  },
  {
    box: [-53, -92, 53, 5],
    draw(k) {
      k.glow(0, -46, 44, '#e6e2f6');
      arch(k, 50, -26);
      bird(k, { s: 1.48, beakColours: RAINBOW, wingColours: RAINBOW, tailColours: RAINBOW });
    },
  },
];
