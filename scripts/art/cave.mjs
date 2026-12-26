// The Magical Forest, scene 5: the cave with the round stone door.
// Usage: node scripts/art/cave.mjs [far|land|door|shapes|foreground|preview]
// Without a name everything is painted, layers side by side. SCALE=0.6 makes a quick sketch.
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import {
  rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, blurred, blurField, over, fill, glaze, bytes, tips, dab, blade, pick,
  paintOver, lightRelief, addRock, foliage
} from './kit.mjs';

const out = path.join(import.meta.dirname, '../../art-drafts/cave');
const W = 2000, H = 1100;
const quick = Number(process.env.SCALE) || 0;
const TAU = Math.PI * 2;

// ---------- where things are, in world units ----------
const DOOR = { x: 1115, y: 488, r: 212 };
const HOLE = { x: 1115, y: 494, r: 190, floor: 676 };
const GLOW = { x: 1128, y: 560 };
const SOCKETS = { circle: { x: 995, y: 490 }, square: { x: 1115, y: 490 }, star: { x: 1235, y: 490 } };
const ROLL = { x: 1500, y: 488 }; // where the door comes to rest
const DOOR_BOX = 460, SHAPE_BOX = 128;
const LIGHT = [0.6, -0.56, 0.57];

// Distance to each clue shape: below 0 is inside. Used for sockets and pieces alike.
const shapes = {
  circle: (x, y) => Math.hypot(x, y) - 48,
  square: (x, y) => { const a = Math.abs(x) - 33, b = Math.abs(y) - 33; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 11; },
  star: (x, y) => {
    const a = Math.atan2(x, -y), k = TAU / 5, t = Math.abs(((a % k) + k * 1.5) % k - k / 2), d = Math.hypot(x, y);
    // One edge of the star, from an outer tip to an inner corner
    const px = d * Math.cos(t), py = d * Math.sin(t), ax = 53, ay = 0, bx = 28 * Math.cos(k / 2), by = 28 * Math.sin(k / 2);
    const ex = bx - ax, ey = by - ay, u = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey));
    const gap = Math.hypot(px - ax - ex * u, py - ay - ey * u), side = (px - ax) * ey - (py - ay) * ex;
    return (side > 0 ? gap : -gap) - 6;
  }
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
  const c = canvas(W, H, quick || 1), r = rng(501), f = noise(502);
  const sky = ramp('#8fbcb9', '#b5d0b8', '#e6dfae', '#f7e3ae', '#f0dba6');
  const glow = (x, y) => Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.8, y - SUNSPOT.y) / 380);
  fill(c, (x, y) => {
    const cloud = smooth(0.5, 0.75, fbm(f, x / 260, y / 80)) * 0.5;
    return mixc(mixc(sky(y / 520), rgb('#fff3d2'), cloud), rgb('#fffbe6'), clamp(glow(x, y) * 1.25));
  });
  // Rows of trees, each nearer row darker and greener
  const rows = [
    { base: 400, tall: 250, color: '#a9c1a4', lightC: '#f0e2ae', n: 46, fog: 0.5 },
    { base: 450, tall: 330, color: '#92b394', lightC: '#e6dfa0', n: 30, fog: 0.36 },
    { base: 500, tall: 430, color: '#6c9779', lightC: '#d3d58a', n: 19, fog: 0.24 }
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
  let done = paintOver(c, { seed: 7, sizes: [34, 17, 9], flow: (x, y) => (y < 300 ? 0.1 : -Math.PI / 2), jitter: 0.03, impasto: 0.12, threshold: 0.03, ragged: 0 });
  // Shafts of light falling from the upper right
  const beam = noise(511);
  glaze(done, (x, y, v) => {
    const a = Math.atan2(y + 120, x - 1880), d = Math.hypot(x - 1880, y + 120);
    const ray = smooth(0.46, 0.74, fbm(beam, a * 11, 1, 2)) * smooth(150, 500, d) * (1 - smooth(1100, 2000, d));
    return mixc(v, rgb('#fff4cf'), ray * 0.62);
  });
  await save(done, 'far.jpg');
}

// ---------- land ----------
const between = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); }
  return pts.at(-1)[1];
};
const hillTop = (x) => between([[752, 700], [790, 610], [828, 500], [872, 392], [930, 290], [1005, 205], [1100, 150], [1210, 124], [1360, 134], [1520, 176], [1680, 216], [1840, 236], [2000, 240]], x);
const pathLine = (x) => between([[0, 738], [560, 732], [820, 738], [1115, 742], [2000, 740]], x);
const pathHalf = (x) => between([[0, 34], [520, 36], [760, 44], [980, 60], [1180, 62], [1420, 42], [1640, 14], [1720, 0]], x);

const stoneColors = ['#aba08a', '#bdab8c', '#959a94', '#a8937f', '#b1ab98', '#8f958c'].map(rgb);

