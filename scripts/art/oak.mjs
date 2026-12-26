// The Magical Forest, scenes 2 and 3: the old oak in its clearing.
// Usage: node scripts/art/oak.mjs [far|land|rootFront|clues|foreground|preview]
// Without a name everything is painted. SCALE=0.6 makes a quick sketch.
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import {
  rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, blurred, over, fill, glaze, bytes, tips, dab, blade, pick,
  paintOver, lightRelief, foliage
} from './kit.mjs';

const out = path.join(import.meta.dirname, '../../art-drafts/oak');
const W = 2000, H = 1100;
const quick = Number(process.env.SCALE) || 0;
const TAU = Math.PI * 2;
const LIGHT = [0.6, -0.56, 0.57];

// ---------- where things are, in world units ----------
const HOLLOW = { x: 1056, y: 474, width: 180, height: 216 };
const NEST = { x: 1140, y: 640 };
const ROOT_BOX = { x: 940, y: 620, width: 410, height: 150 };
const CLUES = {
  footprints: { x: 735, y: 742, width: 190, height: 96 },
  crystalChip: { x: 1370, y: 626, width: 158, height: 118 },
  berryTrail: { x: 1258, y: 588, width: 152, height: 112 }
};

const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const times = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
const SUN = [1.36, 1.13, 0.74], SKY = [0.46, 0.53, 0.6];
/** Color of a surface under warm sun and cool sky. */
const lit = (albedo, sun, shade, extra = 0) => albedo.map((v, k) => v * (SKY[k] * shade + SUN[k] * sun + extra));

const save = async (c, name, options = {}) => {
  const img = sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } });
  const file = path.join(out, name);
  if (name.endsWith('.jpg')) await img.flatten({ background: '#a9b89a' }).jpeg({ quality: 86, mozjpeg: true, ...options }).toFile(file);
  else if (name.endsWith('.webp')) await img.webp({ quality: 80, alphaQuality: 88, effort: 5, ...options }).toFile(file);
  else await img.png({ compressionLevel: 9, ...options }).toFile(file);
};

// ---------- far: misty forest and low sun ----------
const SUNSPOT = { x: 1660, y: 170 };
async function far() {
  const c = canvas(W, H, quick || 1), r = rng(531), f = noise(532);
  const sky = ramp('#8fbcb9', '#b5d0b8', '#e6dfae', '#f7e3ae', '#f0dba6');
  const glow = (x, y) => Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.8, y - SUNSPOT.y) / 380);
  fill(c, (x, y) => {
    const cloud = smooth(0.5, 0.75, fbm(f, x / 260, y / 80)) * 0.5;
    return mixc(mixc(sky(y / 520), rgb('#fff3d2'), cloud), rgb('#fffbe6'), clamp(glow(x, y) * 1.25));
  });
  // Rows of trees, each nearer row darker and greener
  const rows = [
    { base: 400, tall: 250, color: '#a9c1a4', lightC: '#f0e2ae', n: 46, fog: 0.5 },
    { base: 450, tall: 330, color: '#92b394', lightC: '#e6dfa0', n: 24, fog: 0.36 },
    { base: 500, tall: 430, color: '#6c9779', lightC: '#d3d58a', n: 12, fog: 0.26 }
  ];
  for (const [i, q] of rows.entries()) {
    const dark = rgb(q.color), light = rgb(q.lightC);
    for (let k = 0; k < q.n; k++) {
      const x = ((k + 0.5 + (r() - 0.5) * 0.8) / q.n) * (W + 200) - 100, tall = q.tall * (r() < 0.35 ? 0.42 + r() * 0.25 : 0.8 + r() * 0.5), wid = q.tall * (0.032 + r() * 0.03), g = glow(x, 300);
      const lean = (r() - 0.5) * 0.08, trunk = mixc(mixc(dark, rgb('#6d6a5c'), 0.35), light, g * 0.5);
      for (let j = 0; j < 16; j++) {
        const t = j / 16, o = (r() - 0.5) * wid;
        dab(c, pick(r, tips.bristle), x + lean * tall * t + o, q.base + 20 - tall * 0.8 * t, tall * 0.14, wid * 0.55, -Math.PI / 2 + lean, mixc(trunk, light, clamp(o / wid + 0.2) * 0.6), 0.75);
      }
      const leaves = (t) => mixc(dark, light, clamp(t * 0.9 - 0.1 + g * 0.5));
      if (r() < 0.22) for (let j = 0; j < 420; j++) { // fir
        const t = r(), half = tall * 0.24 * t, o = (r() - 0.5) * 2;
        dab(c, pick(r, tips.bristle), x + o * half, q.base - tall * 1.15 + tall * t + Math.abs(o) * half * 0.35, tall * 0.085, tall * 0.035, (o < 0 ? Math.PI - 0.5 : 0.5) + (r() - 0.5) * 0.5, leaves(0.35 + o * 0.3 + (r() - 0.5) * 0.3), 0.8);
      } else for (let b = 0; b < 4; b++) {
        foliage(c, r, { x: x + (r() - 0.5) * tall * 0.4 + lean * tall, y: q.base - tall * (0.6 + r() * 0.35), rx: tall * (0.2 + r() * 0.1), ry: tall * (0.14 + r() * 0.06), leaves, size: 9 + i * 1.5, density: 0.7, puffs: 5 });
      }
    }
    // Undergrowth, then the mist that lies in front of this row
    for (let k = 0; k < 420; k++) { const x = r() * W, y = q.base + r() * 90; dab(c, pick(r, tips.bristle), x, y, 60, 18, (r() - 0.5) * 0.7, mixc(dark, light, r() * 0.35 + glow(x, y) * 0.5), 0.7, (r() - 0.5) * 0.3); }
    const mist = rgb('#f6e8bd');
    glaze(c, (x, y, v) => mixc(v, mist, q.fog * smooth(q.base - 210, q.base + 30, y) * (0.6 + 0.6 * fbm(f, x / 200, y / 70, 3)) + glow(x, y) * 0.5));
  }
  let done = paintOver(c, { seed: 8, sizes: [34, 17, 9], flow: (x, y) => (y < 300 ? 0.1 : -Math.PI / 2), jitter: 0.03, impasto: 0.12, threshold: 0.03, ragged: 0 });
  // Shafts of light falling from the upper right
  const beam = noise(513);
  glaze(done, (x, y, v) => {
    const a = Math.atan2(y + 120, x - 1880), d = Math.hypot(x - 1880, y + 120);
    const ray = smooth(0.46, 0.74, fbm(beam, a * 11, 1, 2)) * smooth(150, 500, d) * (1 - smooth(1100, 2000, d));
    return mixc(v, rgb('#fff4cf'), ray * 0.62);
  });
  await save(done, 'far.jpg');
}

// ---------- plants and trees, in single brush strokes ----------
const oak = ramp('#1f3a2c', '#2f5534', '#4f7a3a', '#8aa345', '#d3cd6c'), pale = ramp('#5b8166', '#7ba071', '#a5bc7c', '#d9d796', '#f1e6ae');
const barkNear = ramp('#33291f', '#54422f', '#7d6446', '#b08c5c', '#e0b87c'), barkFar = ramp('#6f7a66', '#8c8d70', '#b0a57d', '#dcc896');

