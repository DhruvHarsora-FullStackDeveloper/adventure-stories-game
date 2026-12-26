// The Magical Forest, scene 4: the river crossing, with the bridge and the stepping stones.
// Usage: node scripts/art/river.mjs [far|land|bridge|stones|flower|fish|foreground|preview]
// Without a name everything is painted, two layers at a time. SCALE=0.6 makes a quick sketch.
// The game walks on this picture: BANK, deckY, the bridge boxes and the stone line must not move.
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import {
  rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, blurred, blurField, over, fill, glaze, bytes, tips, dab, blade, pick,
  paintOver, lightRelief, addRock, foliage, insideDistance
} from './kit.mjs';

sharp.concurrency(2);
const out = path.join(import.meta.dirname, '../../art-drafts/river');
const W = 2000, H = 1100;
const quick = Number(process.env.SCALE) || 0;
const TAU = Math.PI * 2;

// ---------- where things are, in world units ----------
const SUNSPOT = { x: 1640, y: 150 };
const MOUTH = { x: 998, y: 392 }; // light where the river comes out of the forest
const LIGHT = [0.6, -0.56, 0.57];
/** The waterline: [y, left bank, right bank]. */
const BANK = [
  [426, 955, 1039], [450, 952, 1043], [474, 936, 1054], [498, 919, 1065], [522, 904, 1078], [546, 890, 1092], [570, 875, 1107], [594, 860, 1124], [618, 847, 1142], [642, 834, 1159],
  [666, 824, 1177], [690, 815, 1194], [714, 800, 1207], [738, 785, 1220], [762, 772, 1229], [786, 766, 1246], [810, 751, 1258], [834, 740, 1263], [858, 734, 1266], [882, 725, 1273],
  [906, 717, 1289], [930, 706, 1303], [954, 715, 1312], [978, 707, 1324], [1002, 680, 1338], [1026, 677, 1344], [1050, 683, 1343], [1074, 669, 1338], [1110, 658, 1364]
];
const bankAt = (y, side) => {
  const t = clamp((y - 426) / 24, 0, BANK.length - 1.001), i = Math.floor(t), a = BANK[i], b = BANK[i + 1];
  return a[side + 1] + (b[side + 1] - a[side + 1]) * clamp((y - a[0]) / (b[0] - a[0]));
};
/** How far a point is from the water: positive on land, negative in the river. */
const inland = (x, y) => (y < 424 ? 999 : x < 998 ? bankAt(y, 0) - x : x - bankAt(y, 1));
const depth = (y) => clamp((y - 400) / 700);
const deckY = (x) => 622 - 48 * Math.sin(((x - 770) / 430) * Math.PI);
const BRIDGE = { back: { x: 768.75, y: 489.0625, width: 439.84375, height: 192.1875 }, front: { x: 774.21875, y: 553.90625, width: 422.65625, height: 92.96875 } };
const FISH = { body: { x: 6, y: 8, width: 108, height: 52 } };
const FLOWER = { x: 426, y: 770, width: 88, height: 110 };
const SLOTS = [[795, 768, 'Sun'], [890, 750, 'Moon'], [985, 768, 'Sun'], [1080, 750, 'Moon'], [1175, 768, 'Sun']];

const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const SUN = [1.36, 1.13, 0.74], SKY = [0.46, 0.53, 0.6];
/** Color of a surface under warm sun and cool sky. */
const lit = (albedo, sun, shade, extra = 0) => albedo.map((v, k) => v * (SKY[k] * shade + SUN[k] * sun + extra));
const lum = (v) => v[0] * 0.3 + v[1] * 0.58 + v[2] * 0.12;
const bezier = ([a, b, d, e], t) => { const q = 1 - t; return [0, 1].map((k) => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * d[k] + t * t * t * e[k]); };
/** Soft and a little faded, the same as the forest entrance before the magic returns. */
const dullGrade = (v) => { const l = lum(v); return mixc(v, [l * 1.03, l * 1.01, l * 0.92], 0.16).map((q, k) => q * [1, 0.995, 0.99][k] + [0.01, 0.01, 0.012][k]); };

const save = async (c, name, options = {}) => {
  const img = sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }), file = path.join(out, name);
  if (name.endsWith('.jpg')) await img.flatten({ background: '#a9b89a' }).jpeg({ quality: 85, mozjpeg: true, ...options }).toFile(file);
  else if (name.endsWith('.webp')) await img.webp({ quality: 80, alphaQuality: 88, effort: 5, ...options }).toFile(file);
  else await img.png({ compressionLevel: 9, palette: true, quality: 95, dither: 0.7, ...options }).toFile(file);
};

// ---------- far: the forest where the river comes from ----------
async function far() {
  const c = canvas(W, H, quick || 1), r = rng(1201), f = noise(1202);
  const sky = ramp('#93bdb8', '#b7d0b8', '#e4dfb0', '#f5e4b2', '#eedca8');
  const glow = (x, y) => Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.8, y - SUNSPOT.y) / 340);
  const beyond = (x, y) => Math.exp(-(((x - MOUTH.x) / 170) ** 2) - (Math.max(0, y - MOUTH.y + 200) / 260) ** 2);
  fill(c, (x, y) => {
    const cloud = smooth(0.5, 0.75, fbm(f, x / 260, y / 80)) * 0.5;
    return mixc(mixc(sky(y / 470), rgb('#fff3d2'), cloud), rgb('#fffbe6'), clamp(glow(x, y) * 1.2 + beyond(x, y) * 0.55));
  });
  const rows = [
    { base: 366, tall: 240, color: '#a7c0a4', lightC: '#efe2b0', n: 42, fog: 0.44, gap: 0 },
    { base: 404, tall: 320, color: '#8fb193', lightC: '#e4dea0', n: 31, fog: 0.27, gap: 74 },
    { base: 440, tall: 420, color: '#699577', lightC: '#d0d38a', n: 21, fog: 0.12, gap: 150 }
  ];
  for (const [i, q] of rows.entries()) {
    const dark = rgb(q.color), light = rgb(q.lightC);
    for (let k = 0; k < q.n; k++) {
      let x = ((k + 0.5 + (r() - 0.5) * 0.8) / q.n) * (W + 200) - 100;
      if (Math.abs(x - MOUTH.x) < q.gap) x = MOUTH.x + Math.sign(x - MOUTH.x) * (q.gap + r() * 24); // trees part where the river runs
      const tall = q.tall * (r() < 0.35 ? 0.42 + r() * 0.25 : 0.8 + r() * 0.5), wid = q.tall * (0.034 + r() * 0.03), g = glow(x, 300);
      const lean = (r() - 0.5) * 0.08, trunk = mixc(mixc(dark, rgb('#6b6350'), 0.55), light, g * 0.4);
      for (let j = 0; j < 16; j++) {
        const t = j / 16, o = (r() - 0.5) * wid;
        dab(c, pick(r, tips.bristle), x + lean * tall * t + o, q.base + 20 - tall * 0.8 * t, tall * 0.14, wid * 0.55, -Math.PI / 2 + lean, mixc(trunk, light, clamp(o / wid + 0.2) * 0.6), 0.75);
      }
      const leaves = (t) => mixc(dark, light, clamp(t * 0.9 - 0.1 + g * 0.5));
      if (r() < 0.24) for (let j = 0; j < 420; j++) { // fir
        const t = r(), half = tall * 0.24 * t, o = (r() - 0.5) * 2;
        dab(c, pick(r, tips.bristle), x + o * half, q.base - tall * 1.15 + tall * t + Math.abs(o) * half * 0.35, tall * 0.085, tall * 0.035, (o < 0 ? Math.PI - 0.5 : 0.5) + (r() - 0.5) * 0.5, leaves(0.35 + o * 0.3 + (r() - 0.5) * 0.3), 0.8);
      } else for (let b = 0; b < 4; b++) {
        foliage(c, r, { x: x + (r() - 0.5) * tall * 0.4 + lean * tall, y: q.base - tall * (0.6 + r() * 0.35), rx: tall * (0.2 + r() * 0.1), ry: tall * (0.14 + r() * 0.06), leaves, size: 9 + i * 1.5, density: 0.7, puffs: 5 });
      }
    }
    for (let k = 0; k < 420; k++) { const x = r() * W, y = q.base + r() * 80; dab(c, pick(r, tips.bristle), x, y, 60, 18, (r() - 0.5) * 0.7, mixc(dark, light, r() * 0.35 + glow(x, y) * 0.5), 0.7, (r() - 0.5) * 0.3); }
    const mist = rgb('#f5e8c2');
    glaze(c, (x, y, v) => mixc(v, mist, clamp(q.fog * smooth(q.base - 210, q.base + 30, y) * (0.6 + 0.6 * fbm(f, x / 200, y / 70, 3)) + glow(x, y) * 0.45 + beyond(x, y) * 0.34)));
  }
  const done = paintOver(c, { seed: 12, sizes: [26, 14, 7], flow: (x, y) => (y < 260 ? 0.1 : -Math.PI / 2), jitter: 0.03, impasto: 0.12, threshold: 0.03, ragged: 0 });
  glaze(done, (x, y, v) => mixc(v, rgb('#f0e6bb'), 0.36 * smooth(190, 290, y) * (1 - smooth(440, 490, y))));
  // A last row of slender trees, painted crisply so the wood keeps its depth
  const slim = ramp('#86a893', '#a3bd9c', '#c6d2a4', '#e8e2b2'), stem = ramp('#8a9683', '#a9ab90', '#d3c8a0');
  for (let i = 0; i < 24; i++) {
    const x = 20 + i * 85 + (r() - 0.5) * 56, base = 440 + r() * 14, tall = 160 + r() * 130, thick = 8 + r() * 7;
    if (Math.abs(x - MOUTH.x) < 96) continue;
    for (let j = 0; j < 40; j++) { const t = r(), o = r() - 0.5; dab(done, pick(r, tips.bristle), x + o * thick * (1 + 0.6 * (1 - t) ** 6), base - t * tall * 0.86, 34, thick * 0.4, -Math.PI / 2, stem(clamp(0.4 + o * 0.9 + (r() - 0.5) * 0.3)), 0.8); }
    for (let j = 0; j < 4; j++) foliage(done, r, { x: x + (r() - 0.5) * 90, y: base - tall * (0.72 + r() * 0.42), rx: 42 + r() * 30, ry: 24 + r() * 15, leaves: slim, size: 6.5, density: 0.7, puffs: 7 });
  }
  for (let i = 0; i < 64; i++) { const x = r() * W, z = 13 + r() * 15; foliage(done, r, { x, y: (Math.abs(x - MOUTH.x) < 90 ? 414 : 420) + r() * 20, rx: z * 1.9, ry: z * (Math.abs(x - MOUTH.x) < 90 ? 0.6 : 1), leaves: slim, size: 5.5, density: 0.7, puffs: 5 }); }
  glaze(done, (x, y, v) => mixc(v, rgb('#f8ecc4'), clamp(glow(x, y) * 0.5 + beyond(x, y) * 0.44 + 0.1 * smooth(250, 430, y))));
  // Shafts of light falling from the upper right
  const beam = noise(1211), ray = (x, y) => {
    const a = Math.atan2(y + 160, x - 1860), d = Math.hypot(x - 1860, y + 160);
    return smooth(0.46, 0.74, fbm(beam, a * 11, 1, 2)) * smooth(150, 500, d) * (1 - smooth(1100, 2000, d));
  };
  await save(glaze(done, (x, y, v) => dullGrade(mixc(v, rgb('#f8f1d6'), ray(x, y) * 0.4))), 'far.jpg');
}

