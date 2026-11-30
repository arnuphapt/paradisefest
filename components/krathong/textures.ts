// Procedural PBR textures (albedo, roughness, Sobel normal maps) and material buckets
// shared by the krathong builder. Keeps GPU uploads small and draw calls minimal.
import * as THREE from "three";

export type Bucket = "leaf" | "petal" | "bread" | "coconut" | "metal" | "ice" | "glow" | "aura";

export const LEAF_U0 = 0.02;
export const LEAF_U1 = 0.72;
export const DISC_U0 = 0.76;
export const DISC_U1 = 0.98;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash2(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Tileable 2D value noise in [0, 1]. */
function tileNoise(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, freq, seed);
  const b = hash2(ix + 1, iy, freq, seed);
  const c = hash2(ix, iy + 1, freq, seed);
  const d = hash2(ix + 1, iy + 1, freq, seed);
  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
}

/** Seamless multi-octave FBM in [0, 1]. */
function tileFbm(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let i = 0; i < octaves; i++) {
    sum += tileNoise(u, v, freq, seed + i * 19) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return [c, c.getContext("2d")!];
}

function toTexture(canvas: HTMLCanvasElement, isColor: boolean, repeat = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Converts a greyscale height canvas into a tangent-space normal CanvasTexture via wrap-around Sobel.
 * Returns a CanvasTexture (flipY = true) so normals align with CanvasTexture albedo & roughness maps.
 */
function heightToNormalCanvas(heightCanvas: HTMLCanvasElement, strength: number, repeat = true): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext("2d")!;
  const src = srcCtx.getImageData(0, 0, w, h).data;
  const [outCanvas, outCtx] = makeCanvas(w);
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);
      // Canvas Y points down while UV V points up, so negate dY for OpenGL tangent-space +Y
      let nx = -dX * strength;
      let ny = dY * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return toTexture(outCanvas, false, repeat);
}

/** 1. Banana leaf atlas (512x512): u in [LEAF_U0, LEAF_U1] folded leaf; [DISC_U0, DISC_U1] top disc. */
function buildLeafTextures() {
  const S = 512;
  const leafW = S * LEAF_U1 + 8;
  const mid = S * ((LEAF_U0 + LEAF_U1) * 0.5);
  const discX = S * DISC_U0 - 4;
  const discW = S * (DISC_U1 - DISC_U0) + 8;

  const [colCv, colG] = makeCanvas(S);
  const [rghCv, rghG] = makeCanvas(S);
  const [hgtCv, hgtG] = makeCanvas(S);

  colG.fillStyle = "#fcfef8";
  colG.fillRect(0, 0, S, S);
  rghG.fillStyle = "rgb(72,72,72)";
  rghG.fillRect(0, 0, S, S);
  hgtG.fillStyle = "rgb(128,128,128)";
  hgtG.fillRect(0, 0, S, S);

  // Diagonal parallel banana-leaf veins radiating from midrib (spaced wider + softer to avoid moire)
  const rand = rng(17);
  for (let y = -60; y < S + 60; y += 22 + rand() * 5) {
    const drawVein = (ctx: CanvasRenderingContext2D, halo: string, core: string, wHalo: number, wCore: number) => {
      ctx.beginPath();
      ctx.moveTo(mid, y);
      ctx.lineTo(0, y - 64);
      ctx.moveTo(mid, y);
      ctx.lineTo(leafW, y - 64);
      ctx.strokeStyle = halo;
      ctx.lineWidth = wHalo;
      ctx.stroke();
      ctx.strokeStyle = core;
      ctx.lineWidth = wCore;
      ctx.stroke();
    };
    drawVein(colG, "rgba(180,215,120,0.12)", "rgba(45,88,18,0.10)", 9, 2);
    drawVein(rghG, "rgba(105,105,105,0.22)", "rgba(116,116,116,0.38)", 8, 2);
    drawVein(hgtG, "rgba(155,155,155,0.32)", "rgba(178,178,178,0.45)", 8, 2.2);
  }

  // Waxy organic mottling
  for (let i = 0; i < 420; i++) {
    const x = rand() * leafW;
    const y = rand() * S;
    const r = 1.5 + rand() * 3.5;
    const bright = rand() > 0.5;
    colG.fillStyle = bright ? "rgba(246,255,220,0.08)" : "rgba(38,76,18,0.06)";
    colG.beginPath();
    colG.arc(x, y, r, 0, Math.PI * 2);
    colG.fill();

    const rv = Math.round(58 + rand() * 34);
    rghG.fillStyle = `rgba(${rv},${rv},${rv},0.25)`;
    rghG.beginPath();
    rghG.arc(x, y, r, 0, Math.PI * 2);
    rghG.fill();
  }

  // Central midrib
  const midGrad = colG.createLinearGradient(mid - 7, 0, mid + 7, 0);
  midGrad.addColorStop(0, "rgba(240,250,210,0)");
  midGrad.addColorStop(0.5, "rgba(242,252,216,0.36)");
  midGrad.addColorStop(1, "rgba(240,250,210,0)");
  colG.fillStyle = midGrad;
  colG.fillRect(mid - 7, 0, 14, S);

  hgtG.fillStyle = "rgba(220,220,220,0.75)";
  hgtG.fillRect(mid - 3, 0, 6, S);
  rghG.fillStyle = "rgb(104,104,104)";
  rghG.fillRect(mid - 3, 0, 6, S);

  // Flat top disc region: smooth satin finish with flat height map (no dot bumps)
  colG.fillStyle = "#fafdf4";
  colG.fillRect(discX, 0, discW, S);
  rghG.fillStyle = "rgb(108,108,108)";
  rghG.fillRect(discX, 0, discW, S);
  hgtG.fillStyle = "rgb(128,128,128)";
  hgtG.fillRect(discX, 0, discW, S);
  for (let i = 0; i < 90; i++) {
    const x = discX + rand() * discW;
    const y = rand() * S;
    const r = 2 + rand() * 3.5;
    colG.fillStyle = rand() > 0.5 ? "rgba(240,250,215,0.04)" : "rgba(50,90,22,0.03)";
    colG.beginPath();
    colG.arc(x, y, r, 0, Math.PI * 2);
    colG.fill();
  }

  return {
    map: toTexture(colCv, true, false),
    rough: toTexture(rghCv, false, false),
    normal: heightToNormalCanvas(hgtCv, 1.5, false),
  };
}