/** A trunk or branch painted along a curve: shade on the left, sun on the right. */
function limb(c, r, pts, thick, colors, { strokes = 1, flare = 0.5 } = {}) {
  const at = (t) => { const [a, b, d, e] = pts, q = 1 - t; return [0, 1].map((k) => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * d[k] + t * t * t * e[k]); };
  const width = (t) => thick * (1 - t * 0.55 + flare * Math.exp(-t * 14)), length = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
  const paint = (t, o, l, w, lum, a) => {
    const [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.02)), dir = Math.atan2(y2 - y, x2 - x), half = width(t) / 2;
    dab(c, pick(r, tips.bristle), x - Math.sin(dir) * o * half, y + Math.cos(dir) * o * half, l, w, dir + (r() - 0.5) * 0.1 - o * Math.exp(-t * 14) * flare * 0.5, colors(lum), a, (r() - 0.5) * 0.12);
  };
  const steps = Math.ceil(length / (thick * 0.3));
  for (let i = 0; i <= steps; i++) for (const o of [-0.7, -0.25, 0.25, 0.7]) paint(i / steps, o, thick * 0.9, width(i / steps) * 0.42, 0.24 + o * 0.2, 1);
  const count = Math.round((length / thick) * 46 * strokes);
  for (let i = 0; i < count; i++) { const o = r() * 2 - 1, t = r(); paint(t, o * 0.94, thick * (0.25 + r() * 0.5), thick * (0.05 + r() * 0.09), clamp(0.3 + o * 0.36 + (r() - 0.5) * 0.42), 0.85); }
}
const tuft = (c, r, x, y, len, count, colors, sun, droop = 0) => {
  for (let i = 0; i < count; i++) {
    const side = r() * 2 - 1, l = len * (0.55 + r() * 0.6);
    blade(c, x + side * len * 0.45, y + r() * 3, l, 1.4 + len * 0.085, -Math.PI / 2 + side * 0.75, colors(clamp(sun + (r() - 0.45) * 0.45)), 0.92, side * (0.25 + droop));
  }
};
function fern(c, r, x, y, len, count, colors, sun) {
  for (let i = 0; i < count; i++) {
    const side = count === 1 ? r() - 0.5 : (i / (count - 1)) * 2 - 1, dir = -Math.PI / 2 + side * 1.05, l = len * (0.8 + r() * 0.35), curl = side * 0.9;
    for (let t = 0.08; t < 1; t += 0.05) {
      const a = dir + curl * t, px = x + Math.cos(dir + curl * t * 0.5) * l * t, py = y + Math.sin(dir + curl * t * 0.5) * l * t, z = l * 0.24 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.14));
      for (const q of [-1, 1]) dab(c, pick(r, tips.leaf), px + Math.cos(a + q * 1.15) * z * 0.5, py + Math.sin(a + q * 1.15) * z * 0.5, z, z * 0.32, a + q * 1.15, colors(clamp(sun + side * 0.12 - q * 0.08 + (r() - 0.5) * 0.22)), 0.95);
    }
  }
}
function vine(c, r, x, y, len, colors, sun) {
  const sway = r() * 6;
  for (let t = 0; t < 1; t += 5 / len) {
    const px = x + Math.sin(t * 3 + sway) * 7, py = y + t * len;
    dab(c, tips.bristle[0], px, py, 9, 1.6, Math.PI / 2, colors(0.2), 0.8);
    const z = (8 + r() * 6) * (1 - t * 0.45), q = r() < 0.5 ? 1 : -1;
    dab(c, pick(r, tips.leaf), px + q * z * 0.45, py, z * 1.25, z * 0.85, Math.PI / 2 - q * (0.5 + r() * 0.5), colors(clamp(sun + q * 0.1 + (r() - 0.5) * 0.4)), 0.95);
  }
}
/** Forest flowers without their glow: grey and mauve until the crystal is found. */
function bloom(c, r, x, y, z) {
  const petal = pick(r, [ramp('#776d88', '#a79db6', '#cfc6d6'), ramp('#85808a', '#b3adb4', '#d6d0d2')]), turn = r() * 2;
  blade(c, x, y + z * 2.6, z * 2.7, z * 0.28, -Math.PI / 2 + (r() - 0.5) * 0.3, rgb('#4f7040'), 0.9, 0.1);
  for (let i = 0; i < 5; i++) { const a = turn + (i / 5) * TAU; dab(c, pick(r, tips.leaf), x + Math.cos(a) * z * 0.58, y + Math.sin(a) * z * 0.44, z * 1.15, z * 0.8, a + Math.PI, petal(0.5 + Math.cos(a) * 0.25 - Math.sin(a) * 0.2 + r() * 0.2), 0.96); }
  dab(c, tips.soft[0], x, y, z * 0.7, z * 0.6, 0, rgb('#8d8062'), 1);
}
function mushroom(c, r, x, y, z) {
  const cap = ramp('#7d4a34', '#b0704a', '#d99e68', '#f3d3a0');
  dab(c, tips.soft[0], x - z * 0.3, y + 1, z * 2.4, z * 0.5, 0, rgb('#24331f'), 0.6);
  for (let i = 0; i < 9; i++) { const o = r() - 0.5; dab(c, pick(r, tips.bristle), x + o * z * 0.42, y - z * 0.5, z * 1.1, z * 0.24, -Math.PI / 2, mixc(rgb('#a08e74'), rgb('#f5ead0'), clamp(0.5 + o)), 0.95); }
  for (let i = 0; i < 34; i++) { const a = Math.PI * (1 + r()), d = Math.sqrt(r()); const u = Math.cos(a) * d, v = Math.sin(a) * d; dab(c, pick(r, tips.bristle), x + u * z * 0.82, y - z * 0.95 + v * z * 0.72, z * 0.6, z * 0.24, u * 1.1, cap(clamp(0.4 + u * 0.35 - v * 0.3 + (r() - 0.5) * 0.2)), 0.92, 0.12); }
}