// ---------- ground ----------
const groundNoise = noise(1261);
// The path: the lane the friends walk along, its climb to the bridge, and worn earth by the stones
const PATHS = [
  [[-30, 737, 34], [300, 733, 33], [560, 737, 33], [656, 733, 31], [722, 704, 27], [776, 662, 22], [836, 626, 19]],
  [[2030, 737, 34], [1700, 728, 33], [1440, 737, 33], [1350, 733, 31], [1282, 704, 27], [1224, 662, 22], [1160, 626, 19]],
  [[640, 742, 28], [700, 751, 21], [772, 754, 14]],
  [[1360, 742, 28], [1296, 751, 21], [1232, 754, 14]]
];
const pathAt = (x, y) => {
  if (y < 590 || y > 800) return 0;
  const edge = (fbm(groundNoise, x / 40 + 9, y / 18, 3) - 0.5) * 24;
  let best = 99;
  for (const line of PATHS) for (let i = 1; i < line.length; i++) {
    const [ax, ay, aw] = line[i - 1], [bx, by, bw] = line[i], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
    best = Math.min(best, Math.hypot(x - ax - ex * t, y - ay - ey * t) - aw - (bw - aw) * t);
  }
  return 1 - smooth(-9, 7, best + edge);
};
const horizon = (x) => 432 + (fbm(groundNoise, x / 90, 40, 2) - 0.5) * 22 * smooth(60, 200, Math.abs(x - 998));
const sunAt = (x, y) => {
  const spots = smooth(0.4, 0.62, fbm(groundNoise, x / 150, y / 42, 3)), low = 1 - smooth(790, 1010, y) * 0.72;
  const stage = Math.exp(-(((Math.abs(x - 998) - 380) / 300) ** 2) - ((y - 722) / 70) ** 2), meadow = Math.exp(-(((x - 998) / 420) ** 2) - ((y - 560) / 80) ** 2);
  return clamp((0.2 + spots * 0.62) * low + stage * 0.54 + meadow * 0.34);
};
const grassColor = ramp('#2f5232', '#4a7238', '#7f9a43', '#c4bd58', '#ecd47a');
const oak = ramp('#1f3a2c', '#2f5534', '#4f7a3a', '#8aa345', '#d3cd6c'), pale = ramp('#5b8166', '#7ba071', '#a5bc7c', '#d9d796', '#f1e6ae'), mid = ramp('#35563c', '#4d7447', '#7c9a4e', '#bcc268', '#e6dc8a');
const barkNear = ramp('#33291f', '#54422f', '#7d6446', '#b08c5c', '#e0b87c'), barkFar = ramp('#6f7a66', '#8c8d70', '#b0a57d', '#dcc896'), barkMid = ramp('#4c4634', '#6d5f45', '#94805a', '#c6a873', '#e6c88f');