function hillStones() {
  const r = rng(77), list = [];
  // Large stones placed by hand give the cliff its shape
  const big = [
    [846, 616, 72, 88, 0.12, 30], [906, 486, 66, 96, 0.3, 22], [972, 330, 92, 70, -0.65, 20], [1118, 212, 164, 62, 0.02, 42],
    [1322, 268, 112, 88, 0.4, 20], [1400, 452, 104, 118, 0.1, 26], [1534, 452, 98, 142, -0.06, 20], [1404, 622, 100, 78, 0.05, 42], [1600, 616, 116, 86, -0.05, 26],
    [1668, 400, 118, 138, 0.12, -2], [1800, 560, 124, 142, -0.08, 0], [1500, 242, 120, 60, 0.15, 6], [1880, 380, 130, 112, 0.1, -10], [1965, 600, 96, 120, 0, 8]
  ];
  for (const [x, y, rx, ry, turn, z] of big) list.push({ x, y, rx, ry, turn, z });
  for (let i = 0; i < 80; i++) {
    const x = 790 + r() * 1240, y = 200 + r() * 490, k = 16 + r() ** 2 * 44;
    if (y < hillTop(x) + k * 0.7 || (x > 1330 && r() < 0.6)) continue;
    list.push({ x, y, rx: k * (1 + r() * 0.5), ry: k * (0.7 + r() * 0.4), turn: (r() - 0.5) * 0.8, z: (y - 200) * 0.03 - 8 });
  }
  // The ring around the opening
  const count = 13;
  for (let i = 0; i < count; i++) {
    const a = Math.PI * (0.9 + (i / (count - 1)) * 1.2), d = 236 + (r() - 0.5) * 12, k = i === 6 ? 1.12 : 0.9 + r() * 0.2;
    list.push({ x: HOLE.x + Math.cos(a) * d, y: HOLE.y + Math.sin(a) * d, rx: 44 * k, ry: 47 * k, turn: a + (r() - 0.5) * 0.3, z: 70 + r() * 8, tall: 30, ring: true });
  }
  // Corner stones that close the gaps beside the round door
  list.push({ x: 944, y: 664, rx: 58, ry: 44, turn: 0.2, z: 72, tall: 30, ring: true }, { x: 1288, y: 662, rx: 60, ry: 46, turn: -0.2, z: 72, tall: 30, ring: true });
  // Flat slabs the door rolls along
  for (let x = 900, i = 0; x < 1700; i++) { const wid = 34 + r() * 26; list.push({ x: x + wid, y: 706 + (r() - 0.5) * 4, rx: wid + 5, ry: 17, turn: (r() - 0.5) * 0.04, z: 84, tall: 14, slab: true }); x += wid * 2 - 4; }
  return list;
}

/** The rocky hillside with the opening in it, as painted pixels. */
function hill(S) {
  const c = canvas(W, H, S), { w, h } = c, size = w * h, height = new Float32Array(size).fill(-60), ids = new Int16Array(size).fill(-1), f = noise(80);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = px / S, y = py / S, top = hillTop(x) + (fbm(f, x / 38, 4, 3) - 0.5) * 34;
    if (y < top || y > 716 || x < 752) continue;
    const j = py * w + px;
    height[j] = (y - 200) * 0.03 - 6 + fbm(f, x / 30, y / 30, 3) * 14 - 22 * (1 - smooth(0, 60, y - top)); ids[j] = 0;
  }
  const list = hillStones();
  list.forEach((q, i) => addRock(height, ids, w, h, S, { ...q, id: i + 1, seed: 300 + i * 7 }));
  // Grain, cracks and layers in the stone
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const j = py * w + px;
    if (ids[j] < 0) continue;
    const x = px / S, y = py / S, crack = Math.abs(fbm(f, x / 46 + ids[j] * 3, y / 34, 3) - 0.5);
    height[j] += (fbm(f, x / 12, y / 9, 2) - 0.5) * 2.6 - (1 - smooth(0, 0.018, crack)) * 3;
  }
  // The opening itself
  const inside = new Uint8Array(size);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = px / S, y = py / S, j = py * w + px, stone = list[ids[j] - 1];
    const wobble = (f(x / 20, y / 20) - 0.5) * 8, round = Math.hypot(x - HOLE.x, y - HOLE.y) < HOLE.r + wobble, foot = y > 560 && y < 704 && Math.abs(x - HOLE.x) < 168 + wobble * 1.5;
    if ((round || foot) && !stone?.ring && !stone?.slab) { inside[j] = 1; height[j] = -30; }
  }
  const L = lightRelief(height, w, h, S, { light: LIGHT, ao: 13, castLength: 110 });
  const mossDark = rgb('#4d6b34'), mossLight = rgb('#a3b04c'), earth = rgb('#6c6144');
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const j = py * w + px, i = j * 4, x = px / S, y = py / S;
    if (ids[j] < 0 || inside[j]) continue;
    const stone = list[ids[j] - 1], n1 = fbm(f, x / 60 + 7, y / 60, 4), n2 = fbm(f, x / 14, y / 14, 3);
    let a = stone ? stoneColors[ids[j] % stoneColors.length] : earth;
    a = mixc(a, rgb('#7d7a68'), smooth(0.45, 0.7, n1) * 0.5);
    a = mixc(a, rgb('#c9b58c'), smooth(0.55, 0.75, fbm(f, x / 34 + 60, y / 20, 3)) * 0.55);
    // Moss settles where the stone faces up, and in damp corners
    const up = -L.ny[j], moss = clamp(smooth(0.18, 0.62, up + (n1 - 0.5) * 1.2 + (n2 - 0.5) * 0.25) + (stone ? 0 : 0.8) + smooth(0.75, 0.4, L.corner[j]) * 0.35) * (stone?.slab ? 0.35 : 1);
    a = mixc(a, mixc(mossDark, mossLight, clamp(n2 * 1.5 - 0.25)), moss * 0.92);
    const dapple = 0.74 + 0.5 * smooth(0.38, 0.62, fbm(f, x / 120 + 30, y / 90, 3)), face = 0.58 + 0.42 * Math.exp(-(((x - 1130) / 330) ** 2)) + 0.16 * smooth(330, 160, y);
    const rim = smooth(26, 0, Math.hypot(x - HOLE.x, y - HOLE.y) - HOLE.r) * smooth(690, 640, y);
    const col = lit(a, L.sun[j] * dapple * face * 1.08, L.corner[j] ** 1.35 * (0.62 + 0.3 * Math.max(0, up)), 0.05 * Math.max(0, L.ny[j])).map((v, k) => v + rim * 0.16 * Math.max(0, L.ny[j] * Math.sign(GLOW.y - y) * -1 + 0.35) * [1, 0.7, 0.35][k]);
    c.p[i] = clamp(col[0]); c.p[i + 1] = clamp(col[1]); c.p[i + 2] = clamp(col[2]); c.p[i + 3] = 1;
  }
  over(c, cave(S, inside));
  return c;
}

