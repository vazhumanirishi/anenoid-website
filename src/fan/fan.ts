/**
 * AirBlades HaloWing 1200 — the 3D fan for the product site.
 *
 * Geometry is ported from the app's fan3d.html (r128): the CAD blade (107 sections x 96
 * points, sliced from the blade STL) and lathe profiles, re-proportioned to the catalogue
 * figures (110 mm canopies, 300 x 19 mm rod, 414 mm ceiling to lowest point, 1200 mm sweep).
 * The blade file `blade.bin` holds only the vertex positions (Int16, 0.05 mm steps); the
 * index buffer is a regular section grid plus two fans and is rebuilt here exactly.
 *
 * Units are millimetres, y is up, y = 0 is the ceiling.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { FanApi, FanOptions, FanState, FinishId } from './types';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const FOV = 30;
const PIVOT_Y = -232; // fan centre used for placement and rotation
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const damp = (dt: number, rate: number) => 1 - Math.exp(-dt * rate);

/* ------------------------------------------------------------------ finishes */

interface Look {
  c: number; // base colour (sRGB hex)
  r: number; // roughness
  m: number; // metalness
  cc: number; // clearcoat
  ccr: number; // clearcoat roughness
  wood: number; // 0..1 woodgrain map
  brush: number; // 0..1 brushed / grain micro-texture
  an: number; // anisotropy
  sp: number; // specular intensity (dielectrics)
}
const L = (c: number, r: number, m: number, o: Partial<Look> = {}): Look =>
  ({ c, r, m, cc: 0, ccr: 0.5, wood: 0, brush: 0, an: 0, sp: m > 0.5 ? 1 : 0.55, ...o });

const MATTE_BLACK = L(0x1c1c1e, 0.6, 0.1, { sp: 0.6 });
const CHAMPAGNE = L(0xcdb898, 0.28, 1, { brush: 0.3, an: 0.3 });

const FINISHES: Record<FinishId, { blade: Look; body: Look }> = {
  midnight: { blade: L(0x161618, 0.7, 0, { sp: 0.45 }), body: MATTE_BLACK },
  chalk: { blade: L(0xe6e2da, 0.78, 0, { sp: 0.45 }), body: L(0xe8e4dc, 0.6, 0, { sp: 0.6 }) },
  walnut: { blade: L(0x6b4529, 0.55, 0, { cc: 0.22, ccr: 0.4, wood: 1, sp: 0.45 }), body: MATTE_BLACK },
  espresso: { blade: L(0x3b2619, 0.5, 0, { cc: 0.3, ccr: 0.4, sp: 0.5 }), body: L(0xb8935c, 0.27, 1, { brush: 1, an: 0.7 }) },
  olive: { blade: L(0x3d4531, 0.78, 0, { sp: 0.45 }), body: L(0x7f6b4c, 0.46, 1, { brush: 0.7, an: 0.4 }) },
  champagne: { blade: L(0xcbb796, 0.34, 0.6, { cc: 0.35, ccr: 0.25, brush: 0.25, an: 0.25, sp: 0.8 }), body: CHAMPAGNE },
  graphite: { blade: L(0x6c6f75, 0.4, 0.5, { cc: 0.35, ccr: 0.25, brush: 0.9, an: 0.45, sp: 0.8 }), body: L(0x4b4e53, 0.3, 1, { brush: 0.7, an: 0.5 }) },
  ink: { blade: L(0x1d2940, 0.74, 0, { sp: 0.45 }), body: CHAMPAGNE },
};

/** A Look being animated: colour kept as a linear THREE.Color. */
class LiveLook {
  color = new THREE.Color();
  r = 0.5; m = 0; cc = 0; ccr = 0.5; wood = 0; brush = 0; an = 0; sp = 1;
  set(l: Look) {
    this.color.setHex(l.c);
    this.r = l.r; this.m = l.m; this.cc = l.cc; this.ccr = l.ccr;
    this.wood = l.wood; this.brush = l.brush; this.an = l.an; this.sp = l.sp;
    return this;
  }
  copy(o: LiveLook) {
    this.color.copy(o.color);
    this.r = o.r; this.m = o.m; this.cc = o.cc; this.ccr = o.ccr;
    this.wood = o.wood; this.brush = o.brush; this.an = o.an; this.sp = o.sp;
    return this;
  }
  lerp(a: LiveLook, b: LiveLook, k: number) {
    const f = (x: number, y: number) => x + (y - x) * k;
    this.color.lerpColors(a.color, b.color, k);
    this.r = f(a.r, b.r); this.m = f(a.m, b.m); this.cc = f(a.cc, b.cc); this.ccr = f(a.ccr, b.ccr);
    this.wood = f(a.wood, b.wood); this.brush = f(a.brush, b.brush); this.an = f(a.an, b.an); this.sp = f(a.sp, b.sp);
    return this;
  }
}

/* ------------------------------------------------------------------ textures */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 1D value noise over a periodic lattice. */
function noise1(n: number, seed: number) {
  const r = rng(seed), v = Array.from({ length: n }, r);
  return (x: number) => {
    const xf = ((x % n) + n) % n, i = Math.floor(xf), f = xf - i, t = f * f * (3 - 2 * f);
    return v[i] + (v[(i + 1) % n] - v[i]) * t;
  };
}

