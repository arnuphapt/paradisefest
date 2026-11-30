// Shared night-river environment: sky, moon, riverside backdrop, sky lanterns, fireflies, Gerstner
// water with planar reflection, fog, moon/hemisphere lights and the room IBL. Used by the decorate
// step (editor-scene) and the river step (river-scene) so both show the same place.
// Adapted from loykrathong-live/src/main.js.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createWater, setWaveAmp, waveHeight, waveNormal } from "./water";

const FOG_COLOR = new THREE.Color(0.045, 0.06, 0.15);
const FOG_NEAR = 60;
const FOG_FAR = 240;
const MOON_DIR = new THREE.Vector3(0.3, 0.34, -0.9).normalize();

function createSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMoonDir: { value: MOON_DIR },
      uZenith: { value: new THREE.Color(0.012, 0.025, 0.1) },
      uMid: { value: new THREE.Color(0.022, 0.042, 0.15) },
      uHorizon: { value: FOG_COLOR.clone() },
      uBand: { value: new THREE.Color(0.06, 0.08, 0.2) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uMoonDir; uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uBand;
      varying vec3 vDir;
      float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      vec3 hash33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash13(vec3(i, 7.0)), hash13(vec3(i + vec2(1.0, 0.0), 7.0)), u.x), mix(hash13(vec3(i + vec2(0.0, 1.0), 7.0)), hash13(vec3(i + vec2(1.0, 1.0), 7.0)), u.x), u.y);
      }
      float cloudFbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
      float starLayer(vec3 dir, float scale, float density, float size, float speed) {
        vec3 p = dir * scale; vec3 id = floor(p); vec3 f = fract(p) - 0.5; vec3 rnd = hash33(id);
        float on = step(density, rnd.x); float d = length(f - (rnd - 0.5) * 0.55);
        return on * smoothstep(size, size * 0.12, d) * (0.62 + 0.38 * sin(rnd.y * 6.2831853 + uTime * (speed + rnd.z * 1.4)));
      }
      void main() {
        vec3 dir = normalize(vDir);
        float elev = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, elev));
        col = mix(col, uZenith, smoothstep(0.18, 0.65, elev));
        col = mix(col, uBand, exp(-elev * 13.0) * smoothstep(-0.02, 0.04, elev) * 0.65);
        col += vec3(0.06, 0.032, 0.014) * exp(-elev * 22.0) * smoothstep(-0.02, 0.02, elev);
        float moonCos = max(dot(dir, normalize(uMoonDir)), 0.0);
        col += vec3(0.035, 0.048, 0.095) * pow(moonCos, 12.0) * 0.45;
        float starMask = smoothstep(0.05, 0.24, elev) * (1.0 - smoothstep(0.995, 0.998, moonCos));
        col += (starLayer(dir, 145.0, 0.945, 0.105, 1.3) * vec3(0.75, 0.82, 0.98) * 0.58 + starLayer(dir + vec3(7.3, -4.1, 2.9), 230.0, 0.925, 0.09, 2.1) * vec3(0.92, 0.86, 0.74) * 0.38) * starMask;
        vec2 cp = dir.xz / (dir.y + 0.12) * 1.6 + vec2(uTime * 0.012, uTime * 0.004);
        float density = smoothstep(0.5, 0.78, cloudFbm(cp)) * smoothstep(0.03, 0.18, elev) * (1.0 - smoothstep(0.75, 0.95, elev));
        col = mix(col, mix(vec3(0.02, 0.028, 0.06), vec3(0.16, 0.17, 0.22), pow(moonCos, 6.0)), density * 0.75);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const geo = new THREE.SphereGeometry(460, 32, 20);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -20;
  return { mesh, mat, dispose: () => (geo.dispose(), mat.dispose()) };
}

function createMoon() {
  const geo = new THREE.PlaneGeometry(70, 70);
  const mat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float disc = smoothstep(0.2, 0.185, d);
        float halo = exp(-d * d * 14.0) * 0.25;
        vec3 col = vec3(1.5, 1.38, 1.12) * disc * (0.86 + 0.14 * smoothstep(0.2, 0.0, abs(vUv.y - 0.55))) + vec3(0.45, 0.55, 0.85) * halo;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -19;
  mesh.position.copy(MOON_DIR).multiplyScalar(350);
  mesh.lookAt(0, 2, 8);
  return { mesh, dispose: () => (geo.dispose(), mat.dispose()) };
}

