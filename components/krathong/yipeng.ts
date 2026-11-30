// Yi Peng (Chiang Mai): the temple courtyard ground, clay lamps (phang prathip) and sky lanterns (khom loi).
// All procedural. Pieces share geometry; only the sky lanterns own a material (their paper glows independently).
import * as THREE from "three";
import type { YipengConfig, YipengLamp } from "@/lib/krathong";

const FLAME_COLOR = new THREE.Color().setRGB(3.2, 1.7, 0.55); // > 1: blooms
const LANTERN_GLOW = 1.5;
const RISE_LOOP_S = 80;
const smooth = THREE.MathUtils.smoothstep;

/** Canvas brick pattern (running bond) with weathering speckle and an optional dark square niche per tile. */
function brickTexture(w: number, h: number, rows: number, bw: number, tint: [number, number, number], niche = 0, nicheCols = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#3a3028"; // mortar
  g.fillRect(0, 0, w, h);
  const bh = h / rows;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let x = -bw; x < w + bw; x += bw) {
      const v = 120 + ((r * 53 + Math.floor(x / bw) * 97) % 40);
      g.fillStyle = `rgb(${v + tint[0]},${v + tint[1]},${v + tint[2]})`;
      g.fillRect(x + off + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  for (let i = 0; niche && i < nicheCols; i++) {
    const nx = ((i + 0.5) * w) / nicheCols - niche / 2;
    g.fillStyle = "#17110d";
    g.fillRect(nx, bh * 1.2, niche, niche);
    g.fillStyle = "rgba(0,0,0,0.35)";
    g.fillRect(nx, bh * 1.2, niche, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

// The chedi's lowest brick base wall: dark niches under a flat coping ledge, lamps along the top. The Chiang Mai
// backdrop stands right behind it, its bottom edge on the coping's back edge (river-env reads WALL_TOP / WALL_BACK_Z).
const WALL_Z = -1.2;
const WALL_BODY = 0.8;
export const WALL_TOP = 0.92;
const WALL_HALF_LEN = 40;
const WALL_SLOT = 1.2;
const COPING_DEPTH = 1.5;
/** Back edge of the coping (a hair behind it so the backdrop never z-fights the wall). */
export const WALL_BACK_Z = WALL_Z - COPING_DEPTH / 2 - 0.01;

/** Short paved strip between the camera and the wall, running back to the backdrop plane. */
export function createCourtyard() {
  const map = brickTexture(256, 256, 8, 64, [14, -4, -28]);
  const front = 14;
  const depth = front - WALL_BACK_Z;
  map.repeat.set((WALL_HALF_LEN * 2) / 3.7, depth / 3.7);
  const geo = new THREE.PlaneGeometry(WALL_HALF_LEN * 2, depth);
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, color: 0xcdbfae });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0, (front + WALL_BACK_Z) / 2);
  mesh.visible = false;
  return { mesh, dispose: () => (geo.dispose(), mat.dispose(), map.dispose()) };
}

interface Piece {
  group: THREE.Group;
  lamp: YipengLamp;
  /** Local position of the flame (what the lighter has to touch). */
  wickY: number;
  /** Flame, glow and ground halo: scaled by the lit amount. */
  fx: THREE.Object3D[];
  paper?: THREE.MeshStandardMaterial;
  flame: THREE.Object3D;
}

interface Other {
  id: string;
  cfg: YipengConfig;
  piece: Piece;
  x: number;
  z: number;
  phase: number;
}

export function createYipeng(scene: THREE.Scene) {
  const geos: THREE.BufferGeometry[] = [];
  const geo = <T extends THREE.BufferGeometry>(g: T) => (geos.push(g), g);
  const mats: THREE.Material[] = [];
  const mat = <T extends THREE.Material>(m: T) => (mats.push(m), m);

  const lathe = (pts: [number, number][]) => geo(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28));
  const lampGeo = lathe([[0, 0], [0.2, 0], [0.26, 0.04], [0.42, 0.17], [0.5, 0.27], [0.45, 0.29], [0.39, 0.21], [0.15, 0.12], [0, 0.1]]);
  const lanternGeo = lathe([[0.24, 0], [0.28, 0.12], [0.36, 0.45], [0.4, 0.75], [0.34, 1.0], [0.2, 1.15], [0.001, 1.18]]);
  const ringGeo = geo(new THREE.TorusGeometry(0.24, 0.012, 6, 28));
  ringGeo.rotateX(Math.PI / 2);
  const wireGeo = geo(new THREE.BoxGeometry(0.48, 0.008, 0.008));
  const rodGeo = geo(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 5));
  const cellGeo = geo(new THREE.CylinderGeometry(0.05, 0.04, 0.04, 10));
  const wickGeo = geo(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 5));
  const flameGeo = geo(new THREE.SphereGeometry(1, 10, 8));
  const glowGeo = geo(new THREE.SphereGeometry(1, 12, 10));
  const haloGeo = geo(new THREE.PlaneGeometry(1, 1));
  haloGeo.rotateX(-Math.PI / 2);

  const flameMat = mat(new THREE.MeshBasicMaterial({ color: FLAME_COLOR, fog: false }));
  const glowMat = mat(new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const darkMat = mat(new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.8 }));
  const hc = document.createElement("canvas");
  hc.width = hc.height = 64;
  const hg = hc.getContext("2d")!;
  const grad = hg.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,170,80,0.7)");
  grad.addColorStop(0.45, "rgba(255,130,40,0.22)");
  grad.addColorStop(1, "rgba(255,120,30,0)");
  hg.fillStyle = grad;
  hg.fillRect(0, 0, 64, 64);
  const haloTex = new THREE.CanvasTexture(hc);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const haloMat = mat(new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const clay = new Map<string, THREE.MeshStandardMaterial>();

  // ---- brick wall with a row of lit lamps on top (instanced) ----
  const wall = new THREE.Group();
  wall.visible = false;
  scene.add(wall);
  const wallTex = brickTexture(384, 128, 8, 32, [34, -12, -44], 12, 5);
  wallTex.repeat.set((WALL_HALF_LEN * 2) / 2.4, 1);
  const wallBodyGeo = geo(new THREE.BoxGeometry(WALL_HALF_LEN * 2, WALL_BODY, 1.2));
  const wallBodyMat = mat(new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95, color: 0xb9a592 }));
  const wallBody = new THREE.Mesh(wallBodyGeo, wallBodyMat);
  wallBody.position.set(0, WALL_BODY / 2, WALL_Z);
  const copingGeo = geo(new THREE.BoxGeometry(WALL_HALF_LEN * 2 + 0.6, WALL_TOP - WALL_BODY, COPING_DEPTH));
  const copingMat = mat(new THREE.MeshStandardMaterial({ color: 0x6f6050, roughness: 0.95 }));
  const coping = new THREE.Mesh(copingGeo, copingMat);
  coping.position.set(0, (WALL_TOP + WALL_BODY) / 2, WALL_Z);
  wall.add(wallBody, coping);
  const wallClay = mat(new THREE.MeshStandardMaterial({ color: 0xa04c28, roughness: 0.85, side: THREE.DoubleSide }));
  const wallFlameMat = mat(new THREE.MeshBasicMaterial({ color: FLAME_COLOR.clone(), fog: false }));
  const slots: number[] = [];
  for (let k = -Math.floor(WALL_HALF_LEN / WALL_SLOT) + 1; k < WALL_HALF_LEN / WALL_SLOT; k++) {
    if (k !== 0 && Math.abs(Math.sin(k * 91.7) * 43758.5453 % 1) > 0.12) slots.push(k * WALL_SLOT);
  }
  const rowLamps = new THREE.InstancedMesh(lampGeo, wallClay, slots.length);
  const rowFlames = new THREE.InstancedMesh(flameGeo, wallFlameMat, slots.length);
  const rowGlows = new THREE.InstancedMesh(glowGeo, glowMat, slots.length);
  const dummy = new THREE.Object3D();
  const WS = 0.7; // wall lamps are a little smaller than the own lamp
  const put = (m: THREE.InstancedMesh, i: number, x: number, y: number, sx: number, sy: number) => {
    dummy.position.set(x, WALL_TOP + y * WS, WALL_Z - 0.2);
    dummy.scale.set(sx * WS, sy * WS, sx * WS);
    dummy.updateMatrix();
    m.setMatrixAt(i, dummy.matrix);
  };
  slots.forEach((x, i) => {
    put(rowLamps, i, x, 0, 1, 1);
    put(rowFlames, i, x, 0.27, 0.05, 0.12);
    put(rowGlows, i, x, 0.28, 0.2, 0.2);
  });
  for (const m of [rowLamps, rowFlames, rowGlows]) {
    m.frustumCulled = false;
    wall.add(m);
  }

  const fxOf = (o: THREE.Object3D, s: number | THREE.Vector3) => {
    o.userData.s = typeof s === "number" ? new THREE.Vector3(s, s, s) : s;
    return o;
  };

  function build(cfg: YipengConfig): Piece {
    const group = new THREE.Group();
    const fx: THREE.Object3D[] = [];
    const add = (m: THREE.Object3D, x = 0, y = 0, z = 0) => (m.position.set(x, y, z), group.add(m), m);
    if (cfg.lamp === "prathip") {
      let m = clay.get(cfg.color);
      if (!m) clay.set(cfg.color, (m = mat(new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.85, side: THREE.DoubleSide }))));
      add(new THREE.Mesh(lampGeo, m));
      add(new THREE.Mesh(wickGeo, darkMat), 0, 0.15, 0);
      const flame = add(new THREE.Mesh(flameGeo, flameMat), 0, 0.27, 0);
      fxOf(flame, new THREE.Vector3(0.05, 0.12, 0.05));
      const glow = add(new THREE.Mesh(glowGeo, glowMat), 0, 0.28, 0);
      fxOf(glow, 0.2);
      const halo = add(new THREE.Mesh(haloGeo, haloMat), 0, 0.012, 0);
      fxOf(halo, 2.6);
      fx.push(flame, glow, halo);
      return { group, lamp: cfg.lamp, wickY: 0.27, fx, flame };
    }
    const paper = new THREE.MeshStandardMaterial({ color: cfg.color, emissive: cfg.color, emissiveIntensity: 0, roughness: 0.9, side: THREE.DoubleSide });
    add(new THREE.Mesh(lanternGeo, paper));
    add(new THREE.Mesh(ringGeo, darkMat));
    add(new THREE.Mesh(wireGeo, darkMat));
    const w2 = add(new THREE.Mesh(wireGeo, darkMat));
    w2.rotation.y = Math.PI / 2;
    add(new THREE.Mesh(rodGeo, darkMat), 0, -0.06, 0);
    add(new THREE.Mesh(cellGeo, darkMat), 0, -0.13, 0);
    const flame = add(new THREE.Mesh(flameGeo, flameMat), 0, -0.08, 0);
    fxOf(flame, new THREE.Vector3(0.035, 0.09, 0.035));
    const glow = add(new THREE.Mesh(glowGeo, glowMat), 0, 0.5, 0);
    fxOf(glow, 0.5);
    fx.push(flame, glow);
    return { group, lamp: cfg.lamp, wickY: -0.08, fx, paper, flame };
  }

  const dropPiece = (p: Piece) => {
    scene.remove(p.group);
    p.paper?.dispose();
  };

  function setLitK(p: Piece, k: number, flick: number) {
    for (const o of p.fx) {
      o.visible = k > 0.001;
      o.scale.copy(o.userData.s as THREE.Vector3).multiplyScalar(k * (o === p.flame ? flick : 1));
    }
    if (p.paper) p.paper.emissiveIntensity = LANTERN_GLOW * k;
  }

  // ---- own piece ----
  let ownCfg: YipengConfig | null = null;
  let own: Piece | null = null;
  const light = new THREE.PointLight(0xffa050, 0, 9, 1.4);
  scene.add(light);
  let litK = 0;
  let riseT = 0;
  let active = false;
  let force = false;

  function setOwn(cfg: YipengConfig | null) {
    if (cfg === ownCfg) return;
    if (own) dropPiece(own);
    own = null;
    ownCfg = cfg;
    riseT = 0;
    if (cfg) {
      own = build(cfg);
      own.group.visible = false;
      scene.add(own.group);
    }
  }

  // ---- everybody else ----
  const others = new Map<string, Other>();
  const hash = (i: number, k: number) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function setOthers(list: { id: string; cfg: YipengConfig }[]) {
    const keep = new Set(list.map((l) => l.id));
    for (const [id, o] of others) {
      if (keep.has(id)) continue;
      dropPiece(o.piece);
      others.delete(id);
    }
    list.forEach((l, i) => {
      const old = others.get(l.id);
      if (old && old.cfg.lamp === l.cfg.lamp && old.cfg.color === l.cfg.color && old.cfg.spot === l.cfg.spot) return;
      if (old) dropPiece(old.piece);
      const piece = build(l.cfg);
      piece.group.visible = false;
      scene.add(piece.group);
      const side = hash(i, 1) < 0.5 ? -1 : 1;
      const depth = hash(i, 2);
      // everything stays in front of the backdrop plane (behind it the chedi image would cover it)
      const z = l.cfg.lamp === "prathip" ? 3.2 - depth * 3 : 2.5 - depth * 4;
      const reach = l.cfg.lamp === "prathip" ? (l.cfg.spot === "wall" ? 12 : 6) : 9;
      others.set(l.id, { id: l.id, cfg: l.cfg, piece, x: side * (1.2 + hash(i, 3) * reach), z, phase: hash(i, 4) });
    });
  }

  function update(t: number, dt: number, s: { lit: boolean; river: boolean; e: number; yaw: number }) {
    const show = active || force;
    const flick = 1 + 0.1 * Math.sin(t * 17) * Math.sin(t * 5.3);
    wall.visible = show;
    wallFlameMat.color.setRGB(3.2 * flick, 1.7 * flick, 0.55 * flick);

    if (own) {
      const g = own.group;
      g.visible = show;
      const lit = force || s.lit;
      litK = lit ? litK + (1 - litK) * (1 - Math.exp(-dt * 9)) : 0;
      const e = s.e;
      if (own.lamp === "prathip") {
        if (ownCfg?.spot === "wall") {
          g.position.set(0, WALL_TOP, WALL_Z + 0.25);
          g.scale.setScalar(THREE.MathUtils.lerp(1, 1.7, e));
        } else {
          g.position.set(0, 0, 1.8 * e);
          g.scale.setScalar(THREE.MathUtils.lerp(1, 1.5, e));
        }
      } else {
        riseT = s.river ? (riseT + dt) % RISE_LOOP_S : 0;
        const k = riseT;
        const bob = 0.05 * Math.sin(t * 1.4) * (1 - Math.min(1, k));
        g.position.set(Math.sin(k * 0.21) * 0.9 + k * 0.05, 0.7 + bob + 0.35 * k + 0.012 * k * k, 1.8 * e - 0.15 * k); // stays in front of the chedi backdrop until it is above it
        g.scale.setScalar(THREE.MathUtils.lerp(1, 1.3, e) * (1 - smooth(k, 62, 78)));
      }
      g.rotation.y = s.yaw;
      setLitK(own, litK, flick);
      light.position.copy(g.position);
      light.position.y += own.wickY * g.scale.x + 0.2;
      light.intensity = litK * (own.lamp === "prathip" ? 7 : 5) * flick * (g.scale.x > 0.05 ? 1 : 0);
    } else {
      light.intensity = 0;
    }

    for (const o of others.values()) {
      const g = o.piece.group;
      g.visible = show && s.e > 0.001;
      if (!g.visible) continue;
      if (o.piece.lamp === "prathip") {
        if (o.cfg.spot === "wall") g.position.set(Math.round(o.x / WALL_SLOT) * WALL_SLOT, WALL_TOP, WALL_Z + 0.3);
        else g.position.set(o.x, 0, o.z);
        g.scale.setScalar(0.9 * s.e);
      } else {
        const life = (o.phase + t / 55) % 1;
        g.position.set(o.x + Math.sin(t * 0.2 + o.phase * 9) * 1.2 + life * 5, 1.5 + life * 34, o.z);
        g.scale.setScalar(0.8 * s.e * smooth(life, 0, 0.04) * (1 - smooth(life, 0.8, 1)));
      }
      setLitK(o.piece, 1, 1 + 0.1 * Math.sin(t * 13 + o.phase * 40));
    }
  }

  return {
    setActive(on: boolean) {
      active = on;
    },
    setOwn,
    setOthers,
    update,
    /** Warm-up only: show and light every piece so its shaders compile. */
    setForce(on: boolean) {
      force = on;
    },
    /** World position of the own flame (the lighter's target). */
    wickWorld(out: THREE.Vector3) {
      if (!own) return out.set(0, 0.3, 0);
      own.group.updateMatrixWorld();
      return own.group.localToWorld(out.set(0, own.wickY, 0));
    },
    /** World position just above the own piece, for the name label. */
    labelPos(out: THREE.Vector3) {
      if (!own) return out.set(0, 1, 0);
      const g = own.group;
      return out.set(g.position.x, g.position.y + (own.lamp === "prathip" ? 0.55 : 1.4) * g.scale.x, g.position.z);
    },
    hasOwn: () => !!own,
    dispose() {
      if (own) dropPiece(own);
      for (const o of others.values()) dropPiece(o.piece);
      others.clear();
      scene.remove(light);
      light.dispose();
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      haloTex.dispose();
      wallTex.dispose();
      scene.remove(wall);
      for (const m of [rowLamps, rowFlames, rowGlows]) m.dispose();
    },
  };
}
