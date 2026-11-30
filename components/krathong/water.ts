// Gerstner-wave river with planar reflection. Ported from loykrathong-live/src/water.js:
// the GPU shader and the CPU helpers share one wave table so floating things ride the surface.
// Boat wakes and radial ripples from the original were dropped (no boats here).
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

const TWO_PI = Math.PI * 2;

const GERSTNER_WAVES = [
  { dir: [0.92, 0.39], amplitude: 0.055, wavelength: 9.5, steepness: 0.35, speed: 1.0 },
  { dir: [0.8, -0.6], amplitude: 0.038, wavelength: 6.2, steepness: 0.32, speed: 0.9 },
  { dir: [0.97, -0.24], amplitude: 0.026, wavelength: 4.1, steepness: 0.3, speed: 0.8 },
  { dir: [-0.3, 0.95], amplitude: 0.014, wavelength: 3.4, steepness: 0.26, speed: 0.75 },
  { dir: [0.56, 0.83], amplitude: 0.012, wavelength: 2.6, steepness: 0.26, speed: 0.7 },
  { dir: [0.7, 0.7], amplitude: 0.008, wavelength: 1.7, steepness: 0.22, speed: 0.6 },
  { dir: [0.99, 0.1], amplitude: 0.005, wavelength: 1.2, steepness: 0.18, speed: 0.55 },
].map((w) => {
  const len = Math.hypot(w.dir[0], w.dir[1]) || 1;
  return {
    dx: w.dir[0] / len,
    dz: w.dir[1] / len,
    amplitude: w.amplitude,
    wavelength: w.wavelength,
    steepness: w.steepness,
    speed: w.speed,
    k: TWO_PI / w.wavelength,
    omega: (TWO_PI / w.wavelength) * w.speed,
  };
});

// Wave amplitude multiplier shared by the shader and CPU helpers (prefers-reduced-motion = calmer).
let amp = 1;
export function setWaveAmp(v: number) {
  amp = v;
}

const rest = { x: 0, y: 0, z: 0 };
function evaluateRest(x0: number, z0: number, t: number) {
  let ox = 0,
    oy = 0,
    oz = 0;
  for (const w of GERSTNER_WAVES) {
    const theta = w.k * (w.dx * x0 + w.dz * z0) - w.omega * t;
    const a = w.amplitude * amp;
    ox += w.steepness * a * w.dx * Math.cos(theta);
    oz += w.steepness * a * w.dz * Math.cos(theta);
    oy += a * Math.sin(theta);
  }
  rest.x = ox;
  rest.y = oy;
  rest.z = oz;
  return rest;
}

const inv = { x0: 0, z0: 0 };
function invertRest(x: number, z: number, t: number) {
  let x0 = x,
    z0 = z;
  for (let i = 0; i < 2; i++) {
    const o = evaluateRest(x0, z0, t);
    x0 = x - o.x;
    z0 = z - o.z;
  }
  inv.x0 = x0;
  inv.z0 = z0;
  return inv;
}

export function waveHeight(x: number, z: number, t: number): number {
  const { x0, z0 } = invertRest(x, z, t);
  return evaluateRest(x0, z0, t).y;
}

export function waveNormal(x: number, z: number, t: number, out = new THREE.Vector3()): THREE.Vector3 {
  const { x0, z0 } = invertRest(x, z, t);
  let tx = 1,
    ty = 0,
    tz = 0,
    bx = 0,
    by = 0,
    bz = 1;
  for (const w of GERSTNER_WAVES) {
    const theta = w.k * (w.dx * x0 + w.dz * z0) - w.omega * t;
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    const wa = w.k * w.amplitude * amp;
    const qwa = w.steepness * wa;
    tx -= qwa * w.dx * w.dx * s;
    ty += w.dx * wa * c;
    tz -= qwa * w.dx * w.dz * s;
    bx -= qwa * w.dx * w.dz * s;
    by += w.dz * wa * c;
    bz -= qwa * w.dz * w.dz * s;
  }
  return out.set(by * tz - bz * ty, bz * tx - bx * tz, bx * ty - by * tx).normalize();
}