/** Inside the cave: rings of stone, lit by something warm further in. */
function cave(S, inside) {
  const c = canvas(W, H, S), { w, h } = c, size = w * h, height = new Float32Array(size).fill(-200), ids = new Int16Array(size).fill(-1), r = rng(140), f = noise(141);
  const list = [];
  for (const [ring, rad, k] of [[0, 122, 44], [1, 208, 74]]) {
    const cx = GLOW.x + (HOLE.x - GLOW.x) * ring, cy = GLOW.y - 26 + (HOLE.y - GLOW.y + 26) * ring, n = 10 + ring * 2;
    for (let i = 0; i < n; i++) { const a = Math.PI * (0.84 + (i / (n - 1)) * 1.32) + (r() - 0.5) * 0.24, z = k * (0.75 + r() * 0.55); list.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad, rx: z * 1.2, ry: z, turn: r() * TAU, z: ring * 40 + r() * 16, tall: z * 0.7, ring }); }
  }
  list.forEach((q, i) => addRock(height, ids, w, h, S, { ...q, id: i, seed: 900 + i * 3 }));
  const L = lightRelief(height, w, h, S, { ao: 9, cast: 0 });
  const warm = [1.42, 1.02, 0.6], glow = ramp('#fff3c4', '#ffdf92', '#f0b55c', '#c07c40', '#7a4f3c'), cool = [0.46, 0.48, 0.66];
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const j = py * w + px, i = j * 4;
    if (!inside[j]) continue;
    const x = px / S, y = py / S, dx = GLOW.x - x, dy = GLOW.y - 20 - y, d = Math.hypot(dx, dy), near = Math.exp(-d / 105);
    let col;
    const floor = 604 + Math.abs(x - GLOW.x) * 0.28 + (f(x / 16, 2) - 0.5) * 8;
    if (y > floor) {
      const t = (y - floor) / 95, a = mixc(rgb('#c4a878'), rgb('#7d6d5a'), t + (fbm(f, x / 22, y / 6, 3) - 0.5));
      col = a.map((v, k) => v * (warm[k] * (0.25 + 1.0 * Math.exp(-Math.hypot(dx * 0.8, (y - 600) * 1.5) / 110)) + cool[k] * 0.5));
      col = mixc(col, rgb('#5d5140'), smooth(650, 696, y) * 0.75);
    } else if (ids[j] >= 0) {
      const face = Math.max(0, (L.nx[j] * dx + L.ny[j] * dy) / (d + 1) + 0.25 * L.nz[j]), a = mixc(rgb('#7f7873'), rgb('#a39682'), fbm(f, x / 20, y / 20));
      col = a.map((v, k) => v * (warm[k] * face * (0.16 + 1.9 * near) + cool[k] * 0.62 * L.corner[j] + warm[k] * 0.06));
      if (!list[ids[j]].ring) col = mixc(col, [0.98, 0.8, 0.5], 0.42);
    } else col = glow(clamp(d / 135 + (fbm(f, x / 24, y / 24) - 0.5) * 0.25));
    col = mixc(col, [1, 0.9, 0.64], clamp(near * 0.6));
    const mouth = smooth(95, 196, Math.hypot(x - GLOW.x + 6, (y - 530) * 1.05)) * (y > floor ? 0.4 : 1);
    col = col.map((v, k) => v * (1 - mouth * [0.6, 0.57, 0.46][k]));
    c.p[i] = clamp(col[0]); c.p[i + 1] = clamp(col[1]); c.p[i + 2] = clamp(col[2]); c.p[i + 3] = 1;
  }
  return c;
}

const groundNoise = noise(61);
/** How much sun reaches the ground, 0–1: brightest along the path and at the door. */
const sunAt = (x, y) => {
  const spots = smooth(0.4, 0.62, fbm(groundNoise, x / 150, y / 42, 3));
  const stage = Math.exp(-(((x - 950) / 620) ** 2) - ((y - 735) / 85) ** 2), low = 1 - smooth(780, 1000, y) * 0.75;
  return clamp((0.22 + spots * 0.62) * low + stage * 0.56);
};
const pathAt = (x, y) => {
  const edge = (fbm(groundNoise, x / 40 + 9, y / 18, 3) - 0.5) * 30;
  return 1 - smooth(-10, 9, Math.abs(y - pathLine(x)) - pathHalf(x) + edge);
};
const horizon = (x) => 470 + (fbm(groundNoise, x / 90, 40, 2) - 0.5) * 30;
const grassColor = ramp('#2f5232', '#4a7238', '#7f9a43', '#c4bd58', '#ecd47a');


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

