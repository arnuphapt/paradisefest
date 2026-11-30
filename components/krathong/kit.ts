// Hybrid GLB + procedural krathong builder.
// 6 bases + 23 decorations load from /krathong/parts/*.glb via GLTFLoader, normalized to
// world units and raycast-measured for deck height; coconut, ice, and flag remain procedural
// PBR models, and GLB candles/incense/lanterns receive HDR procedural flame/ember FX.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  defaultColor,
  type KrathongBase,
  type KrathongItem,
  type KrathongKind,
  type KrathongPayload,
} from "@/lib/krathong";
import { createMaterials, type Bucket } from "./textures";

export const BASE_TOP: Record<KrathongBase, number> = {
  banana: 0.48,
  lotus: 0.52,
  bread: 0.5,
  cake: 0.54,
  cup: 0.42,
  wax: 0.44,
  coconut: 0.2,
  ice: 0.26,
  pang_pratheep: 0.3,
  lotus_candle: 0.3,
};

const BASE_GLB: Partial<Record<KrathongBase, string>> = {
  banana: "/krathong/parts/body-classic-v2.glb",
  lotus: "/krathong/parts/body-lotus-v2.glb",
  bread: "/krathong/parts/body-bread-v2.glb",
  cake: "/krathong/parts/body-cake-v2.glb",
  cup: "/krathong/parts/body-cup-v2.glb",
  wax: "/krathong/parts/body-wax-v2.glb",
  coconut: "/krathong/parts/body-coconut-v2.glb",
  ice: "/krathong/parts/body-ice-v2.glb",
  pang_pratheep: "/krathong/parts/part-pang-pratheep.glb",
  lotus_candle: "/krathong/parts/part-lotus-candle.glb",
};

// GLB bases are normalized to this footprint width; the small vessels sit smaller on the water
const BASE_WIDTH: Partial<Record<KrathongBase, number>> = {
  coconut: 1.4,
  pang_pratheep: 1.3,
  lotus_candle: 1.3,
};

// candle-shaped GLB bases whose modelled wick (a separate stick island at the top) reads as incense on a base: cut it out
const WICKED_BASES = new Set(["base:pang_pratheep", "base:lotus_candle"]);

/**
 * Drops the wick, in place: the triangle island (vertices welded by position) that holds the model's highest
 * vertex. On both models that island is the wick alone (~100 of ~4.3k triangles); a big island is left untouched.
 */
function stripWick(root: THREE.Object3D) {
  const v = new THREE.Vector3();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const g = mesh.geometry;
    const pos = g.attributes.position;
    const idx = g.index ? Array.from(g.index.array) : Array.from({ length: pos.count }, (_, i) => i);
    const weld = new Map<string, number>();
    const wid: number[] = [];
    let top = 0;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      wid.push(weld.get(`${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`) ?? weld.size);
      weld.set(`${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`, wid[i]);
      if (v.y > pos.getY(top)) top = i;
    }
    const trisOf = new Map<number, number[]>();
    for (let t = 0; t < idx.length; t += 3) {
      for (let c = 0; c < 3; c++) {
        const w = wid[idx[t + c]];
        const list = trisOf.get(w);
        if (list) list.push(t);
        else trisOf.set(w, [t]);
      }
    }
    const island = new Set<number>();
    const seen = new Set<number>();
    const queue = [wid[top]];
    while (queue.length) {
      const w = queue.pop()!;
      if (seen.has(w)) continue;
      seen.add(w);
      for (const t of trisOf.get(w) ?? []) {
        if (island.has(t)) continue;
        island.add(t);
        for (let c = 0; c < 3; c++) queue.push(wid[idx[t + c]]);
      }
    }
    if (island.size * 3 > idx.length * 0.1) return; // not a small stick: leave the mesh alone
    g.setIndex(idx.filter((_, k) => !island.has(k - (k % 3))));
    g.computeBoundingBox();
    g.computeBoundingSphere();
  });
}

type ItemFx = "flame" | "incense" | "lantern";

interface GlbItemSpec {
  url: string;
  mode: "width" | "height";
  target: number;
  fx?: ItemFx;
}

