// The Magical Forest, scene 6: inside the cave, with the magic crystal and Pip's nest.
// Usage: node scripts/art/crystal.mjs [far|land|gem|big|light|foreground|preview]
// Without a name everything is painted, one layer after another. SCALE=0.5 makes a quick sketch.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {
  rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, blurred, over, fill, glaze, bytes, tips, dab, blade, pick,
  paintOver, lightRelief, addRock, foliage
} from './kit.mjs';

const root = path.join(import.meta.dirname, '../..');
const out = path.join(root, 'art-drafts/crystal');
const W = 2000, H = 1100, TAU = Math.PI * 2;
const quick = Number(process.env.SCALE) || 0;

// ---------- where things are, in world units ----------
const GEM = { x: 1080, y: 400, width: 180, height: 240 };
const HEART = { x: 1170, y: 530 }; // the middle of the crystal's light
const STAND = { x: 1170, top: 640, foot: 742 };
const NICHE = { x: 1170, y: 470, r: 205 }; // round hollow in the back wall that frames the crystal
const DOORWAY = { x: 285, y: 480, rx: 104, ry: 205 }; // the way out, bright with daylight
const NEST = { x: 1520, y: 700 };
const SPOT = { mia: { x: 545, y: 715 }, oliver: { x: 700, y: 735 }, pip: { x: 1330, y: 745 } };

const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GOLD = [1.62, 1.2, 0.7], BLUE = [0.62, 0.84, 1.1], DAY = [1.26, 1.16, 0.8], REST = [0.5, 0.485, 0.6];
/** Light on a surface: the crystal's glow, daylight from the doorway, and cool rest light. */
function shine(albedo, x, y, nx, ny, nz, corner, { rest = 1, gem = 1, day = 1, deep = 110 } = {}) {
  const dx = HEART.x - x, dy = HEART.y - y, d = Math.hypot(dx, dy, deep), face = Math.max(0, (nx * dx + ny * dy + nz * deep) / d) * 0.85 + 0.15;
  const ex = DOORWAY.x - x, ey = DOORWAY.y - 60 - y, e = Math.hypot(ex, ey, 150), open = Math.max(0, (nx * ex + ny * ey + nz * 150) / e) * 0.85 + 0.15;
  const glow = (gem * face * 1.5) / (1 + (d / 360) ** 2), sun = (day * open * 1.1) / (1 + (e / 270) ** 2), hue = smooth(260, 860, d);
  return albedo.map((v, k) => v * (REST[k] * rest * corner + (GOLD[k] + (BLUE[k] - GOLD[k]) * hue) * glow + DAY[k] * sun));
}

const save = async (c, name, options = {}) => {
  const img = sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }), file = path.join(out, name);
  if (name.endsWith('.jpg')) await img.flatten({ background: '#6f6a70' }).jpeg({ quality: 86, mozjpeg: true, ...options }).toFile(file);
  else if (name.endsWith('.webp')) await img.webp({ quality: 80, alphaQuality: 88, effort: 5, ...options }).toFile(file);
  else await img.png({ compressionLevel: 9, ...options }).toFile(file);
};

// ---------- plants, leaves and small things, one brush stroke at a time ----------
const moss = ramp('#2c4a31', '#43653a', '#6d8a42', '#a9b352', '#e2d987');
const autumn = ramp('#5b3a26', '#8f5a2e', '#c58a3e', '#e8bd62', '#fbe6a6');
const stoneColors = ['#aba08a', '#bdab8c', '#959a94', '#a8937f', '#b1ab98', '#8f958c'].map(rgb); // as outside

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
    const px = x + Math.sin(t * 3 + sway) * 7, py = y + t * len, z = (8 + r() * 6) * (1 - t * 0.45), q = r() < 0.5 ? 1 : -1;
    dab(c, tips.bristle[0], px, py, 9, 1.6, Math.PI / 2, colors(0.2), 0.8);
    dab(c, pick(r, tips.leaf), px + q * z * 0.45, py, z * 1.25, z * 0.85, Math.PI / 2 - q * (0.5 + r() * 0.5), colors(clamp(sun + t * 0.15 + (r() - 0.5) * 0.4)), 0.95);
  }
}
/** A mushroom lit from the side where the crystal is: side is -1 for left, 1 for right. */
function mushroom(c, r, x, y, z, side) {
  const cap = ramp('#7d4a34', '#b0704a', '#d99e68', '#f3d3a0');
  dab(c, tips.soft[0], x - side * z * 0.3, y + 1, z * 2.4, z * 0.5, 0, rgb('#4a3a38'), 0.6);
  for (let i = 0; i < 9; i++) { const o = r() - 0.5; dab(c, pick(r, tips.bristle), x + o * z * 0.42, y - z * 0.5, z * 1.1, z * 0.24, -Math.PI / 2, mixc(rgb('#a08e84'), rgb('#f5ead0'), clamp(0.5 + o * side)), 0.95); }
  for (let i = 0; i < 34; i++) { const a = Math.PI * (1 + r()), d = Math.sqrt(r()), u = Math.cos(a) * d, v = Math.sin(a) * d; dab(c, pick(r, tips.bristle), x + u * z * 0.82, y - z * 0.95 + v * z * 0.72, z * 0.6, z * 0.24, u * 1.1, cap(clamp(0.42 + u * side * 0.35 - v * 0.25 + (r() - 0.5) * 0.2)), 0.92, 0.12); }
}
/** The same pale blue cave crystals that grow at the entrance. */
function crystals(c, r, x, y, size, count, { turn = 0, haze = 0, glow = 0.3 } = {}) {
  const cool = ramp('#3f6f86', '#6fb0bd', '#b7e3dd', '#f4fff2');
  dab(c, tips.soft[0], x + Math.sin(turn) * size * 0.4, y - Math.cos(turn) * size * 0.4, size * 4.4, size * 3.6, 0, rgb('#a9e4da'), glow);
  const list = Array.from({ length: count }, (_, i) => ({ o: count === 1 ? 0 : (i / (count - 1)) * 2 - 1 + (r() - 0.5) * 0.36, k: 0 })).map((q) => ({ o: q.o, k: 1.12 - Math.abs(q.o) * 0.62 + (r() - 0.5) * 0.3 })).sort((a, b) => Math.abs(b.o) - Math.abs(a.o));
  for (const { o, k } of list) {
    const a = -Math.PI / 2 + turn + o * 0.46 + (r() - 0.5) * 0.2, len = size * 1.8 * k , wide = size * 0.36 * (0.45 + k * 0.6), bx = x + Math.cos(turn) * o * size * 0.75, by = y + Math.sin(turn) * o * size * 0.75, ux = Math.cos(a), uy = Math.sin(a);
    fill(c, (px, py) => {
      const u = ((px - bx) * ux + (py - by) * uy) / len, v = ((py - by) * ux - (px - bx) * uy) / wide, tip = u > 0.72 ? (1 - u) / 0.28 : 0.82 + u * 0.25;
      if (u < -0.08 || u > 1 || Math.abs(v) > tip) return null;
      const side = v / Math.max(tip, 0.01), tone = side < -0.35 ? 0.24 : side < 0.3 ? 0.62 : 0.42;
      return [...mixc(cool(tone + u * 0.24 + (u > 0.72 ? 0.12 : 0) + smooth(0.12, 0, Math.abs(side + 0.35)) * 0.2), rgb('#a7a9b4'), haze), 0.96 * smooth(0, 0.14, tip - Math.abs(v))];
    }, [bx - len, by - len, len * 2, len * 2]);
  }
}
/** A leaf with a middle rib and side veins. `lit` is how much light it gets, 0–1. */
function ovalLeaf(c, x, y, len, a, colors, lit, fat = 0.27) {
  const cos = Math.cos(a), sin = Math.sin(a), f = noise(Math.round(x * 3 + y * 5)), towards = Math.sign(sin * (HEART.x - x) - cos * (HEART.y - y)) || 1;
  fill(c, (px, py) => {
    const u = ((px - x) * cos + (py - y) * sin) / len, v = ((py - y) * cos - (px - x) * sin) / len + 0.12 * (u - u * u);
    if (u < 0 || u > 1) return null;
    const half = fat * Math.sin(Math.PI * u ** 0.75) ** 0.85, q = Math.abs(v) / Math.max(half, 0.001);
    if (q > 1.05) return null;
    const side = -v * towards > 0 ? 0.13 : -0.08, rib = smooth(0.026, 0.006, Math.abs(v)) * 0.3, vein = smooth(0.1, 0.02, Math.abs((((u - Math.abs(v) * 0.9) * 6) % 1) - 0.5)) * 0.07;
    return [...colors(clamp(lit + side + rib + vein - q * 0.08 + (fbm(f, u * 9, v * 14, 2) - 0.5) * 0.25)), smooth(1.05, 0.88, q)];
  }, [x - len * 1.1, y - len * 1.1, len * 2.2, len * 2.2]);
}
function berry(c, x, y, z, seed) {
  const red = ramp('#5c1420', '#a81f2b', '#db3a34', '#f77b5c', '#ffd2b0'), f = noise(seed);
  dab(c, tips.soft[0], x + z * 0.4, y + z * 0.8, z * 3, z * 1.2, 0, rgb('#3d2a2a'), 0.7);
  fill(c, (px, py) => {
    const u = (px - x) / z, v = (py - y) / z / 0.95, d = Math.hypot(u, v) + (f(px / z * 1.5, py / z * 1.5) - 0.5) * 0.1;
    if (d > 1.05) return null;
    const k = Math.sqrt(Math.max(0, 1 - d * d)), sun = -u * 0.62 - v * 0.5 + k * 0.6, spark = smooth(0.8, 1, -u * 0.46 - v * 0.44 + k * 0.78) ** 2, bounce = smooth(0.4, 1, v * 0.7 + u * 0.5) * 0.16;
    return [...red(clamp(0.24 + Math.max(0, sun) * 0.42 + bounce + spark * 0.5)), smooth(1.03, 0.95, d)];
  }, [x - z * 1.2, y - z * 1.2, z * 2.4, z * 2.4]);
}

