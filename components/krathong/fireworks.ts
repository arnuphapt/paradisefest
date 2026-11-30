// Periodic aerial fireworks for the night sky: a shell rises with a short spark trail, then bursts into a flower of
// sparks that slow down (drag), fall (gravity), twinkle and fade. All motion is analytic in the vertex shader from the
// shell's start time. Ported from loykrathong-live/src/fireworks.js (normal shells only).
// A small pool of shells is created up front (idle shells draw nothing) so the shaders compile with the warm-up.
import * as THREE from "three";

const SHELL_Z = -60;
const RISE_TIME = 1.6;
const BURST_LIFE = 2.6;
const TRAIL = 14;
const RISE_HEIGHT = 14;
const POOL = 4;
const SALVO_GAP_S = 0.55;

const PALETTE: [number, number, number][] = [
  [1.0, 0.75, 0.3],
  [1.0, 0.3, 0.25],
  [0.4, 1.0, 0.5],
  [0.45, 0.65, 1.0],
  [1.0, 1.0, 0.95],
  [1.0, 0.5, 0.85],
  [0.75, 0.45, 1.0],
  [1.0, 0.55, 0.15],
  [0.35, 1.0, 1.0],
  [0.8, 1.0, 0.3],
];
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

const VERTEX = /* glsl */ `
  attribute vec3 dir;
  attribute float rnd;
  uniform float uTime;
  uniform float uStart;
  uniform vec3 uOrigin;
  uniform float uHeight;
  uniform float uSpeed;
  uniform float uKind; // 0 = rising trail, 1 = burst sparks
  uniform float uScale; // drawing-buffer height / (2 tan(fov/2)): world size -> pixels
  varying float vAlpha;
  varying float vHot;
  varying float vRnd;

  float rise(float t) { float s = clamp(t / ${RISE_TIME.toFixed(2)}, 0.0, 1.0); return 1.0 - (1.0 - s) * (1.0 - s); }

  void main() {
    float t = uTime - uStart;
    vec3 p;
    vAlpha = 0.0;
    vHot = 0.0;
    if (uKind < 0.5) {
      float lag = rnd; // 0 = head, 1 = tail end
      float tt = t - lag * 0.22;
      p = uOrigin + vec3(sin(tt * 9.0 + rnd) * 0.05, uHeight * rise(tt), 0.0);
      vAlpha = (t < ${RISE_TIME.toFixed(2)} && tt > 0.0) ? (1.0 - lag) * 0.9 : 0.0;
      vHot = 1.0 - lag;
    } else {
      float tb = t - ${RISE_TIME.toFixed(2)};
      vec3 top = uOrigin + vec3(0.0, uHeight, 0.0);
      float drag = (1.0 - exp(-1.8 * max(tb, 0.0))) / 1.8;
      p = top + dir * uSpeed * drag + vec3(0.0, -1.4 * tb * tb, 0.0);
      float life = clamp(tb / ${BURST_LIFE.toFixed(2)}, 0.0, 1.0);
      float twinkle = 0.55 + 0.45 * sin(tb * 28.0 + rnd * 60.0);
      vAlpha = tb > 0.0 ? pow(1.0 - life, 1.4) * mix(1.0, twinkle, life) : 0.0;
      vHot = exp(-tb * 4.0); // white-hot right after the burst
    }
    vRnd = rnd;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = vAlpha > 0.0 ? (uKind < 0.5 ? 0.7 : 0.57) * uScale / -mv.z : 0.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  varying float vAlpha;
  varying float vHot;
  varying float vRnd;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float spark = exp(-d * d * 5.0) * step(d, 1.0);
    vec3 base = vRnd < 0.34 ? uColor : (vRnd < 0.67 ? uColor2 : uColor3); // each spark takes one of the shell's colors
    vec3 col = mix(base, vec3(1.0, 0.95, 0.85), vHot * 0.7);
    gl_FragColor = vec4(col * spark * vAlpha * 2.6, 1.0); // HDR so bloom picks it up
  }
`;

function makeGeometry(count: number, fill: (i: number, dir: Float32Array, rnd: Float32Array) => void) {
  const geo = new THREE.BufferGeometry();
  const dir = new Float32Array(count * 3);
  const rnd = new Float32Array(count);
  for (let i = 0; i < count; i++) fill(i, dir, rnd);
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3)); // unused, sets the draw count
  geo.setAttribute("dir", new THREE.BufferAttribute(dir, 3));
  geo.setAttribute("rnd", new THREE.BufferAttribute(rnd, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); // never frustum-cull
  return geo;
}