/** Walnut: grain runs along u (the blade length); v goes across the chord. */
function woodTexture(): THREE.CanvasTexture {
  const W = 1024, H = 512;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d')!, img = ctx.createImageData(W, H);
  const warpA = noise1(12, 3), warpB = noise1(40, 7), tone = noise1(10, 13), pores = noise1(256, 11), poreMod = noise1(32, 17);
  const light = [156, 110, 72], base = [112, 74, 47], dark = [58, 37, 23];
  const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // long, gently wandering growth rings (a few across the chord)
      const w = v * 7 + warpA(u * 2.5 + v * 1.5) * 2.2 + warpB(u * 9 + v * 4) * 0.35;
      const f = w - Math.floor(w);
      const late = sstep(0.55, 0.9, f) * (1 - sstep(0.93, 1, f));
      // open pores: fine dark lines along the grain
      const p = pores(v * 256 + warpA(u * 2.5) * 18 + warpB(u * 9) * 3);
      const pore = sstep(0.72, 0.92, p) * (0.6 + 0.4 * poreMod(u * 32 + v * 8));
      // broad figure: lighter and darker streaks along the blade
      const t = tone(u * 1.6 + v * 3);
      const i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        let col = base[c] + (light[c] - base[c]) * clamp(t * 1.3 - 0.25, 0, 1);
        col += (dark[c] - col) * (late * 0.48 + pore * 0.36);
        img.data[i + c] = col;
      }
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Brushed / fine-grain height + roughness texture: streaks run along u. */
function grainTexture(): THREE.CanvasTexture {
  const W = 512, H = 512;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d')!, img = ctx.createImageData(W, H);
  const r = rng(42);
  const rows = Array.from({ length: H }, () => r());
  const along = Array.from({ length: H }, (_, y) => noise1(16, 100 + y));
  for (let y = 0; y < H; y++) {
    const rv = rows[y] * 0.7 + rows[(y + 1) % H] * 0.15 + rows[(y + H - 1) % H] * 0.15;
    const a = along[y];
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const v = rv + (a(u * 16) - 0.5) * 0.25 + (r() - 0.5) * 0.06;
      const g = clamp(Math.round((0.5 + (v - 0.5) * 0.9) * 255), 0, 255);
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = g;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** 1 px wide vertical alpha ramp: fn(v) for v 0..1 (texture v). */
function alphaRamp(fn: (v: number) => number): THREE.CanvasTexture {
  const H = 128, cv = document.createElement('canvas'); cv.width = 2; cv.height = H;
  const ctx = cv.getContext('2d')!, img = ctx.createImageData(2, H);
  for (let row = 0; row < H; row++) {
    const a = Math.round(clamp(fn(1 - row / (H - 1)), 0, 1) * 255);
    for (let u = 0; u < 2; u++) { const i = (row * 2 + u) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = a; img.data[i + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(cv);
}

function dotTexture(): THREE.CanvasTexture {
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(cv);
}

/* ------------------------------------------------------------------ geometry */

/** LatheGeometry with v = arc length / 150 mm, so brushed streaks keep an even pitch. */
function lathe(pts: [number, number][], seg = 96) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const arc = [0];
  for (let j = 1; j < pts.length; j++) arc.push(arc[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i <= seg; i++) for (let j = 0; j < pts.length; j++) uv.setY(i * pts.length + j, arc[j] / 150);
  return g;
}

/** Surface-of-revolution strip from (r0,y0) to (r1,y1); u around, v across. */
function strip(segs: number, r0: number, y0: number, r1: number, y1: number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let k = 0; k <= segs; k++) {
    const u = k / segs, t = u * TAU, c = Math.cos(t), s = Math.sin(t);
    pos.push(r0 * c, y0, r0 * s, r1 * c, y1, r1 * s);
    uv.push(u, 0, u, 1);
  }
  for (let k = 0; k < segs; k++) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

const BLADE_S = 107, BLADE_N = 96, BLADE_R0 = 57, BLADE_R1 = 600;

function bladeGeometry(buf: ArrayBuffer): THREE.BufferGeometry {
  const q = new Int16Array(buf), n = q.length / 3;
  if (n !== BLADE_S * BLADE_N + 2) throw new Error('blade.bin: unexpected size');
  const pos = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) pos[i] = q[i] * 0.05;
  // uv: u along the blade (root 0 -> tip 1), v around the section, mirrored top/bottom so it has no seam
  const uv = new Float32Array(n * 2);
  for (let s = 0; s < BLADE_S; s++) for (let k = 0; k < BLADE_N; k++) {
    const i = s * BLADE_N + k;
    uv[i * 2] = (-pos[i * 3 + 2] - BLADE_R0) / (BLADE_R1 - BLADE_R0);
    uv[i * 2 + 1] = 1 - Math.abs((2 * k) / BLADE_N - 1);
  }
  uv[(n - 2) * 2] = 0; uv[(n - 2) * 2 + 1] = 0.5;
  uv[(n - 1) * 2] = 1; uv[(n - 1) * 2 + 1] = 0.5;
  // index: the exact triangulation of the app's blade (section grid + root and tip fans)
  const idx = new Uint16Array((BLADE_S - 1) * BLADE_N * 6 + BLADE_N * 6);
  let o = 0;
  for (let s = 0; s < BLADE_S - 1; s++) for (let k = 0; k < BLADE_N; k++) {
    const a = s * BLADE_N + k, b = s * BLADE_N + ((k + 1) % BLADE_N), c = a + BLADE_N, d = b + BLADE_N;
    idx[o++] = a; idx[o++] = c; idx[o++] = b; idx[o++] = b; idx[o++] = c; idx[o++] = d;
  }
  const root = BLADE_S * BLADE_N, tip = root + 1, last = (BLADE_S - 1) * BLADE_N;
  for (let k = 0; k < BLADE_N; k++) { idx[o++] = k; idx[o++] = (k + 1) % BLADE_N; idx[o++] = root; }
  for (let k = 0; k < BLADE_N; k++) { idx[o++] = last + ((k + 1) % BLADE_N); idx[o++] = last + k; idx[o++] = tip; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  // smooth across the faces, crisp along the thin trailing edge and the tip
  const creased = toCreasedNormals(g, 55 * DEG);
  g.dispose();
  creased.computeBoundingSphere();
  return creased;
}

/* ------------------------------------------------------------------ materials */

interface Shared { uWood: { value: number }; uBrush: { value: number } }

function finishMaterial(kind: 'blade' | 'body', maps: { wood: THREE.Texture; grain: THREE.Texture }, u: Shared,
  transparent = false): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0x222222, roughness: 0.5, metalness: 0,
    roughnessMap: maps.grain, bumpMap: maps.grain, bumpScale: 0,
    map: kind === 'blade' ? maps.wood : null,
    side: kind === 'body' ? THREE.DoubleSide : THREE.FrontSide,
    transparent, depthWrite: !transparent,
  });
  // keep the optional lobes compiled so crossfades never recompile
  m.clearcoat = 1e-4; m.anisotropy = 1e-4;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWood = u.uWood;
    sh.uniforms.uBrush = u.uBrush;
    sh.fragmentShader = 'uniform float uWood;\nuniform float uBrush;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  diffuseColor.rgb = mix( diffuseColor.rgb, sampledDiffuseColor.rgb, uWood );
#endif`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
  vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
  roughnessFactor = clamp( roughness + ( texelRoughness.g - 0.5 ) * uBrush * 0.045, 0.04, 1.0 );
#endif`);
  };
  m.customProgramCacheKey = () => 'abfan-' + kind;
  return m;
}

function applyLook(m: THREE.MeshPhysicalMaterial, l: LiveLook, u: Shared, bump: number) {
  m.color.copy(l.color);
  m.roughness = l.r;
  m.metalness = l.m;
  m.clearcoat = Math.max(1e-4, l.cc);
  m.clearcoatRoughness = l.ccr;
  m.anisotropy = Math.max(1e-4, l.an);
  m.bumpScale = l.brush * bump;
  m.specularIntensity = l.sp;
  u.uWood.value = l.wood;
  u.uBrush.value = l.brush;
}

/* ------------------------------------------------------------------ the CAD model (Muons Lab web export) */

/**
 * The HaloWing 1200 as modelled from the CAD (glTF 2.0, meshopt): Ceiling_cup, Downrod, Canopy_body, Uplight_lens,
 * Hub, Blade_1..3, Light_kit_frame, Downlight_diffuser, Down_plate, Sensor_window. Built in millimetres with the
 * origin at the hub and z up; here every part is baked into this file's frame: millimetres, y up, y = 0 the ceiling.
 * The export carries no texture coordinates, so they are made here: around the shaft for the round parts, and
 * along each blade (root to tip) so the walnut grain runs the length of the blade.
 */
type ModelParts = Record<string, THREE.BufferGeometry>;

function floatAttr(a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
  const out = new Float32Array(a.count * 3);
  for (let i = 0; i < a.count; i++) { out[i * 3] = a.getX(i); out[i * 3 + 1] = a.getY(i); out[i * 3 + 2] = a.getZ(i); }
  return new THREE.BufferAttribute(out, 3);
}

async function loadModel(url: string): Promise<ModelParts> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  const top = gltf.scene;
  top.scale.set(1, 1, 1); // the export scales millimetres to metres at its root; this scene works in millimetres
  const fan = top.getObjectByName('Fan_MuonsLab');
  if (fan) fan.scale.set(1, 1, 1);
  top.updateMatrixWorld(true);
  const parts: ModelParts = {};
  top.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', floatAttr(m.geometry.attributes.position));
    if (m.geometry.attributes.normal) g.setAttribute('normal', floatAttr(m.geometry.attributes.normal));
    if (m.geometry.index) g.setIndex(m.geometry.index.clone());
    g.applyMatrix4(m.matrixWorld);
    parts[m.name] = g;
  });
  for (const k of ['Ceiling_cup', 'Downrod', 'Hub', 'Blade_1', 'Blade_2', 'Blade_3']) if (!parts[k]) throw new Error('model: missing ' + k);
  // v5 (Muons Lab, smooth CAD normals): the two RGB rings carry new names; one name each from here on
  if (!parts.Uplight_lens && parts.Uplight_ring) parts.Uplight_lens = parts.Uplight_ring;
  if (!parts.Downlight_diffuser && parts.Ring_light) parts.Downlight_diffuser = parts.Ring_light;
  delete parts.Uplight_ring; delete parts.Ring_light;
  // the ceiling cup's top face is the ceiling
  parts.Ceiling_cup.computeBoundingBox();
  const ceil = parts.Ceiling_cup.boundingBox!.max.y;
  for (const [name, g] of Object.entries(parts)) {
    g.translate(0, -ceil, 0);
    const pos = g.attributes.position, n = pos.count, uv = new Float32Array(n * 2);
    if (/^Blade_\d$/.test(name)) {
      // u from root (57 mm) to tip (600 mm); v across the blade, about its own centre line
      g.computeBoundingBox();
      const c = g.boundingBox!.getCenter(new THREE.Vector3());
      const d = new THREE.Vector2(c.x, c.z).normalize(), pp = new THREE.Vector2(-d.y, d.x);
      for (let i = 0; i < n; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        uv[i * 2] = (Math.hypot(x, z) - BLADE_R0) / (BLADE_R1 - BLADE_R0);
        uv[i * 2 + 1] = 0.5 + (x * pp.x + z * pp.y) / 180;
      }
      g.userData.dir = d;
    } else {
      for (let i = 0; i < n; i++) {
        uv[i * 2] = Math.atan2(pos.getZ(i), pos.getX(i)) / TAU + 0.5;
        uv[i * 2 + 1] = -pos.getY(i) / 150;
      }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.computeBoundingBox(); g.computeBoundingSphere();
  }
  return parts;
}