// ---------- the oak itself: a height map of trunk, branches and roots ----------
/** Smooth curve through [x, y, radius, lift] points, as a list of short pieces. */
const curve = (pts, pieces = 7) => {
  const list = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < pieces; k++) { const t = k / pieces; list.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  list.push(pts.at(-1));
  return list;
};
const TRUNK = curve([[1146, 740, 196, 0], [1146, 600, 182, 0], [1152, 470, 160, 0], [1160, 340, 148, 0], [1164, 220, 156, 0], [1162, 90, 186, 0], [1160, -70, 230, 0]]);
const trunkAt = (y) => { let i = 0; while (i < TRUNK.length - 2 && TRUNK[i + 1][1] > y) i++; const [a, b] = [TRUNK[i], TRUNK[i + 1]], t = clamp((a[1] - y) / (a[1] - b[1])); return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]; };
const trunkHeight = (x, y) => { const [mid, r] = trunkAt(y); return 0.6 * Math.sqrt(Math.max(0, r * r - (x - mid) ** 2)); };
const ARCH = curve([[1030, 690, 25, 14], [1030, 596, 25, 14], [1062, 500, 25, 16], [1144, 446, 28, 18], [1226, 498, 26, 16], [1260, 594, 25, 14], [1262, 690, 25, 14]]);
const branches = [
  [[1132, 400, 60, -62], [1050, 246, 84, 6], [930, 170, 60, 30], [770, 134, 43, 20], [600, 84, 30, 10], [430, 0, 18, 0]],
  [[1206, 390, 60, -62], [1268, 226, 76, 8], [1366, 110, 58, 30], [1476, 10, 44, 20], [1580, -80, 30, 10]],
  [[1168, 340, 70, -62], [1158, 120, 84, 0], [1190, -70, 80, 10]],
  [[880, 156, 26, 24], [826, 80, 20, 20], [800, -30, 14, 10]],
  [[1330, 150, 28, 20], [1460, 122, 25, 22], [1590, 112, 18, 10], [1700, 70, 11, 0]]
];
const roots = [
  [[1050, 380, 30, -40], [1006, 520, 52, 0], [930, 622, 48, 6], [836, 676, 33, 8], [748, 700, 19, 4], [690, 708, 8, 0]],
  [[1056, 490, 26, -36], [1010, 610, 42, 4], [968, 676, 34, 8], [900, 708, 19, 5], [850, 718, 8, 0]],
  [[1262, 370, 30, -40], [1318, 510, 52, 0], [1404, 604, 47, 6], [1512, 656, 32, 8], [1620, 680, 18, 4], [1690, 690, 8, 0]],
  [[1250, 510, 26, -36], [1272, 630, 38, 4], [1300, 690, 27, 8], [1350, 716, 14, 5], [1384, 724, 7, 0]]
];
const FRONT_ROOT = [[974, 722, 7, 0], [1004, 708, 17, 2], [1046, 690, 26, 4], [1106, 684, 25, 6], [1170, 694, 26, 6], [1236, 692, 23, 5], [1284, 712, 14, 2], [1318, 724, 6, 0]];

const barkNoise = noise(80);
/** Adds a rounded limb with its own bark, which always runs along the limb. */
function addLimb(M, pts, { onTrunk = true, blend = 16, bark = 1, seed = 0, stop = () => false } = {}) {
  const { h: hh, w, s, height, along, ox, oy } = M, f = barkNoise;
  const xs = pts.flatMap((q) => [q[0] - q[2], q[0] + q[2]]), ys = pts.flatMap((q) => [q[1] - q[2], q[1] + q[2]]);
  const x0 = Math.max(0, Math.floor((Math.min(...xs) - ox) * s)), x1 = Math.min(w, Math.ceil((Math.max(...xs) - ox) * s)), y0 = Math.max(0, Math.floor((Math.min(...ys) - oy) * s)), y1 = Math.min(hh, Math.ceil((Math.max(...ys) - oy) * s));
  const segs = []; let run = 0;
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1; segs.push([a, b, dx, dy, len, run]); run += len; }
  const lift = pts.map((q) => q[3] + (onTrunk ? trunkHeight(q[0], q[1]) * 0.86 : 0));
  for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
    const x = (px + 0.5) / s + ox, y = (py + 0.5) / s + oy;
    if (stop(x, y)) continue;
    let best = 9, hit = null;
    for (let i = 0; i < segs.length; i++) {
      const [a, b, dx, dy, len, at] = segs[i], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (len * len)), qx = x - a[0] - dx * t, qy = y - a[1] - dy * t, R = a[2] + (b[2] - a[2]) * t, d = Math.hypot(qx, qy) / R;
      if (d < best) { best = d; hit = [i, t, R, Math.sign(qx * dy - qy * dx), at + len * t, dx / len, dy / len]; }
    }
    // The outline swells and dips like old wood
    const [i, t, R, side, run2, ux, uy] = hit, bump = 1 + (fbm(f, run2 / 46 + seed * 3, side * 5 + 20, 2) - 0.5) * 0.22;
    const d = best / bump;
    if (d >= 1) continue;
    const across = Math.asin(d) * side * R, k = Math.min(1, (R / 90) ** 0.5) * bark, wide = 8 + R * 0.075;
    const wander = (fbm(f, run2 / 90 + seed, across / 60, 2) - 0.5) * 34;
    const n1 = f((across + wander) / wide + seed * 9, run2 / (wide * 4.4)), n2 = f((across + wander) / (wide * 0.45) + 31 + seed, run2 / (wide * 2.2) + 7);
    const crack = 1 - smooth(0.02, 0.2, Math.abs(n1 - 0.5)), fine = 1 - smooth(0, 0.16, Math.abs(n2 - 0.5));
    const flute = (fbm(f, across / 58 + seed * 5, run2 / 260, 2) - 0.5) * R * 0.3;
    const z = lift[i] + (lift[i + 1] - lift[i]) * t + R * 0.6 * Math.sqrt(1 - d * d) + (flute - crack * 8 - fine * 2.6) * k;
    const j = py * w + px, was = height[j];
    const mixed = was < -40 ? z : Math.max(was, z) + Math.max(0, blend - Math.abs(was - z)) ** 2 / (blend * 4);
    if (z > was) { along[j] = Math.atan2(uy, ux); }
    M.crack[j] = z > was ? Math.max(crack, fine * 0.5) * k : M.crack[j];
    height[j] = mixed;
  }
}
const woodMap = (s, ox, oy, width, height) => { const c = canvas(width, height, s), size = c.w * c.h; return { ...c, c, ox, oy, height: new Float32Array(size).fill(-60), along: new Float32Array(size).fill(Math.PI / 2), crack: new Float32Array(size) }; };

const inArch = (() => {
  const x0 = Math.min(...ARCH.map((q) => q[0])), x1 = Math.max(...ARCH.map((q) => q[0]));
  return (x, y) => {
    if (x < x0 || x > x1 || y < 440 || y > 706) return false;
    let odd = false;
    for (let i = 0, j = ARCH.length - 1; i < ARCH.length; j = i++) { const [a, b] = [ARCH[i], ARCH[j]]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd; }
    return odd;
  };
})();
const toArch = (x, y) => { let d = 999; for (const q of ARCH) d = Math.min(d, Math.hypot(x - q[0], y - q[1])); return d; };

