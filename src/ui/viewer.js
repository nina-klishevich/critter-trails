// The fire owls in 3D: drag to turn them, tap them to make them hop, pick a stage below.
// The 3D library is fetched only when this screen opens. The saved game is never touched.

import { getSpecies } from '../data/species.js';
import { createOwlStage } from '../render/owls3d.js';
import { drawButton, drawText, inBox } from '../render/scene.js';

const TURN_PER_PIXEL = 0.011;
const TILT_PER_PIXEL = 0.006;
const [LEAST_TILT, MOST_TILT] = [-0.12, 1.1];
const IDLE_TURN = 0.35; // radians a second, until it is touched
const HOP_TIME = 0.6;
const TAP_SLIP = 8; // a finger that moved less than this was a tap
const TURN_KEYS = { ArrowLeft: -1, ArrowRight: 1 };

/** `openStage` gives the 3D stage; tests pass their own. */
export function createViewerScreen(app, openStage = createOwlStage) {
  const stages = getSpecies('tizzo').stages.slice(0, 3); // the 3D models
  let owls = null; // the 3D stage, kept once made
  let failed = false;
  let open = false;
  let stage = 1;
  let turn = 0;
  let tilt = 0.18;
  let time = 0;
  let hop = null; // seconds since the hop began
  let touched = false;
  let finger = null; // { id, x, y, moved }
  const held = new Set();

  const picture = () => ({ x: 0, y: 104, w: app.size.width, h: app.size.height - 218 });
  const backBox = () => ({ x: 18, y: 18, w: 130, h: 64 });
  const stageBox = (index) => ({ x: app.size.width / 2 - 375 + index * 255, y: app.size.height - 104, w: 240, h: 74 });

  function onMove(event) {
    if (!finger || event.pointerId !== finger.id) return;
    const [dx, dy] = [event.clientX - finger.x, event.clientY - finger.y];
    finger.moved += Math.hypot(dx, dy);
    Object.assign(finger, { x: event.clientX, y: event.clientY });
    if (finger.moved < TAP_SLIP) return;
    touched = true;
    turn += dx * TURN_PER_PIXEL;
    tilt = Math.min(MOST_TILT, Math.max(LEAST_TILT, tilt + dy * TILT_PER_PIXEL));
  }
  function onDown(event) {
    const box = app.canvas.getBoundingClientRect();
    if (!finger && inBox(event.clientX - box.left, event.clientY - box.top, picture())) {
      finger = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 };
    }
  }
  function onUp(event) {
    if (!finger || event.pointerId !== finger.id) return;
    if (event.type === 'pointerup' && finger.moved < TAP_SLIP) hop ??= 0;
    finger = null;
  }
  const onKey = (event) => {
    if (!(event.code in TURN_KEYS)) return;
    if (event.type === 'keydown') held.add(event.code);
    else held.delete(event.code);
  };
  const letGo = () => { finger = null; held.clear(); };
  const listeners = [
    [() => app.canvas, 'pointerdown', onDown], [() => window, 'pointermove', onMove], [() => window, 'pointerup', onUp],
    [() => window, 'pointercancel', onUp], [() => window, 'keydown', onKey], [() => window, 'keyup', onKey], [() => window, 'blur', letGo],
  ];

  return {
    enter() {
      open = true;
      failed = false;
      turn = 0;
      tilt = 0.18;
      hop = null;
      touched = false;
      letGo();
      for (const [target, type, handler] of listeners) target().addEventListener(type, handler);
      if (!owls) {
        openStage().then((made) => { owls = made; }, () => { failed = true; });
      }
    },
    update(dt) {
      time += dt;
      for (const code of held) {
        touched = true;
        turn += TURN_KEYS[code] * dt * 2.4;
      }
      if (!touched) turn += IDLE_TURN * dt;
      if (hop !== null) {
        hop += dt;
        if (hop >= HOP_TIME) hop = null;
      }
    },
    draw(ctx) {
      const { width, height } = app.size;
      ctx.fillStyle = '#f7e6dc';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#fdf3e4';
      ctx.beginPath();
      ctx.ellipse(width / 2, height * 0.48, width * 0.36, height * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      drawText(ctx, stages[stage - 1].name, width / 2, 50, { size: 44 });
      const box = picture();
      if (owls && open) {
        const sharp = Math.min(2, globalThis.devicePixelRatio || 1);
        owls.render({
          stage, turn, tilt, time, hop: hop === null ? 0 : hop / HOP_TIME,
          width: Math.round(box.w * sharp), height: Math.round(box.h * sharp),
        });
        ctx.drawImage(owls.canvas, box.x, box.y, box.w, box.h);
        drawText(ctx, 'Drag to turn. Tap to say hello.', width / 2, 92, { size: 20, weight: 600 });
      } else {
        drawText(ctx, failed ? 'The 3D view could not open here. Check the internet and try again.' : 'Waking up the owls…', width / 2, height * 0.45, { size: 28, maxWidth: width - 80 });
      }
      stages.forEach(({ name }, i) => drawButton(ctx, stageBox(i), name, { fill: stage === i + 1 ? '#f6d38b' : '#ffffff', size: 25 }));
      drawButton(ctx, backBox(), 'Back', { fill: '#ffffff', size: 24 });
    },
    tap(x, y) {
      if (inBox(x, y, backBox())) {
        app.go('title');
        return;
      }
      const index = stages.findIndex((_, i) => inBox(x, y, stageBox(i)));
      if (index >= 0) {
        stage = index + 1;
        hop = null;
      }
    },
    leave() {
      open = false;
      for (const [target, type, handler] of listeners) target().removeEventListener(type, handler);
      letGo();
    },
  };
}