/** Rising sky lanterns (khom loi) and blinking fireflies: all motion lives in the vertex shader. */
function createGlowPoints(kind: "lantern" | "firefly", count: number, speed: number) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const lantern = kind === "lantern";
    pos[i * 3] = lantern ? (Math.random() * 2 - 1) * 70 : (Math.random() * 2 - 1) * 5;
    pos[i * 3 + 1] = lantern ? 4 + Math.random() * 6 : 0.4 + Math.random() * 2;
    pos[i * 3 + 2] = lantern ? -55 - Math.random() * 40 : -9 + Math.random() * 11;
    seed[i] = Math.random() * 100;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 800 } },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float uTime; uniform float uScale; varying float vA; varying float vBlink;
      void main() {
        vec3 p = position;
        float size;
        ${
          kind === "lantern"
            ? `float life = fract(seed * 0.173 + uTime * ${speed.toFixed(4)});
               p.y += life * 46.0; p.x += sin(uTime * 0.2 + seed) * 1.5 + life * 4.0;
               vA = smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.72, 1.0, life)); vBlink = 1.0; size = 2.4;`
            : `float t = uTime * 0.35 + seed;
               p += vec3(sin(t * 1.3) * 0.6, sin(t * 2.1) * 0.25, cos(t * 0.9) * 0.6);
               vA = 1.0; vBlink = pow(max(sin(uTime * (0.8 + fract(seed) * 1.2) + seed * 3.0), 0.0), 3.0); size = 0.13;`
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vBlink;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c) * 2.0;
        ${
          kind === "lantern"
            ? `float core = smoothstep(0.34, 0.2, max(abs(c.x) * 1.5, abs(c.y) * 1.1) * 2.0);
               float glow = exp(-d * d * 3.5) * step(d, 1.0);
               gl_FragColor = vec4(vec3(1.0, 0.62, 0.24) * (glow * 0.9 + core * 2.2) * vA, 1.0);`
            : `float glow = exp(-d * d * 4.0) * step(d, 1.0);
               gl_FragColor = vec4(vec3(1.0, 0.85, 0.35) * glow * (0.15 + vBlink * 2.2) * vA, 1.0);`
        }
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, mat, dispose: () => (geo.dispose(), mat.dispose()) };
}

/** A few fallen leaves floating on the water: flat textured cards that ride the swell and turn slowly. */
function createLeaves() {
  const loader = new THREE.TextureLoader();
  const texes = ["leaf-gold", "leaf-green", "leaf-yellow"].map((n) => {
    const t = loader.load(`/krathong/${n}.webp`);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  const mats = texes.map((map) => new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.55 }));
  const geo = new THREE.PlaneGeometry(1, 0.5);
  geo.rotateX(-Math.PI / 2);
  const group = new THREE.Group();
  // ring around the editor krathong (origin) and spread toward the far bank for the river view
  const spots = [
    [-1.9, -0.6], [1.7, -1.4], [-1.2, 1.5], [2.3, 0.9], [-3.2, -2.6], [0.6, -3.1],
    [3.6, -3.8], [-2.4, -5.2], [1.4, -6.4], [-4.6, 0.4], [4.4, -1.6], [-0.4, 2.6],
  ];
  const leaves = spots.map(([x, z], i) => {
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    m.scale.setScalar(0.45 + ((i * 37) % 10) / 40);
    group.add(m);
    return { m, x, z, yaw: i * 1.9, spin: (i % 2 ? 1 : -1) * (0.04 + (i % 3) * 0.02) };
  });
  const n = new THREE.Vector3();
  const tiltQ = new THREE.Quaternion();
  const yawQ = new THREE.Quaternion();
  const UP = new THREE.Vector3(0, 1, 0);
  return {
    group,
    update(t: number) {
      for (const l of leaves) {
        waveNormal(l.x, l.z, t, n);
        tiltQ.setFromUnitVectors(UP, n);
        l.m.quaternion.copy(tiltQ).multiply(yawQ.setFromAxisAngle(UP, l.yaw + t * l.spin));
        l.m.position.set(l.x, waveHeight(l.x, l.z, t) + 0.01, l.z);
      }
    },
    dispose() {
      geo.dispose();
      for (const m of mats) m.dispose();
      for (const t of texes) t.dispose();
    },
  };
}

