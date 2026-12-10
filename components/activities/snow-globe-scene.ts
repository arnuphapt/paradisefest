import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { GLOBE_BASES, GLOBE_FALLS, type Globe } from "@/lib/activities";

/** Interior of the globe: glTF exported from Blender (cabin, tree, snowman and up to eight "Gift_*" presents). */
export const GLOBE_SCENE_URL = "/scrapbook/xmas/globe/scene.gltf";

const PAL = { ink: "#2e2b45", berry: "#9c1b2e", mint: "#d8e7e4", linen: "#e5d6c2", pink: "#f2c6e3", muted: "#6b6578" };
const R_GLASS = 1.0, R_SNOW = 0.93; // snow stays inside R_SNOW
const GROUND_Y = -0.56, GY = -0.548; // ground plane / where flakes rest
const GROUND_R = Math.sqrt(R_GLASS * R_GLASS - GROUND_Y * GROUND_Y) - 0.002;
const N = 3200, PILE = 2.6, G = 0.55, DRAG = 3.2; // flakes, settled-flake growth, gravity, water drag
const SCENE_SCALE = 0.42, FLIP_ANGLE = -2.0;
const ELEV_MIN = THREE.MathUtils.degToRad(-8), ELEV_MAX = THREE.MathUtils.degToRad(80), ELEV_START = THREE.MathUtils.degToRad(30);
const YAW_PER_PX = 0.009, ELEV_PER_PX = 0.006, STIR_SPEED = 1.4; // STIR_SPEED: px/ms above which a drag counts as shaking
const FALL_PALETTES = [["#ffffff"], [PAL.pink, PAL.linen, PAL.mint, "#ffffff"], [PAL.pink, PAL.berry, "#f7dcee"]];
const FALL_SIZE = [0.11, 0.11, 0.165];
const GLOBE_H = 2.7, GLOBE_DROP = 0.18; // on-screen globe height and centre offset, measured from screenshots at 1440x900

export interface GlobeSceneOptions {
  canvas: HTMLCanvasElement;
  globe: Globe;
  sender: string;
  reducedMotion: boolean;
  /** CSS font-family lists resolved from the page (site fonts), used for the text painted on the snow and the base sticker. */
  fonts: { display: string; body: string };
  /** Space covered by the page chrome (px); the globe is shifted to sit in the free area between them. */
  insets(): { top: number; bottom: number };
  /** A present that has a message was tapped (index into globe.presents). */
  onPresent(index: number): void;
  onReady(): void;
  onError(): void;
}
export interface GlobeScene {
  /** Hop a present and stir the snow (used by the tap path and the accessible present list). */
  openPresent(index: number): void;
  /** Turn the globe upside down / back; returns the new state. */
  flip(): boolean;
  shake(strength?: number): void;
  /** Repaint for new content (the creator's live preview) without rebuilding the scene. */
  update(globe: Globe, sender: string): void;
  dispose(): void;
}

type Hop = { baseY: number; hopT: number; hopH: number };
const wordSeg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("th", { granularity: "word" }) : null;
const graphemeSeg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("th", { granularity: "grapheme" }) : null;
const tokens = (para: string) => (wordSeg ? [...wordSeg.segment(para)].map(s => s.segment) : para.match(/\s+|\S+/g) ?? []);
const graphemes = (t: string) => (graphemeSeg ? [...graphemeSeg.segment(t)].map(s => s.segment) : [...t]);

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  return [c, c.getContext("2d")!];
}
function noise(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, alpha: number, col: string) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = `rgba(${col},${Math.random() * alpha})`;
    ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 3 + 0.5, 0, Math.PI * 2); ctx.fill();
  }
}
// wrap paragraphs at word boundaries (Thai has none in the text, so Intl.Segmenter finds them); line i may be at most maxW(i) wide; an over-long word is split by grapheme
function wrapLines(ctx: CanvasRenderingContext2D, paras: string[], maxW: (line: number) => number) {
  const out: string[] = [];
  for (const para of paras) {
    let cur = "", started = false;
    const fit = (s: string) => ctx.measureText(s).width <= maxW(out.length);
    const push = () => { if (cur.trim() || !started) out.push(cur.trim()); cur = ""; started = true; };
    for (const t of tokens(para)) {
      if (fit(cur + t)) { cur += t; continue; }
      if (/^\s+$/.test(t)) { push(); continue; }
      if (cur.trim()) push();
      if (fit(t)) { cur = t; continue; }
      for (const ch of graphemes(t)) { if (!fit(cur + ch) && cur) push(); cur += ch; }
    }
    if (cur.trim() || !started) push();
  }
  return out;
}
function disposeTree(root: THREE.Object3D) {
  root.traverse(o => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of m.material ? [m.material].flat() : []) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
      mat.dispose();
    }
  });
}

