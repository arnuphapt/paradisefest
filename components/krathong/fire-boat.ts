// Illuminated fire boat (เรือไฟ) for the Khon Kaen river: a billboard of the lit Naga boat that sails across the
// mid/far lane, slows and parks near the centre, then leaves, repeating every ~50-60 s. Ported from
// loykrathong-live/src/fireboat.js (boat, glow, embers, bow wake, stern trail); the water's planar reflection
// mirrors the plane on its own. The art (public/krathong/fire-boat.webp) is the original 2048x1024 sheet with its
// cyan key already removed, so it is a plain alpha texture. Bow points right (+X), waterline at pixel row 880.
import * as THREE from "three";
import { waveHeight, waveNormal } from "./water";

const LANE_Z = -40;
const PLANE_W = 18;
const PLANE_H = PLANE_W / 2;
const WATERLINE_SHIFT = (880 / 1024 - 0.5) * PLANE_H;
const STRUCT_CENTER_Y = ((880 - 463) / 1024) * PLANE_H;
const BOW_X = PLANE_W * 0.39;
const STERN_X = -PLANE_W * 0.41;
const SPEED = 3.2; // cruising speed while entering / leaving
const SLOW_DIST = 9; // world units before the centre where it starts slowing
const HOLD_S = 12;
const FIRST_DELAY_S = 5;
const REST_MIN_S = 5; // pause between leaving and the next sailing: period ~ 50-60 s
const REST_MAX_S = 15;
const SALVO_S = 3.2; // while parked, a firework shell every this many seconds
const BODY_GAIN = 1.6; // > 1 so the lamps bloom

const QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const GLOW_FRAGMENT = /* glsl */ `
  uniform float uTime; uniform float uOpacity; varying vec2 vUv;
  void main() {
    vec2 d = (vUv - 0.5) * vec2(1.9, 2.3);
    float r2 = dot(d, d);
    float shimmer = 0.90 + 0.06 * sin(uTime * 3.1) + 0.04 * sin(uTime * 7.3);
    float g = exp(-r2 * 2.8) * (1.0 - smoothstep(0.55, 1.0, length(d)));
    vec3 col = mix(vec3(1.0, 0.52, 0.16), vec3(1.0, 0.78, 0.35), exp(-r2 * 6.0));
    gl_FragColor = vec4(col * g * shimmer * uOpacity * 0.42, 1.0);
  }
`;

const BOW_WAKE_FRAGMENT = /* glsl */ `
  uniform float uTime; uniform float uOpacity; varying vec2 vUv;
  void main() {
    vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
    float arm = abs(p.x) - p.y * 0.65;
    float ridges = 0.5 + 0.5 * sin(p.y * 32.0 - uTime * 5.0);
    float vee = exp(-arm * arm * 160.0) * ridges;
    float inner = exp(-p.x * p.x * 10.0) * (0.5 + 0.5 * sin(p.y * 44.0 - uTime * 6.5)) * 0.35;
    float fade = (1.0 - smoothstep(0.15, 1.0, p.y)) * smoothstep(0.0, 0.07, p.y);
    gl_FragColor = vec4(vec3(0.65, 0.76, 0.94) * (vee + inner) * fade * uOpacity * 0.85, 1.0);
  }
`;

const FOAM_FRAGMENT = /* glsl */ `
  uniform float uTime; uniform float uOpacity; varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  void main() {
    vec2 p = vUv;
    float spread = mix(0.08, 0.34, p.y);
    float core = exp(-pow((p.x - 0.5) / spread, 2.0));
    float churn = noise(vec2(p.x * 10.0, p.y * 16.0 + uTime * 4.5));
    float streaks = 0.5 + 0.5 * sin(p.y * 40.0 + uTime * 7.5);
    float fade = smoothstep(0.0, 0.08, p.y) * (1.0 - smoothstep(0.25, 1.0, p.y));
    gl_FragColor = vec4(vec3(0.75, 0.85, 0.98) * core * (0.45 + 0.55 * churn) * (0.65 + 0.35 * streaks) * fade * uOpacity * 0.8, 1.0);
  }
`;

function additive(fragmentShader: string) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    vertexShader: QUAD_VERTEX,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** A flat water-lying quad that stretches behind a +X-moving boat (uv.y = 0 at the boat, 1 at the far end). */
function wakeGeo(w: number, len: number, widen: number) {
  const g = new THREE.PlaneGeometry(w, len);
  g.translate(0, len / 2, 0);
  g.rotateX(-Math.PI / 2);
  g.scale(widen, 1, 1);
  return g;
}

