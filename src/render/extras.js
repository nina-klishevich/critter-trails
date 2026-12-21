// Drawings for the extras: badges, treasure chests, the boss's crown, the sparkle of a
// rare colour, and the sky over an area (evening, night, rain, snow, drifting embers).

import { INK, disc, shape } from './ink.js';

const TAU = Math.PI * 2;

function starPoints(x, y, r, inner = 0.45) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const reach = i % 2 ? r * inner : r;
    points.push([x + Math.sin((i * Math.PI) / 5) * reach, y - Math.cos((i * Math.PI) / 5) * reach]);
  }
  return points;
}

/** The six badges, each a small picture on a gold medal. */
const BADGE_ART = {
  leaf(ctx, r) {
    shape(ctx, [[0, -r * 0.55], [r * 0.38, -r * 0.1], [r * 0.12, r * 0.45], [0, r * 0.5], [-r * 0.12, r * 0.45], [-r * 0.38, -r * 0.1]], '#97c67e', r * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.4);
    ctx.lineTo(0, r * 0.62);
    ctx.stroke();
  },
  acorn(ctx, r) {
    disc(ctx, 0, r * 0.12, r * 0.32, r * 0.4, '#c99766', r * 0.08);
    disc(ctx, 0, -r * 0.18, r * 0.4, r * 0.2, '#8e6a4e', r * 0.08);
    disc(ctx, 0, -r * 0.42, r * 0.06, r * 0.1, '#8e6a4e', r * 0.06);
  },
  shell(ctx, r) {
    shape(ctx, [[-r * 0.48, r * 0.3], [-r * 0.4, -r * 0.2], [0, -r * 0.5], [r * 0.4, -r * 0.2], [r * 0.48, r * 0.3], [0, r * 0.45]], '#f4bcc6', r * 0.08);
    ctx.beginPath();
    for (const x of [-0.24, 0, 0.24]) {
      ctx.moveTo(0, r * 0.4);
      ctx.lineTo(x * r * 1.4, -r * 0.3);
    }
    ctx.stroke();
  },
  crystal(ctx, r) {
    shape(ctx, [[0, -r * 0.58], [r * 0.32, -r * 0.12], [r * 0.18, r * 0.5], [-r * 0.18, r * 0.5], [-r * 0.32, -r * 0.12]], '#b9a6e6', r * 0.08);
    shape(ctx, [[0, -r * 0.4], [r * 0.12, -r * 0.08], [0, r * 0.3], [-r * 0.12, -r * 0.08]], '#e4dbfa', r * 0.05);
  },
  snowflake(ctx, r) {
    ctx.lineWidth = r * 0.12;
    ctx.strokeStyle = '#ffffff';
    for (const pass of [INK, '#ffffff']) {
      ctx.strokeStyle = pass;
      ctx.lineWidth = pass === INK ? r * 0.2 : r * 0.1;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * TAU) / 6;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
      }
      ctx.stroke();
    }
  },
  flame(ctx, r) {
    shape(ctx, [[0, -r * 0.6], [r * 0.32, -r * 0.05], [r * 0.3, r * 0.3], [0, r * 0.5], [-r * 0.3, r * 0.3], [-r * 0.3, -r * 0.1], [-r * 0.1, -r * 0.25]], '#eca279', r * 0.08);
    shape(ctx, [[0, -r * 0.15], [r * 0.15, r * 0.2], [0, r * 0.38], [-r * 0.15, r * 0.2]], '#f5e9b6', r * 0.05);
  },
};