/** A little cluster of cave crystals, each with a lit and a shaded side. */
function crystals(c, r, x, y, size, count) {
  const cool = ramp('#3f6f86', '#6fb0bd', '#b7e3dd', '#f4fff2');
  dab(c, tips.soft[0], x, y - size * 0.4, size * 4.4, size * 3.4, 0, rgb('#a9e4da'), 0.3);
  const list = Array.from({ length: count }, (_, i) => ({ o: count === 1 ? 0 : (i / (count - 1)) * 2 - 1, k: 0.62 + r() * 0.5 })).sort((a, b) => Math.abs(b.o) - Math.abs(a.o));
  for (const { o, k } of list) {
    const a = -Math.PI / 2 + o * 0.62, len = size * 1.7 * k * (1.1 - Math.abs(o) * 0.4), wide = size * 0.3 * (0.8 + k * 0.4), bx = x + o * size * 0.75, ux = Math.cos(a), uy = Math.sin(a);
    fill(c, (px, py) => {
      const u = ((px - bx) * ux + (py - y) * uy) / len, v = ((py - y) * ux - (px - bx) * uy) / wide, tip = u > 0.72 ? (1 - u) / 0.28 : 0.82 + u * 0.25;
      if (u < -0.08 || u > 1 || Math.abs(v) > tip) return null;
      const side = v / Math.max(tip, 0.01), glow = side < -0.35 ? 0.24 : side < 0.3 ? 0.62 : 0.42;
      return [...cool(glow + u * 0.24 + (u > 0.72 ? 0.12 : 0) + smooth(0.12, 0, Math.abs(side + 0.35)) * 0.2), 0.96 * smooth(0, 0.14, tip - Math.abs(v))];
    }, [bx - len, y - len * 1.1, len * 2, len * 1.3]);
  }
}