const ITEM_GLB: Partial<Record<KrathongKind, GlbItemSpec>> = {
  marigold: { url: "/krathong/parts/part-marigold.glb", mode: "width", target: 0.25 },
  rose: { url: "/krathong/parts/part-rose.glb", mode: "width", target: 0.22 },
  lotus: { url: "/krathong/parts/part-lotus-bud.glb", mode: "height", target: 0.26 },
  orchid: { url: "/krathong/parts/part-orchid.glb", mode: "width", target: 0.28 },
  jasmine: { url: "/krathong/parts/part-jasmine.glb", mode: "width", target: 0.23 },
  crown_flower: { url: "/krathong/parts/part-crown-flower.glb", mode: "width", target: 0.24 },
  globe_amaranth: { url: "/krathong/parts/part-globe-amaranth.glb", mode: "width", target: 0.24 },
  pandan_knot: { url: "/krathong/parts/part-pandan-knot.glb", mode: "width", target: 0.24 },
  candle: { url: "/krathong/parts/part-candle.glb", mode: "height", target: 0.32, fx: "flame" },
  incense: { url: "/krathong/parts/part-incense.glb", mode: "height", target: 0.52, fx: "incense" },
  lent_candle: { url: "/krathong/parts/part-lent-candle.glb", mode: "height", target: 0.46, fx: "flame" },
  victory_candle: { url: "/krathong/parts/part-victory-candle.glb", mode: "height", target: 0.5, fx: "flame" },
  lotus_candle: { url: "/krathong/parts/part-lotus-candle.glb", mode: "width", target: 0.28, fx: "flame" },
  rose_candle: { url: "/krathong/parts/part-rose-candle.glb", mode: "width", target: 0.25, fx: "flame" },
  coconut_candle: { url: "/krathong/parts/part-coconut-candle.glb", mode: "width", target: 0.26, fx: "flame" },
  pang_pratheep: { url: "/krathong/parts/part-pang-pratheep.glb", mode: "width", target: 0.26, fx: "flame" },
  khom_loi: { url: "/krathong/parts/part-khom-loi.glb", mode: "height", target: 0.4, fx: "lantern" },
  bai_sri: { url: "/krathong/parts/part-bai-sri.glb", mode: "height", target: 0.5 },
  naga: { url: "/krathong/parts/part-naga.glb", mode: "height", target: 0.44 },
  swan: { url: "/krathong/parts/part-swan.glb", mode: "height", target: 0.32 },
  lucky_cat: { url: "/krathong/parts/part-lucky-cat.glb", mode: "height", target: 0.3 },
  coins: { url: "/krathong/parts/part-coins.glb", mode: "width", target: 0.25 },
  heart: { url: "/krathong/parts/part-heart.glb", mode: "height", target: 0.26 },
};

const BUCKETS: readonly Bucket[] = ["leaf", "petal", "bread", "coconut", "metal", "ice", "glow", "aura"];
type PartGeo = Partial<Record<Bucket, THREE.BufferGeometry>>;

interface LoadedTemplate {
  scene: THREE.Group;
  width: number;
  height: number;
  deckY: number;
  fx?: ItemFx;
}

const WHITE = new THREE.Color(1, 1, 1);
const tmpC = new THREE.Color();

class Parts {
  private buckets: Record<Bucket, THREE.BufferGeometry[]> = {
    leaf: [],
    petal: [],
    bread: [],
    coconut: [],
    metal: [],
    ice: [],
    glow: [],
    aura: [],
  };

  add(geo: THREE.BufferGeometry, tint: THREE.ColorRepresentation | null, matrix: THREE.Matrix4, bucket: Bucket = "petal") {
    const g = geo.clone();
    g.applyMatrix4(matrix);
    const n = g.attributes.position.count;

    if (!g.index) {
      const idx = new Uint16Array(n);
      for (let i = 0; i < n; i++) idx[i] = i;
      g.setIndex(new THREE.BufferAttribute(idx, 1));
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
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

    for (const name of Object.keys(g.attributes)) {
      if (name !== "position" && name !== "normal" && name !== "uv" && name !== "color") {
        g.deleteAttribute(name);
      }
    }

    this.buckets[bucket].push(g);
  }

  put(geo: THREE.BufferGeometry, tint: THREE.ColorRepresentation | null, matrix: THREE.Matrix4, bucket: Bucket = "petal") {
    this.add(geo, tint, matrix, bucket);
    geo.dispose();
  }

  build(): PartGeo {
    const out: PartGeo = {};
    for (const b of BUCKETS) {
      const list = this.buckets[b];
      if (!list.length) continue;
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (merged) out[b] = merged;
    }
    return out;
  }
}

function trs(px: number, py: number, pz: number, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, "YXZ"));
  return new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(sx, sy, sz));
}

