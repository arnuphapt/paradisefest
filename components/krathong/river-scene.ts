// Night river: Gerstner water with planar reflection, sky, riverside backdrop, sky lanterns,
// fireflies and floating krathongs. Scene/camera/bloom setup adapted from loykrathong-live/src/main.js
// (live/TikTok/actor/pier code removed, camera made responsive).
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { RiverEntry } from "@/lib/krathong";
import { createKit } from "./kit";
import { createWater, flow, setWaveAmp, waveHeight, waveNormal } from "./water";

export interface RiverItem {
  id: string;
  entry: RiverEntry;
  own?: boolean;
}

export interface RiverScene {
  setItems(items: RiverItem[]): void;
  dispose(): void;
}

interface Floater {
  id: string;
  entry: RiverEntry;
  own: boolean;
  group: THREE.Group;
  x: number;
  z: number;
  yaw: number;
  spin: number;
  tilt: THREE.Quaternion;
  scale: number;
}

const FOG_COLOR = new THREE.Color(0.045, 0.06, 0.15);
const FOG_NEAR = 60;
const FOG_FAR = 240;
const UP = new THREE.Vector3(0, 1, 0);
const Z_FAR = -20;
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

function createHalo() {
  const geo = new THREE.CircleGeometry(1.25, 32);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uPulse: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uPulse; varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float ring = exp(-pow((d - 0.78) * 7.0, 2.0)) * 0.55 + exp(-d * d * 5.0) * 0.35;
        gl_FragColor = vec4(vec3(1.0, 0.68, 0.3) * ring * uPulse, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  return { geo, mat };
}

function makeLabel(overlay: HTMLElement, cls: string) {
  const el = document.createElement("div");
  el.className = `kr-label ${cls}`;
  el.hidden = true;
  const name = document.createElement("strong");
  const wish = document.createElement("span");
  el.append(name, wish);
  overlay.append(el);
  return { el, name, wish };
}

export function createRiver(canvas: HTMLCanvasElement, overlay: HTMLElement, opts: { reducedMotion: boolean; onLost: () => void }): RiverScene {
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG_COLOR, FOG_NEAR, FOG_FAR);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 600);
  camera.position.set(0, 1.9, 7.5);
  const LOOK = new THREE.Vector3(0, 3.3, -30);
  camera.lookAt(LOOK);

  const composerTarget = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, composerTarget);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.32, 0.45, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  setWaveAmp(opts.reducedMotion ? 0.45 : 1);
  const timeScale = opts.reducedMotion ? 0.4 : 1;

  const sky = createSky();
  scene.add(sky.mesh);
  const moon = createMoon();
  scene.add(moon.mesh);

  const backdropTex = new THREE.TextureLoader().load("/krathong/riverside.webp");
  backdropTex.colorSpace = THREE.SRGBColorSpace;
  backdropTex.anisotropy = 4;
  const backdropGeo = new THREE.PlaneGeometry(190, 47.5);
  const backdropMat = new THREE.MeshBasicMaterial({ map: backdropTex, transparent: true, depthWrite: false, fog: false, color: 0xaebbe0 });
  const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
  backdrop.position.set(22, 22.5, -120);
  backdrop.renderOrder = -4;
  scene.add(backdrop);

  const lanterns = createGlowPoints("lantern", mobile ? 14 : 28, 0.012);
  const fireflies = createGlowPoints("firefly", mobile ? 24 : 50, 0);
  scene.add(lanterns.points, fireflies.points);

  const water = createWater({ moonDir: MOON_DIR, fogColor: FOG_COLOR, fogNear: FOG_NEAR, fogFar: FOG_FAR, textureSize: mobile ? 512 : 1024 });
  scene.add(water.mesh);

  scene.add(new THREE.HemisphereLight(0x2d4075, 0x2a1a10, 1.5));
  const moonLight = new THREE.DirectionalLight(0x93b2ff, 1.9);
  moonLight.position.copy(MOON_DIR).multiplyScalar(60);
  scene.add(moonLight);

  const kit = createKit();
  const halo = createHalo();
  const floaters = new Map<string, Floater>();
  const OWN_CANDLE = 9;
  let ownLight: THREE.PointLight | null = null;

  const ownLabel = makeLabel(overlay, "kr-label--own");
  const tipLabel = makeLabel(overlay, "");
  let tip: { id: string; until: number } | null = null;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    let dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
    dpr = Math.min(dpr, Math.sqrt(2_400_000 / (w * h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    const aspect = w / h;
    camera.aspect = aspect;
    // widen the vertical fov on tall (phone) screens, capped so perspective stays natural
    camera.fov = Math.min(62, Math.max(46, (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(36)) / aspect) * 180) / Math.PI));
    camera.updateProjectionMatrix();
    const uScale = (h * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    lanterns.mat.uniforms.uScale.value = uScale;
    fireflies.mat.uniforms.uScale.value = uScale;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const lost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  function spawn(f: Floater, first: boolean) {
    if (f.own) {
      f.x = 0;
      f.z = 0.6;
    } else if (first) {
      f.z = -1 - Math.random() * 15;
      f.x = (Math.random() * 2 - 1) * (2.5 + -f.z * 0.55);
    } else {
      f.z = 0.5 + Math.random() * 1.5;
      f.x = (Math.random() * 2 - 1) * 3.5;
    }
  }

  const pointer = { x: 0, y: 0 };
  const proj = new THREE.Vector3();
  function screenOf(f: Floater, lift: number, out: { x: number; y: number }) {
    proj.set(f.x, lift, f.z).project(camera);
    out.x = (proj.x * 0.5 + 0.5) * canvas.clientWidth;
    out.y = (-proj.y * 0.5 + 0.5) * canvas.clientHeight;
    return proj.z < 1;
  }

  const onClick = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    const cx = e.clientX - r.left;
    const cy = e.clientY - r.top;
    let best: Floater | null = null;
    let bestD = 56;
    for (const f of floaters.values()) {
      if (f.own || !f.entry.name || !screenOf(f, 0.2, pointer)) continue;
      const d = Math.hypot(pointer.x - cx, pointer.y - cy);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    tip = best ? { id: best.id, until: performance.now() + 5000 } : null;
  };
  canvas.addEventListener("click", onClick);

  function setItems(items: RiverItem[]) {
    const keep = new Set(items.map((i) => i.id));
    for (const [id, f] of floaters) {
      if (keep.has(id)) continue;
      scene.remove(f.group);
      kit.disposeMerged(f.group);
      floaters.delete(id);
    }
    for (const item of items) {
      const old = floaters.get(item.id);
      if (old && old.entry === item.entry && old.own === !!item.own) continue;
      if (old) {
        scene.remove(old.group);
        kit.disposeMerged(old.group);
      }
      const group = kit.buildKrathong(item.entry.payload);
      const own = !!item.own;
      const f: Floater = {
        id: item.id,
        entry: item.entry,
        own,
        group,
        x: old?.x ?? 0,
        z: old?.z ?? 0,
        yaw: old?.yaw ?? Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.12,
        tilt: old?.tilt ?? new THREE.Quaternion(),
        scale: own ? 0.85 : 0.55,
      };
      if (!old) spawn(f, true);
      group.scale.setScalar(f.scale);
      if (own) {
        const h = new THREE.Mesh(halo.geo, halo.mat);
        h.position.y = 0.04;
        group.add(h);
        // the own krathong's candle warms its leaves and the water around it
        const light = new THREE.PointLight(0xffa050, OWN_CANDLE, 5, 1.6);
        light.position.y = 0.7;
        group.add(light);
        ownLight = light;
      }
      scene.add(group);
      floaters.set(item.id, f);
    }
  }

  const tmpN = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const yawQ = new THREE.Quaternion();
  const cur = { x: 0, z: 0 };
  const lab = { x: 0, y: 0 };
  let simT = 20;
  let last = performance.now();
  let raf = 0;

  function place(label: ReturnType<typeof makeLabel>, f: Floater | undefined, withWish: boolean) {
    if (!f || !screenOf(f, 0.95 * f.scale + 0.3, lab)) {
      label.el.hidden = true;
      return;
    }
    if (label.el.hidden) {
      label.el.hidden = false;
    }
    if (label.name.textContent !== f.entry.name) label.name.textContent = f.entry.name;
    const wish = withWish || f.entry.wish ? f.entry.wish : "";
    if (label.wish.textContent !== wish) label.wish.textContent = wish;
    label.el.style.transform = `translate(${lab.x.toFixed(1)}px, ${lab.y.toFixed(1)}px) translate(-50%, -100%)`;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (simT += dt * timeScale);

    camera.position.x = opts.reducedMotion ? 0 : Math.sin(t * 0.09) * 0.35;
    camera.lookAt(LOOK);
    sky.mat.uniforms.uTime.value = t;
    lanterns.mat.uniforms.uTime.value = t;
    fireflies.mat.uniforms.uTime.value = t;
    water.update(t, camera);
    if (!opts.reducedMotion) {
      const k = kit.flicker(t);
      if (ownLight) ownLight.intensity = OWN_CANDLE * k;
    }
    halo.mat.uniforms.uPulse.value = opts.reducedMotion ? 0.85 : 0.8 + 0.2 * Math.sin(t * 1.6);

    for (const f of floaters.values()) {
      flow(f.x, f.z, t, cur);
      f.x += cur.x * dt * timeScale;
      f.z += cur.z * dt * timeScale;
      if (f.z < Z_FAR) spawn(f, false);
      f.yaw += f.spin * dt * timeScale;
      waveNormal(f.x, f.z, t, tmpN);
      tmpQ.setFromUnitVectors(UP, tmpN);
      f.tilt.slerp(tmpQ, 1 - Math.exp(-dt * 4));
      yawQ.setFromAxisAngle(UP, f.yaw);
      f.group.quaternion.copy(f.tilt).multiply(yawQ);
      f.group.position.set(f.x, waveHeight(f.x, f.z, t) - 0.07 * f.scale, f.z);
    }

    const own = [...floaters.values()].find((f) => f.own);
    place(ownLabel, own, true);
    if (tip && performance.now() > tip.until) tip = null;
    place(tipLabel, tip ? floaters.get(tip.id) : undefined, false);

    composer.render(dt);
  }
  raf = requestAnimationFrame(frame);

  return {
    setItems,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("click", onClick);
      for (const f of floaters.values()) kit.disposeMerged(f.group);
      floaters.clear();
      kit.dispose();
      halo.geo.dispose();
      halo.mat.dispose();
      water.dispose();
      sky.dispose();
      moon.dispose();
      lanterns.dispose();
      fireflies.dispose();
      backdropGeo.dispose();
      backdropMat.dispose();
      backdropTex.dispose();
      composer.dispose();
      composerTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      ownLabel.el.remove();
      tipLabel.el.remove();
    },
  };
}
