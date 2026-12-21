// Rare colours: the same drawing with its main colour turned. Each line has its own turn:
// `hue` in degrees round the colour wheel, `sat` multiplies the colourfulness, `light` is added (−1..1).
// Only colours near the line's own colour change; outlines, bellies, faces and eyes stay as they are.

import { getSpecies } from '../data/species.js';
import { INK } from './ink.js';

const NEAR = 40; // degrees either side of the line's own colour

const TURNS = {
  fernip: { hue: -70, sat: 1.8 }, // autumn
  cindle: { hue: 0, sat: 0.12, light: 0.08 }, // silver
  puddlekin: { hue: 150, sat: 1 }, // rosy
  fizzbug: { hue: 170, sat: 0.9 }, // ice blue
  glimsy: { hue: 120, sat: 1 }, // lime moth
  musowl: { hue: -60, sat: 1.1, light: -0.04 }, // golden owl
  scruffet: { hue: 0, sat: 2.6, light: -0.04 }, // ginger
  cobblet: { hue: 200, sat: 2.5 }, // sapphire
  breezle: { hue: 120, sat: 1.1 }, // coral
  nippet: { hue: 200, sat: 3, light: -0.06 }, // rose quartz
  scintillo: { hue: -130, sat: 1.3 }, // golden
  tizzo: { hue: 200, sat: 1 }, // blue flame
};
const ELSE = { hue: 150, sat: 1 };

const cache = new Map();

function toHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  const l = (high + low) / 2;
  if (high === low) return [0, 0, l];
  const d = high - low;
  const s = l > 0.5 ? d / (2 - high - low) : d / (high + low);
  let h;
  if (high === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (high === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function toHex([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('')}`;
}

const limit = (value) => Math.min(1, Math.max(0, value));

/** The rare version of a '#rrggbb' colour for this line; anything else is left as it is. */
export function rareColor(speciesId, color) {
  if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color) || color.toLowerCase() === INK.toLowerCase()) return color;
  const key = speciesId + color;
  let made = cache.get(key);
  if (!made) {
    const [h, s, l] = toHsl(color);
    const turn = TURNS[speciesId] ?? ELSE;
    const [own] = toHsl(getSpecies(speciesId)?.color ?? color);
    const apart = Math.abs(((h - own + 540) % 360) - 180);
    // Greys, whites, the darkest browns (eyes, mouths) and colours far from the line's own stay.
    made = s < 0.12 || l > 0.96 || l < 0.2 || apart > NEAR ? color : toHex([(h + turn.hue + 360) % 360, limit(s * turn.sat), limit(l + (turn.light ?? 0))]);
    cache.set(key, made);
  }
  return made;
}

/** A stand-in for the canvas that draws every colour in its rare version. */
export function rareCanvas(ctx, speciesId) {
  return new Proxy(ctx, {
    get(target, name) {
      const value = Reflect.get(target, name, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
    set(target, name, value) {
      return Reflect.set(target, name, name === 'fillStyle' || name === 'strokeStyle' ? rareColor(speciesId, value) : value, target);
    },
  });
}

/** A stand-in for the canvas that draws everything as one dark shape, for creatures not yet seen. */
export function silhouetteCanvas(ctx) {
  return new Proxy(ctx, {
    get(target, name) {
      const value = Reflect.get(target, name, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
    set(target, name, value) {
      if (name === 'fillStyle') return Reflect.set(target, name, '#a79db3', target);
      if (name === 'strokeStyle') return Reflect.set(target, name, '#8a7f98', target);
      return Reflect.set(target, name, value, target);
    },
  });
}
