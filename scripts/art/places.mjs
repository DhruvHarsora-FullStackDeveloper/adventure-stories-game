// Two open places shared by the stories of the Magical Forest: a sunny meadow and a hilltop at night.
// Usage: node scripts/art/places.mjs [meadow|hill]   SCALE=0.6 makes a quick sketch.
// The middle of both pictures stays empty: the stories put their own things there.
import { execFile } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, over, fill, glaze, bytes, tips, dab, blade, pick, paintOver, foliage } from './kit.mjs';

sharp.concurrency(2);
const drafts = path.join(import.meta.dirname, '../../art-drafts');
const W = 2000, H = 1100;
const quick = Number(process.env.SCALE) || 0;
const TAU = Math.PI * 2;
const mixc = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const bezier = ([a, b, d, e], t) => { const q = 1 - t; return [0, 1].map((k) => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * d[k] + t * t * t * e[k]); };

const save = async (c, scene, name) => {
  await mkdir(path.join(drafts, scene), { recursive: true });
  const img = sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }), file = path.join(drafts, scene, name);
  if (name.endsWith('.jpg')) await img.flatten({ background: '#a9b89a' }).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  else await img.webp({ quality: 80, alphaQuality: 88, effort: 5 }).toFile(file);
};

/** A trunk or branch painted along a curve: shade on the left, light on the right. */
function limb(c, r, pts, thick, colors, flare = 0.5) {
  const width = (t) => thick * (1 - t * 0.55 + flare * Math.exp(-t * 14)), length = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
  const paint = (t, o, l, w, tone, a) => {
    const [x, y] = bezier(pts, t), [x2, y2] = bezier(pts, Math.min(1, t + 0.02)), dir = Math.atan2(y2 - y, x2 - x), half = width(t) / 2;
    dab(c, pick(r, tips.bristle), x - Math.sin(dir) * o * half, y + Math.cos(dir) * o * half, l, w, dir + (r() - 0.5) * 0.1 - o * Math.exp(-t * 14) * flare * 0.5, colors(tone), a, (r() - 0.5) * 0.12);
  };
  const steps = Math.ceil(length / (thick * 0.3));
  for (let i = 0; i <= steps; i++) for (const o of [-0.7, -0.25, 0.25, 0.7]) paint(i / steps, o, thick * 0.9, width(i / steps) * 0.42, 0.24 + o * 0.2, 1);
  for (let i = 0; i < (length / thick) * 60; i++) { const o = r() * 2 - 1; paint(r(), o * 0.94, thick * (0.25 + r() * 0.5), thick * (0.05 + r() * 0.09), clamp(0.3 + o * 0.36 + (r() - 0.5) * 0.42), 0.85); }
}
const tuft = (c, r, x, y, len, count, colors, sun) => {
  for (let i = 0; i < count; i++) {
    const side = r() * 2 - 1;
    blade(c, x + side * len * 0.45, y + r() * 3, len * (0.55 + r() * 0.6), 1.4 + len * 0.085, -Math.PI / 2 + side * 0.75, colors(clamp(sun + (r() - 0.45) * 0.45)), 0.92, side * 0.25);
  }
};
/** A soft frame of leaves in the upper corners, close to our eyes. */
async function frame(scene, leaves, seed) {
  const c = canvas(W, H, 0.5), r = rng(seed);
  for (const [x, y, rx, ry] of [[-30, 10, 210, 90], [120, -50, 170, 80], [2030, 10, 210, 90], [1880, -50, 170, 80], [-20, 1090, 190, 80], [2020, 1090, 190, 80]]) foliage(c, r, { x, y, rx, ry, leaves, size: 26, puffs: 9 });
  await mkdir(path.join(drafts, scene), { recursive: true });
  await sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).blur(5).webp({ quality: 60, alphaQuality: 80 }).toFile(path.join(drafts, scene, 'foreground.webp'));
}