// ---------- plants, in single brush strokes ----------
/** A plain trunk or branch painted along a curve: shade on the left, sun on the right. */
function limb(c, r, pts, thick, colors, { strokes = 1, flare = 0.5 } = {}) {
  const width = (t) => thick * (1 - t * 0.55 + flare * Math.exp(-t * 14)), length = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
  const paint = (t, o, l, w, tone, a) => {
    const [x, y] = bezier(pts, t), [x2, y2] = bezier(pts, Math.min(1, t + 0.02)), dir = Math.atan2(y2 - y, x2 - x), half = width(t) / 2;
    dab(c, pick(r, tips.bristle), x - Math.sin(dir) * o * half, y + Math.cos(dir) * o * half, l, w, dir + (r() - 0.5) * 0.1 - o * Math.exp(-t * 14) * flare * 0.5, colors(tone), a, (r() - 0.5) * 0.12);
  };
  const steps = Math.ceil(length / (thick * 0.3));
  for (let i = 0; i <= steps; i++) for (const o of [-0.7, -0.25, 0.25, 0.7]) paint(i / steps, o, thick * 0.9, width(i / steps) * 0.42, 0.24 + o * 0.2, 1);
  const count = Math.round((length / thick) * 46 * strokes);
  for (let i = 0; i < count; i++) { const o = r() * 2 - 1, t = r(); paint(t, o * 0.94, thick * (0.25 + r() * 0.5), thick * (0.05 + r() * 0.09), clamp(0.3 + o * 0.36 + (r() - 0.5) * 0.42), 0.85); }
}
const tuft = (c, r, x, y, len, count, colors, sun, droop = 0, lean = 0) => {
  for (let i = 0; i < count; i++) {
    const side = r() * 2 - 1, l = len * (0.55 + r() * 0.6);
    blade(c, x + side * len * 0.45, y + r() * 3, l, 1.4 + len * 0.085, -Math.PI / 2 + side * 0.75 + lean, colors(clamp(sun + (r() - 0.45) * 0.45)), 0.92, side * (0.25 + droop) + lean * 0.4);
  }
};
function fern(c, r, x, y, len, count, colors, sun) {
  for (let i = 0; i < count; i++) {
    const side = (i / (count - 1)) * 2 - 1, dir = -Math.PI / 2 + side * 1.05, l = len * (0.8 + r() * 0.35), curl = side * 0.9;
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
const petalDull = [ramp('#6c637a', '#978ca3', '#c6bccb'), ramp('#7b7583', '#a8a1ab', '#d2cbcf')];
/** A closed grey-mauve forest flower. */
function bloom(c, r, x, y, z) {
  const petal = pick(r, petalDull), a = -Math.PI / 2 + (r() - 0.5) * 0.5, ux = Math.cos(a), uy = Math.sin(a);
  blade(c, x, y + z * 2.6, z * 2.7, z * 0.28, -Math.PI / 2 + (r() - 0.5) * 0.2, rgb('#4f7040'), 0.9, 0.1);
  dab(c, pick(r, tips.leaf), x + z * 0.6, y + z * 1.7, z * 1.5, z * 0.5, -0.7, rgb('#5f8244'), 0.9);
  for (const [o, tone, w] of [[-0.3, 0.2, 0.85], [0.32, 0.7, 0.85], [0, 0.5, 0.95]]) dab(c, pick(r, tips.leaf), x + ux * z * 0.45 - uy * o * z * 0.75, y + uy * z * 0.45 + ux * o * z * 0.75, z * 2, z * w, a - o * 0.7, petal(tone + (r() - 0.5) * 0.2), 0.97);
  for (const o of [-0.4, 0.4]) dab(c, pick(r, tips.leaf), x - ux * z * 0.3 - uy * o * z * 0.7, y - uy * z * 0.3 + ux * o * z * 0.7, z * 0.95, z * 0.42, a + o * 0.8, rgb('#5d7a4a'), 0.95);
}

// ---------- the banks: earth and stones along the water ----------
const stoneColors = ['#a89f8b', '#b9a88b', '#93988f', '#a59380', '#adA796', '#8b918a'].map((v) => rgb(v.toLowerCase()));
function banks(S) {
  const c = canvas(W, H, S), { w, h } = c, size = w * h, height = new Float32Array(size).fill(-30), ids = new Int16Array(size), f = noise(1270), r = rng(1271);
  const x0 = Math.floor(560 * S), x1 = Math.ceil(1450 * S);
  /** Width of the earth between the grass and the water. */
  const ledge = (x, y) => 5 + depth(y) * 34 + (fbm(f, y / 34 + (x < 998 ? 0 : 60), 4, 3) - 0.5) * (8 + depth(y) * 34);
  for (let py = Math.floor(424 * S); py < h; py++) for (let px = x0; px < x1; px++) {
    const x = px / S, y = py / S, d = inland(x, y);
    if (d < 5 + 3 * depth(y) || d > ledge(x, y)) continue;
    const k = 0.35 + depth(y);
    height[py * w + px] = Math.min(1, d / ledge(x, y)) ** 0.7 * 15 * k + (fbm(f, x / 16, y / 11, 3) - 0.5) * 9 * k;
    ids[py * w + px] = 1;
  }
  const rocks = [];
  for (const side of [0, 1]) {
    const o = side ? 1 : -1;
    for (let y = 430; y < 1120;) {
      const k = 0.3 + depth(y) * 1.5, rx = (10 + r() ** 1.2 * 17) * k, ry = rx * (0.56 + r() * 0.18);
      rocks.push({ x: bankAt(y, side) + o * (rx * 0.97 + 2.6 - (r() - 0.5) * 5 * Math.min(1, k)), y, rx, ry, turn: (r() - 0.5) * 0.4, z: 4 * k, tall: ry * 0.85 });
      if (r() < 0.5) { const s = rx * (0.4 + r() * 0.3); rocks.push({ x: bankAt(y, side) + o * (rx * 1.9 + s * 0.6 + r() * 6 * k), y: y - s * 0.4, rx: s, ry: s * 0.66, turn: r(), z: 12 * k, tall: s * 0.6 }); }
      y += ry * (1.05 + r() * 0.5);
    }
  }
  rocks.sort((a, b) => a.y - b.y).forEach((q, i) => addRock(height, ids, w, h, S, { ...q, id: i + 2, seed: 1300 + i * 7 }));
  const L = lightRelief(height, w, h, S, { light: LIGHT, ao: 9, cast: 18, castLength: 60 });
  const mossDark = rgb('#4d6b34'), mossLight = rgb('#8a9648');
  for (let py = Math.floor(424 * S); py < h; py++) for (let px = x0; px < x1; px++) {
    const j = py * w + px, i = j * 4, x = px / S, y = py / S;
    if (!ids[j]) continue;
    const d = inland(x, y), k = 0.35 + depth(y), n1 = fbm(f, x / 50 + 7, y / 40, 4), n2 = fbm(f, x / 12, y / 12, 3), up = -L.ny[j];
    let a = ids[j] === 1 ? mixc(rgb('#6b5038'), rgb('#a98660'), clamp(n1 * 1.6 - 0.35 + (n2 - 0.5) * 0.7)) : mixc(stoneColors[(ids[j] * 7) % 6], rgb('#c4b494'), clamp(n1 * 1.4 - 0.5));
    const moss = smooth(0.52, 0.8, up * 0.6 + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.4 + smooth(8 * k, 34 * k, d) * 0.5);
    a = mixc(a, mixc(mossDark, mossLight, clamp(n2 * 1.5 - 0.25)), moss * 0.8);
    const wet = smooth(11 * k, 2, d) * smooth(0.25, -0.35, up); // dark, damp stone just above the water
    a = mixc(a, a.map((v, q) => v * [0.42, 0.52, 0.52][q]), wet * 0.85);
    const col = lit(a, L.sun[j] * (0.5 + sunAt(x, y) * 0.36), Math.max(0.42, L.corner[j] ** 1.4) * (0.72 + 0.2 * Math.max(0, up)), 0.03 + 0.06 * Math.max(0, L.ny[j]));
    c.p[i] = clamp(col[0]); c.p[i + 1] = clamp(col[1]); c.p[i + 2] = clamp(col[2]); c.p[i + 3] = 1;
  }
  const haze = rgb('#eee3ae');
  return { ledge, pic: glaze(c, (x, y, v) => mixc(v, haze, (1 - smooth(424, 580, y)) * 0.5)) };
}

// ---------- land ----------
async function land() {
  const S = quick || 1.28, r = rng(1301), c = canvas(W, H, S), f = groundNoise;
  fill(c, (x, y) => {
    const tight = x > 610 && x < 1410, top = tight ? 418 : horizon(x), d = inland(x, y); // the app's water starts at y 424: no gap above it
    if (y < top || d < 5 || (y < 424 && Math.abs(x - 998) < 44)) return null;
    const away = 1 - smooth(432, 610, y);
    let col = grassColor(0.1 + sunAt(x, y) * 0.62 + (fbm(f, x / 26, y / 10, 3) - 0.5) * 0.3 - 0.16 * smooth(60 * depth(y) + 10, 0, d));
    const way = pathAt(x, y);
    if (way > 0) col = mixc(col, lit(mixc(rgb('#b59668'), rgb('#cdb283'), fbm(f, x / 30, y / 7, 3)), sunAt(x, y) * 0.72 * (0.9 + (f(x / 5, y / 3) - 0.5) * 0.25), 0.62), way);
    return [...mixc(col, rgb('#eee3ae'), away * 0.62), smooth(top, top + (tight ? 6 : 20), y)];
  });
  const ground = paintOver(c, { seed: 23, sizes: [40, 20, 9], flow: () => 0.02, jitter: 0.07, threshold: 0.055, impasto: 0.2, ragged: 0 });

  // On the water: soft shade beside the banks, a thin broken line of light where water meets
  // stone, and mist where the river comes out of the forest
  const { pic, ledge } = banks(S), shore = paintOver(pic, { seed: 35, sizes: [16, 8, 4], flow: (x, y) => 0.3 + (f(x / 60, y / 60) - 0.5) * 2, jitter: 0.06, threshold: 0.036, impasto: 0.26, ragged: 1.2 });
  const painted = canvas(W, H, S), gap = insideDistance(Float32Array.from({ length: shore.w * shore.h }, (_, j) => 1 - shore.p[j * 4 + 3]), shore.w, shore.h, S);
  fill(painted, (x, y) => {
    const d = inland(x, y) > 4 ? 0 : gap[Math.floor(y * S) * shore.w + Math.floor(x * S)], k = 0.3 + depth(y);
    if (d > 60 || inland(x, y) > 40) return null;
    const reach = x > 998 ? 20 * k + 3 : 9 * k + 2, shade = 0.46 * Math.exp(-((Math.max(0, d) / reach) ** 2)) * smooth(424, 470, y);
    const foam = smooth(2.6 * k, 0, Math.abs(d - 2.4 * k - (f(x / 16, y / 9) - 0.5) * 4 * k)) * smooth(0.36, 0.62, f(x / 22 + 30, y / 13)) * 0.48;
    const a = shade + foam - shade * foam;
    return a < 0.005 ? null : [...mixc(rgb('#123f42'), rgb('#e9f2dd'), foam / a), a];
  }, [600, 424, 800, 676]);
  // A pale far shore, where the river turns out of sight
  for (let i = 0; i < 34; i++) { const z = 6 + r() * 7; foliage(painted, r, { x: 878 + i * 7 + r() * 5, y: 423 - z * 0.75 + r() * 3, rx: z * 1.9, ry: z * 0.8, leaves: ramp('#a9bf98', '#c6d0a2', '#e6dfae', '#f3e8bd'), size: 4.5, puffs: 4, density: 0.8 }); }
  // Its soft reflection breaks up the straight edge where the app's water begins
  fill(painted, (x, y) => { const reach = 5 + 17 * f(x / 7, 90); return [...mixc(rgb('#cfd2a2'), rgb('#f3e7bd'), smooth(0.3, 0.7, f(x / 11, 95))), 0.48 * smooth(424 + reach, 424 + reach * 0.4, y) * smooth(420, 424, y) * smooth(110, 60, Math.abs(x - 998))]; }, [880, 420, 236, 30]);
  over(painted, ground);
  for (const x of [872, 890, 908, 926, 1070, 1088, 1106, 1124]) foliage(painted, r, { x: x + r() * 8, y: 419 + r() * 5, rx: 15 + r() * 6, ry: 7 + r() * 3, leaves: ramp('#8fae8a', '#b3c597', '#dcdaa8', '#f1e6b8'), size: 4.8, puffs: 4, density: 0.9 });

  // Middle distance: undergrowth and slender trees in the haze
  for (let i = 0; i < 66; i++) { const x = -20 + i * 31 + r() * 20, z = 15 + r() * 22, room = Math.abs(x - 998) - 50; if (room > z * 1.7) foliage(painted, r, { x, y: horizon(x) + 5, rx: z * 1.7, ry: z, leaves: pale, size: 5.5, puffs: 4, density: 0.8 }); }
  for (const [x, base, thick, lean] of [[228, 500, 20, 10], [508, 486, 17, -12], [664, 498, 21, 16], [812, 466, 12, -10], [1192, 464, 12, 10], [1338, 492, 19, -14], [1478, 480, 15, 10], [1770, 506, 22, -12]]) {
    dab(painted, tips.soft[0], x - thick * 1.6, base + 2, thick * 8, thick * 0.9, 0, rgb('#4d6b45'), 0.4);
    limb(painted, r, [[x, base], [x + lean * 0.3, base - 120], [x + lean, base - 250], [x + lean * 1.6, base - 400]], thick, barkFar, { flare: 0.7 });
    tuft(painted, r, x, base + 3, 13, 14, pale, 0.4);
  }
  for (const [x, y, rx, ry] of [[190, 170, 150, 84], [300, 110, 130, 80], [480, 120, 128, 72], [590, 60, 130, 64], [676, 150, 118, 62], [744, 90, 96, 54], [812, 208, 62, 38], [836, 164, 60, 36], [1186, 206, 62, 38], [1168, 160, 60, 36], [1262, 96, 100, 52], [1336, 152, 120, 62], [1440, 60, 130, 66], [1500, 130, 128, 72], [1740, 140, 160, 90]]) foliage(painted, r, { x, y, rx, ry, leaves: pale, size: 8.5, puffs: 14, density: 0.7 });

  // Two trees halfway, rooted in the meadow on both sides
  for (const [x, base, thick, lean, seed] of [[366, 574, 44, 26, 1], [1652, 570, 46, -30, 2]]) {
    const g = rng(1310 + seed);
    dab(painted, tips.soft[0], x - 70, base + 4, 330, 34, 0, rgb('#26371f'), 0.5);
    limb(painted, g, [[x, base], [x - lean * 0.4, base - 150], [x + lean, base - 290], [x + lean * 0.6, base - 480]], thick, barkMid, { flare: 0.9 });
    limb(painted, g, [[x + lean * 0.5, base - 250], [x + 50, base - 320], [x + 84, base - 350], [x + 120, base - 430]], thick * 0.36, barkMid, { flare: 0.2 });
    limb(painted, g, [[x + lean * 0.4, base - 230], [x - 40, base - 300], [x - 76, base - 330], [x - 120, base - 420]], thick * 0.34, barkMid, { flare: 0.2 });
    for (let i = 0; i < 9; i++) tuft(painted, g, x + (g() - 0.5) * thick * 2.4, base + 5 + g() * 4, 17, 6, mid, 0.42);
    for (const [dx, y, rx, ry] of [[-70, 60, 150, 70], [80, 40, 160, 74], [-120, 140, 120, 56], [120, 134, 126, 56], [0, 110, 140, 60], [-60, 196, 92, 40], [70, 200, 96, 40]]) foliage(painted, g, { x: x + dx, y, rx, ry, leaves: mid, size: 10, puffs: 13 });
  }

  for (const [x, y, z, colors] of [[236, 598, 46, mid], [470, 548, 24, mid], [1546, 552, 30, mid], [1772, 606, 54, mid], [1500, 636, 30, oak]]) { dab(painted, tips.soft[0], x - 12, y + z * 0.55, z * 3.4, z * 0.7, 0, rgb('#22351f'), 0.5); foliage(painted, r, { x, y, rx: z * 1.3, ry: z * 0.8, leaves: colors, size: 8, puffs: 9 }); }
  // Great trees close to us frame the picture
  dab(painted, tips.soft[0], 40, 672, 420, 60, 0, rgb('#22351f'), 0.6);
  limb(painted, r, [[92, 676], [104, 480], [66, 260], [96, -40]], 112, barkNear, { flare: 1, strokes: 1.4 });
  limb(painted, r, [[96, 300], [180, 220], [250, 170], [310, 60]], 38, barkNear, { flare: 0.2 });
  dab(painted, tips.soft[0], 1880, 676, 460, 64, 0, rgb('#22351f'), 0.6);
  limb(painted, r, [[1912, 680], [1894, 480], [1936, 270], [1904, -40]], 116, barkNear, { flare: 0.75, strokes: 1.4 });
  limb(painted, r, [[1906, 320], [1826, 240], [1760, 190], [1690, 70]], 40, barkNear, { flare: 0.2 });
  for (const [x, y, rx, ry] of [[60, 50, 210, 104], [270, 20, 170, 80], [180, 140, 130, 62], [1940, 50, 210, 110], [1740, 24, 170, 80], [1810, 136, 124, 64]]) foliage(painted, r, { x, y, rx, ry, leaves: oak, size: 13, puffs: 20 });
  for (const [x, y, len] of [[250, 200, 70], [148, 196, 96], [1760, 196, 88], [1852, 196, 110], [1610, 236, 64], [420, 236, 60]]) vine(painted, r, x, y, len, oak, 0.48);

  // Shade under the bridge ends, then the banks
  for (const [x, y, len, wid] of [[800, 652, 120, 30], [1196, 652, 90, 26]]) dab(painted, tips.soft[0], x, y, len, wid, 0, rgb('#26371f'), 0.55);
  over(painted, shore);

  // Grass, flowers and pebbles, from far to near
  const plants = [], q = rng(1320), plan = (y, x, kind, extra = {}) => plants.push({ y, x, kind, ...extra });
  for (let i = 0; i < 9500; i++) plan(470 + q() ** 0.8 * 640, q() * W, 'grass');
  for (let i = 0; i < 150; i++) plan(560 + q() * 510, q() * W, 'bloom');
  for (const [cx, cy, sx, sy, count] of [[250, 668, 130, 12, 10], [620, 672, 90, 12, 8], [1400, 668, 110, 12, 10], [1700, 660, 100, 14, 9], [300, 812, 130, 26, 12], [1560, 806, 150, 24, 16], [566, 920, 26, 30, 7], [1476, 890, 46, 34, 9]]) for (let i = 0; i < count; i++) plan(cy + (q() + q() - 1) * sy * 1.6, cx + (q() + q() - 1) * sx * 1.3, 'bloom', { sure: true });
  for (let i = 0; i < 300; i++) plan(620 + q() * 160, q() * W, 'pebble');
  for (const side of [0, 1]) for (let y = 440; y < 1108; y += 3 + depth(y) * 5) for (let i = 0; i < 2; i++) { const o = side ? 1 : -1, x = bankAt(y, side); plan(y + 2, x + o * (ledge(x + o * 9, y) + (q() - 0.42) * 14 * (0.3 + depth(y))), 'edge', { side }); }
  for (const [x, y, len] of [[212, 694, 66], [1806, 700, 66], [150, 860, 76], [1850, 870, 80], [616, 990, 78], [1420, 1010, 80], [742, 640, 36], [1262, 640, 36]]) plan(y, x, 'fern', { len });
  for (const [x, y] of [[640, 930], [622, 950], [656, 906], [1376, 950], [1396, 972], [1352, 920]]) plan(y, x, 'reeds');
  plants.sort((a, b) => a.y - b.y);
  const ferns = plants.filter((p) => p.kind === 'fern');
  for (const { x, y, kind, sure, side, len } of plants) {
    const near = clamp((y - 440) / 640), sun = sunAt(x, y), way = pathAt(x, y), d = inland(x, y), brim = ledge(x, y), haze = 0.5 * (1 - smooth(440, 600, y));
    const solid = (Math.abs(x - 92) < 76 && y < 680) || (Math.abs(x - 1912) < 80 && y < 684) || ((Math.abs(x - 366) < 30 || Math.abs(x - 1652) < 32) && y < 578);
    const flower = Math.abs(x - 470) < 66 && y > 780 && y < 900;
    if (kind === 'grass' && !solid && way < 0.4 && d > brim * 0.85) blade(painted, x, y, (8 + near * 28) * (0.6 + r() * 0.7), 1.4 + near * 2.9, -Math.PI / 2 + (r() - 0.45) * 0.9, mixc(grassColor(0.1 + sun * 0.62 + (r() - 0.4) * 0.3), rgb('#eee3ae'), haze), 0.85, (r() - 0.5) * 0.7);
    if (kind === 'edge') { const o = side ? 1 : -1; const lush = smooth(0.36, 0.6, f(y / 30 + side * 40, 71)); if (way < 0.35 && r() < 0.25 + lush * 0.6) tuft(painted, r, x + o * (1 - lush) * 10 * near, y, (6 + near * 17) * (0.6 + lush * 0.6) + r() * 5, 5, (t) => mixc(oak(t), rgb('#dcd8a0'), haze), 0.36 + sun * 0.2 + lush * 0.08, 0.3, -o * 0.3); }
    if (kind === 'bloom' && !solid && !flower && !ferns.some((p) => Math.abs(p.x - x) < p.len * 0.9 && y < p.y + 24 && y > p.y - p.len) && way < 0.05 && d > brim + 14 && (sure || Math.abs(x - 610) > 110 || y > 700)) { const z = (4 + near * 8.5) * (0.85 + r() * 0.4); bloom(painted, r, x, y - z, z); }
    if (kind === 'pebble' && way > 0.35 && d > brim + 10) { const z = (3 + r() * 5) * (0.6 + near * 0.8); dab(painted, tips.soft[0], x - 2, y + z * 0.35, z * 3, z * 1.1, 0, rgb('#6b5236'), 0.5); dab(painted, pick(r, tips.leaf), x, y, z * 2, z * 1.1, 0.1, lit(rgb('#b5a78c'), 0.25 + sun * 0.5, 0.7), 0.95); dab(painted, pick(r, tips.leaf), x + z * 0.25, y - z * 0.2, z, z * 0.4, 0.1, rgb('#efe0b8'), 0.6 * sun); }
    if (kind === 'fern') fern(painted, r, x, y, len, 7, oak, 0.44);
    if (kind === 'reeds') for (let i = 0; i < 9; i++) { const l = 62 + r() * 50, a = -Math.PI / 2 + (r() - 0.5) * 0.36, px = x + (r() - 0.5) * 26; blade(painted, px, y, l, 6, a, oak(0.42 + r() * 0.4), 0.95, (r() - 0.5) * 0.25); if (i % 4 === 1) { dab(painted, tips.leaf[0], px + Math.cos(a) * l * 1.02, y + Math.sin(a) * l * 1.02, 30, 9, a, rgb('#6b4629'), 1); dab(painted, tips.leaf[1], px + Math.cos(a) * l * 1.02 + 2, y + Math.sin(a) * l * 1.02, 22, 3.4, a, rgb('#b48350'), 0.8); } }
  }
  // Low sun from the upper right; the corners rest in shade
  const beam = noise(77), ray = (x, y) => smooth(0.52, 0.78, fbm(beam, Math.atan2(y + 260, x - 1880) * 15, 3, 2)) * smooth(-0.1, 0.6, 1 - Math.hypot(x - 1000, y - 400) / 860) * (1 - smooth(500, 700, y));
  const frame = (x, y) => 1 - 0.3 * smooth(620, 1080, Math.hypot((x - 1000) * 0.86, (y - 560) * 1.25)), blaze = (x, y) => Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.7, (y - SUNSPOT.y) * 1.5) / 160);
  glaze(painted, (x, y, v) => { const e = frame(x, y); return dullGrade(mixc(v, rgb('#f6eecb'), clamp(ray(x, y) * 0.16 + blaze(x, y) * 0.24))).map((k, i) => k * (i === 2 ? e ** 0.7 : e)); });
  await save(painted, 'land.webp');
}

