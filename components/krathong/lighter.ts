// Procedural pocket lighter for the candle-lighting step. Origin = nozzle (the hot point); the body hangs below it
// along -Y and the hood holes face +Z. Everything is built once; `setFlame` only scales the pre-made flame.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** Local-space height of the flame's middle: the point that has to touch a wick. */
export const LIGHTER_HOT_Y = 0.07;

export function createLighter() {
  const group = new THREE.Group();
  group.visible = false;
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    geos.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };

  const plastic = new THREE.MeshStandardMaterial({ color: 0xe0452b, roughness: 0.38, metalness: 0.05 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.2, metalness: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20201f, roughness: 0.5, metalness: 0.6 });
  const hole = new THREE.MeshBasicMaterial({ color: 0x0b0b0b });
  mats.push(plastic, chrome, dark, hole);

  const W = 0.15;
  const D = 0.07;
  mesh(new RoundedBoxGeometry(W, 0.34, D, 3, 0.022), plastic, 0, -0.29, 0);
  mesh(new RoundedBoxGeometry(W * 0.98, 0.095, D * 0.98, 3, 0.012), chrome, 0, -0.067, 0);
  const wheel = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.055, 14), dark, 0, -0.118, -0.004);
  wheel.rotation.z = Math.PI / 2;
  // chimney holes on both faces of the hood
  const dot = new THREE.CircleGeometry(0.0075, 8);
  geos.push(dot);
  for (const side of [1, -1]) {
    for (const [hx, hy] of [[-0.035, -0.04], [0.035, -0.04], [0, -0.065], [-0.035, -0.09], [0.035, -0.09]]) {
      const h = new THREE.Mesh(dot, hole);
      h.position.set(hx, hy, side * (D * 0.49 + 0.0008));
      if (side < 0) h.rotation.y = Math.PI;
      group.add(h);
    }
  }

  const flameGeo = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.014, 0.012],
      [0.021, 0.036],
      [0.016, 0.074],
      [0.007, 0.105],
      [0, 0.128],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    12
  );
  geos.push(flameGeo);
  const flameMat = new THREE.MeshBasicMaterial({ fog: false });
  flameMat.color.setRGB(3.4, 1.7, 0.45);
  mats.push(flameMat);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.y = 0.002;
  flame.visible = false;
  group.add(flame);

  return {
    group,
    /** k = 0 hides the flame; otherwise its scale (1 = rest size). */
    setFlame(k: number, t: number, flicker: boolean) {
      flame.visible = k > 0.02;
      const w = flicker ? 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29 + 1) : 1;
      flame.scale.set(k * w, k * (flicker ? 1 + 0.1 * Math.sin(t * 13 + 2) : 1), k * w);
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
