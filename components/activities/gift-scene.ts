import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import flowers from "@/content/activities/flowers.json";
import wrappers from "@/content/activities/wrappers.json";
import cakes from "@/content/activities/cakes.json";
import toys from "@/content/activities/toys.json";
import { decodeDrawing, type ActivityPayload, type ActivityType } from "@/lib/activities";
import wrapperDetails from "@/content/activities/wrapper-details.json";
import { cakeEngine } from "@/lib/gift-engines/cake";
import { presetCake, type CakeDesign } from "@/lib/cake-design";
import type { SceneTools } from "./editor-context";
import { loadImage } from "./photos";
import { buildXmasGlobe, type GlobeHandle } from "./xmas-globe";

interface CakeFrame { sh: number; r: number; y0: number; h: number }
interface BuiltCake { group: THREE.Group; frames: CakeFrame[]; surfaces: THREE.Mesh[]; top: CakeFrame; tallest: number; board: number }
const engine = cakeEngine as unknown as {
  buildCake(design: CakeDesign, image?: unknown, options?: unknown): BuiltCake;
  surfaceUV(frame: CakeFrame, point: THREE.Vector3, top: boolean): { u: number; v: number };
  surfacePoint(frame: CakeFrame, u: number, v: number): THREE.Vector3;
  cakeBox(half: number, height: number, color: number): { g: THREE.Group; lid: THREE.Group; ribbon: THREE.Group; bow: THREE.Group; arms: { hinge: THREE.Group; elbow: THREE.Group }[]; walls: THREE.Group[] };
  slicePlanes(angle: number): { inside: THREE.Plane[]; outside: THREE.Plane[] };
  sliceFaces(design: CakeDesign, frames: CakeFrame[], angle: number): THREE.Group;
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
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map<string, Promise<THREE.Object3D>>();
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>();
  let root: THREE.Object3D | null = null, disposed = false, revision = 0, frame = 0, currentType = "";
  let currentPayload: ActivityPayload | null = null, activeCake: BuiltCake | null = null, activeGlobe: GlobeHandle | null = null, sliced = false;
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
  let stroke: number[] = [], dragStart: { x: number; y: number } | null = null, swipeStart: { x: number; y: number; t: number } | null = null, lastFrameTime = 0;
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
  async function model(url: string) {
    let value = cache.get(url);
    if (!value) { value = url.endsWith(".glb") ? loader.loadAsync(url).then(g => g.scene) : new THREE.ObjectLoader().loadAsync(url); cache.set(url, value); }
    let original: THREE.Object3D;
    try { original = await value; } catch (error) { cache.delete(url); throw error; }
    if (disposed) { collect(original); disposeResources(); throw new Error("Scene disposed"); }
    collect(original);
    const copy = original.clone(true);
    copy.traverse(o => { const m = o as THREE.Mesh; if (m.material) m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); });
    collect(copy); return copy;
  }
  function fit(object: THREE.Object3D, height: number, bottom = true) {
    const bounds = new THREE.Box3().setFromObject(object), size = bounds.getSize(new THREE.Vector3());
    const scale = height / Math.max(size.y, .001); object.scale.multiplyScalar(scale);
    object.updateMatrixWorld(true); bounds.setFromObject(object); const centre = bounds.getCenter(new THREE.Vector3());
    object.position.sub(new THREE.Vector3(centre.x, bottom ? bounds.min.y : centre.y, centre.z));
  }
  async function update(type: ActivityType, payload: ActivityPayload, blown: boolean, boxed = false, boxPhase = 0) {
    const ticket = ++revision;
    let nextCake: BuiltCake | null = null, nextGlobe: GlobeHandle | null = null, nextUnbox: WrappedBox | null = null;
    const group = new THREE.Group();
    if (type === "bouquet") {
      const config = payload.bouquet;
      scene.background = config ? new THREE.Color(config.background) : null;
      const wrapper = wrappers.find(w => w.id === payload.wrapper) ?? wrappers[0];
      const metadata = wrapperDetails.find(w => w.key === wrapper.id)!;
      const paper = new THREE.Group(), normalizedPaper = await model(wrapper.url);
      fit(normalizedPaper, 1.9); paper.add(normalizedPaper); paper.position.y = -.2;
      const paperPattern = config?.pattern === "polka" ? polkaTexture(payload.color ?? "#f4efe9") : null;
      paper.traverse(o => {
        const mesh = o as THREE.Mesh; if (!mesh.material) return;
        for (const mat of [mesh.material].flat()) {
          const colorGroup = metadata.colorGroups.find(g => g.parts.includes(mat.name));
          if (!colorGroup || !("color" in mat)) continue;
          const color = colorGroup.label === "Accent" ? config?.ribbon : colorGroup.label === "Inner sheet" ? config?.inner : payload.color;
          if (!color) continue;
          const material = mat as THREE.MeshStandardMaterial; material.color.set(color); material.roughness = colorGroup.roughness;
          if (paperPattern && colorGroup.label === "Paper") { material.map = paperPattern; material.color.set(0xffffff); material.needsUpdate = true; }
        }
      });
      const wrapScale = config?.size === "small" ? .9 : config?.size === "large" ? 1.05 : 1;
      paper.scale.multiplyScalar(wrapScale); group.add(paper);
      const stems = await Promise.all((payload.stems ?? []).map(async (s, i) => {
        const flower = flowers.find(f => f.id === s.flower); if (!flower) return null;
        const stem = new THREE.Group(), normalizedFlower = await model(flower.url);
        fit(normalizedFlower, (2.4 + (i % 3) * .12) * s.scale); stem.add(normalizedFlower);
        const spread = config?.spread ?? 1.2;
        // Keep cut ends gathered inside the wrapper; spread the flower heads by
        // rotating their normalized outer group around those gathered ends.
        stem.position.set(s.x * .08, .15, s.z * .08); stem.rotation.set(s.z * .18 * spread, s.rotation, -s.x * .22 * spread); stem.userData.stemIndex = i; return stem;
      })); stems.forEach(s => { if (s) group.add(s); });
      if (config?.tag) { const tag = textLabel(config.tag, .75, .28, config.ribbon); tag.position.set(.16, .9, .42); group.add(tag); }
      if (config?.headline) { const title = textLabel(config.headline, 1.8, .3); title.position.set(0, 3.1, 0); group.add(title); }
      if (config?.garland) { const garland = buildGarland(config.garland); garland.position.set(.7, 1.25, .5); group.add(garland); }
      if (config?.toy) {
        const selected = toys.find(t => t.id === config.toy!.id);
        if (selected) { const normalizedToy = await model(selected.url); fit(normalizedToy, .8 * config.toy.scale); const toy = new THREE.Group(); toy.add(normalizedToy); toy.position.set(config.toy.x * .5, 1.4, .35 + config.toy.z * .4); group.add(toy); }
      }
      if (payload.keepsake?.photo) { const image = await loadImage(payload.keepsake.photo); const photo = photoCard(image); photo.position.set(-.55, 1.8, .15); photo.rotation.z = -.15; group.add(photo); }
    } else if (type === "cake") {
      scene.background = null;
      const design = structuredClone(payload.cake ?? presetCake(payload.model ?? "birthday"));
      if (payload.color) design.t.forEach(t => { t.fr.c = parseInt(payload.color!.slice(1), 16); });
      const options: { face?: { tex: THREE.Texture; outline: THREE.Vector2[] }; writing?: () => object; cookies?: (text: string, height: number, width: number) => THREE.Group } = {};
      let imageMeta: object | undefined;
      if (payload.cakePhoto) {
        const image = await loadImage(payload.cakePhoto.image), texture = photoTexture(image, payload.cakePhoto);
        options.face = { tex: texture, outline: photoOutline(payload.cakePhoto.shape) };
        imageMeta = { m: ["round", "square", "heart"].indexOf(payload.cakePhoto.shape), sz: payload.cakePhoto.size, ...(payload.cakePhoto.border ? { bd: { k: 0, c: 0xfffbf2 } } : {}) };
      }
      if (design.wr?.s) {
        design.wr = { u: .25, v: payload.cakePhoto ? .78 : 0, ...design.wr };
        const writing = writingTexture(design.wr.s, `#${design.wr.c.toString(16).padStart(6, "0")}`);
        options.writing = () => ({ map: writing, aspect: 4, ink: 1 });
      }
      options.cookies = (text, height, width) => {
        const group = new THREE.Group(), characters = [...text], cell = Math.min(height, width / Math.max(characters.length, 1));
        characters.forEach((letter, i) => {
          const cookie = new THREE.Mesh(new THREE.BoxGeometry(cell * .88, cell * 1.2, .035), new THREE.MeshStandardMaterial({ color: "#d6a360", roughness: .8 }));
          cookie.position.set((i - (characters.length - 1) / 2) * cell, cell * .6, 0); group.add(cookie);
          const cookieCanvas = document.createElement("canvas"); cookieCanvas.width = cookieCanvas.height = 128; const ctx = cookieCanvas.getContext("2d")!;
          ctx.fillStyle = "#6b4226"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `90px ${getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily}`; ctx.fillText(letter, 64, 68, 120);
          const cookieTexture = new THREE.CanvasTexture(cookieCanvas); cookieTexture.colorSpace = THREE.SRGBColorSpace;
          const face = new THREE.Mesh(new THREE.PlaneGeometry(cell * .82, cell * .8), new THREE.MeshStandardMaterial({ map: cookieTexture, transparent: true }));
          face.position.copy(cookie.position).add(new THREE.Vector3(0, 0, .019)); group.add(face);
        }); return group;
      };
      const piece = engine.buildCake(design, imageMeta, options);
      if (blown) piece.group.traverse(o => { if ((o as THREE.Sprite).isSprite) o.visible = false; });
      if (sliced) piece.group.add(engine.sliceFaces(design, piece.frames, .52));
      if (boxed && payload.keepsake?.box) {
        const box = engine.cakeBox(piece.board - .12, piece.tallest + .25, parseInt(payload.keepsake.box.ribbon.slice(1), 16));
        box.ribbon.visible = boxPhase === 0; box.lid.visible = boxPhase < 2;
        box.walls.forEach(wall => wall.traverse(o => { const mesh = o as THREE.Mesh; for (const material of mesh.material ? [mesh.material].flat() : []) if ("color" in material) (material as THREE.MeshStandardMaterial).color.set(payload.keepsake!.box!.color); }));
        piece.group.add(box.g);
      }
      fit(piece.group, design.t.length > 1 ? 2.2 : 1.6, false);
      if (sliced) {
        piece.group.updateMatrixWorld(true);
        const planes = engine.slicePlanes(.52).outside.map(plane => plane.applyMatrix4(piece.group.matrixWorld));
        piece.surfaces.forEach(surface => { for (const material of [surface.material].flat()) { material.clippingPlanes = planes; material.clipIntersection = true; } });
      }
      nextCake = piece; group.add(piece.group);
    } else if (type === "crochet" && payload.drawing) {
      const pixels = decodeDrawing(payload.drawing); if (!pixels) throw new Error("Invalid drawing");
      const geometry = stitchGeometry(), active = pixels.filter(v => v !== null).length;
      const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: .95 }), active * 2);
      const distances = edgeDistance(pixels), matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), color = new THREE.Color(); let index = 0;
      pixels.forEach((value, i) => { if (value === null) return; const x = (i % 41 - 20) * .037, y = (20 - Math.floor(i / 41)) * .037, depth = Math.min(.24, .035 + Math.sqrt(distances[i]) * .032);
        for (const side of [1, -1]) { rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), side === 1 ? 0 : Math.PI); matrix.compose(new THREE.Vector3(x, y, depth * side), rotation, new THREE.Vector3(.039, .043, .039)); mesh.setMatrixAt(index, matrix); mesh.setColorAt(index++, color.setHex(value)); }
      }); mesh.computeBoundingSphere(); group.add(mesh); fit(group, 2.4, false); collect(group);
    } else if (type === "xmas" && payload.mode === "globe" && payload.globe) {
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
    } else if (type === "crochet") {
      const options = toys;
      const selected = options.find(x => x.id === payload.model) ?? options[0];
      const object = await model(selected.url); fit(object, 2.4, false);
      object.traverse(o => {
        if (blown && (o as THREE.Sprite).isSprite) o.visible = false;
        const mesh = o as THREE.Mesh;
      }); group.add(object);
    }
    if (disposed || ticket !== revision) { release(group); return; }
    activeCake = nextCake; activeGlobe = nextGlobe; activeUnbox = nextUnbox;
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
    if (currentType !== type) { const distance = Math.max(size.x, size.y, size.z, 1) * 2.35; camera.position.set(centre.x + distance * (type === "bouquet" ? .1 : .32), centre.y + distance * (type === "cake" ? .55 : .08), centre.z + distance); currentType = type; }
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
  function cakePoint(event: PointerEvent) {
    if (!activeCake) return null;
    const hit = pick(event); if (!hit) return null;
    let mesh: THREE.Object3D | null = hit.object;
    while (mesh && mesh.userData.index === undefined && !mesh.userData.topper && mesh !== activeCake.group) mesh = mesh.parent;
    const tier = typeof mesh?.userData.index === "number" ? mesh.userData.index : editing?.tools.tier ?? 0;
    const frame = activeCake.frames[Math.min(tier, activeCake.frames.length - 1)];
    const point = activeCake.group.worldToLocal(hit.point.clone());
    return { hit, mesh, tier, ...engine.surfaceUV(frame, point, point.y >= frame.y0 + frame.h - .06) };
  }
  function down(event: PointerEvent) {
    swipeStart = { x: event.clientX, y: event.clientY, t: performance.now() };
    if (!editing || editing.tools.tool === "orbit" || !currentPayload) return;
    event.preventDefault(); canvas.setPointerCapture(event.pointerId); dragStart = { x: event.clientX, y: event.clientY }; stroke = [];
    if (currentType === "cake") { const point = cakePoint(event); if (point && editing.tools.tool === "pipe") stroke.push(point.u, point.v); }
  }
  function move(event: PointerEvent) {
    if (!dragStart || !editing) return;
    if (currentType === "cake" && editing.tools.tool === "pipe") {
      const point = cakePoint(event); if (point && stroke.length < 400) { stroke.push(point.u, point.v); canvas.style.cursor = "crosshair"; }
    }
  }
  function up(event: PointerEvent) {
    if (currentType === "xmas" && activeGlobe && swipeStart) {
      const dt = performance.now() - swipeStart.t;
      const dist = Math.hypot(event.clientX - swipeStart.x, event.clientY - swipeStart.y);
      if (dt < 260 && dist > 60) { activeGlobe.shake(); invalidate(); }
    }
    swipeStart = null;
    if (!dragStart || !editing || !currentPayload) return;
    const start = dragStart; dragStart = null;
    const payload = structuredClone(currentPayload), tool = editing.tools;
    if (currentType === "bouquet" && tool.tool === "move") {
      const stem = payload.stems?.[tool.selectedStem]; if (!stem) return;
      const rect = canvas.getBoundingClientRect(); stem.x = THREE.MathUtils.clamp(stem.x + (event.clientX - start.x) / rect.width * 2, -1, 1); stem.z = THREE.MathUtils.clamp(stem.z + (event.clientY - start.y) / rect.height * 2, -1, 1);
      editing.commit(payload); return;
    }
    if (currentType !== "cake") return;
    const point = cakePoint(event); if (!point) return;
    payload.cake ??= presetCake(payload.model ?? "birthday");
    const tier = payload.cake.t[Math.min(point.tier, payload.cake.t.length - 1)], color = parseInt(tool.color.slice(1), 16);
    if (tool.tool === "pipe") {
      if (!stroke.length) stroke = [point.u, point.v];
      if ((tier.pp?.length ?? 0) >= 120 || payload.cake.t.reduce((sum, t) => sum + (t.pp ?? []).reduce((n, s) => n + s.s.length, 0), 0) + stroke.length > 16000) return;
      tier.pp = [...(tier.pp ?? []), { k: tool.piping, c: color, s: stroke }];
    } else if (tool.tool === "sprinkle") {
      const sp = tier.sp ?? { k: tool.sprinkle, d: 0, seed: 1 };
      if ((sp.at?.length ?? 0) >= 160) return;
      const existing = sp.at ?? []; tier.sp = { ...sp, at: [...existing, point.u, Math.max(0, point.v)], ak: [...(sp.ak ?? Array(existing.length / 2).fill(sp.k)), tool.sprinkle] };
    } else if (tool.tool === "topper") {
      if ((tier.tp?.length ?? 0) >= 40) return;
      tier.tp = [...(tier.tp ?? []), { k: tool.topping, u: point.u, v: point.v, ...(tool.topping >= 3 ? { c: color } : {}) }];
    } else if (tool.tool === "candle") {
      const candle = payload.cake.cd ?? { k: 0, n: 0, c: color }, count = candle.k === 2 ? 1 : candle.n;
      if (count >= 30) return;
      const positions = candle.p ?? Array.from({ length: count }, (_, i) => [i / Math.max(count, 1), .65]).flat();
      payload.cake.cd = { ...candle, n: candle.k === 2 ? candle.n : candle.n + 1, p: candle.k === 2 ? [point.u, Math.max(0, point.v)] : [...positions, point.u, Math.max(0, point.v)] };
    } else if (tool.tool === "erase") {
      const topper = point.mesh?.userData.topper as { tier: number; index: number } | undefined;
      if (topper) payload.cake.t[topper.tier].tp = payload.cake.t[topper.tier].tp?.filter((_, i) => i !== topper.index);
      else if (tier.pp?.length) tier.pp = tier.pp.slice(0, -1);
      else if (tier.tp?.length) tier.tp = tier.tp.slice(0, -1);
      else tier.sp = undefined;
    } else return;
    editing.commit(payload);
  }
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up);
  const cancel = () => { dragStart = null; stroke = []; }; canvas.addEventListener("pointercancel", cancel);
  return { update,
    setEditing: (value: typeof editing) => { editing = value; controls.enabled = !value || value.tools.tool === "orbit"; canvas.style.cursor = controls.enabled ? "grab" : "crosshair"; },
    slice: async () => { if (!currentPayload || currentType !== "cake") return; sliced = !sliced; await update("cake", currentPayload, true); },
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
    snapshot: () => { render(); return canvas.toDataURL("image/png"); }, dispose: () => { disposed = true; revision++; activeGlobe = null; activeUnbox = null; cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", onVisibility); resize.disconnect(); controls.dispose(); canvas.removeEventListener("webglcontextlost", contextLost); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", cancel); disposeResources(); renderer.dispose(); renderer.forceContextLoss(); } };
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

