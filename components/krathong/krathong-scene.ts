// The one persistent krathong scene (steps 1-3 of /create/krathong and the reveal page): a single renderer,
// canvas, night river (river-env), kit and camera. Two modes share it:
//   edit  - the viewer's krathong at the origin, close camera; drag empty space spins it, drag a decoration moves
//           it over the base, tap selects, wheel zooms. Other krathongs are hidden.
//   river - the same krathong (scale 0.85, halo + candle) drifts like a floater among everyone else's; camera is the
//           wide river view; tapping another krathong shows its name.
// setMode() only changes a blend value `p` (0 = edit, 1 = river) that the frame loop eases; nothing is rebuilt.
// React owns the item list; this scene only mirrors it.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { LIGHT_KINDS, MAX_RADIUS, YIPENG_LOCATION, defaultYipeng, isFireKind, type KrathongBase, type KrathongItem, type KrathongLocation, type RiverEntry, type YipengConfig } from "@/lib/krathong";
import { createKit } from "./kit";
import { createLighter, LIGHTER_HOT_Y } from "./lighter";
import { createBloomComposer, createRiverEnv } from "./river-env";
import { flow, waveHeight, waveNormal } from "./water";
import { createYipeng } from "./yipeng";

/** edit: decorate (everything unlit). light: same close camera, a lighter lights the fire items. river: everything lit. */
export type SceneMode = "edit" | "light" | "river";

export interface RiverItem {
  id: string;
  entry: RiverEntry;
  own?: boolean;
}

export interface SceneHandlers {
  onSelect(index: number): void;
  onMoveEnd(index: number, x: number, z: number): void;
  /** The lighter just lit item `index`. */
  onLight(index: number): void;
  onLost(): void;
}

export interface KrathongScene {
  setMode(mode: SceneMode): void;
  /** The viewer's own krathong (shown in both modes). */
  setOwn(base: KrathongBase, items: readonly KrathongItem[], selected: number): void;
  /** Indices of lit fire items; only shown in "light" mode (river mode shows everything lit, edit none). */
  setLit(indices: readonly number[]): void;
  /** Everyone else's krathongs (river mode only). */
  setOthers(items: RiverItem[]): void;
  /** Name and wish shown on the label over the own krathong in river mode. */
  setOwnInfo(name: string, wish: string): void;
  /** River camera preset; eases there (instant under reduced motion). */
  setView(view: RiverView): void;
  /** Skyline backdrop for the chosen location. */
  setLocation(location: KrathongLocation): void;
  /** The lamp/lantern shown at Chiang Mai (Yi Peng); the krathong is hidden there. */
  setYipeng(cfg: YipengConfig | null): void;
  /** Resolves once shaders are compiled; nothing is drawn before that. */
  warmup(): Promise<void>;
  dispose(): void;
}

interface Placed {
  item: KrathongItem;
  group: THREE.Group;
  pick: THREE.Mesh;
  /** First glow mesh of the item (the wick/ember the lighter aims at); found once the GLB has loaded. */
  wick?: THREE.Object3D;
}

interface Floater {
  id: string;
  entry: RiverEntry;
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
const TRANSITION_S = 2.6;
const OWN_SCALE = 0.85;
const OTHER_SCALE = 0.55;
const OWN_CANDLE = 9;
const HOLD_S = 0.4; // flame held on a wick this long lights it
const POP_S = 0.28;
const LIFT = 0.32; // lighter plane height above the deck
const easeOutBack = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const KEY_INTENSITY = 2.2;
const RIM_INTENSITY = 0.95;
/** River camera presets: where it sits, where it looks, and extra vertical fov on top of riverFov(). */
export type RiverView = "normal" | "wide" | "high";
const RIVER_VIEWS: Record<RiverView, { pos: THREE.Vector3; look: THREE.Vector3; fov: number }> = {
  normal: { pos: new THREE.Vector3(0, 1.9, 7.5), look: new THREE.Vector3(0, 3.3, -30), fov: 0 },
  wide: { pos: new THREE.Vector3(0, 3.6, 13), look: new THREE.Vector3(0, 3, -30), fov: 12 },
  high: { pos: new THREE.Vector3(0, 10.5, 7.5), look: new THREE.Vector3(0, 0, -5), fov: 4 },
};
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = THREE.MathUtils.lerp;
// a little wider on portrait so the whole krathong fits
const editFov = (aspect: number) => (aspect < 0.9 ? 48 : 38);
// widen the vertical fov on tall (phone) screens, capped so perspective stays natural
const riverFov = (aspect: number) => Math.min(62, Math.max(46, (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(36)) / aspect) * 180) / Math.PI));