/** The sunny forest that shows through the doorway: pale trees, grass and the path home. */
function outdoors(S) {
  const c = canvas(W, H, S), r = rng(795), f = noise(796), area = [140, 200, 290, 500], leaves = ramp('#5f8a5c', '#8fae66', '#c6cc78', '#ece09a', '#fbf3cc');
  fill(c, (x, y) => mixc(rgb('#fffbe8'), rgb('#e6eab8'), clamp(Math.hypot((x - 320) / 130, (y - 380) / 170))), area);
  // Far leaves first, then three trunks, then the bushes beside the path
  const misty = ramp('#a9c08c', '#c6d29a', '#e3e0a8', '#f6efc4', '#fffbe6');
  for (const [x, y, rx, ry] of [[250, 470, 60, 60], [330, 480, 60, 52], [290, 400, 50, 40], [200, 420, 44, 60], [372, 420, 40, 54]]) foliage(c, r, { x, y, rx, ry, leaves: misty, size: 8, puffs: 8 });
  for (const [x, wide, k] of [[322, 8, 0.5], [234, 15, 0.95], [352, 19, 1]]) for (let i = 0; i < 90; i++) { const o = r() - 0.5; dab(c, pick(r, tips.bristle), x + o * wide + Math.sin(i / 30) * 3, 250 + i * 3.7, 30, wide * 0.34, Math.PI / 2 + (r() - 0.5) * 0.12, mixc(rgb('#e9e6bc'), mixc(rgb('#6d6044'), rgb('#d2b681'), clamp(0.4 - o * 0.7 + (r() - 0.5) * 0.4)), k), 0.9); }
  for (const [x, y, rx, ry] of [[206, 318, 66, 56], [366, 312, 62, 56], [280, 284, 70, 32], [196, 548, 48, 44], [380, 552, 50, 38], [330, 560, 26, 18]]) foliage(c, r, { x, y, rx, ry, leaves, size: 8, puffs: 9 });
  fill(c, (x, y) => { const way = smooth(34, 12, Math.abs(x - 292 - (y - 570) * 0.35) - (y - 570) * 0.3); return [...mixc(mixc(rgb('#a9bd6c'), rgb('#e9e198'), fbm(f, x / 26, y / 8, 3)), rgb('#f6dfa8'), way), smooth(566, 578, y)]; }, area);
  return c;
}