interface Shell {
  u: Record<string, THREE.IUniform>;
  mats: THREE.ShaderMaterial[];
  end: number;
}

export function createFireworks(scene: THREE.Scene, opts: { mobile: boolean }) {
  const sparks = opts.mobile ? 90 : 180;
  const burstGeo = makeGeometry(sparks, (i, dir, rnd) => {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u) * (0.85 + Math.random() * 0.15);
    dir[i * 3] = Math.cos(a) * r;
    dir[i * 3 + 1] = u * (0.85 + Math.random() * 0.15);
    dir[i * 3 + 2] = Math.sin(a) * r;
    rnd[i] = Math.random();
  });
  const trailGeo = makeGeometry(TRAIL, (i, _dir, rnd) => {
    rnd[i] = i / (TRAIL - 1);
  });

  const group = new THREE.Group();
  scene.add(group);
  const shells: Shell[] = Array.from({ length: POOL }, () => {
    const u: Record<string, THREE.IUniform> = {
      uTime: { value: 0 },
      uStart: { value: -1e4 }, // idle: both parts draw nothing
      uOrigin: { value: new THREE.Vector3() },
      uHeight: { value: RISE_HEIGHT },
      uSpeed: { value: 10 },
      uScale: { value: 800 },
      uColor: { value: new THREE.Vector3() },
      uColor2: { value: new THREE.Vector3() },
      uColor3: { value: new THREE.Vector3() },
    };
    const mats = [0, 1].map(
      (kind) =>
        new THREE.ShaderMaterial({
          uniforms: { ...u, uKind: { value: kind } },
          vertexShader: VERTEX,
          fragmentShader: FRAGMENT,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
    );
    [trailGeo, burstGeo].forEach((geo, i) => {
      const pts = new THREE.Points(geo, mats[i]);
      pts.renderOrder = -5; // before the backdrop, so a landmark covers sparks behind it
      pts.frustumCulled = false;
      group.add(pts);
    });
    return { u, mats, end: 0 };
  });

  const ndc = new THREE.Vector3();
  const dirW = new THREE.Vector3();

  /** Starts a shell at time `start`, bursting at a random spot in the upper sky of the current view (clear of the krathong/lamp area). */
  function launch(camera: THREE.PerspectiveCamera, start: number, t: number) {
    const s = shells.find((x) => x.end <= t);
    if (!s) return;
    ndc.set((Math.random() * 2 - 1) * 0.8, 0.45 + Math.random() * 0.45, 0.5).unproject(camera);
    dirW.copy(ndc).sub(camera.position);
    const k = (SHELL_Z - camera.position.z) / dirW.z;
    const topY = Math.max(12, camera.position.y + dirW.y * k); // looking down (high view): still burst in the sky
    const x = camera.position.x + dirW.x * k;
    s.u.uOrigin.value.set(x, topY - RISE_HEIGHT, SHELL_Z - Math.random() * 6);
    s.u.uSpeed.value = 9 + Math.random() * 5;
    const c = pick();
    const single = Math.random() < 0.25; // some shells stay one color, the rest mix three
    const c2 = single ? c : pick();
    const c3 = single ? c : pick();
    s.u.uColor.value.set(c[0], c[1], c[2]);
    s.u.uColor2.value.set(c2[0], c2[1], c2[2]);
    s.u.uColor3.value.set(c3[0], c3[1], c3[2]);
    s.u.uStart.value = start;
    s.end = start + RISE_TIME + BURST_LIFE;
  }

  let next = -1;
  return {
    /** Per frame at wave time t: draws the shells and, every ~6-15 s, launches a shell or a small salvo. */
    update(t: number, camera: THREE.PerspectiveCamera, scheduling: boolean) {
      if (next < 0) next = t + 3;
      if (scheduling && t >= next) {
        const n = Math.random() < 0.3 ? 2 + Math.floor(Math.random() * 2) : 1;
        for (let i = 0; i < n; i++) launch(camera, t + i * SALVO_GAP_S, t);
        next = t + 6 + Math.random() * 9;
      }
      for (const s of shells) s.u.uTime.value = t;
    },
    /** One extra shell right now (the fire boat asks for these while parked). */
    burst(camera: THREE.PerspectiveCamera, t: number) {
      launch(camera, t, t);
    },
    /** On resize: sparks are sized in world units, so they follow the camera fov and the drawing-buffer height. */
    setPointScale(uScale: number) {
      for (const s of shells) s.u.uScale.value = uScale;
    },
    dispose() {
      scene.remove(group);
      burstGeo.dispose();
      trailGeo.dispose();
      for (const s of shells) for (const m of s.mats) m.dispose();
    },
  };
}
