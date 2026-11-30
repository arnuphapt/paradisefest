// Night river: Gerstner water with planar reflection, sky, riverside backdrop, sky lanterns,
// fireflies and floating krathongs. Scene/camera/bloom setup adapted from loykrathong-live/src/main.js
// (live/TikTok/actor/pier code removed, camera made responsive).
import * as THREE from "three";
import type { RiverEntry } from "@/lib/krathong";
import { createKit } from "./kit";
import { createBloomComposer, createRiverEnv } from "./river-env";
import { flow, waveHeight, waveNormal } from "./water";

export interface RiverItem {
  id: string;
  entry: RiverEntry;
  own?: boolean;
}

export interface RiverScene {
  setItems(items: RiverItem[]): void;
  /** Resolves once shaders are compiled; nothing is drawn before that. */
  warmup(): Promise<void>;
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

const UP = new THREE.Vector3(0, 1, 0);
const Z_FAR = -20;
const INTRO_MS = 2600;
// intro start: camera sits up-and-back from the own krathong, looking at its deck (editor-like framing)
const INTRO_OFFSET = new THREE.Vector3(0.5, 2.6, 3.4);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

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

export function createRiver(canvas: HTMLCanvasElement, overlay: HTMLElement, opts: { reducedMotion: boolean; intro?: boolean; onLost: () => void }): RiverScene {
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 600);
  camera.position.set(0, 1.9, 7.5);
  const LOOK = new THREE.Vector3(0, 3.3, -30);
  camera.lookAt(LOOK);

  const composer = createBloomComposer(renderer, scene, camera);
  const env = createRiverEnv(renderer, scene, { mobile, reducedMotion: opts.reducedMotion });
  const timeScale = env.timeScale;

  const kit = createKit({ river: true });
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
    composer.resize(w, h, dpr);
    const aspect = w / h;
    camera.aspect = aspect;
    // widen the vertical fov on tall (phone) screens, capped so perspective stays natural
    camera.fov = Math.min(62, Math.max(46, (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(36)) / aspect) * 180) / Math.PI));
    camera.updateProjectionMatrix();
    env.setPointScale(camera, h * dpr);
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

  let introOn = !!opts.intro && !opts.reducedMotion;
  let introStart: number | undefined;
  const introPos = new THREE.Vector3();
  const introLook = new THREE.Vector3();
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

  // compile every shader off the main thread before the first draw, so mounting the scene doesn't freeze
  // the page (the first synchronous compile took >1 s); frames are skipped until it is done
  let warm = false;
  const warmup = () =>
    renderer
      .compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        warm = true;
      });
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (simT += dt * timeScale);

    camera.position.set(opts.reducedMotion ? 0 : Math.sin(t * 0.09) * 0.35, 1.9, 7.5);
    camera.lookAt(LOOK);
    // zoom-out intro: ease from a close framing on the own krathong to the river camera
    const own0 = introOn ? [...floaters.values()].find((f) => f.own) : undefined;
    if (own0 && warm) {
      introStart ??= now; // the intro clock starts with the first drawn frame
      const k = Math.min((now - introStart) / INTRO_MS, 1);
      if (k >= 1) introOn = false;
      const e = easeInOut(k);
      introLook.set(own0.x, 0.35, own0.z);
      introPos.copy(introLook).add(INTRO_OFFSET);
      camera.position.lerpVectors(introPos, camera.position, e);
      introLook.lerp(LOOK, e);
      camera.lookAt(introLook);
    }
    env.update(t, camera);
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

    if (warm) composer.render(dt);
  }
  raf = requestAnimationFrame(frame);

  return {
    setItems,
    warmup,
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
      env.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      ownLabel.el.remove();
      tipLabel.el.remove();
    },
  };
}
