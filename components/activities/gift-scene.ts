import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { ActivityPayload, ActivityType } from "@/lib/activities";
import { cakeEngine } from "@/lib/gift-engines/cake";
import type { SceneTools } from "./editor-context";
import { buildXmasGlobe, type GlobeHandle } from "./xmas-globe";

const engine = cakeEngine as unknown as {
  cakeBox(half: number, height: number, color: number): { g: THREE.Group; lid: THREE.Group; ribbon: THREE.Group; bow: THREE.Group; arms: { hinge: THREE.Group; elbow: THREE.Group }[]; walls: THREE.Group[] };
};

export function createGiftScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8dccc, 2));
  const light = new THREE.DirectionalLight(0xffffff, 2.4); light.position.set(3, 5, 4); scene.add(light);
  const fill = new THREE.DirectionalLight(0xffffff, .7); fill.position.set(-3, 2, -2); scene.add(fill);
  const camera = new THREE.PerspectiveCamera(34, 1, .01, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.enablePan = false; controls.minDistance = 1.2; controls.maxDistance = 14;
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>();
  let root: THREE.Object3D | null = null, disposed = false, revision = 0, frame = 0, currentType = "";
  let currentPayload: ActivityPayload | null = null, activeGlobe: GlobeHandle | null = null;
  let activeUnbox: WrappedBox | null = null, wantUnbox = false, unboxFrame: { from: number; to: number } | null = null;
  const wrapCache = new Map<string, Promise<THREE.Texture | null>>();
  function wrapTexture(paper: string) {
    let value = wrapCache.get(paper);
    if (!value) {
      value = new THREE.TextureLoader().loadAsync(`/scrapbook/xmas/wrap/${paper}.png`).then(tex => {
        tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        if (disposed) tex.dispose(); else textures.add(tex);
        return tex;
      }).catch(() => null);
      wrapCache.set(paper, value);
    }
    return value;
  }
  let editing: { tools: SceneTools; commit(payload: ActivityPayload): void } | null = null;
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  let dragStart: { x: number; y: number } | null = null, swipeStart: { x: number; y: number; t: number } | null = null, lastFrameTime = 0;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const physicalGlass = renderer.capabilities.isWebGL2 && !matchMedia("(pointer: coarse)").matches && (navigator.hardwareConcurrency ?? 4) > 4 && ((navigator as { deviceMemory?: number }).deviceMemory ?? 4) > 2;
  const collect = (object: THREE.Object3D) => object.traverse(o => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    for (const material of mesh.material ? [mesh.material].flat() : []) {
      materials.add(material);
      for (const v of Object.values(material)) if (v instanceof THREE.Texture) textures.add(v);
    }
  });
  function render(now?: number) {
    frame = 0; if (disposed) return;
    const t = now ?? performance.now();
    const dt = lastFrameTime ? Math.min((t - lastFrameTime) / 1000, 0.05) : 0.016;
    lastFrameTime = t;
    const snowMoving = activeGlobe && !reducedMotion ? activeGlobe.step(dt) : false;
    const boxMoving = activeUnbox ? activeUnbox.step(dt) : false;
    if (activeUnbox && unboxFrame) { const shift = THREE.MathUtils.lerp(unboxFrame.from, unboxFrame.to, activeUnbox.progress()) - controls.target.y; controls.target.y += shift; camera.position.y += shift; }
    if (!snowMoving && !boxMoving) lastFrameTime = 0;
    const moving = controls.update();
    renderer.render(scene, camera);
    if ((moving || snowMoving || boxMoving) && !document.hidden) invalidate();
  }
  function invalidate() { if (!disposed && !frame) frame = requestAnimationFrame(render); }
  const onVisibility = () => { if (!document.hidden && activeGlobe && !reducedMotion) invalidate(); };
  document.addEventListener("visibilitychange", onVisibility);
  controls.addEventListener("change", invalidate);
  const resize = new ResizeObserver(() => { const { width, height } = canvas.getBoundingClientRect(); if (!width || !height) return; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); invalidate(); }); resize.observe(canvas);
  const contextLost = (e: Event) => { e.preventDefault(); canvas.dispatchEvent(new CustomEvent("gift-stage-error")); };
  canvas.addEventListener("webglcontextlost", contextLost);
  function fit(object: THREE.Object3D, height: number, bottom = true) {
    const bounds = new THREE.Box3().setFromObject(object), size = bounds.getSize(new THREE.Vector3());
    const scale = height / Math.max(size.y, .001); object.scale.multiplyScalar(scale);
    object.updateMatrixWorld(true); bounds.setFromObject(object); const centre = bounds.getCenter(new THREE.Vector3());
    object.position.sub(new THREE.Vector3(centre.x, bottom ? bounds.min.y : centre.y, centre.z));
  }
  async function update(type: ActivityType, payload: ActivityPayload, boxed = false) {
    const ticket = ++revision;
    let nextGlobe: GlobeHandle | null = null, nextUnbox: WrappedBox | null = null;
    const group = new THREE.Group();
    if (type === "xmas" && payload.mode === "globe" && payload.globe) {
      scene.background = null;
      const built = buildXmasGlobe(payload.globe, { physicalGlass, reducedMotion });
      fit(built.group, 2.35, false);
      group.add(built.group);
      if (boxed) {
        const paper = await wrapTexture(payload.globe.wrap.paper);
        const wrapped = wrapGlobeBox(built, payload.globe.wrap, paper, { reducedMotion, onDone: () => canvas.dispatchEvent(new CustomEvent("gift-unboxed")) });
        group.add(wrapped.group); nextUnbox = wrapped;
      }
      nextGlobe = built;
    }
    if (disposed || ticket !== revision) { release(group); return; }
    activeGlobe = nextGlobe; activeUnbox = nextUnbox;
    if (root) { scene.remove(root); release(root); } root = group; scene.add(root); collect(group); currentPayload = payload;
    unboxFrame = null;
    let closedY = 0;
    if (activeUnbox) { activeUnbox.pose(0); closedY = new THREE.Box3().setFromObject(activeUnbox.group).getCenter(new THREE.Vector3()).y; activeUnbox.pose(activeUnbox.duration); } // distance fits the opened pose; target eases from closed box to opened pose
    const bounds = new THREE.Box3().setFromObject(root);
    activeUnbox?.pose(0);
    if (activeUnbox) unboxFrame = { from: closedY, to: bounds.getCenter(new THREE.Vector3()).y };
    if (wantUnbox && activeUnbox) { wantUnbox = false; activeUnbox.play(); invalidate(); }
    const centre = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
    if (unboxFrame) centre.y = unboxFrame.from;
    controls.target.copy(centre);
    if (currentType !== type) { const distance = Math.max(size.x, size.y, size.z, 1) * 2.35; camera.position.set(centre.x + distance * .32, centre.y + distance * .08, centre.z + distance); currentType = type; }
    invalidate();
  }
  function disposeResources() { geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()); }
  function release(object: THREE.Object3D) {
    const geo = new Set<THREE.BufferGeometry>(), mats = new Set<THREE.Material>(), maps = new Set<THREE.Texture>();
    object.traverse(item => { const mesh = item as THREE.Mesh; if (mesh.geometry) geo.add(mesh.geometry); for (const mat of mesh.material ? [mesh.material].flat() : []) { mats.add(mat); for (const value of Object.values(mat)) if (value instanceof THREE.Texture) maps.add(value); } });
    geo.forEach(g => { g.dispose(); geometries.delete(g); }); mats.forEach(m => { m.dispose(); materials.delete(m); }); maps.forEach(t => { t.dispose(); textures.delete(t); });
  }
  function pick(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect(); pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (!root) return null;
    return raycaster.intersectObject(root, true).find(hit => (hit.object as THREE.Mesh).isMesh) ?? null;
  }
  function down(event: PointerEvent) {
    swipeStart = { x: event.clientX, y: event.clientY, t: performance.now() };
    if (!editing || editing.tools.tool === "orbit" || !currentPayload) return;
    event.preventDefault(); canvas.setPointerCapture(event.pointerId); dragStart = { x: event.clientX, y: event.clientY };
  }
  function up(event: PointerEvent) {
    if (currentType === "xmas" && activeGlobe && swipeStart) {
      const dt = performance.now() - swipeStart.t;
      const dist = Math.hypot(event.clientX - swipeStart.x, event.clientY - swipeStart.y);
      if (dt < 260 && dist > 60) { activeGlobe.shake(); invalidate(); }
    }
    swipeStart = null;
    // no scene tool consumes a drag yet; the tree ornament tickets raycast with pick() here
    dragStart = null;
  }
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointerup", up);
  const cancel = () => { dragStart = null; }; canvas.addEventListener("pointercancel", cancel);
  return { update,
    setEditing: (value: typeof editing) => { editing = value; controls.enabled = !value || value.tools.tool === "orbit"; canvas.style.cursor = controls.enabled ? "grab" : "crosshair"; },
    viewTop: () => { const distance = camera.position.distanceTo(controls.target); camera.position.copy(controls.target).add(new THREE.Vector3(0, distance * .95, distance * .32)); invalidate(); },
    record: async () => {
      if (!canvas.captureStream || typeof MediaRecorder === "undefined") throw new Error("Video unavailable");
      const stream = canvas.captureStream(30), chunks: Blob[] = [], recorder = new MediaRecorder(stream);
      return new Promise<Blob>((resolve, reject) => {
        let tick = 0; const began = performance.now(), initial = camera.position.clone();
        const stop = () => { cancelAnimationFrame(tick); stream.getTracks().forEach(track => track.stop()); camera.position.copy(initial); invalidate(); };
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onerror = () => { stop(); reject(new Error("Recording failed")); };
        recorder.onstop = () => { stop(); resolve(new Blob(chunks, { type: recorder.mimeType })); };
        recorder.start();
        const spin = () => { if (disposed || performance.now() - began >= 6000) { recorder.stop(); return; } camera.position.copy(initial).sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), (performance.now() - began) / 6000 * Math.PI * 2).add(controls.target); renderer.render(scene, camera); tick = requestAnimationFrame(spin); }; spin();
      });
    },
    orbit: (radians: number) => { camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), radians).add(controls.target); invalidate(); },
    zoom: (factor: number) => { const offset = camera.position.clone().sub(controls.target); offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance)); camera.position.copy(controls.target).add(offset); invalidate(); },
    shake: () => { activeGlobe?.shake(); invalidate(); },
    unbox: () => { if (activeUnbox) { activeUnbox.play(); invalidate(); } else wantUnbox = true; },
    snapshot: () => { render(); return canvas.toDataURL("image/png"); }, dispose: () => { disposed = true; revision++; activeGlobe = null; activeUnbox = null; cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", onVisibility); resize.disconnect(); controls.dispose(); canvas.removeEventListener("webglcontextlost", contextLost); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", cancel); disposeResources(); renderer.dispose(); renderer.forceContextLoss(); } };
}