// ====================================================================
// The meadow: open sky, soft hills, and a path along the front.
// ====================================================================
async function meadowFar() {
  const c = canvas(W, H, quick || 1), r = rng(2101), f = noise(2102);
  const sky = ramp('#8fc0c4', '#a9cfc6', '#cfe0c2', '#f1e7bd', '#f6e6b6');
  const glow = (x, y) => Math.exp(-Math.hypot((x - 1560) * 0.8, y - 120) / 330);
  fill(c, (x, y) => {
    const puff = smooth(0.5, 0.68, fbm(f, x / 230, y / 82, 5)) * (1 - smooth(300, 420, y)), base = sky(y / 460);
    return mixc(mixc(base, rgb('#fff6dc'), puff * 0.85), rgb('#fffbe6'), clamp(glow(x, y) * 1.1));
  });
  // Hills, one behind the other, with woods on their backs
  const hills = [
    { y: 372, wave: 60, seed: 3, dark: '#9dbfb0', light: '#d9deb4', trees: 90, z: 15 },
    { y: 418, wave: 50, seed: 9, dark: '#7fab90', light: '#cfd796', trees: 90, z: 21 },
    { y: 458, wave: 34, seed: 15, dark: '#5f9371', light: '#bccb79', trees: 80, z: 28 }
  ];
  for (const q of hills) {
    const top = (x) => q.y - (fbm(f, x / 420 + q.seed, q.seed, 2) - 0.5) * q.wave * 3.2, leaves = ramp(q.dark, q.dark, q.light, '#f3e8b4');
    fill(c, (x, y) => (y < top(x) ? null : [...mixc(mixc(rgb(q.dark), rgb(q.light), 0.35 + (fbm(f, x / 120, y / 24, 3) - 0.5) * 0.9 + glow(x, y)), rgb('#f3e8b4'), 0.25), smooth(top(x), top(x) + 5, y)]));
    for (let i = 0; i < q.trees; i++) {
      const x = r() * W, z = q.z * (0.6 + r() * 0.8);
      if (fbm(f, x / 260 + q.seed * 3, 5, 2) < 0.44) continue;
      foliage(c, r, { x, y: top(x) - z * 0.5, rx: z * 1.2, ry: z, leaves, size: 5 + q.z * 0.12, puffs: 6, density: 0.8 });
    }
    glaze(c, (x, y, v) => mixc(v, rgb('#f6ecc6'), 0.3 * smooth(q.y - 60, q.y + 60, y) + glow(x, y) * 0.3));
  }
  await save(paintOver(c, { seed: 21, sizes: [24, 12, 6], flow: () => 0.05, jitter: 0.03, impasto: 0.12, threshold: 0.03, ragged: 0 }), 'meadow', 'far.jpg');
}
async function meadowLand() {
  const S = quick || 1.28, c = canvas(W, H, S), r = rng(2201), f = noise(2202);
  const oak = ramp('#1f3a2c', '#2f5534', '#4f7a3a', '#8aa345', '#d3cd6c'), mid = ramp('#35563c', '#4d7447', '#7c9a4e', '#bcc268', '#e6dc8a');
  const grass = ramp('#2f5232', '#4a7238', '#7f9a43', '#c4bd58', '#ecd47a'), bark = ramp('#33291f', '#54422f', '#7d6446', '#b08c5c', '#e0b87c');
  const horizon = (x) => 470 + (fbm(f, x / 260, 40, 2) - 0.5) * 44;
  const sun = (x, y) => clamp((0.26 + smooth(0.4, 0.62, fbm(f, x / 190, y / 50, 3)) * 0.5) * (1 - smooth(800, 1040, y) * 0.62) + Math.exp(-(((x - 1080) / 560) ** 2) - ((y - 660) / 150) ** 2) * 0.42);
  const path = (x, y) => 1 - smooth(-9, 7, Math.abs(y - 737 - Math.sin(x / 230) * 7) - 33 + (fbm(f, x / 40, y / 18, 3) - 0.5) * 26);
  fill(c, (x, y) => {
    const top = horizon(x);
    if (y < top) return null;
    const col = grass(0.1 + sun(x, y) * 0.66 + (fbm(f, x / 26, y / 10, 3) - 0.5) * 0.3), earth = mixc(rgb('#94744a'), rgb('#e0c08a'), clamp(sun(x, y) * 0.9 + (f(x / 6, y / 3) - 0.5) * 0.3));
    return [...mixc(mixc(col, earth, path(x, y)), rgb('#eee3ae'), (1 - smooth(470, 640, y)) * 0.55), smooth(top, top + 14, y)];
  });
  const g = paintOver(c, { seed: 23, sizes: [40, 20, 9], flow: () => 0.02, jitter: 0.07, threshold: 0.055, impasto: 0.2, ragged: 0 });
  const shade = (x, y, len, wid, a = 0.5) => dab(g, tips.soft[0], x, y, len, wid, 0, rgb('#22351f'), a);
  // Hedges at the back, then a broad tree on each side
  for (let i = 0; i < 46; i++) { const x = -20 + i * 45 + r() * 26, z = 14 + r() * 22; if (Math.abs(x - 1050) > 170 + z) foliage(g, r, { x, y: horizon(x) + 8, rx: z * 1.8, ry: z, leaves: ramp('#4f7a58', '#6d9660', '#a4b568', '#dcd58c'), size: 6, puffs: 5 }); }
  for (const [x, y, z] of [[330, 575, 46], [430, 598, 30], [1690, 590, 52], [1590, 612, 30], [1500, 560, 24]]) { shade(x - 14, y + z * 0.6, z * 3.6, z * 0.7); foliage(g, r, { x, y, rx: z * 1.35, ry: z * 0.84, leaves: mid, size: 8.5, puffs: 9 }); }
  shade(70, 690, 480, 64); limb(g, r, [[120, 690], [138, 520], [92, 330], [140, 60]], 104, bark, 1); limb(g, r, [[126, 380], [220, 300], [300, 260], [380, 150]], 36, bark, 0.2);
  shade(1860, 690, 480, 64); limb(g, r, [[1890, 692], [1868, 520], [1916, 330], [1880, 40]], 108, bark, 0.9); limb(g, r, [[1880, 400], [1800, 320], [1730, 270], [1650, 170]], 38, bark, 0.2);
  for (const [x, y, rx, ry] of [[70, 90, 240, 120], [300, 70, 190, 90], [210, 190, 160, 74], [420, 150, 104, 50], [1930, 90, 240, 120], [1700, 70, 190, 90], [1790, 190, 160, 74], [1590, 150, 104, 50]]) foliage(g, r, { x, y, rx, ry, leaves: oak, size: 13, puffs: 20 });
  // Grass and daisies from far to near
  const plants = Array.from({ length: 9000 }, () => [500 + r() ** 0.8 * 610, r() * W, 0]).concat(Array.from({ length: 420 }, () => [540 + r() * 540, r() * W, 1])).sort((a, b) => a[0] - b[0]);
  for (const [y, x, daisy] of plants) {
    const near = clamp((y - 480) / 600), on = path(x, y);
    if (on > 0.35 || ((Math.abs(x - 120) < 90 || Math.abs(x - 1890) < 92) && y < 694)) continue;
    if (!daisy) { blade(g, x, y, (8 + near * 28) * (0.6 + r() * 0.7), 1.4 + near * 2.9, -Math.PI / 2 + (r() - 0.45) * 0.9, mixc(grass(0.12 + sun(x, y) * 0.62 + (r() - 0.4) * 0.3), rgb('#eee3ae'), 0.45 * (1 - smooth(480, 640, y))), 0.85, (r() - 0.5) * 0.7); continue; }
    if (fbm(f, x / 150 + 40, y / 60, 2) < 0.5) continue;
    const z = (3.4 + near * 6) * (0.8 + r() * 0.4), white = rgb(pick(r, ['#fbf4e2', '#fff9ea', '#f3e6c8']));
    blade(g, x, y + z * 2, z * 2.4, z * 0.3, -Math.PI / 2, rgb('#4f7040'), 0.9);
    for (let a = 0; a < 8; a++) { const t = (a / 8) * TAU; dab(g, tips.leaf[a % 4], x + Math.cos(t) * z * 0.62, y + Math.sin(t) * z * 0.42, z * 0.95, z * 0.44, Math.atan2(Math.sin(t) * 0.68, Math.cos(t)), white, 0.96); }
    dab(g, tips.soft[0], x, y, z * 1.1, z * 0.8, 0, rgb('#e9a92f'), 1); dab(g, tips.soft[0], x, y, z * 0.7, z * 0.5, 0, rgb('#f6c94f'), 1);
  }
  for (const [x, y, len] of [[250, 700, 26], [1740, 704, 28], [120, 880, 50], [1880, 890, 52], [420, 1000, 46], [1560, 1010, 46]]) for (let i = 0; i < 5; i++) tuft(g, r, x + (r() - 0.5) * len * 3, y + r() * 12, len, 7, oak, 0.5);
  const edge = (x, y) => 1 - 0.3 * smooth(640, 1100, Math.hypot((x - 1000) * 0.86, (y - 560) * 1.25)), blaze = (x, y) => Math.exp(-Math.hypot((x - 1560) * 0.7, (y - 140) * 1.4) / 200);
  glaze(g, (x, y, v) => mixc(v, rgb('#f6eecb'), blaze(x, y) * 0.25).map((k, i) => k * (i === 2 ? edge(x, y) ** 0.7 : edge(x, y))));
  await save(g, 'meadow', 'land.webp');
}

