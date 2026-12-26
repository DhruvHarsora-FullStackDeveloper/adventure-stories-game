// The Magical Forest, scenes 1 and 7: the forest entrance, before and after the magic returns.
// Usage: node scripts/art/entrance.mjs [far|land|flower|mushroom|butterfly|foreground|preview]
// Without a name everything is painted, two layers at a time. SCALE=0.6 makes a quick sketch.
// `far` and `land` each paint one picture and color it twice, so dull and glowing always line up.
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import {
  rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, blurred, over, fill, glaze, bytes, tips, dab, blade, pick,
  paintOver, lightRelief, addRock, foliage
} from './kit.mjs';

sharp.concurrency(2);
const out = path.join(import.meta.dirname, '../../art-drafts/entrance');
const W = 2000, H = 1100;
const quick = Number(process.env.SCALE) || 0;
const TAU = Math.PI * 2;

// ---------- where things are, in world units ----------
const SUNSPOT = { x: 1640, y: 150 };
const ARCH = { x: 1150, y: 470 }; // middle of the opening
const BEYOND = { x: 1172, y: 430 }; // light in the clearing behind the arch
const FLOWER = { x: 846, y: 712, w: 320, h: 310, foot: [160, 288] };
const MUSHROOM = { x: 1338, y: 748, w: 250, h: 196, foot: [125, 164] };
const BUTTERFLY = { x: 1062, y: 508, w: 190, h: 150, hinge: [95, 78], turn: -10 };
const LIGHT = [0.6, -0.56, 0.57];

const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const SUN = [1.36, 1.13, 0.74], SKY = [0.46, 0.53, 0.6];
/** Color of a surface under warm sun and cool sky. */
const lit = (albedo, sun, shade, extra = 0) => albedo.map((v, k) => v * (SKY[k] * shade + SUN[k] * sun + extra));
const lum = (v) => v[0] * 0.3 + v[1] * 0.58 + v[2] * 0.12;
const between = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); }
  return pts.at(-1)[1];
};
const curve = ([a, b, d, e], t) => { const q = 1 - t; return [0, 1].map((k) => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * d[k] + t * t * t * e[k]); };
const copy = (c) => ({ ...c, p: Float32Array.from(c.p) });

const save = async (c, name, options = {}) => {
  const img = sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } });
  const file = path.join(out, name);
  if (name.endsWith('.jpg')) await img.flatten({ background: '#a9b89a' }).jpeg({ quality: 85, mozjpeg: true, ...options }).toFile(file);
  else if (name.endsWith('.webp')) await img.webp({ quality: 80, alphaQuality: 88, effort: 5, ...options }).toFile(file);
  else await img.png({ compressionLevel: 9, ...options }).toFile(file);
};

// ---------- the two moods ----------
/** Soft and a little faded, but still a friendly morning. */
const dullGrade = (v) => { const l = lum(v); return mixc(v, [l * 1.03, l * 1.01, l * 0.92], 0.16).map((q, k) => q * [1, 0.995, 0.99][k] + [0.01, 0.01, 0.012][k]); };
/** Late golden light: richer greens, honey-colored highlights. */
const glowGrade = (v) => {
  const l = lum(v), rich = v.map((q) => l + (q - l) * 1.12), high = smooth(0.3, 0.85, l);
  return rich.map((q, k) => q * mixc([1.0, 0.98, 0.93], [1.13, 1.04, 0.82], high)[k]);
};
/** Light added on top of a picture without burning it out. */
const shine = (c, light, power = 1) => {
  for (let i = 0; i < c.p.length; i += 4) { const a = c.p[i + 3]; for (let k = 0; k < 3; k++) c.p[i + k] += light.p[i + k] * power * (a - c.p[i + k] * 0.8) * (a > 0 ? 1 : 0); }
  return c;
};

// ---------- far: the forest beyond ----------
async function far() {
  const c = canvas(W, H, quick || 1), r = rng(801), f = noise(802);
  const sky = ramp('#93bdb8', '#b7d0b8', '#e4dfb0', '#f5e4b2', '#eedca8');
  const glow = (x, y) => Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.8, y - SUNSPOT.y) / 340);
  const beyond = (x, y) => Math.exp(-(((x - BEYOND.x) / 150) ** 2) - ((y - BEYOND.y) / 170) ** 2);
  fill(c, (x, y) => {
    const cloud = smooth(0.5, 0.75, fbm(f, x / 260, y / 80)) * 0.5;
    return mixc(mixc(sky(y / 520), rgb('#fff3d2'), cloud), rgb('#fffbe6'), clamp(glow(x, y) * 1.2 + beyond(x, y) * 0.5));
  });
  const rows = [
    { base: 410, tall: 260, color: '#a7c0a4', lightC: '#efe2b0', n: 44, fog: 0.44, gap: 0 },
    { base: 460, tall: 340, color: '#8fb193', lightC: '#e4dea0', n: 32, fog: 0.27, gap: 40 },
    { base: 505, tall: 440, color: '#699577', lightC: '#d0d38a', n: 22, fog: 0.12, gap: 88 }
  ];
  for (const [i, q] of rows.entries()) {
    const dark = rgb(q.color), light = rgb(q.lightC);
    for (let k = 0; k < q.n; k++) {
      let x = ((k + 0.5 + (r() - 0.5) * 0.8) / q.n) * (W + 200) - 100;
      if (Math.abs(x - BEYOND.x) < q.gap) x = BEYOND.x + Math.sign(x - BEYOND.x) * (q.gap + r() * 20); // trees part where the path leads
      const tall = q.tall * (r() < 0.35 ? 0.42 + r() * 0.25 : 0.8 + r() * 0.5), wid = q.tall * (0.034 + r() * 0.03), g = glow(x, 300);
      const lean = (r() - 0.5) * 0.08, trunk = mixc(mixc(dark, rgb('#6b6350'), 0.55), light, g * 0.4);
      for (let j = 0; j < 16; j++) {
        const t = j / 16, o = (r() - 0.5) * wid;
        dab(c, pick(r, tips.bristle), x + lean * tall * t + o, q.base + 20 - tall * 0.8 * t, tall * 0.14, wid * 0.55, -Math.PI / 2 + lean, mixc(trunk, light, clamp(o / wid + 0.2) * 0.6), 0.75);
      }
      const leaves = (t) => mixc(dark, light, clamp(t * 0.9 - 0.1 + g * 0.5));
      if (r() < 0.2) for (let j = 0; j < 420; j++) { // fir
        const t = r(), half = tall * 0.24 * t, o = (r() - 0.5) * 2;
        dab(c, pick(r, tips.bristle), x + o * half, q.base - tall * 1.15 + tall * t + Math.abs(o) * half * 0.35, tall * 0.085, tall * 0.035, (o < 0 ? Math.PI - 0.5 : 0.5) + (r() - 0.5) * 0.5, leaves(0.35 + o * 0.3 + (r() - 0.5) * 0.3), 0.8);
      } else for (let b = 0; b < 4; b++) {
        foliage(c, r, { x: x + (r() - 0.5) * tall * 0.4 + lean * tall, y: q.base - tall * (0.6 + r() * 0.35), rx: tall * (0.2 + r() * 0.1), ry: tall * (0.14 + r() * 0.06), leaves, size: 9 + i * 1.5, density: 0.7, puffs: 5 });
      }
    }
    for (let k = 0; k < 420; k++) { const x = r() * W, y = q.base + r() * 90; dab(c, pick(r, tips.bristle), x, y, 60, 18, (r() - 0.5) * 0.7, mixc(dark, light, r() * 0.35 + glow(x, y) * 0.5), 0.7, (r() - 0.5) * 0.3); }
    const mist = rgb('#f5e8c2');
    glaze(c, (x, y, v) => mixc(v, mist, clamp(q.fog * smooth(q.base - 210, q.base + 30, y) * (0.6 + 0.6 * fbm(f, x / 200, y / 70, 3)) + glow(x, y) * 0.45 + beyond(x, y) * 0.26)));
  }
  const done = paintOver(c, { seed: 8, sizes: [26, 14, 7], flow: (x, y) => (y < 300 ? 0.1 : -Math.PI / 2), jitter: 0.03, impasto: 0.12, threshold: 0.03, ragged: 0 });
  glaze(done, (x, y, v) => mixc(v, rgb('#f0e6bb'), 0.4 * smooth(230, 330, y) * (1 - smooth(490, 540, y))));
  // A last row of slender trees, painted crisply so the wood keeps its depth
  const slim = ramp('#86a893', '#a3bd9c', '#c6d2a4', '#e8e2b2'), stem = ramp('#8a9683', '#a9ab90', '#d3c8a0');
  for (let i = 0; i < 24; i++) {
    const x = 20 + i * 85 + (r() - 0.5) * 56, base = 484 + r() * 20, tall = 170 + r() * 130, thick = 8 + r() * 7;
    if (Math.abs(x - BEYOND.x) < 66) continue;
    for (let j = 0; j < 40; j++) { const t = r(), o = r() - 0.5; dab(done, pick(r, tips.bristle), x + o * thick * (1 + 0.6 * (1 - t) ** 6), base - t * tall * 0.86, 34, thick * 0.4, -Math.PI / 2, stem(clamp(0.4 + o * 0.9 + (r() - 0.5) * 0.3)), 0.8); }
    for (let j = 0; j < 4; j++) foliage(done, r, { x: x + (r() - 0.5) * 90, y: base - tall * (0.72 + r() * 0.42), rx: 42 + r() * 30, ry: 24 + r() * 15, leaves: slim, size: 6.5, density: 0.7, puffs: 7 });
  }
  for (let i = 0; i < 60; i++) { const x = r() * W, z = 13 + r() * 15; if (Math.abs(x - BEYOND.x) > 50) foliage(done, r, { x, y: 470 + r() * 22, rx: z * 1.9, ry: z, leaves: slim, size: 5.5, density: 0.7, puffs: 5 }); }
  glaze(done, (x, y, v) => mixc(v, rgb('#f8ecc4'), clamp(glow(x, y) * 0.5 + beyond(x, y) * 0.3 + 0.1 * smooth(300, 480, y))));
  const beam = noise(811), ray = (x, y) => {
    const a = Math.atan2(y + 160, x - 1860), d = Math.hypot(x - 1860, y + 160);
    return smooth(0.46, 0.74, fbm(beam, a * 11, 1, 2)) * smooth(150, 500, d) * (1 - smooth(1100, 2000, d));
  };
  const dull = glaze(copy(done), (x, y, v) => dullGrade(mixc(v, rgb('#f8f1d6'), ray(x, y) * 0.34)));
  const gold = glaze(copy(done), (x, y, v) => mixc(mixc(glowGrade(v), rgb('#ffe9a0'), clamp(ray(x, y) * 0.62)), rgb('#fff0b4'), clamp(beyond(x, y) * 0.42 + glow(x, y) * 0.3)));
  // Drifting specks of light between the trees
  const m = rng(820), motes = canvas(W, H, quick || 1);
  for (let i = 0; i < 90; i++) { const x = m() * W, y = 180 + m() * 340, z = 5 + m() ** 3 * 22; dab(motes, tips.soft[0], x, y, z * 2, z * 2, 0, rgb('#ffe48c'), 0.35 + m() * 0.4); }
  shine(gold, motes, 0.75);
  await Promise.all([save(dull, 'far.jpg'), save(gold, 'farGlow.jpg')]);
}