async function land() {
  const S = quick || 1.28, r = rng(601), c = canvas(W, H, S), f = groundNoise;
  // Ground
  fill(c, (x, y) => {
    const top = horizon(x);
    if (y < top || (y < 700 && x > 960)) return null;
    const away = 1 - smooth(470, 640, y);
    let col = grassColor(0.1 + sunAt(x, y) * 0.62 + (fbm(f, x / 26, y / 10, 3) - 0.5) * 0.3);
    const way = pathAt(x, y);
    if (way > 0) col = mixc(col, lit(mixc(rgb('#b59668'), rgb('#cdb283'), fbm(f, x / 30, y / 7, 3)), sunAt(x, y) * 0.72 * (0.9 + (f(x / 5, y / 3) - 0.5) * 0.25), 0.62), way);
    return [...mixc(col, rgb('#eee3ae'), away * 0.62), smooth(top, top + 26, y)];
  });
  const painted = paintOver(c, { seed: 21, sizes: [40, 20, 9], flow: () => 0.02, jitter: 0.07, threshold: 0.06, impasto: 0.2, ragged: 0 });

  // Middle distance: undergrowth and slender trees in the haze
  for (let i = 0; i < 26; i++) { const x = -20 + i * 33 + r() * 20, z = 20 + r() * 26; foliage(painted, r, { x, y: horizon(x) + 8, rx: z * 1.7, ry: z, leaves: pale, size: 6, puffs: 4, density: 0.8 }); }
  for (const [x, base, thick, lean] of [[262, 556, 26, 10], [668, 520, 15, -14], [742, 540, 20, 16]]) {
    limb(painted, r, [[x, base], [x + lean * 0.3, base - 130], [x + lean, base - 270], [x + lean * 1.6, base - 420]], thick, barkFar, { flare: 0.7 });
    tuft(painted, r, x, base + 3, 15, 16, pale, 0.4);
  }
  for (const [x, y, rx, ry] of [[250, 190, 150, 90], [330, 110, 120, 80], [650, 130, 120, 74], [760, 90, 130, 84], [560, 60, 130, 70]]) foliage(painted, r, { x, y, rx, ry, leaves: pale, size: 9, puffs: 15, density: 0.7 });

  // The old tree on top of the hill, and its neighbors
  for (const [x, y, rx, ry] of [[930, 200, 80, 56], [1840, 170, 110, 90], [1960, 130, 130, 120]]) foliage(painted, r, { x, y, rx, ry, leaves: ramp('#3b5c40', '#587d4b', '#8ea653', '#d6d27a'), size: 9, puffs: 16 });
  limb(painted, r, [[1300, 170], [1290, 90], [1330, 30], [1322, -60]], 62, barkNear, { flare: 1.3 });
  limb(painted, r, [[1306, 70], [1240, 20], [1180, 10], [1120, -30]], 26, barkNear, { flare: 0.2 });
  for (const [x, y, rx, ry] of [[1130, 10, 150, 70], [1440, 6, 140, 66], [1290, -30, 190, 60]]) foliage(painted, r, { x, y, rx, ry, leaves: oak, size: 11, puffs: 20 });

  over(painted, paintOver(hill(S), {
    seed: 33, sizes: [30, 14, 6.5], flow: (x, y) => 0.5 + (f(x / 90, y / 90) - 0.5) * 2, jitter: 0.08, threshold: 0.045, impasto: 0.28,
    detail: (x, y) => smooth(640, 240, Math.hypot(x - DOOR.x, y - DOOR.y))
  }));

  crystals(painted, r, 1026, 660, 20, 5); crystals(painted, r, 1208, 664, 22, 5); crystals(painted, r, 1062, 634, 10, 3);
  for (let i = 0; i < 26; i++) { const x = 1004 + r() * 224, y = 662 + r() * 30, z = 3 + r() * 5; if (Math.abs(x - 1120) < 60) continue; dab(painted, tips.soft[0], x, y + z * 0.4, z * 3, z, 0, rgb('#3d2c28'), 0.5); dab(painted, pick(r, tips.leaf), x, y, z * 2, z * 1.2, 0, rgb('#a58a6b'), 0.9); }
  // Green things growing on the rock
  for (let x = 800; x < 2010; x += 9 + r() * 12) tuft(painted, r, x, hillTop(x) + 10 + r() * 12, 13 + r() * 13, 9, oak, 0.62, 0.3);
  for (const q of hillStones()) {
    if (q.slab || q.ring || q.rx < 50) continue;
    for (let i = 0; i < 5; i++) { const o = (r() - 0.5) * 1.2, x = q.x + o * q.rx, y = q.y - q.ry * Math.sqrt(Math.max(0, 1 - o * o)) * 0.8; const free = Math.hypot(x - HOLE.x, y - HOLE.y) > HOLE.r + 30; if (free && r() < 0.75 && y > hillTop(x) + 12) tuft(painted, r, x, y, 7 + r() * 12, 4 + Math.floor(r() * 7), oak, 0.58, 0.4); }
  }
  for (const [x, y, len] of [[946, 268, 90], [968, 250, 128], [1000, 232, 70], [1262, 236, 74], [1290, 214, 116], [1312, 230, 84], [1572, 236, 150], [1600, 250, 100], [1716, 290, 130]]) vine(painted, r, x, y, len, oak, 0.52);
  for (const [x, y, len, k] of [[838, 520, 44, 6], [1040, 178, 46, 6], [1392, 552, 40, 5], [1556, 548, 50, 6], [1712, 540, 56, 7]]) fern(painted, r, x, y, len, k, oak, 0.6);

  // Bushes and stones where the rock meets the grass
  for (const [x, y, z] of [[776, 672, 44], [1772, 690, 58], [1880, 700, 74]]) { dab(painted, tips.soft[0], x - 10, y + z * 0.5, z * 3.4, z * 0.7, 0, rgb('#22351f'), 0.55); foliage(painted, r, { x, y, rx: z * 1.25, ry: z * 0.8, leaves: oak, size: 8.5, puffs: 8 }); }
  // The great tree on the left, close to us
  foliage(painted, r, { x: 330, y: 600, rx: 70, ry: 42, leaves: oak, size: 8, puffs: 7 });
  dab(painted, tips.soft[0], 60, 690, 420, 60, 0, rgb('#22351f'), 0.6);
  limb(painted, r, [[96, 690], [104, 480], [70, 260], [96, -40]], 124, barkNear, { flare: 1, strokes: 1.4 });
  limb(painted, r, [[92, 300], [170, 220], [250, 180], [330, 60]], 44, barkNear, { flare: 0.2 });
  for (const [x, y, rx, ry] of [[70, 60, 210, 110], [330, 20, 190, 90], [215, 150, 140, 74]]) foliage(painted, r, { x, y, rx, ry, leaves: oak, size: 13, puffs: 20 });

  // Grass, flowers and pebbles, from far to near
  const plants = [];
  for (let i = 0; i < 9000; i++) { const y = 540 + r() ** 0.8 * 570, x = r() * W; plants.push([y, x, 'grass']); }
  for (let i = 0; i < 110; i++) { const y = 600 + r() * 470, x = r() * W; plants.push([y, x, 'bloom']); }
  for (let i = 0; i < 130; i++) { const x = r() * 1660; plants.push([pathLine(x) + (r() - 0.5) * 2.1 * pathHalf(x), x, 'pebble']); }
  for (let x = 800; x < 1980; x += 7) if (x < 890 || x > 1690) plants.push([708 + r() * 12, x, 'edge']);
  for (let i = 0; i < 46; i++) { const x = 880 + r() * 840; if (Math.abs(x - 1115) > 90) plants.push([720 + r() * 5, x, 'sprig']); }
  for (const [x, y] of [[806, 712], [826, 718], [1752, 742]]) plants.push([y, x, 'mushroom']);
  for (const [x, y] of [[250, 700], [1850, 770], [180, 850]]) plants.push([y, x, 'fern']);
  for (const [y, x, kind] of plants.sort((a, b) => a[0] - b[0])) {
    const near = clamp((y - 500) / 560), sun = sunAt(x, y), way = pathAt(x, y), rockHere = (x > 770 && y < 716) || (x < 176 && y < 706), calm = Math.exp(-(((x - 1000) / 420) ** 2)) * smooth(790, 880, y);
    if (kind === 'grass' && !rockHere && way < 0.4 && r() > calm * 0.55) blade(painted, x, y, (9 + near * 26) * (0.6 + r() * 0.7), 1.5 + near * 2.8, -Math.PI / 2 + (r() - 0.45) * 0.9, mixc(grassColor(0.1 + sun * 0.62 + (r() - 0.4) * 0.3 * (1 - calm * 0.6)), rgb('#eee3ae'), 0.5 * (1 - smooth(500, 640, y))), 0.85, (r() - 0.5) * 0.7);
    if (kind === 'edge') tuft(painted, r, x, y, 20, 6, oak, 0.45 + sun * 0.2);
    if (kind === 'sprig') tuft(painted, r, x, y, 9 + r() * 8, 5, oak, 0.4 + sun * 0.25);
    if (kind === 'bloom' && !rockHere && way < 0.05 && calm < 0.35 && y > 610 && !(Math.abs(x - 330) < 95 && y < 655)) bloom(painted, r, x, y, 5 + near * 9);
    if (kind === 'pebble' && way > 0.3 && !(y < 722 && x > 880)) { const z = 3 + r() * 5; dab(painted, tips.soft[0], x - 2, y + z * 0.35, z * 3, z * 1.1, 0, rgb('#6b5236'), 0.5); dab(painted, pick(r, tips.leaf), x, y, z * 2, z * 1.1, 0.1, lit(rgb('#b5a78c'), 0.25 + sun * 0.5, 0.7), 0.95); dab(painted, pick(r, tips.leaf), x + z * 0.25, y - z * 0.2, z, z * 0.4, 0.1, rgb('#efe0b8'), 0.6 * sun); }
    if (kind === 'mushroom') mushroom(painted, r, x, y, 12);
    if (kind === 'fern') fern(painted, r, x, y, 70, 7, oak, 0.42);
  }
  // Low sun falls across the hill; the corners rest in shade
  const beam = noise(77);
  glaze(painted, (x, y, v) => {
    const a = Math.atan2(y + 260, x - 1900), ray = smooth(0.52, 0.78, fbm(beam, a * 15, 3, 2)) * smooth(-0.1, 0.6, 1 - Math.hypot(x - 1000, y - 400) / 860);
    const edge = 1 - 0.3 * smooth(620, 1080, Math.hypot((x - 1030) * 0.86, (y - 560) * 1.25));
    const blaze = Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.7, (y - SUNSPOT.y) * 1.5) / 170) * 0.6;
    return mixc(v, rgb('#fff0bd'), clamp(ray * 0.3 * (1 - smooth(480, 640, y)) * smooth(-24, 6, Math.hypot(x - HOLE.x, y - HOLE.y) - HOLE.r) + blaze)).map((q, k) => q * (k === 2 ? edge ** 0.7 : edge));
  });
  await save(painted, 'land.webp');
}