// Current fans out from just behind the viewer so krathongs spread over the river.
const FLOW_SOURCE = { x: 0, z: 6 };
const FLOW_SPEED = 0.2;
const FLOW_SPREAD = 0.9;
export function flow(x: number, z: number, t: number, out = { x: 0, z: 0 }) {
  const dx = (x - FLOW_SOURCE.x) * FLOW_SPREAD;
  const dz = Math.min(z - FLOW_SOURCE.z, -1);
  const len = Math.hypot(dx, dz) || 1;
  out.x = (dx / len) * FLOW_SPEED + 0.015 * Math.sin(z * 0.14 + t * 0.25);
  out.z = (dz / len) * FLOW_SPEED + 0.01 * Math.cos(x * 0.12 - t * 0.2);
  return out;
}

function buildGeometry() {
  const width = 260;
  const depth = 246;
  const geometry = new THREE.PlaneGeometry(width, depth, 224, 150);
  const pos = geometry.attributes.position;
  const halfW = width / 2;
  const halfD = depth / 2;
  // Warp vertices toward the near edge and the centre so the foreground waves stay dense.
  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / halfW;
    const uy = pos.getY(i) / halfD;
    const wx = Math.sign(ux) * Math.pow(Math.abs(ux), 2.0) * halfW;
    const wy = (Math.pow((uy + 1) * 0.5, 2.25) * 2 - 1) * halfD;
    pos.setXY(i, wx, wy);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const VERTEX = /* glsl */ `
  #define NUM_WAVES ${GERSTNER_WAVES.length}
  uniform mat4 textureMatrix;
  uniform float uTime;
  uniform float uAmp;
  uniform vec2 uWaveDirs[NUM_WAVES];
  uniform vec4 uWaveParams[NUM_WAVES]; // amplitude, wavelength, steepness, speed
  varying vec4 vProjCoord;
  varying vec3 vWorldPos;
  varying vec3 vGerstnerNormal;
  void main() {
    vec4 worldBase = modelMatrix * vec4(position, 1.0);
    vec2 p0 = worldBase.xz;
    vec3 disp = vec3(0.0);
    vec3 tangent = vec3(1.0, 0.0, 0.0);
    vec3 binormal = vec3(0.0, 0.0, 1.0);
    for (int i = 0; i < NUM_WAVES; i++) {
      vec2 d = uWaveDirs[i];
      float A = uWaveParams[i].x * uAmp;
      float L = uWaveParams[i].y;
      float Q = uWaveParams[i].z;
      float k = 6.28318530718 / L;
      float theta = k * dot(d, p0) - k * uWaveParams[i].w * uTime;
      float s = sin(theta);
      float c = cos(theta);
      disp.x += Q * A * d.x * c;
      disp.z += Q * A * d.y * c;
      disp.y += A * s;
      float wa = k * A;
      float qwa = Q * wa;
      tangent += vec3(-qwa * d.x * d.x * s, d.x * wa * c, -qwa * d.x * d.y * s);
      binormal += vec3(-qwa * d.x * d.y * s, d.y * wa * c, -qwa * d.y * d.y * s);
    }
    vec4 worldDisplaced = vec4(worldBase.xyz + disp, 1.0);
    vWorldPos = worldDisplaced.xyz;
    vGerstnerNormal = normalize(cross(binormal, tangent));
    vProjCoord = textureMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldDisplaced;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec3 color;
  uniform float uTime;
  uniform vec3 uCameraPos;
  uniform vec3 uMoonDir;
  uniform vec3 uMoonColor;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform vec2 uFlow;
  varying vec4 vProjCoord;
  varying vec3 vWorldPos;
  varying vec3 vGerstnerNormal;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  vec3 noiseDeriv(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    float k1 = b - a;
    float k2 = c - a;
    float k3 = a - b - c + d;
    float val = a + k1 * u.x + k2 * u.y + k3 * u.x * u.y;
    vec2 deriv = du * vec2(k1 + k3 * u.y, k2 + k3 * u.x);
    return vec3(val, deriv);
  }
  vec2 fbmNormalGrad(vec2 p) {
    vec2 grad = vec2(0.0);
    float a = 1.0;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      vec3 n = noiseDeriv(p);
      grad += a * n.yz;
      p = rot * p * 2.07 + vec2(17.1, 31.7);
      a *= 0.48;
    }
    return grad;
  }

  void main() {
    vec3 viewVec = uCameraPos - vWorldPos;
    float dist = length(viewVec);
    vec3 V = viewVec / max(dist, 0.0001);

    vec2 xz = vWorldPos.xz;
    vec2 scroll1 = (uFlow * 1.15 + vec2(0.04, 0.09)) * uTime;
    vec2 scroll2 = (uFlow * 0.80 + vec2(0.02, -0.14)) * uTime;
    vec2 g1 = fbmNormalGrad(xz * 0.58 - scroll1);
    vec2 g2 = fbmNormalGrad(xz * 1.55 - scroll2 + vec2(13.4, -7.2));
    float detailFade = smoothstep(200.0, 10.0, dist);
    vec2 rippleGrad = (g1 * 0.058 + g2 * 0.036) * detailFade;

    vec3 N = normalize(vGerstnerNormal + vec3(-rippleGrad.x, 0.0, -rippleGrad.y));

    vec2 projUv = vProjCoord.xy / max(vProjCoord.w, 0.0001);
    vec2 distort = N.xz * vec2(0.015, 0.088);
    vec2 reflUv = clamp(projUv + distort, vec2(0.001), vec2(0.999));
    vec3 reflColor = texture2D(tDiffuse, reflUv).rgb * color;

    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
    float reflFactor = mix(0.10, 0.76, fresnel);

    float crest = clamp((vWorldPos.y + 0.05) * 8.0, 0.0, 1.0);
    vec3 waterBody = mix(uDeepColor, uShallowColor, crest * 0.45 + (1.0 - NdotV) * 0.30);
    vec3 col = mix(waterBody, reflColor, reflFactor);

    vec3 L = normalize(uMoonDir);
    vec3 H = normalize(L + V);
    float NdotH = max(dot(N, H), 0.0);
    float sparkle = pow(NdotH, 520.0) * 1.15;
    float sheen = pow(NdotH, 95.0) * 0.08;
    col += uMoonColor * (sparkle + sheen) * smoothstep(0.0, 0.15, L.y);

    col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, dist));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface Water {
  mesh: Reflector;
  update(t: number, camera: THREE.Camera): void;
  dispose(): void;
}

export function createWater(opts: { moonDir: THREE.Vector3; fogColor: THREE.Color; fogNear: number; fogFar: number; textureSize: number }): Water {
  const geometry = buildGeometry();
  const shader = {
    name: "KrathongWaterShader",
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
      uTime: { value: 0 },
      uAmp: { value: 1 },
      uCameraPos: { value: new THREE.Vector3() },
      uMoonDir: { value: opts.moonDir.clone().normalize() },
      uMoonColor: { value: new THREE.Color(0xf5e2ba) },
      uDeepColor: { value: new THREE.Color(0.006, 0.02, 0.045) },
      uShallowColor: { value: new THREE.Color(0.012, 0.04, 0.07) },
      uFogColor: { value: opts.fogColor.clone() },
      uFogNear: { value: opts.fogNear },
      uFogFar: { value: opts.fogFar },
      uFlow: { value: new THREE.Vector2(0, -0.12) },
      uWaveDirs: { value: GERSTNER_WAVES.map((w) => new THREE.Vector2(w.dx, w.dz)) },
      uWaveParams: { value: GERSTNER_WAVES.map((w) => new THREE.Vector4(w.amplitude, w.wavelength, w.steepness, w.speed)) },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  };
  const mesh = new Reflector(geometry, {
    clipBias: 0.003,
    textureWidth: opts.textureSize,
    textureHeight: opts.textureSize,
    color: 0xc2d2eb,
    multisample: 0,
    shader,
  });
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0, -110);
  mesh.frustumCulled = false;
  const u = (mesh.material as THREE.ShaderMaterial).uniforms;
  return {
    mesh,
    update(t, camera) {
      u.uTime.value = t;
      u.uAmp.value = amp;
      u.uCameraPos.value.copy(camera.position);
    },
    dispose() {
      mesh.dispose();
      geometry.dispose();
    },
  };
}