/** Light, bark color and moss for a finished wood map. */
function shadeWood(M, { moss: mossy = 1, dapples = 1 } = {}) {
  const { c, w, h, s, height, crack, ox, oy } = M, f = barkNoise, L = lightRelief(height, w, h, s, { light: LIGHT, ao: 11, castLength: 100 });
  const mossDark = rgb('#4b6a33'), mossLight = rgb('#a5b34e');
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const j = py * w + px, i = j * 4, x = (px + 0.5) / s + ox, y = (py + 0.5) / s + oy;
    if (height[j] < -40) continue;
    const n1 = fbm(f, x / 70 + 7, y / 90, 4), n2 = fbm(f, x / 14, y / 14, 3);
    let a = mixc(rgb('#a78561'), rgb('#c4a884'), clamp(n1 * 1.8 - 0.4));
    a = mixc(a, rgb('#94897a'), smooth(0.48, 0.7, fbm(f, x / 44 + 60, y / 80, 3)) * 0.6);
    a = mixc(a, rgb('#5b4230'), crack[j] * 0.72);
    const low = smooth(420, 690, y), left = clamp(-L.nx[j]), up = clamp(-L.ny[j]);
    const m = smooth(0.42, 0.78, up * 0.85 + left * 0.22 + low * 0.2 + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.4 + 0.12) * mossy;
    a = mixc(a, mixc(mossDark, mossLight, clamp(n2 * 1.5 - 0.25)), m * 0.9);
    const dapple = 0.66 + 0.5 * smooth(0.4, 0.6, fbm(f, x / 110 + 30, y / 110, 3)) * dapples, crown = 0.4 + 0.6 * smooth(90, 340, y), glowLeft = smooth(0.1, 0.9, left) * 0.1;
    const col = lit(a, L.sun[j] * dapple * crown * 1.2, L.corner[j] ** 1.3 * (0.66 + 0.25 * up) * (0.75 + crown * 0.25), 0.045 * clamp(L.ny[j]) + glowLeft);
    // Deep cracks stay warm brown, never black
    for (let k = 0; k < 3; k++) c.p[i + k] = clamp(col[k] + [0.15, 0.115, 0.075][k] * smooth(0.36, 0, col[1]));
    c.p[i + 3] = 1;
  }
  return c;
}
/** A round little room: dim walls curving away, a sunlit floor with a nest of straw. */
const nestTop = (x) => 632 + ((x - NEST.x) / 90) ** 2 * 26;
function hollowInside(M) {
  const { c, w, s } = M, f = noise(141), tone = ramp('#33231c', '#432c22', '#65422b', '#a06a3c', '#e0aa60');
  for (let y = 440; y < 716; y += 1 / s) for (let x = 1000; x < 1290; x += 1 / s) {
    const px = Math.floor(x * s), py = Math.floor(y * s), i = (py * w + px) * 4;
    if (M.lip[py * w + px] || !inArch(x, y)) continue;
    const edge = toArch(x, y) - 24, u = (x - 1146) / 92, ring = Math.hypot(u, (y - 610) / 138), grain = fbm(f, Math.atan2(y - 640, x - 1146) * 5 + 20, ring * 3.4, 3) - 0.5;
    let t;
    if (y > nestTop(x) + (f(x / 9, 4) - 0.5) * 10) t = 0.5 + 0.34 * Math.exp(-(((x - 1118) / 60) ** 2)) - smooth(660, 700, y) * 0.2 + (fbm(f, x / 26, y / 5, 2) - 0.5) * 0.3;
    else {
      // Sun comes in from the right and lands on the left wall; the back stays dim
      const wall = smooth(0.62, 1.02, ring) * smooth(0.25, -0.75, u - (y - 600) / 420), warm = Math.exp(-(((x - 1132) / 74) ** 2) - ((y - 640) / 52) ** 2);
      t = 0.1 + grain * 0.2 + wall * 0.44 + warm * 0.34;
    }
    const col = tone(clamp(t - smooth(20, 0, edge) * smooth(1090, 1190, x + (600 - y) * 0.7) * 0.2));
    for (let k = 0; k < 3; k++) c.p[i + k] = col[k];
    c.p[i + 3] = 1;
  }
}
function oakTree(S) {
  const M = woodMap(S, 0, 0, W, H);
  const under = (x, y) => y > 698 - ((x - 1146) / 196) ** 2 * 62;
  addLimb(M, TRUNK, { onTrunk: false, seed: 1, stop: under });
  roots.forEach((q, i) => addLimb(M, curve(q), { seed: 2 + i, blend: 22 }));
  branches.forEach((q, i) => addLimb(M, curve(q), { seed: 8 + i, blend: 26 }));
  // Bark that healed in a thick, soft roll around the opening
  const before = Float32Array.from(M.height);
  for (let i = 0, y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++, i++) if (inArch(x / S, y / S)) M.height[i] = -30;
  addLimb(M, ARCH, { seed: 15, blend: 12, bark: 0.75 });
  M.lip = new Uint8Array(before.length);
  for (let i = 0; i < before.length; i++) M.lip[i] = M.height[i] > -29 ? 1 : 0;
  shadeWood(M);
  hollowInside(M);
  return M;
}

// ---------- the ground ----------
const between = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); }
  return pts.at(-1)[1];
};
const pathLine = (x) => between([[0, 776], [420, 758], [830, 764], [1150, 762], [1560, 752], [2000, 772]], x);
const pathHalf = (x) => between([[0, 46], [420, 52], [830, 64], [1150, 44], [1560, 36], [2000, 46]], x);
const groundNoise = noise(61);
/** How much sun reaches the ground, 0-1: a pool of light on the stage, shade below the oak. */
const sunAt = (x, y) => {
  const spots = smooth(0.4, 0.62, fbm(groundNoise, x / 150, y / 42, 3));
  const stage = Math.exp(-(((x - 900) / 700) ** 2) - ((y - 755) / 90) ** 2), low = 1 - smooth(800, 1000, y) * 0.75, meadow = smooth(660, 540, y) * 0.34;
  const shade = Math.exp(-(((x - 1060) / 330) ** 2) - ((y - 700) / 34) ** 2) * 0.62;
  return clamp((0.24 + spots * 0.6) * low + stage * 0.5 + meadow - shade);
};
const pathAt = (x, y) => {
  const edge = (fbm(groundNoise, x / 40 + 9, y / 18, 3) - 0.5) * 30;
  return 1 - smooth(-10, 9, Math.abs(y - pathLine(x)) - pathHalf(x) + edge);
};
const horizon = (x) => 486 + (fbm(groundNoise, x / 90, 40, 2) - 0.5) * 26;
const grassColor = ramp('#2f5232', '#4a7238', '#7f9a43', '#c4bd58', '#ecd47a');
const mist = rgb('#eee3ae');
const nearClue = (x, y, room = 0) => Object.values(CLUES).some((q) => x > q.x - room && x < q.x + q.width + room && y > q.y - room && y < q.y + q.height + room);