// ---------- the bridge ----------
const POSTS = [782, 884, 985, 1086, 1188];
const plankWood = [ramp('#4e3523', '#8a633f', '#c0925e', '#ecc68c'), ramp('#503c2b', '#8f7150', '#c4a277', '#ead0a0'), ramp('#4a2f1f', '#7f5735', '#b38150', '#e3b478')];
const ropeColor = ramp('#59422a', '#94744a', '#cfae76', '#f3dca8'), postWood = ramp('#3f2b1d', '#6f4d31', '#a87c4e', '#dcb27a', '#f0d09c');
/** Posts and ropes. `dy` moves them to the back or the front edge; `k` is their height. */
function rail(c, box, f, dy, k) {
  for (let i = 0; i < POSTS.length - 1; i++) for (const lift of [52, 28]) {
    const a = POSTS[i], b = POSTS[i + 1], ya = deckY(a) + dy - lift * k, yb = deckY(b) + dy - lift * k, sag = 13, half = 3.5;
    fill(c, (wx, wy) => {
      const x = wx + box.x, y = wy + box.y, t = (x - a) / (b - a);
      if (t < 0 || t > 1) return null;
      const line = ya + (yb - ya) * t + sag * 2 * t * (1 - t), slope = (yb - ya + sag * 2 * (1 - 2 * t)) / (b - a), v = ((y - line) / Math.hypot(1, slope)) / half;
      if (Math.abs(v) > 1.15) return null;
      const twist = Math.sin((x * 0.86 + v * 2.1) * 1.05), round = Math.sqrt(Math.max(0, 1 - v * v * 0.8));
      return [...ropeColor(clamp(0.12 + round * 0.34 - v * 0.3 + twist * 0.2 + (f(x / 3, y / 3) - 0.5) * 0.2)), smooth(1.15, 0.85, Math.abs(v) - twist * 0.08)];
    }, [a - box.x, Math.min(ya, yb) - box.y - 8, b - a, Math.abs(ya - yb) + 30]);
  }
  POSTS.forEach((x0, i) => {
    const base = deckY(x0) + dy + 8, top = deckY(x0) + dy - 66 * k, half = 7.4;
    fill(c, (wx, wy) => {
      const y = wy + box.y, x = wx + box.x - x0 - (fbm(f, wy / 22, i * 9, 2) - 0.5) * 2.4, v = x / (half * (0.93 + 0.07 * smooth(top, base, y))), cap = Math.sqrt(Math.max(0, 1 - v * v)) * 2.6;
      if (Math.abs(v) > 1 || y < top + 2.6 - cap || y > base + cap * 0.6) return null;
      const edge = smooth(1, 0.84, Math.abs(v));
      if (y < top + 2.6 + cap) return [...postWood(clamp(0.72 + v * 0.1 - 0.16 * Math.cos(Math.hypot(v, (y - top - 2.6) / 2.6) * 9))), edge];
      let tone = 0.36 + v * 0.36 - smooth(0.55, 1, v) * 0.16 + (fbm(f, v * 3 + i * 7, y / 30, 3) - 0.5) * 0.55 - smooth(top + 9, top + 4, y) * 0.1;
      const split = smooth(0.05, 0.015, Math.abs(v + 0.2 - (f(y / 30, i) - 0.5) * 0.7)) * smooth(top + 12, top + 26, y);
      tone -= split * 0.22;
      let col = postWood(clamp(tone));
      for (const lift of [52, 28]) { // the rope is wound around each post
        const u = (y - (deckY(x0) + dy - lift * k) - v * v * 1.4) / 5.6;
        if (Math.abs(u) < 1) { const turn = Math.abs(((u * 1.5 + 1.5) % 1) - 0.5) * 2; col = mixc(col, ropeColor(clamp(0.5 + v * 0.34 - turn * 0.42 + (f(x, y) - 0.5) * 0.2)), smooth(1, 0.86, Math.abs(u))); }
      }
      const moss = smooth(0.55, 0.75, fbm(f, x / 7 + i * 5, y / 11, 3) + smooth(base - 22, base, y) * 0.22 - v * 0.08);
      return [...mixc(col, mixc(rgb('#4d6b34'), rgb('#8f9a4a'), clamp(0.5 + v * 0.5)), moss * 0.7), edge];
    }, [x0 - 12 - box.x, top - 2 - box.y, 24, base - top + 8]);
  });
}
async function bridge() {
  const S = quick ? 1.28 : 2, f = noise(1401), r = rng(1402), b = BRIDGE.back, c = canvas(b.width, b.height, S);
  const boards = Array.from({ length: 23 }, () => ({ wood: pick(r, plankWood), tone: (r() - 0.5) * 0.24, up: (r() - 0.5) * 3, down: (r() - 0.5) * 2.6, seed: r() * 90, moss: r() ** 2 }));
  rail(c, b, f, -24, 0.9);
  const slopeAt = (x) => -48 * Math.cos(((x - 770) / 430) * Math.PI) * (Math.PI / 430);
  fill(c, (wx, wy) => {
    const x = wx + b.x, y = wy + b.y, m = slopeAt(clamp(x, 770, 1200)), n = 1 / Math.hypot(1, m), v = (y - deckY(clamp(x, 762, 1210))) * n;
    if (v < -21 || v > 29) return null;
    const u = x + v * m * n + v * 0.147 - 770, i = Math.floor(u / 19.6), g = u / 19.6 - i;
    if (i < 0 || i > 21) return null;
    const q = boards[i], sun = 1.04 + m * 0.7; // boards that face the sun, on the right, are brighter
    // The log that carries the boards, seen below their ends
    if (v > 17.6 + q.down * 0.4) {
      const t = (v - 22) / 5.6;
      if (Math.abs(t) > 1) return null;
      return [...postWood(clamp((0.34 - t * 0.26 + (fbm(f, u / 30, v / 3, 3) - 0.5) * 0.4) * sun - smooth(-0.4, -1, t) * 0.24)), smooth(1, 0.8, Math.abs(t))];
    }
    const gap = Math.min(g, 1 - g) * 19.6, top = -18 + q.up, front = 14 + q.down;
    if (v < top) return null;
    const cut = smooth(0.35, 1.3, gap - (f(v / 7, i * 3) - 0.5) * 0.7);
    if (cut <= 0.02) return [...rgb('#3a281b'), 0.96];
    let tone = 0.7 + q.tone + (fbm(f, g * 5 + q.seed, v / 26 + q.seed, 3) - 0.5) * 0.62 + (f(g * 16 + q.seed, v / 34) - 0.5) * 0.22 + (g - 0.5) * 0.12;
    tone += smooth(0.8, 0.93, g) * 0.14 - smooth(0.16, 0.04, g) * 0.16; // a bevel: sunny right edge, shady left edge
    const knot = Math.hypot((g - 0.35 - (q.seed % 1) * 0.3) * 19.6, (v + 14 - (q.seed % 26)) * 0.6) / 2.4;
    if (q.moss < 0.22) tone -= smooth(1.5, 0.6, knot) * 0.3 * (0.7 + 0.3 * Math.cos(knot * 7));
    tone -= smooth(-8, -18, v) * 0.1;
    let col = q.wood(clamp(tone * sun));
    if (v > front) col = q.wood(clamp((0.24 + q.tone * 0.5 + (f(g * 9 + q.seed, v / 2) - 0.5) * 0.3) * sun)); // sawn ends towards us
    else if (v > front - 1.8) col = mixc(col, q.wood(1), 0.45);
    for (const at of [-11, 8.5]) { const d = Math.hypot((g - 0.5) * 19.6, v - at); col = mixc(col, rgb('#4a3626'), smooth(1.7, 0.9, d) * 0.9); }
    // Shade that the front ropes and posts throw on the boards, down and to the left
    const post = Math.min(...POSTS.map((p) => Math.abs(x + 9 - p))), near = POSTS.findIndex((p, k) => x + 4 >= p && x + 4 <= POSTS[k + 1]);
    let dim = smooth(9, 5, post) * smooth(-22, -10, v) * 0.36;
    if (near >= 0) { const s = (x + 4 - POSTS[near]) / (POSTS[near + 1] - POSTS[near]); for (const lift of [52, 28]) dim = Math.max(dim, 0.36 * smooth(5, 1.5, Math.abs(y - 5 - (deckY(POSTS[near]) * (1 - s) + deckY(POSTS[near + 1]) * s + 20 - lift * 0.62 + 26 * s * (1 - s))))); }
    col = col.map((k, e) => k * (1 - dim * [1, 0.94, 0.84][e]));
    const moss = smooth(0.62, 0.78, fbm(f, u / 13, v / 9 + 30, 3) + smooth(6, 0, Math.min(v - top, 4 + front - v)) * 0.1 + q.moss * 0.12);
    col = mixc(col, mixc(rgb('#56713a'), rgb('#a0a653'), clamp(tone)), moss * 0.62);
    return [...mixc(rgb('#3a281b'), col, cut), smooth(top, top + 1, v)];
  });
  const done = paintOver(c, { seed: 41, sizes: [7, 3.4, 1.7], flow: () => -1.4, jitter: 0.05, threshold: 0.022, impasto: 0.16, length: 3.4, ragged: 0.5 });
  // Its shade on the water below, moving down into nothing
  const shade = canvas(b.width, b.height, S);
  fill(shade, (wx, wy) => {
    const x = wx + b.x, y = wy + b.y, mid = 661 - 32 * Math.sin(clamp((x - 790) / 390) * Math.PI), v = (y - mid) / 15;
    const a = 0.46 * Math.exp(-v * v * 1.4) * smooth(786, 818, x) * (1 - smooth(1150, 1184, x));
    return a < 0.004 ? null : [0.07, 0.2, 0.21, a * smooth(0, 5, b.height - wy)];
  });
  await save(over(shade, done), 'bridgeBack.png', { quality: 92 });
  const fb = BRIDGE.front, rope = canvas(fb.width, fb.height, S);
  rail(rope, fb, f, 20, 0.62);
  await save(paintOver(rope, { seed: 42, sizes: [6, 3, 1.6], flow: () => -1.5, jitter: 0.04, threshold: 0.02, impasto: 0.14, length: 3, ragged: 0.3 }), 'bridgeFront.png');
}