/** 2. Petal / wax micro-detail (256x256 seamless): lengthwise velvet striations. */
function buildPetalTextures() {
  const S = 256;
  const [rghCv, rghG] = makeCanvas(S);
  const [hgtCv, hgtG] = makeCanvas(S);
  const rghImg = rghG.createImageData(S, S);
  const hgtImg = hgtG.createImageData(S, S);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const striation = tileFbm(u * 2.5, v * 0.4, 8, 3, 29);
      const grain = tileNoise(u, v, 24, 53);
      const h = Math.round((striation * 0.72 + grain * 0.28) * 255);
      const r = Math.round((0.56 + (1 - striation) * 0.14 + grain * 0.04) * 255);
      const idx = (y * S + x) * 4;
      hgtImg.data[idx] = hgtImg.data[idx + 1] = hgtImg.data[idx + 2] = h;
      hgtImg.data[idx + 3] = 255;
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = r;
      rghImg.data[idx + 3] = 255;
    }
  }
  rghG.putImageData(rghImg, 0, 0);
  hgtG.putImageData(hgtImg, 0, 0);

  return {
    rough: toTexture(rghCv, false, true),
    normal: heightToNormalCanvas(hgtCv, 0.9, true),
  };
}

/** 3. Baked bread crust (512x512 seamless): oven blisters, soft crumb pores, gentle flour dusting. */
function buildBreadTextures() {
  const S = 512;
  const [colCv, colG] = makeCanvas(S);
  const [rghCv, rghG] = makeCanvas(S);
  const [hgtCv, hgtG] = makeCanvas(S);
  const colImg = colG.createImageData(S, S);
  const rghImg = rghG.createImageData(S, S);
  const hgtImg = hgtG.createImageData(S, S);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const macro = tileFbm(u, v, 6, 4, 71);
      const pores = tileNoise(u, v, 28, 101);
      const fine = tileNoise(u, v, 56, 137);
      const blister = Math.max(0, macro - 0.62) * 1.6;
      const pit = pores < 0.24 ? (0.24 - pores) * 2.1 : 0;

      const hVal = Math.max(0, Math.min(1, 0.52 + (macro - 0.5) * 0.45 + fine * 0.14 - pit * 0.45));
      const rVal = Math.max(0.54, Math.min(0.88, 0.66 + pit * 0.45 - blister * 0.18 + (fine - 0.5) * 0.08));

      // Subtle warm modulation around white so vertex colors control the golden-crust gradient
      const shade = 0.87 + macro * 0.15 - pit * 0.14;
      const idx = (y * S + x) * 4;
      colImg.data[idx] = Math.min(255, Math.round(shade * 255));
      colImg.data[idx + 1] = Math.min(255, Math.round(shade * 0.98 * 255));
      colImg.data[idx + 2] = Math.min(255, Math.round(shade * 0.94 * 255));
      colImg.data[idx + 3] = 255;

      const rByte = Math.round(rVal * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rByte;
      rghImg.data[idx + 3] = 255;

      const hByte = Math.round(hVal * 255);
      hgtImg.data[idx] = hgtImg.data[idx + 1] = hgtImg.data[idx + 2] = hByte;
      hgtImg.data[idx + 3] = 255;
    }
  }
  colG.putImageData(colImg, 0, 0);
  rghG.putImageData(rghImg, 0, 0);
  hgtG.putImageData(hgtImg, 0, 0);

  return {
    map: toTexture(colCv, true, true),
    rough: toTexture(rghCv, false, true),
    normal: heightToNormalCanvas(hgtCv, 3.0, true),
  };
}