async function land() {
  const S = quick || 1.28, r = rng(611), f = groundNoise, c = canvas(W, H, S);
  fill(c, (x, y) => {
    const top = horizon(x);
    if (y < top) return null;
    let col = grassColor(0.1 + sunAt(x, y) * 0.62 + (fbm(f, x / 26, y / 10, 3) - 0.5) * 0.3);
    const way = pathAt(x, y);
    if (way > 0) col = mixc(col, lit(mixc(rgb('#b59668'), rgb('#cdb283'), fbm(f, x / 30, y / 7, 3)), sunAt(x, y) * 0.72 * (0.9 + (f(x / 5, y / 3) - 0.5) * 0.25), 0.62), way);
    return [...mixc(col, mist, (1 - smooth(486, 640, y)) * 0.58), smooth(top, top + 26, y)];
  });
  const painted = paintOver(c, { seed: 21, sizes: [40, 20, 9], flow: () => 0.02, jitter: 0.07, threshold: 0.06, impasto: 0.2, ragged: 0 });

  // Edge of the clearing: undergrowth and slender trees in the haze
  for (let i = 0; i < 64; i++) { const x = -20 + i * 33 + r() * 20, z = 17 + r() * 24; if (x > 900 && x < 1400) continue; foliage(painted, r, { x, y: horizon(x) + 8, rx: z * 1.7, ry: z, leaves: pale, size: 6, puffs: 4, density: 0.8 }); }
  for (const [x, base, thick, lean] of [[96, 600, 34, 12], [292, 552, 20, -8], [372, 530, 14, 12], [1716, 548, 18, 10], [1862, 590, 32, -14]]) {
    limb(painted, r, [[x, base], [x + lean * 0.3, base - 130], [x + lean, base - 270], [x + lean * 1.6, base - 460]], thick, barkFar, { flare: 0.7 });
    tuft(painted, r, x, base + 3, 15, 16, pale, 0.4);
  }
  for (const [x, y, rx, ry] of [[190, 24, 150, 70], [90, 130, 170, 110], [390, 90, 130, 80], [300, 180, 130, 84], [1720, 170, 130, 80], [1880, 120, 170, 110]]) foliage(painted, r, { x, y, rx, ry, leaves: ramp('#4d775a', '#658f63', '#86aa66', '#b0c274', '#d3d58c'), size: 9, puffs: 15, density: 0.7 });

  // Crown behind the branches, the tree, then sunlit leaves in front
  for (const [x, y, rx, ry] of [[1000, 40, 230, 90], [1330, 40, 230, 90], [720, 30, 200, 80], [1620, 20, 190, 74]]) foliage(painted, r, { x, y, rx, ry, leaves: oak, size: 12, puffs: 18, sun: 0.62 });
  const M = oakTree(S);
  for (const [x, y, rx, ry, a] of [[1130, 700, 760, 70, 0.6], [1000, 706, 620, 44, 0.5]]) dab(painted, tips.soft[0], x, y, rx, ry, 0, rgb('#22351f'), a);
  for (const q of roots) for (const [x, y, rad] of curve(q)) if (y > 610) dab(painted, tips.soft[0], x - 10, y + rad * 0.7, rad * 3.4, rad * 1.1, 0, rgb('#22351f'), 0.3);
  over(painted, paintOver(M.c, {
    seed: 33, sizes: [22, 11, 5.2], flow: (x, y) => M.along[Math.min(M.h - 1, Math.floor(y * S)) * M.w + Math.min(M.w - 1, Math.floor(x * S))], jitter: 0.07, threshold: 0.042, impasto: 0.26, ragged: 1.1,
    detail: (x, y) => smooth(560, 200, Math.hypot(x - 1146, y - 590))
  }));
  const straw = ramp('#5f4128', '#93683a', '#c99a54', '#f0cd84');
  for (let i = 0; i < 240; i++) {
    const k = i / 240, x = 1072 + r() * 144, y = nestTop(x) + 6 + k * 52 + r() * 8, side = r() < 0.5 ? 0 : Math.PI, len = 16 + r() * 22;
    const t = clamp(0.66 - Math.abs(x - 1122) / 170 - k * 0.12 + (r() - 0.5) * 0.5), room = side ? x - 1062 : 1226 - x;
    blade(painted, x, y, Math.min(len, room), 2.8, side + (r() - 0.5) * 0.7, straw(t), 0.9, (r() - 0.5) * 0.5);
  }

  for (const [x, y, len] of [[1032, 268, 110], [1058, 250, 150], [1290, 262, 96]]) vine(painted, r, x, y, len, oak, 0.5);
  const sunny = ramp('#28492f', '#3f6b38', '#6c9540', '#adbd50', '#eee07e');
  for (const [x, y, rx, ry, k] of [
    [960, 20, 170, 74, 0.9], [1180, -6, 200, 84, 0.9], [1420, 4, 180, 80, 1], [790, 30, 180, 74, 0.95], [420, 30, 140, 76, 1], [560, 70, 180, 84, 1], [1090, 62, 104, 48, 1], [1262, 66, 96, 44, 1.05],
    [900, 84, 90, 38, 1.05], [690, 116, 96, 44, 1.1], [1640, 60, 170, 74, 1.1], [1790, 20, 140, 74, 1], [1520, 92, 96, 42, 1.12], [1384, 58, 84, 40, 1.1]
  ]) foliage(painted, r, { x, y, rx, ry, leaves: sunny, size: 11.5, puffs: 18, sun: k });
  // Moss and grass along the backs of the roots
  for (const q of roots) for (const [x, y, rad] of curve(q)) if (y > 625 && !nearClue(x, y - rad, -8)) for (let i = 0; i < 2; i++) if (r() < 0.75) tuft(painted, r, x + (r() - 0.5) * 20, y - rad * (0.75 + r() * 0.2), 7 + r() * 8, 5, oak, 0.55, 0.4);

  for (const [x, y, z] of [[1660, 640, 46], [1790, 662, 66], [240, 640, 44]]) { dab(painted, tips.soft[0], x - 10, y + z * 0.5, z * 3.4, z * 0.7, 0, rgb('#22351f'), 0.5); foliage(painted, r, { x, y, rx: z * 1.25, ry: z * 0.8, leaves: oak, size: 8, puffs: 8 }); }

  // Grass, flowers and pebbles, from far to near
  const plants = [];
  for (let i = 0; i < 9500; i++) { const y = 540 + r() ** 0.8 * 570, x = r() * W; plants.push([y, x, 'grass']); }
  for (let i = 0; i < 120; i++) { const y = 610 + r() * 460, x = r() * W; plants.push([y, x, 'bloom']); }
  for (let i = 0; i < 150; i++) { const x = r() * W; plants.push([pathLine(x) + (r() - 0.5) * 2 * pathHalf(x), x, 'pebble']); }
  for (const q of roots) for (const [x, y, rad] of curve(q, 9)) if (y > 640) plants.push([y + rad * 0.92, x, 'edge']);
  for (let i = 0; i < 26; i++) plants.push([642 + r() * 36, 1306 + r() * 100, 'pocket']);
  for (let i = 0; i < 30; i++) plants.push([684 + r() * 36, 1376 + r() * 130, 'pocket']);
  for (const [x, y] of [[806, 708], [826, 715], [1600, 716]]) plants.push([y, x, 'mushroom']);
  for (const [x, y] of [[728, 690], [1560, 706], [180, 860], [1850, 850]]) plants.push([y, x, 'fern']);
  for (const [y, x, kind] of plants.sort((a, b) => a[0] - b[0])) {
    const near = clamp((y - 500) / 560), sun = sunAt(x, y), way = pathAt(x, y), wood = M.c.p[(Math.min(M.h - 1, Math.floor(y * S)) * M.w + Math.floor(x * S)) * 4 + 3] > 0.5, calm = Math.exp(-(((x - 1000) / 420) ** 2)) * smooth(810, 890, y);
    if (kind === 'grass' && !wood && way < 0.4 && r() > calm * 0.55) blade(painted, x, y, (9 + near * 26) * (0.6 + r() * 0.7), 1.5 + near * 2.8, -Math.PI / 2 + (r() - 0.45) * 0.9, mixc(grassColor(0.1 + sun * 0.62 + (r() - 0.4) * 0.3 * (1 - calm * 0.6)), mist, 0.5 * (1 - smooth(500, 640, y))), 0.85, (r() - 0.5) * 0.7);
    if (kind === 'edge') tuft(painted, r, x, y, 12 + r() * 9, 5, oak, 0.42 + sun * 0.25);
    if (kind === 'pocket') tuft(painted, r, x, y, 15 + r() * 8, 6, oak, 0.5 + sun * 0.2);
    if (kind === 'bloom' && !wood && way < 0.05 && calm < 0.35 && !nearClue(x, y, 26)) bloom(painted, r, x, y, 5 + near * 9);
    if (kind === 'pebble' && way > 0.3 && !nearClue(x, y, 4)) { const z = 3 + r() * 5; dab(painted, tips.soft[0], x - 2, y + z * 0.35, z * 3, z * 1.1, 0, rgb('#6b5236'), 0.5); dab(painted, pick(r, tips.leaf), x, y, z * 2, z * 1.1, 0.1, lit(rgb('#b5a78c'), 0.25 + sun * 0.5, 0.7), 0.95); dab(painted, pick(r, tips.leaf), x + z * 0.25, y - z * 0.2, z, z * 0.4, 0.1, rgb('#efe0b8'), 0.6 * sun); }
    if (kind === 'mushroom') mushroom(painted, r, x, y, 12);
    if (kind === 'fern') fern(painted, r, x, y, y > 800 ? 72 : 46, 7, oak, 0.44);
  }
  // Low sun through the crown; the corners rest in shade
  const beam = noise(77);
  glaze(painted, (x, y, v) => {
    const a = Math.atan2(y + 260, x - 1900), ray = smooth(0.5, 0.76, fbm(beam, a * 15, 3, 2)) * smooth(-0.1, 0.6, 1 - Math.hypot(x - 1000, y - 400) / 900);
    const edge = 1 - 0.3 * smooth(640, 1080, Math.hypot((x - 1030) * 0.86, (y - 560) * 1.25)), blaze = Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.7, (y - SUNSPOT.y) * 1.4) / 150) * 0.5;
    const dim = x > 1050 && x < 1240 && inArch(x, y) ? smooth(32, 18, toArch(x, y)) : 1;
    return mixc(v, rgb('#fff0bd'), dim * clamp(ray * 0.24 * (1 - smooth(480, 660, y)) + blaze)).map((q, k) => q * (k === 2 ? edge ** 0.7 : edge));
  });
  await save(painted, 'land.webp');
}