// ---------- ground ----------
const groundNoise = noise(861);
const laneLine = (x) => between([[0, 740], [520, 734], [820, 748], [1100, 752], [1400, 756]], x);
const laneHalf = (x) => between([[0, 34], [520, 38], [820, 38], [1040, 44], [1200, 34], [1330, 0]], x);
const trailLine = (y) => between([[505, 1206], [532, 1176], [570, 1138], [620, 1160], [690, 1148], [770, 1090]], y);
const trailHalf = (y) => between([[500, 5], [532, 15], [570, 32], [620, 58], [690, 104], [760, 170]], y);
/** The path comes in from the left, then turns away from us through the arch. */
const pathAt = (x, y) => {
  const edge = (fbm(groundNoise, x / 40 + 9, y / 18, 3) - 0.5) * 30;
  const lane = 1 - smooth(-10, 9, Math.abs(y - laneLine(x)) - laneHalf(x) + edge);
  const near = smooth(500, 700, y), trail = y > 502 && y < 770 ? 1 - smooth(-3 - 9 * near, 3 + 8 * near, Math.abs(x - trailLine(y)) - trailHalf(y) + edge * (0.25 + near * 0.9)) : 0;
  return Math.max(lane, trail * (1 - smooth(735, 768, y)));
};
const horizon = (x) => 482 + (fbm(groundNoise, x / 90, 40, 2) - 0.5) * 30;
const sunAt = (x, y) => {
  const spots = smooth(0.4, 0.62, fbm(groundNoise, x / 150, y / 42, 3)), low = 1 - smooth(780, 1000, y) * 0.72;
  const stage = Math.exp(-(((x - 850) / 560) ** 2) - ((y - 735) / 80) ** 2), door = Math.exp(-(((x - 1140) / 130) ** 2) - ((y - 640) / 90) ** 2);
  return clamp((0.22 + spots * 0.62) * low + stage * 0.46 + door * 0.5);
};
const grassColor = ramp('#2f5232', '#4a7238', '#7f9a43', '#c4bd58', '#ecd47a');
const oak = ramp('#1f3a2c', '#2f5534', '#4f7a3a', '#8aa345', '#d3cd6c'), pale = ramp('#5b8166', '#7ba071', '#a5bc7c', '#d9d796', '#f1e6ae'), mid = ramp('#35563c', '#4d7447', '#7c9a4e', '#bcc268', '#e6dc8a');
const barkNear = ramp('#33291f', '#54422f', '#7d6446', '#b08c5c', '#e0b87c'), barkFar = ramp('#6f7a66', '#8c8d70', '#b0a57d', '#dcc896');

