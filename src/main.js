// Canvas, game loop, switching screens and saving.

import { decay } from './core/progress.js';
import { load, save } from './core/storage.js';
import { INK, drawText } from './render/scene.js';
import { createTitleScreen } from './ui/title.js';
import { createPlayScreen } from './ui/play.js';
import { createCampScreen } from './ui/camp.js';
import { createFriendScreen } from './ui/friend.js';
import { createCelebrationScreen } from './ui/celebration.js';
import { createViewerScreen } from './ui/viewer.js';
import { createBookScreen } from './ui/book.js';

const STEP = 1 / 60; // the rules always advance in steps of this length
const MOST_STEPS = 6; // after a hiccup, slow down rather than leap ahead

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

/** Some privacy settings throw on merely touching localStorage. */
function findStorage() {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem() {}, removeItem() {} };
  }
}
const storage = findStorage();

const app = {
  canvas,
  state: load(storage, Date.now()),
  /** Replaces the state and saves it. */
  setState(state) {
    app.state = state;
    save(storage, state, Date.now());
  },
  /** Shows another screen: 'title', 'play', 'camp', 'book', 'friend', 'viewer' or 'celebration'. */
  go(name, params = {}) {
    current?.leave();
    current = screens[name];
    current.enter(params);
  },
  rng: Math.random,
  now: () => Date.now(),
  size: { width: 0, height: 0 },
};

let current = null;
const screens = {
  title: createTitleScreen(app),
  play: createPlayScreen(app),
  camp: createCampScreen(app),
  friend: createFriendScreen(app),
  celebration: createCelebrationScreen(app),
  viewer: createViewerScreen(app),
  book: createBookScreen(app),
};

let scale = 1;
function resize() {
  scale = Math.min(2, window.devicePixelRatio || 1);
  app.size.width = window.innerWidth;
  app.size.height = window.innerHeight;
  canvas.width = Math.round(app.size.width * scale);
  canvas.height = Math.round(app.size.height * scale);
}
const isPortrait = () => app.size.height > app.size.width;

function drawTurnMessage() {
  const { width, height } = app.size;
  ctx.fillStyle = '#cfe5ea';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height * 0.4);
  ctx.rotate(Math.sin(performance.now() / 600) * 0.4 - 0.8);
  ctx.beginPath();
  ctx.roundRect(-60, -85, 120, 170, 16);
  ctx.fillStyle = '#fff8ec';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  drawText(ctx, 'Please turn your iPad sideways', width / 2, height * 0.62, { size: 36, maxWidth: width - 40 });
}

let last = null;
let owed = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = last === null ? 0 : (now - last) / 1000;
  last = now;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (isPortrait()) {
    owed = 0;
    drawTurnMessage();
    return;
  }
  owed = Math.min(owed + elapsed, STEP * MOST_STEPS);
  while (owed >= STEP) {
    current.update(STEP);
    owed -= STEP;
  }
  current.draw(ctx);
}

canvas.addEventListener('pointerdown', (event) => {
  const box = canvas.getBoundingClientRect();
  if (!isPortrait()) current.tap(event.clientX - box.left, event.clientY - box.top);
});

// Safari ignores the viewport's zoom limits, so touch gestures are stopped here.
for (const type of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) {
  document.addEventListener(type, (event) => event.preventDefault(), { passive: false });
}

let hiddenAt = null;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    if (app.state) app.setState(app.state);
  } else if (hiddenAt !== null) {
    const seconds = (Date.now() - hiddenAt) / 1000;
    hiddenAt = null;
    last = null;
    if (app.state) app.setState(decay(app.state, seconds, { away: true }).state);
  }
});
window.addEventListener('resize', resize);

resize();
app.go('title');
requestAnimationFrame(frame);

// For testing in a browser: open the page with #debug to reach the game from the console.
if (window.location.hash === '#debug') window.game = app;