// ---------- door ----------
const petalShape = (x, y, cx, cy, len, wide, a) => { // pointed leaf: below 0 is inside
  const u = ((x - cx) * Math.cos(a) + (y - cy) * Math.sin(a)) / len, v = ((y - cy) * Math.cos(a) - (x - cx) * Math.sin(a)) / wide;
  return (Math.abs(v) - (1 - u * u)) * wide * 0.7;
};
async function door() {
  const S = quick ? 1 : 1.5, c = canvas(DOOR_BOX, DOOR_BOX, S), { w, h } = c, height = new Float32Array(w * h).fill(-40), f = noise(210), m = DOOR_BOX / 2, R = DOOR.r;
  const spots = Object.entries(SOCKETS).map(([name, q]) => [shapes[name], q.x - DOOR.x, q.y - DOOR.y, name]);
  const leavesAt = [[0, -128, 32, 13, -Math.PI / 2], [-40, -112, 30, 12, -2.62], [40, -112, 30, 12, -0.52], [0, 128, 32, 13, Math.PI / 2], [-40, 112, 30, 12, 2.62], [40, 112, 30, 12, 0.52]];
  const carved = (x, y) => {
    let d = 99;
    for (const q of leavesAt) d = Math.min(d, petalShape(x, y, ...q));
    return d;
  };
  const info = (x, y) => {
    const d = Math.hypot(x, y), a = Math.atan2(y, x), edge = d - R + (fbm(f, a * 5 + 20, 3, 3) - 0.5) * 6;
    let socket = 99, which = null;
    for (const [fn, sx, sy, name] of spots) { const q = fn(x - sx, y - sy); if (q < socket) { socket = q; which = name; } }
    return { d, a, edge, socket, which };
  };
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = (px + 0.5) / S - m, y = (py + 0.5) / S - m, q = info(x, y);
    if (q.edge > 0) continue;
    let z = 24 * Math.sqrt(clamp(1 - (1 - clamp(-q.edge / 16)) ** 2)); // rounded rim
    z -= 7 * smooth(182, 177, q.d); // face lies lower than the rim
    z -= 4 * (1 - smooth(0, 5, Math.abs(q.d - 178)));
    const step = (q.a / TAU) * 18, dot = Math.hypot(((step - Math.round(step)) / 18) * TAU * 195, q.d - 195);
    z -= 5 * smooth(6, 3, dot);
    z -= 4.5 * smooth(1.2, -1.8, carved(x, y));
    z += 4 * smooth(9, 5, q.socket) * smooth(178, 170, q.d); // raised lip, then the hollow
    z -= 21 * smooth(2.2, -2.2, q.socket);
    const crack = Math.abs(fbm(f, x / 70 + 5, y / 70, 3) - 0.5);
    if (q.socket > 8) z -= 3 * (1 - smooth(0, 0.007, crack)) * smooth(0.5, 0.7, f(x / 60 + 3, y / 60));
    z += (fbm(f, x / 8, y / 8, 2) - 0.5) * 1.2 + (fbm(f, x / 60, y / 60, 3) - 0.5) * 9;
    height[py * w + px] = z;
  }
  const L = lightRelief(height, w, h, S, { light: LIGHT, ao: 7, cast: 22, castLength: 30 }), paint = { circle: '#2f7fe0', square: '#b9604e', star: '#dcb04a' };
  fill(c, (wx, wy) => {
    const x = wx - m, y = wy - m, q = info(x, y);
    if (q.edge > 0) return null;
    const j = Math.floor(wy * S) * w + Math.floor(wx * S), n1 = fbm(f, x / 44 + 8, y / 30, 4), n2 = fbm(f, x / 12, y / 12, 3);
    let a = mixc(rgb('#b5aa92'), rgb('#e2d7bd'), clamp(n1 * 1.6 - 0.3));
    a = mixc(a, rgb('#8f8f8a'), smooth(0.5, 0.7, fbm(f, x / 26 + 40, y / 26, 3)) * 0.6);
    if (q.socket < 0) a = mixc(mixc(a, rgb('#6f6150'), 0.62), rgb(paint[q.which]), 0.3 + n2 * 0.16);
    // Moss creeps in from the rim, never near the hollows
    const moss = smooth(0.6, 0.76, n2 * 0.4 + n1 * 0.2 + smooth(168, 212, q.d) * 0.2 + fbm(f, x / 80 + 70, y / 80, 2) * 0.42 + Math.max(0, -L.ny[j]) * 0.08) * smooth(14, 26, q.socket);
    a = mixc(a, mixc(rgb('#52693a'), rgb('#929f50'), n2 * 1.4 - 0.2), moss * 0.85);
    const sun = L.sun[j] * 1.02, shade = L.corner[j] * 0.7 * (q.socket < 0 ? 0.8 : 1);
    return a.map((v, k) => v * ([0.47, 0.52, 0.6][k] * shade + [1.24, 1.1, 0.86][k] * sun));
  });
  const done = paintOver(c, { seed: 44, sizes: [16, 7, 3.4], flow: (x, y) => Math.atan2(y - m, x - m) + Math.PI / 2, jitter: 0.06, threshold: 0.032, impasto: 0.25, ragged: 0.8 });
  await save(done, 'door.png', { palette: true, quality: 92, dither: 0.7 });
  // A separate soft shadow that stays on the ground while the door turns
  const dark = canvas(DOOR_BOX + 60, DOOR_BOX + 60, 0.5), k = (DOOR_BOX + 60) / 2;
  fill(dark, (x, y) => { const d = Math.hypot(x - k + 15, y - k - 9); return [0.09, 0.12, 0.1, 0.66 * smooth(R + 20, R - 24, d) + 0.5 * Math.exp(-(((x - k + 14) / 120) ** 2) - ((y - k - R - 4) / 10) ** 2) * 0.8]; });
  await save(dark, 'doorShadow.png');
}