// ---------- plants, in single brush strokes ----------
/** A plain trunk or branch painted along a curve: shade on the left, sun on the right. */
function limb(c, r, pts, thick, colors, { strokes = 1, flare = 0.5 } = {}) {
  const width = (t) => thick * (1 - t * 0.55 + flare * Math.exp(-t * 14)), length = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
  const paint = (t, o, l, w, tone, a) => {
    const [x, y] = curve(pts, t), [x2, y2] = curve(pts, Math.min(1, t + 0.02)), dir = Math.atan2(y2 - y, x2 - x), half = width(t) / 2;
    dab(c, pick(r, tips.bristle), x - Math.sin(dir) * o * half, y + Math.cos(dir) * o * half, l, w, dir + (r() - 0.5) * 0.1 - o * Math.exp(-t * 14) * flare * 0.5, colors(tone), a, (r() - 0.5) * 0.12);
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
const petalDull = [ramp('#6c637a', '#978ca3', '#c6bccb'), ramp('#7b7583', '#a8a1ab', '#d2cbcf')], petalGold = ramp('#c87712', '#efa526', '#ffcf52', '#fff0a8');
/** A forest flower: a closed grey-mauve bud, or the same flower open and golden. */
function bloom(c, seed, x, y, z, glowing, { stem = true, nod = 0 } = {}) {
  const r = rng(seed), petal = pick(r, petalDull), turn = r() * 2, lean = (r() - 0.5) * 0.5 + nod;
  if (stem) { blade(c, x, y + z * 2.6, z * 2.7, z * 0.28, -Math.PI / 2 + (r() - 0.5) * 0.2, rgb('#4f7040'), 0.9, 0.1); dab(c, pick(r, tips.leaf), x + z * 0.6, y + z * 1.7, z * 1.5, z * 0.5, -0.7, rgb('#5f8244'), 0.9); }
  if (glowing) {
    for (let i = 0; i < 6; i++) { const a = turn + (i / 6) * TAU; dab(c, pick(r, tips.leaf), x + Math.cos(a) * z * 0.66, y + Math.sin(a) * z * 0.5, z * 1.35, z * 0.86, a + Math.PI, petalGold(0.42 + Math.cos(a) * 0.2 - Math.sin(a) * 0.2 + r() * 0.2), 0.97); }
    dab(c, tips.soft[0], x, y, z * 1.1, z * 0.9, 0, rgb('#fffbe2'), 1);
  } else {
    const a = -Math.PI / 2 + lean, ux = Math.cos(a), uy = Math.sin(a);
    for (const [o, tone, w] of [[-0.3, 0.2, 0.85], [0.32, 0.7, 0.85], [0, 0.5, 0.95]]) dab(c, pick(r, tips.leaf), x + ux * z * 0.45 - uy * o * z * 0.75, y + uy * z * 0.45 + ux * o * z * 0.75, z * 2, z * w, a - o * 0.7, petal(tone + (r() - 0.5) * 0.2), 0.97);
    for (const o of [-0.4, 0.4]) dab(c, pick(r, tips.leaf), x - ux * z * 0.3 - uy * o * z * 0.7, y - uy * z * 0.3 + ux * o * z * 0.7, z * 0.95, z * 0.42, a + o * 0.8, rgb('#5d7a4a'), 0.95);
  }
}

// ---------- the two old trees ----------
const LEFT = [[926, 716], [896, 520], [990, 322], [1172, 206]], RIGHT = [[1400, 716], [1436, 480], [1318, 296], [1118, 184]];
const TWIG = [[960, 580], [1000, 562], [1050, 566], [1132, 546]];
const root = (x, y, ex, ey, a) => ({ p: [[x, y], [x + (ex - x) * 0.3, y + (ey - y) * 0.75], [x + (ex - x) * 0.6, ey - 5], [ex, ey]], a, b: 5, z: 20, root: true });
/** Every limb: a curve, thickness at both ends, and height above the picture. */
const LIMBS = [
  // Outer branches that carry the crown
  { p: [[924, 510], [896, 380], [800, 300], [716, 130]], a: 30, b: 11, z: -8 }, { p: [[1392, 500], [1436, 370], [1540, 290], [1630, 130]], a: 33, b: 12, z: -8 },
  { p: [[1000, 330], [994, 240], [930, 190], [900, 60]], a: 25, b: 12, z: -10 }, { p: [[1330, 320], [1340, 240], [1392, 180], [1410, 50]], a: 27, b: 12, z: -10 },
  { p: [[842, 330], [800, 300], [740, 290], [690, 240]], a: 13, b: 5, z: -10 }, { p: [[1500, 320], [1540, 292], [1600, 290], [1660, 226]], a: 14, b: 5, z: -10 },
  // Trunks, and the stems that wind around them
  { p: RIGHT, a: 70, b: 29, z: 0, wave: 6 }, { p: LEFT, a: 64, b: 28, z: 8, wave: 6 },
  { p: [[884, 716], [890, 560], [990, 430], [1030, 280]], a: 27, b: 5, z: 38 }, { p: [[1446, 716], [1400, 570], [1384, 450], [1290, 268]], a: 29, b: 5, z: 42 },
  { p: [[972, 716], [930, 600], [880, 480], [982, 316]], a: 22, b: 3, z: 36 }, { p: [[1346, 716], [1396, 600], [1452, 470], [1330, 300]], a: 24, b: 3, z: 40 },
  // Tops that cross over each other
  { p: [[1040, 280], [1130, 214], [1220, 150], [1260, 40]], a: 24, b: 14, z: 12 }, { p: [[1262, 254], [1170, 208], [1090, 150], [1050, 40]], a: 23, b: 14, z: 0 },
  root(900, 672, 794, 722, 21), root(910, 684, 850, 732, 21), root(940, 684, 990, 733, 21), root(960, 672, 1022, 718, 19),
  root(1366, 676, 1262, 718, 20), root(1384, 686, 1322, 732, 21), root(1424, 686, 1474, 734, 22), root(1440, 672, 1556, 722, 21),
  // The twig where the butterfly rests
  { p: TWIG, a: 15, b: 5, z: 40, twig: true }
];
const STONES = [[1512, 722, 38, 25], [1566, 730, 24, 15]];
function archTrees(S) {
  const c = canvas(W, H, S), { w, h } = c, size = w * h, height = new Float32Array(size).fill(-60), hit = new Uint8Array(size), tone = new Float32Array(size), f = noise(870);
  LIMBS.forEach((q, n) => {
    const N = 48, pts = Array.from({ length: N + 1 }, (_, i) => curve(q.p, i / N)), lens = [0];
    for (let i = 1; i <= N; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    if (q.wave) for (let i = 0; i <= N; i++) pts[i] = [pts[i][0] + Math.sin(i * 0.32 + n) * q.wave, pts[i][1]];
    const reach = q.a * 1.35, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.max(0, Math.floor((Math.min(...xs) - reach) * S)), x1 = Math.min(w, Math.ceil((Math.max(...xs) + reach) * S)), y0 = Math.max(0, Math.floor((Math.min(...ys) - reach) * S)), y1 = Math.min(h, Math.ceil((Math.max(...ys) + reach) * S));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
      const x = px / S, y = py / S;
      let best = Infinity, at = 0, side = 0;
      for (let i = 0; i < N; i++) {
        const ax = pts[i][0], ay = pts[i][1], ex = pts[i + 1][0] - ax, ey = pts[i + 1][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)), dx = x - ax - ex * t, dy = y - ay - ey * t, d = dx * dx + dy * dy;
        if (d < best) { best = d; at = i + t; side = ex * dy - ey * dx; }
      }
      const t = at / N, i = Math.min(N - 1, Math.floor(at)), along = lens[i] + (lens[i + 1] - lens[i]) * (at - i), d = Math.sqrt(best) * Math.sign(side);
      const lump = 1 + (fbm(f, along / 46 + n * 9, 5 + d / 90, 3) - 0.5) * 0.5, R = (q.a + (q.b - q.a) * t ** 0.8 + (q.wave ? 26 * Math.exp(-t * 13) : 0)) * lump, v = d / R;
      if (Math.abs(v) >= 1 || (!q.root && y > 714 + (f(x / 9, 8) - 0.5) * 14)) continue;
      const round = Math.sqrt(1 - v * v), arc = Math.asin(v) * R;
      // Furrowed bark that runs, and slowly twists, along the limb
      const furrow = Math.abs(fbm(f, arc / 11 + along / 70 + n * 7, along / 62 + n * 3, 3) - 0.5) * 2, fine = fbm(f, arc / 4, along / 24 + n, 2) - 0.5;
      const z = q.z + R * 0.92 * round + (smooth(0, 0.28, furrow) * 6 - 6) * Math.min(1, R / 26) + fine * 2.4, j = py * w + px;
      if (z > height[j]) { height[j] = z; hit[j] = q.root ? 2 : 1; tone[j] = smooth(0, 0.3, furrow); }
    }
  });
  const stones = new Int16Array(size);
  STONES.forEach(([x, y, rx, ry], i) => addRock(height, stones, w, h, S, { x, y, rx, ry, turn: i * 0.1 - 0.2, z: 6, tall: ry * 1.1, id: i + 1, seed: 880 + i * 5 }));
  for (let j = 0; j < size; j++) if (stones[j]) hit[j] = 3;
  const L = lightRelief(height, w, h, S, { light: LIGHT, ao: 11, castLength: 80 });
  const mossDark = rgb('#4d6b34'), mossLight = rgb('#8a9648');
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const j = py * w + px, i = j * 4, x = px / S, y = py / S;
    if (!hit[j]) continue;
    const n1 = fbm(f, x / 60 + 7, y / 60, 4), n2 = fbm(f, x / 14, y / 14, 3), up = -L.ny[j];
    let a = mixc(rgb('#6d5540'), rgb('#a88762'), clamp(tone[j] * 0.7 + (n1 - 0.5) * 1.4 + 0.1));
    a = mixc(a, rgb('#9b9686'), smooth(0.52, 0.7, fbm(f, x / 34 + 60, y / 50, 3)) * 0.4);
    if (hit[j] === 3) a = mixc(rgb('#8d8b7c'), rgb('#b5a684'), clamp(n1 * 1.8 - 0.4));
    const moss = clamp(smooth(0.3, 0.72, up + (n1 - 0.5) * 1.5 + (n2 - 0.5) * 0.3 + smooth(560, 720, y) * 0.3 + smooth(330, 200, y) * 0.2));
    a = mixc(a, mixc(mossDark, mossLight, clamp(n2 * 1.5 - 0.25)), moss * 0.8);
    const dapple = 0.6 + 0.52 * smooth(0.4, 0.6, fbm(f, x / 90 + 30, y / 80, 3)), crown = 1 - 0.72 * smooth(320 + Math.abs(x - 1160) * 0.12, 205 + Math.abs(x - 1160) * 0.1, y);
    // Light from the clearing behind wraps around the inner edges
    const inner = Math.max(0, L.nx[j] * Math.sign(ARCH.x - x)) ** 2 * smooth(230, 0, Math.abs(x - ARCH.x)) * smooth(700, 480, y);
    const col = lit(a, L.sun[j] * dapple * crown * 1.12 * (1 - 0.34 * moss) + inner * 0.34, Math.max(0.34, L.corner[j] ** 1.3) * (0.74 - 0.22 * (1 - crown) + 0.25 * Math.max(0, up)), 0.08 * Math.max(0, L.ny[j]) + 0.03);
    c.p[i] = clamp(col[0]); c.p[i + 1] = clamp(col[1]); c.p[i + 2] = clamp(col[2]); c.p[i + 3] = 1;
  }
  return c;
}