// ---------- stepping stones ----------
/** Distance to each picture on a stone, seen from the front: below 0 is inside. */
const marks = {
  Sun: (x, y) => {
    const a = Math.atan2(y, x), k = TAU / 8, t = Math.abs(((a + TAU + k / 2) % k) - k / 2), d = Math.hypot(x, y), along = d * Math.cos(t), side = d * Math.sin(t);
    return Math.min(d - 30, along > 32 ? Math.max(side - (66 - along) * 0.42, along - 63, 35 - along) : 9);
  },
  Moon: (x, y) => Math.max(Math.hypot(x + 4, y) - 53, 43 - Math.hypot(x - 21, y + 12)),
  Heart: (x, y) => {
    const s = 95, px = Math.abs(x) / s, py = (51 - y) / s;
    if (px + py > 1) return (Math.hypot(px - 0.25, py - 0.75) - Math.SQRT2 / 4) * s;
    const m = 0.5 * Math.max(px + py, 0);
    return Math.min(Math.hypot(px, py - 1), Math.hypot(px - m, py - m)) * Math.sign(px - py) * s;
  }
};
const paints = {
  Sun: { disc: ramp('#a34b10', '#d8761a', '#ee9a2a'), mark: ramp('#f7c332', '#ffe552', '#fff9bd') },
  Moon: { disc: ramp('#1d3f7c', '#2f62ab', '#4f8bd0'), mark: ramp('#8fbce6', '#d3eaff', '#ffffff') },
  Heart: { disc: ramp('#7f2145', '#b93762', '#d85c80'), mark: ramp('#f08aa8', '#ffbccd', '#fff0f2') }
};
/** One painted stone: lying in the water, or seen from the front for the tray. */
function stone(name, lying, S) {
  const c = canvas(200, 200, S), { w, h } = c, f = noise(1500 + name.length * 7), mark = marks[name], { disc, mark: gold } = paints[name];
  const ky = lying ? 0.5 : 0.9, cy = lying ? 98 : 94, thick = lying ? 24 : 15, R = lying ? 87 : 92, inner = lying ? 71 : 74;
  const rim = (x, y) => { const a = Math.atan2(y, x); return Math.hypot(x, y) - R + (fbm(f, Math.cos(a) * 2.2 + 9, Math.sin(a) * 2.2 + 9, 3) - 0.5) * 16; };
  if (lying) fill(c, (wx, wy) => { // shade in the water, and rings around the stone
    const x = wx - 100, y = (wy - cy - thick) / ky, d = Math.hypot(x, y) - R, n = f(Math.atan2(y, x) * 5 + 20, 4);
    if (d < -30) return null;
    const ring = (at, wide) => smooth(wide, wide * 0.3, Math.abs(d - at - (n - 0.5) * 5)), light = clamp(ring(4, 5) * (0.35 + n) + ring(11, 2.4) * smooth(0.4, 0.62, n) * 0.6) * 0.75, dark = 0.5 * smooth(14, -6, d);
    const a = light + dark * (1 - light), end = smooth(100, 92, Math.abs(x));
    return a < 0.01 ? null : [...mixc(rgb('#103a40'), rgb('#eef7e6'), light / a), a * end];
  });
  const body = canvas(200, 200, S), height = new Float32Array(w * h).fill(-30), part = new Uint8Array(w * h);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = (px + 0.5) / S - 100, y = (py + 0.5) / S - cy, j = py * w + px, d = rim(x, y / ky);
    if (d < 0) {
      const face = Math.hypot(x, y / ky) - inner - (fbm(f, x / 22, y / 22 / ky, 2) - 0.5) * 5, m = mark(x, y / ky);
      let z = 11 * Math.sqrt(clamp(1 - (1 - clamp(-d / 13)) ** 2)) + (fbm(f, x / 15, y / 15 / ky, 3) - 0.5) * 6 * smooth(-4, 3, face);
      z -= 3.4 * smooth(1.5, -1.5, face); z -= 2 * smooth(3, 0, Math.abs(m - 1.6)) * smooth(0, -5, face); z += 2.8 * smooth(1, -3.5, m);
      height[j] = z + (fbm(f, x / 5, y / 5 / ky, 2) - 0.5) * 1.2; part[j] = face < 0 ? (m < 0 ? 3 : 2) : 1;
    } else for (let t = 1; t <= thick; t += 0.7) if (rim(x, (y - t) / ky) < 0) { height[j] = -t * 0.85 + (fbm(f, x / 13, y / 9 + 40, 3) - 0.5) * 8; part[j] = 4; break; }
  }
  const L = lightRelief(height, w, h, S, { light: LIGHT, ao: 5, cast: 8, castLength: 12 });
  fill(body, (wx, wy) => {
    const j = Math.min(h - 1, Math.floor(wy * S)) * w + Math.min(w - 1, Math.floor(wx * S)), x = wx - 100, y = wy - cy;
    if (!part[j]) return null;
    const n1 = fbm(f, x / 30 + 3, y / 20, 4), n2 = fbm(f, x / 8, y / 8, 3), sun = L.sun[j], corner = L.corner[j];
    if (part[j] === 2 || part[j] === 3) { // bright paint, a little worn; the light only models it softly
      const m = mark(x, y / ky), base = part[j] === 3 ? gold(clamp(0.5 + (n2 - 0.5) * 0.4 + smooth(-3, -14, m) * 0.16 + (x - y) * 0.002)) : mixc(disc(clamp(0.46 + (n1 - 0.5) * 0.9 + (n2 - 0.5) * 0.3 + (x * 0.4 - y / ky * 0.4) * 0.006)), disc(0), smooth(6, 0.5, m) * 0.75);
      return base.map((v) => v * (0.6 + sun * 0.34 + Math.min(1, corner) * 0.17));
    }
    let a = mixc(rgb('#958d7c'), rgb('#d5c8ab'), clamp(n1 * 1.7 - 0.35)); a = mixc(a, rgb('#7e847f'), smooth(0.52, 0.68, n2) * 0.5);
    const moss = part[j] === 4 ? 0.25 : 0.75 * smooth(0.54, 0.68, fbm(f, x / 26 + 50, y / 26 / ky, 3) + smooth(0, -60, x) * 0.05);
    a = mixc(a, mixc(rgb('#56713a'), rgb('#9aa54e'), n2 * 1.4 - 0.2), moss);
    if (part[j] === 4) { const low = smooth(0, thick, y - Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) * R * ky); a = mixc(a, a.map((v, k) => v * [0.42, 0.52, 0.55][k]), lying ? 0.3 + low * 0.6 : 0.2 + low * 0.3); return lit(a, sun * 0.6 + 0.1 * (x / R), 1.02 * clamp(corner, 0.6, 1), 0.07); }
    return lit(a, sun * 0.98, 0.45 + 0.4 * corner);
  });
  // Soften the stair-steps at the outline before the last strokes
  const soft = blurField(Float32Array.from(part, (v) => (v ? 1 : 0)), w, h, 0.7 / S);
  for (let j = 0; j < w * h; j++) if (part[j]) { const a = clamp((soft[j] - 0.35) / 0.5); for (let k = 0; k < 4; k++) body.p[j * 4 + k] *= a; }
  return over(c, paintOver(body, { seed: 70 + name.length, sizes: [8, 4, 2], flow: () => 0.2, jitter: 0.04, threshold: 0.026, impasto: 0.14, length: 3, ragged: 0 }));
}
async function stones() {
  for (const name of Object.keys(marks)) {
    await save(stone(name, true, 1.5), `stone${name}.png`);
    const big = stone(name, false, 336 / 200), png = await sharp(bytes(big), { raw: { width: big.w, height: big.h, channels: 4 } }).png().toBuffer();
    for (const [k, end] of [[1, ''], [2, '@2x'], [3, '@3x']]) await sharp(png).resize(112 * k, 112 * k).png({ compressionLevel: 9, palette: true, quality: 95, dither: 0.7 }).toFile(path.join(out, `token${name}${end}.png`));
  }
  // A place that is still empty: a pool of shade with a ring of light strokes
  const c = canvas(200, 200, 1.5), r = rng(1560), f = noise(1561);
  fill(c, (x, y) => { const d = Math.hypot((x - 100) / 90, (y - 100) / 45) + (f(x / 20, y / 12) - 0.5) * 0.08; return [0.06, 0.21, 0.24, 0.6 * smooth(1.04, 0.66, d)]; });
  for (let i = 0; i < 16; i++) for (let j = -3; j <= 3; j++) {
    const a = ((i + j * 0.085) / 16) * TAU, dir = Math.atan2(Math.cos(a) * 38, -Math.sin(a) * 80), x = 100 + Math.cos(a) * 80, y = 100 + Math.sin(a) * 38;
    dab(c, pick(r, tips.bristle), x, y + 2, 14, 7.5, dir, rgb('#1c4a4c'), 0.3); dab(c, tips.soft[0], x, y, 15, 12, dir, rgb('#f7f6dc'), 0.55); dab(c, pick(r, tips.bristle), x, y, 13, 6.4, dir, rgb(pick(r, ['#fbf7de', '#fffdf0', '#efeccb'])), 0.95);
  }
  await save(c, 'stoneEmpty.png');
}