// ---------- the three clue stones ----------
async function shapePieces() {
  const S = quick ? 1.5 : 2.5, m = SHAPE_BOX / 2, colors = { circle: ['#2f6fb8', '#5fa0dc', '#a9d3ee'], square: ['#b5382f', '#dc5a48', '#f3a088'], star: ['#dd9a22', '#f6c644', '#fdeb9c'] };
  await Promise.all(Object.entries(shapes).map(async ([name, fn], i) => {
    const c = canvas(SHAPE_BOX, SHAPE_BOX, S), { w, h } = c, height = new Float32Array(w * h).fill(-20), f = noise(230 + i), [deep, main, pale] = colors[name].map(rgb);
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const x = (px + 0.5) / S - m, y = (py + 0.5) / S - m, d = fn(x, y) + 2;
      if (d > 0) continue;
      height[py * w + px] = 13 * Math.sqrt(clamp(1 - (1 - clamp(-d / 11)) ** 2)) - 2.2 * (1 - smooth(0, 2.4, Math.abs(d + 15))) + (fbm(f, x / 7, y / 7, 3) - 0.5) * 1.6 + (fbm(f, x / 26, y / 26, 2) - 0.5) * 5;
    }
    const L = lightRelief(height, w, h, S, { light: LIGHT, ao: 5, cast: 0 });
    fill(c, (wx, wy) => {
      const x = wx - m, y = wy - m, d = fn(x, y) + 2;
      if (d > 0.4) return null;
      const j = Math.floor(wy * S) * w + Math.floor(wx * S), n1 = fbm(f, x / 24, y / 15, 4), vein = 1 - smooth(0, 0.035, Math.abs(fbm(f, x / 34 + 9, y / 34, 3) - 0.5));
      let a = mixc(deep, main, clamp(n1 * 2 - 0.35)); a = mixc(a, pale, vein * 0.4 + smooth(0.6, 0.8, n1) * 0.4);
      const shine = Math.max(0, L.nx[j] * 0.36 - L.ny[j] * 0.34 + L.nz[j] * 0.87) ** 26 * 0.22;
      return [...lit(a, L.sun[j] * 0.98, 0.42 + L.corner[j] * 0.35, shine), smooth(0.4, -0.4, d)];
    });
    const done = paintOver(c, { seed: 60 + i, sizes: [9, 4.5, 2.2], flow: () => 0.6, jitter: 0.05, threshold: 0.03, impasto: 0.2, length: 3, ragged: 0 });
    await save(done, `shape${name[0].toUpperCase()}${name.slice(1)}.png`, { palette: true, quality: 95, dither: 0.6 });
  }));
}

// ---------- foreground ----------
async function foreground() {
  const c = canvas(W, H, quick ? 0.5 : 0.7), r = rng(701), dark = ramp('#14291f', '#1f3d29', '#37592f', '#6a8238', '#a9a94e');
  for (const [x, y, rx, ry] of [[-30, 0, 180, 90], [2050, 10, 170, 110]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 10, density: 0.8 });
  for (const [x, y, len] of [[30, 1130, 250], [190, 1150, 170], [1960, 1130, 270], [1800, 1160, 170]]) fern(c, r, x, y, len, 7, dark, 0.38);
  for (const [x, y, rx, ry] of [[-20, 1070, 130, 80], [2020, 1070, 150, 90]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 8, density: 0.8 });
  await save(blurred(c, 2.6), 'foreground.webp', { quality: 70, alphaQuality: 70 });
}

