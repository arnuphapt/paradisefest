// Decorate-step scene: one krathong on the shared night river (river-env). Drag empty space to orbit, drag a decoration
// to move it over the base, tap to select. React owns the item list; this scene only mirrors it.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { LIGHT_KINDS, MAX_RADIUS, type KrathongBase, type KrathongItem } from "@/lib/krathong";
import { createKit } from "./kit";
import { createBloomComposer, createRiverEnv } from "./river-env";
import { waveHeight, waveNormal } from "./water";

export interface EditorHandlers {
  onSelect(index: number): void;
  onMoveEnd(index: number, x: number, z: number): void;
  onLost(): void;
}

export interface EditorScene {
  sync(base: KrathongBase, items: readonly KrathongItem[], selected: number): void;
  /** Resolves once shaders are compiled; nothing is drawn before that. */
  warmup(): Promise<void>;
  dispose(): void;
}

interface Placed {
  item: KrathongItem;
  group: THREE.Group;
  pick: THREE.Mesh;
}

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

export function createEditor(canvas: HTMLCanvasElement, handlers: EditorHandlers): EditorScene {
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // no canvas MSAA: the scene goes through the bloom composer, whose HDR target is multisampled instead
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  // the krathong sits on the same night river as the river step (sky, backdrop, reflective water, moon + hemisphere light)
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
  camera.position.set(0.5, 3.8, 4.6);
  const env = createRiverEnv(renderer, scene, { mobile, reducedMotion });
  scene.environmentIntensity = 0.45;
  const composer = createBloomComposer(renderer, scene, camera, 4);

  // on top of the river's moon light: warm key (soft self-shadows) + golden rim so the krathong reads up close
  const key = new THREE.DirectionalLight(0xffe0b2, 2.2);
  key.position.set(2.5, 4, 2.2);
  key.castShadow = true;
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
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd28e, 0.95);
  rim.position.set(-1.5, 2.5, -3.5);
  scene.add(rim);

  if (canvas.clientWidth && canvas.clientWidth / canvas.clientHeight < 0.9) camera.position.multiplyScalar(1.3);

  // everything on the krathong lives under root, which bobs and tilts with the waves
  const root = new THREE.Group();
  scene.add(root);
  const candleLight = new THREE.PointLight(0xffa050, 0, 3, 1.5);
  root.add(candleLight);
  let baseGroup: THREE.Group | null = null;
  let baseName: KrathongBase | null = null;
  const placed: Placed[] = [];

  let candleBase = 0;
  let selected = -1;
  let base: KrathongBase = "banana";
  let drag = -1;
  let downAt: { x: number; y: number; hit: boolean } | null = null;

  function updateCandleLight(items: readonly KrathongItem[], nextBase: KrathongBase) {
    const candle = items.findIndex((it) => LIGHT_KINDS.has(it.kind));
    candleBase = candle >= 0 ? 2.8 : 0;
    candleLight.intensity = candleBase;
    if (candle >= 0) {
      candleLight.position.set(items[candle].x, kit.baseTop(nextBase) + 0.6 * items[candle].scale, items[candle].z);
    }
  }

  function refreshLayout() {
    applyShadowFlags(root);
    const y = kit.baseTop(base);
    for (const p of placed) p.group.position.y = y;
    updateCandleLight(placed.map((p) => p.item), base);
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
  const UP = new THREE.Vector3(0, 1, 0);

  function setRay(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function updateRing() {
    const p = placed[selected];
    ring.visible = !!p;
    if (!p) return;
    ring.position.set(p.group.position.x, kit.baseTop(base) + 0.015, p.group.position.z);
    ring.scale.setScalar(0.13 * p.item.scale + 0.06);
  }

  const onDown = (e: PointerEvent) => {
    setRay(e);
    const hit = ray.intersectObjects(placed.map((p) => p.pick), false)[0];
    downAt = { x: e.clientX, y: e.clientY, hit: !!hit };
    if (!hit) {
      spin = { x: e.clientX, yaw };
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    // grabbed a decoration: keep OrbitControls out of this gesture
    e.stopImmediatePropagation();
    drag = placed.findIndex((p) => p.pick === hit.object);
    selected = drag;
    handlers.onSelect(drag);
    updateRing();
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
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
  const lost = (e: Event) => {
    e.preventDefault();
    handlers.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.resize(w, h, dpr);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 48 : 38; // a little wider on portrait so the whole krathong fits
    camera.updateProjectionMatrix();
    env.setPointScale(camera, h * dpr);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function sync(nextBase: KrathongBase, items: readonly KrathongItem[], sel: number) {
    if (nextBase !== baseName) {
      if (baseGroup) root.remove(baseGroup);
      baseGroup = kit.baseGroup(nextBase);
      applyShadowFlags(baseGroup);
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
    updateCandleLight(items, nextBase);
    updateRing();
  }

  const timer = new THREE.Timer();
  timer.connect(document);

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
  function frame() {
    timer.update();
    controls.update();
    const t = 20 + timer.getElapsed() * env.timeScale;
    env.update(t, camera);
    // ride the swell like the river step does (smoothed tilt, no drift)
    waveNormal(0, 0, t, tmpN);
    tiltQ.setFromUnitVectors(UP, tmpN);
    const dt = timer.getDelta();
    tilt.slerp(tiltQ, 1 - Math.exp(-dt * 4));
    root.quaternion.copy(tilt).multiply(yawQ.setFromAxisAngle(UP, yaw));
    root.position.y = waveHeight(0, 0, t) - 0.06;
    if (!reducedMotion) candleLight.intensity = candleBase * kit.flicker(timer.getElapsed());
    if (warm) composer.render(dt);
  }
  renderer.setAnimationLoop(frame);

  return {
    warmup,
    sync,
    dispose() {
      renderer.setAnimationLoop(null);
      timer.dispose();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown, { capture: true });
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("webglcontextlost", lost);
      controls.dispose();
      kit.dispose();
      for (const g of [pickGeo, ringGeo]) g.dispose();
      for (const m of [pickMat, ringMat]) m.dispose();
      env.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