// ---------- the root in front of the hollow ----------
async function rootFront() {
  const S = quick || 1.5, { x: ox, y: oy, width, height } = ROOT_BOX, M = woodMap(S, ox, oy, width, height), r = rng(651);
  addLimb(M, curve(FRONT_ROOT), { onTrunk: false, seed: 21, bark: 0.8 });
  shadeWood(M, { dapples: 1.2 });
  const c = canvas(width, height, S);
  for (const [x, y, rad] of curve(FRONT_ROOT)) dab(c, tips.soft[0], x - ox - 6, y - oy + rad * 0.95, rad * 2.6, rad * 0.8, 0, rgb('#2b2f1c'), 0.3);
  over(c, paintOver(M.c, { seed: 35, sizes: [16, 8, 4], flow: () => 0, jitter: 0.07, threshold: 0.035, impasto: 0.26, ragged: 1.4 }));
  const pts = curve(FRONT_ROOT, 6);
  for (const [x, y, rad] of pts) if (r() < 0.5) tuft(c, r, x - ox, y - oy - rad * 0.8, 6 + r() * 6, 5, oak, 0.62, 0.4);
  for (const [x, y, rad] of pts) tuft(c, r, x - ox + r() * 8, y - oy + rad * 0.95, 13 + r() * 12, 6, oak, 0.45 + r() * 0.16);
  for (const [x, len] of [[1000, 26], [1026, 24], [1262, 26], [1290, 22]]) tuft(c, r, x - ox, 724 - oy, len, 10, oak, 0.52);
  await save(c, 'rootFront.png', { palette: true, quality: 92, dither: 0.7 });
}