export function createGlobeScene(opts: GlobeSceneOptions): GlobeScene {
  const { canvas, reducedMotion: reduced, fonts } = opts;
  let { globe, sender } = opts;
  const baseOf = (g: Globe) => GLOBE_BASES.find(b => b.id === g.base)?.color ?? GLOBE_BASES[0].color;
  const fallOf = (g: Globe) => Math.max(0, GLOBE_FALLS.findIndex(f => f.id === g.fall));
  const messagesOf = (g: Globe) => g.presents.map(p => p.trim().length > 0);
  let baseColor = baseOf(globe), fallIndex = fallOf(globe), hasMessage = messagesOf(globe);
  const msgFont = (fs: number) => `600 ${fs}px ${fonts.display}`;

  /* ---------- renderer / scene ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const bgCanvas = makeCanvas(512, 1024); // backgrounds are rendered by three so the glass blends correctly
  { const x = bgCanvas[1], g = x.createRadialGradient(256, 380, 20, 256, 420, 700); g.addColorStop(0, "#1d3a2b"); g.addColorStop(0.55, "#10261c"); g.addColorStop(1, "#0a1a14"); x.fillStyle = g; x.fillRect(0, 0, 512, 1024); }
  const bgTex = new THREE.CanvasTexture(bgCanvas[0]); bgTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = bgTex;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  scene.environment = envRT.texture;
  room.dispose();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  let elev = ELEV_START, elevVel = 0, camDist = 6;
  const key = new THREE.DirectionalLight(0xfff4e6, 1.6); key.position.set(-3, 5, 4); scene.add(key);
  const fill = new THREE.DirectionalLight(0xcfe3df, 0.5); fill.position.set(4, 1, -2); scene.add(fill);
  const pivot = new THREE.Group(); // rotates around the globe centre (flip + wobble); snow physics runs in its local space
  pivot.rotation.order = "XZY";
  scene.add(pivot);

  /* ---------- base, sticker, ground ---------- */
  const baseMat = new THREE.MeshPhysicalMaterial({ color: baseColor, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.22, side: THREE.DoubleSide });
  const prof = [[0.0, -1.16], [0.97, -1.16], [1.03, -1.135], [1.05, -1.07], [1.01, -0.98], [0.955, -0.86], [0.925, -0.74], [0.9, -0.665], [0.865, -0.632], [0.0, -0.632]].map(([x, y]) => new THREE.Vector2(x, y));
  pivot.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 128), baseMat));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.022, 16, 128), new THREE.MeshStandardMaterial({ color: 0xd8ab55, metalness: 1, roughness: 0.22 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.63; pivot.add(ring);

  const [bc, bctx] = makeCanvas(1024, 1024);
  const bottomTex = new THREE.CanvasTexture(bc); bottomTex.colorSpace = THREE.SRGBColorSpace; bottomTex.anisotropy = 8;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.97, 96), new THREE.MeshStandardMaterial({ map: bottomTex, roughness: 0.9 }));
  bottom.rotation.x = Math.PI / 2; bottom.position.y = -1.162; pivot.add(bottom);
  function drawBottom() { // felt + the sticker you see when the globe is flipped
    const ctx = bctx, W = 1024, hsl = { h: 0, s: 0, l: 0 };
    new THREE.Color(baseColor).getHSL(hsl);
    ctx.fillStyle = new THREE.Color().setHSL(hsl.h, hsl.s * 0.7, Math.max(0.12, hsl.l * 0.75)).getStyle();
    ctx.fillRect(0, 0, W, W);
    noise(ctx, W, W, 9000, 0.08, "255,255,255"); noise(ctx, W, W, 9000, 0.10, "0,0,0");
    ctx.save(); ctx.translate(W / 2, W / 2);
    ctx.fillStyle = PAL.linen; ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.berry; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 278, 0, Math.PI * 2); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = PAL.muted; ctx.font = `600 44px ${fonts.body}`; ctx.fillText("ทำให้คุณโดย", 0, -95);
    ctx.fillStyle = PAL.ink;
    let fs = 130; const name = sender || " ";
    ctx.font = `600 ${fs}px ${fonts.display}`;
    while (ctx.measureText(name).width > 460 && fs > 40) { fs -= 6; ctx.font = `600 ${fs}px ${fonts.display}`; }
    ctx.fillText(name, 0, 15);
    ctx.fillStyle = PAL.muted; ctx.font = `600 34px ${fonts.body}`; ctx.fillText(String(new Date().getFullYear()), 0, 130);
    ctx.restore();
    bottomTex.needsUpdate = true;
  }

  const [gc, gctx] = makeCanvas(1024, 1024);
  const groundTex = new THREE.CanvasTexture(gc); groundTex.colorSpace = THREE.SRGBColorSpace; groundTex.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(GROUND_R, 128), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.55 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND_Y; pivot.add(ground);
  const bank = new THREE.Mesh(new THREE.CylinderGeometry(GROUND_R, 0.78, 0.075, 128, 1, true), new THREE.MeshStandardMaterial({ color: 0xe6efed, roughness: 0.95 }));
  bank.position.y = (GROUND_Y - 0.632) / 2; pivot.add(bank);
  function drawGround() { // the message goes in the clear strip in front of the presents (canvas bottom = towards the camera)
    const ctx = gctx, W = 1024;
    const g = ctx.createRadialGradient(W / 2, W / 2, 50, W / 2, W / 2, W / 2); g.addColorStop(0, "#eaf2f0"); g.addColorStop(1, PAL.mint);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
    noise(ctx, W, W, 5000, 0.25, "255,255,255");
    const src = (globe.text ?? "").split("\n");
    ctx.fillStyle = PAL.berry; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const TOP = 785, R = W / 2 - 30, MAX_FS = 44, MIN_FS = 22;
    const chord = (y: number, fs: number) => { const e = y + fs / 2 - W / 2; return Math.min(560, 2 * Math.sqrt(Math.max(0, R * R - e * e)) - fs); };
    let fs = MAX_FS, out: string[] = [], lh = 0;
    for (; fs >= MIN_FS; fs -= 2) {
      ctx.font = msgFont(fs); lh = fs * 1.3;
      const lineY = (i: number) => TOP + fs / 2 + i * lh, size = fs;
      out = wrapLines(ctx, src, i => chord(lineY(i), size));
      if (out.every((l, i) => chord(lineY(i), size) >= size * 3 && ctx.measureText(l).width <= chord(lineY(i), size))) break;
    }
    if (fs < MIN_FS) { // still too long: keep what fits at the smallest size
      fs = MIN_FS; ctx.font = msgFont(fs); lh = fs * 1.3;
      const size = fs, lineY = (i: number) => TOP + size / 2 + i * lh;
      out = wrapLines(ctx, src, i => chord(lineY(i), size));
      let n = 0; while (n < out.length && chord(lineY(n), size) >= size * 3) n++;
      if (n < out.length) { out = out.slice(0, n); out[n - 1] = out[n - 1].replace(/.$/u, "…"); }
    }
    out.forEach((l, i) => ctx.fillText(l, W / 2, TOP + fs / 2 + i * lh));
    groundTex.needsUpdate = true;
  }

  /* ---------- inside objects (glTF) ---------- */
  const insideGroup = new THREE.Group(); insideGroup.position.set(0, GROUND_Y - 0.005, -0.2); pivot.add(insideGroup);
  const gifts: THREE.Object3D[] = [];
  const hopOf = (o: THREE.Object3D) => o.userData as Hop;
  let disposed = false;
  new GLTFLoader().loadAsync(GLOBE_SCENE_URL).then(gltf => {
    const m = gltf.scene;
    if (disposed) { disposeTree(m); return; }
    m.scale.setScalar(SCENE_SCALE);
    m.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      for (const mt of [mesh.material].flat()) { const s = mt as THREE.MeshStandardMaterial; if (s.map) s.map.colorSpace = THREE.SRGBColorSpace; s.envMapIntensity = 0.9; }
    });
    insideGroup.add(m);
    m.traverse(o => { if (/^Gift/i.test(o.name) && !/^Gift/i.test(o.parent?.name || "")) gifts.push(o); }); // every top-level "Gift_*" node is a present
    gifts.sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true })).splice(globe.presents.length);
    gifts.forEach(g => { g.userData = { baseY: g.position.y, hopT: 1, hopH: 0 } satisfies Hop; });
    opts.onReady();
  }).catch(() => { if (!disposed) opts.onError(); });

  /* ---------- glass ---------- */
  const glass = new THREE.Mesh(new THREE.SphereGeometry(R_GLASS, 128, 96), new THREE.MeshPhysicalMaterial({ color: 0xd8e7e4, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.08, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, side: THREE.FrontSide }));
  glass.renderOrder = 10; pivot.add(glass);
  const rim = new THREE.Mesh(new THREE.SphereGeometry(R_GLASS * 1.001, 128, 96), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uPow: { value: 2.6 }, uStr: { value: 0.75 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uPow; uniform float uStr; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), uPow); gl_FragColor = vec4(vec3(0.85,0.91,0.89) * f * uStr, 1.0); }`,
  }));
  rim.renderOrder = 11; pivot.add(rim);
  // specular highlights live in world space, so they stay put when the globe flips
  const [hc, hctx] = makeCanvas(256, 256);
  { const g = hctx.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.35, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); hctx.fillStyle = g; hctx.fillRect(0, 0, 256, 256); }
  const hlMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, rotation: 0.7, opacity: 0.55 });
  const highlight = new THREE.Sprite(hlMat); highlight.scale.set(0.42, 0.2, 1); highlight.renderOrder = 12; scene.add(highlight);
  const hl2 = new THREE.Sprite(hlMat.clone()); hl2.material.opacity = 0.25; hl2.scale.set(0.12, 0.08, 1); hl2.renderOrder = 12; scene.add(hl2);
  const [sc, sctx] = makeCanvas(256, 256);
  { const g = sctx.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); sctx.fillStyle = g; sctx.fillRect(0, 0, 256, 256); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.17; scene.add(shadow);

  /* ---------- snow particles ---------- */
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N), baseSz = new Float32Array(N);
  const st = new Uint8Array(N); // 0 floating, 1 resting on ground, 2 resting on glass
  // per-flake tumble so hearts / glitter don't all face the same way: rot = in-plane angle, sq = horizontal squash (flake flipping over)
  const rot = new Float32Array(N), sq = new Float32Array(N), spinBase = new Float32Array(N), spinRate = new Float32Array(N), swingPh = new Float32Array(N), swingW = new Float32Array(N), swingAmp = new Float32Array(N), flipPh = new Float32Array(N), flipW = new Float32Array(N), swayDir = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    baseSz[i] = 0.55 + Math.random() * 0.9; sz[i] = baseSz[i];
    spinBase[i] = Math.random() * Math.PI * 2; spinRate[i] = (Math.random() - 0.5) * 1.2;
    swingPh[i] = Math.random() * Math.PI * 2; swingW[i] = 1.1 + Math.random() * 1.4; swingAmp[i] = 0.25 + Math.random() * 0.55;
    flipPh[i] = Math.random() * Math.PI * 2; flipW[i] = 0.7 + Math.random() * 1.6; swayDir[i] = Math.random() * Math.PI * 2;
    rot[i] = spinBase[i]; sq[i] = 1;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  pGeo.setAttribute("aSize", new THREE.BufferAttribute(sz, 1).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute("aRot", new THREE.BufferAttribute(rot, 1).setUsage(THREE.DynamicDrawUsage));
  pGeo.setAttribute("aSq", new THREE.BufferAttribute(sq, 1).setUsage(THREE.DynamicDrawUsage));
  const pMat = new THREE.PointsMaterial({ size: 0.034, sizeAttenuation: true, transparent: true, depthWrite: false, vertexColors: true, alphaTest: 0.02 });
  pMat.onBeforeCompile = sh => { // per-flake size, rotation and squash inside the point sprite (checked against the point shader chunks of three r187)
    sh.vertexShader = "attribute float aSize;\nattribute float aRot;\nattribute float aSq;\nvarying float vRot;\nvarying float vSq;\n" +
      sh.vertexShader.replace("gl_PointSize = size;", "gl_PointSize = size * aSize; vRot = aRot; vSq = aSq;");
    sh.fragmentShader = "varying float vRot;\nvarying float vSq;\n" + sh.fragmentShader.replace("#include <map_particle_fragment>", `
      #ifdef USE_MAP
      vec2 pc = gl_PointCoord - 0.5;
      float cr = cos(vRot), sr = sin(vRot);
      pc = vec2(cr * pc.x - sr * pc.y, sr * pc.x + cr * pc.y);
      pc.x /= max(vSq, 0.08);
      if (abs(pc.x) > 0.5 || abs(pc.y) > 0.5) discard;
      vec2 uv = ( uvTransform * vec3( pc.x + 0.5, 1.0 - ( pc.y + 0.5 ), 1 ) ).xy;
        diffuseColor *= texture2D( map, uv );
      #endif
    `);
  };
  const points = new THREE.Points(pGeo, pMat); points.renderOrder = 2; points.frustumCulled = false; pivot.add(points);
  function spriteTexture(kind: number) {
    const [c, x] = makeCanvas(64, 64); x.translate(32, 32);
    if (kind === 0) {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(250,252,255,0.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30, 0, Math.PI * 2); x.fill();
    } else if (kind === 1) {
      x.fillStyle = "#fff"; x.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 28, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      x.closePath(); x.fill();
    } else {
      x.fillStyle = "#fff"; x.beginPath(); x.scale(0.72, 0.72); x.translate(0, 4); // keep the heart inside the circle the sprite can rotate in
      x.moveTo(0, 22); x.bezierCurveTo(-34, -2, -18, -30, 0, -12); x.bezierCurveTo(18, -30, 34, -2, 0, 22); x.fill();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function paintFall() {
    pMat.map?.dispose(); pMat.map = spriteTexture(fallIndex); pMat.size = FALL_SIZE[fallIndex]; pMat.needsUpdate = true;
    const pal = FALL_PALETTES[fallIndex].map(h => new THREE.Color(h)); for (let i = 0; i < N; i++) { const cc = pal[(Math.random() * pal.length) | 0]; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
    pGeo.attributes.color.needsUpdate = true;
  }
  paintFall();
  function settleAll() {
    for (let i = 0; i < N; i++) {
      let x: number, z: number;
      do { x = (Math.random() * 2 - 1) * (GROUND_R - 0.03); z = (Math.random() * 2 - 1) * (GROUND_R - 0.03); } while (x * x + z * z > (GROUND_R - 0.03) ** 2);
      pos[i * 3] = x; pos[i * 3 + 1] = GY + Math.random() * 0.02; pos[i * 3 + 2] = z;
      vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0;
      st[i] = 1; sz[i] = baseSz[i] * PILE; rot[i] = Math.random() * Math.PI * 2; sq[i] = 0.6 + Math.random() * 0.4;
    }
  }

  /* ---------- state & interaction ---------- */
  let energy = 0, swirl = 0, stirDir = 0;
  let wobZ = 0, wobX = 0, wobVZ = 0, wobVX = 0;
  let flipped = false, flipA = 0, flipFrom = 0, flipTo = 0, flipT = 1;
  let yaw = 0, yawVel = 0, dragging = false, lastX = 0, lastY = 0, lastT = 0, downX = 0, downY = 0, downT = 0;
  const _q = new THREE.Quaternion(), _g = new THREE.Vector3();
  const gravityLocal = () => { _q.copy(pivot.quaternion).invert(); return _g.set(0, -1, 0).applyQuaternion(_q); };

  function stir(strength: number, dirX = 0) {
    if (reduced) return; // reduced motion: the snow stays settled
    strength = Math.min(1, strength);
    const gl = gravityLocal();
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      if (st[i] !== 0) {
        if (Math.random() > strength * 1.6) continue;
        st[i] = 0;
        pos[k] -= gl.x * 0.01; pos[k + 1] -= gl.y * 0.01; pos[k + 2] -= gl.z * 0.01;
        const up = 0.5 + Math.random() * 1.6;
        vel[k] = -gl.x * up * strength * 2 + (Math.random() - 0.5) * 1.4 * strength + dirX * 0.6;
        vel[k + 1] = -gl.y * up * strength * 2 + (Math.random() - 0.5) * 0.8 * strength;
        vel[k + 2] = -gl.z * up * strength * 2 + (Math.random() - 0.5) * 1.4 * strength;
      } else {
        vel[k] += (Math.random() - 0.5) * strength * 1.2 + dirX * 0.4;
        vel[k + 1] += (Math.random() - 0.3) * strength * 1.0;
        vel[k + 2] += (Math.random() - 0.5) * strength * 1.2;
      }
    }
    swirl += ((Math.random() - 0.5) * 3 + dirX * 2) * strength;
  }

  const raycaster = new THREE.Raycaster(), _ndc = new THREE.Vector2(), _box = new THREE.Box3(), _c = new THREE.Vector3();
  const rect = () => { const r = canvas.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width || 1, h: r.height || 1 }; };
  // first object under a screen point -> the present it belongs to (null if the tree etc. is in front)
  function giftUnder(px: number, py: number) {
    const s = rect();
    _ndc.set((px - s.l) / s.w * 2 - 1, -((py - s.t) / s.h) * 2 + 1);
    raycaster.setFromCamera(_ndc, camera);
    const hit = raycaster.intersectObject(insideGroup, true)[0];
    for (let o: THREE.Object3D | null = hit?.object ?? null; o; o = o.parent) if (gifts.includes(o)) return o;
    return null;
  }
  // slop = how many px away from a present still counts (presents are tiny on a phone)
  function giftAt(e: PointerEvent, slop = 0) {
    if (!gifts.length || flipped) return null;
    const direct = giftUnder(e.clientX, e.clientY);
    if (direct || !slop) return direct;
    const s = rect();
    let best: THREE.Object3D | null = null, bestD = Infinity;
    for (const g of gifts) {
      _box.setFromObject(g);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let k = 0; k < 8; k++) {
        _c.set(k & 1 ? _box.max.x : _box.min.x, k & 2 ? _box.max.y : _box.min.y, k & 4 ? _box.max.z : _box.min.z).project(camera);
        const sx = s.l + (_c.x + 1) / 2 * s.w, sy = s.t + (1 - _c.y) / 2 * s.h;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      const d = Math.hypot(Math.max(x0 - e.clientX, 0, e.clientX - x1), Math.max(y0 - e.clientY, 0, e.clientY - y1));
      if (d > slop) continue;
      _box.getCenter(_c).project(camera);
      const visible = giftUnder(s.l + (_c.x + 1) / 2 * s.w, s.t + (1 - _c.y) / 2 * s.h) === g;
      const score = d + (visible ? 0 : slop); // hidden ones only win if nothing visible is close
      if (score < bestD) { bestD = score; best = g; }
    }
    return best;
  }
  let giftOpened = false, nextCue = 2.5;
  // stacked boxes (Gift_1 + Gift_1b) hop together when the bottom one hops
  const hop = (g: THREE.Object3D, height: number) => { if (reduced) return; gifts.forEach(o => { if (o === g || o.name.startsWith(g.name)) { hopOf(o).hopT = 0; hopOf(o).hopH = height; } }); };
  function openPresent(index: number) {
    const g = gifts[index]; if (!g) return;
    hop(g, 0.28); stir(0.25);
  }
  function cueGifts(t: number) { // until a present is opened, one with a message gives a little hop every few seconds as a cue
    if (reduced || giftOpened || !gifts.length || t < nextCue) return;
    nextCue = t + 3.5;
    const withMsg = gifts.filter((_, i) => hasMessage[i]);
    const g = withMsg[(Math.random() * withMsg.length) | 0];
    if (g && hopOf(g).hopT >= 1) hop(g, 0.1);
  }

  const onDown = (e: PointerEvent) => {
    dragging = true; lastX = downX = e.clientX; lastY = downY = e.clientY; lastT = downT = performance.now();
    yawVel = 0; elevVel = 0; canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) { canvas.style.cursor = giftAt(e) ? "pointer" : ""; return; }
    const now = performance.now(), dt = Math.max(8, now - lastT), dx = e.clientX - lastX, dy = e.clientY - lastY;
    const speed = Math.hypot(dx, dy) / dt; // px per ms
    yaw += dx * YAW_PER_PX;
    elev = THREE.MathUtils.clamp(elev + dy * ELEV_PER_PX, ELEV_MIN, ELEV_MAX);
    if (!reduced) {
      yawVel = yawVel * 0.6 + (dx * YAW_PER_PX / (dt / 1000)) * 0.4;
      elevVel = elevVel * 0.6 + (dy * ELEV_PER_PX / (dt / 1000)) * 0.4;
      if (speed > STIR_SPEED) energy += Math.min(speed - STIR_SPEED, 5) * 0.3;
      stirDir = Math.sign(dx) * Math.min(1, Math.abs(dx) / 30);
    }
    lastX = e.clientX; lastY = e.clientY; lastT = now;
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (performance.now() - lastT > 80) yawVel = elevVel = 0; // held still before letting go
    const touch = e.pointerType !== "mouse"; // fingers wobble more than a mouse
    const tap = Math.hypot(e.clientX - downX, e.clientY - downY) < (touch ? 14 : 8) && performance.now() - downT < (touch ? 550 : 400);
    if (tap && e.type === "pointerup") {
      const g = giftAt(e, touch ? 36 : 16);
      if (g) { const i = gifts.indexOf(g); openPresent(i); if (hasMessage[i]) { giftOpened = true; opts.onPresent(i); } }
    }
  };
  canvas.addEventListener("pointerdown", onDown); canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp); canvas.addEventListener("pointercancel", onUp);

  // device shake. iOS only shares motion after a tap, so it is requested from the first tap on the globe (never on load)
  const onMotion = (e: DeviceMotionEvent) => {
    const a = e.acceleration;
    if (!a || a.x == null || a.y == null || a.z == null) return;
    const mag = Math.hypot(a.x, a.y, a.z);
    if (mag > 2.5) { energy += (mag - 2.5) * 0.05; wobVZ += a.x * 0.004; }
  };
  const dme = typeof DeviceMotionEvent !== "undefined" ? (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<"granted" | "denied"> }) : null;
  let motionOn = false;
  const askMotion = () => { dme!.requestPermission!().then(r => { if (r === "granted" && !disposed) { window.addEventListener("devicemotion", onMotion); motionOn = true; } }).catch(() => {}); };
  const needsAsk = !reduced && typeof dme?.requestPermission === "function";
  if (needsAsk) canvas.addEventListener("pointerup", askMotion, { once: true });
  else if (!reduced && dme) { window.addEventListener("devicemotion", onMotion); motionOn = true; }

  /* ---------- physics ---------- */
  function step(dt: number) {
    const gl = gravityLocal(), damp = Math.exp(-DRAG * dt);
    swirl *= Math.exp(-0.7 * dt);
    const grow = Math.min(1, dt * 1.6), shrink = Math.min(1, dt * 8);
    for (let i = 0; i < N; i++) {
      const k = i * 3, tgt = st[i] === 1 ? baseSz[i] * PILE : baseSz[i];
      sz[i] += (tgt - sz[i]) * (tgt > sz[i] ? grow : shrink);
      let x = pos[k], y = pos[k + 1], z = pos[k + 2];
      if (st[i] === 1) { if (gl.y > -0.35) st[i] = 0; else continue; }
      else if (st[i] === 2) {
        const r = Math.hypot(x, y, z) || 1;
        if (gl.y < -0.35 || (x * gl.x + y * gl.y + z * gl.z) / r < 0.3) st[i] = 0; else continue; // upright again: slide off the glass
      }
      let vx = vel[k], vy = vel[k + 1], vz = vel[k + 2];
      swingPh[i] += swingW[i] * dt; flipPh[i] += flipW[i] * dt; spinBase[i] += spinRate[i] * dt;
      rot[i] = spinBase[i] + swingAmp[i] * Math.sin(swingPh[i]);
      sq[i] = 0.3 + 0.7 * Math.abs(Math.cos(flipPh[i]));
      const sway = Math.cos(swingPh[i]) * 0.14 * swingAmp[i]; // leaf-like side-to-side sway + swirl around the globe axis
      vx += gl.x * G * dt + Math.cos(swayDir[i]) * sway * dt - z * swirl * dt;
      vy += gl.y * G * dt;
      vz += gl.z * G * dt + Math.sin(swayDir[i]) * sway * dt + x * swirl * dt;
      vx *= damp; vy *= damp; vz *= damp;
      x += vx * dt; y += vy * dt; z += vz * dt;
      if (y < GY) {
        y = GY + Math.random() * 0.02;
        if (gl.y < -0.35) { st[i] = 1; vx = vy = vz = 0; sq[i] = Math.max(sq[i], 0.6); } else vy = Math.abs(vy) * 0.3;
      }
      const r = Math.hypot(x, y, z);
      if (r > R_SNOW) {
        const s = R_SNOW / r; x *= s; y *= s; z *= s;
        const nx = x / R_SNOW, ny = y / R_SNOW, nz = z / R_SNOW, vn = vx * nx + vy * ny + vz * nz;
        if (vn > 0) { vx -= nx * vn * 1.2; vy -= ny * vn * 1.2; vz -= nz * vn * 1.2; }
        if (gl.y > -0.35 && nx * gl.x + ny * gl.y + nz * gl.z > 0.45 && Math.hypot(vx, vy, vz) < 0.3) { st[i] = 2; vx = vy = vz = 0; } // upright: slide down the wall instead of sticking
      }
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; vel[k] = vx; vel[k + 1] = vy; vel[k + 2] = vz;
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aSize.needsUpdate = true;
    pGeo.attributes.aRot.needsUpdate = true; pGeo.attributes.aSq.needsUpdate = true;
  }

  /* ---------- layout & loop ---------- */
  function placeCamera() {
    camera.position.set(0, Math.sin(elev) * camDist - 0.1, Math.cos(elev) * camDist);
    camera.lookAt(0, -0.12, 0);
    const toCam = camera.position.clone().normalize(); // glass highlights follow the camera so they stay on the side facing the viewer
    highlight.position.copy(toCam.clone().add(new THREE.Vector3(-0.55, 0.75, 0.2)).normalize()).multiplyScalar(R_GLASS * 1.01);
    hl2.position.copy(toCam.clone().add(new THREE.Vector3(0.55, -0.35, 0)).normalize()).multiplyScalar(R_GLASS * 1.01);
  }
  function layout() {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const { top, bottom } = opts.insets();
    const fovT = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // visible height in world units: portrait phones keep the globe big (2.75); wide screens pull back (up to 3.7)
    const fitH = THREE.MathUtils.lerp(2.75, 3.7, THREE.MathUtils.smoothstep(camera.aspect, 0.8, 1.4));
    // and never taller than the free band between the top bar and the dock (globe on screen ~ GLOBE_H world units incl. perspective)
    const free = Math.max(1, h - top - bottom - 24);
    camDist = Math.max(fitH / (2 * fovT), 2.6 / (2 * fovT * camera.aspect), (GLOBE_H * h / free) / (2 * fovT));
    // centre the globe in that band; the globe reads ~GLOBE_DROP world units below the look-at point, so lift it by that much too
    const pxPerUnit = h / (2 * camDist * fovT);
    camera.setViewOffset(w, h, 0, THREE.MathUtils.clamp((bottom - top) / 2 + GLOBE_DROP * pxPerUnit, 0, h * 0.25), w, h);
    placeCamera();
  }
  const resize = new ResizeObserver(layout); resize.observe(canvas);
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let last = performance.now(), raf = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
    if (energy > 0.001) { stir(Math.min(1, energy), stirDir); energy = 0; }
    wobVZ += -wobZ * 40 * dt; wobVX += -wobX * 40 * dt; // wobble spring
    wobVZ *= Math.exp(-4 * dt); wobVX *= Math.exp(-4 * dt);
    wobZ = THREE.MathUtils.clamp(wobZ + wobVZ * dt * 6, -0.35, 0.35); wobX = THREE.MathUtils.clamp(wobX + wobVX * dt * 6, -0.3, 0.3);
    if (flipT < 1) { flipT = Math.min(1, flipT + dt / 1.2); flipA = flipFrom + (flipTo - flipFrom) * ease(flipT); }
    if (!dragging) { // spin inertia; the water lags behind the glass, so turning nudges floating snow the other way
      yaw += yawVel * dt; yawVel *= Math.exp(-2.2 * dt);
      if (Math.abs(elevVel) > 1e-3) {
        elev = THREE.MathUtils.clamp(elev + elevVel * dt, ELEV_MIN, ELEV_MAX);
        if (elev === ELEV_MIN || elev === ELEV_MAX) elevVel = 0;
        elevVel *= Math.exp(-3 * dt);
      }
    }
    placeCamera();
    swirl -= THREE.MathUtils.clamp(yawVel, -8, 8) * dt * 0.6;
    cueGifts(now / 1000);
    for (const g of gifts) {
      const u = hopOf(g);
      if (u.hopT < 1) { u.hopT = Math.min(1, u.hopT + dt / 0.55); g.position.y = u.baseY + Math.sin(Math.PI * u.hopT) * u.hopH; g.rotation.y += Math.sin(u.hopT * Math.PI * 4) * 0.02; }
      else g.position.y = u.baseY;
    }
    pivot.rotation.set(flipA + wobX, yaw, wobZ); // yaw in the globe's own frame first, then flip / wobble tilt it in world space
    pivot.updateMatrixWorld();
    step(dt);
    renderer.render(scene, camera);
  }

  const lost = (e: Event) => { e.preventDefault(); if (!disposed) opts.onError(); };
  canvas.addEventListener("webglcontextlost", lost);
  settleAll(); drawGround(); drawBottom(); layout();
  raf = requestAnimationFrame(frame);
  // redraw the painted text once the site fonts are available
  const fontLoads = typeof document !== "undefined" && document.fonts?.load ? Promise.all([document.fonts.load(msgFont(40), globe.text ?? "ก"), document.fonts.load(`600 100px ${fonts.display}`, sender || "ก"), document.fonts.load(`600 40px ${fonts.body}`, "ทำให้คุณโดย")]) : Promise.resolve();
  fontLoads.then(() => { if (!disposed) { drawGround(); drawBottom(); } }).catch(() => {});

  return {
    openPresent: i => { openPresent(i); if (hasMessage[i]) giftOpened = true; },
    flip: () => {
      flipped = !flipped; flipFrom = flipA; flipTo = flipped ? FLIP_ANGLE : 0; flipT = reduced ? 1 : 0;
      if (reduced) flipA = flipTo;
      return flipped;
    },
    shake: (strength = 0.9) => { stir(strength); if (!reduced) wobVZ += (Math.random() - 0.5) * 0.8; },
    update(next, name) {
      const prev = globe, prevSender = sender;
      globe = next; sender = name; hasMessage = messagesOf(next);
      if (next.fall !== prev.fall) { fallIndex = fallOf(next); paintFall(); }
      if (next.base !== prev.base) { baseColor = baseOf(next); baseMat.color.set(baseColor); }
      if (next.text !== prev.text) drawGround();
      if (name !== prevSender || next.base !== prev.base) drawBottom();
    },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); resize.disconnect();
      canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerup", askMotion); canvas.removeEventListener("webglcontextlost", lost);
      if (motionOn) window.removeEventListener("devicemotion", onMotion);
      disposeTree(scene);
      bgTex.dispose(); envRT.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
