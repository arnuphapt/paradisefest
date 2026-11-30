// Procedural krathong parts. Bases and decorations are sculpted from folded/cupped petal sheets,
// lathe bodies and a few primitives, all with baked per-vertex colour gradients, then merged into
// one solid geometry (+ one emissive "glow" geometry for flames and incense tips), so a whole
// krathong costs two draw calls in the river.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  defaultColor,
  type KrathongBase,
  type KrathongItem,
  type KrathongKind,
  type KrathongPayload,
} from "@/lib/krathong";

export const BASE_TOP: Record<KrathongBase, number> = { banana: 0.28, lotus: 0.26, bread: 0.27 };

interface PartGeo {
  solid: THREE.BufferGeometry | null;
  glow: THREE.BufferGeometry | null;
}

const WHITE = new THREE.Color(1, 1, 1);
const tmpC = new THREE.Color();

// Shared texture atlas: u < 0.75 is banana-leaf detail (midrib, parallel veins, fibre),
// 0.775-0.875 is a vein-free leaf strip (top disc), u > 0.9 is plain white. Leaf parts keep real UVs into the leaf area; every other part
// samples the white corner so one material (one draw call) serves the whole krathong.
const LEAF_U0 = 0.015;
const LEAF_U1 = 0.735;
const WHITE_U = 0.95;
// vein-free leaf strip for the flat top disc: soft fibre only, rougher (no parallel bands, no glare)
const DISC_U0 = 0.775;
const DISC_U1 = 0.875;

/** Collects transformed, colour-tinted copies of indexed geometries (position, normal, uv, color). */
class Parts {
  private solid: THREE.BufferGeometry[] = [];
  private glow: THREE.BufferGeometry[] = [];

  add(geo: THREE.BufferGeometry, tint: THREE.ColorRepresentation | null, matrix: THREE.Matrix4, glow = false) {
    const g = geo.clone();
    g.applyMatrix4(matrix);
    const n = g.attributes.position.count;
    if (!geo.userData.leaf) {
      const uv = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        uv[i * 2] = WHITE_U;
        uv[i * 2 + 1] = 0.5;
      }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    const t = tint == null ? WHITE : tmpC.set(tint);
    const src = g.attributes.color as THREE.BufferAttribute | undefined;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (src ? src.getX(i) : 1) * t.r;
      arr[i * 3 + 1] = (src ? src.getY(i) : 1) * t.g;
      arr[i * 3 + 2] = (src ? src.getZ(i) : 1) * t.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    (glow ? this.glow : this.solid).push(g);
  }

  /** add() for a geometry built just for this call. */
  put(geo: THREE.BufferGeometry, tint: THREE.ColorRepresentation | null, matrix: THREE.Matrix4, glow = false) {
    this.add(geo, tint, matrix, glow);
    geo.dispose();
  }

  build(): PartGeo {
    const merge = (list: THREE.BufferGeometry[]) => {
      if (!list.length) return null;
      const m = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      return m;
    };
    return { solid: merge(this.solid), glow: merge(this.glow) };
  }
}

function trs(px: number, py: number, pz: number, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, "YXZ"));
  return new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(sx, sy, sz));
}

/**
 * Places a petal (built growing along +Y, outer face toward +Z) at angle `a` around the Y axis,
 * radius r, height y, leaning outward by `tilt` radians from vertical, then rolled about its own axis.
 */
function petalAt(a: number, r: number, y: number, tilt: number, s = 1, roll = 0) {
  const m = new THREE.Matrix4().makeRotationY(Math.PI / 2 - a);
  m.multiply(new THREE.Matrix4().makeRotationX(tilt));
  if (roll) m.multiply(new THREE.Matrix4().makeRotationY(roll));
  m.multiply(new THREE.Matrix4().makeScale(s, s, s));
  return m.setPosition(Math.cos(a) * r, y, Math.sin(a) * r);
}

/** Paints a colour attribute from local vertex positions. */
function paint(geo: THREE.BufferGeometry, fn: (x: number, y: number, z: number, out: THREE.Color) => void) {
  const p = geo.attributes.position;
  const arr = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    fn(p.getX(i), p.getY(i), p.getZ(i), c.setRGB(1, 1, 1));
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return geo;
}

function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface PetalSpec {
  w: number; // max half width
  h: number; // length
  cols: number; // even = has a centre crease vertex line
  rows: number;
  shape: (v: number) => number; // half-width profile 0..1 along the length
  fold?: number; // V crease (folded leaf)
  cup?: number; // U cup across the width
  curl?: number; // tip bends outward (+) or inward (-)
  ruffle?: number;
  wave?: number;
  round?: number; // pulls the edge corners of the tip down (rounded petal end)
  phase?: number;
  leaf?: boolean; // samples the leaf-vein texture
  color: (u: number, v: number, out: THREE.Color) => void;
}

