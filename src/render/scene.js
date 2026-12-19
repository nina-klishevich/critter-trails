// Everything on screen except the creatures: areas, trainers, effects, bars,
// and the buttons and panels the screens share.

import { getArea } from '../data/areas.js';
import { attacksOf, getSpecies, stageName } from '../data/species.js';
import { LAST_STAGE } from '../core/progress.js';
import { ballShare } from '../core/combat.js';
import { threat } from '../core/world.js';
import { drawFallMarker, drawFalling, drawMark, drawSplash } from './attacks.js';
import { INK, disc, shape } from './ink.js';
import { drawCreature } from './creature.js';

export { INK };
export const FONT = "ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
/** Side of the drawing box by stage, in world units. */
export const CREATURE_SIZE = { 1: 88, 2: 112, 3: 140 };

/** The same at the height of a giant special. */
export const GIANT_SIZE = { 1: 190, 2: 220, 3: 250 };
const BALL_RADIUS = 40;
const TAG_HEIGHT = 42; // room for the name and health over a trainer's creature

const THEMES = {
  meadow: { ground: '#a9df72', patch: '#97d160', edge: '#5da648', path: '#f1dd9f' },
  forest: { ground: '#6fb767', patch: '#5fa75c', edge: '#2f6b45', path: '#d1b483' },
  beach: { ground: '#fbe3a2', patch: '#f3d58a', edge: '#4cc3e6', path: '#fff3cf' },
  cave: { ground: '#8d83ad', patch: '#7f759f', edge: '#4a4168', path: '#b5abd0' },
};
const THREAT_COLORS = { easy: '#4fbf5b', even: '#f5b52e', hard: '#ee5a52' };
const TRAINER_LOOKS = [
  { shirt: '#ef6f6c', hair: '#5b3a29', skin: '#f3c9a5' }, { shirt: '#4f9de0', hair: '#26222b', skin: '#a86f47' },
  { shirt: '#8bc34a', hair: '#d98e3c', skin: '#f7d7bd' }, { shirt: '#b07be0', hair: '#26222b', skin: '#d79d6d' },
  { shirt: '#f6b93b', hair: '#7a3e2a', skin: '#7c4f34' }, { shirt: '#3fbfae', hair: '#e9d27a', skin: '#f3c9a5' },
];

// ---------------------------------------------------------------- shared parts

export function drawText(ctx, text, x, y, { size = 22, color = INK, align = 'center', weight = 800, outline = null, maxWidth } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = size / 4;
    ctx.strokeStyle = outline;
    ctx.strokeText(text, x, y, maxWidth);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth);
}

export function drawPanel(ctx, { x, y, w, h }, { fill = '#fffaf0', radius = 22, line = 5 } = {}) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(radius, h / 2));
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = line;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function drawButton(ctx, box, label, { fill = '#ffd65c', size = 28 } = {}) {
  drawPanel(ctx, { ...box, y: box.y + 6 }, { fill: INK, radius: 26 });
  drawPanel(ctx, box, { fill, radius: 26 });
  drawText(ctx, label, box.x + box.w / 2, box.y + box.h / 2 + 1, { size, maxWidth: box.w - 24 });
}

export const inBox = (x, y, box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

/** opts: { x, y, w, h, value (0..1), color, label } */
export function drawBar(ctx, { x, y, w, h, value, color, label }) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.min(1, Math.max(0, value)), h);
  ctx.restore();
  ctx.lineWidth = Math.max(2, h / 6);
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (label) drawText(ctx, label, x + w / 2, y + h / 2 + 0.5, { size: Math.min(18, h * 0.72), maxWidth: w - 10 });
  ctx.restore();
}

export const healthColor = (share) => (share > 0.5 ? '#5fce62' : (share > 0.25 && '#f8c13a') || '#f0625a');

const shadow = (ctx, x, y, r) => disc(ctx, x, y, r, r * 0.35, 'rgba(30, 30, 60, 0.18)', 0);

// --------------------------------------------------------------------- scenery