// ---------- far: the back wall, the round niche and the bright doorway ----------
async function far() {
  const S = quick || 1, c = canvas(W, H, S), { w, h } = c, size = w * h, height = new Float32Array(size), ids = new Int16Array(size).fill(-1), r = rng(801), f = noise(802);
  // A hollow bowl: the wall comes towards us at the sides and above
  const bowl = (x, y) => 110 * Math.hypot((x - 1040) / 900, (y - 520) / 560) ** 2;
  for (let py = 0, j = 0; py < h; py++) for (let px = 0; px < w; px++, j++) { const x = px / S, y = py / S; height[j] = bowl(x, y) + fbm(f, x / 110, y / 90, 3) * 30; }
  const list = [], hole = (x, y) => Math.hypot(x - NICHE.x, y - NICHE.y) - NICHE.r, door = (x, y) => (Math.hypot((x - DOORWAY.x) / DOORWAY.rx, Math.min(0, y - DOORWAY.y) / DOORWAY.ry) - 1) * DOORWAY.rx;
  for (let i = 0; i < 150; i++) {
    const x = r() * W, y = r() * 740, away = Math.hypot((x - 1040) / 900, (y - 520) / 560), k = 34 + away * 58 + r() * 26;
    if (hole(x, y) < k + 24 || door(x, y) < k + 16) continue;
    list.push({ x, y, rx: k * (1 + r() * 0.6), ry: k * (0.72 + r() * 0.35), turn: (r() - 0.5) * 0.7, z: bowl(x, y) + 2 + r() * 14, tall: k * 0.42 });
  }
  // Rings of stones, like the one around the round door outside
  for (let i = 0; i < 15; i++) { const a = Math.PI * (0.86 + (i / 14) * 1.28), d = NICHE.r + 34 + (r() - 0.5) * 12, k = 36 + r() * 10; list.push({ x: NICHE.x + Math.cos(a) * d, y: NICHE.y + Math.sin(a) * d, rx: k, ry: k * 1.12, turn: a, z: 52 + r() * 8, tall: 26 }); }
  for (let i = 0; i < 15; i++) { const a = Math.PI * (0.8 + (i / 14) * 1.4), k = 34 + r() * 14; list.push({ x: DOORWAY.x + Math.cos(a) * (DOORWAY.rx + 30), y: DOORWAY.y + Math.sin(a) * (DOORWAY.ry + 30), rx: k * 1.1, ry: k * 1.05, turn: a, z: 96 + r() * 10, tall: 28 }); }
  list.forEach((q, i) => addRock(height, ids, w, h, S, { ...q, id: i, seed: 1000 + i * 7 }));
  for (let py = 0, j = 0; py < h; py++) for (let px = 0; px < w; px++, j++) {
    const x = px / S, y = py / S;
    height[j] += (fbm(f, x / 13, y / 10, 2) - 0.5) * 2.4 - (1 - smooth(0, 0.016, Math.abs(fbm(f, x / 52 + ids[j] * 3, y / 40, 3) - 0.5))) * 2;
    const wob = (f(x / 22, y / 22) - 0.5) * 12, inNiche = hole(x, y) + wob < 0;
    if (inNiche) height[j] = 14 + fbm(f, x / 80, y / 60, 3) * 30 - 26 * Math.sqrt(clamp(-(hole(x, y) + wob) / 120));
  }
  const L = lightRelief(height, w, h, S, { ao: 13, cast: 0 }), view = outdoors(S);
  for (let py = 0, j = 0; py < h; py++) for (let px = 0; px < w; px++, j++) {
    const x = px / S, y = py / S, i = j * 4, n1 = fbm(f, x / 70 + 7, y / 60, 4), n2 = fbm(f, x / 15, y / 15, 3), dd = door(x, y) + (f(x / 18 + 9, y / 18) - 0.5) * 10, inNiche = hole(x, y) + (f(x / 22, y / 22) - 0.5) * 12 < 0;
    let col;
    if (dd < 0) {
      col = mixc([view.p[i], view.p[i + 1], view.p[i + 2]], rgb('#fff6d4'), 0.06 + smooth(-22, 0, dd) * 0.25);
    } else {
      let a = ids[j] >= 0 ? stoneColors[ids[j] % stoneColors.length] : rgb('#8f877e');
      a = mixc(a, rgb('#8c8378'), 0.25 + smooth(0.45, 0.7, n1) * 0.35);
      if (inNiche) a = mixc(rgb('#857c92'), rgb('#9c90a0'), n1);
      const up = -L.ny[j], green = clamp(smooth(0.3, 0.72, up + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.3) + smooth(0.7, 0.4, L.corner[j]) * 0.25) * (inNiche ? 0 : 0.8);
      a = mixc(a, mixc(rgb('#566f3e'), rgb('#a3ad58'), clamp(n2 * 1.5 - 0.25)), green);
      col = shine(a, x, y, L.nx[j], L.ny[j], L.nz[j], 0.3 + 0.7 * L.corner[j], { rest: inNiche ? 0.5 : 1.02, gem: inNiche ? 0.5 : 1 });
      if (inNiche) col = mixc(col, rgb('#4d4a73'), 0.55 * smooth(110, 215, Math.hypot(x - HEART.x, y - HEART.y)));
      const away = roomEdge(x, y); col = col.map((v, k) => v * (1 - 0.34 * smooth(-90, 14, away) * [1, 0.96, 0.8][k]));
      // Air between us and the wall
      col = mixc(col, rgb('#b8a9a4'), 0.22 * (1 - smooth(300, 950, Math.hypot(x - 1000, y - 480))));
    }
    c.p[i] = clamp(col[0]); c.p[i + 1] = clamp(col[1]); c.p[i + 2] = clamp(col[2]); c.p[i + 3] = 1;
  }
  const done = paintOver(c, { seed: 803, sizes: [32, 16, 8], flow: (x, y) => (door(x, y) < 0 ? 0.7 : Math.atan2(y - 520, x - 1040) + Math.PI / 2), jitter: 0.05, threshold: 0.04, impasto: 0.18, ragged: 0 });
  for (const [x, y, z, k, turn] of [[846, 330, 20, 4, -0.25], [1478, 352, 24, 5, 0.25], [1040, 606, 46, 5, -0.14], [1312, 606, 38, 4, 0.16], [1664, 512, 24, 4, 0.1], [676, 306, 17, 4, 0.2]]) { crystals(done, r, x, y, z, k, { turn, haze: 0.28, glow: 0.3 }); for (let i = 0; i < 4; i++) tuft(done, r, x + (i - 1.5) * z * 0.6, y + 5, z * 0.55, 6, moss, 0.5, 0.5); }
  for (const [x, y, len] of [[214, 268, 120], [246, 250, 70], [348, 262, 96], [372, 290, 140], [1008, 270, 60], [1326, 262, 74]]) vine(done, r, x, y, len, moss, 0.48);
  // Glow in the air: the crystal's halo, and daylight slanting in from the doorway
  const beam = noise(811);
  glaze(done, (x, y, v) => {
    const d = Math.hypot(x - HEART.x, (y - HEART.y + 10) * 0.95), halo = 0.6 * Math.exp(-((d / 125) ** 1.6)) + 0.16 * Math.exp(-d / 320);
    const a = Math.atan2(y - 215, x - 150), way = Math.exp(-(((a - 0.78) / 0.34) ** 2)), ray = way * (0.35 + 0.65 * smooth(0.36, 0.7, fbm(beam, a * 13, 2, 2))) * smooth(60, 260, Math.hypot(x - 150, y - 215)) * (1 - smooth(480, 860, Math.hypot(x - 150, y - 215)));
    return mixc(mixc(v, mixc(rgb('#ffe2a0'), rgb('#c9c6de'), smooth(110, 420, d)), halo), rgb('#fff0bd'), ray * 0.62);
  });
  await save(done, 'far.jpg');
}

// ---------- land: floor, side rocks, stand and nest ----------
const ground = noise(821);
const floorTop = (x) => 604 + 52 * ((x - 1040) / 900) ** 2 + (fbm(ground, x / 60, 7, 3) - 0.5) * 16;
/** Below 0 inside the open room; above 0 where the near rocks stand. */
const roomEdge = (x, y) => (Math.hypot((x - 1000) / 905, (y - 560) / 478) - 1) * 600;

function nearStones() {
  const r = rng(831), list = [];
  // The arch of big rocks we look through
  for (let i = 0; i < 27; i++) {
    const a = Math.PI * (0.93 + (i / 26) * 1.14), k = 78 + r() * 34, e = 1 + (k * 0.72) / 600;
    list.push({ x: 1000 + Math.cos(a) * 905 * e, y: 560 + Math.sin(a) * 478 * e, rx: k * 1.18, ry: k * 0.84, turn: a + Math.PI / 2 + (r() - 0.5) * 0.3, z: 40 + r() * 16, tall: 48 });
  }
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * 760, k = 70 + r() * 50; if (roomEdge(x, y) > k * 0.95) list.push({ x, y, rx: k * 1.2, ry: k * 0.9, turn: (r() - 0.5) * 0.8, z: 56 + r() * 30, tall: 50 }); }
  // Boulders that sit on the floor at both sides
  for (const [x, y, rx, ry, turn] of [[62, 742, 112, 84, 0.1], [182, 772, 58, 40, -0.1], [1846, 726, 104, 92, 0.05], [1962, 780, 96, 88, 0], [1734, 764, 56, 38, 0.12]]) list.push({ x, y, rx, ry, turn, z: 92, tall: 46, low: true });
  return list;
}
const STAND_STONES = [[1170, 706, 92, 32, 0, 60, 14], [1108, 710, 40, 36, 0.12, 74, 46], [1232, 710, 40, 35, -0.12, 74, 46], [1170, 716, 33, 31, 0.05, 76, 46], [1170, 657, 106, 34, 0, 150, 28]].map(([x, y, rx, ry, turn, z, tall], i) => ({ x, y, rx, ry, turn, z, tall, stand: true, back: !i }));