function applyShadowFlags(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    const b = mesh.userData.krBucket as string | undefined;
    if (b === "glow" || b === "aura") {
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    } else if (b === "ice") {
      mesh.castShadow = false;
      mesh.receiveShadow = true;
    } else if (b) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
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

export function createKrathongScene(canvas: HTMLCanvasElement, overlay: HTMLElement, opts: { mode: SceneMode; location?: KrathongLocation; handlers: SceneHandlers }): KrathongScene {
  const handlers = opts.handlers;
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // no canvas MSAA: the scene goes through the bloom composer, whose HDR target is multisampled instead
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
  const home = new THREE.Vector3(0.5, 3.8, 4.6);
  camera.position.copy(home);
  const env = createRiverEnv(renderer, scene, { mobile, reducedMotion, location: opts.location });
  const composer = createBloomComposer(renderer, scene, camera, mobile ? 2 : 4);
  const timeScale = env.timeScale;
  const yip = createYipeng(scene);
  let location: KrathongLocation = opts.location ?? "bangkok";
  const yipOn = () => location === YIPENG_LOCATION;
  yip.setActive(yipOn());

  // warm key (soft self-shadows) + golden rim so the krathong reads up close; they follow the own krathong and
  // fade out in river mode, where the moon light and the krathong's own candle do the work
  const rig = new THREE.Group();
  scene.add(rig);
  const key = new THREE.DirectionalLight(0xffe0b2, KEY_INTENSITY);
  key.position.set(2.5, 4, 2.2);
  key.castShadow = true; // never toggled at runtime: a changing shadow-caster count recompiles every shader
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -1.6;
  key.shadow.camera.right = 1.6;
  key.shadow.camera.top = 1.6;
  key.shadow.camera.bottom = -1.6;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 11;
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0002;
  key.shadow.radius = 2.5;
  key.shadow.intensity = 0.65;
  const rim = new THREE.DirectionalLight(0xffd28e, RIM_INTENSITY);
  rim.position.set(-1.5, 2.5, -3.5);
  rig.add(key, key.target, rim, rim.target);

  // the own krathong: everything on it lives under root, which bobs, tilts, spins and (in river mode) drifts
  const root = new THREE.Group();
  scene.add(root);
  const candleLight = new THREE.PointLight(0xffa050, 0, 3, 1.5);
  root.add(candleLight);
  // river mode: the candle warms its leaves and the water around it, plus a glow ring on the water
  const ownLight = new THREE.PointLight(0xffa050, 0, 5, 1.6);
  ownLight.position.y = 0.7;
  root.add(ownLight);
  const halo = createHalo();
  const haloMesh = new THREE.Mesh(halo.geo, halo.mat);
  haloMesh.position.y = 0.04;
  haloMesh.visible = false;
  root.add(haloMesh);

  let baseGroup: THREE.Group | null = null;
  let baseName: KrathongBase | null = null;
  const placed: Placed[] = [];

  let candleBase = 0;
  let ownHasCandle = false; // river: the own candle light only exists when the krathong carries a candle
  let selected = -1;
  let base: KrathongBase = "banana";
  let drag = -1;
  let downAt: { x: number; y: number; hit: boolean } | null = null;
  let ringWanted = false;

  // ---- lit state: the builder shows fire items unlit; only the light step (via the lighter) and river show flames ----
  let lit = new Set<number>();
  const pops = new Map<number, number>(); // item index -> pop start time (s)
  let forceLit = false; // warmup only: show every flame so its shaders compile
  const isLit = (i: number) => forceLit || mode === "river" || (mode === "light" && lit.has(i));

  function updateCandleLight(items: readonly KrathongItem[], nextBase: KrathongBase) {
    ownHasCandle = items.some((it) => LIGHT_KINDS.has(it.kind));
    const candle = items.findIndex((it, i) => LIGHT_KINDS.has(it.kind) && isLit(i));
    candleBase = candle >= 0 ? 2.8 : 0;
    if (candle >= 0) {
      candleLight.position.set(items[candle].x, kit.baseTop(nextBase) + 0.6 * items[candle].scale, items[candle].z);
    }
  }

  /** Toggles visibility only: the flame meshes already exist (hidden), so lighting never builds a material or program. */
  function applyLit() {
    placed.forEach((pl, i) => {
      const on = isLit(i);
      const popping = pops.has(i);
      pl.group.traverse((o) => {
        if (!o.userData.krFx) return;
        o.visible = on;
        if (!popping) o.scale.copy(o.userData.krS as THREE.Vector3);
      });
    });
    updateCandleLight(placed.map((pl) => pl.item), base);
  }

  function refreshLayout() {
    applyShadowFlags(root);
    const y = kit.baseTop(base);
    for (const p of placed) p.group.position.y = y;
    applyLit();
    updateRing();
  }

  const kit = createKit({ onUpdate: refreshLayout });

  const pickGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.5, 8);
  pickGeo.translate(0, 0.25, 0);
  const pickMat = new THREE.MeshBasicMaterial({ visible: false });

  const ringGeo = new THREE.RingGeometry(0.82, 1, 40);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf6d33c, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.renderOrder = 10;
  ring.visible = false;
  root.add(ring);

  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableRotate = false; // dragging empty space spins the krathong instead (see onMove)
  controls.enableDamping = true;
  controls.minDistance = 2.2;
  controls.maxDistance = 6.5;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.5;
  controls.target.set(0, 0.42, 0);
  controls.update();

  // ---- mode state: p eases 0 (edit) <-> 1 (river) ----
  let mode = opts.mode;
  let p = mode === "river" ? 1 : 0;
  let wasEditable = mode === "river"; // opposite of the first frame's value, so touch-action is set once up front
  let sized = false;
  let aspect = 1;
  let dpr = 1;
  let bufferH = 1;
  let lastFov = 0;
  // current river pose, eased toward the chosen preset every frame
  let view: RiverView = "normal";
  const viewPos = RIVER_VIEWS.normal.pos.clone();
  const viewLook = RIVER_VIEWS.normal.look.clone();
  let viewFov = 0;
  // the edit camera pose that river mode eases away from and back to
  const editPos = home.clone();
  const editLook = controls.target.clone();
  const closeUp = () => mode !== "river" && p === 0; // camera is the editor close-up (edit or light)
  const editable = () => mode === "edit" && p === 0; // decorations can be moved / the krathong spun
  const lighting = () => mode === "light" && p === 0;

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane();
  const planeN = new THREE.Vector3();
  const planeP = new THREE.Vector3();
  const hitPt = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const tiltQ = new THREE.Quaternion();
  const tilt = new THREE.Quaternion();
  const yawQ = new THREE.Quaternion();
  let yaw = 0;
  let spin: { x: number; yaw: number } | null = null;

  function setRay(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function updateRing() {
    const pl = placed[selected];
    ringWanted = !!pl;
    if (!pl) return;
    ring.position.set(pl.group.position.x, kit.baseTop(base) + 0.015, pl.group.position.z);
    ring.scale.setScalar(0.13 * pl.item.scale + 0.06);
  }

  // ---- lighter (light mode) ----
  const lighter = createLighter();
  scene.add(lighter.group);
  const lightNdc = new THREE.Vector2();
  let lightIn = false; // pointer is over the canvas (or a finger is down)
  let ignited = false;
  let flameK = 0;
  let sway = 0;
  let lastLx = 0;
  let holdIdx = -1;
  let holdT = 0;
  const lightPos = new THREE.Vector3();
  const hot = new THREE.Vector3();
  const wickW = new THREE.Vector3();
  const scrA = { x: 0, y: 0 };
  const scrB = { x: 0, y: 0 };

  const lightPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    lightNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    lightIn = true;
  };
  const lightDown = (e: PointerEvent) => {
    lightPointer(e);
    ignited = true;
    canvas.setPointerCapture(e.pointerId);
  };
  const lightUp = (e: PointerEvent) => {
    ignited = false;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (e.pointerType !== "mouse") lightIn = false; // no hover on touch: the lighter goes with the finger
  };
  const lightLeave = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !ignited) lightIn = false;
  };

  function lightItem(i: number) {
    if (lit.has(i)) return;
    lit.add(i);
    if (!reducedMotion) pops.set(i, performance.now() / 1000);
    applyLit();
    handlers.onLight(i);
  }

  function lightTick(dt: number, t: number) {
    // the pointer ray meets a plane LIFT above the deck (in world space, since the root bobs)
    ray.setFromCamera(lightNdc, camera);
    if (yipOn()) {
      // Yi Peng: a horizontal plane at the flame's height
      planeN.copy(UP);
      plane.setFromNormalAndCoplanarPoint(planeN, yip.wickWorld(planeP));
      if (ray.ray.intersectPlane(plane, hitPt)) lightPos.copy(hitPt);
    } else {
      root.updateMatrixWorld();
      planeN.copy(UP).transformDirection(root.matrixWorld);
      planeP.set(0, kit.baseTop(base) + LIFT, 0).applyMatrix4(root.matrixWorld);
      plane.setFromNormalAndCoplanarPoint(planeN, planeP);
      if (ray.ray.intersectPlane(plane, hitPt)) {
        root.worldToLocal(hitPt);
        const r = Math.hypot(hitPt.x, hitPt.z);
        const k = r > MAX_RADIUS + 0.5 ? (MAX_RADIUS + 0.5) / r : 1;
        hitPt.x *= k;
        hitPt.z *= k;
        lightPos.copy(hitPt);
        root.localToWorld(lightPos);
      }
    }
    const vx = (lightPos.x - lastLx) / Math.max(dt, 1e-3);
    lastLx = lightPos.x;
    sway += (THREE.MathUtils.clamp(vx * 0.5, -0.35, 0.35) - sway) * (1 - Math.exp(-dt * 8));
    lighter.group.position.copy(lightPos);
    lighter.group.rotation.set(0.15, 0, 0.5 - sway);
    lighter.group.updateMatrixWorld(true);

    const target = ignited ? 1 : 0;
    flameK = reducedMotion ? target : flameK + (target - flameK) * (1 - Math.exp(-dt * 25));
    lighter.setFlame(flameK, t, !reducedMotion);

    // hold the flame near an unlit wick: screen-space proximity plus a loose 3D guard against the plane's depth
    let best = -1;
    if (ignited && flameK > 0.5) {
      hot.set(0, LIGHTER_HOT_Y, 0);
      lighter.group.localToWorld(hot);
      screenOf(hot.x, hot.y, hot.z, scrA);
      let bestD = Math.max(26, canvas.clientHeight * 0.06);
      if (yipOn()) {
        if (!lit.has(0) && yip.hasOwn()) {
          yip.wickWorld(wickW);
          if (wickW.distanceTo(hot) <= 0.55 && screenOf(wickW.x, wickW.y, wickW.z, scrB) && Math.hypot(scrA.x - scrB.x, scrA.y - scrB.y) < bestD) best = 0;
        }
      } else placed.forEach((pl, i) => {
        if (lit.has(i) || !isFireKind(pl.item.kind)) return;
        if (!pl.wick) {
          pl.group.traverse((o) => {
            if (!pl.wick && o.userData.krFx && o.userData.krBucket === "glow") pl.wick = o;
          });
        }
        if (!pl.wick) return;
        pl.wick.getWorldPosition(wickW);
        if (wickW.distanceTo(hot) > 0.55 || !screenOf(wickW.x, wickW.y, wickW.z, scrB)) return;
        const d = Math.hypot(scrA.x - scrB.x, scrA.y - scrB.y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
    }
    if (best !== holdIdx) {
      holdIdx = best;
      holdT = 0;
    } else if (best >= 0) {
      holdT += dt;
      if (holdT >= HOLD_S) {
        holdIdx = -1;
        holdT = 0;
        lightItem(best);
      }
    }
  }

  const onDown = (e: PointerEvent) => {
    if (lighting()) {
      lightDown(e);
      return;
    }
    if (!editable()) return;
    setRay(e);
    const hit = ray.intersectObjects(placed.map((pl) => pl.pick), false)[0];
    downAt = { x: e.clientX, y: e.clientY, hit: !!hit };
    if (!hit) {
      spin = { x: e.clientX, yaw };
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    // grabbed a decoration: keep OrbitControls out of this gesture
    e.stopImmediatePropagation();
    drag = placed.findIndex((pl) => pl.pick === hit.object);
    selected = drag;
    handlers.onSelect(drag);
    updateRing();
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (lighting()) {
      lightPointer(e);
      return;
    }
    if (spin) {
      yaw = spin.yaw + (e.clientX - spin.x) * 0.01;
      return;
    }
    if (drag < 0) return;
    setRay(e);
    const y = kit.baseTop(base);
    // the deck plane follows the bobbing root: intersect in world space, then read the hit in root space
    root.updateMatrixWorld();
    planeN.copy(UP).transformDirection(root.matrixWorld);
    planeP.set(0, y, 0).applyMatrix4(root.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(planeN, planeP);
    if (!ray.ray.intersectPlane(plane, hitPt)) return;
    root.worldToLocal(hitPt);
    const r = Math.hypot(hitPt.x, hitPt.z);
    const k = r > MAX_RADIUS ? MAX_RADIUS / r : 1;
    placed[drag].group.position.set(hitPt.x * k, y, hitPt.z * k);
    updateRing();
  };
  const onUp = (e: PointerEvent) => {
    if (ignited) lightUp(e);
    if (spin) {
      spin = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    }
    if (drag >= 0) {
      const g = placed[drag].group;
      handlers.onMoveEnd(drag, g.position.x, g.position.z);
      drag = -1;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    } else if (downAt && !downAt.hit && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 5) {
      selected = -1;
      handlers.onSelect(-1);
      updateRing();
    }
    downAt = null;
  };
  // capture phase: runs before OrbitControls' own (bubble) pointerdown on the same element
  canvas.addEventListener("pointerdown", onDown, { capture: true });
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", lightLeave);
  const lost = (e: Event) => {
    e.preventDefault();
    handlers.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  // ---- others (river mode) ----
  const floaters = new Map<string, Floater>();
  const ownLabel = makeLabel(overlay, "kr-label--own");
  const tipLabel = makeLabel(overlay, "");
  let ownInfo = { name: "", wish: "" };
  let tip: { id: string; until: number } | null = null;

  const proj = new THREE.Vector3();
  const yipLab = new THREE.Vector3();
  const pointer = { x: 0, y: 0 };
  function screenOf(x: number, y: number, z: number, out: { x: number; y: number }) {
    proj.set(x, y, z).project(camera);
    out.x = (proj.x * 0.5 + 0.5) * canvas.clientWidth;
    out.y = (-proj.y * 0.5 + 0.5) * canvas.clientHeight;
    return proj.z < 1;
  }

  const onClick = (e: MouseEvent) => {
    if (mode !== "river" || p < 1) return;
    const r = canvas.getBoundingClientRect();
    const cx = e.clientX - r.left;
    const cy = e.clientY - r.top;
    let best: Floater | null = null;
    let bestD = 56;
    for (const f of floaters.values()) {
      if (!f.entry.name || !screenOf(f.x, 0.2, f.z, pointer)) continue;
      const d = Math.hypot(pointer.x - cx, pointer.y - cy);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    tip = best ? { id: best.id, until: performance.now() + 5000 } : null;
  };
  canvas.addEventListener("click", onClick);

  function spawn(f: { x: number; z: number }, first: boolean) {
    if (first) {
      f.z = -1 - Math.random() * 15;
      f.x = (Math.random() * 2 - 1) * (2.5 + -f.z * 0.55);
    } else {
      f.z = 0.5 + Math.random() * 1.5;
      f.x = (Math.random() * 2 - 1) * 3.5;
    }
  }

  let lastOthers: RiverItem[] = [];
  /** At Chiang Mai the others are lamps on the courtyard and lanterns in the sky instead of krathongs on the river. */
  function applyOthers() {
    const list = lastOthers.filter((i) => !i.own);
    const yo = yipOn();
    syncFloaters(yo ? [] : lastOthers);
    yip.setOthers(
      yo ? list.map((it, i) => ({ id: it.id, cfg: it.entry.payload.yipeng ?? defaultYipeng(i % 2 ? "khomloi" : "prathip") })) : []
    );
  }
  function setOthers(items: RiverItem[]) {
    lastOthers = items;
    applyOthers();
  }

  function syncFloaters(items: RiverItem[]) {
    const list = items.filter((i) => !i.own);
    const keep = new Set(list.map((i) => i.id));
    for (const [id, f] of floaters) {
      if (keep.has(id)) continue;
      scene.remove(f.group);
      kit.disposeMerged(f.group);
      floaters.delete(id);
    }
    for (const item of list) {
      const old = floaters.get(item.id);
      if (old && old.entry === item.entry) continue;
      if (old) {
        scene.remove(old.group);
        kit.disposeMerged(old.group);
      }
      const group = kit.buildKrathong(item.entry.payload);
      const f: Floater = {
        id: item.id,
        entry: item.entry,
        group,
        x: old?.x ?? 0,
        z: old?.z ?? 0,
        yaw: old?.yaw ?? Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.12,
        tilt: old?.tilt ?? new THREE.Quaternion(),
        scale: OTHER_SCALE,
      };
      if (!old) spawn(f, true);
      group.visible = p > 0;
      group.scale.setScalar(f.scale * easeInOut(p));
      scene.add(group);
      floaters.set(item.id, f);
    }
  }

  // ---- own krathong (editable) ----
  function setOwn(nextBase: KrathongBase, items: readonly KrathongItem[], sel: number) {
    if (nextBase !== baseName) {
      if (baseGroup) root.remove(baseGroup);
      baseGroup = kit.baseGroup(nextBase);
      applyShadowFlags(baseGroup);
      root.add(baseGroup);
      baseName = nextBase;
      base = nextBase;
      for (const pl of placed) root.remove(pl.group);
      placed.length = 0;
    }
    // reuse groups whose item object is unchanged; rebuild the rest
    const next: Placed[] = items.map((item, i) => {
      const old = placed[i];
      if (old && old.item === item) return old;
      if (old) root.remove(old.group);
      const group = kit.itemGroup(item, nextBase);
      applyShadowFlags(group);
      const pick = new THREE.Mesh(pickGeo, pickMat);
      group.add(pick);
      root.add(group);
      return { item, group, pick };
    });
    for (let i = items.length; i < placed.length; i++) root.remove(placed[i].group);
    placed.length = 0;
    placed.push(...next);
    selected = sel;
    applyLit();
    updateRing();
  }

  function setLit(indices: readonly number[]) {
    const next = new Set(indices);
    for (const i of next) if (!lit.has(i) && !reducedMotion) pops.set(i, performance.now() / 1000);
    lit = next;
    applyLit();
  }

  function setMode(next: SceneMode) {
    if (next === mode) return;
    ignited = false;
    lightIn = false;
    holdIdx = -1;
    holdT = 0;
    // leaving the edit view: remember where the camera is so river mode eases away from it (and back to it)
    if (next === "river" && p === 0) {
      editPos.copy(camera.position);
      editLook.copy(controls.target);
    }
    mode = next;
    if (reducedMotion) p = next === "river" ? 1 : 0;
    applyLit();
  }

  // ---- size ----
  function applyFov(e: number) {
    const fov = lerp(editFov(aspect), riverFov(aspect) + viewFov, e);
    if (Math.abs(fov - lastFov) < 1e-4) return;
    lastFov = fov;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    env.setPointScale(camera, bufferH);
  }
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
    dpr = Math.min(dpr, Math.sqrt(2_400_000 / (w * h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.resize(w, h, dpr);
    aspect = w / h;
    bufferH = h * dpr;
    camera.aspect = aspect;
    if (!sized) {
      sized = true;
      if (aspect < 0.9) home.multiplyScalar(1.3);
      editPos.copy(home);
      if (mode === "edit") {
        camera.position.copy(home);
        controls.update();
      }
    }
    lastFov = 0;
    applyFov(easeInOut(p));
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // ---- frame ----
  const timer = new THREE.Timer();
  timer.connect(document);
  const curFlow = { x: 0, z: 0 };
  const lab = { x: 0, y: 0 };
  const lookNow = new THREE.Vector3();
  const riverPos = new THREE.Vector3();
  // own krathong's river-side position: it starts at (0, 0.6) and drifts with the current while p > 0
  const ownF = { x: 0, z: 0.6, spin: (Math.random() - 0.5) * 0.12 };
  let forceVisible = false;

  function place(label: ReturnType<typeof makeLabel>, x: number, y: number, z: number, entry: { name: string; wish: string } | null, showWish: boolean) {
    if (!entry || !screenOf(x, y, z, lab)) {
      label.el.hidden = true;
      return;
    }
    if (label.el.hidden) label.el.hidden = false;
    if (label.name.textContent !== entry.name) label.name.textContent = entry.name;
    const wish = showWish || entry.wish ? entry.wish : "";
    if (label.wish.textContent !== wish) label.wish.textContent = wish;
    label.el.style.transform = `translate(${lab.x.toFixed(1)}px, ${lab.y.toFixed(1)}px) translate(-50%, -100%)`;
  }

  // compile every shader (with every river-only object visible) off the main thread before the first draw, so
  // mounting the scene doesn't freeze the page; frames are skipped until it is done
  let warm = false;
  const warmup = () => {
    forceVisible = true;
    forceLit = true;
    yip.setForce(true);
    applyLit();
    lighter.setFlame(1, 0, false); // so the lighter's flame shader compiles now, not at the first ignite
    haloMesh.visible = true;
    for (const f of floaters.values()) f.group.visible = true;
    return renderer
      .compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        forceVisible = false;
        forceLit = false;
        yip.setForce(false);
        flameK = 0;
        applyLit();
        warm = true;
      });
  };

  function frame() {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = 20 + timer.getElapsed() * timeScale;

    const goal = mode === "river" ? 1 : 0;
    const step = dt / TRANSITION_S;
    p = p < goal ? Math.min(goal, p + step) : Math.max(goal, p - step);
    const e = easeInOut(p);
    const canEdit = closeUp();

    // own krathong: origin in edit mode, drifting river floater in river mode (it eases between the two)
    if (p === 0) {
      ownF.x = 0;
      ownF.z = 0.6;
    } else {
      flow(ownF.x, ownF.z, t, curFlow);
      ownF.x += curFlow.x * dt * timeScale;
      ownF.z += curFlow.z * dt * timeScale;
      if (ownF.z < Z_FAR) {
        ownF.x = 0;
        ownF.z = 0.6;
      }
      yaw += ownF.spin * dt * timeScale;
    }
    const px = ownF.x * e;
    const pz = ownF.z * e;
    waveNormal(px, pz, t, tmpN);
    tiltQ.setFromUnitVectors(UP, tmpN);
    tilt.slerp(tiltQ, 1 - Math.exp(-dt * 4));
    root.quaternion.copy(tilt).multiply(yawQ.setFromAxisAngle(UP, yaw));
    root.scale.setScalar(lerp(1, OWN_SCALE, e));
    root.position.set(px, waveHeight(px, pz, t) - lerp(0.06, 0.07 * OWN_SCALE, e), pz);
    rig.position.set(px, 0, pz);

    root.visible = !yipOn();
    yip.update(t, dt, { lit: isLit(0), river: mode === "river", e, yaw });

    // lighting look: editor product light in edit mode, moonlit river in river mode
    key.intensity = KEY_INTENSITY * (1 - e);
    rim.intensity = RIM_INTENSITY * (1 - e);
    scene.environmentIntensity = lerp(0.45, 0.24, e);
    const flick = reducedMotion ? 1 : kit.flicker(t);
    candleLight.intensity = candleBase * flick * (1 - e);
    ownLight.intensity = ownHasCandle ? OWN_CANDLE * flick * e : 0;
    halo.mat.uniforms.uPulse.value = e * (reducedMotion ? 0.85 : 0.8 + 0.2 * Math.sin(t * 1.6));
    haloMesh.visible = forceVisible || e > 0.001;
    ring.visible = ringWanted && editable();

    // lighter: follows the pointer in light mode; flames pop in as items catch
    const showLighter = forceVisible || (lighting() && lightIn);
    lighter.group.visible = showLighter;
    if (lighting() && lightIn) lightTick(dt, t);
    else {
      ignited = false;
      flameK = 0;
      if (!forceVisible) lighter.setFlame(0, t, false);
      holdIdx = -1;
      holdT = 0;
    }
    const cursor = lighting() && lightIn ? "none" : "";
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
    if (pops.size) {
      const now = performance.now() / 1000;
      for (const [i, t0] of pops) {
        const k = Math.min(1, (now - t0) / POP_S);
        const s = easeOutBack(k);
        placed[i]?.group.traverse((o) => {
          if (o.userData.krFx) o.scale.copy(o.userData.krS as THREE.Vector3).multiplyScalar(s);
        });
        if (k >= 1) pops.delete(i);
      }
    }

    // other krathongs drift and grow in as the camera pulls back
    for (const f of floaters.values()) {
      f.group.visible = forceVisible || p > 0;
      if (p === 0) continue;
      flow(f.x, f.z, t, curFlow);
      f.x += curFlow.x * dt * timeScale;
      f.z += curFlow.z * dt * timeScale;
      if (f.z < Z_FAR) spawn(f, false);
      f.yaw += f.spin * dt * timeScale;
      waveNormal(f.x, f.z, t, tmpN);
      tiltQ.setFromUnitVectors(UP, tmpN);
      f.tilt.slerp(tiltQ, 1 - Math.exp(-dt * 4));
      yawQ.setFromAxisAngle(UP, f.yaw);
      f.group.quaternion.copy(f.tilt).multiply(yawQ);
      f.group.scale.setScalar(f.scale * e);
      f.group.position.set(f.x, waveHeight(f.x, f.z, t) - 0.07 * f.scale, f.z);
    }

    // camera
    controls.enabled = canEdit;
    if (canEdit !== wasEditable) {
      wasEditable = canEdit;
      canvas.style.touchAction = canEdit ? "none" : "pan-y"; // river view lets the page scroll over the canvas
      if (canEdit) controls.target.copy(editLook);
    }
    if (canEdit) {
      controls.update();
    } else {
      const target = RIVER_VIEWS[view];
      const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 2.2);
      viewPos.lerp(target.pos, k);
      viewLook.lerp(target.look, k);
      viewFov = lerp(viewFov, target.fov, k);
      riverPos.copy(viewPos);
      if (!reducedMotion) riverPos.x += Math.sin(t * 0.09) * 0.35;
      camera.position.lerpVectors(editPos, riverPos, e);
      lookNow.lerpVectors(editLook, viewLook, e);
      camera.lookAt(lookNow);
    }
    applyFov(e);
    env.update(t, camera);

    // labels
    const ownShown = mode === "river" && p === 1 && !!ownInfo.name;
    if (yipOn()) {
      yip.labelPos(yipLab);
      place(ownLabel, yipLab.x, yipLab.y, yipLab.z, ownShown ? ownInfo : null, true);
    } else place(ownLabel, px, 0.95 * OWN_SCALE + 0.3, pz, ownShown ? ownInfo : null, true);
    if (tip && (performance.now() > tip.until || mode !== "river")) tip = null;
    const tipF = tip ? floaters.get(tip.id) : undefined;
    place(tipLabel, tipF?.x ?? 0, 0.95 * OTHER_SCALE + 0.3, tipF?.z ?? 0, tipF ? tipF.entry : null, false);

    if (warm) composer.render(dt);
  }
  renderer.setAnimationLoop(frame);

  return {
    setMode,
    setOwn,
    setLit,
    setOthers,
    setOwnInfo(name, wish) {
      ownInfo = { name, wish };
    },
    setView(next) {
      view = next;
    },
    setLocation(next) {
      if (next === location) return;
      location = next;
      env.setLocation(next);
      yip.setActive(yipOn());
      applyOthers();
    },
    setYipeng: yip.setOwn,
    warmup,
    dispose() {
      renderer.setAnimationLoop(null);
      timer.dispose();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown, { capture: true });
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", lightLeave);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("click", onClick);
      controls.dispose();
      for (const f of floaters.values()) kit.disposeMerged(f.group);
      floaters.clear();
      kit.dispose();
      lighter.dispose();
      for (const g of [pickGeo, ringGeo, halo.geo]) g.dispose();
      for (const m of [pickMat, ringMat, halo.mat]) m.dispose();
      yip.dispose();
      env.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      ownLabel.el.remove();
      tipLabel.el.remove();
    },
  };
}