// ====================================================================
// The hilltop at night: the whole sky, the moon, and grass silvered by its light.
// ====================================================================
const MOON = { x: 1500, y: 250, r: 74 };
async function hillFar() {
  const c = canvas(W, H, quick || 1), r = rng(2301), f = noise(2302);
  const sky = ramp('#16204a', '#223468', '#345088', '#5677a6', '#8fa6bd');
  const halo = (x, y) => Math.exp(-Math.hypot(x - MOON.x, y - MOON.y) / 190);
  fill(c, (x, y) => {
    const band = Math.exp(-(((y - 330 + (x - 700) * 0.32) / 120) ** 2)) * smooth(0.36, 0.7, fbm(f, x / 170, y / 90, 5));
    return mixc(mixc(sky(y / 640), rgb('#8c93cf'), band * 0.4), rgb('#dfe6e6'), halo(x, y) * 0.62);
  });
  const done = paintOver(c, { seed: 31, sizes: [30, 15, 8], flow: (x, y) => -0.3 + (y - 300) / 1400, jitter: 0.035, impasto: 0.16, threshold: 0.02, ragged: 0 });
  // Small stars stay quiet, so the big ones the child taps stand out
  for (let i = 0; i < 520; i++) {
    const x = r() * W, y = r() ** 1.2 * 600, z = 1.3 + r() ** 5 * 5;
    if (Math.hypot(x - MOON.x, y - MOON.y) < 120) continue;
    dab(done, tips.soft[0], x, y, z * 2.6, z * 2.6, 0, rgb(pick(r, ['#ffffff', '#fdf0cf', '#dbe6ff'])), 0.5 + r() * 0.5);
    if (z > 3.4) for (const a of [0, Math.PI / 2]) dab(done, tips.soft[0], x, y, z * 7, z * 0.7, a, rgb('#fff8e2'), 0.7);
  }
  // The moon, with soft gray seas
  fill(done, (x, y) => {
    const d = Math.hypot(x - MOON.x, y - MOON.y);
    if (d > MOON.r + 1) return null;
    const sea = smooth(0.5, 0.64, fbm(f, x / 42 + 9, y / 42, 4)) * 0.3, round = 1 - 0.2 * (d / MOON.r) ** 3 - 0.1 * clamp((MOON.x - x) / MOON.r);
    return [...mixc(rgb('#fff6da'), rgb('#cfc7ae'), sea).map((v) => v * round), smooth(MOON.r + 1, MOON.r - 1, d)];
  });
  // Woods far below, one paler than the other
  for (const [y, z, colors] of [[628, 40, ['#4b6a8c', '#5f7f99', '#87a1ab']], [668, 52, ['#2c4a68', '#3c5d76', '#66868f']]]) {
    const leaves = ramp(...colors);
    for (let i = 0; i < 70; i++) foliage(done, r, { x: i * 30 - 30 + r() * 20, y: y - r() * 20, rx: z * (0.8 + r() * 0.5), ry: z * (0.6 + r() * 0.5), leaves, size: 8, puffs: 6 });
    fill(done, (x, py) => (py > y ? [...rgb(colors[0]), smooth(y, y + 30, py)] : null));
  }
  await save(done, 'hill', 'far.jpg');
}
async function hillLand() {
  const S = quick || 1.28, c = canvas(W, H, S), r = rng(2401), f = noise(2402);
  const grass = ramp('#13283a', '#1e3d47', '#33604f', '#6f977a', '#bcd0a8');
  const top = (x) => 610 + 150 * ((x - 1000) / 1000) ** 2 + (fbm(f, x / 160, 3, 2) - 0.5) * 22;
  const moonlit = (x, y) => clamp(0.24 + 0.5 * Math.exp(-(((x - 1080) / 560) ** 2) - ((y - 690) / 90) ** 2) + (fbm(f, x / 150, y / 44, 3) - 0.5) * 0.55 - smooth(800, 1080, y) * 0.24);
  const path = (x, y) => 1 - smooth(-9, 7, Math.abs(y - 737 - ((x - 1000) / 1000) ** 2 * 46) - 28 + (fbm(f, x / 40, y / 18, 3) - 0.5) * 24);
  fill(c, (x, y) => {
    if (y < top(x)) return null;
    const col = grass(moonlit(x, y) + (fbm(f, x / 26, y / 10, 3) - 0.5) * 0.2 + 0.4 * smooth(26, 0, y - top(x)));
    return [...mixc(col, mixc(rgb('#3f4c5a'), rgb('#93a096'), moonlit(x, y)), path(x, y) * 0.85), smooth(top(x), top(x) + 4, y)];
  });
  const g = paintOver(c, { seed: 33, sizes: [38, 19, 9], flow: (x) => ((x - 1000) / 1000) * 0.3, jitter: 0.06, threshold: 0.05, impasto: 0.2, ragged: 0 });
  for (const [x, y, z] of [[230, 690, 62], [380, 676, 34], [1770, 690, 64], [1630, 672, 36]]) foliage(g, r, { x, y, rx: z * 1.4, ry: z * 0.8, leaves: grass, size: 9, puffs: 10 });
  const plants = Array.from({ length: 9500 }, () => [600 + r() ** 0.85 * 510, r() * W, 0]).concat(Array.from({ length: 260 }, () => [640 + r() * 440, r() * W, 1])).sort((a, b) => a[0] - b[0]);
  for (const [y, x, bloom] of plants) {
    if (y < top(x) + 2 || path(x, y) > 0.35) continue;
    const near = clamp((y - 600) / 500), light = moonlit(x, y);
    if (!bloom) { blade(g, x, y, (10 + near * 30) * (0.6 + r() * 0.7), 1.5 + near * 3, -Math.PI / 2 + (r() - 0.45) * 0.9, grass(clamp(light + (r() - 0.35) * 0.4 + 0.3 * smooth(20, 0, y - top(x)))), 0.88, (r() - 0.5) * 0.7); continue; }
    const z = (3 + near * 5) * (0.8 + r() * 0.5);
    dab(g, tips.soft[0], x, y - z, z * 6, z * 5, 0, rgb('#ffe9a0'), 0.2);
    for (let a = 0; a < 5; a++) { const t = (a / 5) * TAU + 0.3; dab(g, tips.leaf[a % 4], x + Math.cos(t) * z * 0.6, y - z + Math.sin(t) * z * 0.5, z, z * 0.6, t, rgb('#ffe28a'), 0.95); }
  }
  glaze(g, (x, y, v) => v.map((k, i) => k * (1 - 0.36 * smooth(620, 1080, Math.hypot((x - 1000) * 0.86, (y - 560) * 1.25)) * [1, 0.95, 0.8][i])));
  await save(g, 'hill', 'land.webp');
}