// ---------- the sleepy flower ----------
/** A shape that follows a curve: u runs along it from 0 to 1, v across it from -1 to 1. */
function ribbon(c, pts, half, shade, alpha = 1, inside = false) {
  const N = 36, line = Array.from({ length: N + 1 }, (_, i) => bezier(pts, i / N)), wide = Math.max(...Array.from({ length: 40 }, (_, i) => half(i / 39))) + 2;
  const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]), x0 = Math.min(...xs) - wide, y0 = Math.min(...ys) - wide;
  fill(c, (x, y) => {
    if (inside && c.p[(Math.floor(y * c.s) * c.w + Math.floor(x * c.s)) * 4 + 3] < 0.6) return null;
    let best = Infinity, at = 0, side = 1;
    for (let i = 0; i < N; i++) {
      const ax = line[i][0], ay = line[i][1], ex = line[i + 1][0] - ax, ey = line[i + 1][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9)), dx = x - ax - ex * t, dy = y - ay - ey * t, d = dx * dx + dy * dy;
      if (d < best) { best = d; at = i + t; side = ex * dy - ey * dx; }
    }
    const u = at / N, d = Math.sqrt(best), w = half(u), a = smooth(0.8, -0.8, (d - w) * c.s);
    return a <= 0 ? null : [...shade(u, clamp((d / Math.max(w, 0.01)) * Math.sign(side), -1, 1), x, y), a * alpha];
  }, [x0, y0, Math.max(...xs) + wide - x0, Math.max(...ys) + wide - y0]);
}
const petalWidth = (w, peak = 0.55, point = 0.8) => (u) => w * (u < peak ? Math.sin((u / peak) * Math.PI * 0.5) ** 0.7 * 0.92 + 0.08 : Math.cos(((u - peak) / (1 - peak)) * Math.PI * 0.5) ** point);
/** One petal: cupped, veined, with a bright rim. `sun` is the side of the petal, -1 or 1, that faces the light. */
function petal(c, f, pts, w, colors, { tone = 0.5, peak = 0.55, point = 0.8, side = 0.22, seed = 0, tipLight = 0.2 } = {}) {
  const shape = petalWidth(w, peak, point);
  ribbon(c, pts.map(([x, y]) => [x - 2, y + 2.4]), (u) => shape(u) * 1.06, () => colors(0).map((v) => v * 0.62), 0.42, true);
  ribbon(c, pts, shape, (u, v, x, y) => {
    const vein = fbm(f, v * 7 + seed * 5, u * 2.2 + seed, 3) - 0.5, crease = Math.exp(-((v / 0.1) ** 2)) * 0.12 * (1 - u);
    return colors(clamp(tone + v * side + (u - 0.45) * tipLight * 1.6 + vein * 0.42 - crease + smooth(0.78, 0.98, Math.abs(v)) * 0.16 - (1 - smooth(0, 0.3, u)) * 0.22 + (fbm(f, x / 9, y / 9, 2) - 0.5) * 0.12));
  });
}
async function flower() {
  const S = quick ? 1.5 : 2.2, c = canvas(160, 200, S), plant = canvas(160, 200, S), f = noise(1601), r = rng(1602), [gx, gy] = [78, 188];
  const green = ramp('#2c4a30', '#4a7040', '#7a9a50', '#b9c46c'), mauve = ramp('#5a5168', '#857a94', '#b0a3b9', '#d8ccd9', '#f5eaea');
  dab(c, tips.soft[0], gx - 8, gy + 2, 120, 18, 0, rgb('#26371f'), 0.6);
  /** A closed bud hanging from (x, y); `a` is where it points, `z` its length. */
  const bud = (x, y, a, z) => {
    const at = (u, v) => [x + Math.cos(a) * u * z - Math.sin(a) * v * z, y + Math.sin(a) * u * z + Math.cos(a) * v * z], w = z * 0.23;
    petal(plant, f, [at(0, 0), at(0.35, 0.28), at(0.75, 0.2), at(1, -0.03)], w, mauve, { tone: 0.34, seed: 1, side: -0.2 });
    petal(plant, f, [at(0, 0), at(0.35, -0.28), at(0.75, -0.2), at(1.02, 0.02)], w, mauve, { tone: 0.56, seed: 2, side: -0.2 });
    petal(plant, f, [at(0, 0.02), at(0.26, 0.34), at(0.6, 0.3), at(0.86, 0.08)], w * 0.8, mauve, { tone: 0.42, seed: 3, side: -0.2 });
    petal(plant, f, [at(0, -0.02), at(0.26, -0.36), at(0.6, -0.32), at(0.88, -0.08)], w * 0.8, mauve, { tone: 0.7, seed: 4, side: -0.2 });
    petal(plant, f, [at(-0.02, 0), at(0.25, -0.03), at(0.55, 0.05), at(0.82, 0.01)], w, mauve, { tone: 0.58, seed: 5, peak: 0.45, side: -0.2 });
    for (const [u, v, tone] of [[0.2, 0.28, 0.36], [0.2, -0.28, 0.66], [0.3, 0.1, 0.46], [0.3, -0.12, 0.58]]) petal(plant, f, [at(-0.08, 0), at(-0.03, v * 0.7), at(u * 0.45, v), at(u, v * 1.02)], w * 0.36, green, { tone, seed: v, peak: 0.4 });
  };
  const stem = (pts, wide) => ribbon(plant, pts, (u) => wide - u * 1.6, (u, v) => green(0.46 + v * 0.34 + (fbm(f, v * 3, u * 9, 2) - 0.5) * 0.3));
  stem([[gx - 2, gy], [gx - 22, gy - 60], [gx - 44, gy - 104], [gx - 53, gy - 82]], 4.4);
  bud(gx - 52, gy - 86, 1.75, 42);
  petal(plant, f, [[gx, gy - 2], [gx + 12, gy - 58], [gx + 44, gy - 74], [gx + 70, gy - 42]], 12, green, { tone: 0.54, seed: 2, peak: 0.45, point: 0.9, side: -0.24 });
  stem([[gx, gy], [gx - 16, gy - 70], [gx - 4, gy - 186], [gx + 34, gy - 142]], 5.6);
  bud(gx + 31, gy - 146, 1.26, 74);
  petal(plant, f, [[gx - 2, gy - 2], [gx - 18, gy - 40], [gx - 46, gy - 44], [gx - 66, gy - 16]], 11, green, { tone: 0.38, seed: 1, peak: 0.45, point: 0.9, side: -0.24 });
  petal(plant, f, [[gx, gy], [gx + 14, gy - 22], [gx + 34, gy - 24], [gx + 50, gy - 4]], 8, green, { tone: 0.6, seed: 4, peak: 0.45, point: 0.9, side: -0.24 });
  for (let i = 0; i < 40; i++) { const o = (r() - 0.5) * 92; blade(plant, gx + o, gy + 3 + r() * 5 - Math.abs(o) * 0.06, 9 + r() ** 2 * 20, 3, -Math.PI / 2 + o * 0.007 + (r() - 0.5) * 0.5, green(0.3 + r() * 0.5), 0.95, (r() - 0.5) * 0.5); }
  over(c, paintOver(plant, { seed: 64, sizes: [7, 3.6, 1.8], flow: () => -1.2, jitter: 0.04, threshold: 0.024, impasto: 0.1, length: 3.2, ragged: 0.4 }));
  await save(c, 'flower.png');
}

