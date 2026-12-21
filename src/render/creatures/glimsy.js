// Glimsy, Veilwing, Duskmantle: a moth with lantern-lit dusk wings. A fuzzy
// flutterer, then a trailing veil, then a night sky worn as a cloak.

const LILAC = '#bba7dd';
const PLUM = '#957ebe';
const NIGHT = '#6c5e92';
const FUZZ = '#f6eef8';
const LIGHT = '#f1dd9a';

function lantern(k, x, y, r, phase = 0) {
  k.glow(x, y, r * (2 + k.sway(3, 0.2, phase)), LIGHT);
  k.blob(x, y, r, r, LIGHT, { width: k.line * 0.7 });
  k.spot(x - r * 0.2, y - r * 0.2, r * 0.45, r * 0.45, '#fcf7e4');
}

const moon = (k, x, y, r, turn) => k.at(x, y, turn, () => k.smooth([[0, -r], [r * 0.2, -r * 0.4], [r * 0.2, r * 0.4], [0, r], [-r * 0.75, r * 0.45], [-r * 0.75, -r * 0.45]], LIGHT, { width: k.line * 0.7 }));

/** A feathered antenna curling outwards. */
function feeler(k, size) {
  k.stroke([[5, 0], [9, -size * 0.7], [size * 0.9, -size]], NIGHT, k.line * 1.3);
  for (const s of [0.4, 0.62, 0.84]) {
    const [x, y] = [5 + s * size * 0.55, -size * (0.2 + s * 0.8)];
    k.stroke([[x, y], [x - 5, y - 5]], NIGHT, k.line * 0.9);
    k.stroke([[x, y], [x + 7, y - 1]], NIGHT, k.line * 0.9);
  }
}

function head(k, x, y, s, feelers) {
  k.at(x, y + k.nod, 0, () => {
    k.both(() => k.at(0, -10, k.droop * 32 + k.sway(2, 3), () => feeler(k, feelers)));
    k.blob(0, 0, 18, 16, FUZZ, { shade: 3 });
    for (const [tx, turn] of [[-5, -22], [0, 0], [5, 22]]) k.drop(tx, -12, 10, 5, turn, LILAC, { width: k.line * 0.8 });
    k.eyes(1, -1, 18, 6.2, { iris: PLUM, far: 0.95 });
    k.cheeks(1, 7, 25, 3.6);
    k.mouth(1, 7, 3.6);
  }, s);
}

/** Wings open and close; low spirits fold them. */
const flap = (k, speed, depth) => 1 - depth * (0.5 + k.sway(speed, 0.5)) - k.droop * 0.12;