/** 4. Coconut shell (512x512 seamless): longitudinal woody fibres, dark streaks, natural pores. */
function buildCoconutTextures() {
  const S = 512;
  const [colCv, colG] = makeCanvas(S);
  const [rghCv, rghG] = makeCanvas(S);
  const [hgtCv, hgtG] = makeCanvas(S);
  const colImg = colG.createImageData(S, S);
  const rghImg = rghG.createImageData(S, S);
  const hgtImg = hgtG.createImageData(S, S);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const warp = tileFbm(u, v, 5, 3, 211) * 0.08;
      const fibre = tileFbm(u + warp, v * 0.25, 16, 4, 241);
      const streak = tileNoise(u + warp * 0.5, v * 0.25, 32, 277);
      const pore = tileNoise(u, v, 36, 307);

      const ridge = fibre * 0.65 + streak * 0.35;
      const pit = pore < 0.16 ? (0.16 - pore) * 2.2 : 0;
      const hVal = Math.max(0, Math.min(1, ridge * 0.88 - pit * 0.55 + 0.08));
      const rVal = Math.max(0.52, Math.min(0.92, 0.62 + (1 - ridge) * 0.22 + pit * 0.25));
      const shade = Math.max(0.68, Math.min(1.0, 0.78 + ridge * 0.24 - pit * 0.2));

      const idx = (y * S + x) * 4;
      colImg.data[idx] = Math.round(shade * 255);
      colImg.data[idx + 1] = Math.round(shade * 0.96 * 255);
      colImg.data[idx + 2] = Math.round(shade * 0.91 * 255);
      colImg.data[idx + 3] = 255;

      const rByte = Math.round(rVal * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rByte;
      rghImg.data[idx + 3] = 255;

      const hByte = Math.round(hVal * 255);
      hgtImg.data[idx] = hgtImg.data[idx + 1] = hgtImg.data[idx + 2] = hByte;
      hgtImg.data[idx + 3] = 255;
    }
  }
  colG.putImageData(colImg, 0, 0);
  rghG.putImageData(rghImg, 0, 0);
  hgtG.putImageData(hgtImg, 0, 0);

  return {
    map: toTexture(colCv, true, true),
    rough: toTexture(rghCv, false, true),
    normal: heightToNormalCanvas(hgtCv, 4.2, true),
  };
}

/** 5. Crystal ice (512x512 seamless): glossy wet facets, frost veins, subtle melt ripples. */
function buildIceTextures() {
  const S = 512;
  const [rghCv, rghG] = makeCanvas(S);
  const [hgtCv, hgtG] = makeCanvas(S);
  const rghImg = rghG.createImageData(S, S);
  const hgtImg = hgtG.createImageData(S, S);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const facet = tileFbm(u, v, 6, 3, 401);
      const fracture = Math.abs(tileNoise(u, v, 12, 433) - 0.5) * 2;
      const crack = fracture < 0.08 ? 1 - fracture / 0.08 : 0;
      const frost = Math.max(0, tileFbm(u, v, 10, 3, 467) - 0.58) * 1.4;

      const hVal = Math.max(0, Math.min(1, 0.5 + (facet - 0.5) * 0.55 - crack * 0.35));
      const rVal = Math.max(0.06, Math.min(0.38, 0.08 + frost * 0.22 + crack * 0.16));

      const idx = (y * S + x) * 4;
      const rByte = Math.round(rVal * 255);
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rByte;
      rghImg.data[idx + 3] = 255;

      const hByte = Math.round(hVal * 255);
      hgtImg.data[idx] = hgtImg.data[idx + 1] = hgtImg.data[idx + 2] = hByte;
      hgtImg.data[idx + 3] = 255;
    }
  }
  rghG.putImageData(rghImg, 0, 0);
  hgtG.putImageData(hgtImg, 0, 0);

  return {
    rough: toTexture(rghCv, false, true),
    normal: heightToNormalCanvas(hgtCv, 2.4, true),
  };
}

const DIFFUSE_LINE = "reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );";