// ---------- land ----------
async function land() {
  const S = quick || 1.28, r = rng(901), c = canvas(W, H, S), f = groundNoise;
  fill(c, (x, y) => {
    const top = horizon(x);
    if (y < top) return null;
    const away = 1 - smooth(482, 650, y);
    let col = grassColor(0.1 + sunAt(x, y) * 0.62 + (fbm(f, x / 26, y / 10, 3) - 0.5) * 0.3);
    const way = pathAt(x, y);
    if (way > 0) col = mixc(col, lit(mixc(rgb('#b59668'), rgb('#cdb283'), fbm(f, x / 30, y / 7, 3)), sunAt(x, y) * 0.72 * (0.9 + (f(x / 5, y / 3) - 0.5) * 0.25), 0.62), way);
    return [...mixc(col, rgb('#eee3ae'), away * 0.62), smooth(top, top + 26, y)];
  });
  const painted = paintOver(c, { seed: 22, sizes: [40, 20, 9], flow: () => 0.02, jitter: 0.07, threshold: 0.055, impasto: 0.2, ragged: 0 });

  // Middle distance: undergrowth and slender trees in the haze
  for (let i = 0; i < 66; i++) { const x = -20 + i * 31 + r() * 20, z = 18 + r() * 26, open = Math.abs(x - 1190) < 62; if (!open) foliage(painted, r, { x, y: horizon(x) + 8, rx: z * 1.7, ry: z, leaves: pale, size: 6, puffs: 4, density: 0.8 }); }
  for (const [x, base, thick, lean] of [[150, 566, 28, 12], [372, 530, 17, -12], [734, 528, 18, 14], [1560, 540, 22, -12], [1700, 566, 30, 14], [1082, 540, 14, -8], [1284, 534, 13, 8]]) {
    limb(painted, r, [[x, base], [x + lean * 0.3, base - 130], [x + lean, base - 270], [x + lean * 1.6, base - 440]], thick, barkFar, { flare: 0.7 });
    tuft(painted, r, x, base + 3, 15, 16, pale, 0.4);
  }
  for (const [x, y, rx, ry] of [[140, 170, 170, 96], [250, 80, 150, 90], [390, 120, 130, 76], [480, 50, 130, 60], [640, 70, 120, 66], [740, 130, 130, 80], [1580, 110, 150, 90], [1700, 150, 150, 90]]) foliage(painted, r, { x, y, rx, ry, leaves: pale, size: 9, puffs: 15, density: 0.7 });
  for (const [x, y, rx, ry] of [[1070, 330, 78, 52], [1130, 286, 80, 46], [1292, 322, 72, 54], [1236, 276, 70, 40]]) foliage(painted, r, { x, y, rx, ry, leaves: pale, size: 7, puffs: 12, density: 0.7 });

  // Shade under the arch trees falls to the lower left
  for (const [x, y, len, wid, a] of [[900, 716, 330, 46, 0.5], [1300, 716, 260, 44, 0.5], [860, 716, 260, 40, 0.4], [1420, 726, 300, 44, 0.35]]) dab(painted, tips.soft[0], x, y, len, wid, 0, rgb('#26371f'), a);

  // The crown behind, the two old trees, and the crown in front
  for (const [x, y, rx, ry] of [[700, 200, 110, 60], [840, 180, 130, 70], [980, 130, 170, 90], [1320, 120, 180, 90], [1500, 170, 140, 74], [1640, 200, 110, 60], [1150, 100, 180, 86]]) foliage(painted, r, { x, y, rx, ry, leaves: ramp('#2a4a35', '#3a6040', '#5d8344', '#93a650'), size: 11, puffs: 18 });
  over(painted, paintOver(archTrees(S), { seed: 34, sizes: [18, 9, 4.6], flow: () => -Math.PI / 2, jitter: 0.07, threshold: 0.04, impasto: 0.26, ragged: 1.6 }));
  // Each lower clump lies in front of the one above, so every one has its own sunny shoulder
  for (const [lift, step, off] of [[-6, 128, 0], [62, 122, 60], [122, 112, 20]]) for (let x = 690 + off; x < 1660; x += step) {
    const out = Math.abs(x - 1165) / 480, y = lift + out ** 2 * 62 + (r() - 0.5) * 22;
    foliage(painted, r, { x: x + (r() - 0.5) * 30, y, rx: 92 + r() * 26, ry: 47 + r() * 14, leaves: oak, size: 11.5, puffs: 11, sun: 1.12 });
  }

  for (const [x, y, rx, ry] of [[738, 226, 82, 40], [918, 196, 84, 38], [1396, 190, 88, 38], [1580, 222, 90, 40], [1150, 164, 96, 34], [1040, 176, 70, 32], [1270, 178, 70, 32], [668, 226, 60, 34], [1668, 222, 60, 34]]) foliage(painted, r, { x, y, rx, ry, leaves: oak, size: 10.5, puffs: 9, sun: 1.05 });

  // Ivy on the trunks, vines hanging from the arch, leaves on the butterfly's twig
  for (const [p, from, to] of [[LEFT, 0.42, 1], [RIGHT, 0.4, 1]]) for (let i = 0; i < 150; i++) {
    const t = from + r() * (to - from), [x, y] = curve(p, t), o = (r() - 0.5) * 60 * (0.7 + 0.5 * Math.sin(t * 19)), z = 8 + r() * 8;
    dab(painted, pick(r, tips.leaf), x + o, y - 20 + r() * 34, z * 1.4, z * 0.95, r() * TAU, oak(clamp(0.44 + o * 0.006 + (r() - 0.5) * 0.45)), 0.95);
  }
  for (const [x, y, len] of [[1050, 280, 62], [1086, 256, 92], [1122, 236, 48], [1196, 232, 56], [1236, 246, 104], [1272, 268, 66], [800, 250, 96], [1522, 240, 104], [1556, 226, 70]]) vine(painted, r, x, y, len, oak, 0.52);
  for (const [t, a, z] of [[0.6, -2.2, 15], [0.8, -0.6, 17], [0.88, 0.9, 16], [1, 0.1, 20], [0.98, -0.9, 16]]) { const [x, y] = curve(TWIG, t); dab(painted, pick(r, tips.leaf), x + Math.cos(a) * z * 0.7, y + Math.sin(a) * z * 0.7, z * 1.6, z * 0.8, a, oak(0.5 + r() * 0.35), 0.97); }

  // Bushes, ferns and stones around the trees
  for (const [x, y, z, colors] of [[90, 640, 62, mid], [230, 640, 40, mid], [1530, 664, 60, oak], [1660, 640, 66, mid], [788, 672, 38, oak], [1764, 680, 70, oak]]) { dab(painted, tips.soft[0], x - 12, y + z * 0.55, z * 3.4, z * 0.7, 0, rgb('#22351f'), 0.5); foliage(painted, r, { x, y, rx: z * 1.3, ry: z * 0.8, leaves: colors, size: 8.5, puffs: 9 }); }
  // A great dark trunk on the right, close to us
  dab(painted, tips.soft[0], 1880, 726, 460, 70, 0, rgb('#22351f'), 0.6);
  limb(painted, r, [[1908, 730], [1890, 500], [1930, 270], [1900, -40]], 118, barkNear, { flare: 1, strokes: 1.4 });
  limb(painted, r, [[1900, 330], [1820, 250], [1760, 200], [1690, 80]], 40, barkNear, { flare: 0.2 });
  for (const [x, y, rx, ry] of [[1930, 50, 210, 110], [1730, 30, 170, 84], [1800, 140, 120, 66]]) foliage(painted, r, { x, y, rx, ry, leaves: oak, size: 13, puffs: 20 });

  // Grass, flowers and pebbles, from far to near. Painted twice with the same touches:
  // once with the flowers asleep and once with them awake.
  const plants = [], lights = [], q = rng(910);
  const plan = (y, x, kind, extra = {}) => plants.push({ y, x, kind, seed: Math.floor(q() * 1e9), ...extra });
  for (let i = 0; i < 9000; i++) plan(530 + q() ** 0.8 * 580, q() * W, 'grass');
  for (let i = 0; i < 170; i++) plan(590 + q() * 480, q() * W, 'bloom');
  // Drifts of flowers lead the eye along the path to the arch
  for (const [cx, cy, sx, sy, count] of [[300, 672, 170, 14, 16], [640, 676, 130, 12, 9], [1040, 716, 26, 9, 6], [1240, 722, 30, 9, 5], [1470, 750, 110, 18, 16], [1600, 780, 130, 26, 16], [250, 812, 190, 22, 16], [1060, 600, 34, 26, 9], [1238, 604, 30, 26, 9]]) for (let i = 0; i < count; i++) plan(cy + (q() + q() - 1) * sy * 1.6, cx + (q() + q() - 1) * sx * 1.3, 'bloom', { sure: true });
  for (let i = 0; i < 170; i++) { const x = q() * 1300; plan(laneLine(x) + (q() - 0.5) * 2.1 * laneHalf(x), x, 'pebble'); }
  for (const o of [-1, 1]) for (let i = 0; i < 46; i++) { const x = ARCH.x + o * (150 + q() * 260); plan(710 + q() * 24, x, 'tuft'); }
  for (const [x, y] of [[196, 700], [1560, 742], [1800, 790], [160, 860], [1440, 716]]) plan(y, x, 'fern');
  plants.sort((a, b) => a.y - b.y);
  const paintPlants = (awake) => {
    const pic = copy(painted);
    for (const { x, y, kind, seed, sure } of plants) {
      const g = rng(seed), near = clamp((y - 500) / 560), sun = sunAt(x, y), way = pathAt(x, y), calm = Math.exp(-(((x - 1000) / 400) ** 2)) * smooth(780, 860, y);
      const solid = (Math.abs(x - 928) < 74 || Math.abs(x - 1398) < 80) && y < 716 || (Math.abs(x - 1908) < 84 && y < 736);
      if (kind === 'grass' && !solid && way < 0.4 && g() > calm * 0.55) blade(pic, x, y, (9 + near * 26) * (0.6 + g() * 0.7), 1.5 + near * 2.8, -Math.PI / 2 + (g() - 0.45) * 0.9, mixc(grassColor(0.1 + sun * 0.62 + (g() - 0.4) * 0.3 * (1 - calm * 0.6)), rgb('#eee3ae'), 0.5 * (1 - smooth(500, 640, y))), 0.85, (g() - 0.5) * 0.7);
      if (kind === 'tuft') tuft(pic, g, x, y, 13 + g() * 12, 6, oak, 0.42 + sun * 0.25, 0.1);
      if (kind === 'bloom' && !solid && way < 0.05 && (sure ? calm < 0.6 : calm < 0.3) && !(Math.abs(x - FLOWER.x) < 70 && y > 640 && y < 730) && !(Math.abs(x - MUSHROOM.x) < 90 && y > 700 && y < 770)) {
        const z = (4.5 + near * 9) * (0.85 + g() * 0.4);
        bloom(pic, seed, x, y - z, z, awake);
        if (awake) lights.push([x, y - z, z]);
      }
      if (kind === 'pebble' && way > 0.3) { const z = 3 + g() * 5; dab(pic, tips.soft[0], x - 2, y + z * 0.35, z * 3, z * 1.1, 0, rgb('#6b5236'), 0.5); dab(pic, pick(g, tips.leaf), x, y, z * 2, z * 1.1, 0.1, lit(rgb('#b5a78c'), 0.25 + sun * 0.5, 0.7), 0.95); dab(pic, pick(g, tips.leaf), x + z * 0.25, y - z * 0.2, z, z * 0.4, 0.1, rgb('#efe0b8'), 0.6 * sun); }
      if (kind === 'fern') fern(pic, g, x, y, 70, 7, oak, 0.42);
    }
    // Flowers climbing on the arch
    const a = rng(930);
    for (const [p, from, to, count] of [[LEFT, 0.36, 0.97, 13], [RIGHT, 0.36, 0.97, 13]]) for (let i = 0; i < count; i++) {
      const t = from + ((i + a() * 0.7) / count) * (to - from), [bx, by] = curve(p, t), x = bx + (a() - 0.5) * 56, y = by + (a() - 0.4) * 34, z = 8.5 + a() * 5, seed = Math.floor(a() * 1e9);
      if (Math.hypot(x - BUTTERFLY.x, y - BUTTERFLY.y) < 70) continue;
      bloom(pic, seed, x, y, z, awake, { stem: false, nod: (a() - 0.5) * 1.6 });
      if (awake) lights.push([x, y, z]);
    }
    return pic;
  };
  const beam = noise(77), ray = (x, y) => smooth(0.52, 0.78, fbm(beam, Math.atan2(y + 260, x - 1880) * 15, 3, 2)) * smooth(-0.1, 0.6, 1 - Math.hypot(x - 1000, y - 400) / 860) * (1 - smooth(500, 700, y));
  const frame = (x, y) => 1 - 0.3 * smooth(620, 1080, Math.hypot((x - 1030) * 0.86, (y - 560) * 1.25));
  const blaze = (x, y) => Math.exp(-Math.hypot((x - SUNSPOT.x) * 0.7, (y - SUNSPOT.y) * 1.5) / 160);

  const dull = glaze(paintPlants(false), (x, y, v) => { const e = frame(x, y); return dullGrade(mixc(v, rgb('#f6eecb'), clamp(ray(x, y) * 0.1 + blaze(x, y) * 0.2))).map((k, i) => k * (i === 2 ? e ** 0.7 : e)); });
  await save(dull, 'land.webp');

  const gold = glaze(paintPlants(true), (x, y, v) => { const e = frame(x, y) ** 0.8; return mixc(glowGrade(v), rgb('#ffe48f'), clamp(ray(x, y) * 0.28 + blaze(x, y) * 0.45)).map((k, i) => k * (i === 2 ? e ** 0.7 : e)); });
  // Each flower lights the grass around it; leaves in the sun sparkle
  const halo = canvas(W, H, S), m = rng(940);
  for (const [x, y, z] of lights) { dab(halo, tips.soft[0], x, y + z * 0.4, z * 9, z * 7, 0, rgb('#ffb02a'), 0.27); dab(halo, tips.soft[0], x, y, z * 3.4, z * 3.4, 0, rgb('#ffd05a'), 0.2); }
  for (let i = 0, n = 0; i < 6000 && n < 230; i++) {
    const x = m() * W, y = m() ** 1.4 * 860, j = (Math.floor(y * S) * gold.w + Math.floor(x * S)) * 4, a = gold.p[j + 3], z = 1.6 + m() ** 2 * 3.4;
    if (a < 0.9 || lum([gold.p[j], gold.p[j + 1], gold.p[j + 2]]) < 0.42 || pathAt(x, y) > 0.1) continue;
    n++; dab(halo, tips.soft[0], x, y, z * 7, z * 7, 0, rgb('#ffd865'), 0.45); dab(halo, tips.soft[0], x, y, z * 2.2, z * 2.2, 0, rgb('#fffbe0'), 1);
  }
  await save(shine(gold, halo, 1), 'landGlow.webp');
}