// ---------- layout and previews ----------
const box = (q, size) => ({ x: q.x - size / 2, y: q.y - size / 2, width: size, height: size });
const layout = {
  world: { width: W, height: H },
  layers: { far: { x: 0, y: 0, width: W, height: H }, land: { x: 0, y: 0, width: W, height: H }, foreground: { x: 0, y: 0, width: W, height: H } },
  door: { ...box(DOOR, DOOR_BOX), center: { x: DOOR.x, y: DOOR.y }, radius: DOOR.r, rollsTo: ROLL, turn: Math.round(((ROLL.x - DOOR.x) / DOOR.r) * 1000) / 1000 },
  doorShadow: box(DOOR, DOOR_BOX + 60),
  sockets: Object.fromEntries(Object.entries(SOCKETS).map(([k, q]) => [k, { center: q, shape: `shape${k[0].toUpperCase()}${k.slice(1)}`, placed: box(q, SHAPE_BOX), tapRadius: 60 }])),
  caveGlow: { ...GLOW, radius: 190 },
  standing: { mia: { x: 545, y: 715 }, oliver: { x: 672, y: 735 } },
  tray: { x: 1000, y: 850 },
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
  const K = 1.28, at = async (file, b, turn = 0) => {
    const size = Math.round(b.width * K), high = Math.round(b.height * K);
    let img = sharp(typeof file === 'string' ? path.join(out, file) : file).resize(size, high, { fit: 'fill' });
    if (turn) img = sharp(await img.png().toBuffer()).rotate(turn, { background: '#0000' });
    const { data, info } = await img.png().toBuffer({ resolveWithObject: true });
    return { input: data, left: Math.round((b.x + b.width / 2) * K - info.width / 2), top: Math.round((b.y + b.height / 2) * K - info.height / 2) };
  };
  const stand = async (name, size, order, foot, scale, spot) => {
    const depth = Math.min(1.05, Math.max(0.78, 0.8 + ((spot.y - 575) / 140) * 0.2)), k = scale * depth;
    const shadow = canvas(140, 32, 1); fill(shadow, (x, y) => [0.13, 0.17, 0.1, 0.55 * smooth(1, 0.1, Math.hypot((x - 70) / 66, (y - 16) / 15))]);
    return [await at(await sharp(bytes(shadow), { raw: { width: 140, height: 32, channels: 4 } }).png().toBuffer(), { x: spot.x - 70, y: spot.y - 16, width: 140, height: 32 }),
      await at(await person(name, size, order), { x: spot.x - foot[0] * k, y: spot.y - foot[1] * k, width: size[0] * k, height: size[1] * k })];
  };
  const people = [
    ...await stand('mia', [400, 640], ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], [200, 616], 0.54, layout.standing.mia),
    ...await stand('oliver', [300, 420], ['armBack', 'legBack', 'legFront', 'body', 'earBack', 'earFront', 'head', 'smile', 'armFront'], [150, 400], 0.5, layout.standing.oliver)
  ];
  const back = [await at('land.webp', layout.layers.land)], front = [await at('foreground.webp', layout.layers.foreground)];
  const world = async (middle) => {
    const base = await sharp(path.join(out, 'far.jpg')).resize(W * K, H * K).composite([...back, ...middle, ...people, ...front]).png().toBuffer();
    return (w, h, name) => sharp(base).extract({ left: Math.round((1000 - w / 2) * K), top: Math.round((450 - h / 2) * K), width: Math.round(w * K), height: Math.round(h * K) }).resize(w, h).png().toFile(path.join(out, name));
  };
  const closed = await world([await at('doorShadow.png', layout.doorShadow), await at('door.png', layout.door)]);
  await Promise.all([closed(1950, 900, 'preview-closed.png'), closed(1200, 900, 'preview-tablet.png')]);
  // Solved: the pieces sit in the door, and all of it has rolled to the right
  const solved = await sharp(path.join(out, 'door.png')).resize(920, 920).composite(await Promise.all(Object.values(layout.sockets).map(async (q) => ({ input: await sharp(path.join(out, `${q.shape}.png`)).resize(SHAPE_BOX * 2, SHAPE_BOX * 2).toBuffer(), left: Math.round((q.placed.x - layout.door.x) * 2), top: Math.round((q.placed.y - layout.door.y) * 2) })))).png().toBuffer();
  await writeFile(path.join(out, 'layout.json'), JSON.stringify(layout, null, 2) + '\n');
  const open = await world([await at('doorShadow.png', box(ROLL, DOOR_BOX + 60)), await at(solved, box(ROLL, DOOR_BOX), (layout.door.turn * 180) / Math.PI)]);
  await open(1950, 900, 'preview-open.png');
  if (process.env.SOLVED) await sharp(solved).toFile(process.env.SOLVED);
}

// ---------- run ----------
const layers = { far, land, door, shapes: shapePieces, foreground };
const only = process.argv[2];
await mkdir(out, { recursive: true });
if (only) {
  for (const [name, paint] of Object.entries({ ...layers, preview })) if (name.startsWith(only)) { const t = Date.now(); await paint(); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)}s`); }
} else {
  const run = (name) => promisify(execFile)(process.execPath, [import.meta.filename, name]).then((q) => process.stdout.write(q.stdout));
  await Promise.all(Object.keys(layers).map(run));
  await run('preview');
}