// ---------- the fish ----------
async function fish() {
  const S = 3, b = FISH.body, c = canvas(b.width, b.height, S), f = noise(1701), orange = ramp('#a8351a', '#e2561f', '#f98a2c', '#ffbc58', '#ffe6b0');
  const sculpt = (fn) => fill(c, (wx, wy) => fn(wx + b.x, wy + b.y));
  const shape = (u) => Math.sin(Math.PI * clamp(u) ** 0.8) ** 0.72;
  const fin = (inside, ox, oy, tone) => sculpt((x, y) => { const a = inside(x, y); if (a <= 0) return null; const ray = f(Math.atan2(y - oy, x - ox) * 16 + 50, 2) - 0.5, far = Math.hypot(x - ox, y - oy) / 26; return [...orange(clamp(tone + ray * 0.7 + far * 0.24)), a * (1 - 0.2 * far)]; });
  // Tail with two soft lobes, then the fins on the back and the belly
  fin((x, y) => { const t = (38 - x) / 31, wide = 3 + 21 * Math.sin(clamp(t) * 1.45), notch = 8 * (1 - clamp(Math.abs(y - 35) / 15) ** 1.5); return t < 0 ? 0 : smooth(0, 1.6, wide - Math.abs(y - 35)) * smooth(0, 1.6, x - 7 - notch - 6 * smooth(15, 25, Math.abs(y - 35)) ** 2); }, 40, 35, 0.26);
  fin((x, y) => { const t = (x - 50) / 34; return t < 0 || t > 1 || y > 34 ? 0 : smooth(0, 1.4, y - 20 + 10.4 * Math.sin(Math.PI * t ** 1.7) ** 0.8); }, 66, 34, 0.24);
  fin((x, y) => { const t = (x - 46) / 18; return t < 0 || t > 1 || y < 42 ? 0 : smooth(0, 1.4, 50 + 8.6 * Math.sin(Math.PI * t ** 0.62) ** 1.3 - y); }, 62, 40, 0.22);
  sculpt((x, y) => {
    const u = (x - 29) / 84.5, half = shape(u), mid = 36 + (u - 0.5) * -1, v = (y - mid) / (half * (y < mid ? 20 : 20) + 0.01);
    if (u <= 0 || u >= 1 || Math.abs(v) > 1) return null;
    const round = Math.sqrt(1 - v * v), head = smooth(0.7, 0.735, u - 0.035 * (1 - v * v));
    // Rows of scales, each with a light edge
    const row = (v * 4.6) + 20, col = u * 11 + (Math.floor(row) % 2) * 0.5, sx = col - Math.floor(col) - 0.5, sy = row - Math.floor(row) - 0.5, scale = smooth(0.62, 0.36, Math.hypot(sx - 0.18, sy * 0.9));
    let tone = 0.42 - v * 0.24 + round * 0.12 + u * 0.06 + (fbm(f, x / 14, y / 9, 3) - 0.5) * 0.3 + (1 - head) * (scale - 0.6) * 0.24 * smooth(0.06, 0.2, u);
    tone -= smooth(0.03, 0.006, Math.abs(u - 0.7 - 0.035 * (1 - v * v))) * 0.2; // gill
    let col2 = mixc(orange(clamp(tone)), rgb('#fff0cf'), smooth(0.15, 0.75, v) * 0.75 * (0.8 + scale * 0.2));
    col2 = mixc(col2, rgb('#fff6da'), Math.exp(-(((v + 0.62) / 0.16) ** 2) - ((u - 0.55) / 0.3) ** 2) * 0.5);
    col2 = mixc(col2, rgb('#ee8267'), Math.exp(-(((x - 91) / 5) ** 2) - ((y - 41) / 4) ** 2) * 0.55);
    return [...col2, smooth(1, 0.94, Math.abs(v))];
  });
  fin((x, y) => { const t = (84 - x) / 20, wide = 7 * Math.sin(clamp(t) * 2.4); return t < 0 || t > 1 ? 0 : smooth(0, 1.2, wide - Math.abs(y - 43 - t * 6)); }, 86, 42, 0.36);
  const done = paintOver(c, { seed: 65, sizes: [6, 3, 1.5], flow: () => 0, jitter: 0.03, threshold: 0.022, impasto: 0.12, length: 3, ragged: 0.3 });
  fill(done, (wx, wy) => { const x = wx + b.x, y = wy + b.y, u = (x - 98.5) / 9; return u < 0 || u > 1 ? null : [...rgb('#7d2f1c'), smooth(1.1, 0.3, Math.abs(y - 39.6 - 3.2 * Math.sin(u * Math.PI))) * 0.85 * smooth(0, 0.12, u) * smooth(1, 0.88, u)]; });
  const eye = (r, color, ox = 0, oy = 0) => fill(done, (wx, wy) => { const d = Math.hypot(wx + b.x - 97 - ox, wy + b.y - 31 - oy); return d > r + 0.4 ? null : [...rgb(color), smooth(r + 0.4, r - 0.4, d)]; });
  eye(6.6, '#8c3a1c'); eye(5.9, '#fffaf0'); eye(4.5, '#4a2a1a', 0.7, 0.1); eye(3.2, '#1f1210', 0.8, 0.1); eye(1.6, '#ffffff', 2.2, -1.7); eye(0.7, '#e8c9a8', -0.8, 1.8);
  await save(done, 'fishBody.png');
}