// ---------- cut-outs ----------
/**
 * A shape that follows a curve: petals, leaves, stems, wings. `half(u)` is half its
 * width and `shade(u, v)` its color: u runs along it from 0 to 1, v across from -1 to 1.
 */
function ribbon(c, pts, half, shade, alpha = 1, inside = false) {
  const N = 36, line = Array.from({ length: N + 1 }, (_, i) => (pts.length === 4 ? curve(pts, i / N) : pts[i])), wide = Math.max(...Array.from({ length: 40 }, (_, i) => half(i / 39))) + 2;
  const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]), x0 = Math.min(...xs) - wide, y0 = Math.min(...ys) - wide;
  fill(c, (x, y) => {
    if (inside && c.p[(Math.floor(y * c.s) * c.w + Math.floor(x * c.s)) * 4 + 3] < 0.6) return null;
    let best = Infinity, at = 0, side = 1;
    for (let i = 0; i < N; i++) {
      const ax = line[i][0], ay = line[i][1], ex = line[i + 1][0] - ax, ey = line[i + 1][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9)), dx = x - ax - ex * t, dy = y - ay - ey * t, d = dx * dx + dy * dy;
      if (d < best) { best = d; at = i + t; side = ex * dy - ey * dx; }
    }
    const u = at / N, d = Math.sqrt(best), w = half(u), a = smooth(0.8, -0.8, (d - w) * c.s);
    if (a <= 0) return null;
    return [...shade(u, clamp((d / Math.max(w, 0.01)) * Math.sign(side), -1, 1), x, y), a * alpha];
  }, [x0, y0, Math.max(...xs) + wide - x0, Math.max(...ys) + wide - y0]);
}
const petalWidth = (w, peak = 0.55, point = 0.8) => (u) => w * (u < peak ? Math.sin((u / peak) * Math.PI * 0.5) ** 0.7 * 0.92 + 0.08 : Math.cos(((u - peak) / (1 - peak)) * Math.PI * 0.5) ** point);
/** One petal: cupped, veined, with a bright rim and a shadow where it lies on its neighbor. */
function petal(c, f, pts, w, colors, { tone = 0.5, peak = 0.55, point = 0.8, side = 0.22, seed = 0, tipLight = 0.2 } = {}) {
  const shape = petalWidth(w, peak, point);
  ribbon(c, pts.map(([x, y]) => [x - 2.5, y + 3]), (u) => shape(u) * 1.06, () => colors(0).map((v) => v * 0.62), 0.42, true);
  ribbon(c, pts, shape, (u, v, x, y) => {
    const vein = fbm(f, v * 7 + seed * 5, u * 2.2 + seed, 3) - 0.5, crease = Math.exp(-((v / 0.1) ** 2)) * 0.12 * (1 - u);
    return colors(clamp(tone + v * side + (u - 0.45) * tipLight * 1.6 + vein * 0.42 - crease + smooth(0.78, 0.98, Math.abs(v)) * 0.16 - (1 - smooth(0, 0.3, u)) * 0.22 + (fbm(f, x / 9, y / 9, 2) - 0.5) * 0.12));
  });
}
const trim = async (c, name) => save(c, name, name.endsWith('Glow.png') ? {} : { palette: true, quality: 95, dither: 0.7 }); // soft light needs every color