function rocks(S) {
  const c = canvas(W, H, S), { w, h } = c, size = w * h, height = new Float32Array(size).fill(-30), ids = new Int16Array(size).fill(-1), f = noise(841), r = rng(842);
  const list = [...nearStones(), ...STAND_STONES];
  // Small stones along the foot of the wall
  for (let x = 330; x < 1760; x += 30 + r() * 34) { if (Math.abs(x - 1170) < 60 && r() < 0.6) continue; const k = 11 + r() ** 2 * 24; list.push({ x, y: floorTop(x) + 5 - k * 0.2, rx: k * 1.4, ry: k * 0.85, turn: (r() - 0.5) * 0.3, z: 10, tall: k * 0.7, small: true }); }
  for (let py = 0, j = 0; py < h; py++) for (let px = 0; px < w; px++, j++) { const x = px / S, y = py / S; if (y < 700 && roomEdge(x, y) > 40) { ids[j] = 0; height[j] = 30 + fbm(f, x / 60, y / 50, 3) * 20; } }
  list.forEach((q, i) => addRock(height, ids, w, h, S, { ...q, id: i + 1, seed: 1400 + i * 7 }));
  for (let py = 0, j = 0; py < h; py++) for (let px = 0; px < w; px++, j++) {
    if (ids[j] < 0) continue;
    const x = px / S, y = py / S;
    height[j] += (fbm(f, x / 12, y / 9, 2) - 0.5) * 2.6 - (1 - smooth(0, 0.018, Math.abs(fbm(f, x / 46 + ids[j] * 3, y / 34, 3) - 0.5))) * 3;
  }
  const L = lightRelief(height, w, h, S, { ao: 14, cast: 0 });
  for (let py = 0, j = 0; py < h; py++) for (let px = 0; px < w; px++, j++) {
    if (ids[j] < 0) continue;
    const x = px / S, y = py / S, i = j * 4, stone = list[ids[j] - 1], n1 = fbm(f, x / 60 + 7, y / 60, 4), n2 = fbm(f, x / 14, y / 14, 3);
    let a = stone && !stone.back ? stoneColors[ids[j] % stoneColors.length] : rgb('#6c6144');
    a = mixc(a, rgb('#7d7a68'), smooth(0.45, 0.7, n1) * 0.5);
    a = mixc(a, rgb('#c9b58c'), smooth(0.55, 0.75, fbm(f, x / 34 + 60, y / 20, 3)) * 0.5);
    const up = -L.ny[j], top = stone?.stand ? Math.hypot((x - 1170) / 93, (y - 639) / 14) : 9;
    const green = clamp(smooth(0.18, 0.62, up + (n1 - 0.5) * 1.2 + (n2 - 0.5) * 0.25) + smooth(0.75, 0.4, L.corner[j]) * 0.35) * (stone?.small ? 0.55 : stone?.stand ? 0.6 : 0.95);
    a = mixc(a, mixc(rgb('#4d6b34'), rgb('#a3b04c'), clamp(n2 * 1.5 - 0.25)), green);
    let col = shine(a, x, y, L.nx[j], L.ny[j], L.nz[j], 0.26 + 0.74 * L.corner[j], { rest: stone?.stand ? 1 : stone?.small ? 0.95 : stone?.low ? 0.78 : 0.7, gem: stone?.stand ? 0.62 : stone?.low ? 1.1 : 0.85, day: stone && !stone.stand && !stone.small ? 0.42 : 1, deep: stone?.stand ? 90 : 20 });
    if (stone?.stand && y > 680) col = col.map((v, k) => v * (1 - 0.42 * smooth(706, 684, y) * [1, 1, 0.8][k]));
    if (!stone?.stand && !stone?.low && !stone?.small) { const rim = smooth(46, 0, roomEdge(x, y)) * (0.35 + 0.65 * n2) * smooth(700, 560, y) * (0.25 + 0.75 * smooth(330, 520, x)); col = col.map((v, k) => v * (1 + rim * [0.75, 0.55, 0.32][k])); }
    // The flat top of the stand, bright under the crystal
    if (top < 1.25) col = mixc(col, mixc(rgb('#e9d08c'), rgb('#b9bf62'), smooth(0.4, 0.7, n2 + top * 0.12)), smooth(1.2, 0.7, top) * 0.8);
    c.p[i] = clamp(col[0]); c.p[i + 1] = clamp(col[1]); c.p[i + 2] = clamp(col[2]); c.p[i + 3] = 1;
  }
  return c;
}

const sand = ramp('#6a5a66', '#927a6d', '#bd9c74', '#dcbf8b', '#f7e3b0');
/** How bright the floor is, 0–1: a pool around the stand and one below the doorway. */
const pool = (x, y) => {
  const gem = Math.exp(-(((x - 1170) / 400) ** 2) - ((y - 735) / 105) ** 2), day = Math.exp(-(((x - 470 - (y - 700) * 0.7) / 260) ** 2) - ((y - 720) / 90) ** 2);
  return clamp(0.25 + gem * 0.58 + day * 0.5 + 0.1 * Math.exp(-(((x - 950) / 620) ** 2) - ((y - 760) / 160) ** 2) - 0.1 * smooth(780, 1080, y) - 0.14 * smooth(600, 1000, Math.abs(x - 1000)));
};
const shadowOf = (c, x, y, wide, high, a) => dab(c, tips.soft[0], x, y, wide, high, 0, rgb('#4d4150'), a);

/** Pip's bed: a deep bowl of twigs and overlapping leaves, lit from the left by the crystal. */
function nest(c, r, { x, y }) {
  const rx = 104, ry = 24, deep = 54, light = (u) => 0.6 - u * 0.2;
  shadowOf(c, x + 12, y + deep - 6, 330, 58, 0.85); shadowOf(c, x + 4, y + deep - 4, 250, 34, 0.75);
  const kind = () => { const k = r(); return k < 0.62 ? moss : k < 0.86 ? autumn : ramp('#4d4a34', '#8a7a48', '#bba765', '#e9d79a'); };
  // The far rim, seen above the soft bed
  for (let i = 0; i < 46; i++) { const a = Math.PI * (1 + r()), u = Math.cos(a); ovalLeaf(c, x + u * rx * 0.98, y + Math.sin(a) * ry - 1 + r() * 5, 20 + r() * 13, (u < 0 ? -0.5 : Math.PI + 0.5) - u * 0.6 + (r() - 0.5) * 1, kind(), clamp(light(u) - 0.16 + (r() - 0.5) * 0.18), 0.32); }
  fill(c, (px, py) => { const u = (px - x) / rx, v = (py - y) / ry, d = Math.hypot(u, v); return d > 1.02 ? null : [...mixc(rgb('#6a4c3a'), rgb('#b98f5a'), clamp(0.3 + u * 0.4 + v * 0.45)), smooth(1.02, 0.9, d)]; }, [x - rx * 1.1, y - ry * 1.1, rx * 2.2, ry * 2.2]);
  for (let i = 0; i < 190; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.84, u = Math.cos(a) * d, v = Math.sin(a) * d; dab(c, pick(r, tips.bristle), x + u * rx, y + 4 + v * ry * 0.8 - (1 - d) * 5, 20 + r() * 16, 4 + r() * 3, u * 0.5 + (r() - 0.5) * 1.1, mixc(rgb('#b98a4c'), rgb('#ffe7a6'), clamp(0.5 + u * 0.2 - v * 0.15 + (r() - 0.5) * 0.7)), 0.8, (r() - 0.5) * 0.4); }
  // The outside: a rounded bowl of woven twigs, then leaves from the ground up
  const wall = (t, q) => { const a = Math.PI * t, k = 1.04 + 0.05 * Math.sin(q * 3) - q ** 3 * 0.3; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * (1 - q * 0.2) + q * deep * 0.82]; };
  const tone = (u, q) => light(u) - q * 0.3 + 0.1;
  for (let i = 0; i < 380; i++) { const t = r(), q = r(), [px, py] = wall(t, q), u = Math.cos(Math.PI * t); dab(c, pick(r, tips.bristle), px, py, 26 + r() * 30, 3 + r() * 3, -u * 0.4 + (r() - 0.5) * 0.6, mixc(rgb('#4b3530'), rgb('#d3a566'), clamp(tone(u, q) + (r() - 0.5) * 0.6)), 0.92, 0.12); }
  const outer = Array.from({ length: 150 }, () => ({ t: r(), q: r() * 0.98 })).filter(({ t, q }) => fbm(ground, t * 9, q * 3 + 70, 2) > 0.4).sort((a, b) => b.q - a.q);
  for (const { t, q } of outer) { const [px, py] = wall(t, q), u = Math.cos(Math.PI * t), len = 17 + r() * 12, a = (r() < 0.5 ? 0.35 : Math.PI - 0.35) + (r() - 0.5) * 1.1 - u * 0.3; ovalLeaf(c, px - Math.cos(a) * len * 0.5, py - Math.sin(a) * len * 0.5, len, a, kind(), clamp(tone(u, q) + (r() - 0.5) * 0.2), 0.33); }
  // The near rim: twigs and leaves lying along it
  for (let i = 0; i < 60; i++) { const t = r(), [px, py] = wall(t, 0), u = Math.cos(Math.PI * t); dab(c, pick(r, tips.bristle), px, py + r() * 6, 36 + r() * 26, 3.5 + r() * 2.5, -u * 0.42 + (r() - 0.5) * 0.3, mixc(rgb('#6b4a36'), rgb('#efc685'), clamp(light(u) + 0.05 + (r() - 0.5) * 0.5)), 0.95, 0.1); }
  for (let i = 0; i < 30; i++) { const t = (i + r()) / 30, [px, py] = wall(t, 0), u = Math.cos(Math.PI * t), len = 18 + r() * 13, a = (r() < 0.5 ? 0.1 : Math.PI - 0.1) - u * 0.45 + (r() - 0.5) * 0.9; ovalLeaf(c, px - Math.cos(a) * len * 0.5, py + 3 - Math.sin(a) * len * 0.5, len, a, kind(), clamp(light(u) + 0.12 + (r() - 0.5) * 0.18), 0.33); }
  [[-46, -4, 9.5], [-29, 0, 10], [-38, 9, 9.5], [-118, 54, 9.5], [-100, 60, 10]].forEach(([ox, oy, z], i) => berry(c, x + ox, y + oy, z, 860 + i));
}