function polkaTexture(color: string) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256; const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = "#282828";
  for (let y = 16; y < 256; y += 32) for (let x = 16; x < 256; x += 32) { ctx.beginPath(); ctx.arc(x + (y % 64 ? 8 : 0), y, 3, 0, Math.PI * 2); ctx.fill(); }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}
function writingTexture(text: string, color: string) {
  const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 256; const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; let fontSize = 110;
  const font = getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily;
  do { ctx.font = `${fontSize}px ${font}`; if (ctx.measureText(text).width < 980) break; fontSize -= 4; } while (fontSize > 20);
  ctx.fillText(text, 512, 128); const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}
function textLabel(text: string, width: number, height: number, accent = "#b9c6ea") {
  const canvas = document.createElement("canvas"); canvas.width = 768; canvas.height = 160; const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fdfdfb"; ctx.fillRect(0, 0, 768, 160); ctx.fillStyle = accent; ctx.fillRect(0, 0, 768, 10); ctx.fillStyle = "#1d1a17"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "48px Sriracha, sans-serif"; ctx.fillText(text, 384, 88, 720);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture })); sprite.scale.set(width, height, 1); return sprite;
}
function photoTexture(image: HTMLImageElement, settings?: ActivityPayload["cakePhoto"]) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512; const ctx = canvas.getContext("2d")!;
  const size = Math.min(image.naturalWidth, image.naturalHeight) / (settings?.zoom ?? 1), x = (image.naturalWidth - size) * (settings?.cropX ?? .5), y = (image.naturalHeight - size) * (settings?.cropY ?? .5);
  if (settings?.mode === "cream") {
    const sample = document.createElement("canvas"); sample.width = sample.height = 48; const paint = sample.getContext("2d")!;
    paint.drawImage(image, x, y, size, size, 0, 0, 48, 48); const pixels = paint.getImageData(0, 0, 48, 48).data;
    ctx.fillStyle = "#fffbf2"; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const i = (y * 48 + x) * 4; ctx.fillStyle = `rgb(${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`; ctx.beginPath(); ctx.ellipse((x + .5) * 512 / 48, (y + .5) * 512 / 48, 6, 5.2, -.25, 0, Math.PI * 2); ctx.fill(); }
  } else ctx.drawImage(image, x, y, size, size, 0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}