/* ------------------------------------------------------------------ createFan */

export function createFan(opts: FanOptions): FanApi {
  const { canvas } = opts;
  const state: FanState = {
    x: 0, y: 0, scale: 1, pitch: 10, yaw: 0, roll: 0, spin: 0, explode: 0,
    light: 0, r: 1, g: 0.78, b: 0.52, upper: 0, day: 1, opacity: 1,
  };

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  // darker walls and props: the area lights stand out, so metals get crisp, contrasty reflections
  room.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m && m.isMeshStandardMaterial) m.color.setScalar(m.side === THREE.BackSide ? 0.32 : 0.22);
  });
  const envRT = pmrem.fromScene(room, 0.04);
  scene.environment = envRT.texture;
  scene.environmentRotation.set(0, 0.6, 0);
  room.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 40, 30000);

  // lights (intensities scaled by state.day each frame)
  const hemi = new THREE.HemisphereLight(0xfffaf2, 0x8a8278, 1);
  const key = new THREE.DirectionalLight(0xfff4e6, 1); key.position.set(-900, -350, 1100);
  const rim = new THREE.DirectionalLight(0xf2f5ff, 1); rim.position.set(900, 500, -700);
  const lowLight = new THREE.PointLight(0xffffff, 0, 0, 2); lowLight.position.set(0, -470, 0);
  const upLight = new THREE.PointLight(0xffffff, 0, 0, 2); upLight.position.set(0, -345, 0);
  const topLight = new THREE.DirectionalLight(0xfff1dc, 0); topLight.position.set(-200, 2000, 300);
  scene.add(hemi, key, rim, topLight);
  let fixedDt: number | null = null;
  let studioDeg = 0;

  // textures
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const wood = woodTexture(); wood.anisotropy = maxAniso;
  const grainBody = grainTexture(); grainBody.anisotropy = maxAniso; grainBody.repeat.set(1, 1);
  const grainBlade = grainBody.clone(); grainBlade.repeat.set(1.5, 1.5); grainBlade.needsUpdate = true;
  const dot = dotTexture();

  const uBlade: Shared = { uWood: { value: 0 }, uBrush: { value: 0 } };
  const uBody: Shared = { uWood: { value: 0 }, uBrush: { value: 0 } };
  const matBlade = finishMaterial('blade', { wood, grain: grainBlade }, uBlade);
  const matBody = finishMaterial('body', { wood, grain: grainBody }, uBody);
  const ghostMats = [0.3, 0.13].map((op) => {
    const m = finishMaterial('blade', { wood, grain: grainBlade }, uBlade, true);
    m.opacity = op;
    return m;
  });
  const matCover = new THREE.MeshPhysicalMaterial({
    color: 0xc2c8d0, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.3,
    depthWrite: false, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.05,
  });
  const matPcb = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide });
  const matSensor = new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 });
  // the gold honeycomb on each blade root (Rev K), and the black interior seen through the running gap
  const matGold = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.28, clearcoat: 0.3, clearcoatRoughness: 0.2 });
  matGold.color.setRGB(0.578, 0.371, 0.102); // linear, as the CAD file gives it
  const matInterior = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.9, metalness: 0 });

  /* ---------------- parts (each group moves on its own in the exploded view) */
  const root = new THREE.Group(); // placement: yaw / roll / lean
  root.rotation.order = 'XZY';
  const asm = new THREE.Group(); // fan centre at the origin
  asm.position.y = -PIVOT_Y;
  root.add(asm);
  scene.add(root);
  asm.add(lowLight, upLight);

  const gCanopy = new THREE.Group(), gRod = new THREE.Group(), gMotor = new THREE.Group();
  const gUpper = new THREE.Group(), gLower = new THREE.Group(), gBlades = new THREE.Group();
  asm.add(gCanopy, gRod, gMotor, gUpper, gLower, gBlades);

  // ceiling canopy: 110 mm, ~50 mm deep, with a collar round the rod
  gCanopy.add(new THREE.Mesh(lathe([
    [9.8, -66], [13.6, -66], [14.6, -64.6], [14.6, -58.5], [16.2, -55.4], [21, -52.8], [32, -50.6], [43, -48.8],
    [49.8, -46.6], [53.4, -43.2], [54.7, -38.5], [55, -33], [55, -0.6], [54.4, 0], [0, 0],
  ]), matBody));

  // downrod: 300 mm x 19 mm, ends hidden in the canopy and the motor collar
  const rodGeo = new THREE.CylinderGeometry(9.5, 9.5, 300, 40, 1, true);
  rodGeo.translate(0, -50 - 150, 0);
  gRod.add(new THREE.Mesh(rodGeo, matBody));

  // motor: collar -> 110 mm dome -> seam -> blade hub -> neck
  gMotor.add(new THREE.Mesh(lathe([
    [0, -396.8], [46, -396.8], [47, -396], [47, -391.2], [50, -390.6], [53.4, -389.9], [54.6, -389], [55, -387.6],
    [55, -357.4], [54.3, -356.8], [54.3, -355], [55, -354.4],
    [55, -336], [54.6, -331], [53.4, -326], [51, -320.6], [47.2, -315.6], [41.4, -311.6], [33.4, -308.6],
    [25.4, -306.2], [19.4, -303.4], [15.4, -299], [13, -292.6], [11.9, -284], [11.3, -274], [10.6, -268.4], [9.8, -267.2],
  ], 128), matBody));

  // upper ring: 15 LEDs facing the ceiling under a clear annular cover
  const UP_Y = -355.6, UP_R = 57.8, UP_N = 15;
  gUpper.add(new THREE.Mesh(lathe([[55.3, -357.6], [59.6, -357.6], [60.3, -357], [60.3, UP_Y], [55.3, UP_Y]], 96), matBody));
  {
    const top = new THREE.RingGeometry(55.3, 60.3, 96, 1); top.rotateX(-Math.PI / 2); top.translate(0, -352.2, 0);
    const band = new THREE.CylinderGeometry(60.3, 60.3, -352.2 - UP_Y, 96, 1, true);
    band.translate(0, (UP_Y + -352.2) / 2, 0);
    const g = mergeGeometries([top.toNonIndexed(), band.toNonIndexed()]);
    top.dispose(); band.dispose();
    const m = new THREE.Mesh(g, matCover); m.renderOrder = 1; gUpper.add(m);
  }

  // lower ring: 36 LEDs behind a clear band, body-coloured rims and base, black sensor window
  const LO_Y = -405, LO_R = 56.6, LO_N = 36;
  gLower.add(new THREE.Mesh(mergeGeometries([
    lathe([[46.5, -396.6], [58.6, -396.6], [60.4, -397.6], [60.6, -400.4], [58.6, -400.4]], 96),
    lathe([[58.6, -409.6], [60.6, -409.6], [60.6, -412], [59.6, -413.4], [57.6, -414], [0, -414]], 96),
  ])!, matBody));
  {
    const pcb = new THREE.CylinderGeometry(54, 54, 10, 72, 1, true); pcb.translate(0, LO_Y, 0);
    gLower.add(new THREE.Mesh(pcb, matPcb));
    const cover = new THREE.CylinderGeometry(60.2, 60.2, 9.4, 96, 1, true); cover.translate(0, LO_Y, 0);
    const m = new THREE.Mesh(cover, matCover); m.renderOrder = 1; gLower.add(m);
    const sensor = new THREE.CircleGeometry(4.2, 32); sensor.rotateX(Math.PI / 2); sensor.translate(0, -414.15, 41);
    // the film's glow close-up reads the sensor window as a hole in the light, so the film leaves it out
    if (!opts.studio) gLower.add(new THREE.Mesh(sensor, matSensor));
  }

  // LEDs: instanced emissive chips (one draw per ring)
  const ledMatLo = new THREE.MeshBasicMaterial({ color: 0x222222, toneMapped: false });
  const ledMatUp = new THREE.MeshBasicMaterial({ color: 0x222222, toneMapped: false });
  const ledLo = new THREE.InstancedMesh(new THREE.BoxGeometry(5.2, 3.2, 1.2), ledMatLo, LO_N);
  const ledUp = new THREE.InstancedMesh(new THREE.BoxGeometry(5.2, 1, 3.2), ledMatUp, UP_N);
  {
    const o = new THREE.Object3D();
    for (let i = 0; i < LO_N; i++) {
      const a = (i / LO_N) * TAU;
      o.position.set(Math.sin(a) * LO_R, LO_Y, Math.cos(a) * LO_R); o.rotation.set(0, a, 0); o.updateMatrix();
      ledLo.setMatrixAt(i, o.matrix);
    }
    for (let i = 0; i < UP_N; i++) {
      const a = (i / UP_N) * TAU + 0.1;
      o.position.set(Math.sin(a) * UP_R, UP_Y + 0.6, Math.cos(a) * UP_R); o.rotation.set(0, a, 0); o.updateMatrix();
      ledUp.setMatrixAt(i, o.matrix);
    }
    ledLo.computeBoundingSphere(); ledUp.computeBoundingSphere();
  }
  gLower.add(ledLo); gUpper.add(ledUp);

  // glow: one additive point sprite per LED, plus soft halo shells
  const glowPoints = (n: number, r: number, y: number, a0: number) => {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + a0; p[i * 3] = Math.sin(a) * r; p[i * 3 + 1] = y; p[i * 3 + 2] = Math.cos(a) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ map: dot, size: 30, sizeAttenuation: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, toneMapped: false, color: 0 });
    const pts = new THREE.Points(g, m); pts.renderOrder = 3; return pts;
  };
  const ptsLo = glowPoints(LO_N, 60.8, LO_Y, 0), ptsUp = glowPoints(UP_N, UP_R, -351.5, 0.1);
  gLower.add(ptsLo); gUpper.add(ptsUp);

  const haloMat = (alpha: THREE.Texture) => new THREE.MeshBasicMaterial({ color: 0, alphaMap: alpha, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const halo = (g: THREE.BufferGeometry, a: THREE.Texture, parent: THREE.Group) => {
    const m = new THREE.Mesh(g, haloMat(a)); m.renderOrder = 2; parent.add(m); return m;
  };
  const gauss = (x: number, c: number, s: number) => Math.exp(-(((x - c) / s) ** 2));
  const haloLoBand = halo(strip(128, 62, -390, 62, -420), alphaRamp((v) => gauss(-390 - 30 * v, LO_Y, 5.5)), gLower);
  const haloLoDisk = halo(strip(128, 30, -414.6, 140, -414.6), alphaRamp((v) => gauss(30 + 110 * v, 60, 16)), gLower);
  const haloUpBand = halo(strip(128, 62.5, -344, 62.5, -362), alphaRamp((v) => gauss(-344 - 18 * v, -353.5, 3.6)), gUpper);
  const haloUpDisk = halo(strip(128, 50, -351.8, 230, -351.8), alphaRamp((v) => gauss(50 + 180 * v, 64, 34)), gUpper);

  /* ---------------- blades (geometry arrives from blade.bin) */
  const BLADE_Y = -359.5, BLADE_IN = 2.5; // roots sit inside the 110 mm hub
  const bladeMeshes: THREE.Mesh[] = [];
  const ghosts: THREE.Group[] = [];
  let bladeGeo: THREE.BufferGeometry | null = null;
  gBlades.position.y = BLADE_Y;
  const holders = [0, 1, 2].map((k) => { const h = new THREE.Group(); h.rotation.y = (k * TAU) / 3; gBlades.add(h); return h; });

  let disposed = false;
  /** True once the CAD model has replaced the hand-built parts. */
  let model = false;
  const bladeDirs: THREE.Vector2[] = [];
  const matLensUp = new THREE.MeshPhysicalMaterial({ color: 0xf3f1ec, roughness: 0.32, metalness: 0, sheen: 0.3, emissive: 0x000000 });
  const matLensLo = matLensUp.clone();
  // light positions of the model, filled in when it arrives (the hand-built values until then)
  const L8 = { upY: -353.5, upR: 60, loY: LO_Y, loR: 60.6, loBottom: -414.6 };

  /** The hand-built fan: the CAD blade from blade.bin and the turned parts above. The fallback if the model fails. */
  function buildProcedural(buf: ArrayBuffer) {
    bladeGeo = bladeGeometry(buf);
    holders.forEach((h) => { const m = new THREE.Mesh(bladeGeo!, matBlade); h.add(m); bladeMeshes.push(m); });
    ghostMats.forEach((gm) => {
      const g = new THREE.Group(); g.position.y = BLADE_Y; g.visible = false;
      for (let k = 0; k < 3; k++) {
        const h = new THREE.Group(); h.rotation.y = (k * TAU) / 3;
        const m = new THREE.Mesh(bladeGeo!, gm); m.renderOrder = 1; h.add(m); g.add(h);
      }
      asm.add(g); ghosts.push(g);
    });
  }

  /** The CAD model: every part takes the finish materials, the lenses light up, the rotor spins. */
  function buildModel(parts: ModelParts) {
    const keep = new Set<THREE.Object3D>([haloLoBand, haloLoDisk, haloUpBand, haloUpDisk]);
    for (const g of [gCanopy, gRod, gMotor, gUpper, gLower]) for (const c of [...g.children]) if (!keep.has(c)) g.remove(c);
    gBlades.position.y = 0;
    for (const h of holders) gBlades.remove(h);
    const add = (group: THREE.Group, name: string, mat: THREE.Material) => {
      const g = parts[name];
      if (!g) return null;
      const m = new THREE.Mesh(g, mat); group.add(m); return m;
    };
    add(gCanopy, 'Ceiling_cup', matBody);
    add(gRod, 'Downrod', matBody);
    add(gMotor, 'Canopy_body', matBody);
    add(gUpper, 'Uplight_lens', matLensUp);
    add(gBlades, 'Hub', matBody);
    for (const k of [1, 2, 3]) {
      const m = add(gBlades, `Blade_${k}`, matBlade)!;
      bladeMeshes.push(m); bladeDirs.push(m.geometry.userData.dir as THREE.Vector2);
      // the honeycomb is part of the blade: it turns, and in the exploded view slides out, with it
      const hc = parts[`Blade_${k}_honeycomb`];
      if (hc) m.add(new THREE.Mesh(hc, matGold));
    }
    add(gLower, 'Light_kit_frame', matBody);
    add(gLower, 'Down_plate', matBody);
    add(gLower, 'Interior_cover', matInterior);
    add(gLower, 'Downlight_diffuser', matLensLo);
    // the film's glow close-up reads the sensor window as a hole in the light, so the film leaves it out
    if (!opts.studio) add(gLower, 'Sensor_window', matSensor);
    ghostMats.forEach((gm) => {
      const g = new THREE.Group(); g.visible = false;
      for (const k of [1, 2, 3]) { const m = new THREE.Mesh(parts[`Blade_${k}`], gm); m.renderOrder = 1; g.add(m); }
      asm.add(g); ghosts.push(g);
    });

    // where the lights are: the uplight lens on the motor top, the diffuser under the light kit
    const box = (n: string) => (parts[n] ? parts[n].boundingBox! : null);
    const up = box('Uplight_lens'), lo = box('Downlight_diffuser'), kit = box('Light_kit_frame') ?? lo;
    if (up) { L8.upY = up.max.y; L8.upR = (up.max.x - up.min.x) / 2; }
    if (lo) { L8.loY = (lo.min.y + lo.max.y) / 2; L8.loR = (lo.max.x - lo.min.x) / 2; }
    if (kit) L8.loBottom = kit.min.y;
    const fit = (m: THREE.Mesh, y0: number, r0: number, y: number, r: number) => { m.position.y = y - y0; m.scale.set(r / r0, 1, r / r0); };
    fit(haloUpBand, -353.5, 62.5, L8.upY - 2, L8.upR + 1.5);
    fit(haloUpDisk, -351.8, 60, L8.upY, L8.upR);
    fit(haloLoBand, LO_Y, 62, L8.loY, L8.loR + 1.5);
    fit(haloLoDisk, -414.6, 60, L8.loBottom - 0.5, L8.loR);
    upLight.position.y = L8.upY + 15;
    lowLight.position.y = L8.loBottom - 55;

    // label anchors at the edge of each part, halfway down it
    const edge = (n: string, fy = 0.5) => { const b = box(n)!; return new THREE.Vector3(b.max.x, b.min.y + (b.max.y - b.min.y) * fy, 0); };
    for (const a of anchorDefs) {
      if (a[0] === 'canopy') a[2] = edge('Ceiling_cup');
      if (a[0] === 'rod') a[2] = edge('Downrod');
      if (a[0] === 'motor') a[2] = edge('Canopy_body');
      if (a[0] === 'upper' && up) a[2] = edge('Uplight_lens');
      if (a[0] === 'lower' && lo) a[2] = edge('Downlight_diffuser');
      if (a[0] === 'blade') { const g = parts.Blade_1, d = g.userData.dir as THREE.Vector2; a[1] = bladeMeshes[0]; a[2] = new THREE.Vector3(d.x * 420, g.boundingBox!.max.y, d.y * 420); }
    }
    model = true;
  }

  // the page preloads the model from its head (so the download starts before any script runs); test pages
  // without that link take it from the dev server's root
  const modelUrl = document.querySelector<HTMLLinkElement>('link[data-fan-model]')?.href ?? '/models/halowing-1200.glb';
  const bladeUrl = new URL('./blade.bin', import.meta.url).href;
  const ready = loadModel(modelUrl).then((parts) => { if (!disposed) buildModel(parts); }).catch((err) => {
    console.warn('[fan] model unavailable, using the built-in fan', err);
    return fetch(bladeUrl).then((r) => {
      if (!r.ok) throw new Error('blade.bin ' + r.status);
      return r.arrayBuffer();
    }).then((buf) => { if (!disposed) buildProcedural(buf); });
  });

  // label anchors (local to each moving part)
  const anchorDefs: [keyof ReturnType<FanApi['anchors']>, THREE.Object3D, THREE.Vector3][] = [
    ['canopy', gCanopy, new THREE.Vector3(55, -28, 0)],
    ['rod', gRod, new THREE.Vector3(9.5, -170, 0)],
    ['motor', gMotor, new THREE.Vector3(55, -330, 0)],
    ['blade', holders[0], new THREE.Vector3(-10, 0, -420)],
    ['lower', gLower, new THREE.Vector3(60.5, LO_Y, 0)],
    ['upper', gUpper, new THREE.Vector3(61.3, -354, 0)],
  ];

  /* ---------------- finish crossfade */
  const bladeLook = new LiveLook(), bodyLook = new LiveLook();
  const fromBlade = new LiveLook(), fromBody = new LiveLook();
  const toBlade = new LiveLook(), toBody = new LiveLook();
  let fadeT = 1;
  function setFinish(id: FinishId, instant = false) {
    const f = FINISHES[id] ?? FINISHES.midnight;
    toBlade.set(f.blade); toBody.set(f.body);
    if (instant) { bladeLook.copy(toBlade); bodyLook.copy(toBody); fadeT = 1; }
    else { fromBlade.copy(bladeLook); fromBody.copy(bodyLook); fadeT = 0; }
    pushLooks();
  }
  function pushLooks() {
    applyLook(matBlade, bladeLook, uBlade, 0.006);
    applyLook(matBody, bodyLook, uBody, 0.006);
    for (const gm of ghostMats) {
      gm.color.copy(matBlade.color); gm.roughness = matBlade.roughness; gm.metalness = matBlade.metalness;
      gm.clearcoat = matBlade.clearcoat; gm.clearcoatRoughness = matBlade.clearcoatRoughness;
      gm.anisotropy = matBlade.anisotropy; gm.bumpScale = matBlade.bumpScale; gm.specularIntensity = matBlade.specularIntensity;
    }
  }
  setFinish(opts.finish, true);

  /* ---------------- per-frame state */
  let w = 0, h = 0;
  let bladeAngle = 0, omega = 0, swing = 0, swingV = 0;
  // the lights as an LED driver runs them: a soft start, a slower fade out, colours cross-fading
  let loS = 0, upS = 0; const ledGoal = new THREE.Color(1, 0.78, 0.52); let ledInit = false;
  const lean = { x: 0, y: 0 }, leanGoal = { x: 0, y: 0 };
  let t = 0, last = 0, active = true, firstFrame = false, lastOpacity = -1;
  const ledColor = new THREE.Color(), tmpC = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  const tmpV = new THREE.Vector3();

  function resize() {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch || (cw === w && ch === h)) return;
    w = cw; h = ch;
    renderer.setSize(w, h, false);
  }

  function placeCamera() {
    const aspect = w / h || 1;
    const tanH = Math.tan((FOV / 2) * DEG);
    // 1200 mm sweep = 70% of the shorter viewport side at scale 1
    const span = 1200 / (0.7 * Math.max(0.05, state.scale));
    const d = aspect >= 1 ? span / (2 * tanH) : span / (2 * tanH * aspect);
    const p = clamp(state.pitch, -10, 90) * DEG;
    camera.position.set(0, -d * Math.sin(p), d * Math.cos(p));
    camera.rotation.set(p, 0, 0);
    camera.aspect = aspect;
    camera.near = Math.max(20, d - 2500); camera.far = d + 2500;
    camera.setViewOffset(w, h, (-state.x * w) / 2, (state.y * h) / 2, w, h);
    camera.updateMatrixWorld();
    return tanH;
  }

  function frame() {
    const now = performance.now();
    const dt = fixedDt ?? (last ? Math.min(0.1, (now - last) / 1000) : 1 / 60);
    last = now;
    t += dt;
    resize();
    if (state.opacity !== lastOpacity) { canvas.style.opacity = String(clamp(state.opacity, 0, 1)); lastOpacity = state.opacity; }
    if (state.opacity <= 0 || !w || !h) return;

    // finish crossfade
    if (fadeT < 1) {
      fadeT = Math.min(1, fadeT + dt / 0.8);
      const k = ss(0, 1, fadeT);
      bladeLook.lerp(fromBlade, toBlade, k); bodyLook.lerp(fromBody, toBody, k);
      pushLooks();
    }

    // placement, lean, idle drift
    const tanH = placeCamera();
    const kl = damp(dt, 3);
    lean.x += (leanGoal.x - lean.x) * kl; lean.y += (leanGoal.y - lean.y) * kl;
    const drift = opts.reduceMotion ? 0 : 1;
    root.rotation.y = (state.yaw + drift * 3.2 * Math.sin(t * 0.21)) * DEG;
    root.rotation.z = (state.roll + drift * 1.1 * Math.sin(t * 0.17 + 1.3)) * DEG - lean.x * 3 * DEG;
    root.rotation.x = drift * 0.9 * Math.sin(t * 0.13 + 0.4) * DEG - lean.y * 2.5 * DEG;

    // blades: ease toward the target speed (anticlockwise seen from below)
    // blades as a real rotor: the motor pulls with a torque that fades as speed builds, the air pushes back
    // (drag grows with the square of the speed) and the bearings add a little friction, so it spins up
    // in a second or two and, switched down, slows quickly at first and then coasts on a long gentle tail
    const target = state.spin * TAU;
    const w0 = omega;
    if (opts.reduceMotion) omega = target;
    else if (omega < target) {
      // the speed controller drives harder for a higher setting, so the drag never holds it short
      const torque = (3.2 + 0.11 * target * target) * (1 - omega / (target * 2.5 + 2)) - 0.09 * omega * omega + 0.09 * target * target * 0.6;
      omega = Math.min(target, omega + Math.max(0.05, Math.min(torque, (target - omega) * 2.6)) * dt);
    } else if (omega > target) {
      // taken apart, the motor brakes: blades sliding out of the hub never keep turning
      const drag = 0.07 + 0.09 * omega * omega + 0.35 * (omega - target) + (state.explode > 0.02 ? 2.2 * omega : 0);
      omega = Math.max(target, omega - drag * dt);
    }
    // (with reduced motion the speed jumps straight to its setting, so there is no swing to answer it)
    const alpha = dt > 0 && !opts.reduceMotion ? (omega - w0) / dt : 0;
    // the body answers the motor: a small twist on the rod as it speeds up (a damped spring), and the faint
    // once-a-turn wobble every real rotor has, growing with speed
    swingV += (-14 * swing - 2.4 * swingV - alpha * 0.9) * dt; swing += swingV * dt;
    const wob = opts.reduceMotion ? 0 : Math.min(0.32, 0.05 * omega * omega) * DEG;
    root.rotation.y += swing * DEG;
    root.rotation.x += wob * Math.sin(bladeAngle);
    root.rotation.z += wob * Math.cos(bladeAngle);
    const step = omega * dt;
    bladeAngle = (bladeAngle - step) % TAU;
    gBlades.rotation.y = bladeAngle;

    // exploded view
    const e = clamp(state.explode, 0, 1);
    const eB = ss(0, 0.6, e);
    // a compact stack, so the site can show the parts large; the blades slide well out of the way
    gCanopy.position.y = 150 * ss(0, 0.7, e);
    gRod.position.y = 75 * ss(0.05, 0.75, e);
    gUpper.position.y = -105 * ss(0.25, 1, e);
    gLower.position.y = -195 * ss(0.2, 1, e);
    if (model) {
      // the model: the uplight lens lifts off the motor top, the light kit drops, each blade slides out along itself
      // every part on its own level, top to bottom: canopy, rod, upper ring, motor, blades, lower ring
      gCanopy.position.y = 230 * ss(0, 0.7, e);
      gRod.position.y = 120 * ss(0.05, 0.75, e);
      gUpper.position.y = 80 * ss(0.25, 1, e);
      gLower.position.y = -330 * ss(0.2, 1, e);
      bladeMeshes.forEach((m, i) => { const d = bladeDirs[i]; m.position.set(d.x * 150 * eB, -190 * eB, d.y * 150 * eB); });
    } else {
      for (const m of bladeMeshes) { m.position.z = BLADE_IN - 300 * eB; m.position.y = -26 * eB; }
    }
    ghosts.forEach((g, i) => {
      g.visible = Math.abs(step) > 0.05 && e < 0.02;
      g.rotation.y = bladeAngle + (step * (i + 1)) / ghosts.length;
      if (!model) g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.position.z = BLADE_IN; });
    });

    // light: room light scales with day, rings with light / upper
    const day = clamp(state.day, 0, 1);
    const night = 1 - day;
    hemi.intensity = 0.05 + 0.75 * day;
    key.intensity = 0.04 + 1.25 * day;
    rim.intensity = 0.06 + 1.1 * day;
    scene.environmentIntensity = 0.05 + 0.95 * day;
    renderer.toneMappingExposure = 0.85 + 0.2 * day;
    if (opts.studio === 'rim') {
      // film, for a matte black finish: two strip lights behind trace its edges, a soft low key keeps the form
      hemi.intensity = 0.06 * day;
      key.intensity = 0.9 * day; key.position.set(-900, -200, 1300);
      // the two back lights travel around the fan as the film asks, so highlights glide over the black
      const a = studioDeg * DEG, ca = Math.cos(a), sa = Math.sin(a);
      rim.intensity = 8 * day; rim.position.set(1500 * ca + 1200 * sa, 500, -1200 * ca + 1500 * sa);
      topLight.intensity = 5 * day; topLight.position.set(-1500 * ca - 1100 * sa, 900, -1100 * ca + 1500 * sa);
      scene.environmentIntensity = 0.55 * day + 0.03;
      renderer.toneMappingExposure = 1.1;
    } else if (opts.studio) {
      // film: a black void, one hard key from the upper left, a strong rim from behind, a top light for the metal
      hemi.intensity = 0.02 * day;
      key.intensity = 3.4 * day; key.position.set(-1300, 700, 900);
      rim.intensity = 5.5 * day; rim.position.set(1200, 300, -1400);
      topLight.intensity = 2.6 * day;
      scene.environmentIntensity = 0.32 * day + 0.02;
      renderer.toneMappingExposure = 1.05;
    }

    ledGoal.setRGB(clamp(state.r, 0, 1), clamp(state.g, 0, 1), clamp(state.b, 0, 1), THREE.SRGBColorSpace);
    const loT = clamp(state.light, 0, 1), upT = clamp(state.upper, 0, 1);
    if (opts.reduceMotion || !ledInit) { ledColor.copy(ledGoal); loS = loT; upS = upT; ledInit = true; }
    else {
      ledColor.lerp(ledGoal, damp(dt, 4.5));
      loS += (loT - loS) * damp(dt, loT > loS ? 7 : 4);
      upS += (upT - upS) * damp(dt, upT > upS ? 7 : 4);
    }
    const lo = loS, up = upS;
    const glowK = 0.5 + 1.1 * night;
    const off = 0.035;
    const ledCore = (m: THREE.MeshBasicMaterial, b: number) => {
      tmpC.copy(ledColor).lerp(white, 0.28 * b).multiplyScalar(0.25 + 1.6 * b);
      m.color.setRGB(off, off, off).lerp(tmpC, Math.min(1, b * 4));
    };
    ledCore(ledMatLo, lo); ledCore(ledMatUp, up);
    // point sprites keep their world size: size = diameter / tan(fov/2)
    const pm = (p: THREE.Points, b: number, dia: number) => {
      const mat = p.material as THREE.PointsMaterial;
      mat.size = dia / tanH;
      mat.color.copy(ledColor).multiplyScalar(b * glowK);
      p.visible = b > 0.002;
    };
    // crisp LEDs only: small points, no soft bloom around the rings
    // the soft glow belongs to the night scene only; by day the LEDs are small crisp points
    const nightGlow = ss(0.75, 1, night);
    if (model) {
      // the opal lenses glow evenly in the light's colour; the LED dots belong to the hand-built fan only
      ptsLo.visible = ptsUp.visible = false;
      const c = bodyLook.color, lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      const smoke = 1 - ss(0.03, 0.14, lum);
      const opal = Math.pow(0.62 + 0.3 * day, 2.2);
      const lens = (m: THREE.MeshPhysicalMaterial, b: number) => {
        m.emissive.copy(ledColor).lerp(white, 0.2 * b).multiplyScalar(b * (0.9 + 1.8 * night) * (1 + 0.35 * smoke));
        m.color.setScalar(opal + (0.0056 - opal) * smoke);
        m.roughness = 0.32 + (0.08 - 0.32) * smoke;
        m.clearcoat = Math.max(0.001, smoke); m.clearcoatRoughness = 0.04;
        m.sheen = Math.max(0.001, 0.3 * (1 - smoke));
      };
      lens(matLensUp, up); lens(matLensLo, lo);
    } else {
      pm(ptsLo, lo * (0.6 + 0.4 * nightGlow), 6 + 18 * nightGlow); pm(ptsUp, up * (0.6 + 0.4 * nightGlow), 6 + 18 * nightGlow);
    }
    const hm = (m: THREE.Mesh, b: number, k: number) => {
      (m.material as THREE.MeshBasicMaterial).color.copy(ledColor).multiplyScalar(b * k);
      m.visible = b > 0.002 && k > 0.002;
    };
    hm(haloLoBand, lo, 0.3 * glowK * nightGlow);
    hm(haloLoDisk, lo, 0.34 * glowK * nightGlow);
    hm(haloUpBand, up, 0.3 * glowK * nightGlow);
    hm(haloUpDisk, up, 0.4 * glowK * nightGlow);
    lowLight.color.copy(ledColor); lowLight.intensity = lo * (9000 + 36000 * night);
    upLight.color.copy(ledColor); upLight.intensity = up * (3000 + 12000 * night);

    renderer.render(scene, camera);
    if (!firstFrame && bladeMeshes.length) { firstFrame = true; opts.onReady?.(); }
  }

  /* ---------------- loop control */
  let running = false;
  const visible = () => document.visibilityState !== 'hidden';
  function updateLoop() {
    const want = active && visible() && !disposed;
    if (want === running) return;
    running = want;
    last = 0;
    renderer.setAnimationLoop(want ? frame : null);
  }
  const onVis = () => updateLoop();
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas);

  // compile programs before the first frame, then start
  ready.then(() => {
    if (disposed) return;
    resize();
    if (w && h) placeCamera();
    return renderer.compileAsync(scene, camera).catch(() => undefined);
  }).catch((err) => console.error('[fan]', err)).finally(() => { if (!disposed) updateLoop(); });

  return {
    state,
    setFinish,
    pointer(x: number, y: number) { leanGoal.x = clamp(x, -1, 1); leanGoal.y = clamp(y, -1, 1); },
    setActive(on: boolean) { active = on; updateLoop(); },
    studioTurn(deg: number) { studioDeg = deg; },
    step(dt: number) { fixedDt = dt; try { frame(); } finally { fixedDt = null; } },
    anchors() {
      if (w && h) placeCamera();
      root.updateMatrixWorld(true);
      const out = {} as ReturnType<FanApi['anchors']>;
      for (const [name, obj, p] of anchorDefs) {
        tmpV.copy(p).applyMatrix4(obj.matrixWorld).project(camera);
        out[name] = { x: ((tmpV.x + 1) / 2) * w, y: ((1 - tmpV.y) / 2) * h };
      }
      return out;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      renderer.setAnimationLoop(null);
      running = false;
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      const textures = new Set<THREE.Texture>([wood, grainBody, grainBlade, dot]);
      const mats = new Set<THREE.Material>([matGold, matInterior, matBlade, matBody, matCover, matPcb, matSensor, matLensUp, matLensLo, ledMatLo, ledMatUp, ...ghostMats]);
      const geos = new Set<THREE.BufferGeometry>();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) geos.add(m.geometry);
        if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.add(x));
      });
      mats.forEach((m) => {
        for (const v of Object.values(m)) if (v && (v as THREE.Texture).isTexture) textures.add(v as THREE.Texture);
        m.dispose();
      });
      geos.forEach((g) => g.dispose());
      textures.forEach((x) => x.dispose());
      ledLo.dispose(); ledUp.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