async function land() {
  const S = quick || 1.28, r = rng(851), c = canvas(W, H, S), f = ground;
  fill(c, (x, y) => {
    const top = floorTop(x);
    if (y < top) return null;
    const n1 = fbm(f, x / 70, y / 16, 4), ripple = Math.sin(y / (5 + (y - 600) / 34) + fbm(f, x / 120, y / 40, 3) * 9) * 0.03, gem = Math.exp(-Math.hypot((x - 1170) / 520, (y - 720) / 210));
    const lum = pool(x, y) + (n1 - 0.5) * 0.24 + ripple - 0.2 * smooth(24, 0, y - top);
    let col = mixc(sand(lum), rgb('#8f97b4'), 0.2 * (1 - gem) * smooth(0.62, 0.3, lum));
    // Damp moss creeps in from the corners only
    const way = smooth(150, 60, Math.abs(x - 300 - (y - 640) * 0.9)) * smooth(790, 720, y);
    const green = smooth(0.48, 0.76, fbm(f, x / 90 + 30, y / 34, 4) * 0.55 + fbm(f, x / 16, y / 7, 3) * 0.2 + 0.42 * smooth(560, 960, Math.hypot(x - 1000, (y - 760) * 0.75))) * (1 - way);
    col = mixc(col, moss(clamp(0.2 + pool(x, y) * 0.7 + (fbm(f, x / 14, y / 7, 3) - 0.5) * 0.5)), green * 0.85);
    return [...col, smooth(top, top + 5, y)];
  });
  const painted = paintOver(c, { seed: 852, sizes: [30, 15, 7.5], flow: () => 0.02, jitter: 0.055, threshold: 0.04, impasto: 0.2, ragged: 0 });
  for (const q of nearStones()) if (q.low) shadowOf(painted, q.x + (q.x < 1000 ? -6 : 10), q.y + q.ry * 0.8, q.rx * 3, q.ry * 0.9, 0.7);
  shadowOf(painted, 1170, 740, 420, 56, 0.6); shadowOf(painted, 1170, 742, 300, 30, 0.7);
  over(painted, paintOver(rocks(S), { seed: 853, sizes: [30, 14, 6.5], flow: (x, y) => 0.5 + (f(x / 90, y / 90) - 0.5) * 2, jitter: 0.07, threshold: 0.045, impasto: 0.26, detail: (x, y) => 0.25 + 0.75 * smooth(420, 160, Math.hypot(x - 1170, y - 690)) }));

  // Green things on the arch
  for (const [x, y, len] of [[430, 118, 100], [462, 104, 150], [500, 92, 74], [742, 62, 70], [770, 58, 110], [1404, 66, 90], [1436, 76, 140], [1470, 84, 70], [1716, 214, 120], [1744, 240, 80], [1100, 44, 50]]) vine(painted, r, x, y, len, moss, 0.4);
  // The stand: grass and moss at its rim and foot, small crystals beside it
  for (let i = 0; i < 30; i++) { const o = (i / 29) * 2 - 1, y = 640 + 17 * Math.sqrt(1 - o * o); if (r() < 0.8) tuft(painted, r, 1170 + o * 98, y, 7 + r() * 7, 6, moss, 0.66, 0.5); }
  crystals(painted, r, 1050, 744, 22, 4, { glow: 0.4 });
  for (const x of [1080, 1096, 1130, 1166, 1200, 1236, 1254]) tuft(painted, r, x, 741 + r() * 4, 13 + r() * 8, 7, moss, 0.6);
  crystals(painted, r, 1716, 722, 30, 5, { glow: 0.34 }); crystals(painted, r, 192, 744, 24, 4, { glow: 0.3 });
  fern(painted, r, 1640, 690, 62, 6, moss, 0.42); fern(painted, r, 1794, 800, 70, 7, moss, 0.4); fern(painted, r, 226, 806, 60, 6, moss, 0.5);
  // Tiny paw prints between the stand and the nest, and a few leaves Pip dropped
  for (let i = 0; i < 8; i++) { const x = 1196 + i * 27, y = 786 - i * 2 + (i % 2 ? 8 : 0); for (const [ox, oy, z] of [[0, 0, 11], [8, -4, 5], [10, 0, 5], [8, 4, 5]]) { dab(painted, tips.soft[0], x + ox, y + oy * 0.8, z * 1.7, z, 0, rgb('#7d5c4c'), 0.62); dab(painted, tips.soft[0], x + ox + z * 0.35, y + oy * 0.8 + z * 0.3, z, z * 0.4, 0, rgb('#fbe6b2'), 0.4); } }
  for (const [x, y, len, a] of [[1412, 792, 22, 0.4], [1452, 806, 18, 2.8], [1604, 800, 22, -0.4], [1356, 812, 16, 1.0]]) { shadowOf(painted, x + Math.cos(a) * len * 0.5 + 2, y + Math.sin(a) * len * 0.5 + 4, len * 1.4, 9, 0.5); ovalLeaf(painted, x, y, len, a, autumn, 0.55, 0.3); }
  nest(painted, r, NEST);
  for (const [x, y, z, side] of [[906, 640, 10, 1], [924, 646, 14, 1], [1664, 772, 15, -1], [1686, 780, 11, -1], [258, 800, 14, 1]]) mushroom(painted, r, x, y, z, side);
  // Pebbles and tufts, far to near, and nothing in the middle
  const bits = [];
  for (let i = 0; i < 190; i++) bits.push([630 + r() * 440, r() * W, 'pebble']);
  for (let i = 0; i < 420; i++) bits.push([700 + r() * 400, r() * W, 'grass']);
  for (const [y, x, kind] of bits.sort((a, b) => a[0] - b[0])) {
    const near = clamp((y - 600) / 480), side = smooth(520, 860, Math.hypot(x - 1000, (y - 760) * 1.1)), light = pool(x, y), busy = Math.abs(x - NEST.x) < 150 && y < 775 || Math.abs(x - 1170) < 150 && y < 770;
    if (busy) continue;
    if (kind === 'pebble' && r() < 0.32 + side * 0.6) { const z = 2.5 + r() * 4 + near * 4, to = Math.sign(1170 - x); dab(painted, tips.soft[0], x - to * z * 0.5, y + z * 0.4, z * 3, z * 1.2, 0, rgb('#57474f'), 0.45); dab(painted, pick(r, tips.leaf), x, y, z * 2, z * 1.15, 0.1, sand(light + 0.08), 0.95); dab(painted, pick(r, tips.leaf), x + to * z * 0.25, y - z * 0.22, z, z * 0.42, 0.1, sand(light + 0.4), 0.7); }
    if (kind === 'grass' && side > 0.35 + r() * 0.5) tuft(painted, r, x, y, 11 + near * 20, 6, moss, 0.2 + light * 0.5);
  }
  // The room rests in shade at its edges; the light pools stay clear
  glaze(painted, (x, y, v) => {
    const edge = 1 - 0.26 * smooth(640, 1120, Math.hypot((x - 1000) * 0.9, (y - 620) * 1.35)), d = Math.hypot(x - HEART.x, (y - 640) * 1.3), halo = y > 560 ? 0.2 * Math.exp(-((d / 150) ** 2)) : 0;
    return mixc(v, rgb('#ffeebc'), halo).map((q, k) => q * (k === 2 ? edge ** 0.6 : edge));
  });
  await save(painted, 'land.webp');
}

