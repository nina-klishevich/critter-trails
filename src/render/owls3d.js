// Tizzo, Gufiamma and Fenifiamma as 3D models, for the viewer screen only. The first two keep
// the shapes of the 3D toy they come from; the phoenix is built from the same parts.
// Everything is rendered on a canvas of its own, which the screen then draws like a picture.

import { INK } from './ink.js';

const LIBRARY = new URL('../../vendor/three.min.js', import.meta.url).href; // three.js r128, MIT licence
let loading = null;

/** Fetches the 3D library the first time it is needed; the rest of the game does without it. */
function loadLibrary() {
  if (window.THREE) return Promise.resolve(window.THREE);
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = LIBRARY;
    script.onload = () => resolve(window.THREE);
    script.onerror = () => {
      loading = null; // so that opening the screen again tries again
      script.remove();
      reject(new Error('the 3D library did not load'));
    };
    document.head.append(script);
  });
  return loading;
}

/**
 * Resolves to { canvas, render } or rejects if this browser cannot show 3D.
 * render({ stage, turn, tilt, time, hop, width, height }): `turn` and `tilt` in radians, `hop` 0..1,
 * the size in pixels.
 */
export async function createOwlStage() {
  const THREE = await loadLibrary();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xd8c4b8, 0.56));
  const sun = new THREE.DirectionalLight(0xfff2e0, 0.46);
  sun.position.set(3, 5, 4);
  scene.add(sun);

  const turntable = new THREE.Group();
  scene.add(turntable);
  const { owls, flames, blinkers } = buildOwls(THREE);
  for (const { root } of owls) turntable.add(root);
  const island = buildIsland(THREE);
  turntable.add(island);
  let size = '';

  return {
    canvas: renderer.domElement,
    render({ stage, turn, tilt, time, hop = 0, width, height }) {
      if (size !== `${width}x${height}`) {
        size = `${width}x${height}`;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      owls.forEach(({ root }, i) => { root.visible = i === stage - 1; });
      const { root, head, wings, middle, far, spread } = owls[stage - 1];
      const up = Math.sin(Math.PI * hop);
      const breath = Math.sin(time * 2.4) * 0.012;
      root.position.y = up * 0.7;
      root.scale.set(1 - breath, 1 + breath, 1 - breath);
      head.rotation.z = Math.sin(time * 1.1) * 0.05;
      for (const wing of wings) wing.rotation.z = wing.userData.side * (spread + Math.sin(time * 2.4) * 0.05 + up * 0.9);
      const shut = (time + 0.6) % 3.6 < 0.13 ? 0.12 : 1;
      for (const eye of blinkers) eye.scale.y = shut;
      for (const { group, phase } of flames) group.scale.set(1, 1 + 0.12 * Math.sin(time * 9 + phase), 1);
      turntable.rotation.y = turn;
      camera.position.set(0, middle + Math.sin(tilt) * far, Math.cos(tilt) * far);
      camera.lookAt(0, middle, 0);
      renderer.render(scene, camera);
    },
  };
}

function tools(THREE) {
  const steps = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  steps.minFilter = THREE.NearestFilter;
  steps.magFilter = THREE.NearestFilter;
  steps.generateMipmaps = false;
  steps.needsUpdate = true;
  const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: steps });
  const plain = (color) => new THREE.MeshBasicMaterial({ color });
  const outline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const ball = new THREE.SphereGeometry(1, 40, 28);

  /** One piece; `line` is how much larger its dark shell is, which makes the outline. */
  function part(parent, material, [x, y, z], scale = null, turn = null, line = 0.06, shape = ball) {
    const mesh = new THREE.Mesh(shape, material);
    mesh.position.set(x, y, z);
    if (scale) mesh.scale.set(...scale);
    if (turn) mesh.rotation.set(...turn);
    parent.add(mesh);
    if (line) {
      const shell = new THREE.Mesh(shape, outline);
      shell.scale.setScalar(1 + line);
      mesh.add(shell);
    }
    return mesh;
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const made = new THREE.Group();
    made.position.set(x, y, z);
    parent.add(made);
    return made;
  }
  /** The point of an egg with radii `egg` in a direction, and the turn that faces outwards there. */
  function onEgg([a, b, c], dx, dy, dz, share = 1) {
    const way = new THREE.Vector3(dx, dy, dz).normalize();
    const at = way.multiplyScalar(share / Math.sqrt((way.x / a) ** 2 + (way.y / b) ** 2 + (way.z / c) ** 2));
    const out = new THREE.Vector3(at.x / (a * a), at.y / (b * b), at.z / (c * c)).normalize();
    return { at, turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), out) };
  }
  return { toon, plain, part, group, onEgg };
}