// Each is drawn with its foot at (0, 0); r is the radius that blocks the way.
const SCENERY = {
  tree(ctx, r) {
    shape(ctx, [[-r * 0.25, 0], [-r * 0.2, -r * 1.1], [r * 0.2, -r * 1.1], [r * 0.25, 0]], '#a9713f');
    disc(ctx, -r * 0.55, -r * 1.4, r * 0.65, r * 0.6, '#4fae4c');
    disc(ctx, r * 0.55, -r * 1.4, r * 0.65, r * 0.6, '#4fae4c');
    disc(ctx, 0, -r * 1.9, r * 0.85, r * 0.8, '#66c45c');
  },
  pine(ctx, r) {
    shape(ctx, [[-r * 0.2, 0], [-r * 0.2, -r * 0.6], [r * 0.2, -r * 0.6], [r * 0.2, 0]], '#8a5a35');
    for (const [level, width, fill] of [[0.5, 1, '#2f7d4f'], [1.2, 0.8, '#37905a'], [1.9, 0.58, '#43a568']]) {
      shape(ctx, [[-r * width, -r * level], [0, -r * (level + 1.2)], [r * width, -r * level]], fill);
    }
  },
  palm(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.5, -r * 1.2, r * 0.15, -r * 2.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.5;
    ctx.stroke();
    ctx.strokeStyle = '#c48a4e';
    ctx.lineWidth = r * 0.32;
    ctx.stroke();
    for (const turn of [-2.7, -2.1, -1, -0.4, 0.3, 2.9]) {
      disc(ctx, r * 0.15 + Math.cos(turn) * r * 0.75, -r * 2.4 + Math.sin(turn) * r * 0.55, r * 0.75, r * 0.22, '#4cb86a', 4, turn);
    }
  },
  bush(ctx, r) {
    disc(ctx, -r * 0.5, -r * 0.45, r * 0.6, r * 0.55, '#5cb857');
    disc(ctx, r * 0.5, -r * 0.45, r * 0.6, r * 0.55, '#5cb857');
    disc(ctx, 0, -r * 0.7, r * 0.7, r * 0.65, '#72cc64');
    for (const [x, y] of [[-0.45, -0.5], [0.1, -0.95], [0.5, -0.4]]) disc(ctx, x * r, y * r, 5, 5, '#ff7f9f', 2);
  },
  rock(ctx, r) {
    shape(ctx, [[-r, 0], [-r * 0.85, -r * 0.7], [-r * 0.2, -r * 1.15], [r * 0.6, -r * 0.9], [r, -r * 0.1], [r * 0.7, r * 0.15]], '#b4b6c2');
    shape(ctx, [[-r * 0.5, -r * 0.65], [-r * 0.15, -r * 0.9], [r * 0.2, -r * 0.75]], '#d3d5de', 0.01);
  },
  mushroom(ctx, r) {
    shape(ctx, [[-r * 0.3, 0], [-r * 0.22, -r * 0.9], [r * 0.22, -r * 0.9], [r * 0.3, 0]], '#fff1d6');
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.8, r, r * 0.95, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#e8735c';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    for (const [x, y] of [[-0.5, -1.05], [0.05, -1.4], [0.5, -1.1]]) disc(ctx, x * r, y * r, r * 0.14, r * 0.12, '#fff1d6', 0);
  },
  shell(ctx, r) {
    shape(ctx, [[-r * 0.3, 0], [-r, -r * 0.8], [-r * 0.6, -r * 1.3], [0, -r * 1.5], [r * 0.6, -r * 1.3], [r, -r * 0.8], [r * 0.3, 0]], '#ffb3a7');
    ctx.beginPath();
    for (const x of [-0.5, 0, 0.5]) {
      ctx.moveTo(0, -4);
      ctx.lineTo(x * r, -r * 1.2);
    }
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  stalagmite(ctx, r) {
    shape(ctx, [[-r, 0], [-r * 0.45, -r * 1.3], [-r * 0.2, -r * 0.8], [r * 0.15, -r * 2.2], [r * 0.5, -r * 0.8], [r, 0]], '#6b6190');
  },
  crystal(ctx, r) {
    shape(ctx, [[-r * 0.8, 0], [-r * 0.95, -r * 0.9], [-r * 0.5, -r * 1.3], [-r * 0.15, 0]], '#7be3e6');
    shape(ctx, [[r * 0.2, 0], [r * 0.45, -r * 1.1], [r * 0.85, -r * 0.8], [r * 0.8, 0]], '#f2a0e0');
    shape(ctx, [[-r * 0.35, 0], [-r * 0.35, -r * 1.6], [0, -r * 2.1], [r * 0.35, -r * 1.6], [r * 0.35, 0]], '#a7f0f2');
  },
};

function drawGround(ctx, area, view) {
  const theme = THEMES[area.id];
  ctx.fillStyle = theme.edge;
  ctx.fillRect(view.x, view.y, view.width, view.height);
  ctx.beginPath();
  ctx.roundRect(0, 0, area.width, area.height, 60);
  ctx.fillStyle = theme.ground;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Paths join the camp with every exit.
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.path;
  ctx.lineWidth = 78;
  for (const exit of area.exits) {
    ctx.beginPath();
    ctx.moveTo(area.camp.x, area.camp.y);
    ctx.quadraticCurveTo((area.camp.x + exit.x) / 2, exit.y, exit.x, exit.y);
    ctx.stroke();
  }

  // Tufts, flowers and pebbles on a fixed, uneven grid.
  for (let row = 0; row * 130 < area.height; row += 1) {
    for (let column = 0; column * 150 < area.width; column += 1) {
      const jitter = Math.sin(row * 12.9 + column * 78.2) * 43758.5;
      const x = column * 150 + 40 + (jitter - Math.floor(jitter)) * 80;
      const y = row * 130 + 50 + ((column * 37 + row * 19) % 50);
      if (x < view.x - 50 || x > view.x + view.width + 50 || y < view.y - 50 || y > view.y + view.height + 50) continue;
      if (x > area.width - 40 || y > area.height - 40) continue;
      disc(ctx, x, y, 26, 10, theme.patch, 0);
      if (area.id === 'meadow' && (row + column) % 3 === 0) {
        disc(ctx, x, y - 6, 7, 7, ['#ffffff', '#ffd65c', '#ff9fc0'][(row * 2 + column) % 3], 2);
        disc(ctx, x, y - 6, 2.5, 2.5, '#f2a03d', 0);
      }
    }
  }
}

function drawCamp(ctx, { x, y, r }, time) {
  disc(ctx, x, y, r, r * 0.92, '#fff0c4', 6);
  ctx.setLineDash([16, 14]);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#f0a94e';
  ctx.beginPath();
  ctx.ellipse(x, y, r - 14, r * 0.92 - 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Tent
  shape(ctx, [[x - 92, y - 22], [x - 40, y - 108], [x + 12, y - 22]], '#ff8f6b', 5);
  shape(ctx, [[x - 58, y - 22], [x - 40, y - 74], [x - 22, y - 22]], '#7a3f45', 4);
  // Campfire
  shape(ctx, [[x + 42, y - 18], [x + 88, y - 30], [x + 90, y - 22], [x + 44, y - 10]], '#a9713f', 3);
  const flicker = Math.sin(time * 9) * 5;
  shape(ctx, [[x + 50, y - 24], [x + 58, y - 50], [x + 66, y - 66 - flicker], [x + 76, y - 48], [x + 82, y - 26]], '#ffb03b', 3);
  shape(ctx, [[x + 59, y - 25], [x + 66, y - 44 - flicker / 2], [x + 73, y - 26]], '#fff0a0', 1);
  drawText(ctx, 'Camp', x, y - r - 16, { size: 24, outline: '#ffffff' });
}

function star(ctx, x, y, r, fill) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const reach = i % 2 ? r * 0.48 : r;
    points.push([x + Math.sin((i * Math.PI) / 5) * reach, y - Math.cos((i * Math.PI) / 5) * reach]);
  }
  shape(ctx, points, fill, r / 4.5);
}