// ---------- the magic crystal: rays of light traced through real facets ----------
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
/** One six-sided crystal standing at (x, y), as flat planes. z points at the viewer. */
function prism({ x, y, z = 0, tall, wide, lean = 0, nod = 0.16, yaw = 0.3, point = 0.34, gold = 0.7, seed }) {
  const r = rng(seed), axis = unit([Math.sin(lean), -Math.cos(lean), nod]), side = unit([Math.cos(lean), Math.sin(lean), 0]), front = [side[1] * axis[2] - side[2] * axis[1], side[2] * axis[0] - side[0] * axis[2], side[0] * axis[1] - side[1] * axis[0]].map((v) => -v);
  const at = [x, y, z], planes = [], add = (normal, d) => planes.push([...unit(normal), d + dot(unit(normal), at)]), apex = axis.map((v) => v * tall);
  for (let i = 0; i < 6; i++) {
    const a = yaw + (i / 6) * TAU + (r() - 0.5) * 0.24, out3 = side.map((v, k) => v * Math.cos(a) + front[k] * Math.sin(a)), dist = wide * (0.86 + r() * 0.2);
    add(out3.map((v, k) => v - axis[k] * 0.045), dist); // the sides open a little towards the top
    const slope = (wide / (tall * point)) * (0.8 + r() * 0.5), n3 = unit(out3.map((v, k) => v + axis[k] * slope));
    add(n3, dot(n3, apex) - r() * wide * 0.1);
    const low = unit(out3.map((v, k) => v - axis[k] * 1.1)); add(low, wide * 0.6 + r() * wide * 0.08);
  }
  add(axis.map((v) => -v), 0);
  return { planes, gold, heart: axis.map((v, k) => at[k] + v * tall * 0.44), axis, tall, wide };
}
function trace(body, o, d) {
  let enter = -1e9, leave = 1e9, first = -1, last = -1;
  body.planes.forEach((p, i) => {
    const down = p[0] * d[0] + p[1] * d[1] + p[2] * d[2], gap = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
    if (Math.abs(down) < 1e-7) { if (gap < 0) leave = -1e9; return; }
    const t = gap / down;
    if (down < 0) { if (t > enter) { enter = t; first = i; } } else if (t < leave) { leave = t; last = i; }
  });
  return { enter, leave, first, last };
}
const blues = ramp('#2a3f9a', '#2f74d2', '#62b3ee', '#aee2fb', '#eafaff', '#ffffff'), golds = ramp('#f7b548', '#ffd76f', '#fff0b4', '#fffdf0');
/** The crystal in a box of 180 x 240 units, drawn onto canvas c with a given place and size. */
function gem(c, ox, oy, k) {
  const bodies = [
    { x: 92, y: 232, z: 0, tall: 224, wide: 47, lean: 0.03, yaw: 0.75, seed: 872, point: 0.36, gold: 1.25 },
    { x: 48, y: 233, z: 26, tall: 128, wide: 26, lean: -0.24, yaw: 0.1, seed: 876, point: 0.38 },
    { x: 132, y: 233, z: 22, tall: 104, wide: 24, lean: 0.24, yaw: 0.5, seed: 874, point: 0.4 },
    { x: 112, y: 235, z: 52, tall: 62, wide: 19, lean: 0.1, yaw: 0.2, seed: 879, point: 0.42 },
    { x: 68, y: 235, z: 50, tall: 48, wide: 16, lean: -0.12, yaw: 0.45, seed: 881, point: 0.45 }
  ].map(prism), f = noise(885), key = unit([-0.45, -0.62, 0.64]);
  const look = (px, py) => {
    let best = null, body = null;
    for (const b of bodies) { const q = trace(b, [px, py, 400], [0, 0, -1]); if (q.enter < q.leave && (!best || q.enter < best.enter)) { best = q; body = b; } }
    if (!best) return null;
    const n3 = body.planes[best.first], p = [px, py, 400 - best.enter];
    let edge = 99;
    body.planes.forEach((q, i) => { if (i === best.first) return; const c2 = dot(q, n3), s = Math.sqrt(Math.max(0.02, 1 - c2 * c2)); edge = Math.min(edge, (q[3] - dot(q, p)) / s); });
    // Bend the ray into the stone, then follow it from facet to facet
    const eta = 0.68, cos = n3[2], bend = eta * cos - Math.sqrt(1 - eta * eta * (1 - cos * cos));
    let dir = [n3[0] * bend, n3[1] * bend, -eta + n3[2] * bend], at = p, warm = 0, inner = 0, seam = 0, spark = 0;
    for (let b = 0, share = 0.52; b < 3; b++, share *= 0.6) {
      const start = at.map((v, i) => v + dir[i] * 0.01), { leave, last } = trace(body, start, dir);
      if (last < 0) break;
      for (let i = 0; i < 6; i++) { const t = (leave * (i + 0.5)) / 6, q = start.map((v, m) => v + dir[m] * t - body.heart[m]), along = dot(q, body.axis), out2 = dot(q, q) - along * along; warm += share * (leave / body.wide / 6) * Math.exp(-out2 / (body.wide * 0.5) ** 2 - (along / (body.tall * 0.25)) ** 2); }
      at = start.map((v, m) => v + dir[m] * leave);
      const wall = body.planes[last]; let near = 99;
      body.planes.forEach((q, i) => { if (i !== last) near = Math.min(near, q[3] - dot(q, at)); });
      seam += share * smooth(body.wide * 0.05, 0, near);
      const tone = 0.5 + 0.5 * Math.sin(wall[0] * 5.1 + wall[1] * 3.7 + wall[2] * 2.3 + 1);
      inner += share * tone; spark += b ? share * tone * tone * 1.7 * Math.exp(-(((at[1] - body.heart[1]) / (body.tall * 0.3)) ** 2)) : 0;
      const back = 2 * dot(dir, wall); dir = dir.map((v, m) => v - wall[m] * back);
    }
    const rise = clamp((body.heart[1] + body.tall * 0.44 - py) / body.tall), front = dot(n3, key), haze = fbm(f, px / 15 + n3[0] * 9, py / 32, 3) - 0.5;
    const sheen = smooth(0.56, 0.72, f((px + py * 0.5) / 15 + n3[0] * 20, 4)) * 0.09;
    let lum = -0.08 + smooth(-0.1, 1, front) * 0.42 + inner * 0.48 + haze * 0.2 + sheen + seam * 0.1 + smooth(0.6, 1, rise) * 0.16;
    const line = smooth(1.15, 0, edge) * smooth(0.25, 0.8, f(px / 24 + n3[0] * 5, py / 24));
    const facet = 0.5 + 0.5 * Math.sin(n3[0] * 6 + n3[1] * 9 + 0.6), heat = clamp((warm * (0.42 + 0.95 * facet) + spark * 0.8 - 0.1) * body.gold), cold = blues(clamp(lum + line * 0.4));
    // From blue through cream to gold, so the two never turn green
    const cream = mixc(cold, rgb('#fff3cf'), smooth(0.1, 0.62, heat) * 0.92), hot = golds(clamp(0.02 + (heat - 0.4) * 1.1 + inner * 0.35 + front * 0.1));
    return mixc(mixc(cream, hot, smooth(0.34, 0.75, heat) * 0.95), [1, 1, 1], line * 0.4);
  };
  const face = canvas(c.w / c.s, c.h / c.s, c.s), e = 0.25 / c.s;
  fill(face, (x, y) => {
    let sum = [0, 0, 0], hits = 0;
    for (const [dx, dy] of [[-e, -e], [e, -e], [-e, e], [e, e]]) { const q = look((x + dx - ox) / k, (y + dy - oy) / k); if (q) { hits++; sum = sum.map((v, i) => v + q[i]); } }
    return hits ? [...sum.map((v) => v / hits), hits / 4] : null;
  }, [ox, oy, 180 * k, 240 * k]);
  const z = 1 / Math.max(1, c.s / 2.5);
  over(c, paintOver(face, { seed: 886, sizes: [8, 4, 2].map((v) => v * k * z), flow: () => 1.35, jitter: 0.03, threshold: 0.025, impasto: 0.14, length: 3, ragged: 0 })); over(c, face, 0.62);
}
const glint = (c, x, y, z, color = [1, 1, 1], a = 0.95) => { dab(c, tips.soft[0], x, y, z * 1.7, z * 1.7, 0, color, 0.7 * a); for (let i = 0; i < 4; i++) blade(c, x, y, z * (i % 2 ? 1.5 : 1.1), z * 0.24, (i * Math.PI) / 2, color, a); };