// ---------- foreground ----------
async function foreground() {
  const c = canvas(W, H, quick ? 0.5 : 0.7), r = rng(1801), dark = ramp('#14291f', '#1f3d29', '#37592f', '#6a8238', '#a9a94e');
  for (const [x, y, rx, ry] of [[-10, 10, 190, 96], [150, -34, 160, 56], [2030, 10, 170, 100]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 10, density: 0.8 });
  for (const [x, y, len] of [[30, 1130, 260], [190, 1150, 180], [1960, 1130, 270], [1800, 1160, 180]]) fern(c, r, x, y, len, 7, dark, 0.38);
  for (const [x, y, rx, ry] of [[-20, 1070, 130, 80], [2020, 1070, 150, 90]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 8, density: 0.8 });
  await save(blurred(c, 2.6), 'foreground.webp', { quality: 70, alphaQuality: 70 });
}

// ---------- layout and previews ----------
/** The same water the app draws, standing still. */
function water() {
  const c = canvas(780, 676, 1), fract = (v) => v - Math.floor(v), t = 41;
  const hash = (x, y) => { const a = fract(x * 0.1031), b = fract(y * 0.113), d = a * (b + 33.33) + b * (a + 33.33); return fract((a + d + b + d) * (a + d)); };
  const grain = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j), a = hash(i, j), b = hash(i + 1, j), d = hash(i, j + 1), e = hash(i + 1, j + 1); return a + (b - a) * u + (d - a + (a - b - d + e) * u) * v; };
  return fill(c, (wx, wy) => {
    const x = wx + 620, y = wy + 424, near = clamp((y - 425) / 675), q = [(x - 990) / (60 + 190 * near), 5 / (near + 0.16) + t * 0.42];
    const slow = grain(q[0] * 1.6 + t * 0.1, q[1] * 1.3), ripple = grain(q[0] * 3.2 + slow * 2, q[1] * 6 + slow * 2);
    const col = mixc(mixc([0.93, 0.87, 0.66], [0.27, 0.58, 0.58], smooth(0, 0.26, near)), [0.09, 0.36, 0.41], smooth(0.2, 1, near) * 0.85);
    return col.map((v, k) => v + [0.1, 0.12, 0.1][k] * smooth(0.45, 0.9, slow) + [0.3, 0.3, 0.22][k] * smooth(0.7, 0.86, ripple) - [0.05, 0.06, 0.05][k] * smooth(0.45, 0.15, ripple));
  });
}
const png = (c) => sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).png().toBuffer();
const cast = path.join(import.meta.dirname, '../../art-drafts/cast');
/** Puts a character together from its finished parts, standing still. */
async function person(name, size, order) {
  const parts = JSON.parse(await readFile(path.join(cast, 'layout.json'), 'utf8'))[name], K = 1.5;
  const pieces = await Promise.all(order.map(async (part) => ({ input: await sharp(path.join(cast, `${name}${part[0].toUpperCase()}${part.slice(1)}.png`)).resize(Math.round(parts[part].width * K), Math.round(parts[part].height * K), { fit: 'fill' }).png().toBuffer(), left: Math.round(parts[part].x * K), top: Math.round(parts[part].y * K) })));
  return sharp({ create: { width: size[0] * K, height: size[1] * K, channels: 4, background: '#0000' } }).composite(pieces).png().toBuffer();
}
async function preview() {
  await writeFile(path.join(out, 'layout.json'), JSON.stringify({ bridge: BRIDGE, fish: FISH }, null, 1) + '\n');
  const K = 1.28, full = { x: 0, y: 0, width: W, height: H };
  const at = async (file, b) => ({ input: await sharp(typeof file === 'string' ? path.join(out, file) : file).resize(Math.round(b.width * K), Math.round(b.height * K), { fit: 'fill' }).png().toBuffer(), left: Math.round(b.x * K), top: Math.round(b.y * K) });
  const stand = async (name, size, order, foot, scale, spot) => {
    const deep = Math.min(1.05, Math.max(0.78, 0.8 + ((spot.y - 575) / 140) * 0.2)), k = scale * deep, shadow = canvas(140, 32, 1);
    fill(shadow, (x, y) => [0.13, 0.17, 0.1, 0.55 * smooth(1, 0.1, Math.hypot((x - 70) / 66, (y - 16) / 15))]);
    return [await at(await png(shadow), { x: spot.x - 70 * deep, y: spot.y - 16 * deep, width: 140 * deep, height: 32 * deep }), await at(await person(name, size, order), { x: spot.x - foot[0] * k, y: spot.y - foot[1] * k, width: size[0] * k, height: size[1] * k })];
  };
  const friends = async (m, o) => [
    ...await stand('mia', [400, 640], ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], [200, 616], 0.54, m),
    ...await stand('oliver', [300, 420], ['armBack', 'legBack', 'legFront', 'body', 'earBack', 'earFront', 'head', 'smile', 'armFront'], [150, 400], 0.5, o)
  ];
  const swim = await sharp({ create: { width: 78, height: 38, channels: 4, background: '#0000' } }).composite([{ input: await sharp(path.join(out, 'fishBody.png')).resize(78, 38).toBuffer() }, { input: Buffer.from([0, 0, 0, 107]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in' }]).png().toBuffer();
  // The app draws the far picture a little larger than the world
  const farPic = await sharp(path.join(out, 'far.jpg')).resize(Math.round(W * K * 1.06), Math.round(H * K * 1.06)).extract({ left: Math.round(W * K * 0.03), top: Math.round(H * K * 0.03), width: W * K, height: H * K }).toBuffer();
  const scene = async (people, tiles, front) => sharp(farPic).composite([
    await at(await png(water()), { x: 620, y: 424, width: 780, height: 676 }), await at(swim, { x: 1010, y: 846, width: 78, height: 38 }), await at('land.webp', full),
    await at('bridgeBack.png', BRIDGE.back), await at('bridgeFront.png', BRIDGE.front),
    ...await Promise.all(SLOTS.map(([x, y, n], i) => at(`stone${tiles[i] ?? n}.png`, { x: x - 53, y: y - 53, width: 106, height: 106 }))), await at('flower.png', FLOWER),
    ...people, ...(front ? [await at('bridgeFront.png', BRIDGE.front)] : []), await at('foreground.webp', full)
  ]).png().toBuffer();
  const crop = (base, w, h, file) => sharp(base).extract({ left: Math.round((1000 - w / 2) * K), top: Math.round((450 - h / 2) * K), width: Math.round(w * K), height: Math.round(h * K) }).resize(w, h).png().toFile(file);
  const base = await scene(await friends({ x: 545, y: 715 }, { x: 672, y: 735 }), {});
  await crop(base, 1950, 900, path.join(out, 'preview.png'));
  await crop(base, 1200, 900, path.join(out, 'preview-tablet.png'));
  if (process.env.CLOSE) { // extra pictures for checking: full size, and the friends on the bridge
    await sharp(base).toFile(path.join(process.env.CLOSE, 'close.png'));
    await sharp(await scene(await friends({ x: 905, y: 580 }, { x: 1015, y: 575 }), { 3: 'Empty', 4: 'Heart' }, true)).toFile(path.join(process.env.CLOSE, 'onbridge.png'));
  }
}

// ---------- run ----------
const layers = { far, land, bridge, stones, flower, fish, foreground };
const only = process.argv[2];
await mkdir(out, { recursive: true });
if (only) {
  for (const [name, paint] of Object.entries({ ...layers, preview })) if (name.startsWith(only)) { const t = Date.now(); await paint(); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)}s`); }
} else {
  const run = (name) => promisify(execFile)(process.execPath, [import.meta.filename, name]).then((q) => process.stdout.write(q.stdout));
  await Promise.all([run('land'), (async () => { for (const name of Object.keys(layers)) if (name !== 'land') await run(name); })()]);
  await run('preview');
}
