// Flitnap, Gloomwing, Murmurbat, Midnightfang, Noctarion: a round, shy bat. A fluffy ball
// with small wings, then wide gloomy wings, then rings of sound from its big ears, then
// little fangs and a moon on its chest, and at last starry wings under a crescent moon.

const FUR = '#a99cc9';
const DEEP = '#8a7cb8';
const WING = '#7f6fae';
const VEIN = '#b8abd8';
const EAR = '#f3c1cf';
const BELLY = '#ddd5ef';
const NIGHT = '#7c6fae';
const NIGHT_DEEP = '#5f5492';
const STAR = '#f6e3a0';
const MOON = '#f3ecc8';

function crescent(k, x, y, r, fill, look = {}) {
  const pts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = ((50 + (i * 260) / 16) * Math.PI) / 180;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  for (let i = 16; i >= 0; i -= 1) {
    const a = ((70 + (i * 220) / 16) * Math.PI) / 180;
    pts.push([x + r * 0.42 + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78]);
  }
  k.poly(pts, fill, look);
}

/** One scalloped wing from the shoulder; `side` -1 is left. */
function wing(k, side, span, flap, fill, stars) {
  k.at(side * 12, -26, -side * flap, () => {
    const p = (x, y) => [side * span * x, span * y];
    const tips = [p(1, -0.35), p(0.7, 0.05), p(0.4, 0.14)];
    k.poly([[0, -3], p(0.45, -0.5), tips[0], p(0.9, 0.16), tips[1], p(0.55, 0.3), tips[2], p(0.18, 0.34), [0, 6]], fill, { width: k.line * 0.9 });
    for (const tip of tips) k.stroke([[0, 0], tip], VEIN, k.line * 0.6);
    for (let i = 0; i < stars; i += 1) k.star(...p(0.35 + i * 0.2, -0.12 + (i % 2) * 0.16), 2.6, STAR, { width: k.line * 0.5 });
  });
}

function rings(k) {
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 2; i += 1) {
      const r = 5 + i * 5 + ((k.t * 6) % 5);
      const pts = [];
      for (let a = -50; a <= 50; a += 10) {
        const rad = ((side > 0 ? a - 40 : 220 - a) * Math.PI) / 180;
        pts.push([side * 17 + Math.cos(rad) * r, -54 + Math.sin(rad) * r]);
      }
      k.stroke(pts, VEIN, k.line * 0.8);
    }
  }
}

/** A round bat standing on tiny feet, wings out. */
function bat(k, { s, fur = FUR, wingFill = WING, span, fangs = false, stars = 0, top = () => {}, chest = () => {} }) {
  k.at(0, 0, 0, () => {
    const flap = k.sway(3, 14) + k.raise * 25 - k.droop * 30;
    wing(k, -1, span, flap, wingFill, stars);
    wing(k, 1, span, flap, wingFill, stars);
    k.foot(-6, -2, 4, 2.5, DEEP, 0);
    k.foot(6, -2, 4, 2.5, DEEP, 3.1);
    for (const side of [-1, 1]) {
      k.at(side * 10, -36, side * (14 + k.droop * 20), () => {
        k.poly([[-6, 3], [0, -20], [6, 3]], fur, { width: k.line * 0.9 });
        k.poly([[-3, 1], [0, -13], [3, 1]], EAR, { outline: null });
      });
    }
    top();
    k.blob(0, -22, 20, 19, fur, { shade: 3 });
    k.fluff(0, -38, 7, 3, 4, fur, { outline: null });
    k.blob(0, -14, 12, 8, BELLY, { outline: null });
    chest();
    k.cheeks(0, -24, 24, 3.4);
    k.eyes(0, -28, 15, 6, { iris: '#5a4d80' });
    k.mouth(0, -20, 4);
    if (fangs) for (const side of [-1, 1]) k.poly([[side * 3.2, -19.5], [side * 2, -15.5], [side * 0.8, -19.5]], '#ffffff', { width: k.line * 0.5 });
  }, s);
}

export const flitnap = [
  {
    box: [-38, -58, 38, 2.4],
    draw(k) {
      bat(k, { s: 1, span: 22 });
    },
  },
  {
    box: [-52, -63, 52, 2.5],
    draw(k) {
      bat(k, { s: 1.08, span: 32 });
    },
  },
  {
    box: [-61, -86, 61, 2.6],
    draw(k) {
      bat(k, { s: 1.16, span: 36, top: () => rings(k) });
    },
  },
  {
    box: [-71, -94, 71, 5.6],
    draw(k) {
      bat(k, { s: 1.26, fur: NIGHT, wingFill: NIGHT_DEEP, span: 40, fangs: true, top: () => rings(k), chest: () => crescent(k, -1, -14, 5, MOON, { width: k.line * 0.6 }) });
    },
  },
  {
    box: [-84, -100, 84, 11.7],
    draw(k) {
      k.glow(0, -40, 40, '#c9c0ea');
      crescent(k, 0, -76, 9, MOON, { width: k.line * 0.7 });
      bat(k, { s: 1.34, fur: NIGHT, wingFill: NIGHT_DEEP, span: 46, fangs: true, stars: 3, top: () => rings(k), chest: () => crescent(k, -1, -14, 5, MOON, { width: k.line * 0.6 }) });
    },
  },
];