async function gemLayer() {
  const c = canvas(GEM.width, GEM.height, quick ? 1.5 : 2.5);
  fill(c, (x, y) => { const d = Math.hypot((x - 90) / 90, (y - 128) / 112); return [...mixc(rgb('#fff0b8'), rgb('#9edcff'), smooth(0.4, 0.9, d)), 0.5 * smooth(1, 0.45, d)]; });
  gem(c, 0, 0, 1);
  const r = rng(887); // moss closes around its foot
  for (let i = 0; i < 26; i++) { const o = (i / 25) * 2 - 1; tuft(c, r, 90 + o * 66, 239 - 2 * (1 - o * o), 7 + r() * 8, 5, moss, 0.62 - Math.abs(o) * 0.1, 0.3); }
  glint(c, 78, 62, 9); glint(c, 122, 128, 5); glint(c, 40, 142, 5);
  await save(c, 'crystal.png', { palette: true, quality: 95, dither: 0.6 });
}
async function big() {
  const c = canvas(400, 400, quick ? 1.5 : 3), k = 1.6;
  gem(c, 200 - 90 * k, 200 - 121 * k, k);
  glint(c, 184, 104, 15); glint(c, 254, 214, 8); glint(c, 120, 226, 8); 
  const raw = await sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).png().toBuffer();
  for (const m of [1, 2, 3]) await sharp(raw).resize(400 * m, 400 * m).png({ compressionLevel: 9, palette: true, quality: 95, dither: 0.6 }).toFile(path.join(out, `crystalBig${m > 1 ? `@${m}x` : ''}.png`));
}

// ---------- light: the moment the crystal wakes the forest ----------
const FACES = [[545, 458, 92, 100], [700, 610, 72, 80], [1330, 672, 88, 84]];
/** 0 on a face, 1 away from it. */
const clear = (x, y) => FACES.reduce((v, [fx, fy, rx, ry]) => v * smooth(0.75, 1.7, Math.hypot((x - fx) / rx, (y - fy) / ry)), 1);
async function light() {
  const S = quick || 0.8, c = canvas(W, H, S), f = noise(891), r = rng(892);
  const warm = rgb('#ffd873'), pale = rgb('#fff3c4'), cool = rgb('#b4e8ff');
  fill(c, (x, y) => {
    const dx = x - HEART.x, dy = y - HEART.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), qx = Math.cos(a) * 4 + 31, qy = Math.sin(a) * 4 + 26;
    const wide = smooth(0.44, 0.66, fbm(f, qx * 1.5, qy * 1.5, 2)), thin = smooth(0.5, 0.74, fbm(f, qx * 5 + 40, qy * 5, 2)), hue = smooth(0.4, 0.62, f(qx * 1.7 + 90, qy * 1.7));
    const fade = Math.exp(-d / 640) * smooth(20, 170, d), dust = 0.8 + 0.4 * fbm(f, x / 60, y / 60, 3);
    const ring = 0.2 * Math.exp(-(((d - 360) / 70) ** 2)) + 0.12 * Math.exp(-(((d - 640) / 110) ** 2)), core = 0.5 * Math.exp(-((d / 165) ** 2)) + 0.32 * Math.exp(-d / 240);
    const ray = (wide * 0.74 + thin * 0.5) * fade * dust * (1 - 0.42 * smooth(560, 700, y)), alpha = clamp(ray + ring * 0.6 + core) * (0.22 + 0.78 * clear(x, y)) * (1 - 0.72 * smooth(1.12, 0.8, Math.hypot((x - 1168) / 84, (y - 540) / 122)));
    const color = mixc(mixc(warm, cool, hue * 0.85 * smooth(90, 300, d)), pale, clamp(core * 1.1 + thin * 0.25));
    return [...color, Math.min(0.86, alpha)];
  });
  const soft = blurred(c, 2.2);
  for (let i = 0; i < 210; i++) {
    const a = r() * TAU, d = 120 + r() ** 0.8 * 900, x = HEART.x + Math.cos(a) * d, y = HEART.y + Math.sin(a) * d * 0.72, z = 2.5 + r() ** 3 * 13, color = r() < 0.66 ? rgb('#fff1b8') : rgb('#d2f1ff');
    if (clear(x, y) < 0.8 || y > 1060 || x < 20 || x > 1980) continue;
    if (z > 6) glint(soft, x, y, z, color, 0.95); else { dab(soft, tips.soft[0], x, y, z * 3.4, z * 3.4, 0, color, 0.5); dab(soft, tips.soft[0], x, y, z * 1.3, z * 1.3, 0, [1, 1, 0.94], 1); }
  }
  await save(soft, 'light.webp', { quality: 74, alphaQuality: 80 });
}

// ---------- foreground ----------
async function foreground() {
  const S = quick ? 0.5 : 0.7, c = canvas(W, H, S), { w, h } = c, r = rng(901), f = noise(902), dark = ramp('#1a2e27', '#25422f', '#3d6236', '#6d8440', '#a9a656');
  const height = new Float32Array(w * h).fill(-30), ids = new Int16Array(w * h).fill(-1);
  [[-40, 1050, 190, 110], [120, 1110, 130, 62], [2040, 1050, 200, 120], [1880, 1112, 130, 60], [-60, 90, 130, 190], [2060, 80, 130, 200], [40, -40, 220, 90], [1960, -40, 220, 90]].forEach(([x, y, rx, ry], i) => addRock(height, ids, w, h, S, { x, y, rx, ry, turn: 0, z: 0, tall: 50, id: i, seed: 1900 + i * 9 }));
  const L = lightRelief(height, w, h, S, { ao: 14, cast: 0 }), stone = rgb('#6d6a72'), green = rgb('#4f6a40');
  fill(c, (x, y) => {
    const j = Math.min(h - 1, Math.floor(y * S)) * w + Math.min(w - 1, Math.floor(x * S));
    if (ids[j] < 0) return null;
    const dx = HEART.x - x, dy = HEART.y - y, d = Math.hypot(dx, dy) || 1, rim = Math.max(0, (L.nx[j] * dx + L.ny[j] * dy) / d), a = mixc(stone, green, smooth(0.4, 0.65, fbm(f, x / 70, y / 60, 3)));
    return a.map((v, k) => v * (0.42 * [0.9, 0.95, 1.1][k] * L.corner[j] + rim * 0.3 * [1.1, 1, 0.85][k]));
  });
  const done = paintOver(c, { seed: 903, sizes: [30, 14], jitter: 0.06, impasto: 0.2 });
  for (const [x, y, rx, ry] of [[-20, 0, 170, 80], [2030, 0, 180, 90], [-10, 1090, 130, 60], [2010, 1090, 140, 64]]) foliage(done, r, { x, y, rx, ry, leaves: dark, size: 20, puffs: 9, density: 0.8, sun: 0.5, light: [x < 1000 ? 0.6 : -0.6, y < 500 ? 0.5 : -0.6, 0.4] });
  for (const [x, y, len] of [[70, 1140, 220], [230, 1160, 130], [1930, 1140, 230], [1770, 1160, 130]]) fern(done, r, x, y, len, 7, dark, 0.38);
  await save(blurred(done, 2.6), 'foreground.webp', { quality: 70, alphaQuality: 70 });
}