async function flower() {
  const S = quick ? 1.5 : 1.8, { w, h, foot } = FLOWER, green = ramp('#2c4a30', '#4a7040', '#7a9a50', '#b9c46c'), greenGold = ramp('#35542b', '#5b8238', '#9bb046', '#e6d971');
  await Promise.all([false, true].map(async (awake) => {
    const c = canvas(w, h, S), f = noise(951), r = rng(952), [gx, gy] = foot, neck = [gx + 4, 150], leaf = awake ? greenGold : green;
    if (awake) { dab(c, tips.soft[0], neck[0], 108, 316, 214, 0, rgb('#ffe27a'), 0.9); dab(c, tips.soft[0], neck[0], 104, 270, 200, 0, rgb('#fff6c0'), 0.95); }
    const plant = canvas(w, h, S);
    dab(plant, tips.soft[0], gx - 12, gy + 1, 150, 24, 0, rgb('#26371f'), 0.55);
    // Stem and leaves are the same asleep or awake
    ribbon(plant, [[gx, gy], [gx - 14, gy - 50], [gx + 14, gy - 90], neck], (u) => 7.5 - u * 2, (u, v) => leaf(0.42 + v * 0.34 + (fbm(f, v * 3, u * 9, 2) - 0.5) * 0.3 - smooth(0.88, 1, u) * 0.3));
    for (const [pts, wide, tone, seed] of [[[[gx - 2, gy - 4], [gx - 30, gy - 62], [gx - 72, gy - 70], [gx - 98, gy - 34]], 17, 0.34, 1], [[[gx + 2, gy - 4], [gx + 22, gy - 70], [gx + 66, gy - 88], [gx + 96, gy - 58]], 18, 0.56, 2], [[[gx, gy - 2], [gx - 16, gy - 24], [gx - 38, gy - 30], [gx - 56, gy - 8]], 12, 0.5, 3], [[[gx, gy - 2], [gx + 20, gy - 22], [gx + 40, gy - 26], [gx + 60, gy - 6]], 12, 0.6, 4]])
      petal(plant, f, pts, wide, leaf, { tone, seed, peak: 0.45, point: 0.9, side: -0.24 });
    for (let i = 0; i < 46; i++) { const o = (r() - 0.5) * 116; blade(plant, gx + o, gy + 4 + r() * 8 - Math.abs(o) * 0.06, 12 + r() ** 2 * 24, 3.6, -Math.PI / 2 + o * 0.006 + (r() - 0.5) * 0.5, leaf(0.3 + r() * 0.5), 0.95, (r() - 0.5) * 0.5); }
    const [nx, ny] = neck;
    // The green cup that holds the petals
    const cup = () => { for (const [dx, dy, tone] of [[-30, -20, 0.36], [32, -20, 0.62], [-13, -30, 0.46], [15, -30, 0.58]]) petal(plant, f, [[nx, ny + 8], [nx + dx * 0.7, ny + 4], [nx + dx, ny + dy * 0.4], [nx + dx * 1.05, ny + dy]], 9, leaf, { tone, seed: dx, peak: 0.4 }); };
    if (awake) {
      const gold = ramp('#cf6d0c', '#f59d1c', '#ffc636', '#ffe36c', '#fffbd2'), hy = ny - 44;
      cup();
      // An open face that looks a little upwards: far petals first, the ones nearest to us last
      const ring = (count, turn, len, wide, tone, lift) => Array.from({ length: count }, (_, i) => turn + (i / count) * TAU).sort((a, b) => Math.sin(a) - Math.sin(b)).forEach((a, i) => {
        const ux = Math.cos(a), uy = Math.sin(a), l = len * (0.95 + r() * 0.1), front = Math.max(0, uy), x = (t) => nx + ux * l * t, y = (t) => hy + uy * l * t * 0.74;
        petal(plant, f, [[x(0.08), y(0.08)], [x(0.4), y(0.4) - lift], [x(0.8), y(0.8) - lift * (1 + front)], [x(1), y(1) + front * 12]], wide * (1 - 0.12 * Math.abs(uy)), gold, { tone: tone + ux * 0.1 - uy * 0.05, seed: i * 3 + count, peak: 0.62, point: 0.62, side: 0.12, tipLight: 0.26 });
      });
      ring(8, 0.2, 100, 27, 0.5, 8);
      ring(6, 0.62, 62, 20, 0.74, 9);
      dab(plant, tips.soft[0], nx, hy + 2, 84, 62, 0, rgb('#ffb52e'), 0.8);
    } else {
      const mauve = ramp('#5a5168', '#857a94', '#b0a3b9', '#d8ccd9', '#f5eaea');
      // Petals wrapped around each other into a tall bud with a small twist at the tip
      petal(plant, f, [[nx, ny], [nx - 30, ny - 40], [nx - 18, ny - 92], [nx + 6, ny - 122]], 27, mauve, { tone: 0.3, seed: 1 });
      petal(plant, f, [[nx, ny], [nx + 34, ny - 40], [nx + 24, ny - 90], [nx + 2, ny - 126]], 27, mauve, { tone: 0.5, seed: 2 });
      petal(plant, f, [[nx, ny], [nx - 42, ny - 26], [nx - 38, ny - 72], [nx - 8, ny - 102]], 21, mauve, { tone: 0.4, seed: 3 });
      petal(plant, f, [[nx, ny], [nx + 46, ny - 28], [nx + 40, ny - 74], [nx + 12, ny - 104]], 21, mauve, { tone: 0.64, seed: 4 });
      petal(plant, f, [[nx, ny + 2], [nx - 4, ny - 30], [nx + 6, ny - 66], [nx + 2, ny - 96]], 28, mauve, { tone: 0.56, seed: 5, peak: 0.45 });
    }
    if (!awake) cup();
    over(c, paintOver(plant, { seed: 61, sizes: [9, 4.5, 2.2], flow: () => -1.2, jitter: 0.04, threshold: 0.026, impasto: 0.1, length: 3.4, ragged: 0.5 }));
    if (awake) {
      dab(c, tips.soft[0], nx, (ny - 44) - 2, 84, 64, 0, rgb('#fff3a0'), 1); dab(c, tips.soft[0], nx, (ny - 44) - 2, 46, 36, 0, rgb('#fffde6'), 1);
      for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, d = 17 + r() * 9; dab(c, tips.soft[0], nx + Math.cos(a) * d, (ny - 44) - 3 + Math.sin(a) * d * 0.72 + 1.5, 8, 7, 0, rgb('#f0a01c'), 0.8); dab(c, tips.soft[0], nx + Math.cos(a) * d, (ny - 44) - 4 + Math.sin(a) * d * 0.72, 7.5, 7, 0, rgb('#fffbe0'), 1); }
      dab(c, tips.soft[0], nx, ny - 44, 170, 130, 0, rgb('#ffee90'), 0.32);
      const spark = rng(955); for (let i = 0; i < 16; i++) { const a = spark() * TAU, d = 60 + spark() * 60, x = nx + Math.cos(a) * d * 1.1, y = Math.max(12, ny - 44 + Math.sin(a) * d * 0.8), z = 3 + spark() * 4; dab(c, tips.soft[0], x, y, z * 4, z * 4, 0, rgb('#ffe27a'), 0.5); dab(c, tips.soft[0], x, y, z * 1.4, z * 1.4, 0, rgb('#fffdf0'), 1); }
    }
    await trim(c, awake ? 'flowerBigGlow.png' : 'flowerBig.png');
  }));
}