export function createRiverEnv(renderer: THREE.WebGLRenderer, scene: THREE.Scene, opts: { mobile: boolean; reducedMotion: boolean }) {
  setWaveAmp(opts.reducedMotion ? 0.45 : 1);
  const timeScale = opts.reducedMotion ? 0.4 : 1;
  scene.fog = new THREE.Fog(FOG_COLOR, FOG_NEAR, FOG_FAR);

  const sky = createSky();
  const moon = createMoon();
  scene.add(sky.mesh, moon.mesh);

  const backdropTex = new THREE.TextureLoader().load("/krathong/riverside.webp");
  backdropTex.colorSpace = THREE.SRGBColorSpace;
  backdropTex.anisotropy = 4;
  const backdropGeo = new THREE.PlaneGeometry(240, 60); // wide enough for the full-bleed scene (aspect up to ~2.2)
  const backdropMat = new THREE.MeshBasicMaterial({ map: backdropTex, transparent: true, depthWrite: false, fog: false, color: 0xaebbe0 });
  const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
  backdrop.position.set(0, 28.75, -120);
  backdrop.renderOrder = -4;
  scene.add(backdrop);

  const lanterns = createGlowPoints("lantern", opts.mobile ? 14 : 28, 0.012);
  const fireflies = createGlowPoints("firefly", opts.mobile ? 10 : 18, 0);
  scene.add(lanterns.points, fireflies.points);

  const water = createWater({ moonDir: MOON_DIR, fogColor: FOG_COLOR, fogNear: FOG_NEAR, fogFar: FOG_FAR, textureSize: opts.mobile ? 512 : 1024 });
  scene.add(water.mesh);

  const leaves = createLeaves();
  scene.add(leaves.group);

  scene.add(new THREE.HemisphereLight(0x2d4075, 0x2a1a10, 1.5));
  const moonLight = new THREE.DirectionalLight(0x93b2ff, 1.9);
  moonLight.position.copy(MOON_DIR).multiplyScalar(60);
  scene.add(moonLight);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.24;

  return {
    timeScale,
    /** Per frame: advance sky/glow/water to wave time t. */
    update(t: number, camera: THREE.PerspectiveCamera) {
      sky.mat.uniforms.uTime.value = t;
      lanterns.mat.uniforms.uTime.value = t;
      fireflies.mat.uniforms.uTime.value = t;
      water.update(t, camera);
      leaves.update(t);
    },
    /** On resize: point-sprite size follows the camera fov and the drawing-buffer height. */
    setPointScale(camera: THREE.PerspectiveCamera, bufferHeight: number) {
      const uScale = bufferHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      lanterns.mat.uniforms.uScale.value = uScale;
      fireflies.mat.uniforms.uScale.value = uScale;
    },
    dispose() {
      water.dispose();
      leaves.dispose();
      sky.dispose();
      moon.dispose();
      lanterns.dispose();
      fireflies.dispose();
      backdropGeo.dispose();
      backdropMat.dispose();
      backdropTex.dispose();
      envRT.dispose();
    },
  };
}

const HDR_CLAMP = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader:
    "uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = any(isnan(c)) ? vec4(0.0, 0.0, 0.0, 1.0) : clamp(c, 0.0, 64.0); }",
};

/** HDR render target + bloom + tone-map output, shared by both scenes. `samples` > 0 adds MSAA. */
export function createBloomComposer(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, samples = 0) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  // a candle light right against a mesh can overshoot half-float range; bloom then smears the
  // Inf/NaN over the whole frame and it flashes black, so clamp the HDR image before bloom
  composer.addPass(new ShaderPass(HDR_CLAMP));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), 0.32, 0.45, 0.92));
  composer.addPass(new OutputPass());
  return {
    render: (dt: number) => composer.render(dt),
    resize(w: number, h: number, dpr: number) {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
    },
    dispose() {
      composer.dispose();
      target.dispose();
    },
  };
}
