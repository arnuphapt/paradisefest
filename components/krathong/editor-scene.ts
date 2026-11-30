// Decorate-step scene: one krathong on warm evening water. Drag empty space to orbit, drag a decoration
// to move it over the base, tap to select. React owns the item list; this scene only mirrors it.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MAX_RADIUS, type KrathongBase, type KrathongItem } from "@/lib/krathong";
import { BASE_TOP, createKit } from "./kit";

export interface EditorHandlers {
  onSelect(index: number): void;
  onMoveEnd(index: number, x: number, z: number): void;
  onLost(): void;
}

export interface EditorScene {
  sync(base: KrathongBase, items: readonly KrathongItem[], selected: number): void;
  dispose(): void;
}

interface Placed {
  item: KrathongItem;
  group: THREE.Group;
  pick: THREE.Mesh;
}

function pondTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  // soft warm contact shade under the krathong, fading into the golden water
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(28,14,6,0.6)");
  grad.addColorStop(0.5, "rgba(60,30,10,0.35)");
  grad.addColorStop(1, "rgba(60,30,10,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,206,140,0.16)";
  g.lineWidth = 2;
  for (const r of [70, 98, 120]) {
    g.beginPath();
    g.arc(128, 128, r, 0, Math.PI * 2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Screen-space evening water: smooth warm dusky-brown gradient with a soft amber glow.
 * One static 128px texture (smooth, so magnification is invisible), no per-frame cost.
 */
function backdropTexture() {
  const W = 128;
  const c = document.createElement("canvas");
  c.width = c.height = W;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, W);
  grad.addColorStop(0, "#5a3418");
  grad.addColorStop(0.45, "#673a17");
  grad.addColorStop(1, "#2c190d");
  g.fillStyle = grad;
  g.fillRect(0, 0, W, W);
  const glow = g.createRadialGradient(W / 2, W * 0.4, 4, W / 2, W * 0.4, W * 0.62);
  glow.addColorStop(0, "rgba(255,176,84,0.5)");
  glow.addColorStop(1, "rgba(255,176,84,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, W);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEditor(canvas: HTMLCanvasElement, handlers: EditorHandlers): EditorScene {
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bgTex = backdropTexture();
  scene.background = bgTex; // a plain Texture background draws as a screen-space quad
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0.9, 2.2, 3.4);

  // warm, readable product lighting: soft room IBL + warm key + cool soft fill + faint rim
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.32;
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x5a4026, 0.35));
  const key = new THREE.DirectionalLight(0xffd9a8, 2.1);
  key.position.set(2.5, 4, 2.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe6cc, 0.55);
  fill.position.set(-3, 2.2, 1.5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe6c4, 0.6);
  rim.position.set(-1.5, 2.5, -3.5);
  scene.add(rim);
  const candleLight = new THREE.PointLight(0xffa050, 0, 3, 1.5);
  scene.add(candleLight);

  const pondTex = pondTexture();
  const pondGeo = new THREE.CircleGeometry(3.2, 40);
  pondGeo.rotateX(-Math.PI / 2);
  const pondMat = new THREE.MeshBasicMaterial({ map: pondTex, transparent: true, depthWrite: false });
  const pond = new THREE.Mesh(pondGeo, pondMat);
  pond.position.y = -0.02;
  scene.add(pond);

  if (canvas.clientWidth && canvas.clientWidth / canvas.clientHeight < 0.9) camera.position.multiplyScalar(1.3);

  const kit = createKit();
  const root = new THREE.Group();
  scene.add(root);
  let baseGroup: THREE.Group | null = null;
  let baseName: KrathongBase | null = null;
  const placed: Placed[] = [];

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
  controls.enableDamping = true;
  controls.minDistance = 2.2;
  controls.maxDistance = 6;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.5;
  controls.target.set(0, 0.3, 0);
  controls.update();

  let candleBase = 0;
  let selected = -1;
  let base: KrathongBase = "banana";
  let drag = -1;
  let downAt: { x: number; y: number; hit: boolean } | null = null;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPt = new THREE.Vector3();

  function setRay(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function updateRing() {
    const p = placed[selected];
    ring.visible = !!p;
    if (!p) return;
    ring.position.set(p.group.position.x, BASE_TOP[base] + 0.015, p.group.position.z);
    ring.scale.setScalar(0.13 * p.item.scale + 0.06);
  }

  const onDown = (e: PointerEvent) => {
    setRay(e);
    const hit = ray.intersectObjects(placed.map((p) => p.pick), false)[0];
    downAt = { x: e.clientX, y: e.clientY, hit: !!hit };
    if (!hit) return;
    // grabbed a decoration: keep OrbitControls out of this gesture
    e.stopImmediatePropagation();
    drag = placed.findIndex((p) => p.pick === hit.object);
    selected = drag;
    handlers.onSelect(drag);
    updateRing();
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (drag < 0) return;
    setRay(e);
    plane.constant = -BASE_TOP[base];
    if (!ray.ray.intersectPlane(plane, hitPt)) return;
    const r = Math.hypot(hitPt.x, hitPt.z);
    const k = r > MAX_RADIUS ? MAX_RADIUS / r : 1;
    placed[drag].group.position.set(hitPt.x * k, BASE_TOP[base], hitPt.z * k);
    updateRing();
  };
  const onUp = (e: PointerEvent) => {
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
  const lost = (e: Event) => {
    e.preventDefault();
    handlers.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 48 : 38; // a little wider on portrait so the whole krathong fits
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function sync(nextBase: KrathongBase, items: readonly KrathongItem[], sel: number) {
    if (nextBase !== baseName) {
      if (baseGroup) root.remove(baseGroup);
      baseGroup = kit.baseGroup(nextBase);
      root.add(baseGroup);
      baseName = nextBase;
      base = nextBase;
      for (const p of placed) root.remove(p.group);
      placed.length = 0;
    }
    // reuse groups whose item object is unchanged; rebuild the rest
    const next: Placed[] = items.map((item, i) => {
      const old = placed[i];
      if (old && old.item === item) return old;
      if (old) root.remove(old.group);
      const group = kit.itemGroup(item, nextBase);
      const pick = new THREE.Mesh(pickGeo, pickMat);
      group.add(pick);
      root.add(group);
      return { item, group, pick };
    });
    for (let i = items.length; i < placed.length; i++) root.remove(placed[i].group);
    placed.length = 0;
    placed.push(...next);
    selected = sel;
    const candle = items.findIndex((it) => it.kind === "candle");
    candleBase = candle >= 0 ? 2.2 : 0;
    candleLight.intensity = candleBase;
    if (candle >= 0) candleLight.position.set(items[candle].x, BASE_TOP[nextBase] + 0.6 * items[candle].scale, items[candle].z);
    updateRing();
  }

  let raf = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    controls.update();
    if (!reducedMotion) candleLight.intensity = candleBase * kit.flicker(now / 1000);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return {
    sync,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown, { capture: true });
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("webglcontextlost", lost);
      controls.dispose();
      kit.dispose();
      for (const g of [pickGeo, ringGeo, pondGeo]) g.dispose();
      for (const m of [pickMat, ringMat, pondMat, pondTex, bgTex]) m.dispose();
      envRT.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