export const glimsy = [
  {
    box: [-49, -86, 49, 0],
    draw(k) {
      const hover = k.pose === 'faint' ? 0 : -4 + k.sway(3.5, 2.5);
      k.at(0, hover, 0, () => {
        k.both(() => k.at(0, 0, k.droop * 10 - k.raise * 6, () => {
          k.smooth([[5, -30], [24, -33], [33, -21], [25, -8], [10, -13]], PLUM, { shade: 3 });
          k.smooth([[5, -40], [17, -58], [35, -63], [44, -50], [37, -33], [18, -27]], LILAC, { shade: 4 });
          lantern(k, 30, -47, 6);
          k.spot(23, -20, 3.4, 3.4, LIGHT);
        }, flap(k, 9, 0.2), 1));
        k.blob(0, -20, 9, 14, LILAC, { shade: 3 });
        k.stroke([[-7, -17], [0, -14], [7, -17]], PLUM);
        k.stroke([[-6, -11], [0, -8], [6, -11]], PLUM);
        k.fluff(0, -34, 12, 7, 8, FUZZ);
        head(k, 0, -48, 1, 17);
      });
    },
  },
  {
    box: [-53, -103, 53, 1.1],
    draw(k) {
      const hover = k.pose === 'faint' ? 0 : -3 + k.sway(3, 2);
      k.at(0, hover, 0, () => {
        k.both((side) => k.at(0, 0, k.droop * 6 - k.raise * 5, () => {
          // Trailing veils.
          k.taper([[14, -30], [26, -22], [27, -12 + k.sway(2.5, 2, side)], [36, -4]], 13, 3, '#d5c6ec');
          k.smooth([[5, -40], [26, -42], [40, -30], [38, -17], [28, -20], [20, -12], [9, -22]], PLUM, { shade: 4 });
          k.smooth([[5, -52], [18, -74], [38, -83], [50, -74], [46, -62], [49, -50], [36, -46], [30, -37], [14, -38]], LILAC, { shade: 5 });
          moon(k, 36, -63, 9, 24);
          lantern(k, 27, -29, 4.6, side);
          for (const [x, y] of [[21, -56], [27, -48]]) k.spot(x, y, 2.2, 2.2, LIGHT);
        }, flap(k, 6, 0.16), 1));
        k.smooth([[-8, -42], [8, -42], [9, -24], [0, -6], [-9, -24]], NIGHT, { shade: 3 });
        for (const y of [-31, -23]) k.stroke([[-6, y], [0, y + 3], [6, y]], LILAC);
        k.fluff(0, -46, 15, 8, 10, FUZZ);
        head(k, 0, -62, 1, 21);
      });
    },
  },
  {
    box: [-61, -114, 61, 3.5],
    draw(k) {
      k.both((side) => {
        // High wings with a lantern hanging from each tip.
        k.at(0, 0, k.droop * 9 - k.raise * 5, () => {
          k.smooth([[6, -62], [16, -84], [34, -98], [50, -100], [48, -88], [53, -76], [44, -66], [40, -54], [18, -46]], PLUM, { shade: 5 });
          moon(k, 35, -76, 11, 26);
          k.spot(21, -66, 2.6, 2.6, LIGHT);
          k.spot(28, -60, 2, 2, LIGHT);
          k.stroke([[47, -76], [47, -62 + k.droop * 2]], NIGHT);
          lantern(k, 47, -56, 5.4, side);
        }, flap(k, 3.5, 0.1), 1);
      });
      // The cloak: two long wings closed to the ground.
      k.both((side) => {
        k.smooth([[0, -58], [17, -56], [30, -38], [37, -14], [38, -2], [28, -6], [20, -1], [10, -6], [-1, -1]], NIGHT, { shade: 6 });
        k.smooth([[0, -56], [10, -50], [15, -32], [16, -12], [9, -5], [-1, -3]], LILAC, { outline: null });
        for (const [x, y, r] of [[24, -32, 3.6], [29, -18, 4.2], [20, -16, 2.6]]) lantern(k, x, y, r, side + x);
        k.stroke([[10, -50], [15.5, -32], [16, -10]], '#4f3b35', k.line * 0.8);
      });
      for (const y of [-40, -29, -18]) k.star(0, y, 4.6, LIGHT, { width: k.line * 0.7 });
      k.fluff(0, -56, 22, 10, 13, FUZZ);
      head(k, 0, -72, 1.08, 25);
      k.at(0, k.nod, 0, () => k.star(0, -91, 8, LIGHT, { points: 4, inner: 0.42 }));
    },
  },
];

// Nightveil and Eclipsora: wings wide as the night sky, then a dark sun with a bright rim.
const duskmantle = glimsy[2].draw;
function nightWings(k) {
  k.both((side) => k.at(0, 0, k.droop * 8 - k.raise * 4, () => {
    k.smooth([[4, -50], [26, -96], [52, -122], [72, -116], [70, -92], [76, -70], [62, -46], [40, -30], [14, -34]], NIGHT, { shade: 5 });
    for (const [x, y, r] of [[52, -104, 4.5], [62, -80, 3.6], [36, -70, 3], [48, -52, 3.4], [28, -92, 2.6]]) k.star(x, y, r, LIGHT, { width: k.line * 0.5 });
    moon(k, 60, -100, 7, side * 30);
  }, flap(k, 2.5, 0.08), 1));
}
glimsy.push(
  {
    box: [-82, -130, 82, 3.5],
    draw(k) {
      nightWings(k);
      duskmantle(k);
    },
  },
  {
    box: [-67, -151, 67, 3.5],
    draw(k) {
      k.at(0, -84, k.t * 6, () => {
        k.glow(0, 0, 66, LIGHT);
        for (let i = 0; i < 16; i += 1) k.drop(0, 0, 54 + (i % 2) * 8, 7, i * 22.5, i % 2 ? LIGHT : '#f6e6b5', { width: k.line * 0.6 });
        k.blob(0, 0, 44, 44, '#4f4470', { width: k.line });
        k.spot(-14, -14, 10, 6, '#6c5e92', -40);
      });
      duskmantle(k);
    },
  },
);