/**
 * A petal/leaf sheet: grid across u (-1..1) and up v (0..1), shaped, creased, cupped and curled.
 * A folded sheet is built as two halves that do not share vertices, so the crease stays sharp.
 */
function petal(s: PetalSpec) {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const uvs: number[] = [];
  const c = new THREE.Color();
  const ph = s.phase ?? 0;
  const grid = (u0: number, u1: number, cols: number) => {
    const start = pos.length / 3;
    for (let r = 0; r <= s.rows; r++) {
      const v = r / s.rows;
      const hw = s.w * s.shape(v);
      for (let k = 0; k <= cols; k++) {
        const u = u0 + ((u1 - u0) * k) / cols;
        const y = s.h * v * (1 - (s.round ?? 0) * u * u * v * v);
        const z =
          -Math.abs(u) * hw * (s.fold ?? 0) -
          u * u * hw * (s.cup ?? 0) +
          (s.curl ?? 0) * s.h * v * v +
          (s.ruffle ?? 0) * s.w * Math.sin(u * 7 + v * 5 + ph) * v +
          (s.wave ?? 0) * s.h * Math.sin(v * 7 + ph) * v;
        pos.push(u * hw, y, z);
        uvs.push((LEAF_U0 + LEAF_U1) / 2 + (u * (LEAF_U1 - LEAF_U0)) / 2, v);
        s.color(u, v, c.setRGB(1, 1, 1));
        col.push(c.r, c.g, c.b);
      }
    }
    const w = cols + 1;
    for (let r = 0; r < s.rows; r++) {
      for (let k = 0; k < cols; k++) {
        const a = start + r * w + k;
        idx.push(a, a + 1, a + w + 1, a, a + w + 1, a + w);
      }
    }
  };
  if (s.fold) {
    grid(-1, 0, s.cols / 2);
    grid(0, 1, s.cols / 2);
  } else grid(-1, 1, s.cols);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.userData.leaf = !!s.leaf;
  g.computeVertexNormals();
  return g;
}

const lathe = (pts: [number, number][], seg: number) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

// petal outlines
const leafTip = (v: number) => Math.pow(1 - Math.pow(v, 2.2), 0.75); // wide, then rounding into a point
const ogive = (v: number) => 0.22 * (1 - v) + Math.sin(Math.PI * Math.pow(v, 0.75)) * 0.85;
const roundTip = (v: number) => Math.sqrt(Math.max(0.02, 1 - ((v - 0.6) / 0.64) ** 2));
const fan = (v: number) => 0.45 + 0.55 * Math.sqrt(v);

/** Banana-leaf gradient: darker base, lighter tip, pale midrib stripe, darker edges. */
function leafColor(dark: string, light: string, vein: string) {
  const d = new THREE.Color(dark);
  const l = new THREE.Color(light);
  const vn = new THREE.Color(vein);
  return (u: number, v: number, out: THREE.Color) => {
    out.copy(d).lerp(l, Math.pow(v, 0.85));
    out.lerp(vn, Math.max(0, 1 - Math.abs(u) * 3) * 0.3 * (1 - v * 0.6));
    out.multiplyScalar(0.62 + 0.38 * Math.sqrt(1 - Math.abs(u)) + 0.05 * Math.sin(u * 19));
  };
}

const HDR = (r: number, g: number, b: number) => new THREE.Color(r, g, b);