function buildOwls(THREE) {
  const { toon, plain, part, group, onEgg } = tools(THREE);
  const PI = Math.PI;
  const M = {
    orange: toon('#f0a26e'), rust: toon('#dc8459'), belly: toon('#f8dcb0'), face: toon('#fff3dc'), yellow: toon('#f2c668'),
    red: toon('#d97a64'), dark: toon('#b25c4d'), chest: toon('#f4d3a0'), flame: toon('#ee8b58'), glow: plain('#fbdc92'),
    ink: plain(INK), white: plain('#ffffff'), teal: plain('#4fa79c'), amber: plain('#d9963f'),
  };
  const chevron = new THREE.TorusGeometry(0.055, 0.016, 6, 12, PI);
  const cone = (r, h) => new THREE.ConeGeometry(r, h, 12);
  const flameOuter = cone(0.13, 0.42);
  const flameInner = cone(0.075, 0.27);
  const flames = [];
  const blinkers = [];
  const sides = [-1, 1];

  function flame(parent, [x, y, z], size, tilt = 0) {
    const made = group(parent, x, y, z);
    made.rotation.z = tilt;
    part(made, M.flame, [0, 0.2 * size, 0], [size, size, size], null, 0.1, flameOuter);
    part(made, M.glow, [0, 0.15 * size, 0.07 * size], [size, size, size], null, 0, flameInner);
    flames.push({ group: made, phase: flames.length * 1.7 });
  }
  function eyes(parent, egg, dx, dy, dz, size, iris) {
    for (const side of sides) {
      const { at, turn } = onEgg(egg, side * dx, dy, dz, 0.96);
      const eye = group(parent, at.x, at.y, at.z);
      eye.quaternion.copy(turn);
      const lid = group(eye);
      part(lid, M.ink, [0, 0, 0], [0.17 * size, 0.22 * size, 0.12 * size], null, 0);
      part(lid, iris, [0, -0.06 * size, 0.035 * size], [0.11 * size, 0.11 * size, 0.1 * size], null, 0);
      part(lid, M.white, [0.05 * size, 0.08 * size, 0.1 * size], [0.055 * size, 0.06 * size, 0.04 * size], null, 0);
      part(lid, M.white, [-0.05 * size, -0.08 * size, 0.1 * size], [0.028 * size, 0.028 * size, 0.03 * size], null, 0);
      blinkers.push(lid);
    }
  }
  function rings(parent, egg, dx, dy, dz, [w, h]) {
    for (const side of sides) {
      const { at, turn } = onEgg(egg, side * dx, dy, dz, 0.985);
      part(parent, M.face, [at.x, at.y, at.z], [w, h, 0.06], null, 0.15).quaternion.copy(turn);
    }
  }
  function beak(parent, egg, dy, tilt, r, h) {
    const { at } = onEgg(egg, 0, dy, 1);
    part(parent, M.yellow, [at.x, at.y, at.z + 0.045], null, [PI / 2 + tilt, 0, 0], 0.12, cone(r, h));
  }
  /** Small arcs lying on the down of the chest, an egg at `centre`. */
  function down(parent, material, spots, [cy, cz], [rx, ry, rz], size) {
    for (const [x, y] of spots) {
      const z = cz + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - ((y - cy) / ry) ** 2));
      part(parent, material, [x, y, z - 0.01], [size, size, size], [0, 0, PI], 0, chevron);
    }
  }

  // ---- Tizzo
  const tizzo = new THREE.Group();
  const body1 = group(tizzo, 0, 1.05, 0);
  const egg1 = [0.88, 1, 0.82];
  part(body1, M.orange, [0, 0, 0], egg1, null, 0.05);
  part(body1, M.belly, [0, -0.32, 0.42], [0.55, 0.55, 0.42]);
  down(body1, M.rust, [[-0.16, -0.2], [0.16, -0.2], [0, -0.36], [-0.2, -0.5], [0.2, -0.5], [0, -0.62]], [-0.32, 0.42], [0.55, 0.55, 0.42], 1);
  rings(body1, egg1, 0.28, 0.38, 0.9, [0.3, 0.32]);
  eyes(body1, egg1, 0.28, 0.38, 0.9, 1.05, M.teal);
  beak(body1, egg1, 0.2, 0.4, 0.09, 0.22);
  flame(body1, [0, 0.95, -0.05], 1.25);
  flame(body1, [-0.15, 0.91, -0.03], 0.9, 0.45);
  flame(body1, [0.15, 0.91, -0.03], 0.9, -0.45);
  const wings1 = sides.map((side) => {
    const wing = group(tizzo, side * 0.8, 1.2, 0);
    wing.userData.side = side;
    part(wing, M.rust, [side * 0.06, -0.28, 0], [0.13, 0.36, 0.3], [0, 0, side * 0.25], 0.1);
    part(wing, M.rust, [side * 0.12, -0.6, 0.06], [0.08, 0.15, 0.13], [0, 0, side * 0.45], 0.12);
    part(wing, M.rust, [side * 0.05, -0.62, -0.1], [0.08, 0.14, 0.12], [0, 0, side * 0.3], 0.12);
    return wing;
  });
  for (const side of sides) {
    part(tizzo, M.yellow, [side * 0.25, 0.07, 0.32], [0.15, 0.07, 0.2], null, 0.12);
    for (const dx of [-0.07, 0, 0.07]) part(tizzo, M.yellow, [side * 0.25 + dx, 0.06, 0.5], [0.04, 0.04, 0.06], null, 0.15);
  }
  for (const k of [-1, 0, 1]) part(tizzo, M.rust, [k * 0.14, 0.4, -0.72], [0.1, 0.25, 0.07], [-0.9, 0, k * 0.35], 0.1);

  // ---- What the two big birds share
  function bigBird(body, chest) {
    const root = new THREE.Group();
    part(root, M.red, [0, 1.25, 0], body, null, 0.05);
    part(root, chest, [0, 1.1, 0.42], [0.62, 0.8, 0.5]);
    const head = group(root, 0, 2.35, 0.05);
    const egg = [0.85, 0.78, 0.78];
    part(head, M.red, [0, 0, 0], egg, null, 0.045);
    rings(head, egg, 0.3, 0.05, 0.9, [0.34, 0.36]);
    beak(head, egg, -0.15, 0.6, 0.12, 0.32);
    for (const side of sides) {
      part(root, M.yellow, [side * 0.28, 0.22, 0.12], [0.1, 0.2, 0.1], null, 0.1);
      part(root, M.yellow, [side * 0.28, 0.06, 0.28], [0.17, 0.07, 0.22], null, 0.1);
      for (const dx of [-0.08, 0, 0.08]) part(root, M.ink, [side * 0.28 + dx, 0.06, 0.5], null, [PI / 2, 0, 0], 0, cone(0.03, 0.1));
    }
    return { root, head, egg };
  }
  function brows(head, egg, material) {
    for (const side of sides) {
      const { at, turn } = onEgg(egg, side * 0.3, 0.5, 0.85);
      const brow = part(head, material, [at.x, at.y, at.z], [0.17, 0.045, 0.06], null, 0.2);
      brow.quaternion.copy(turn);
      brow.rotateZ(side * 0.35);
    }
  }

  // ---- Gufiamma
  const two = bigBird([0.95, 1.1, 0.85], M.chest);
  down(two.root, M.dark, [[-0.2, 1.5], [0, 1.5], [0.2, 1.5], [-0.3, 1.25], [-0.1, 1.25], [0.1, 1.25], [0.3, 1.25], [-0.2, 1], [0, 1], [0.2, 1], [-0.1, 0.78], [0.1, 0.78]], [1.1, 0.42], [0.62, 0.8, 0.5], 1.3);
  eyes(two.head, two.egg, 0.3, 0.05, 0.9, 1.1, M.amber);
  brows(two.head, two.egg, M.dark);
  for (const side of sides) {
    const { at } = onEgg(two.egg, side * 0.55, 0.75, 0.05, 0.9);
    const ear = group(two.head, at.x, at.y, at.z);
    ear.rotation.z = -side * 0.4;
    part(ear, M.red, [0, 0.18, 0], null, null, 0.1, cone(0.16, 0.42));
    flame(ear, [0, 0.36, 0], 0.9);
  }
  flame(two.head, [0, 0.72, 0.2], 0.95);
  const wings2 = sides.map((side) => {
    const wing = group(two.root, side * 0.88, 1.85, -0.05);
    wing.userData.side = side;
    part(wing, M.red, [side * 0.1, -0.6, -0.05], [0.14, 0.72, 0.45], [0, 0, side * 0.1], 0.07);
    part(wing, M.chest, [side * 0.17, -0.55, 0.05], [0.09, 0.5, 0.3], [0, 0, side * 0.1], 0);
    for (let k = 0; k < 3; k += 1) part(wing, M.dark, [side * (0.1 + k * 0.05), -1.25 + k * 0.06, -0.28 + k * 0.22], [0.08, 0.3, 0.12], [0.25 - k * 0.25, 0, side * (0.12 + k * 0.08)], 0.12);
    return wing;
  });
  for (let k = -2; k <= 2; k += 1) part(two.root, M.dark, [k * 0.13, 0.6, -0.72], [0.1, 0.36, 0.08], [-0.9, 0, k * 0.28], 0.1);

  // ---- Fenifiamma
  const three = bigBird([0.9, 1.12, 0.82], M.red);
  // Golden feathers laid over each other, from the bottom row up.
  [[0.62, [-0.16, 0.16]], [0.86, [-0.3, 0, 0.3]], [1.12, [-0.17, 0.17]], [1.38, [-0.28, 0, 0.28]]].forEach(([y, xs], row) => {
    for (const x of xs) {
      const z = 0.42 + 0.5 * Math.sqrt(Math.max(0, 1 - (x / 0.62) ** 2 - ((y - 1.1) / 0.8) ** 2));
      part(three.root, row % 2 ? M.yellow : M.belly, [x, y, z], [0.15, 0.21, 0.06], [(1.1 - y) * -0.5, x * 0.9, 0], 0.1);
    }
  });
  eyes(three.head, three.egg, 0.3, 0.05, 0.9, 1.1, M.teal);
  brows(three.head, three.egg, M.yellow);
  for (const [x, size, tilt] of [[0, 2, 0], [-0.17, 1.6, 0.3], [0.17, 1.6, -0.3], [-0.32, 1.2, 0.6], [0.32, 1.2, -0.6]]) flame(three.head, [x, 0.7 - Math.abs(x) * 0.35, 0], size, tilt);
  /** A long feather pointing up from its root, with a pale tip on both faces. */
  function feather(parent, material, long, wide) {
    part(parent, material, [0, long / 2, 0], [wide, long / 2, 0.05], null, 0.09);
    for (const face of sides) part(parent, M.glow, [0, long * 0.68, face * 0.03], [wide * 0.5, long * 0.24, 0.035], null, 0);
  }
  const wings3 = sides.map((side) => {
    const wing = group(three.root, side * 0.72, 1.75, -0.12);
    wing.userData.side = side;
    [[0.5, 1.45, M.red], [0.87, 1.32, M.flame], [1.25, 1.12, M.red], [1.65, 0.88, M.dark]].forEach(([tilt, long, material], i) => {
      const one = group(wing, 0, 0, -i * 0.045);
      one.rotation.z = -side * tilt;
      feather(one, material, long, 0.2);
    });
    part(wing, M.red, [side * 0.17, 0.05, 0.02], [0.32, 0.27, 0.15], [0, 0, side * 0.3], 0.08);
    return wing;
  });
  [[0, 1.75, M.flame], [-0.32, 1.6, M.red], [0.32, 1.6, M.red], [-0.64, 1.35, M.dark], [0.64, 1.35, M.dark]].forEach(([fan, long, material], i) => {
    const one = group(three.root, fan * 0.3, 0.62, -0.62 - i * 0.02);
    one.rotation.set(-1.05, 0, -fan, 'XYZ');
    feather(one, material, long, 0.19);
  });

  return {
    flames,
    blinkers,
    owls: [
      { root: tizzo, head: body1, wings: wings1, middle: 0.98, far: 7, spread: 0 },
      { root: two.root, head: two.head, wings: wings2, middle: 1.42, far: 8.9, spread: 0.06 },
      { root: three.root, head: three.head, wings: wings3, middle: 1.5, far: 9.5, spread: 0 },
    ],
  };
}

/** A round patch of meadow to stand on. */
function buildIsland(THREE) {
  const { toon, part, group } = tools(THREE);
  const island = group(new THREE.Group());
  part(island, toon('#c3d8a4'), [0, -0.15, 0], null, null, 0.025, new THREE.CylinderGeometry(1.75, 1.7, 0.28, 56));
  const petals = ['#fff3dc', '#eab8c4', '#f2c668'].map(toon);
  const stem = toon('#93b081');
  for (let i = 0; i < 9; i += 1) {
    const turn = i * 2.4;
    const far = 1.25 + (i % 3) * 0.14;
    const [x, z] = [Math.cos(turn) * far, Math.sin(turn) * far];
    part(island, stem, [x, 0.1, z], null, null, 0, new THREE.CylinderGeometry(0.018, 0.018, 0.22, 6));
    part(island, petals[i % 3], [x, 0.23, z], [0.075, 0.065, 0.075], null, 0.15);
  }
  return island;
}