// ---------- the three clues, and their larger pictures ----------
/** One paw print pressed into soft earth, walking towards `turn`. */
function pawPrint(c, x, y, size, turn, flat, strength = 1) {
  const pads = [[-0.1, 0, 0.6, 0.62], [0.62, -0.6, 0.26, 0.24], [0.9, -0.21, 0.28, 0.22], [0.9, 0.23, 0.28, 0.22], [0.6, 0.62, 0.26, 0.24]], cos = Math.cos(turn), sin = Math.sin(turn), f = noise(Math.round(x + y * 7));
  const depth = (px, py) => {
    const qx = (px - x) / size, qy = (py - y) / size / flat, u = qx * cos + qy * sin, v = qy * cos - qx * sin;
    let d = 9;
    for (const [a, b, rx, ry] of pads) d = Math.min(d, (Math.hypot((u - a) / rx, (v - b) / ry) - 1) * Math.min(rx, ry));
    return (d + (f(px / size * 3, py / size * 3) - 0.5) * 0.08) * size;
  };
  const e = size * 0.13;
  fill(c, (px, py) => {
    const d = depth(px, py);
    if (d > e * 1.6) return null;
    const wall = smooth(-e * 0.6, e * 0.8, depth(px + e * 1.1, py - e)), far2 = smooth(-e * 0.6, e * 0.8, depth(px - e * 1.1, py + e));
    if (d > 0) return [0.98, 0.86, 0.62, 0.62 * strength * smooth(e * 1.6, 0, d) * smooth(e * 0.8, -e * 1.2, depth(px + e * 1.5, py - e * 1.5))];
    const col = mixc(mixc(rgb('#7d5533'), rgb('#4b2f1e'), wall), rgb('#a8794a'), far2 * 0.6);
    return [...col, strength * 0.94 * smooth(0, -e * 0.5, d)];
  }, [x - size * 1.6, y - size * 1.6, size * 3.2, size * 3.2]);
}
/** Flat crystal faces, each with its own light, soft veins inside and bright edges. */
function chip(c, faces, seed) {
  const cool = ramp('#23488f', '#3a78c8', '#74b8ec', '#c4ecfb', '#ffffff'), f = noise(seed);
  for (const { pts, lum } of faces) {
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const area = pts.reduce((sum, a, i) => { const b = pts[(i + 1) % pts.length]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0), way = Math.sign(area);
    fill(c, (x, y) => {
      let d = 99;
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); d = Math.min(d, (way * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]))) / len); });
      if (d < -0.5) return null;
      const vein = (fbm(f, x / 16 + lum * 40, y / 26, 3) - 0.5) * 0.2, inner = smooth(0.2, 1, (y - y0) / (y1 - y0)) * 0.26;
      // Clear stone: slanting bands of light inside, and a glow that gathers low down
      const band = smooth(0.62, 0.74, f((x + y * 0.55) / 13 + lum * 9, 3)) * 0.16;
      return [...cool(clamp(lum + vein + inner + band + smooth(2.4, 0, d) * 0.22)), smooth(-0.5, 0.5, d)];
    }, [x0 - 2, y0 - 2, Math.max(...xs) - x0 + 4, y1 - y0 + 4]);
  }
}
const chipFaces = (map) => [
  [[[18, 92], [11, 73], [23, 58], [26, 93]], 0.34], [[[26, 93], [23, 58], [37, 70], [36, 92]], 0.66],
  [[[92, 92], [89, 78], [101, 64], [100, 93]], 0.36], [[[100, 93], [101, 64], [113, 78], [109, 91]], 0.7],
  [[[40, 90], [32, 52], [57, 40], [62, 92]], 0.32], [[[62, 92], [57, 40], [80, 26], [91, 60], [82, 90]], 0.56],
  [[[32, 52], [54, 12], [57, 40]], 0.55], [[[54, 12], [80, 26], [57, 40]], 0.86]
].map(([pts, lum]) => ({ pts: pts.map(map), lum }));
const glint = (c, x, y, z) => { dab(c, tips.soft[0], x, y, z * 1.6, z * 1.6, 0, [1, 1, 1], 0.7); for (let i = 0; i < 4; i++) blade(c, x, y, z * (i % 2 ? 1.5 : 1.1), z * 0.24, (i * Math.PI) / 2, [1, 1, 1], 0.95); };
function berry(c, x, y, z, seed, shadow = true) {
  const red = ramp('#5c1420', '#a81f2b', '#db3a34', '#f77b5c', '#ffd2b0'), f = noise(seed);
  if (shadow) dab(c, tips.soft[0], x - z * 0.45, y + z * 0.8, z * 3, z * 1.1, 0, rgb('#1f2a18'), 0.8); if (shadow) dab(c, tips.soft[0], x - z * 0.15, y + z * 0.9, z * 2, z * 0.7, 0, rgb('#1f2a18'), 0.8);
  fill(c, (px, py) => {
    const u = (px - x) / z, v = (py - y) / z / 0.95, d = Math.hypot(u, v) + (f(px / z * 1.5, py / z * 1.5) - 0.5) * 0.1;
    if (d > 1.05) return null;
    const k = Math.sqrt(Math.max(0, 1 - d * d)), sun = u * 0.6 - v * 0.56 + k * 0.57, shine = smooth(0.8, 1, u * 0.42 - v * 0.46 + k * 0.78) ** 2;
    const bounce = smooth(0.4, 1, v * 0.7 - u * 0.5) * 0.16, star = smooth(0.24, 0.1, Math.hypot(u + 0.34, v - 0.4) * (1 + 0.35 * Math.cos(Math.atan2(v - 0.4, u + 0.34) * 5))) * 0.26;
    return [...red(clamp(0.2 + Math.max(0, sun) * 0.42 + bounce + shine * 0.5 - star + (fbm(f, px / z * 3, py / z * 3, 2) - 0.5) * 0.14)), smooth(1.03, 0.95, d)];
  }, [x - z * 1.2, y - z * 1.2, z * 2.4, z * 2.4]);
}
/** A small oval leaf with a middle rib, side veins and a sunlit half. */
function sprigLeaf(c, x, y, len, a) {
  const cos = Math.cos(a), sin = Math.sin(a), f = noise(Math.round(x * 3 + y));
  fill(c, (px, py) => {
    const u = ((px - x) * cos + (py - y) * sin) / len, v = ((py - y) * cos - (px - x) * sin) / len + 0.1 * (u - u * u);
    if (u < 0 || u > 1) return null;
    const half = 0.27 * Math.sin(Math.PI * u ** 0.75) ** 0.85 + Math.abs(((u * 9) % 1) - 0.5) * 0.02, q = Math.abs(v) / Math.max(half, 0.001);
    if (q > 1.05) return null;
    const side = (v * -Math.sign(cos || 1)) > 0 ? 0.2 : -0.06, rib = smooth(0.022, 0.006, Math.abs(v)) * 0.4, vein = smooth(0.1, 0.02, Math.abs((((u - Math.abs(v) * 0.9) * 6) % 1) - 0.5)) * 0.1;
    return [...oak(clamp(0.42 + side + rib + vein - q * 0.08 + (fbm(f, u * 9, v * 14, 2) - 0.5) * 0.25)), smooth(1.04, 0.92, q)];
  }, [x - len * 1.1, y - len * 1.1, len * 2.2, len * 2.2]);
}
const stem = (c, x, y, x2, y2, wide) => {
  for (let t = 0; t <= 1; t += 0.012) { const bow = Math.sin(t * Math.PI) * wide * 0.8, px = x + (x2 - x) * t, py = y + (y2 - y) * t - bow; for (const [o, k] of [[0, '#5d4a2b'], [-0.22, '#97814a']]) dab(c, tips.soft[0], px + wide * 0.1, py + o * wide, wide * (k === '#5d4a2b' ? 2 : 1), wide * (k === '#5d4a2b' ? 2 : 0.8), 0, rgb(k), 0.45); }
};

const crisp = { jitter: 0.04, threshold: 0.03, impasto: 0.16, length: 3, ragged: 0 };
async function clues() {
  const S = quick ? 1.5 : 2, png = { palette: true, quality: 94, dither: 0.6 }, sheet = (q) => canvas(q.width, q.height, S);
  // Five prints leading to the oak
  const prints = sheet(CLUES.footprints);
  for (const [x, y, k] of [[24, 70, 1.04], [58, 42, 1], [92, 64, 0.98], [126, 34, 0.94], [160, 52, 0.9]]) pawPrint(prints, x, y, 19 * k, -0.2, 0.66);
  await save(prints, 'footprints.png', png);
  // Crystal, half hidden by grass
  const r = rng(671), stone = sheet(CLUES.crystalChip), hard = sheet(CLUES.crystalChip);
  dab(stone, tips.soft[0], 79, 56, 136, 108, 0, rgb('#a5e0fb'), 0.6); dab(stone, tips.soft[0], 72, 94, 116, 20, 0, rgb('#1c3350'), 0.6);
  chip(hard, chipFaces(([x, y]) => [x + 14, y]), 672);
  over(stone, paintOver(hard, { ...crisp, seed: 673, sizes: [7, 3.5, 1.8], flow: () => 1.3 })); over(stone, hard, 0.6);
  glint(stone, 87, 27, 9);
  for (const [x, len] of [[16, 17], [26, 22], [34, 34], [46, 24], [58, 20], [70, 26], [82, 36], [92, 25], [102, 24], [110, 16]]) tuft(stone, r, x + 14, 103 + r() * 6, len, 8, oak, 0.56);
  await save(stone, 'crystalChip.png', png);
  // Berries that rolled from their twig
  const red = sheet(CLUES.berryTrail);
  stem(red, 18, 26, 62, 42, 3.4); sprigLeaf(red, 32, 30, 34, -0.5); sprigLeaf(red, 26, 32, 30, 1.3);
  [[33, 40, 12.5], [55, 30, 11], [54, 52, 12], [79, 47, 10.5], [97, 64, 12], [117, 57, 10]].forEach(([x, y, z], i) => berry(red, x + 10, y + 12, z, 680 + i));
  for (const [x, y] of [[22, 60], [36, 60], [47, 70], [63, 70], [78, 68], [92, 82], [106, 82], [120, 74]]) tuft(red, r, x + 10, y + 12, 11, 5, oak, 0.6);
  await save(red, 'berryTrail.png', png);

  // The same three for the "found it" row, large and clear, at three screen sizes
  const icon = async (name, paint) => {
    const c = canvas(200, 200, 3); paint(c);
    const raw = await sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).png().toBuffer();
    await Promise.all([1, 2, 3].map((k) => sharp(raw).resize(200 * k, 200 * k).png({ compressionLevel: 9, ...png }).toFile(path.join(out, `${name}${k > 1 ? `@${k}x` : ''}.png`))));
  };
  await icon('footprintsIcon', (c) => {
    // A soft breath of sand keeps the prints readable on a dark card too
    for (const [x, y, z] of [[70, 140, 128], [90, 60, 116], [146, 108, 116]]) dab(c, tips.soft[0], x, y, z, z, 0, rgb('#e6c88f'), 0.85);
    for (const [x, y, z] of [[62, 146, 43], [72, 58, 40], [140, 96, 40]]) pawPrint(c, x, y, z, -0.62, 0.95);
  });
  await icon('crystalChipIcon', (c) => {
    const face = canvas(200, 200, 3);
    dab(c, tips.soft[0], 100, 100, 200, 196, 0, rgb('#a5e0fb'), 0.6);
    chip(face, chipFaces(([x, y]) => [(x - 62) * 1.7 + 100, (y - 53) * 1.95 + 102]), 672);
    over(c, paintOver(face, { ...crisp, seed: 694, sizes: [10, 5, 2.5], flow: () => 1.3 })); over(c, face, 0.6);
    glint(c, 124, 56, 15);
  });
  await icon('berryTrailIcon', (c) => {
    sprigLeaf(c, 98, 66, 82, -0.32); sprigLeaf(c, 84, 60, 66, 3.5); sprigLeaf(c, 96, 58, 50, -1.75);
    stem(c, 94, 60, 68, 104, 5); stem(c, 96, 60, 130, 100, 5); stem(c, 95, 58, 98, 132, 5);
    [[66, 122, 33], [130, 118, 34], [98, 152, 32]].forEach(([x, y, z], i) => berry(c, x, y, z, 695 + i, false));
  });
}