function photoOutline(shape: "round" | "square" | "heart") {
  if (shape === "square") return [new THREE.Vector2(-1, -1), new THREE.Vector2(1, -1), new THREE.Vector2(1, 1), new THREE.Vector2(-1, 1)];
  return Array.from({ length: 80 }, (_, i) => { const t = i / 80 * Math.PI * 2; return shape === "heart" ? new THREE.Vector2(Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17) : new THREE.Vector2(Math.cos(t), Math.sin(t)); });
}
function photoCard(image: HTMLImageElement) {
  const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 600; const ctx = canvas.getContext("2d")!; ctx.fillStyle = "#fdfdfb"; ctx.fillRect(0, 0, 512, 600); const size = Math.min(image.naturalWidth, image.naturalHeight); ctx.drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2, size, size, 24, 24, 464, 464);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(.6, .7), new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide })); return mesh;
}
function buildGarland(config: { flowers: number; color: string; tassel: string }) {
  const group = new THREE.Group(), flower = new THREE.SphereGeometry(.045, 8, 6), white = new THREE.MeshStandardMaterial({ color: config.color, roughness: .9 });
  for (let i = 0; i < config.flowers; i++) { const t = i / config.flowers * Math.PI * 2, mesh = new THREE.Mesh(flower, white); mesh.position.set(Math.sin(t) * .28, Math.cos(t) * .38, 0); mesh.rotation.z = -t; mesh.scale.set(1.15, .7, 1); group.add(mesh); }
  const red = new THREE.MeshStandardMaterial({ color: config.tassel, roughness: .7 });
  for (const x of [-.12, .12]) for (let i = 0; i < 8; i++) { const mesh = new THREE.Mesh(flower, i > 5 ? red : white); mesh.position.set(x, -.32 - i * .055, .02); mesh.scale.set(1 - i * .05, 1, 1); group.add(mesh); }
  return group;
}
function stitchGeometry() {
  const left = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.42, .4, 0), new THREE.Vector3(-.22, 0, .14), new THREE.Vector3(0, -.38, 0)]), 5, .13, 5, false);
  const right = left.clone().scale(-1, 1, 1), merged = mergeGeometries([left, right]); left.dispose(); right.dispose(); return merged;
}
function edgeDistance(pixels: (number | null)[]) {
  const d = new Float32Array(1681).fill(1000), queue: number[] = [];
  pixels.forEach((v, i) => { if (v === null || i % 41 === 0 || i % 41 === 40 || i < 41 || i >= 1640) { d[i] = 0; queue.push(i); } });
  for (let head = 0; head < queue.length; head++) { const i = queue[head]; for (const j of [i - 41, i + 41, i % 41 ? i - 1 : -1, i % 41 < 40 ? i + 1 : -1]) if (j >= 0 && j < 1681 && d[j] > d[i] + 1) { d[j] = d[i] + 1; queue.push(j); } }
  return d;
}
