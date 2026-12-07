import * as THREE from "three";
import type { Globe } from "@/lib/activities";

export interface GlobeHandle {
  group: THREE.Group;
  shake(): void;
  step(dt: number): boolean;
  clip(planes: THREE.Plane[] | null): void;
}

const SPHERE_RADIUS = 1.05;
const SPHERE_CENTER_Y = 1.05;
const SNOW_COUNT = 300;
const INNER_RADIUS = 0.91;
const FLOOR_Y = 0.57;

function baseTextTexture(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const font = getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily || "sans-serif";
  ctx.fillStyle = "#fff8e8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = 60;
  do {
    ctx.font = `600 ${size}px ${font}`;
    if (ctx.measureText(text).width <= 820) break;
    size -= 3;
  } while (size > 18);
  ctx.fillText(text, canvas.width / 2, canvas.height / 2, 840);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function flakeSpriteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.95)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePine(x: number, z: number, scale = 1) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#5c3b28", roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#2c5538", roughness: 0.85 });
  const snowMat = new THREE.MeshStandardMaterial({ color: "#faf6ee", roughness: 0.9 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.16, 7), trunkMat);
  trunk.position.y = 0.08;
  tree.add(trunk);

  const tiers = [
    { r: 0.18, h: 0.24, y: 0.24 },
    { r: 0.14, h: 0.21, y: 0.38 },
    { r: 0.095, h: 0.18, y: 0.50 },
  ];
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 7), leafMat);
    cone.position.y = t.y;
    tree.add(cone);
  }
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 7), snowMat);
  cap.position.y = 0.56;
  tree.add(cap);

  tree.position.set(x, 0.52, z);
  tree.scale.setScalar(scale);
  return tree;
}

function makeCabin() {
  const cabin = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#855233", roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#5c2620", roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: "#faf6ee", roughness: 0.9 });
  const winMat = new THREE.MeshStandardMaterial({ color: "#ffd97d", emissive: "#ffaa2b", emissiveIntensity: 0.75, roughness: 0.4 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.34), wood);
  body.position.y = 0.14;
  cabin.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.24, 4), roofMat);
  roof.position.y = 0.38;
  roof.rotation.y = Math.PI / 4;
  cabin.add(roof);

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 4), snowMat);
  roofSnow.position.y = 0.42;
  roofSnow.rotation.y = Math.PI / 4;
  cabin.add(roofSnow);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.07), roofMat);
  chimney.position.set(0.11, 0.43, -0.06);
  cabin.add(chimney);

  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), winMat);
  win.position.set(0, 0.15, 0.172);
  cabin.add(win);

  cabin.position.set(0.04, 0.52, 0);
  return cabin;
}

function makeSnowman() {
  const sm = new THREE.Group();
  const snow = new THREE.MeshStandardMaterial({ color: "#fbf8f1", roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: "#2b211c", roughness: 0.7 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: "#a3302c", roughness: 0.8 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: "#e57a29", roughness: 0.75 });

  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), snow);
  b1.position.y = 0.16;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), snow);
  b2.position.y = 0.42;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), snow);
  b3.position.y = 0.62;
  sm.add(b1, b2, b3);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 18), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.52;
  sm.add(scarf);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 8), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.62, 0.13);
  sm.add(nose);

  for (const x of [-0.036, 0.036]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), dark);
    eye.position.set(x, 0.65, 0.095);
    sm.add(eye);
  }

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14), dark);
  brim.position.y = 0.72;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.13, 14), dark);
  crown.position.y = 0.79;
  sm.add(brim, crown);

  sm.position.set(-0.08, 0.52, 0.05);
  return sm;
}

function makeCouple() {
  const couple = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#f3cfb3", roughness: 0.8 });
  const hair = new THREE.MeshStandardMaterial({ color: "#3b2920", roughness: 0.85 });
  const coats = [
    { x: -0.14, color: "#a3302c", h: 0.44 },
    { x: 0.14, color: "#2f5a3a", h: 0.48 },
  ];
  for (const c of coats) {
    const fig = new THREE.Group();
    const coat = new THREE.Mesh(new THREE.ConeGeometry(0.12, c.h, 12), new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.82 }));
    coat.position.y = c.h / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), skin);
    head.position.y = c.h + 0.06;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
    cap.position.y = c.h + 0.068;
    fig.add(coat, head, cap);
    fig.position.set(c.x, 0.52, 0.08);
    couple.add(fig);
  }
  return couple;
}