/** A badge of radius r; a grey "?" until it is earned. */
export function drawBadge(ctx, badge, x, y, r, earned = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (!earned) {
    disc(ctx, 0, 0, r, r, '#e8e1d8', r * 0.1);
    ctx.font = `800 ${Math.round(r)}px ui-rounded, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#b3a89c';
    ctx.fillText('?', 0, r * 0.06);
    ctx.restore();
    return;
  }
  shape(ctx, [[-r * 0.5, r * 0.6], [-r * 0.75, r * 1.45], [-r * 0.35, r * 1.2], [-r * 0.1, r * 1.5], [0, r * 0.7]], '#e4938f', r * 0.08);
  shape(ctx, [[r * 0.5, r * 0.6], [r * 0.75, r * 1.45], [r * 0.35, r * 1.2], [r * 0.1, r * 1.5], [0, r * 0.7]], '#7dabd1', r * 0.08);
  disc(ctx, 0, 0, r, r, '#f2cf74', r * 0.1);
  disc(ctx, 0, 0, r * 0.78, r * 0.78, '#f8e2a4', r * 0.05);
  BADGE_ART[badge]?.(ctx, r);
  ctx.restore();
}

/** A treasure chest standing at (x, y); open ones are empty with the lid up. */
export function drawChest(ctx, x, y, open, time) {
  ctx.save();
  ctx.translate(x, y);
  disc(ctx, 0, 2, 34, 10, 'rgba(79, 59, 53, 0.18)', 0);
  if (open) {
    shape(ctx, [[-30, -40], [30, -40], [26, -66], [-26, -66]], '#b9805a', 4);
  } else {
    const glint = 0.5 + Math.sin(time * 3) * 0.5;
    disc(ctx, 0, -24, 46, 36, `rgba(246, 211, 139, ${0.25 * glint})`, 0);
  }
  shape(ctx, [[-30, 0], [30, 0], [30, -30], [-30, -30]], '#c98f63', 4);
  shape(ctx, [[-30, -18], [30, -18], [30, -24], [-30, -24]], '#f2cf74', 3);
  if (open) disc(ctx, 0, -32, 26, 6, '#6e4a3a', 3);
  else {
    shape(ctx, [[-32, -30], [32, -30], [28, -48], [-28, -48]], '#d79f71', 4);
    disc(ctx, 0, -28, 6, 7, '#f2cf74', 3);
  }
  ctx.restore();
}

/** A small crown over a boss's head. */
export function drawCrown(ctx, x, y, r = 14) {
  shape(ctx, [[x - r, y], [x - r, y - r * 1.1], [x - r * 0.5, y - r * 0.5], [x, y - r * 1.3], [x + r * 0.5, y - r * 0.5], [x + r, y - r * 1.1], [x + r, y]], '#f2cf74', 3);
  disc(ctx, x, y - r * 0.4, r * 0.18, r * 0.18, '#e4938f', 2);
}

/** Twinkling stars round a creature in its rare colours. `size` is the creature's drawn size. */
export function drawSparkle(ctx, x, y, size, time) {
  for (let i = 0; i < 4; i += 1) {
    const share = (time * 0.7 + i / 4) % 1;
    const a = i * 2.1 + time * 0.4;
    const px = x + Math.cos(a) * size * 0.45;
    const py = y - size * (0.2 + share * 0.7);
    const r = 7 * Math.sin(share * Math.PI);
    if (r > 1) shape(ctx, starPoints(px, py, r), '#fff3b0', 2);
  }
}

// ---------------------------------------------------------------- sky

let mask = null;

/** Night shade with soft holes for the camp, the lanterns and the player. Screen space. */
function drawNight(ctx, world, view) {
  const { width, height } = view;
  const lights = [
    { x: world.area.camp.x, y: world.area.camp.y, r: 320 },
    { x: world.player.x, y: world.player.y - 50, r: 210 },
    ...world.area.obstacles.filter((one) => one.kind === 'lantern').map((one) => ({ x: one.x, y: one.y, r: 170 })),
  ];
  const shade = 'rgba(26, 30, 74, 0.45)';
  if (typeof document === 'undefined') {
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  mask ??= document.createElement('canvas');
  if (mask.width !== Math.ceil(width) || mask.height !== Math.ceil(height)) {
    mask.width = Math.ceil(width);
    mask.height = Math.ceil(height);
  }
  const m = mask.getContext('2d');
  m.globalCompositeOperation = 'source-over';
  m.clearRect(0, 0, mask.width, mask.height);
  m.fillStyle = shade;
  m.fillRect(0, 0, mask.width, mask.height);
  m.globalCompositeOperation = 'destination-out';
  for (const light of lights) {
    const x = light.x - view.x;
    const y = light.y - view.y;
    if (x < -light.r || y < -light.r || x > width + light.r || y > height + light.r) continue;
    const glow = m.createRadialGradient(x, y, 0, x, y, light.r);
    glow.addColorStop(0, 'rgba(0,0,0,0.95)');
    glow.addColorStop(0.55, 'rgba(0,0,0,0.6)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = glow;
    m.fillRect(x - light.r, y - light.r, light.r * 2, light.r * 2);
  }
  ctx.drawImage(mask, 0, 0, width, height);
}

const wrap = (value, size) => ((value % size) + size) % size;

/** Fireflies that stay where they are in the area while the view moves. */
function drawFireflies(ctx, world, view, time) {
  const { area } = world;
  for (let i = 0; i < 40; i += 1) {
    const x = ((i * 733) % area.width) + Math.sin(time * 0.7 + i) * 30 - view.x;
    const y = ((i * 419 + 211) % area.height) + Math.cos(time * 0.9 + i * 1.7) * 22 - view.y;
    if (x < -10 || y < -10 || x > view.width + 10 || y > view.height + 10) continue;
    const blink = 0.4 + 0.6 * Math.max(0, Math.sin(time * 2.4 + i * 2.3));
    disc(ctx, x, y, 7, 7, `rgba(246, 226, 140, ${0.25 * blink})`, 0);
    disc(ctx, x, y, 2.6, 2.6, `rgba(255, 246, 190, ${blink})`, 0);
  }
}

function drawRain(ctx, view, time) {
  ctx.strokeStyle = 'rgba(120, 160, 205, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 90; i += 1) {
    const x = wrap(i * 137.1 - view.x * 0.3 - time * 140, view.width + 40) - 20;
    const y = wrap(i * 89.7 + time * 900, view.height + 60) - 30;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 22);
  }
  ctx.stroke();
}

function drawSnow(ctx, view, time) {
  for (let i = 0; i < 70; i += 1) {
    const x = wrap(i * 151.3 + Math.sin(time + i) * 24 - view.x * 0.3, view.width + 20) - 10;
    const y = wrap(i * 97.1 + time * (50 + (i % 5) * 12), view.height + 20) - 10;
    disc(ctx, x, y, 3 + (i % 3), 3 + (i % 3), 'rgba(255, 255, 255, 0.9)', 0);
  }
}

function drawEmbers(ctx, view, time) {
  for (let i = 0; i < 45; i += 1) {
    const x = wrap(i * 173.9 + Math.sin(time * 0.8 + i) * 30 - view.x * 0.3, view.width + 20) - 10;
    const y = wrap(i * 111.3 - time * (40 + (i % 4) * 14), view.height + 20) - 10;
    const glow = 0.5 + 0.5 * Math.sin(time * 5 + i);
    disc(ctx, x, y, 3.2, 3.2, `rgba(240, 150, 90, ${0.5 + glow * 0.4})`, 0);
  }
}

/** Evening light, night and weather over the whole view. Call in screen space. */
export function drawSky(ctx, world, view, time) {
  ctx.save();
  if (world.phase === 'evening') {
    ctx.fillStyle = 'rgba(244, 150, 96, 0.14)';
    ctx.fillRect(0, 0, view.width, view.height);
  } else if (world.phase === 'night') {
    drawNight(ctx, world, view);
    drawFireflies(ctx, world, view, time);
  }
  if (world.weather === 'rain') drawRain(ctx, view, time);
  else if (world.weather === 'snow') drawSnow(ctx, view, time);
  else if (world.weather === 'embers') drawEmbers(ctx, view, time);
  ctx.restore();
}

/** A small sun, moon, cloud, snowflake or ember for the area's sign. */
export function drawSkyIcon(ctx, phase, weather, x, y) {
  ctx.save();
  ctx.lineJoin = 'round';
  if (phase === 'night') {
    disc(ctx, x, y, 11, 11, '#f3eccb', 3);
    disc(ctx, x + 5, y - 4, 9, 9, '#fff8ec', 0);
  } else {
    disc(ctx, x, y, 9, 9, phase === 'evening' ? '#f2a46f' : '#f6d38b', 3);
  }
  const dx = x + 15;
  if (weather === 'rain' || weather === 'snow') {
    disc(ctx, dx, y + 4, 11, 7, '#dfe6ee', 3);
    if (weather === 'snow') disc(ctx, dx, y + 16, 3, 3, '#ffffff', 1.5);
    else {
      ctx.strokeStyle = '#7dabd1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(dx - 3, y + 13);
      ctx.lineTo(dx - 5, y + 19);
      ctx.moveTo(dx + 4, y + 13);
      ctx.lineTo(dx + 2, y + 19);
      ctx.stroke();
    }
  } else if (weather === 'embers') {
    disc(ctx, dx, y + 6, 4, 4, '#eca279', 1.5);
    disc(ctx, dx + 6, y - 2, 3, 3, '#f2cf74', 1.5);
  }
  ctx.restore();
}

/** One gold star, for a rare colour won. */
export function drawGoldStar(ctx, x, y, r) {
  shape(ctx, starPoints(x, y, r), '#f2cf74', Math.max(2, r / 4.5));
}