async function mushroom() {
  const S = quick ? 1.5 : 2.2, { w, h, foot } = MUSHROOM, c = canvas(w, h, S), r = rng(961), f = noise(962), [gx, gy] = foot;
  dab(c, tips.soft[0], gx - 14, gy + 2, 220, 30, 0, rgb('#26371f'), 0.6);
  const cream = ramp('#8d7458', '#c0a67f', '#ead9b4', '#fff6dc'), red = ramp('#7e2f27', '#b8432f', '#de6440', '#f59a62', '#ffd2a0');
  const toadstool = (x, base, tall, R, lean, spots) => {
    const cx = x + lean, cy = base - tall;
    ribbon(c, [[x, base], [x - lean * 0.3, base - tall * 0.35], [cx, base - tall * 0.6], [cx, cy]], (u) => R * (0.29 - 0.09 * u + 0.09 * Math.exp(-u * 6)), (u, v, px, py) => cream(0.5 + v * 0.36 + (fbm(f, px / 5, py / 24, 3) - 0.5) * 0.32 - (1 - smooth(0, 0.2, u)) * 0.2 - smooth(0.62, 0.95, u) * 0.42));
    // Pale gills under the cap
    fill(c, (px, py) => {
      const u = (px - cx) / (R * 0.93), v = (py - cy - R * 0.05) / (R * 0.27), d = Math.hypot(u, v);
      if (d > 1) return null;
      const gill = f(Math.atan2(v, u) * 13 + 40, 3);
      return [...cream(0.3 + gill * 0.3 + u * 0.16 - smooth(0.6, 0.1, d) * 0.24), smooth(1, 0.95, d)];
    }, [cx - R, cy - R * 0.4, R * 2, R]);
    fill(c, (px, py) => {
      const wob = 1 + (f(px / 26 + x, py / 26) - 0.5) * 0.06, u = (px - cx) / R / wob, y = (py - cy) / wob, lip = R * 0.1 * Math.sqrt(Math.max(0, 1 - u * u)), v = y < lip ? (y - lip) / (R * 0.86) : 2;
      const d = Math.hypot(u, v);
      if (d > 1) return null;
      const nz = Math.sqrt(1 - d * d), sun = Math.max(0, u * 0.55 - v * 0.62 + nz * 0.5), bounce = smooth(-0.2, 0, v) * 0.1;
      let col = red(clamp(0.12 + sun * 0.68 + bounce + (fbm(f, px / 14, py / 10, 3) - 0.5) * 0.26));
      for (const [sx, sy, sz] of spots) { // cream dots, flatter towards the rim
        const q = Math.sqrt(Math.max(0.12, 1 - sx * sx - sy * sy)), e = Math.hypot((u - sx) / (0.35 + 0.65 * Math.sqrt(1 - sx * sx)), (v - sy) / (0.45 + 0.55 * q)) / sz + (f(px / 5, py / 5) - 0.5) * 0.24;
        if (e < 1.12) col = mixc(col, e > 0.95 ? red(0.15) : cream(clamp(0.52 + sun * 0.5 + ((u - sx) - (v - sy)) * 0.6)), smooth(1.12, 0.95, e) * 0.94);
      }
      const gleam = Math.exp(-(((u - 0.36) / 0.2) ** 2) - ((v + 0.62) / 0.12) ** 2) * 0.3;
      return [...mixc(col, [1, 0.95, 0.84], gleam), smooth(1, 0.97, d)];
    }, [cx - R * 1.1, cy - R * 1.05, R * 2.2, R * 1.3]);
  };
  toadstool(gx + 58, gy - 5, 62, 36, 9, [[-0.36, -0.42, 0.17], [0.3, -0.6, 0.15], [0.12, -0.2, 0.13], [0.66, -0.26, 0.13]]);
  toadstool(gx - 62, gy - 2, 50, 38, -8, [[-0.46, -0.3, 0.16], [0.06, -0.62, 0.18], [0.44, -0.24, 0.15]]);
  toadstool(gx - 4, gy + 2, 88, 60, 2, [[-0.6, -0.26, 0.13], [-0.22, -0.6, 0.18], [0.02, -0.18, 0.14], [0.38, -0.5, 0.17], [0.66, -0.16, 0.12], [-0.3, -0.12, 0.08]]);
  toadstool(gx + 36, gy + 6, 26, 19, 3, [[-0.2, -0.5, 0.2], [0.4, -0.36, 0.18]]);
  const done = paintOver(c, { seed: 62, sizes: [8, 4, 2], flow: () => 0.2, jitter: 0.04, threshold: 0.026, impasto: 0.1, length: 3, ragged: 0.4 });
  // Moss and grass hide where the stems meet the ground
  for (let i = 0; i < 240; i++) { const a = r() * TAU, d = Math.sqrt(r()), o = Math.cos(a) * d; dab(done, pick(r, tips.leaf), gx + o * 100, gy + 14 + Math.sin(a) * d * 9, 9 + r() * 6, 5, r() * TAU, grassColor(clamp(0.36 + o * 0.12 - Math.sin(a) * d * 0.1 + (r() - 0.5) * 0.3)), 0.85 * (1 - smooth(0.5, 1, d) * 0.6)); }
  for (let i = 0; i < 90; i++) { const o = (r() - 0.5) * 200; blade(done, gx + o, gy + 12 + r() * 10 - Math.abs(o) * 0.05, 10 + r() ** 2 * 24, 3.4, -Math.PI / 2 + o * 0.004 + (r() - 0.5) * 0.7, grassColor(0.24 + r() * 0.46), 0.95, (r() - 0.5) * 0.7); }
  await trim(done, 'mushroom.png');
}