const jobs = { meadowFar, meadowLand, hillFar, hillLand,
  meadowForeground: () => frame('meadow', ramp('#152a20', '#24452a', '#3f6532'), 2501), hillForeground: () => frame('hill', ramp('#0c1a2c', '#16304a', '#26475a'), 2502) };
const only = process.argv[2] ?? '';
const chosen = Object.keys(jobs).filter((name) => name.startsWith(only));
if (chosen.length === 1) await jobs[chosen[0]]();
else {
  const run = (name) => promisify(execFile)(process.execPath, [import.meta.filename, name]);
  const big = chosen.filter((n) => !n.endsWith('Foreground'));
  await Promise.all([0, 1].map(async (k) => { for (const name of big.filter((_, i) => i % 2 === k)) await run(name); }));
  for (const name of chosen.filter((n) => n.endsWith('Foreground'))) await run(name);
  await Promise.all(['meadow', 'hill'].filter((scene) => chosen.some((name) => name.startsWith(scene))).map(async (scene) => {
    const layer = (file) => sharp(path.join(drafts, scene, file)).resize(W, H, { fit: 'fill' }).toBuffer();
    const all = await sharp(await layer('far.jpg')).composite([{ input: await layer('land.webp') }, { input: await layer('foreground.webp') }]).png().toBuffer();
    await sharp(all).extract({ left: 25, top: 0, width: 1950, height: 900 }).png().toFile(path.join(drafts, scene, 'preview.png'));
  }));
}