export function buildXmasGlobe(globe: Globe, options: { physicalGlass: boolean; reducedMotion: boolean }): GlobeHandle {
  const group = new THREE.Group();

  // Base pedestal
  const baseMat = new THREE.MeshStandardMaterial({ color: globe.base, roughness: 0.55, metalness: 0.1 });
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 0.44, 32), baseMat);
  pedestal.position.y = 0.22;
  group.add(pedestal);

  const rimMat = new THREE.MeshStandardMaterial({ color: "#d9b45a", roughness: 0.35, metalness: 0.4 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.042, 10, 32), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.45;
  group.add(rim);

  if (globe.text?.trim()) {
    const tex = baseTextTexture(globe.text.trim());
    const faceAngle = Math.atan2(0.32, 1.0);
    const arcLen = Math.PI * 0.44;
    const arc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.918, 0.962, 0.22, 32, 1, true, faceAngle - arcLen / 2, arcLen),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, depthWrite: false })
    );
    arc.position.y = 0.22;
    group.add(arc);
  }

  // Snow ground inside sphere
  const ground = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: "#faf6ee", roughness: 0.9 })
  );
  ground.scale.set(1, 0.2, 1);
  ground.position.y = 0.45;
  group.add(ground);

  // Interior scene
  if (globe.scene === "cabin") {
    group.add(makeCabin(), makePine(-0.46, -0.22, 0.85), makePine(0.48, -0.18, 0.72), makePine(-0.34, 0.32, 0.58));
  } else if (globe.scene === "forest") {
    group.add(
      makePine(0, -0.25, 1.05),
      makePine(-0.4, -0.1, 0.88),
      makePine(0.42, -0.08, 0.82),
      makePine(-0.22, 0.28, 0.7),
      makePine(0.24, 0.3, 0.65),
      makePine(0.02, 0.06, 0.78)
    );
  } else if (globe.scene === "snowman") {
    group.add(makeSnowman(), makePine(0.36, -0.16, 0.9));
  } else {
    group.add(makeCouple(), makePine(0.02, -0.32, 0.95));
  }

  // Snow particles inside sphere
  const positions = new Float32Array(SNOW_COUNT * 3);
  const vel = new Float32Array(SNOW_COUNT * 3);
  const phases = new Float32Array(SNOW_COUNT);
  let active = !options.reducedMotion;
  let elapsed = 0;

  for (let i = 0; i < SNOW_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * 0.76;
    positions[i * 3] = Math.cos(angle) * rad;
    positions[i * 3 + 2] = Math.sin(angle) * rad;
    if (options.reducedMotion) {
      positions[i * 3 + 1] = FLOOR_Y + Math.random() * 0.04;
    } else {
      positions[i * 3 + 1] = FLOOR_Y + Math.random() * 1.15;
      vel[i * 3 + 1] = -(0.12 + Math.random() * 0.25);
    }
    phases[i] = Math.random() * Math.PI * 2;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const snowMat = new THREE.PointsMaterial({
    color: globe.snow === "gold" ? "#f5b82e" : "#ffffff",
    map: flakeSpriteTexture(),
    size: 0.11,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.renderOrder = 1;
  group.add(snowPoints);

  // Clear glass sphere + crisp fresnel rim
  const glassGeo = new THREE.SphereGeometry(SPHERE_RADIUS, 36, 28);
  const glassMat = options.physicalGlass
    ? new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.94,
        opacity: 1,
        roughness: 0.04,
        metalness: 0,
        ior: 1.06,
        thickness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        depthWrite: false,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.07,
        roughness: 0.06,
        metalness: 0.05,
        depthWrite: false,
      });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.y = SPHERE_CENTER_Y;
  glass.renderOrder = 2;
  group.add(glass);

  const rimSphereMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalDir = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(dot(vNormalDir, vViewDir), 0.0), 3.4);
        gl_FragColor = vec4(0.76, 0.88, 0.98, fresnel * 0.55);
      }
    `,
  });
  const rimSphere = new THREE.Mesh(new THREE.SphereGeometry(SPHERE_RADIUS * 1.002, 36, 28), rimSphereMat);
  rimSphere.position.y = SPHERE_CENTER_Y;
  rimSphere.renderOrder = 3;
  group.add(rimSphere);

  function shake() {
    if (options.reducedMotion) return;
    active = true;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const idx = i * 3;
      if (positions[idx + 1] <= FLOOR_Y + 0.02) {
        positions[idx + 1] = FLOOR_Y + 0.05 + Math.random() * 0.2;
      }
      vel[idx] = (Math.random() - 0.5) * 1.5;
      vel[idx + 1] = 0.7 + Math.random() * 1.2;
      vel[idx + 2] = (Math.random() - 0.5) * 1.5;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  function step(dt: number): boolean {
    if (!active || options.reducedMotion) return false;
    elapsed += dt;
    let moving = false;

    for (let i = 0; i < SNOW_COUNT; i++) {
      const idx = i * 3;
      let x = positions[idx];
      let y = positions[idx + 1];
      let z = positions[idx + 2];

      if (y <= FLOOR_Y + 0.002 && Math.abs(vel[idx + 1]) < 0.015) {
        positions[idx + 1] = FLOOR_Y;
        vel[idx] = vel[idx + 1] = vel[idx + 2] = 0;
        continue;
      }

      moving = true;
      vel[idx + 1] -= 0.72 * dt;
      vel[idx] = vel[idx] * 0.97 + Math.sin(elapsed * 2 + phases[i]) * 0.14 * dt;
      vel[idx + 2] = vel[idx + 2] * 0.97 + Math.cos(elapsed * 1.7 + phases[i]) * 0.14 * dt;
      vel[idx + 1] = Math.max(vel[idx + 1], -0.45);

      x += vel[idx] * dt;
      y += vel[idx + 1] * dt;
      z += vel[idx + 2] * dt;

      if (y <= FLOOR_Y) {
        y = FLOOR_Y;
        vel[idx] = vel[idx + 1] = vel[idx + 2] = 0;
      }

      const dy = y - SPHERE_CENTER_Y;
      const d2 = x * x + dy * dy + z * z;
      if (d2 > INNER_RADIUS * INNER_RADIUS) {
        const d = Math.sqrt(d2);
        const s = INNER_RADIUS / d;
        x *= s;
        y = SPHERE_CENTER_Y + dy * s;
        z *= s;
        vel[idx] *= -0.35;
        vel[idx + 1] *= -0.25;
        vel[idx + 2] *= -0.35;
      }

      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
    }

    snowGeo.attributes.position.needsUpdate = true;
    active = moving;
    return moving;
  }

  // Clip everything below a plane (the box floor) while the globe is still inside the box; null restores.
  function clip(planes: THREE.Plane[] | null) {
    group.traverse(o => {
      const mesh = o as THREE.Mesh;
      for (const mat of mesh.material ? [mesh.material].flat() : []) if (!(mat instanceof THREE.ShaderMaterial)) mat.clippingPlanes = planes;
    });
    rimSphere.visible = !planes;
  }

  return { group, shake, step, clip };
}