/** 256px atlas pair drawn at runtime: colour detail (sRGB) and roughness/gloss (linear data). */
function leafTextures() {
  const S = 256;
  const leafW = S * LEAF_U1 + 4;
  const mid = S * ((LEAF_U0 + LEAF_U1) / 2);
  const draw = (base: string, vein: string, midrib: string, white: string, disc: string, speck: (a: number) => string) => {
    const rand = rng(17); // same seed per map, so colour and roughness veins line up
    const cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const g = cv.getContext("2d")!;
    g.fillStyle = white;
    g.fillRect(0, 0, S, S);
    g.fillStyle = base;
    g.fillRect(0, 0, leafW, S);
    // banana-leaf veins: a few soft parallel lines from the midrib out and up toward the tip.
    // Spaced ~15px, each a wide faint halo plus a thin core, so they stay soft under mip filtering
    // instead of aliasing into fine stripes.
    g.strokeStyle = vein;
    for (let y = -40; y < S + 40; y += 14 + rand() * 4) {
      g.beginPath();
      g.moveTo(mid, y);
      g.lineTo(0, y - 46);
      g.moveTo(mid, y);
      g.lineTo(leafW, y - 46);
      g.globalAlpha = 0.35;
      g.lineWidth = 6;
      g.stroke();
      g.globalAlpha = 1;
      g.lineWidth = 1.5;
      g.stroke();
    }
    // faint fibre / gloss mottling (round dots, not 1px dashes, which read as horizontal streaks)
    for (let i = 0; i < 260; i++) {
      g.fillStyle = speck(rand());
      g.beginPath();
      g.arc(rand() * leafW, rand() * S, 1 + rand() * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = disc;
    g.fillRect(S * DISC_U0 - 4, 0, S * (DISC_U1 - DISC_U0) + 8, S);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = speck(rand());
      g.beginPath();
      g.arc(S * (DISC_U0 + rand() * (DISC_U1 - DISC_U0)), rand() * S, 1 + rand() * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = midrib;
    g.fillRect(mid - 2, 0, 4, S);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    return t;
  };
  // near-white leaf area so the saturated vertex greens come through untouched
  const map = draw("#fbfdf6", "rgba(40,80,10,0.12)", "rgba(240,250,200,0.3)", "#ffffff", "#fbfdf6", (a) => `rgba(${a > 0.5 ? "250,255,220" : "40,80,20"},0.07)`);
  map.colorSpace = THREE.SRGBColorSpace;
  // roughness: glossy waxy leaf (0.3) with slightly rougher veins, top disc 0.45, flowers/wax/bread at 0.6
  const rough = draw("rgb(77,77,77)", "rgba(110,110,110,0.3)", "rgb(95,95,95)", "rgb(153,153,153)", "rgb(115,115,115)", (a) => `rgba(${Math.round(60 + a * 40)},${Math.round(60 + a * 40)},${Math.round(60 + a * 40)},0.25)`);
  return { map, rough };
}

// Wrapped diffuse + thin-sheet translucency: petals and leaves facing away from a light stay lit
// instead of going black (fake subsurface). Only the diffuse term changes; specular keeps true N.L.
const DIFFUSE_LINE = "reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );";
const WRAPPED_DIFFUSE = `{
    float krNL = dot( geometryNormal, directLight.direction );
    vec3 krIrr = ( saturate( ( krNL + 0.35 ) / 1.35 ) + 0.22 * saturate( - krNL ) ) * directLight.color;
    reflectedLight.directDiffuse += krIrr * diffuseBRDF * ( 1.0 - F );
  }`;

export function createKit() {
  const sphere = new THREE.SphereGeometry(1, 10, 7);
  const bead = new THREE.SphereGeometry(1, 6, 4);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
  const owned: THREE.BufferGeometry[] = [sphere, bead, cyl];

  // incense stick: red-dyed foot, brown coated upper part
  const stick = paint(new THREE.CylinderGeometry(1, 1, 1, 5, 3, true), (_x, y, _z, o) => o.set(y < -0.2 ? "#b8282c" : "#5e3a22"));
  // candle: wax column with a slightly melted, pooled top
  const candle = paint(
    lathe([[0, 0], [0.042, 0], [0.043, 0.2], [0.042, 0.36], [0.04, 0.385], [0.033, 0.392], [0.02, 0.383], [0, 0.386]], 18),
    (x, y, z, o) => {
      o.set("#eadcc0").lerp(new THREE.Color("#fff7e6"), Math.min(1, y / 0.36));
      if (y > 0.37 && Math.hypot(x, z) < 0.036) o.set("#f3d9a6");
    }
  );
  // flame: teardrop, blue-ish root, white-yellow body, orange tip (HDR for bloom)
  const flame = paint(lathe([[0, 0], [0.012, 0.01], [0.019, 0.032], [0.016, 0.062], [0.007, 0.092], [0, 0.112]], 12), (_x, y, _z, o) => {
    if (y < 0.012) o.copy(HDR(0.6, 0.55, 1.4));
    else o.copy(HDR(3.8, 2.9, 1.4)).lerp(HDR(3.2, 1.1, 0.2), Math.min(1, (y - 0.012) / 0.1));
  });
  const ember = paint(new THREE.SphereGeometry(1, 6, 4), (_x, y, _z, o) => o.copy(HDR(3.6, 0.8, 0.15)).multiplyScalar(0.7 + 0.3 * (y + 1)));
  const jasmineBud = paint(lathe([[0, 0], [0.007, 0.006], [0.012, 0.02], [0.011, 0.034], [0.005, 0.046], [0, 0.05]], 8), (_x, y, _z, o) =>
    o.set("#9fbf6a").lerp(new THREE.Color("#fffaf0"), Math.min(1, y / 0.018))
  );
  const breadLobe = paint(new THREE.SphereGeometry(1, 12, 8), (x, y, z, o) => {
    o.set("#f0cf96").lerp(new THREE.Color("#b8682a"), THREE.MathUtils.smoothstep(y, -0.3, 0.9));
    o.multiplyScalar(0.92 + 0.12 * hash(x, y, z));
  });
  owned.push(stick, candle, flame, ember, jasmineBud, breadLobe);

  const tex = leafTextures();
  const solidMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: tex.map,
    roughnessMap: tex.rough,
    roughness: 1,
    metalness: 0,
    side: THREE.DoubleSide,
    sheen: 1,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0x222222), // faint velvet rim on petals without washing out the greens
  });
  solidMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_physical_pars_fragment>",
      THREE.ShaderChunk.lights_physical_pars_fragment.replace(DIFFUSE_LINE, WRAPPED_DIFFUSE)
    );
  };
  solidMat.customProgramCacheKey = () => "krathong-wrap";
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

  const cacheItems = new Map<string, PartGeo>();
  const cacheBases = new Map<KrathongBase, PartGeo>();

  function marigold(p: Parts, c: THREE.Color) {
    // dense pom-pom: ~200 small ruffled petals spread over a dome on a golden-angle spiral.
    // Tint pushed deeper and more saturated (in sRGB HSL) so gold reads as marigold orange.
    const rnd = rng(11);
    const hsl = c.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
    const tint = new THREE.Color().setHSL(hsl.h - 0.018, Math.min(1, hsl.s + 0.1), hsl.l * 0.9, THREE.SRGBColorSpace);
    p.add(sphere, tint.clone().multiplyScalar(0.45), trs(0, 0.05, 0, 0, 0, 0.078, 0.06, 0.078));
    // broad fan petals, one row deep and 4 columns wide (same 8 triangles as before): the tip edge
    // is a rounded, gently crinkled scallop (round + ruffle) instead of a single point, darker at the throat, lighter at the frill
    const variants = [0, 1, 2, 3].map((k) =>
      petal({
        w: 0.029,
        h: 0.04,
        cols: 4,
        rows: 1,
        shape: fan,
        cup: 0.6,
        ruffle: 0.28,
        round: 0.4,
        phase: k * 1.7,
        color: (u, v, o) => o.setScalar(0.62 + 0.45 * v - 0.06 * Math.abs(u)),
      })
    );
    const N = 200;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const R = 0.082;
    for (let k = 0; k < N; k++) {
      const th = Math.acos(1 - ((k + 0.5) / N) * 1.2); // top of the dome down to just past the equator
      const a = k * golden;
      const r = Math.sin(th) * R;
      const shade = 0.9 + rnd() * 0.16 - 0.3 * (1 - THREE.MathUtils.smoothstep(th, 0.15, 0.6)); // darker centre
      p.add(variants[k % 4], tint.clone().multiplyScalar(shade), petalAt(a, r, 0.05 + Math.cos(th) * R * 0.8, th * 0.85, 0.85 + rnd() * 0.3, (rnd() - 0.5) * 1.2));
    }
    for (const g of variants) g.dispose();
  }

  function rose(p: Parts, c: THREE.Color) {
    const rnd = rng(5);
    const n = 18;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1); // 0 = innermost
      const fine = t > 0.35; // the visible outer petals get more segments for smooth, velvety shading
      const g = petal({
        w: 0.032 + 0.032 * t,
        h: 0.072 + 0.04 * t,
        cols: fine ? 6 : 4,
        rows: fine ? 6 : 4,
        shape: roundTip,
        cup: 1.45 - 0.75 * t,
        curl: 0.03 + 0.34 * t * t,
        round: 0.3,
        phase: rnd() * 6,
        ruffle: 0.04,
        color: (u, v, o) => o.setScalar(0.5 + 0.5 * Math.pow(v, 0.6) + 0.06 * Math.abs(u) * v),
      });
      p.put(g, c.clone().multiplyScalar(0.86 + 0.14 * (1 - t)), petalAt(-i * golden * 2, 0.004 + 0.042 * t, 0.045 - 0.03 * t, 0.05 + 0.74 * Math.pow(t, 1.5)));
    }
    const sepal = petal({ w: 0.03, h: 0.12, cols: 2, rows: 3, shape: ogive, fold: 0.3, curl: -0.1, leaf: true, color: leafColor("#17500e", "#3f921a", "#86bd3a") });
    for (let i = 0; i < 3; i++) p.add(sepal, null, petalAt((i / 3) * Math.PI * 2 + 0.4, 0.04, 0.008, 1.38));
    sepal.dispose();
  }

  function lotusBud(p: Parts, c: THREE.Color) {
    const base = new THREE.Color("#fff4e0").lerp(c, 0.12);
    const deep = c.clone().offsetHSL(0, 0.3, -0.12);
    const color = (u: number, v: number, o: THREE.Color) => {
      o.copy(base).lerp(c, THREE.MathUtils.smoothstep(v, 0.2, 0.65));
      o.lerp(deep, THREE.MathUtils.smoothstep(v, 0.6, 1) * 0.8);
      o.multiplyScalar(1 - 0.06 * Math.cos(u * Math.PI * 4) ** 2);
    };
    const layers = [
      { n: 5, h: 0.3, w: 0.078, tilt: 0.42, curl: -0.42, r: 0.025, ph: 0 },
      { n: 5, h: 0.29, w: 0.068, tilt: 0.24, curl: -0.28, r: 0.015, ph: 0.63 },
      { n: 3, h: 0.27, w: 0.06, tilt: 0.1, curl: -0.14, r: 0.005, ph: 0.3 },
    ];
    for (const L of layers) {
      const g = petal({ w: L.w, h: L.h, cols: 4, rows: 6, shape: ogive, cup: 0.75, curl: L.curl, color });
      for (let i = 0; i < L.n; i++) p.add(g, null, petalAt((i / L.n) * Math.PI * 2 + L.ph, L.r, 0.0, L.tilt));
      g.dispose();
    }
    const sepal = petal({ w: 0.035, h: 0.09, cols: 2, rows: 3, shape: ogive, cup: 0.5, curl: 0.05, color: leafColor("#1b5a0f", "#62a81e", "#9ccb3e") });
    for (let i = 0; i < 4; i++) p.add(sepal, null, petalAt((i / 4) * Math.PI * 2 + 0.3, 0.03, 0.005, 1.15));
    sepal.dispose();
  }

  function orchidFlower(p: Parts, c: THREE.Color, m: THREE.Matrix4, size: number) {
    const white = new THREE.Color("#fffafc");
    const tepal = petal({
      w: 0.022,
      h: 0.065,
      cols: 2,
      rows: 3,
      shape: ogive,
      cup: 0.3,
      curl: 0.12,
      color: (_u, v, o) => o.copy(white).lerp(c, THREE.MathUtils.smoothstep(v, 0.05, 0.6)),
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      p.add(tepal, null, m.clone().multiply(petalAt(a, 0.004, 0, 1.35, size * (i === 0 ? 0.85 : 1))));
    }
    tepal.dispose();
    const deep = c.clone().multiplyScalar(0.55);
    const lip = petal({
      w: 0.022,
      h: 0.045,
      cols: 4,
      rows: 2,
      shape: fan,
      cup: 0.9,
      ruffle: 0.3,
      round: 0.4,
      color: (_u, v, o) => o.set("#ffe9a8").lerp(deep, THREE.MathUtils.smoothstep(v, 0.2, 0.7)),
    });
    p.add(lip, null, m.clone().multiply(petalAt(-Math.PI / 2, 0.006, 0.006, 1.0, size)));
    lip.dispose();
    p.add(bead, "#fff8ee", m.clone().multiply(trs(0, 0.008, -0.004, 0, 0, 0.007 * size, 0.01 * size, 0.007 * size)));
  }

  function buildItem(kind: KrathongKind, hex: string | undefined): PartGeo {
    const p = new Parts();
    const c = new THREE.Color(hex ?? defaultColor(kind) ?? "#ffffff");
    switch (kind) {
      case "marigold":
        marigold(p, c);
        break;
      case "rose":
        rose(p, c);
        break;
      case "lotus":
        lotusBud(p, c);
        break;
      case "orchid": {
        // short arching spray: two open flowers and a bud on a green stem lying over the leaf
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.1, 0.006, 0.02),
          new THREE.Vector3(-0.02, 0.03, 0),
          new THREE.Vector3(0.06, 0.045, -0.01),
          new THREE.Vector3(0.11, 0.04, -0.03),
        ]);
        p.put(new THREE.TubeGeometry(curve, 10, 0.0035, 4), "#5d8f3c", new THREE.Matrix4());
        const flowerAt = (t: number) => {
          const pt = curve.getPointAt(t);
          return trs(pt.x, pt.y + 0.004, pt.z, -0.6 + t, 0.35, 1.5).multiply(new THREE.Matrix4().makeRotationX(0.5));
        };
        orchidFlower(p, c, flowerAt(0.25), 1.1);
        orchidFlower(p, c, flowerAt(0.62), 0.95);
        const end = curve.getPointAt(1);
        p.add(sphere, c, trs(end.x, end.y, end.z, 0, 0.6, 0.012, 0.022, 0.012));
        break;
      }
      case "jasmine": {
        const rnd = rng(3);
        const tepal = petal({
          w: 0.011,
          h: 0.034,
          cols: 2,
          rows: 2,
          shape: ogive,
          cup: 0.3,
          curl: 0.1,
          color: (_u, v, o) => o.set("#eef0d2").lerp(new THREE.Color("#fffdf6"), Math.min(1, v * 2.5)),
        });
        const spots: [number, number][] = [[0, 0], [0.065, 0.04], [-0.06, 0.045], [0.012, -0.07], [-0.065, -0.04]];
        for (const [x, z] of spots) {
          const m = trs(x, 0.014, z, rnd() * 6, (rnd() - 0.5) * 0.4, 1.4);
          for (let i = 0; i < 6; i++) p.add(tepal, null, m.clone().multiply(petalAt((i / 6) * Math.PI * 2, 0.003, 0, 1.25 + rnd() * 0.15)));
          p.add(bead, "#d9d07a", m.clone().multiply(trs(0, 0.004, 0, 0, 0, 0.005)));
        }
        tepal.dispose();
        for (const [x, z] of [[0.065, -0.02], [-0.02, 0.07], [0.04, 0.065]]) {
          p.add(jasmineBud, null, trs(x, 0.004, z, 0, 1.2 + rnd() * 0.3, 1).multiply(new THREE.Matrix4().makeRotationY(rnd() * 6)));
        }
        break;
      }
      case "candle": {
        p.add(candle, null, new THREE.Matrix4());
        for (let i = 0; i < 3; i++) {
          const a = i * 2.1 + 0.4;
          p.add(bead, "#fbf1dc", trs(Math.cos(a) * 0.041, 0.345 - i * 0.02, Math.sin(a) * 0.041, 0, 0, 0.008, 0.032 + i * 0.008, 0.008));
        }
        p.add(cyl, "#2a1d14", trs(0, 0.4, 0, 0, 0.08, 0.0035, 0.032, 0.0035));
        p.add(flame, null, trs(0, 0.405, 0, 0, 0, 1), true);
        break;
      }
      case "incense": {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + 0.3;
          const tilt = 0.12;
          const m = trs(Math.cos(a) * 0.012, 0, Math.sin(a) * 0.012, -a, -tilt, 1);
          p.add(stick, null, m.clone().multiply(trs(0, 0.28, 0, 0, 0, 0.0055, 0.56, 0.0055)));
          p.add(cyl, "#8c8a86", m.clone().multiply(trs(0, 0.567, 0, 0, 0, 0.0062, 0.014, 0.0062)));
          p.add(ember, null, m.clone().multiply(trs(0, 0.578, 0, 0, 0, 0.0075, 0.011, 0.0075)), true);
        }
        break;
      }
      case "flag": {
        p.add(cyl, "#b8892a", trs(0, 0.25, 0, 0, 0, 0.006, 0.5, 0.006));
        p.add(bead, "#f1c64a", trs(0, 0.505, 0, 0, 0, 0.012));
        const light = c.clone().lerp(WHITE, 0.35);
        const pennant = petal({
          w: 0.075,
          h: 0.22,
          cols: 2,
          rows: 6,
          shape: (v) => 1 - v,
          wave: 0.05,
          color: (u, v, o) => o.copy(c).lerp(light, (1 - Math.abs(u)) * 0.4 + v * 0.2),
        });
        p.put(pennant, null, new THREE.Matrix4().makeTranslation(0.004, 0.42, 0).multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)));
        break;
      }
    }
    return p.build();
  }

  /** Banana-leaf wrapped drum with a flat green top (banana + lotus bases). */
  function leafBody(p: Parts, top: number, radius: number) {
    const body = paint(
      lathe(
        [
          [0, 0],
          [radius * 0.74, 0],
          [radius * 0.86, 0.015],
          [radius * 0.95, 0.06],
          [radius * 0.99, 0.15],
          [radius, top - 0.015],
          [radius * 0.98, top],
          [radius * 0.66, top],
          [radius * 0.3, top],
          [0, top],
        ],
        48
      ),
      (x, y, z, o) => {
        const r = Math.hypot(x, z);
        const ang = Math.atan2(z, x);
        if (y < 0.001) {
          o.set("#e6dfb4").multiplyScalar(0.85 + 0.15 * Math.sin(r * 60)); // banana-trunk slice
        } else if (y > top - 0.001 && r < radius * 0.97) {
          o.set("#2a6c10").lerp(new THREE.Color("#5c9f1a"), 1 - r / radius); // flat leaf top, radial strips
          o.multiplyScalar(0.86 + 0.14 * (0.5 + 0.5 * Math.sin(ang * 24)));
        } else {
          o.set("#1f5c0d").lerp(new THREE.Color("#6aa91c"), y / top); // wrapped leaf side, fibre bands
          o.multiplyScalar(0.84 + 0.16 * (0.5 + 0.5 * Math.sin(ang * 24)));
        }
      }
    );
    // UVs into the leaf area: planar across the top (one leaf disc, midrib through the centre),
    // a mirrored wrap around the side so the veins never jump at a seam
    const pos = body.attributes.position;
    const uv = body.attributes.uv as THREE.BufferAttribute;
    const span = LEAF_U1 - LEAF_U0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (y > top - 0.001) uv.setXY(i, (DISC_U0 + DISC_U1) / 2 + (x / radius) * (DISC_U1 - DISC_U0) * 0.45, 0.5 + (z / radius) * 0.45);
      else {
        const f = ((Math.atan2(z, x) / (Math.PI * 2)) * 6 + 6) % 1;
        uv.setXY(i, LEAF_U0 + span * Math.abs(f * 2 - 1), y / top);
      }
    }
    body.userData.leaf = true;
    p.put(body, null, new THREE.Matrix4());
  }

  function buildBase(base: KrathongBase): PartGeo {
    const p = new Parts();
    const top = BASE_TOP[base];
    const rnd = rng(base.length * 31);
    if (base === "banana") {
      leafBody(p, top, 0.76);
      // กลีบใบตองพับ: wide folded leaf pieces with a rounded-to-pointed tip, standing almost upright and
      // overlapping side by side like fish scales, in three tiers that form the wall of the krathong
      const tiers = [
        { r: 0.8, y: 0.0, tilt: 0.3, s: 1.0, ph: 0, dark: "#164f0b", light: "#7cb81c" },
        { r: 0.775, y: 0.085, tilt: 0.2, s: 0.97, ph: 0.5, dark: "#1a5c0d", light: "#93c622" },
        { r: 0.75, y: 0.17, tilt: 0.12, s: 0.92, ph: 0, dark: "#1f680f", light: "#abd42a" },
      ];
      const n = 16;
      for (const t of tiers) {
        const g = petal({ w: 0.2, h: 0.3, cols: 6, rows: 5, shape: leafTip, fold: 0.35, curl: 0.05, leaf: true, color: leafColor(t.dark, t.light, "#c2dc5a") });
        for (let i = 0; i < n; i++) {
          p.add(g, WHITE.clone().multiplyScalar(0.9 + rnd() * 0.14), petalAt(((i + t.ph) / n) * Math.PI * 2, t.r, t.y, t.tilt, t.s, 0.15));
        }
        g.dispose();
      }
    } else if (base === "lotus") {
      leafBody(p, top, 0.77);
      // banana leaf folded into rounded lotus petals (กลีบบัว), cupped and opening outward
      const tiers = [
        { n: 14, r: 0.79, y: -0.02, tilt: 0.95, s: 1.05, ph: 0, dark: "#164f0b", light: "#7cb81c" },
        { n: 14, r: 0.79, y: 0.07, tilt: 0.6, s: 1.0, ph: 0.5, dark: "#1a5c0d", light: "#93c622" },
        { n: 14, r: 0.78, y: 0.16, tilt: 0.3, s: 0.92, ph: 0, dark: "#1f680f", light: "#abd42a" },
      ];
      for (const t of tiers) {
        const g = petal({ w: 0.22, h: 0.36, cols: 6, rows: 5, shape: ogive, cup: 0.55, curl: 0.1, leaf: true, color: leafColor(t.dark, t.light, "#c2dc5a") });
        for (let i = 0; i < t.n; i++) {
          p.add(g, WHITE.clone().multiplyScalar(0.9 + rnd() * 0.14), petalAt(((i + t.ph) / t.n) * Math.PI * 2, t.r, t.y, t.tilt, t.s));
        }
        g.dispose();
      }
    } else {
      // round bread loaf: pale crumb at the foot, golden crust, browned shoulder, baked top
      const body = paint(
        lathe(
          [
            [0, 0],
            [0.7, 0],
            [0.8, 0.02],
            [0.87, 0.07],
            [0.9, 0.13],
            [0.88, 0.19],
            [0.82, 0.24],
            [0.7, top - 0.003],
            [0.4, top],
            [0, top],
          ],
          40
        ),
        (x, y, z, o) => {
          const r = Math.hypot(x, z);
          o.set("#f2d6a0").lerp(new THREE.Color("#c27a33"), THREE.MathUtils.smoothstep(y, 0.0, 0.2));
          if (y > 0.2) o.lerp(new THREE.Color("#d79b52"), THREE.MathUtils.smoothstep(0.8 - r, 0, 0.3));
          o.multiplyScalar(0.9 + 0.14 * hash(x, y, z));
        }
      );
      p.put(body, null, new THREE.Matrix4());
      // a crown of baked bread petals around the shoulder, each scored down the middle
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const m = new THREE.Matrix4().makeRotationY(Math.PI / 2 - a);
        m.multiply(new THREE.Matrix4().makeRotationX(-0.35)).multiply(new THREE.Matrix4().makeScale(0.16, 0.075, 0.2));
        m.setPosition(Math.cos(a) * 0.72, top - 0.035, Math.sin(a) * 0.76);
        p.add(breadLobe, WHITE.clone().multiplyScalar(0.92 + rnd() * 0.12), m);
        const score = new THREE.Matrix4().makeRotationY(Math.PI / 2 - a).multiply(new THREE.Matrix4().makeScale(0.006, 0.012, 0.12));
        score.setPosition(Math.cos(a) * 0.73, top + 0.032, Math.sin(a) * 0.73);
        p.add(bead, "#8a4a1c", score);
      }
    }
    return p.build();
  }

  const itemGeo = (kind: KrathongKind, color: string | undefined) => {
    const key = `${kind}|${color ?? ""}`;
    let g = cacheItems.get(key);
    if (!g) cacheItems.set(key, (g = buildItem(kind, color)));
    return g;
  };
  const baseGeo = (base: KrathongBase) => {
    let g = cacheBases.get(base);
    if (!g) cacheBases.set(base, (g = buildBase(base)));
    return g;
  };

  function meshes(g: PartGeo, target: THREE.Object3D) {
    if (g.solid) target.add(new THREE.Mesh(g.solid, solidMat));
    if (g.glow) target.add(new THREE.Mesh(g.glow, glowMat));
  }

  const itemMatrix = (item: KrathongItem, base: KrathongBase) =>
    trs(item.x, BASE_TOP[base], item.z, item.rotY, 0, item.scale, item.scale, item.scale);

  return {
    BASE_TOP,
    /** Unmerged base (shared geometry): editor. */
    baseGroup(base: KrathongBase) {
      const g = new THREE.Group();
      meshes(baseGeo(base), g);
      return g;
    },
    /** One placed item (shared geometry): editor picks and drags these. */
    itemGroup(item: KrathongItem, base: KrathongBase) {
      const g = new THREE.Group();
      meshes(itemGeo(item.kind, item.color), g);
      g.position.set(item.x, BASE_TOP[base], item.z);
      g.rotation.y = item.rotY;
      g.scale.setScalar(item.scale);
      return g;
    },
    /** Whole krathong merged into 1-2 meshes (river). Call disposeMerged() when removing it. */
    buildKrathong(payload: KrathongPayload) {
      const solid: THREE.BufferGeometry[] = [];
      const glow: THREE.BufferGeometry[] = [];
      const addAll = (g: PartGeo, m: THREE.Matrix4) => {
        if (g.solid) solid.push(g.solid.clone().applyMatrix4(m));
        if (g.glow) glow.push(g.glow.clone().applyMatrix4(m));
      };
      addAll(baseGeo(payload.base), new THREE.Matrix4());
      for (const it of payload.items) addAll(itemGeo(it.kind, it.color), itemMatrix(it, payload.base));
      const group = new THREE.Group();
      const finish = (list: THREE.BufferGeometry[], mat: THREE.Material) => {
        if (!list.length) return;
        const merged = mergeGeometries(list, false);
        for (const g of list) g.dispose();
        const mesh = new THREE.Mesh(merged, mat);
        mesh.userData.krMerged = true;
        group.add(mesh);
      };
      finish(solid, solidMat);
      finish(glow, glowMat);
      return group;
    },
    /** Subtle flame/ember flicker shared by every glow mesh. Returns the factor (for lights). Skip under reduced motion. */
    flicker(t: number) {
      const k = 0.9 + 0.07 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 17.9 + 1.3) + 0.03 * Math.sin(t * 29.1);
      glowMat.color.setScalar(k);
      return k;
    },
    /** Disposes only the geometry buildKrathong() created; shared meshes the caller added (halo) are left alone. */
    disposeMerged(group: THREE.Object3D) {
      group.traverse((o) => {
        if (o.userData.krMerged) (o as THREE.Mesh).geometry.dispose();
      });
    },
    dispose() {
      for (const g of owned) g.dispose();
      for (const c of [...cacheItems.values(), ...cacheBases.values()]) {
        c.solid?.dispose();
        c.glow?.dispose();
      }
      solidMat.dispose();
      glowMat.dispose();
      tex.map.dispose();
      tex.rough.dispose();
    },
  };
}

export type KrathongKit = ReturnType<typeof createKit>;