function makeWrappedDiffuse(wrap: number, trans: number) {
  return `{
    float krNL = dot( geometryNormal, directLight.direction );
    vec3 krIrr = ( saturate( ( krNL + ${wrap.toFixed(2)} ) / ${(1 + wrap).toFixed(2)} ) + ${trans.toFixed(2)} * saturate( - krNL ) ) * directLight.color;
    reflectedLight.directDiffuse += krIrr * diffuseBRDF * ( 1.0 - F );
  }`;
}

/**
 * The procedural canvases cost ~0.8 s of CPU, so build them once per page and hand every kit
 * (editor, river, reveal) its own Texture clones of the same canvases. Clones share the image, so
 * a kit disposing its clones never touches the cache.
 */
function cached<T extends Record<string, THREE.Texture>>(build: () => T): () => T {
  let made: T | null = null;
  return () => {
    made ??= build();
    return Object.fromEntries(Object.entries(made).map(([k, t]) => [k, t.clone()])) as T;
  };
}
const leafTextures = cached(buildLeafTextures);
const petalTextures = cached(buildPetalTextures);
const breadTextures = cached(buildBreadTextures);
const coconutTextures = cached(buildCoconutTextures);
const iceTextures = cached(buildIceTextures);

export function createMaterials(opts?: { river?: boolean }) {
  const leafTex = leafTextures();
  const petalTex = petalTextures();
  const breadTex = breadTextures();
  const coconutTex = coconutTextures();
  const iceTex = iceTextures();

  const leafMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: leafTex.map,
    roughnessMap: leafTex.rough,
    roughness: 1,
    normalMap: leafTex.normal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    metalness: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    sheen: 0.3,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0x2e5e18),
    side: THREE.DoubleSide,
  });
  const leafWrap = makeWrappedDiffuse(0.35, 0.24);
  leafMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_physical_pars_fragment>",
      THREE.ShaderChunk.lights_physical_pars_fragment.replace(DIFFUSE_LINE, leafWrap)
    );
  };
  leafMat.customProgramCacheKey = () => "krathong-leaf-wrap";

  const petalMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughnessMap: petalTex.rough,
    roughness: 1,
    normalMap: petalTex.normal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    metalness: 0,
    sheen: 0.85,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(0xfff0e6),
    side: THREE.DoubleSide,
  });
  const petalWrap = makeWrappedDiffuse(0.32, 0.18);
  petalMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_physical_pars_fragment>",
      THREE.ShaderChunk.lights_physical_pars_fragment.replace(DIFFUSE_LINE, petalWrap)
    );
  };
  petalMat.customProgramCacheKey = () => "krathong-petal-wrap";

  const breadMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    map: breadTex.map,
    roughnessMap: breadTex.rough,
    roughness: 1,
    normalMap: breadTex.normal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    metalness: 0,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xffe4b8),
    side: THREE.FrontSide,
  });

  const coconutMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: coconutTex.map,
    roughnessMap: coconutTex.rough,
    roughness: 1,
    normalMap: coconutTex.normal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.28,
    metalness: 0.85,
    side: THREE.DoubleSide,
  });

  const iceMat = opts?.river
    ? new THREE.MeshPhysicalMaterial({
        color: 0xc8eeff,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        roughness: 1,
        roughnessMap: iceTex.rough,
        normalMap: iceTex.normal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        metalness: 0.05,
        ior: 1.31,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        sheen: 0.85,
        sheenRoughness: 0.3,
        sheenColor: new THREE.Color(0xbceeff),
        emissive: new THREE.Color(0x1b5276),
        emissiveIntensity: 0.45,
        depthWrite: true,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xe6f8ff,
        vertexColors: true,
        roughness: 1,
        roughnessMap: iceTex.rough,
        normalMap: iceTex.normal,
        normalScale: new THREE.Vector2(0.42, 0.42),
        metalness: 0,
        transmission: 0.78,
        ior: 1.31,
        thickness: 0.9,
        attenuationColor: new THREE.Color(0x6ecff6),
        attenuationDistance: 1.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        sheen: 0.55,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color(0xd8f4ff),
        envMapIntensity: 1.45,
      });

  const glowMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    toneMapped: false,
  });

  const auraMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });

  const byBucket: Record<Bucket, THREE.Material> = {
    leaf: leafMat,
    petal: petalMat,
    bread: breadMat,
    coconut: coconutMat,
    metal: metalMat,
    ice: iceMat,
    glow: glowMat,
    aura: auraMat,
  };

  const textures = [
    leafTex.map,
    leafTex.rough,
    leafTex.normal,
    petalTex.rough,
    petalTex.normal,
    breadTex.map,
    breadTex.rough,
    breadTex.normal,
    coconutTex.map,
    coconutTex.rough,
    coconutTex.normal,
    iceTex.rough,
    iceTex.normal,
  ];

  return {
    byBucket,
    glowMat,
    auraMat,
    dispose() {
      for (const m of Object.values(byBucket)) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