/** A row of four stars, `count` of them lit, centred on x. */
export function drawStars(ctx, count, x, y, r = 10, fill = '#ffd65c') {
  for (let i = 0; i < 4; i += 1) star(ctx, x + (i - 1.5) * r * 2.3, y, r, i < count ? fill : '#d9dbe4');
}

function drawExit(ctx, area, exit, time) {
  const next = getArea(exit.to);
  const pulse = 1 + Math.sin(time * 3) * 0.04;
  disc(ctx, exit.x, exit.y, exit.r * pulse, exit.r * 0.8 * pulse, THEMES[next.id].ground, 6);
  disc(ctx, exit.x, exit.y, exit.r * 0.68 * pulse, exit.r * 0.5 * pulse, THEMES[next.id].edge, 4);
  // The sign stands towards the middle of the area so that it is never cut off.
  const x = Math.min(area.width - 105, Math.max(105, exit.x));
  const y = exit.y > area.height / 2 ? exit.y - 165 : exit.y + 145;
  drawPanel(ctx, { x: x - 85, y: y - 38, w: 170, h: 76 }, { fill: '#f0cd94', radius: 14 });
  drawText(ctx, next.name, x, y - 13, { size: 25 });
  drawStars(ctx, next.strength, x, y + 17, 10);
}

