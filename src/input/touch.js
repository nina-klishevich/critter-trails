// Thumb sticks and attack buttons for one or two players, each finger tracked
// by itself, plus a keyboard for testing on a computer.
//
// layout: { players: [{
//   zone:    { x, y, width, height },   a finger landing here takes the stick
//   stick:   { x, y, r },               where the resting stick is drawn
//   quick:   { x, y, r, label, color },
//   special: { x, y, r, label, color },
// }] }
// Coordinates are CSS pixels, as in `app.size`.

import { INK } from '../render/ink.js';

const KEYS_ONE = [{
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  quick: ['KeyJ', 'Space'], special: ['KeyK'],
}];
const KEYS_TWO = [
  { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], quick: ['KeyF'], special: ['KeyG'] },
  { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], quick: ['KeyK'], special: ['KeyL'] },
];
const ALL_KEYS = new Set([...KEYS_ONE, ...KEYS_TWO].flatMap((keys) => Object.values(keys).flat()));
const DEAD_ZONE = 0.14;
const FINGER_MARGIN = 14;
const FONT = "ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";

const inCircle = (x, y, circle) => Math.hypot(x - circle.x, y - circle.y) <= circle.r + FINGER_MARGIN;
const inZone = (x, y, zone) => x >= zone.x && x <= zone.x + zone.width && y >= zone.y && y <= zone.y + zone.height;

export function createControls(canvas, layout) {
  let players = layout.players;
  const fingers = new Map(); // pointerId -> { player, part, originX, originY, x, y }
  const keys = new Set();
  // A press shorter than one step must still count, so it is kept until read.
  const tapped = new Set(); // 'player:part'

  const point = (event) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  function onDown(event) {
    const { x, y } = point(event);
    for (const [player, parts] of players.entries()) {
      for (const part of ['quick', 'special']) {
        if (!inCircle(x, y, parts[part])) continue;
        fingers.set(event.pointerId, { player, part });
        tapped.add(`${player}:${part}`);
        return;
      }
    }
    for (const [player, parts] of players.entries()) {
      const taken = [...fingers.values()].some((finger) => finger.player === player && finger.part === 'stick');
      if (taken || !inZone(x, y, parts.zone)) continue;
      // The stick starts under the finger, so the thumb need not find its centre.
      fingers.set(event.pointerId, { player, part: 'stick', originX: x, originY: y, x, y });
      return;
    }
  }

  function onMove(event) {
    const finger = fingers.get(event.pointerId);
    if (finger?.part !== 'stick') return;
    Object.assign(finger, point(event));
    // Past the rim the base follows, so turning back reacts at once.
    const { r } = players[finger.player].stick;
    const dx = finger.x - finger.originX;
    const dy = finger.y - finger.originY;
    const distance = Math.hypot(dx, dy);
    if (distance > r) {
      finger.originX += dx * (1 - r / distance);
      finger.originY += dy * (1 - r / distance);
    }
  }

  const onUp = (event) => fingers.delete(event.pointerId);

  function onKeyDown(event) {
    if (!ALL_KEYS.has(event.code) || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    keys.add(event.code);
  }
  const onKeyUp = (event) => keys.delete(event.code);
  function release() {
    fingers.clear();
    keys.clear();
    tapped.clear();
  }

  const listeners = [
    [canvas, 'pointerdown', onDown], [window, 'pointermove', onMove], [window, 'pointerup', onUp],
    [window, 'pointercancel', onUp], [window, 'keydown', onKeyDown], [window, 'keyup', onKeyUp], [window, 'blur', release],
  ];
  for (const [target, type, handler] of listeners) target.addEventListener(type, handler);

  const stickFinger = (player) => [...fingers.values()].find((one) => one.player === player && one.part === 'stick');

  function readPlayer(player) {
    const keymap = (players.length === 1 ? KEYS_ONE : KEYS_TWO)[player];
    const pressed = (name) => keymap[name].some((code) => keys.has(code));
    const held = (part) => tapped.has(`${player}:${part}`) || pressed(part)
      || [...fingers.values()].some((one) => one.player === player && one.part === part);

    let moveX = Number(pressed('right')) - Number(pressed('left'));
    let moveY = Number(pressed('down')) - Number(pressed('up'));
    const finger = stickFinger(player);
    if (finger) {
      const { r } = players[player].stick;
      moveX = (finger.x - finger.originX) / r;
      moveY = (finger.y - finger.originY) / r;
    }
    const push = Math.hypot(moveX, moveY);
    if (push < DEAD_ZONE) [moveX, moveY] = [0, 0];
    else if (push > 1) [moveX, moveY] = [moveX / push, moveY / push];
    return { moveX, moveY, quick: held('quick'), special: held('special') };
  }

  function drawButton(ctx, { x, y, r, label, color }, held, cooling) {
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(x, y, held ? r * 0.94 : r, 0, Math.PI * 2);
    ctx.fillStyle = cooling > 0 ? '#d3cbc3' : color;
    ctx.fill();
    if (cooling > 0) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + (1 - cooling) * Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 0.92;
    }
    ctx.beginPath();
    ctx.arc(x, y, held ? r * 0.94 : r, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = label.split(' ');
    const size = Math.min(22, (r * 2.9) / Math.max(...words.map((word) => word.length)));
    ctx.font = `800 ${size}px ${FONT}`;
    words.forEach((word, i) => ctx.fillText(word, x, y + (i - (words.length - 1) / 2) * size * 1.1));
  }

  return {
    /** One { moveX, moveY, quick, special } per player. Call once per step. */
    read() {
      const inputs = players.map((_, player) => readPlayer(player));
      tapped.clear();
      return inputs;
    },
    /** `cooling`, optional: one { quick, special } per player, 0 ready to 1 just used. */
    draw(ctx, cooling = []) {
      ctx.save();
      for (const [player, parts] of players.entries()) {
        const finger = stickFinger(player);
        const base = finger ? { x: finger.originX, y: finger.originY } : parts.stick;
        const knob = finger ?? parts.stick;
        ctx.globalAlpha = finger ? 0.6 : 0.4;
        ctx.beginPath();
        ctx.arc(base.x, base.y, parts.stick.r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(knob.x, knob.y, parts.stick.r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#fff3da';
        ctx.fill();
        ctx.stroke();
        for (const part of ['quick', 'special']) {
          const held = [...fingers.values()].some((one) => one.player === player && one.part === part);
          drawButton(ctx, parts[part], held, cooling[player]?.[part] ?? 0);
        }
      }
      ctx.restore();
    },
    setLayout(next) {
      if (next.players.length !== players.length) release();
      players = next.players;
    },
    destroy() {
      for (const [target, type, handler] of listeners) target.removeEventListener(type, handler);
      release();
    },
  };
}