function petalAt(a: number, r: number, y: number, tilt: number, s = 1) {
  const m = new THREE.Matrix4().makeRotationY(Math.PI / 2 - a);
  m.multiply(new THREE.Matrix4().makeRotationX(tilt));
  m.multiply(new THREE.Matrix4().makeScale(s, s, s));
  return m.setPosition(Math.cos(a) * r, y, Math.sin(a) * r);
}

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

const lathe = (pts: [number, number][], seg: number) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg
  );

const lotusOutline = (v: number) => 0.28 * (1 - v) + Math.sin(Math.PI * Math.pow(v, 0.68)) * 0.9;

function petal(s: {
  w: number;
  h: number;
  cols: number;
  rows: number;
  shape: (v: number) => number;
  wave?: number;
  phase?: number;
  color: (u: number, v: number, out: THREE.Color) => void;
}) {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const uvs: number[] = [];
  const c = new THREE.Color();
  const ph = s.phase ?? 0;

  for (let r = 0; r <= s.rows; r++) {
    const v = r / s.rows;
    const hw = s.w * s.shape(v);
    for (let k = 0; k <= s.cols; k++) {
      const u = -1 + (2 * k) / s.cols;
      const y = s.h * v;
      const z = (s.wave ?? 0) * s.h * Math.sin(v * 7 + ph) * v;
      pos.push(u * hw, y, z);
      uvs.push(u * 0.5 + 0.5, v);
      s.color(u, v, c.setRGB(1, 1, 1));
      col.push(c.r, c.g, c.b);
    }
  }
  const w = s.cols + 1;
  for (let r = 0; r < s.rows; r++) {
    for (let k = 0; k < s.cols; k++) {
      const a = r * w + k;
      idx.push(a, a + 1, a + w + 1, a, a + w + 1, a + w);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function closedPetal3D(opts: {
  w: number;
  h: number;
  thickness: number;
  cup: number;
  curl: number;
  pinch?: number;
  outward?: boolean;
  shape: (v: number) => number;
  rows: number;
  radialSegs: number;
  color: (u: number, v: number, side: number, out: THREE.Color) => void;
}) {
  const pos: number[] = [];
  const col: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const c = new THREE.Color();
  const { rows, radialSegs } = opts;

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const hw = Math.max(0.002, opts.w * opts.shape(v));
    const taper = Math.sin(Math.PI * Math.pow(v, 0.72));
    const halfT = Math.max(0.001, opts.thickness * 0.5 * (0.25 + 0.75 * taper));
    for (let s = 0; s <= radialSegs; s++) {
      const ang = (s / radialSegs) * Math.PI * 2;
      const u = Math.cos(ang);
      const side = Math.sin(ang);
      const ridge = (opts.pinch ?? 0) * Math.max(0, 1 - Math.abs(u) * 2.2) * side;
      const x = u * hw;
      const y = opts.h * v;
      const zCup = opts.outward ? (1 - u * u) * hw * opts.cup : -u * u * hw * opts.cup;
      const z = zCup + opts.curl * opts.h * v * v + side * halfT + ridge;
      pos.push(x, y, z);
      uvs.push(u * 0.5 + 0.5, v);
      opts.color(u, v, side, c.setRGB(1, 1, 1));
      col.push(c.r, c.g, c.b);
    }
  }
  const stride = radialSegs + 1;
  for (let r = 0; r < rows; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const d = a + stride;
      const e = d + 1;
      idx.push(a, b, e, a, e, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const HDR = (r: number, g: number, b: number) => new THREE.Color(r, g, b);

function disposeObjectSubtree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of list) {
      if (!mat) continue;
      for (const value of Object.values(mat)) {
        if (value && (value as THREE.Texture).isTexture) (value as THREE.Texture).dispose();
      }
      mat.dispose();
    }
  });
}

export function createKit(opts?: { river?: boolean; onUpdate?: () => void }) {
  const mats = createMaterials(opts);
  const loader = new GLTFLoader();
  const raycaster = new THREE.Raycaster();
  let disposed = false;

  const bead = new THREE.SphereGeometry(1, 7, 5);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 8, 1);

  const flame = paint(
    lathe(
      [
        [0, 0],
        [0.013, 0.011],
        [0.02, 0.034],
        [0.016, 0.068],
        [0.007, 0.098],
        [0, 0.118],
      ],
      12
    ),
    (_x, y, _z, o) => {
      if (y < 0.014) o.copy(HDR(0.55, 0.6, 1.5));
      else o.copy(HDR(3.8, 2.85, 1.3)).lerp(HDR(3.2, 1.05, 0.18), Math.min(1, (y - 0.014) / 0.104));
    }
  );
  const flameAura = paint(
    lathe(
      [
        [0, -0.005],
        [0.025, 0.015],
        [0.035, 0.048],
        [0.025, 0.09],
        [0.009, 0.13],
        [0, 0.145],
      ],
      12
    ),
    (_x, y, _z, o) => o.copy(HDR(1.8, 0.95, 0.25)).multiplyScalar(1 - Math.min(0.7, y / 0.16))
  );
  const ember = paint(new THREE.SphereGeometry(1, 8, 6), (_x, y, _z, o) =>
    o.copy(HDR(3.8, 0.85, 0.16)).multiplyScalar(0.72 + 0.28 * (y + 1))
  );
  const emberAura = paint(new THREE.SphereGeometry(1, 8, 6), () => HDR(1.5, 0.55, 0.12));
  const lanternCore = paint(new THREE.SphereGeometry(1, 10, 8), () => HDR(2.2, 1.35, 0.55));
  const lanternAura = paint(new THREE.SphereGeometry(1, 10, 8), () => HDR(1.4, 0.8, 0.28));

  const owned: THREE.BufferGeometry[] = [bead, cyl, flame, flameAura, ember, emberAura, lanternCore, lanternAura];

  // Procedural caches for coconut, ice, and flag
  const procItems = new Map<string, PartGeo>();
  const procBases = new Map<KrathongBase, PartGeo>();

  // GLB caches
  const glbCache = new Map<string, LoadedTemplate>();
  const glbPending = new Map<string, Promise<LoadedTemplate>>();
  const measuredBaseTop = new Map<KrathongBase, number>();
  const tintedMaterials = new Map<string, THREE.Material>();

  function buildProceduralBase(base: KrathongBase): PartGeo {
    const p = new Parts();
    const top = BASE_TOP[base];
    const rnd = rng(base.length * 31 + 7);

    if (base === "coconut") {
      const shell = lathe(
        [
          [0, 0.0],
          [0.42, 0.0],
          [0.64, 0.03],
          [0.8, 0.095],
          [0.895, 0.18],
          [0.93, 0.26],
          [0.928, 0.305],
          [0.9, 0.312],
          [0.875, 0.305],
          [0.86, 0.28],
          [0.83, 0.235],
          [0.78, top],
          [0.42, top],
          [0, top],
        ],
        56
      );
      const pos = shell.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        if (r > 0.1) {
          const ang = Math.atan2(z, x);
          const lobe = 1 + 0.022 * Math.cos(ang * 3 + 0.4) * THREE.MathUtils.smoothstep(r, 0.2, 0.85);
          pos.setX(i, x * lobe);
          pos.setZ(i, z * lobe);
          if (y > 0.25) {
            pos.setY(i, y + 0.008 * Math.sin(ang * 5 + 1.1) + 0.004 * Math.cos(ang * 9));
          }
        }
      }
      shell.computeVertexNormals();
      paint(shell, (x, y, z, o) => {
        const r = Math.hypot(x, z);
        const ang = Math.atan2(z, x);
        const isCutRim = y > 0.292 && r > 0.86 && r < 0.935;
        const isInner = y > 0.195 && r < 0.86;
        if (isCutRim) {
          o.set("#b88654").lerp(new THREE.Color("#d4a672"), THREE.MathUtils.smoothstep(r, 0.865, 0.92));
        } else if (isInner) {
          o.set("#3d2314").lerp(new THREE.Color("#5b3720"), THREE.MathUtils.smoothstep(y, 0.2, 0.3));
        } else {
          o.set("#321b0f").lerp(new THREE.Color("#5c3620"), 0.5 + 0.5 * Math.sin(ang * 7 + y * 14));
          o.multiplyScalar(0.86 + 0.16 * hash(x, y, z));
        }
      });
      p.put(shell, null, new THREE.Matrix4(), "coconut");
    } else {
      // Crystal ice lotus bowl (น้ำแข็ง)
      const hull = lathe(
        [
          [0, 0.0],
          [0.56, 0.0],
          [0.76, 0.04],
          [0.88, 0.12],
          [0.92, 0.21],
          [0.9, 0.285],
          [0.85, 0.295],
          [0.8, 0.278],
          [0.76, top],
          [0.42, top],
          [0, top],
        ],
        64
      );
      const hPos = hull.attributes.position;
      for (let i = 0; i < hPos.count; i++) {
        const x = hPos.getX(i);
        const y = hPos.getY(i);
        const z = hPos.getZ(i);
        const r = Math.hypot(x, z);
        if (r > 0.2 && y < 0.29) {
          const flute = 1 + 0.025 * Math.cos(Math.atan2(z, x) * 12) * THREE.MathUtils.smoothstep(y, 0.02, 0.22);
          hPos.setX(i, x * flute);
          hPos.setZ(i, z * flute);
        }
      }
      hull.computeVertexNormals();
      paint(hull, (_x, y, _z, o) => {
        o.set("#b6ebff").lerp(new THREE.Color("#f0fbff"), THREE.MathUtils.smoothstep(y, 0.05, 0.29));
      });
      p.put(hull, null, new THREE.Matrix4(), "ice");

      const icePetal = closedPetal3D({
        w: 0.17,
        h: 0.28,
        thickness: 0.055,
        cup: 0.36,
        curl: 0.06,
        pinch: 0.015,
        outward: true,
        shape: lotusOutline,
        rows: 7,
        radialSegs: 12,
        color: (_u, v, _side, o) => o.set("#bceeff").lerp(new THREE.Color("#f6fcff"), THREE.MathUtils.smoothstep(v, 0.3, 1.0)),
      });
      const tiers = [
        { n: 12, r: 0.88, y: 0.02, tilt: 0.72, s: 1.0, ph: 0 },
        { n: 12, r: 0.85, y: 0.11, tilt: 0.38, s: 0.9, ph: 0.5 },
      ];
      for (const t of tiers) {
        for (let i = 0; i < t.n; i++) {
          const a = ((i + t.ph) / t.n) * Math.PI * 2;
          p.add(icePetal, null, petalAt(a, t.r, t.y, t.tilt, t.s), "ice");
        }
      }
      icePetal.dispose();

      const frostCore = lathe(
        [
          [0, 0.05],
          [0.54, 0.05],
          [0.58, 0.16],
          [0.52, top - 0.025],
          [0, top - 0.025],
        ],
        28
      );
      paint(frostCore, (_x, y, _z, o) => o.set("#d8f3ff").lerp(new THREE.Color("#ffffff"), y / top));
      p.put(frostCore, null, new THREE.Matrix4(), "petal");

      for (let i = 0; i < 45; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 0.25 + rnd() * 0.58;
        const y = 0.07 + rnd() * 0.16;
        const s = 0.008 + rnd() * 0.014;
        p.add(bead, "#ffffff", trs(Math.cos(a) * r, y, Math.sin(a) * r, a, 0, s, s * 1.9, s), "petal");
      }

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        p.add(bead, HDR(0.45, 0.95, 1.35), trs(Math.cos(a) * 0.88, 0.27, Math.sin(a) * 0.88, 0, 0, 0.014, 0.014, 0.014), "glow");
      }
    }

    return p.build();
  }

  function buildFlagItem(hex: string | undefined): PartGeo {
    const p = new Parts();
    const c = new THREE.Color(hex ?? defaultColor("flag") ?? "#e8b923");
    p.add(cyl, "#c4962c", trs(0, 0.25, 0, 0, 0, 0.0065, 0.5, 0.0065), "metal");
    p.put(
      lathe(
        [
          [0, 0],
          [0.016, 0.008],
          [0.018, 0.022],
          [0.01, 0.042],
          [0, 0.056],
        ],
        10
      ),
      "#f2c84b",
      trs(0, 0.495, 0),
      "metal"
    );

    const light = c.clone().lerp(WHITE, 0.35);
    const gold = new THREE.Color("#f3cc4b");
    const pennant = petal({
      w: 0.082,
      h: 0.24,
      cols: 6,
      rows: 10,
      shape: (v) => 1 - v * 0.94,
      wave: 0.045,
      color: (u, v, o) => {
        o.copy(c).lerp(light, (1 - Math.abs(u)) * 0.35 + v * 0.22);
        const edge = Math.abs(u) > 0.8 || v < 0.05 || v > 0.9;
        const diamond = Math.abs(u) * 2.2 + Math.abs(v - 0.32) * 3.8 < 0.45;
        if (edge || diamond) o.lerp(gold, 0.78);
      },
    });
    p.put(pennant, null, trs(0.005, 0.415, 0, 0, -Math.PI / 2), "petal");
    p.add(bead, "#f2c84b", trs(0.245, 0.415, 0, 0, 0, 0.009, 0.012, 0.009), "metal");
    return p.build();
  }

  function loadGlbTemplate(
    key: string,
    url: string,
    mode: "width" | "height",
    target: number,
    isBase: boolean,
    fx?: ItemFx
  ): Promise<LoadedTemplate> {
    const cached = glbCache.get(key);
    if (cached) return Promise.resolve(cached);
    const pending = glbPending.get(key);
    if (pending) return pending;

    const promise = loader.loadAsync(url).then((gltf) => {
      if (disposed) {
        disposeObjectSubtree(gltf.scene);
        return { scene: new THREE.Group(), width: 1, height: 1, deckY: 0.4, fx };
      }

      if (isBase && WICKED_BASES.has(key)) stripWick(gltf.scene);
      gltf.scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const denom = mode === "height" ? size.y || 1 : Math.max(size.x, size.z) || 1;
      const scale = target / denom;

      const root = new THREE.Group();
      gltf.scene.scale.setScalar(scale);
      gltf.scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      root.add(gltf.scene);

      root.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.userData.krBucket = "glb";
        const matList = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of matList) {
          if (!m) continue;
          const std = m as THREE.MeshStandardMaterial;
          if (std.isMeshStandardMaterial) {
            if (!std.roughnessMap && std.roughness > 0.92) std.roughness = 0.72;
            if (std.map) std.map.anisotropy = 4;
          }
          // the ice body's frosted deck is near-white and glares under the key light: tone it down
          if (std.isMeshStandardMaterial && std.name === "v2_ice_frost") std.color.multiplyScalar(0.62);
          // transmission (the ice body GLB) renders a low-res extra pass that comes out as black blocks
          // through the water Reflector + bloom chain; fake the glass with plain transparency instead
          const phys = m as THREE.MeshPhysicalMaterial;
          if (phys.isMeshPhysicalMaterial && phys.transmission > 0) {
            // see-through and a cool glass tint; a near-opaque white blows out under the key light + bloom
            phys.opacity = Math.min(phys.opacity, 1 - phys.transmission * 0.75);
            phys.color.multiply(new THREE.Color(0.62, 0.78, 0.9));
            phys.transmission = 0;
            phys.transparent = true;
            phys.depthWrite = false;
          }
        }
      });

      root.updateMatrixWorld(true);
      const normW = Math.max(size.x, size.z) * scale;
      const normH = size.y * scale;
      let deckY = normH * 0.62;

      if (isBase) {
        const origins = [
          new THREE.Vector3(0, 5, 0),
          new THREE.Vector3(0.18, 5, 0),
          new THREE.Vector3(-0.18, 5, 0),
          new THREE.Vector3(0, 5, 0.18),
          new THREE.Vector3(0, 5, -0.18),
        ];
        const down = new THREE.Vector3(0, -1, 0);
        const ys: number[] = [];
        for (const origin of origins) {
          raycaster.set(origin, down);
          const hits = raycaster.intersectObject(root, true);
          if (hits.length > 0) ys.push(hits[0].point.y);
        }
        if (ys.length > 0) {
          ys.sort((a, b) => a - b);
          deckY = ys[Math.floor(ys.length / 2)];
        }
      }

      const tpl: LoadedTemplate = { scene: root, width: normW, height: normH, deckY, fx };
      glbCache.set(key, tpl);
      glbPending.delete(key);
      return tpl;
    });

    glbPending.set(key, promise);
    return promise;
  }

  // tip of every incense stick, found from the model itself (sticks fan out, so fixed offsets miss them)
  const tipCache = new WeakMap<LoadedTemplate, THREE.Vector3[]>();
  function stickTips(tpl: LoadedTemplate) {
    let tips = tipCache.get(tpl);
    if (tips) return tips;
    const top: THREE.Vector3[] = [];
    tpl.scene.updateMatrixWorld(true);
    tpl.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || mesh.userData.krFx) return;
      const pos = mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        if (v.y > tpl.height * 0.8) top.push(v);
      }
    });
    // group the top vertices into sticks by x gaps, keep each stick's highest point
    top.sort((a, b) => a.x - b.x);
    const sticks: THREE.Vector3[][] = [];
    for (const v of top) {
      const last = sticks[sticks.length - 1];
      if (last && v.x - last[last.length - 1].x < tpl.height * 0.02) last.push(v);
      else sticks.push([v]);
    }
    tips = sticks.map((c) => c.reduce((a, b) => (b.y > a.y ? b : a)));
    tipCache.set(tpl, tips);
    return tips;
  }

  function attachFx(group: THREE.Group, tpl: LoadedTemplate) {
    if (!tpl.fx) return;
    const before = group.children.length;
    if (tpl.fx === "flame") {
      const s = Math.max(0.75, Math.min(1.25, tpl.width * 5.2));
      const f = new THREE.Mesh(flame, mats.glowMat);
      f.position.set(0, tpl.height * 0.96, 0);
      f.scale.setScalar(s);
      f.userData.krBucket = "glow";
      const a = new THREE.Mesh(flameAura, mats.auraMat);
      a.position.copy(f.position);
      a.scale.setScalar(s);
      a.userData.krBucket = "aura";
      group.add(f, a);
    } else if (tpl.fx === "incense") {
      for (const tip of stickTips(tpl)) {
        const e = new THREE.Mesh(ember, mats.glowMat);
        e.position.copy(tip);
        e.scale.set(0.0065, 0.0095, 0.0065);
        e.userData.krBucket = "glow";
        const a = new THREE.Mesh(emberAura, mats.auraMat);
        a.position.copy(e.position);
        a.scale.set(0.015, 0.019, 0.015);
        a.userData.krBucket = "aura";
        group.add(e, a);
      }
    } else if (tpl.fx === "lantern") {
      const c = new THREE.Mesh(lanternCore, mats.glowMat);
      c.position.set(0, tpl.height * 0.45, 0);
      c.scale.set(0.036, 0.055, 0.036);
      c.userData.krBucket = "glow";
      const a = new THREE.Mesh(lanternAura, mats.auraMat);
      a.position.copy(c.position);
      a.scale.set(0.075, 0.11, 0.075);
      a.userData.krBucket = "aura";
      group.add(c, a);
    }
    // tag the glow meshes so the scene can hide them while the item is unlit (and pop them in when lit)
    for (const m of group.children.slice(before)) {
      m.userData.krFx = true;
      m.userData.krS = m.scale.clone();
    }
  }

  function applyTint(instance: THREE.Group, kind: KrathongKind, hex: string | undefined) {
    if (!hex || hex === defaultColor(kind)) return;
    const tint = new THREE.Color(hex).lerp(WHITE, 0.25);
    instance.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || mesh.userData.krBucket !== "glb") return;
      const swap = (mat: THREE.Material, idx: number) => {
        const key = `${kind}|${hex}|${mat.uuid}|${idx}`;
        let cloned = tintedMaterials.get(key);
        if (!cloned) {
          cloned = mat.clone();
          const std = cloned as THREE.MeshStandardMaterial;
          if (std.color) std.color.copy(tint);
          tintedMaterials.set(key, cloned);
        }
        return cloned;
      };
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m, i) => swap(m, i));
      } else if (mesh.material) {
        mesh.material = swap(mesh.material, 0);
      }
    });
  }

  function populateProcedural(g: PartGeo, target: THREE.Object3D, mergedFlag = false) {
    for (const b of BUCKETS) {
      const geo = g[b];
      if (!geo) continue;
      const mesh = new THREE.Mesh(geo, mats.byBucket[b]);
      mesh.userData.krBucket = b;
      if (mergedFlag) mesh.userData.krMerged = true;
      target.add(mesh);
    }
  }

  const procBaseGeo = (base: KrathongBase) => {
    let g = procBases.get(base);
    if (!g) procBases.set(base, (g = buildProceduralBase(base)));
    return g;
  };

  const procFlagGeo = (color: string | undefined) => {
    const key = `flag|${color ?? ""}`;
    let g = procItems.get(key);
    if (!g) procItems.set(key, (g = buildFlagItem(color)));
    return g;
  };

  const baseTop = (base: KrathongBase) => measuredBaseTop.get(base) ?? BASE_TOP[base];

  function populateGlbBase(base: KrathongBase, target: THREE.Group, onReady?: () => void) {
    const url = BASE_GLB[base];
    if (!url) return;
    const key = `base:${base}`;
    const cached = glbCache.get(key);
    if (cached) {
      measuredBaseTop.set(base, cached.deckY);
      target.add(cached.scene.clone());
      return;
    }
    void loadGlbTemplate(key, url, "width", BASE_WIDTH[base] ?? 1.92, true).then((tpl) => {
      if (disposed) return;
      measuredBaseTop.set(base, tpl.deckY);
      target.add(tpl.scene.clone());
      onReady?.();
      opts?.onUpdate?.();
    });
  }

  function populateGlbItem(item: KrathongItem, target: THREE.Group, onReady?: () => void) {
    const spec = ITEM_GLB[item.kind];
    if (!spec) return;
    const key = `item:${item.kind}`;
    const finish = (tpl: LoadedTemplate) => {
      const inst = tpl.scene.clone();
      applyTint(inst, item.kind, item.color);
      target.add(inst);
      attachFx(target, tpl);
    };
    const cached = glbCache.get(key);
    if (cached) {
      finish(cached);
      return;
    }
    void loadGlbTemplate(key, spec.url, spec.mode, spec.target, false, spec.fx).then((tpl) => {
      if (disposed) return;
      finish(tpl);
      onReady?.();
      opts?.onUpdate?.();
    });
  }

  return {
    BASE_TOP,
    baseTop,
    baseGroup(base: KrathongBase) {
      const g = new THREE.Group();
      if (BASE_GLB[base]) {
        populateGlbBase(base, g);
      } else {
        populateProcedural(procBaseGeo(base), g);
      }
      return g;
    },
    itemGroup(item: KrathongItem, base: KrathongBase) {
      const g = new THREE.Group();
      if (ITEM_GLB[item.kind]) {
        populateGlbItem(item, g);
      } else {
        populateProcedural(procFlagGeo(item.color), g);
      }
      g.position.set(item.x, baseTop(base), item.z);
      g.rotation.y = item.rotY;
      g.scale.setScalar(item.scale);
      return g;
    },
    buildKrathong(payload: KrathongPayload) {
      const group = new THREE.Group();
      const baseSlot = new THREE.Group();
      const itemsSlot = new THREE.Group();
      itemsSlot.position.y = baseTop(payload.base);
      group.add(baseSlot, itemsSlot);

      if (BASE_GLB[payload.base]) {
        populateGlbBase(payload.base, baseSlot, () => {
          itemsSlot.position.y = baseTop(payload.base);
        });
      } else {
        populateProcedural(procBaseGeo(payload.base), baseSlot);
      }

      const procBuckets: Record<Bucket, THREE.BufferGeometry[]> = {
        leaf: [],
        petal: [],
        bread: [],
        coconut: [],
        metal: [],
        ice: [],
        glow: [],
        aura: [],
      };

      for (const it of payload.items) {
        if (ITEM_GLB[it.kind]) {
          const holder = new THREE.Group();
          holder.position.set(it.x, 0, it.z);
          holder.rotation.y = it.rotY;
          holder.scale.setScalar(it.scale);
          populateGlbItem(it, holder);
          itemsSlot.add(holder);
        } else {
          const pg = procFlagGeo(it.color);
          const m = trs(it.x, 0, it.z, it.rotY, 0, it.scale, it.scale, it.scale);
          for (const b of BUCKETS) {
            const geo = pg[b];
            if (geo) procBuckets[b].push(geo.clone().applyMatrix4(m));
          }
        }
      }

      for (const b of BUCKETS) {
        const list = procBuckets[b];
        if (!list.length) continue;
        const merged = mergeGeometries(list, false);
        for (const geo of list) geo.dispose();
        if (!merged) continue;
        const mesh = new THREE.Mesh(merged, mats.byBucket[b]);
        mesh.userData.krMerged = true;
        mesh.userData.krBucket = b;
        itemsSlot.add(mesh);
      }

      return group;
    },
    flicker(t: number) {
      // gentle candle breathing: ±6%, slow, so the shared glow never strobes across the bloom threshold
      const k = 0.9 + 0.04 * Math.sin(t * 3.1) + 0.02 * Math.sin(t * 5.3 + 1.3);
      mats.glowMat.color.setScalar(k);
      mats.auraMat.opacity = 0.28 + 0.08 * k;
      return k;
    },
    disposeMerged(group: THREE.Object3D) {
      group.traverse((o) => {
        if (o.userData.krMerged) (o as THREE.Mesh).geometry.dispose();
      });
    },
    dispose() {
      disposed = true;
      for (const g of owned) g.dispose();
      for (const c of [...procItems.values(), ...procBases.values()]) {
        for (const b of BUCKETS) c[b]?.dispose();
      }
      for (const tpl of glbCache.values()) {
        disposeObjectSubtree(tpl.scene);
      }
      glbCache.clear();
      glbPending.clear();
      for (const m of tintedMaterials.values()) m.dispose();
      tintedMaterials.clear();
      mats.dispose();
    },
  };
}

export type KrathongKit = ReturnType<typeof createKit>;