// ------------------------------------------------------------ people and fights

function drawTrainer(ctx, trainer, time) {
  const { shirt, hair, skin } = TRAINER_LOOKS[trainer.look % TRAINER_LOOKS.length];
  const step = trainer.moving ? Math.sin(time * 12) * 6 : 0;
  ctx.save();
  ctx.translate(trainer.x, trainer.y);
  if (trainer.state === 'leaving') ctx.globalAlpha = Math.min(1, Math.max(0, trainer.timer));
  shadow(ctx, 0, 0, 20);
  disc(ctx, -8, -5 - Math.max(0, step), 8, 6, '#4a4f6a', 3);
  disc(ctx, 8, -5 - Math.max(0, -step), 8, 6, '#4a4f6a', 3);
  disc(ctx, 0, -25, 17, 20, shirt);
  disc(ctx, 0, -56, 18, 18, skin);
  ctx.beginPath();
  ctx.arc(0, -59, 18.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.stroke();
  const look = trainer.fighter.x >= trainer.x ? 5 : -5;
  disc(ctx, look - 5, -52, 2, 3, INK, 0);
  disc(ctx, look + 5, -52, 2, 3, INK, 0);
  ctx.restore();
}

function poseOf(fighter, resting) {
  if (fighter.fainted) return 'faint';
  if (fighter.hurtTime > 0) return 'hurt';
  if (fighter.attackTime > 0) return 'attack';
  return fighter.moving ? 'walk' : resting;
}

/**
 * Where and how big a fighter is drawn: { x, y, size }, its feet at (x, y). Only a giant special
 * changes it: the creature swells, and near an edge it leans inwards to stay whole and clear of
 * the bars. `view.clearTop` is how much of the top of the screen the bars take.
 */
function drawnAt(fighter, view, above = 0) {
  const { x, y, stage, growth } = fighter;
  const normal = CREATURE_SIZE[stage];
  if (growth === 0) return { x, y, size: normal };
  const giant = GIANT_SIZE[stage];
  const eased = growth * growth * (3 - 2 * growth);
  const half = giant / 2 + 6;
  const wholeX = Math.max(view.x + half, Math.min(view.x + view.width - half, x));
  const wholeY = Math.max(view.y + (view.clearTop ?? 0) + above + giant + 6, Math.min(view.y + view.height - 12, y));
  return { x: x + (wholeX - x) * eased, y: y + (wholeY - y) * eased, size: normal + (giant - normal) * eased };
}

/** The middle of the ball a giant holds in front of itself. */
const heldBall = (fighter, { x, y, size }) => ({ x: x + fighter.facing * size * 0.4, y: y - size * 0.42 });

function waterBall(ctx, x, y, r, time) {
  const wobble = Math.sin(time * 14) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  disc(ctx, 0, 0, r * (1 + wobble), r * (1 - wobble), '#4db8f2');
  ctx.beginPath();
  ctx.ellipse(0, r * 0.22, r * 0.72, r * 0.52, 0, 0.25, Math.PI - 0.25);
  ctx.lineWidth = r * 0.16;
  ctx.strokeStyle = '#2b8fd6';
  ctx.stroke();
  disc(ctx, -r * 0.34, -r * 0.4, r * 0.27, r * 0.18, '#ffffff', 0, -0.6);
  for (const [bx, by, size] of [[0.35, -0.15, 0.13], [0.1, 0.3, 0.1], [-0.35, 0.12, 0.08]]) {
    disc(ctx, bx * r, (by + Math.sin(time * 5 + bx * 9) * 0.06) * r, size * r, size * r, '#c9f0ff', 0);
  }
  ctx.restore();
}

function drawFighter(ctx, fighter, view, time, { resting = 'idle', alpha = 1, above = 0 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const at = drawnAt(fighter, view, above);
  const { x, y, size } = at;
  shadow(ctx, x, y, size * 0.36);
  drawCreature(ctx, fighter.speciesId, fighter.stage, {
    x, y, size, facing: fighter.facing, time: fighter.fainted ? fighter.faintTime : time, pose: poseOf(fighter, resting),
  });
  const ball = ballShare(fighter);
  if (ball > 0) {
    const held = heldBall(fighter, at);
    waterBall(ctx, held.x, held.y, BALL_RADIUS * (0.2 + 0.8 * ball), time);
  }
  ctx.restore();
}

function drawShots(ctx, fighter, view, time, above = 0) {
  const { type } = getSpecies(fighter.speciesId);
  const { color, giant } = attacksOf(fighter).special;
  for (const shot of fighter.shots) {
    if (giant) {
      // It leaves the giant's hands and soon joins its true path.
      const held = heldBall(fighter, drawnAt(fighter, view, above));
      const left = Math.max(0, 1 - shot.travelled / 120);
      for (let i = 3; i > 0; i -= 1) {
        if (shot.travelled < i * 34) continue;
        disc(ctx, shot.x - shot.vx * 0.066 * i, shot.y - 32 - shot.vy * 0.066 * i + i * 4, 13 - i * 3, 13 - i * 3, '#8fdcff', 2);
      }
      waterBall(ctx, shot.x + (held.x - shot.x) * left, shot.y - 32 + (held.y - shot.y + 32) * left, BALL_RADIUS, time);
      continue;
    }
    const y = shot.y - 32;
    for (let i = 3; i > 0; i -= 1) {
      ctx.globalAlpha = 0.5 - i * 0.12;
      disc(ctx, shot.x - shot.vx * 0.03 * i, y - shot.vy * 0.03 * i, 18 - i * 3, 18 - i * 3, color, 0);
    }
    ctx.globalAlpha = 1;
    if (['spark', 'frost', 'fire', 'mind'].includes(type)) {
      ctx.save();
      ctx.translate(shot.x, y);
      ctx.rotate(time * 8);
      star(ctx, 0, 0, 25, color);
      ctx.restore();
    } else disc(ctx, shot.x, y, 20, 20, color);
    disc(ctx, shot.x, y, 8, 8, '#ffffff', 0);
  }
}

/** Where things will fall, on the ground under every creature. */
function drawFallMarkers(ctx, fighters) {
  for (const one of fighters) for (const fall of one.falls) drawFallMarker(ctx, fall);
}

/** Everything attacks leave in the air, over every creature. Returns what covers an enemy it hit. */
function drawAttacks(ctx, fighters, view, time) {
  for (const one of fighters) {
    const { x, y, size } = drawnAt(one, view);
    const body = { x, y, size, facing: one.facing };
    for (const fall of one.falls) drawFalling(ctx, fall, view, time);
    for (const mark of one.marks) drawMark(ctx, mark, body, view, time);
    for (const splash of one.splashes) drawSplash(ctx, splash);
  }
  return fighters.flatMap((one) => [...one.splashes, ...one.marks]);
}

/** Giants stand behind everyone near them, so that they never hide whom they fight. */
const depth = (fighter, others) => (fighter.growth > 0
  ? Math.min(fighter.y, ...others.filter((one) => Math.hypot(one.x - fighter.x, one.y - fighter.y) < GIANT_SIZE[fighter.stage] * 1.4).map((one) => one.y)) - 1
  : fighter.y);

function drawEffects(ctx, effects, marks = []) {
  for (const { x, y, damage, big, age, life } of effects) {
    const share = age / life;
    ctx.globalAlpha = 1 - share;
    const marked = marks.some((one) => one.x === x && one.y === y); // the attack's own look is sign enough
    if (share < 0.45 && !marked) star(ctx, x, y - 38, (big ? 42 : 28) * (0.6 + share), big ? '#ffb03b' : '#fff3a6');
    drawText(ctx, String(damage), x, y - 78 - share * 46, { size: big ? 36 : 26, color: big ? '#e2483f' : INK, outline: '#ffffff' });
  }
  ctx.globalAlpha = 1;
}

/** Name, strength and, in a fight, health over a trainer's creature. */
function drawTag(ctx, world, trainer, view, time) {
  const { fighter } = trainer;
  const { x, y, size } = drawnAt(fighter, view, TAG_HEIGHT);
  const top = y - size - 14;
  if (trainer.state === 'leaving') return;
  if (trainer.state === 'fight') {
    const share = fighter.hp / fighter.maxHp;
    drawText(ctx, stageName(fighter), x, top - 14, { size: 19, outline: '#ffffff' });
    drawBar(ctx, { x: x - 52, y: top - 2, w: 104, h: 14, value: share, color: healthColor(share) });
    return;
  }
  drawStars(ctx, trainer.strength, fighter.x, top, 9, THREAT_COLORS[threat(world, trainer)]);
  if (trainer.state === 'alert') {
    const jump = Math.abs(Math.sin(time * 10)) * 8;
    // Near the top of the screen it drops clear of the panels, so the warning is always seen.
    drawText(ctx, '!', fighter.x, Math.max(view.y + 130, top - 42) - jump, { size: 60, color: '#ee3f3a', outline: '#ffffff' });
  }
}

/** `view`: { x, y, width, height, clearTop? }, the part of the world on screen; its top left lands on (0, 0). */
export function drawWorld(ctx, world, view, time) {
  const { area, player } = world;
  ctx.save();
  ctx.translate(-view.x, -view.y);
  drawGround(ctx, area, view);
  for (const exit of area.exits) drawExit(ctx, area, exit, time);
  drawCamp(ctx, area.camp, time);
  const fighters = [player, ...world.trainers.map((one) => one.fighter)];
  drawFallMarkers(ctx, fighters);

  const items = area.obstacles.map((one) => ({
    x: one.x,
    y: one.y + one.r * 0.4,
    draw() {
      ctx.save();
      ctx.translate(one.x, one.y + one.r * 0.4);
      shadow(ctx, 0, 0, one.r * 1.05);
      SCENERY[one.kind](ctx, one.r);
      ctx.restore();
    },
  }));
  for (const trainer of world.trainers) {
    const alpha = trainer.state === 'leaving' ? Math.min(1, Math.max(0, trainer.timer - 1)) : 1;
    items.push({ x: trainer.x, y: trainer.y, draw: () => drawTrainer(ctx, trainer, time) });
    items.push({
      x: trainer.fighter.x,
      y: depth(trainer.fighter, [player]),
      draw: () => drawFighter(ctx, trainer.fighter, view, time + trainer.id, { alpha, above: TAG_HEIGHT }),
    });
  }
  items.push({ x: player.x, y: depth(player, world.trainers.map((one) => one.fighter)), draw: () => drawFighter(ctx, player, view, time, { resting: world.playerMood ?? 'idle' }) });
  items
    .filter(({ x, y }) => x > view.x - 160 && x < view.x + view.width + 160 && y > view.y - 60 && y < view.y + view.height + 200)
    .sort((a, b) => a.y - b.y)
    .forEach((item) => item.draw());

  for (const trainer of world.trainers) {
    drawShots(ctx, trainer.fighter, view, time, TAG_HEIGHT);
    drawTag(ctx, world, trainer, view, time);
  }
  drawShots(ctx, player, view, time);
  drawEffects(ctx, world.effects, drawAttacks(ctx, fighters, view, time));
  ctx.restore();
}

/**
 * The two-player arena. `arena`: { width, height, fighters: [Fighter], effects?: same as in the world,
 * obstacles?: same as in an area }. `view` as in `drawWorld`.
 */
export function drawArena(ctx, arena, view, time) {
  ctx.save();
  ctx.translate(-view.x, -view.y);
  ctx.fillStyle = '#6aa9dc';
  ctx.fillRect(view.x, view.y, view.width, view.height);
  ctx.beginPath();
  ctx.roundRect(0, 0, arena.width, arena.height, 70);
  ctx.fillStyle = '#ffe3a8';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const x = arena.width / 2;
  const y = arena.height / 2;
  ctx.strokeStyle = '#f2b866';
  ctx.beginPath();
  ctx.ellipse(x, y, 120, 90, 0, 0, Math.PI * 2);
  ctx.moveTo(x, 8);
  ctx.lineTo(x, arena.height - 8);
  ctx.stroke();
  for (const one of arena.obstacles ?? []) {
    ctx.save();
    ctx.translate(one.x, one.y + one.r * 0.4);
    SCENERY[one.kind](ctx, one.r);
    ctx.restore();
  }
  const { fighters } = arena;
  drawFallMarkers(ctx, fighters);
  const depths = new Map(fighters.map((fighter) => [fighter, depth(fighter, fighters.filter((one) => one !== fighter))]));
  for (const fighter of [...fighters].sort((a, b) => depths.get(a) - depths.get(b))) drawFighter(ctx, fighter, view, time);
  for (const fighter of fighters) drawShots(ctx, fighter, view, time);
  drawEffects(ctx, arena.effects ?? [], drawAttacks(ctx, fighters, view, time));
  ctx.restore();
}

/** Three dots showing how far a creature has evolved, starting at x. */
export function drawStageDots(ctx, stage, x, y, r = 7) {
  for (let i = 0; i < LAST_STAGE; i += 1) disc(ctx, x + i * r * 2.6, y, r, r, i < stage ? '#ff9f43' : '#ffffff', 3);
}