// ---------- layout and previews ----------
const whole = { x: 0, y: 0, width: W, height: H };
const layout = {
  world: { width: W, height: H },
  layers: { far: whole, land: whole, light: whole, foreground: whole },
  crystal: { ...GEM, center: { x: GEM.x + GEM.width / 2, y: GEM.y + GEM.height / 2 }, foot: { x: STAND.x, y: STAND.top }, tapRadius: 120 },
  crystalBig: { width: 400, height: 400 },
  lightSource: { ...HEART, colors: ['#ffe9b4', '#a8d3ee'] },
  daylight: { x: DOORWAY.x, y: DOORWAY.y, radiusX: DOORWAY.rx, radiusY: DOORWAY.ry },
  stand: { x: STAND.x, top: STAND.top, foot: STAND.foot, width: 220 },
  nest: { ...NEST, width: 250, top: 655, foot: 766, inside: { x: NEST.x, y: NEST.y + 6 } },
  standing: SPOT,
  drawOrder: ['far', 'land', 'crystal', 'characters', 'light', 'foreground']
};
const exists = (file) => access(file).then(() => true, () => false);
const RIGS = {
  mia: { size: [400, 640], foot: [200, 616], scale: 0.54, order: ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'] },
  oliver: { size: [300, 420], foot: [150, 400], scale: 0.5, order: ['armBack', 'legBack', 'legFront', 'body', 'earBack', 'earFront', 'head', 'smile', 'armFront'] }
};
const partFile = (dir, name, part) => path.join(dir, `${name}${part[0].toUpperCase()}${part.slice(1)}.png`);
/** Puts a character together from its finished parts, standing still. */
async function person(name, dir) {
  const { size, order } = RIGS[name], parts = JSON.parse(await readFile(path.join(dir, 'layout.json'), 'utf8'))[name], K = 1.5;
  const pieces = await Promise.all(order.map(async (part) => { const q = parts[part]; return { input: await sharp(partFile(dir, name, part)).resize(Math.round(q.width * K), Math.round(q.height * K), { fit: 'fill' }).png().toBuffer(), left: Math.round(q.x * K), top: Math.round(q.y * K) }; }));
  return sharp({ create: { width: size[0] * K, height: size[1] * K, channels: 4, background: '#0000' } }).composite(pieces).png().toBuffer();
}
/** Only a stand-in: a small brown furry shape, 150 units tall, so Pip's size and place can be judged. */
async function pipStandIn() {
  const c = canvas(180, 160, 2), r = rng(911), brown = ramp('#5a3d2c', '#8a6040', '#b98a5a', '#e2ba84');
  const ball = (x, y, rx, ry, colors, base) => { for (let i = 0; i < rx * ry * 0.5; i++) { const a = r() * TAU, d = Math.sqrt(r()), u = Math.cos(a) * d, v = Math.sin(a) * d; dab(c, pick(r, tips.bristle), x + u * rx, y + v * ry, 13, 3.4, Math.atan2(v + 0.4, u), colors(clamp(base - u * 0.26 - v * 0.24 + (r() - 0.5) * 0.24)), 0.85); } };
  for (const x of [54, 124]) ball(x, 28, 15, 17, brown, 0.4);
  for (const x of [66, 112]) ball(x, 146, 18, 8, brown, 0.35);
  ball(90, 108, 48, 42, brown, 0.42); ball(90, 62, 50, 42, brown, 0.52); ball(88, 116, 28, 28, ramp('#c79a68', '#f0d3a2'), 0.6); ball(86, 76, 24, 16, ramp('#c79a68', '#f3dbb0'), 0.7);
  for (const x of [68, 104]) { dab(c, tips.soft[0], x, 58, 22, 24, 0, rgb('#241a1c'), 1); dab(c, tips.soft[0], x, 58, 18, 20, 0, rgb('#241a1c'), 1); dab(c, tips.soft[0], x - 3, 53, 9, 9, 0, [1, 1, 1], 1); }
  dab(c, tips.soft[0], 86, 71, 15, 11, 0, rgb('#4a2c28'), 1);
  return sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).png().toBuffer();
}
async function preview() {
  await writeFile(path.join(out, 'layout.json'), JSON.stringify(layout, null, 2) + '\n');
  const K = 1.28, at = async (file, b) => ({ input: await sharp(typeof file === 'string' ? path.join(out, file) : file).resize(Math.round(b.width * K), Math.round(b.height * K), { fit: 'fill' }).png().toBuffer(), left: Math.round(b.x * K), top: Math.round(b.y * K) });
  const art = path.join(root, 'art-drafts/cast');
  const shade = canvas(140, 32, 1); fill(shade, (x, y) => [0.25, 0.18, 0.2, 0.55 * smooth(1, 0.1, Math.hypot((x - 70) / 66, (y - 16) / 15))]);
  const under = await sharp(bytes(shade), { raw: { width: 140, height: 32, channels: 4 } }).png().toBuffer(), people = [];
  for (const [name, q] of Object.entries(RIGS)) {
    const spot = SPOT[name], k = q.scale * Math.min(1.05, Math.max(0.78, 0.8 + ((spot.y - 575) / 140) * 0.2));
    people.push(await at(under, { x: spot.x - 70, y: spot.y - 16, width: 140, height: 32 }), await at(await person(name, art), { x: spot.x - q.foot[0] * k, y: spot.y - q.foot[1] * k, width: q.size[0] * k, height: q.size[1] * k }));
  }
  people.push(await at(under, { x: SPOT.pip.x - 70, y: SPOT.pip.y - 16, width: 140, height: 32 }), await at(await pipStandIn(), { x: SPOT.pip.x - 88, y: SPOT.pip.y - 153, width: 176, height: 157 }));
  const world = async (extra) => {
    const base = await sharp(path.join(out, 'far.jpg')).resize(W * K, H * K).composite([await at('land.webp', whole), await at('crystal.png', GEM), ...people, ...extra, await at('foreground.webp', whole)]).png().toBuffer();
    return (wide, high, name) => sharp(base).extract({ left: Math.round((1000 - wide / 2) * K), top: 0, width: Math.round(wide * K), height: Math.round(high * K) }).resize(wide, high).png().toFile(path.join(out, name));
  };
  const calm = await world([]);
  await calm(1950, 900, 'preview.png'); await calm(1200, 900, 'preview-tablet.png');
  await (await world([await at('light.webp', whole)]))(1950, 900, 'preview-light.png');
}

// ---------- run ----------
const layers = { far, land, gem: gemLayer, big, light, foreground, preview }, only = process.argv[2];
await mkdir(out, { recursive: true });
for (const [name, paint] of Object.entries(layers)) if (!only || name.startsWith(only)) { const t = Date.now(); await paint(); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)}s`); }