export function createFireBoat(scene: THREE.Scene, opts: { mobile: boolean; reducedMotion: boolean }) {
  const tex = new THREE.TextureLoader().load("/krathong/fire-boat.webp");
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const boatGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H);
  boatGeo.translate(0, WATERLINE_SHIFT, 0);
  const glowGeo = new THREE.PlaneGeometry(PLANE_W * 1.15, PLANE_H * 1.15);
  const bowGeo = wakeGeo(4.2, 7.2, 3);
  bowGeo.rotateY(Math.PI / 2);
  const foamGeo = wakeGeo(3.0, 6.2, 2.5);
  foamGeo.rotateY(Math.PI / 2);

  const bodyMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const glowMat = additive(GLOW_FRAGMENT);
  const bowMat = additive(BOW_WAKE_FRAGMENT);
  const foamMat = additive(FOAM_FRAGMENT);

  const group = new THREE.Group();
  group.rotation.order = "YXZ";
  const body = new THREE.Mesh(boatGeo, bodyMat);
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.set(0, STRUCT_CENTER_Y, -0.12);
  body.renderOrder = 2;
  glow.renderOrder = 1.9;
  group.add(glow, body);
  const bow = new THREE.Mesh(bowGeo, bowMat);
  const foam = new THREE.Mesh(foamGeo, foamMat);
  bow.renderOrder = foam.renderOrder = 1.8;
  group.visible = bow.visible = foam.visible = false;
  scene.add(group, bow, foam);

  // ---- embers: warm sparks drifting up off the lights ----
  const N = opts.mobile ? 70 : 140;
  const RATE = opts.mobile ? 22 : 45;
  const emPos = new Float32Array(N * 3);
  const emLife = new Float32Array(N);
  const emVel = new Float32Array(N * 3);
  const emAge = new Float32Array(N).fill(1e9);
  const emTtl = new Float32Array(N).fill(1);
  let emNext = 0;
  let emCarry = 0;
  const emGeo = new THREE.BufferGeometry();
  emGeo.setAttribute("position", new THREE.BufferAttribute(emPos, 3).setUsage(THREE.DynamicDrawUsage));
  emGeo.setAttribute("life", new THREE.BufferAttribute(emLife, 1).setUsage(THREE.DynamicDrawUsage));
  emGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  const emMat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 800 } },
    vertexShader: /* glsl */ `
      attribute float life; uniform float uScale; varying float vLife;
      void main() {
        vLife = life;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = life > 0.0 ? 0.31 * (0.5 + 0.5 * life) * uScale / -mv.z : 0.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLife;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = exp(-d * d * 3.5) * step(d, 1.0) * vLife;
        gl_FragColor = vec4(vec3(1.0, 0.62, 0.22) * a * 1.6, 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const embers = new THREE.Points(emGeo, emMat);
  embers.renderOrder = 2.1;
  embers.frustumCulled = false;
  scene.add(embers);

  // ---- sailing state ----
  type Phase = "rest" | "in" | "hold" | "out";
  let phase: Phase = "rest";
  let wait = FIRST_DELAY_S;
  let x = 0;
  let speed = 0;
  let holdT = 0;
  let outT = 0;
  let salvoT = 0;
  let last = -1;
  const normal = new THREE.Vector3();

  const halfW = (camera: THREE.PerspectiveCamera) => (camera.position.z - LANE_Z) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;

  /**
   * Per frame at wave time t. `on` = Khon Kaen is the chosen location; `salvo` asks for a firework shell while parked.
   */
  function update(t: number, camera: THREE.PerspectiveCamera, on: boolean, salvo: () => void) {
    const dt = last < 0 ? 0 : Math.min(t - last, 0.1);
    last = t;

    let visible = false;
    let fade = 1;
    const hw = halfW(camera);
    if (!on) {
      phase = "rest";
      wait = FIRST_DELAY_S;
    } else if (opts.reducedMotion) {
      phase = "hold"; // static parked boat, no embers
      x = 0;
      visible = true;
    } else {
      if (phase === "rest") {
        wait -= dt;
        if (wait <= 0) {
          phase = "in";
          x = -(hw + PLANE_W * 0.58);
          speed = SPEED;
        }
      }
      if (phase === "in") {
        speed = SPEED * THREE.MathUtils.clamp(-x / SLOW_DIST, 0.06, 1);
        x = Math.min(0, x + speed * dt);
        if (x >= -0.02) {
          x = 0;
          speed = 0;
          phase = "hold";
          holdT = 0;
          salvoT = 1.5;
        }
      } else if (phase === "hold") {
        holdT += dt;
        salvoT -= dt;
        if (salvoT <= 0) {
          salvo();
          salvoT = SALVO_S;
        }
        if (holdT >= HOLD_S) {
          phase = "out";
          outT = 0;
        }
      } else if (phase === "out") {
        outT += dt;
        speed = SPEED * Math.min(1, 0.06 + outT * 0.25);
        x += speed * dt;
        if (x > hw + PLANE_W * 0.58) {
          phase = "rest";
          wait = REST_MIN_S + Math.random() * (REST_MAX_S - REST_MIN_S);
        }
      }
      visible = phase !== "rest";
      fade = 1 - THREE.MathUtils.smoothstep(Math.abs(x), hw + PLANE_W * 0.12, hw + PLANE_W * 0.58);
    }

    group.visible = bow.visible = foam.visible = visible;
    if (visible) {
      const y = waveHeight(x, LANE_Z, t) - 0.03;
      group.position.set(x, y, LANE_Z);
      group.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - LANE_Z);
      waveNormal(x, LANE_Z, t, normal);
      group.rotation.x = THREE.MathUtils.clamp(normal.z * 0.25, -0.04, 0.04);
      group.rotation.z = THREE.MathUtils.clamp(-normal.x * 0.25, -0.04, 0.04);
      bodyMat.opacity = fade;
      const gain = BODY_GAIN * (1 + 0.08 * Math.sin(t * 3.1));
      bodyMat.color.setRGB(gain, gain, gain);
      glowMat.uniforms.uTime.value = t;
      glowMat.uniforms.uOpacity.value = fade;
      // wake and trail fade while the boat is parked
      const moving = opts.reducedMotion ? 0 : Math.min(1, speed / SPEED + 0.05);
      for (const [m, mesh, off] of [[bowMat, bow, BOW_X], [foamMat, foam, STERN_X]] as const) {
        m.uniforms.uTime.value = t;
        m.uniforms.uOpacity.value = fade * moving;
        mesh.position.set(x + off, y + 0.03, LANE_Z);
      }
    }

    // embers
    if (visible && !opts.reducedMotion) {
      emCarry += RATE * dt * fade;
      while (emCarry >= 1) {
        emCarry -= 1;
        const i = emNext;
        emNext = (emNext + 1) % N;
        emPos[i * 3] = x + (Math.random() - 0.5) * PLANE_W * 0.8;
        emPos[i * 3 + 1] = group.position.y + STRUCT_CENTER_Y + (Math.random() - 0.3) * STRUCT_CENTER_Y;
        emPos[i * 3 + 2] = LANE_Z + 0.1;
        emVel[i * 3] = (Math.random() - 0.5) * 0.4 + speed * 0.6;
        emVel[i * 3 + 1] = 0.5 + Math.random() * 0.9;
        emAge[i] = 0;
        emTtl[i] = 1.6 + Math.random() * 1.6;
      }
    }
    for (let i = 0; i < N; i++) {
      if (emAge[i] > emTtl[i]) {
        emLife[i] = 0;
        continue;
      }
      emAge[i] += dt;
      emPos[i * 3] += (emVel[i * 3] + Math.sin(emAge[i] * 3 + i) * 0.25) * dt;
      emPos[i * 3 + 1] += emVel[i * 3 + 1] * dt;
      emLife[i] = Math.max(0, 1 - emAge[i] / emTtl[i]);
    }
    emGeo.attributes.position.needsUpdate = true;
    emGeo.attributes.life.needsUpdate = true;
  }

  return {
    update,
    /** On resize: ember size follows the camera fov and the drawing-buffer height. */
    setPointScale(uScale: number) {
      emMat.uniforms.uScale.value = uScale;
    },
    dispose() {
      scene.remove(group, bow, foam, embers);
      for (const g of [boatGeo, glowGeo, bowGeo, foamGeo, emGeo]) g.dispose();
      for (const m of [bodyMat, glowMat, bowMat, foamMat, emMat]) m.dispose();
      tex.dispose();
    },
  };
}