// ---------- foreground ----------
async function foreground() {
  const c = canvas(W, H, quick ? 0.5 : 0.7), r = rng(711), dark = ramp('#14291f', '#1f3d29', '#37592f', '#6a8238', '#a9a94e');
  for (const [x, y, rx, ry] of [[-30, 10, 170, 120], [2040, 0, 190, 90]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 10, density: 0.8 });
  for (const [x, y, len] of [[50, 1140, 230], [220, 1160, 150], [1950, 1130, 260], [1770, 1160, 150]]) fern(c, r, x, y, len, 7, dark, 0.38);
  for (const [x, y, rx, ry] of [[-20, 1060, 150, 90], [2020, 1080, 140, 80]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 8, density: 0.8 });
  await save(blurred(c, 2.6), 'foreground.webp', { quality: 70, alphaQuality: 70 });
}

// ---------- layout and previews ----------
const whole = { x: 0, y: 0, width: W, height: H };
const layout = {
  world: { width: W, height: H },
  layers: { far: whole, land: whole, foreground: whole },
  hollow: { ...HOLLOW, glow: NEST },
  rootFront: ROOT_BOX,
  clues: Object.fromEntries(Object.entries(CLUES).map(([k, q]) => [k, { ...q, center: { x: q.x + q.width / 2, y: q.y + q.height / 2 }, tapRadius: 60, icon: `${k}Icon` }])),
  icons: { width: 200, height: 200 },
  standing: { mia: { x: 545, y: 715 }, oliver: { x: 1010, y: 735 }, oliverPeek: { x: 1140, y: 704 } },
  drawOrder: ['far', 'land', 'oliver (peeking)', 'rootFront', 'clues', 'characters (standing)', 'foreground'],
  sun: SUNSPOT
};
const art = path.join(import.meta.dirname, '../../art-drafts/cast');
/** Puts a character together from its finished parts, standing still. */
async function person(name, size, order) {
  const parts = JSON.parse(await readFile(path.join(art, 'layout.json'), 'utf8'))[name];
  const pieces = await Promise.all(order.map(async (part) => ({ input: await readFile(path.join(art, `${name}${part[0].toUpperCase()}${part.slice(1)}.png`)), left: Math.round(parts[part].x * 1.5), top: Math.round(parts[part].y * 1.5) })));
  return sharp({ create: { width: size[0] * 1.5, height: size[1] * 1.5, channels: 4, background: '#0000' } }).composite(pieces).png().toBuffer();
}
async function preview() {
  const K = 1.28, at = async (file, b) => ({ input: await sharp(typeof file === 'string' ? path.join(out, file) : file).resize(Math.round(b.width * K), Math.round(b.height * K), { fit: 'fill' }).png().toBuffer(), left: Math.round(b.x * K), top: Math.round(b.y * K) });
  const stand = async (name, size, order, foot, scale, spot) => {
    const depth = Math.min(1.05, Math.max(0.78, 0.8 + ((spot.y - 575) / 140) * 0.2)), k = scale * depth;
    const shadow = canvas(140, 32, 1); fill(shadow, (x, y) => [0.13, 0.17, 0.1, 0.55 * smooth(1, 0.1, Math.hypot((x - 70) / 66, (y - 16) / 15))]);
    return [await at(await sharp(bytes(shadow), { raw: { width: 140, height: 32, channels: 4 } }).png().toBuffer(), { x: spot.x - 70, y: spot.y - 16, width: 140, height: 32 }),
      await at(await person(name, size, order), { x: spot.x - foot[0] * k, y: spot.y - foot[1] * k, width: size[0] * k, height: size[1] * k })];
  };
  const mia = await stand('mia', [400, 640], ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], [200, 616], 0.54, layout.standing.mia);
  const oliver = (spot) => stand('oliver', [300, 420], ['armBack', 'legBack', 'legFront', 'body', 'earBack', 'earFront', 'head', 'smile', 'armFront'], [150, 400], 0.5, spot);
  const land2 = await at('land.webp', whole), front = await at('foreground.webp', whole), root = await at('rootFront.png', ROOT_BOX);
  const world = async (middle) => {
    const base = await sharp(path.join(out, 'far.jpg')).resize(W * K, H * K).composite([land2, ...middle, front]).png().toBuffer();
    return (w, h, name) => sharp(base).extract({ left: Math.round((1000 - w / 2) * K), top: Math.round((450 - h / 2) * K), width: Math.round(w * K), height: Math.round(h * K) }).resize(w, h).png().toFile(path.join(out, name));
  };
  await writeFile(path.join(out, 'layout.json'), JSON.stringify(layout, null, 2) + '\n');
  const meet = await world([(await oliver(layout.standing.oliverPeek))[1], root, ...mia]);
  await meet(1950, 900, 'preview-meet.png');
  const find = await world([root, ...await Promise.all(Object.entries(CLUES).map(([k, q]) => at(`${k}.png`, q))), ...mia, ...await oliver(layout.standing.oliver)]);
  await find(1950, 900, 'preview-find.png'); await find(1200, 900, 'preview-tablet.png');
}

// ---------- run ----------
const layers = { land, far, rootFront, clues, foreground };
const only = process.argv[2];
await mkdir(out, { recursive: true });
if (only) {
  for (const [name, paint] of Object.entries({ ...layers, preview })) if (name.startsWith(only)) { const t = Date.now(); await paint(); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)}s`); }
} else {
  // Land is the slow one, so it gets its own process beside the others
  const run = (name) => promisify(execFile)(process.execPath, [import.meta.filename, name]).then((q) => process.stdout.write(q.stdout));
  await Promise.all([run('land'), (async () => { for (const name of ['far', 'rootFront', 'clues', 'foreground']) await run(name); })()]);
  await run('preview');
}