async function butterfly() {
  const S = quick ? 2 : 3, { w, h, hinge: [hx, hy] } = BUTTERFLY, f = noise(971);
  const blue = ramp('#234a8c', '#2f74c4', '#57a8e4', '#a5dcf2', '#e6f8f4'), edge = rgb('#26305a'), cream = rgb('#fff1cc');
  const wing = async (dir, name) => {
    const c = canvas(w, h, S), bright = dir > 0 ? 0.1 : -0.1, squash = dir > 0 ? 0.84 : 0.56, thin = dir > 0 ? 1 : 0.84;
    const at = (x, y) => [hx + dir * (3 + x * squash), hy + y];
    const part = (pts, half, spots, tone) => ribbon(c, pts, half, (u, v, x, y) => {
      const vv = v * dir, ray = Math.min(...[-0.62, -0.3, 0, 0.32, 0.64].map((k) => Math.abs(vv - k - Math.sin(u * 3) * 0.05))), border = Math.max(smooth(0.8, 0.9, u + (f(vv * 5, 3) - 0.5) * 0.06), smooth(0.84, 0.94, Math.abs(vv)) * smooth(0.2, 0.5, u));
      let col = blue(clamp(tone + bright + u * 0.42 - vv * 0.12 + (fbm(f, vv * 8 + 30, u * 3, 3) - 0.5) * 0.35 - (1 - smooth(0, 0.3, u)) * 0.2));
      col = mixc(col, edge, smooth(0.045, 0.012, ray) * 0.5 * smooth(0.08, 0.2, u));
      col = mixc(col, mixc(edge, blue(0.2), f(x / 6, y / 6) * 0.5), border * 0.95);
      for (const [su, sv, z] of spots) { const e = Math.hypot((u - su) * 1.5, (vv - sv) * 0.62) / z; col = mixc(col, cream, smooth(1.05, 0.7, e)); }
      return col;
    });
    // Hind wing first, then the larger front wing over it
    part([at(0, 4), at(20, 18), at(36, 36), at(44, 58)], petalWidth(24 * thin, 0.66, 0.5), [[0.9, -0.4, 0.07], [0.9, 0.1, 0.07], [0.88, 0.5, 0.06]], 0.3);
    part([at(0, -2), at(26, -14), at(56, -34), at(82, -58)], petalWidth(28 * thin, 0.72, 0.5), [[0.9, -0.5, 0.06], [0.91, -0.1, 0.07], [0.9, 0.3, 0.07], [0.86, 0.66, 0.05]], 0.36);
    await trim(paintOver(c, { seed: 63, sizes: [6, 3, 1.5], flow: () => 0.4 * dir, jitter: 0.03, threshold: 0.022, impasto: 0.14, length: 3, ragged: 0.3 }), name);
  };
  const body = canvas(w, h, S), fur = ramp('#33271f', '#5f4632', '#99754c', '#e2bd84'), r = rng(972);
  for (const o of [-1, 1]) {
    ribbon(body, [[hx + o * 2, hy - 22], [hx + o * 6, hy - 40], [hx + o * 15, hy - 50], [hx + o * 23, hy - 52]], () => 1.15, () => fur(0.2));
    dab(body, tips.soft[0], hx + o * 23, hy - 52, 8, 7, 0, fur(0.5), 1);
  }
  ribbon(body, [[hx, hy + 4], [hx - 0.5, hy + 16], [hx + 0.5, hy + 28], [hx, hy + 42]], petalWidth(5.6, 0.3, 0.6), (u, v) => fur(0.4 + v * -0.3 + Math.sin(u * 34) * 0.14));
  ribbon(body, [[hx, hy + 10], [hx, hy + 2], [hx, hy - 6], [hx, hy - 15]], petalWidth(7.6, 0.5, 0.5), (u, v, x, y) => fur(0.46 + v * 0.36 + (fbm(f, x / 3, y / 5, 2) - 0.5) * 0.4));
  for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()); dab(body, pick(r, tips.bristle), hx + Math.cos(a) * d * 6.6, hy - 2 + Math.sin(a) * d * 11, 6, 1.6, Math.PI / 2 + (r() - 0.5) * 0.8, fur(clamp(0.5 + Math.cos(a) * d * 0.4 + (r() - 0.5) * 0.4)), 0.8); }
  fill(body, (x, y) => { const u = (x - hx) / 6, v = (y - hy + 20) / 5.8, d = Math.hypot(u, v); return d > 1 ? null : [...fur(clamp(0.34 + u * 0.24 - v * 0.24)), smooth(1, 0.85, d)]; });
  for (const o of [-1, 1]) { dab(body, tips.soft[0], hx + o * 4, hy - 21, 6.4, 7, 0, rgb('#1e1a22'), 1); dab(body, tips.soft[0], hx + o * 4 + 0.9, hy - 22.4, 2.4, 2.4, 0, rgb('#ffffff'), 1); }
  await Promise.all([wing(-1, 'butterflyWingLeft.png'), wing(1, 'butterflyWingRight.png'), trim(body, 'butterflyBody.png')]);
}

// ---------- foreground ----------
async function foreground() {
  const c = canvas(W, H, quick ? 0.5 : 0.7), r = rng(981), dark = ramp('#14291f', '#1f3d29', '#37592f', '#6a8238', '#a9a94e');
  for (const [x, y, rx, ry] of [[-10, 10, 200, 100], [150, -30, 170, 60], [2050, 10, 150, 100]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 10, density: 0.8 });
  for (const [x, y, len] of [[30, 1130, 260], [190, 1150, 180], [1960, 1130, 270], [1800, 1160, 180]]) fern(c, r, x, y, len, 7, dark, 0.38);
  for (const [x, y, rx, ry] of [[-20, 1070, 130, 80], [2020, 1070, 150, 90]]) foliage(c, r, { x, y, rx, ry, leaves: dark, size: 22, puffs: 8, density: 0.8 });
  await save(blurred(c, 2.6), 'foreground.webp', { quality: 70, alphaQuality: 70 });
}

// ---------- layout and previews ----------
const full = { x: 0, y: 0, width: W, height: H };
const placed = (q, [ax, ay]) => ({ x: q.x - ax, y: q.y - ay, width: q.w, height: q.h });
const wings = placed(BUTTERFLY, BUTTERFLY.hinge);
const layout = {
  world: { width: W, height: H },
  layers: { far: full, land: full, farGlow: full, landGlow: full, foreground: full },
  flowerBig: { ...placed(FLOWER, FLOWER.foot), glowImage: 'flowerBigGlow', foot: { x: FLOWER.x, y: FLOWER.y }, tap: { x: FLOWER.x + 4, y: FLOWER.y - 140, radius: 105 } },
  flowerBigGlow: { ...placed(FLOWER, FLOWER.foot), light: { x: FLOWER.x + 4, y: FLOWER.y - 178, radius: 190 } },
  mushroom: { ...placed(MUSHROOM, MUSHROOM.foot), foot: { x: MUSHROOM.x, y: MUSHROOM.y }, tap: { x: MUSHROOM.x, y: MUSHROOM.y - 66, radius: 95 } },
  butterfly: {
    parts: { wingLeft: { image: 'butterflyWingLeft', ...wings }, wingRight: { image: 'butterflyWingRight', ...wings }, body: { image: 'butterflyBody', ...wings } },
    order: ['wingLeft', 'wingRight', 'body'], hinge: { x: BUTTERFLY.x, y: BUTTERFLY.y }, turn: BUTTERFLY.turn, tap: { x: BUTTERFLY.x, y: BUTTERFLY.y, radius: 80 }
  },
  arch: { center: { x: 1170, y: ARCH.y }, left: 995, right: 1345, top: 255, floor: 706 },
  standing: { mia: { x: 545, y: 715 }, oliver: { x: 672, y: 735 } },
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
  await writeFile(path.join(out, 'layout.json'), JSON.stringify(layout, null, 2) + '\n');
  const K = 1.28, at = async (file, b) => {
    const { data, info } = await sharp(typeof file === 'string' ? path.join(out, file) : file).resize(Math.round(b.width * K), Math.round(b.height * K), { fit: 'fill' }).png().toBuffer({ resolveWithObject: true });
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
  // The butterfly turns around its hinge, which is kept in the middle of a square
  const side = 240, [hx, hy] = BUTTERFLY.hinge, parts = await Promise.all(['WingLeft', 'WingRight', 'Body'].map(async (p) => ({ input: await sharp(path.join(out, `butterfly${p}.png`)).resize(BUTTERFLY.w * 2, BUTTERFLY.h * 2).png().toBuffer(), left: side - hx * 2, top: side - hy * 2 })));
  const flat = await sharp({ create: { width: side * 2, height: side * 2, channels: 4, background: '#0000' } }).composite(parts).png().toBuffer();
  const turned = await sharp(await sharp(flat).rotate(BUTTERFLY.turn, { background: '#0000' }).png().toBuffer()).resize(side * 2, side * 2, { fit: 'cover' }).png().toBuffer();
  const things = [await at('mushroom.png', layout.mushroom), await at(turned, { x: BUTTERFLY.x - side / 2, y: BUTTERFLY.y - side / 2, width: side, height: side })], front = await at('foreground.webp', full);
  for (const [mood, end] of [['dull', ''], ['glow', 'Glow']]) {
    const base = await sharp(path.join(out, `far${end}.jpg`)).resize(W * K, H * K).composite([await at(`land${end}.webp`, full), await at(`flowerBig${end}.png`, layout.flowerBig), ...things, ...people, front]).png().toBuffer();
    const crop = (w, h, name) => sharp(base).extract({ left: Math.round((1000 - w / 2) * K), top: Math.round((450 - h / 2) * K), width: Math.round(w * K), height: Math.round(h * K) }).resize(w, h).png().toFile(path.join(out, name));
    await crop(1950, 900, `preview-${mood}.png`);
    if (mood === 'dull') await crop(1200, 900, 'preview-tablet.png');
    if (process.env.CLOSE) await sharp(base).toFile(path.join(process.env.CLOSE, `${mood}.png`));
  }
}

// ---------- run ----------
const layers = { far, land, flower, mushroom, butterfly, foreground };
const only = process.argv[2];
await mkdir(out, { recursive: true });
if (only) {
  for (const [name, paint] of Object.entries({ ...layers, preview })) if (name.startsWith(only)) { const t = Date.now(); await paint(); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)}s`); }
} else {
  const run = (name) => promisify(execFile)(process.execPath, [import.meta.filename, name]).then((q) => process.stdout.write(q.stdout));
  await Promise.all([run('land'), (async () => { for (const name of Object.keys(layers)) if (name !== 'land') await run(name); })()]);
  await run('preview');
}