interface WrappedBox { group: THREE.Group; duration: number; progress(): number; pose(t: number): void; play(): void; step(dt: number): boolean }
const TILE = 2.6, BOX_HALF = 1.3, BOX_HEIGHT = 1.5, UNTIE = .9, LID = 2, RISE = 3.3;
const ease = (x: number) => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
const seg = (t: number, a: number, b: number) => ease(THREE.MathUtils.clamp((t - a) / (b - a), 0, 1));
// Wraps a built globe in the vendored cakeBox (untouched): paper texture on walls and lid, ribbon colour and bow style
// from the sender, and an outside-driven timeline untie -> lid hinges open -> globe rises -> snow flurry.
function wrapGlobeBox(globe: GlobeHandle, wrap: { paper: string; ribbon: string; bow: string }, paper: THREE.Texture | null, opts: { reducedMotion: boolean; onDone(): void }): WrappedBox {
  const e = BOX_HALF, h = BOX_HEIGHT, box = engine.cakeBox(e, h, parseInt(wrap.ribbon.slice(1), 16));
  const tinted = (w: number, ht: number) => {
    const map = paper ? paper.clone() : null;
    if (map) { map.repeat.set(w / TILE, ht / TILE); map.needsUpdate = true; }
    return new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : 0xd9c9a8, roughness: .85, side: THREE.DoubleSide });
  };
  const wallMat = tinted(2 * e, h);
  box.walls.forEach(wall => wall.traverse(o => { const mesh = o as THREE.Mesh; if (mesh.isMesh) { [mesh.material].flat().forEach(m => m.dispose()); mesh.material = wallMat; } }));
  const lidMesh = box.lid.children[0] as THREE.Mesh, lidW = 2 * e + .05, hidden = (lidMesh.material as THREE.Material[])[3];
  const side = tinted(lidW, .16), top = tinted(lidW, lidW);
  (lidMesh.material as THREE.Material[]).forEach((m, i) => { if (i !== 3) m.dispose(); });
  lidMesh.material = [side, side, top, hidden, side, side];
  const ribbonColor = new THREE.Color(parseInt(wrap.ribbon.slice(1), 16));
  box.ribbon.traverse(o => { // the engine's white sheen washes the sender's colour out to pastel
    const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
    if (m?.isMeshPhysicalMaterial) { m.sheen = wrap.bow === "twine" ? 0 : .35; m.sheenColor.copy(ribbonColor); m.roughness = wrap.bow === "twine" ? .95 : .55; }
  });
  if (wrap.bow === "twine") { box.arms.forEach(a => a.hinge.scale.x = .3); box.bow.scale.setScalar(.65); }
  // Hinge the lid on its back edge by re-parenting it under a pivot (engine file stays untouched).
  const hinge = new THREE.Group(); hinge.position.set(0, h, -(e + .025)); box.g.add(hinge); box.g.updateMatrixWorld(true); hinge.attach(box.lid);
  const bowY = box.bow.position.y, bowScale = box.bow.scale.x, bounds = new THREE.Box3().setFromObject(globe.group);
  const baseY = globe.group.position.y, hiddenDy = h - 2.4 - bounds.min.y, shownDy = h + .05 - bounds.min.y, overshoot = .3;
  const group = new THREE.Group(); group.add(box.g);
  const floor = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
  let t = 0, playing = false, done = false;
  function pose(time: number) {
    const u = seg(time, 0, UNTIE), l = seg(time, UNTIE, LID), up = seg(time, LID, RISE - .5), settle = seg(time, RISE - .5, RISE);
    box.bow.scale.setScalar(Math.max(.001, bowScale * (1 - u))); box.bow.rotation.y = u * Math.PI * 1.5; box.bow.position.y = bowY + u * .35;
    box.arms.forEach(a => a.elbow.scale.z = Math.max(.001, 1 - u));
    hinge.rotation.x = -l * 1.85;
    globe.group.position.y = baseY + hiddenDy + (shownDy + overshoot - hiddenDy) * up - overshoot * settle;
  }
  function finish() { done = true; playing = false; t = RISE; pose(RISE); globe.clip(null); globe.shake(); opts.onDone(); }
  globe.clip(floor); pose(0);
  return {
    group, duration: RISE, pose, progress: () => THREE.MathUtils.clamp(t / RISE, 0, 1),
    play() { if (playing || done) return; if (opts.reducedMotion) finish(); else playing = true; },
    step(dt) { if (!playing) return false; t += dt; pose(t); if (t >= RISE) { finish(); return false; } return true; },
  };
}
