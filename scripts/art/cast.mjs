// The cast of The Magical Forest: Mia, Oliver, Tilly and Pip, painted as cut-out parts.
// Usage: node scripts/art/cast.mjs [mia|oliver|tilly|pip|sheet|preview]
// Mia, Oliver and Tilly keep the drawing sizes, part names and joints of the first prototype.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {
  rng, noise, fbm, canvas, clamp, smooth, rgb, ramp, blurField, over, fill, bytes, tips, dab, pick,
  paintOver, insideDistance, curve, eachOnTube, touch
} from './kit.mjs';

const out = path.join(import.meta.dirname, '../../art-drafts', process.env.LARGE ? 'castLarge' : 'cast');
const cave = path.join(import.meta.dirname, '../../art-drafts/cave');
// Painted at 3 pixels per unit, saved at 1.5. LARGE=1 saves at 3 in a folder of its own, for the app icon.
const LARGE = !!process.env.LARGE, S = 3, SCALE = LARGE ? 3 : 1.5;
const LIGHT = [0.6, -0.56, 0.57], SUN = rgb('#ffe9ae'), TAU = Math.PI * 2;
const pascal = (name) => name[0].toUpperCase() + name.slice(1);
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t));

// ---------- a painted part: every position below is in the character's own drawing ----------
const sheetOf = ([ox, oy, w, h]) => Object.assign(canvas(w, h, S), { ox, oy, box: [ox, oy, w, h] });
const like = (c, from) => Object.assign(c, { ox: from.ox, oy: from.oy, box: from.box });
const copy = (c) => like({ ...c, p: Float32Array.from(c.p) }, c);
const paint = (c, fn) => fill(c, (x, y) => fn(x + c.ox, y + c.oy));
const mark = (c, tip, x, y, ...rest) => dab(c, tip, x - c.ox, y - c.oy, ...rest);
const hair = (c, x, y, len, wid, a, color, alpha, bend = 0) => mark(c, tips.blade[0], x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, len, wid, a, color, alpha, bend);
const local = (c, pts) => pts.map(([x, y]) => [x - c.ox, y - c.oy]);
const spot = (c, i) => [(i % c.w + 0.5) / S + c.ox, (Math.floor(i / c.w) + 0.5) / S + c.oy];

async function drawn(c, body, defs = '') {
  const [x, y, w, h] = c.box;
  const { data } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}" viewBox="${x} ${y} ${w} ${h}"><defs>${defs}</defs>${body}</svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const q = sheetOf(c.box);
  for (let i = 0; i < data.length; i += 4) { const a = data[i + 3] / 255; for (let k = 0; k < 3; k++) q.p[i + k] = (data[i + k] / 255) * a; q.p[i + 3] = a; }
  return q;
}
const alphaOf = (c) => Float32Array.from({ length: c.w * c.h }, (_, i) => c.p[i * 4 + 3]);
const shape = (d) => (d.startsWith('<') ? d : `<path d="${d}"/>`);

/**
 * Inflates a flat outline into a rounded form and lights it. `round` is how far in from
 * the edge it curves. Folds are [points, width, height]: below 0 makes a crease.
 */
async function form(c, d, { round = 20, depth = 1, folds = [], bump, shade, melt = 0.14 } = {}) {
  const m = typeof d === 'string' ? alphaOf(await drawn(c, shape(d))) : d, { w, h } = c;
  const dist = insideDistance(m, w, h, S);
  let H = dist.map((q) => { const t = 1 - clamp(q / round); return round * depth * Math.sqrt(1 - t * t); });
  H = blurField(H, w, h, Math.max(1.2, round * melt * S));
  for (const [pts, width, up] of folds) eachOnTube(c, local(c, curve(pts)), () => width * 1.9, (i, u, v) => { H[i] += up * Math.exp(-v * v * 3.6) * smooth(0, 0.18, u) * smooth(1, 0.7, u); });
  if (bump) for (let i = 0; i < H.length; i++) if (m[i] > 0) H[i] += bump(...spot(c, i));
  const nx = new Float32Array(H.length), ny = new Float32Array(H.length), lit = new Float32Array(H.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x, l = x ? j - 1 : j, r = x < w - 1 ? j + 1 : j, u = y ? j - w : j, b = y < h - 1 ? j + w : j;
    const gx = clamp((H[l] - H[r]) * S * 0.5, -4, 4), gy = clamp((H[u] - H[b]) * S * 0.5, -4, 4), k = 1 / Math.hypot(gx, gy, 1);
    nx[j] = gx * k; ny[j] = gy * k;
    let q = 0.4 + 0.58 * (gx * k * LIGHT[0] + gy * k * LIGHT[1] + k * LIGHT[2]);
    if (shade && m[j] > 0) q -= shade((x + 0.5) / S + c.ox, (y + 0.5) / S + c.oy);
    lit[j] = clamp(q);
  }
  return { m, dist, H, nx, ny, lit };
}
const grain = noise(5);
/** Colors a form: shadow to sun along `colors`, with light bounced up from the forest floor. */
function color(c, F, colors, { uneven = 0.1, size = 16, bounce = '#8fa04e', bounced = 0.3, inset = 0 } = {}) {
  const up = rgb(bounce);
  for (let i = 0; i < F.m.length; i++) {
    const a = F.m[i] * (inset ? smooth(inset * 0.5, inset, F.dist[i]) : 1);
    if (a <= 0) continue;
    const [x, y] = spot(c, i), q = F.lit[i] + (fbm(grain, x / size, y / size, 3) - 0.5) * uneven * 2;
    touch(c, i, blend(colors(q), up, bounced * smooth(0.15, 0.8, F.ny[i]) * smooth(0.75, 0.3, q)), a);
  }
  return c;
}
/** Visible brush marks, kept inside the outline of the part. */
const brushed = (c, sizes, options = {}) => like(paintOver(c, { sizes, jitter: 0.045, threshold: 0.012, ragged: 0.5, impasto: 0.3, length: 3.4, ...options }), c);
/** A thin line of low sun along the upper right edge. */
function rim(c, F, { width = 2.6, strength = 0.75, tint = SUN } = {}) {
  for (let i = 0; i < F.m.length; i++) {
    if (F.dist[i] <= 0 || F.dist[i] > width * 2) continue;
    const [x, y] = spot(c, i), len = Math.hypot(F.nx[i], F.ny[i]) || 1, face = (F.nx[i] * 0.73 - F.ny[i] * 0.68) / len;
    touchInside(c, i, tint, strength * smooth(0.25, 0.8, face) * smooth(width * (0.8 + grain(x / 9, y / 9) * 0.9), width * 0.3, F.dist[i]));
  }
}
const touchInside = (c, i, tint, a) => { const q = c.p[i * 4 + 3]; if (q > 0 && a > 0) for (let k = 0; k < 3; k++) c.p[i * 4 + k] += (tint[k] * q - c.p[i * 4 + k]) * clamp(a); };
/** The soft shadow something throws down and to the left, onto what is already painted. */
function shadow(c, m, { dx = -3, dy = 5, soft = 3, dark = 0.45, tint = '#3a2a1e' } = {}) {
  const b = blurField(m, c.w, c.h, soft * S), t = rgb(tint), ox = Math.round(dx * S), oy = Math.round(dy * S);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const a = b[clamp(y - oy, 0, c.h - 1) * c.w + clamp(x - ox, 0, c.w - 1)];
    if (a > 0.01) { const i = y * c.w + x; touchInside(c, i, [0, 1, 2].map((k) => c.p[i * 4 + k] * t[k] * 1.9), a * dark); }
  }
}
/** A tapered painted line, such as a seam or an eyebrow. */
const line = (c, pts, wid, tint, alpha = 1, taper = 0.2) => eachOnTube(c, local(c, curve(pts, 12)), (u) => wid * 0.5 * (0.25 + 0.75 * smooth(0, taper, u) * smooth(1, 1 - taper, u)), (i, u, v, a) => touch(c, i, rgb(tint), a * alpha));
/** Soft patch of color, such as a blush. */
const patch = (c, x, y, rx, ry, tint, alpha) => paint(c, (px, py) => { const q = Math.hypot((px - x) / rx, (py - y) / ry); return q < 1 && c.p[(Math.floor((py - c.oy) * S) * c.w + Math.floor((px - c.ox) * S)) * 4 + 3] > 0.9 ? [...rgb(tint), alpha * (1 - q * q) ** 2] : null; });
/** Fur: hairs that follow `flow`, colored by the light on the form below them. */
function fur(c, F, colors, { seed = 1, gap = 2.6, len = 13, wid = 3, flow, order = (x, y) => y, vary = 0.2, alpha = 0.85, start = 1.5, only, bend = 0.25, sizeAt = () => 1 }) {
  const r = rng(seed), roots = [], [ox, oy, w, h] = c.box;
  for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) {
    const px = x + (r() - 0.5) * gap * 1.6, py = y + (r() - 0.5) * gap * 1.6, k = r(), q = r(), g = r();
    const i = clamp(Math.floor(py * S), 0, c.h - 1) * c.w + clamp(Math.floor(px * S), 0, c.w - 1);
    if (F.m[i] < 0.5 || F.dist[i] < start || (only && only(px + ox, py + oy) < g)) continue;
    const edge = smooth(0.2, 0.75, (F.nx[i] * 0.73 - F.ny[i] * 0.68) / (Math.hypot(F.nx[i], F.ny[i]) || 1)) * smooth(9, 2, F.dist[i]);
    roots.push([px + ox, py + oy, k, q, F.lit[i] + edge * 0.24, order(px + ox, py + oy) + (k - 0.5) * len * 0.8]);
  }
  roots.sort((a, b) => b[5] - a[5]);
  for (const [x, y, k, q, lit] of roots) {
    const z = sizeAt(x, y), a = flow(x, y) + (q - 0.5) * 0.42 + (fbm(grain, x / 15 + seed, y / 15, 2) - 0.5) * 1.1;
    hair(c, x, y, len * z * (0.65 + k * 0.7), wid * z * (0.7 + q * 0.6), a, colors(lit + (k - 0.5) * vary + (fbm(grain, x / 11, y / 11 + seed, 2) - 0.5) * 0.25, x, y), alpha, (q - 0.5) * 2 * bend);
  }
}

// ---------- faces: crisp, drawn as shapes on top of the paint ----------
/** Same place and size as the first version, so the lids still fit. */
function eye(x, y, w, h, [deep, mid, bright], look = 2.5, lash = '#2a1710') {
  const id = `e${Math.round(x)}`, ix = x + look, iy = y + 1, r = h * 0.82, side = Math.sign(look);
  return `<defs><clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}"/></clipPath>
<radialGradient id="${id}w" cx="0.55" cy="0.62" r="0.62"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.7" stop-color="#f3e6d3"/><stop offset="1" stop-color="#cbb09a"/></radialGradient>
<radialGradient id="${id}i" cx="0.38" cy="0.74" r="0.75"><stop offset="0" stop-color="${bright}"/><stop offset="0.45" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1710" stop-opacity="0.6"/><stop offset="1" stop-color="#2a1710" stop-opacity="0"/></linearGradient></defs>
<g clip-path="url(#${id})"><rect x="${x - w}" y="${y - h}" width="${w * 2}" height="${h * 2}" fill="url(#${id}w)"/>
<circle cx="${ix}" cy="${iy}" r="${r}" fill="${deep}"/><circle cx="${ix}" cy="${iy}" r="${r * 0.9}" fill="url(#${id}i)"/>
${Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; return `<path d="M${ix + Math.cos(a) * r * 0.55},${iy + Math.sin(a) * r * 0.55} L${ix + Math.cos(a + 0.05) * r * 0.86},${iy + Math.sin(a + 0.05) * r * 0.86}" stroke="${i % 2 ? bright : deep}" stroke-width="0.8" opacity="0.4"/>`; }).join('')}
<circle cx="${ix}" cy="${iy}" r="${r * 0.56}" fill="#170d09"/><rect x="${x - w}" y="${y - h}" width="${w * 2}" height="${h * 0.95}" fill="url(#${id}s)"/></g>
<circle cx="${ix + 3.6}" cy="${iy - 4.6}" r="${h * 0.25}" fill="#fffdf4"/><circle cx="${ix - 4}" cy="${iy + 4.4}" r="${h * 0.1}" fill="#fff3dc" opacity="0.8"/>
<path d="M${x - w * 0.8},${y + h * 0.72} Q${x},${y + h * 1.32} ${x + w * 0.85},${y + h * 0.62} Q${x},${y + h * 1.18} ${x - w * 0.8},${y + h * 0.72} Z" fill="${lash}" opacity="0.5"/>
<path d="M${x - w - 2.5 - (side < 0 ? 1.5 : 0)},${y - 1} Q${x - 1},${y - h * 1.98} ${x + w + 2.5 + (side > 0 ? 1.5 : 0)},${y - 1} Q${x + 1},${y - h * 1.44} ${x - w - 2.5},${y - 1} Z" fill="${lash}"/>`;
}
/** Closed eyes, cut from the finished face without its eyes, so they blend in. */
async function closedEyes(face, eyes, lash, shade = '#4a2a1c') {
  const c = copy(face), m = await drawn(c, eyes.map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y - 1.5}" rx="${w + 5}" ry="${h + 4}"/>`).join('')), soft = blurField(alphaOf(m), c.w, c.h, 0.9 * S);
  for (const [x, y, w, h] of eyes) paint(c, (px, py) => { const q = Math.hypot((px - x) / (w + 2), (py - y) / (h + 1)); if (q > 1.15) return null; const low = (py - y) / h - 0.1; return [...(low > 0 ? rgb(shade) : SUN), smooth(1.15, 0.6, q) * Math.min(0.26, Math.abs(low) * 0.5)]; });
  over(c, await drawn(c, eyes.map(([x, y, w]) => `<path d="M${x - w - 2},${y + 1} Q${x},${y + 15} ${x + w + 2},${y + 1} Q${x},${y + 9.4} ${x - w - 2},${y + 1} Z" fill="${lash}"/>`).join('')));
  for (let i = 0; i < soft.length; i++) for (let k = 0; k < 4; k++) c.p[i * 4 + k] *= smooth(0.12, 0.7, soft[i]);
  return c;
}
const smileArt = (d, tint, wid) => (c) => { for (const pts of d) { line(c, pts, wid, tint, 1, 0.3); } return c; };

// ====================================================================
// Mia
// ====================================================================
const SKIN = ramp('#613427', '#8c4e34', '#b5714a', '#d49266', '#f5c593');
const COAT = ramp('#6d441f', '#98611f', '#c98722', '#efb332', '#ffe694');
const DENIM = ramp('#1f2c42', '#2f4360', '#45607f', '#6283a3', '#a4bccb');
const RUBBER = ramp('#40131a', '#6b1c1d', '#9a2c26', '#c23f31', '#f08a66');
const HAIR = ramp('#1c0f0c', '#2f1a14', '#4a2a1b', '#6f4226', '#ac7340', '#efbd78');

async function miaLeg(x, back) {
  const c = sheetOf([x - 40, 440, 110, 190]), r = rng(x), dim = back ? 0.09 : 0;
  const jean = await form(c, `M${x - 14},452 L${x - 13},562 L${x + 14},562 L${x + 15},452 Z`, { round: 15, shade: (px, py) => dim + smooth(500, 455, py) * 0.25 + smooth(532, 545, py) * 0.14, folds: [[[[x - 13, 516], [x, 522], [x + 13, 514]], 3, -2.2], [[[x - 13, 530], [x + 2, 536], [x + 14, 528]], 3, -2.4], [[[x - 12, 503], [x - 2, 508], [x + 8, 505]], 3, -1.6]] });
  color(c, jean, DENIM);
  for (let i = 0; i < 260; i++) { const px = x - 14 + r() * 28, py = 454 + r() * 96; mark(c, pick(r, tips.bristle), px, py, 11, 1.2, 1.35 + r() * 0.4, DENIM(0.3 + r() * 0.6), 0.17); }
  const bootShape = `M${x - 18},541 L${x + 18},541 L${x + 18},582 Q${x + 46},586 ${x + 46},609 Q${x + 46},618 ${x + 38},618 L${x - 16},618 Q${x - 22},618 ${x - 21},606 Z`;
  let b = sheetOf(c.box);
  const boot = await form(b, bootShape, { round: 17, shade: (px, py) => dim + smooth(604, 618, py) * 0.18, folds: [[[[x - 18, 580], [x - 2, 587], [x + 14, 582]], 3.4, -2.6], [[[x - 17, 568], [x - 6, 573], [x + 6, 571]], 3, -1.6]] });
  color(b, boot, RUBBER, { bounce: '#b07a4a' });
  b = brushed(b, [9, 4.5], { seed: x });
  const sole = await form(b, `M${x - 22},609 L${x + 46},609 Q${x + 47},618 ${x + 38},618.5 L${x - 16},618.5 Q${x - 23},618.5 ${x - 22},609 Z`, { round: 5, shade: () => 0.1 });
  color(b, sole, ramp('#351014', '#4d1a19', '#6d2823', '#92392f', '#c46a52'));
  shadow(b, alphaOf(await drawn(b, `<rect x="${x - 19.5}" y="541" width="39" height="11" rx="4"/>`)), { dx: -1, dy: 3, soft: 1.6, dark: 0.5 });
  const cuff = await form(b, `<path d="M${x - 20},542 Q${x},547 ${x + 20},541 L${x + 20},551 Q${x},557 ${x - 20},552 Z"/>`, { round: 6, shade: () => dim });
  color(b, cuff, ramp('#74201f', '#a3382e', '#cf5b48', '#e67b62', '#ffb596'));
  // Wet-looking rubber: one soft window of light on the toe, one on the shaft
  line(b, [[x + 22, 592], [x + 32, 594], [x + 39, 602]], 4.4, '#ffd9bd', 0.8, 0.45);
  line(b, [[x + 11, 557], [x + 12.5, 566], [x + 12, 577]], 3.6, '#ffc9a6', 0.6, 0.45);
  rim(b, boot, { width: 2, strength: 0.6 });
  shadow(c, alphaOf(b), { dx: -1, dy: -3, soft: 2, dark: 0.5 });
  return over(c, b);
}

async function miaArm(x, back) {
  const c = sheetOf([x - 45, 296, 90, 180]), dim = back ? 0.2 : -0.03;
  // Hand first: it comes out of the sleeve
  const hand = await form(c, `M${x - 11},416 Q${x - 15},444 ${x - 9},454 Q${x - 2},461 ${x + 5},457 Q${x + 12},452 ${x + 11},444 Q${x + 19},448 ${x + 19},439 Q${x + 18},428 ${x + 12},416 Z`, { round: 11, shade: (px, py) => dim + smooth(434, 418, py) * 0.3, folds: [[[[x - 5, 444], [x - 5, 452], [x - 4, 459]], 1.2, -1.1], [[[x + 1, 445], [x + 1.5, 453], [x + 2, 460]], 1.2, -1.1], [[[x + 9, 432], [x + 11, 440], [x + 12, 447]], 1.4, -1.6]] });
  color(c, hand, SKIN, { bounced: 0.15 });
  let q = sheetOf(c.box);
  const sleeve = await form(q, `M${x - 17},326 Q${x - 15},311 ${x},310 Q${x + 15},311 ${x + 17},326 C${x + 20},356 ${x + 18},388 ${x + 21},421 Q${x},432 ${x - 19},421 C${x - 18},390 ${x - 20},352 ${x - 17},326 Z`, {
    round: 17, shade: (px, py) => dim, folds: [[[[x - 17, 372], [x - 4, 380], [x + 12, 370]], 3.6, -4], [[[x - 18, 386], [x - 6, 391], [x + 5, 388]], 3.2, -3], [[[x + 18, 360], [x + 6, 366], [x - 6, 364]], 3.4, -3], [[[x - 14, 340], [x - 8, 352], [x + 2, 360]], 4, -2.4], [[[x - 16, 402], [x + 2, 408], [x + 17, 400]], 3.4, -2.6]]
  });
  color(q, sleeve, COAT, { bounce: '#a59a3c' });
  q = brushed(q, [11, 6, 3], { seed: x });
  const edge = await form(q, `M${x - 20},409 Q${x},419 ${x + 21},409 L${x + 22},421 Q${x},433 ${x - 20.5},421 Z`, { round: 6, shade: () => dim });
  shadow(q, edge.m, { dx: -1, dy: -2.4, soft: 1.4, dark: 0.45, tint: '#7a5836' });
  color(q, edge, COAT, { bounce: '#a59a3c' });
  rim(q, sleeve, { strength: 0.7 });
  shadow(c, alphaOf(q), { dx: 0, dy: 3, soft: 2, dark: 0.4 });
  return over(c, q);
}

async function miaBody() {
  let c = sheetOf([95, 262, 215, 260]);
  const coat = 'M158,298 Q200,282 242,298 C262,330 276,420 292,486 Q276,494 262,492 Q244,502 224,496 Q200,506 176,497 Q156,502 140,492 Q126,494 112,486 C126,420 138,330 158,298 Z';
  const pleats = (x, y) => { const t = smooth(390, 500, y); return Math.sin(((x - 202) / (0.42 + (y - 300) / 330)) * 0.1 + 0.8) * 2.6 * t * t; };
  const F = await form(c, coat, {
    round: 46, bump: pleats, shade: (x, y) => 0.34 * smooth(330, 296, y) + 0.05 * smooth(440, 494, y) + 0.27 * smooth(212, 122, x) - 0.06 * smooth(225, 270, x),
    folds: [[[[174, 316], [160, 350], [150, 404]], 7, -6], [[[190, 420], [180, 456], [174, 498]], 9, -5], [[[232, 316], [243, 346], [246, 386]], 6, -5], [[[246, 400], [250, 440], [250, 496]], 8, -4.5], [[[140, 430], [134, 460], [130, 490]], 8, -4], [[[168, 338], [182, 350], [200, 352]], 5, -3]]
  });
  color(c, F, COAT, { bounce: '#a59a3c', uneven: 0.09, size: 22 });
  c = brushed(c, [15, 8, 4], { seed: 11, detail: () => 0.8 });
  // Wet-weather cloth: long soft sheens where the sun slides over the folds
  for (const [pts, wid, a] of [[[[184, 334], [172, 380], [164, 430]], 13, 0.34], [[[199, 380], [197, 430], [195, 470]], 10, 0.26], [[[254, 392], [262, 430], [270, 468]], 9, 0.5]]) eachOnTube(c, local(c, curve(pts)), () => wid, (i, u, v) => touchInside(c, i, rgb('#fff0b4'), a * (1 - v * v) ** 2 * smooth(0, 0.35, u) * smooth(1, 0.6, u)));
  // Front edge of the coat, with stitching, buttons and a pocket flap
  const flap = await drawn(c, '<path d="M204,296 C209,370 211,440 211,500 L300,500 L300,280 Z"/>');
  shadow(c, alphaOf(flap).map((v, i) => v * (spot(c, i)[0] < 226 ? 1 : 0)), { dx: -3.5, dy: 0, soft: 1.8, dark: 0.55, tint: '#7a5836' });
  line(c, [[205, 304], [209, 372], [211.5, 440], [211.5, 498]], 2.4, '#ffe39a', 0.62, 0.1);
  for (let y = 312; y < 492; y += 7) line(c, [[211 + (y - 300) * 0.034, y], [211.2 + (y - 300) * 0.034, y + 3.6]], 1.1, '#94601c', 0.6);
  const pocketShape = 'M237,427 Q256,431 273,425 L279,462 Q258,472 241,466 Z';
  const pocket = await form(c, pocketShape, { round: 7, depth: 0.7, folds: [[[[246, 446], [258, 451], [270, 446]], 3, -1.4]] });
  shadow(c, pocket.m, { dx: -3, dy: 3.5, soft: 2, dark: 0.55, tint: '#7a5836' });
  color(c, pocket, COAT, { bounce: '#a59a3c' });
  const lid = await form(c, 'M235,424 Q255,429 274,422 L276,436 Q256,444 237,438 Z', { round: 5 });
  shadow(c, lid.m, { dx: -1, dy: 3.4, soft: 1.5, dark: 0.55, tint: '#7a5836' });
  color(c, lid, COAT, { uneven: 0.12 });
  rim(c, lid, { width: 1.4, strength: 0.5 });
  for (const y of [340, 388, 436]) {
    const b = await form(c, `<ellipse cx="222.5" cy="${y}" rx="6.8" ry="7"/>`, { round: 5 });
    shadow(c, b.m, { dx: -2, dy: 3, soft: 1.3, dark: 0.7 });
    color(c, b, ramp('#2f1a10', '#54301b', '#7d4c2a', '#a8703f', '#ecc48e'));
    for (const [dx, dy] of [[-1.7, -1.7], [1.7, 1.7]]) mark(c, tips.soft[0], 222.5 + dx, y + dy, 2.6, 2.6, 0, rgb('#27140c'), 1);
    mark(c, tips.soft[0], 225, y - 3, 4, 3, 0.6, rgb('#ffe9c4'), 0.8);
  }
  rim(c, F, { width: 3, strength: 0.8 });
  // Blue collar wrapped round the neck
  const collar = await form(c, 'M150,301 Q157,318 177,326 Q200,333 224,326 Q243,318 250,300 Q244,277 200,276 Q156,277 150,301 Z', { round: 15, shade: (x, y) => 0.3 * smooth(312, 290, y) + 0.1 * smooth(200, 155, x), folds: [[[[156, 304], [178, 317], [200, 320], [224, 316], [244, 303]], 2.6, -3.4], [[[164, 300], [184, 309], [210, 311], [236, 300]], 3, -2.4]] });
  shadow(c, collar.m, { dx: -3, dy: 6, soft: 3, dark: 0.6, tint: '#7a5836' });
  let q = sheetOf(c.box);
  color(q, collar, ramp('#25404f', '#35596b', '#4f7d92', '#76a6b8', '#c4dfe0'));
  q = brushed(q, [7, 3.5], { seed: 3 });
  rim(q, collar, { width: 1.8, strength: 0.6 });
  return over(c, q);
}

/** One lock of hair: a round, shiny tube with strands running along it. */
function lock(c, pts, thick, sun, seed) {
  const path = local(c, pts), f = grain;
  eachOnTube(c, path.map(([x, y]) => [x - 1.6, y + 2.4]), (u) => thick * 1.15 * smooth(-0.1, 0.25, u) * (1 - u * 0.6), (i, u, v, a) => touchInside(c, i, HAIR(0.03), a * 0.6 * (1 - v * 0.7)));
  eachOnTube(c, path, (u) => thick * (0.45 + 0.55 * smooth(0, 0.3, u)) * (1 - 0.72 * smooth(0.45, 1, u)), (i, u, v, a, nx, ny) => {
    const side = v * Math.sign(nx * 0.7 - ny * 0.7 || 1), around = 0.5 + 0.5 * (nx * v * LIGHT[0] + ny * v * LIGHT[1] + Math.sqrt(1 - v * v) * LIGHT[2]);
    const strand = f(side * 3.4 + seed * 3.1, u * 2.4 + seed) - 0.5;
    touch(c, i, HAIR(sun * 0.62 + (around - 0.62) * 0.62 + strand * 0.34 - smooth(0.7, 1, v) * 0.06), a);
  });
}
const hook = (r, x, y, z, turn, way) => {
  const sweep = 3.6 + r() * 1.7;
  return Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = turn + way * t * sweep, d = z * (1.12 - 0.62 * t); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.94 + t * 3]; });
};
const ringlet = (r, x, y, len, angle, wave) => {
  const cos = Math.cos(angle), sin = Math.sin(angle), turns = 1.5 + r() * 0.9, from = r() * TAU;
  return Array.from({ length: 22 }, (_, i) => { const t = i / 21, o = Math.sin(from + t * turns * TAU) * wave * smooth(-0.1, 0.3, t), d = t * len; return [x + cos * d - sin * o, y + sin * d + cos * o + t * t * 7]; });
};

async function miaHead() {
  const c = sheetOf([50, 40, 295, 300]), r = rng(77);
  const headSun = (x, y) => { const px = (x - 196) / 112, py = (y - 168) / 112, d = Math.min(1, px * px + py * py); return 0.47 + 0.4 * (px * 0.72 - py * 0.66) + 0.12 * Math.sqrt(1 - d); };
  // The mass of hair behind the face
  const wob = noise(31);
  paint(c, (x, y) => { const a = Math.atan2(y - 168, x - 196), q = Math.hypot((x - 196) / 99, (y - 169) / (y < 169 ? 106 : 98)) + (wob(a * 5 + 40, 3) - 0.5) * 0.1; return q < 1 ? [...HAIR(0.06 + headSun(x, y) * 0.12), smooth(1, 0.985, q)] : null; });
  const locks = [];
  for (let i = 0; i < 285; i++) {
    const a = r() * TAU, d = Math.sqrt(0.12 + r() * 0.88), x = 196 + Math.cos(a) * d * 109, y = 169 + Math.sin(a) * d * (Math.sin(a) < 0 ? 112 : 101), low = y > 175;
    const pts = low && r() < 0.62 ? ringlet(r, x, y - 24, 26 + r() * 20, Math.PI / 2 - Math.cos(a) * 0.45, 4 + r() * 3) : hook(r, x, y, 8 + r() * 8, r() * TAU, Math.cos(a) > 0 ? 1 : -1);
    locks.push([d + r() * 0.5, pts, 3.6 + r() * 2, headSun(x, y) + (r() - 0.5) * 0.22]);
  }
  // Longer locks hang behind the neck
  for (let i = 0; i < 26; i++) { const x = 146 + (i / 25) * 112 + r() * 6, y = 238 + r() * 14; locks.push([1.1 + r() * 0.4, ringlet(r, x, y, 24 + r() * 13, Math.PI / 2 + (202 - x) * 0.002, 4 + r() * 3), 4 + r() * 1.6, 0.2 + headSun(x, 230) * 0.4]); }
  locks.sort((a, b) => b[0] - a[0]).forEach(([, pts, t, sun], i) => lock(c, pts, t, sun, i));

  const neck = await form(c, 'M184,244 L183,292 Q202,307 221,292 L220,244 Z', { round: 18, shade: (x, y) => 0.36 * smooth(296, 262, y) + 0.05 });
  color(c, neck, SKIN, { bounced: 0.1 });

  // Fringe is painted first on its own sheet, because its shadow falls on the face
  const fringe = sheetOf(c.box), bangs = [];
  for (let i = 0; i < 92; i++) {
    const a = Math.PI * (0.98 + r() * 1.04), k = r(), x = 204 + Math.cos(a) * (72 + k * 26), y = 170 + Math.sin(a) * (62 + k * 36);
    const pts = r() < 0.2 ? ringlet(r, x, y - 12, 22 + r() * 12, Math.PI / 2 - Math.cos(a) * 0.7, 4 + r() * 2.4) : hook(r, x, y, 7 + r() * 7, r() * TAU, Math.cos(a) > 0 ? 1 : -1);
    bangs.push([k + r() * 0.4, pts, 3.9 + r() * 2, 0.06 + headSun(x, y) + (r() - 0.5) * 0.2]);
  }
  bangs.sort((a, b) => a[0] - b[0]).forEach(([, pts, t, sun], i) => lock(fringe, pts, t, sun, i + 300));

  const hill = (x, y, cx, cy, rx, ry, up) => up * Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
  let face = sheetOf(c.box);
  const F = await form(face, 'M134,172 C134,112 172,96 206,96 C250,96 276,124 276,174 C276,222 244,262 208,262 C170,262 134,226 134,172 Z', {
    round: 66, depth: 0.62,
    bump: (x, y) => hill(x, y, 218, 197, 9, 9, 6) + hill(x, y, 214, 180, 7, 18, 2.4) + hill(x, y, 162, 212, 22, 18, 3.4) + hill(x, y, 250, 211, 20, 18, 3.4) + hill(x, y, 210, 249, 18, 10, 2.4) - hill(x, y, 178, 178, 19, 15, 2.6) - hill(x, y, 242, 178, 17, 15, 2.6) - hill(x, y, 211, 238, 15, 5, 1),
    shade: (x, y) => 0.17 * smooth(205, 136, x) + 0.05 * smooth(215, 258, y) - 0.05 * smooth(215, 262, x)
  });
  color(face, F, SKIN, { uneven: 0.035, bounce: '#c98a5a', bounced: 0.35 });
  face = brushed(face, [11, 6, 3], { seed: 21, jitter: 0.022, impasto: 0.1, ragged: 0, flow: (x, y) => Math.atan2(y - 130, x - 156) + Math.PI / 2 });
  patch(face, 160, 213, 29, 24, '#d8563f', 0.42); patch(face, 251, 212, 25, 23, '#e0603f', 0.4); patch(face, 219, 199, 11, 9, '#dc6b48', 0.3);
  shadow(face, alphaOf(fringe), { dx: -3, dy: 8, soft: 4, dark: 0.55, tint: '#6b3a2c' });
  shadow(c, F.m, { dx: -3, dy: 10, soft: 5, dark: 0.5 });
  const lids = await closedEyes(face, [[178, 180, 14, 13], [242, 180, 13, 13]], '#2a1710');
  // Nose: a small shadow under the tip, a touch of light on it
  line(face, [[210, 207], [216, 211], [224, 207]], 3.2, '#8a4630', 0.75, 0.45);
  line(face, [[224, 193], [226.5, 200], [223, 206]], 2.4, '#a75c3c', 0.45, 0.45);
  mark(face, tips.soft[0], 219, 195, 9, 8, 0, rgb('#ffe0b8'), 0.75);
  over(face, await drawn(face, eye(178, 180, 14, 13, ['#3f2414', '#6f4323', '#b47b41']) + eye(242, 180, 13, 13, ['#3f2414', '#6f4323', '#b47b41'])));
  for (const pts of [[[159, 153], [170, 146.5], [182, 145.5], [195, 150]], [[227, 150], [238, 145], [248, 146.5], [259, 153.5]]]) {
    line(face, pts, 5.4, '#38201a', 0.92, 0.35);
    const q = curve(pts, 9);
    q.forEach(([x, y], i) => hair(face, x - 2, y + 1.6, 7, 1.3, (x < 211 ? -0.45 : 0.1) + i * 0.02, HAIR(0.15 + (i % 3) * 0.14), 0.7));
  }
  over(c, face);
  over(c, fringe);
  // Loose sunlit curls on the bright side
  for (let i = 0; i < 16; i++) { const a = -1.35 + r() * 1.75; lock(c, hook(r, 197 + Math.cos(a) * (96 + r() * 13), 168 + Math.sin(a) * (93 + r() * 12), 7 + r() * 5, r() * TAU, 1), 2.5 + r() * 1.2, 0.98 + r() * 0.2, i + 500); }
  // Red hair clip
  const bow = 'M126,111 C112,116 99,108 99,94 C99,83 112,82 119,90 C124,96 126,103 126,111 Z M127,110 C128,99 138,91 148,95 C157,99 154,113 145,116 C138,118 131,115 127,110 Z';
  const B = await form(c, bow, { round: 9, folds: [[[[122, 107], [115, 101], [109, 94]], 2.4, -2], [[[130, 109], [138, 106], [146, 105]], 2.4, -2]] });
  shadow(c, B.m, { dx: -2, dy: 4, soft: 2, dark: 0.65 });
  color(c, B, ramp('#5c1218', '#8a1f20', '#b92f2b', '#d84a3d', '#ff9f82'));
  const knot = await form(c, '<ellipse cx="126.500" cy="110.500" rx="7.200" ry="7.800"/>', { round: 6 });
  shadow(c, knot.m, { dx: -1, dy: 2, soft: 1.4, dark: 0.5 });
  color(c, knot, ramp('#4f1016', '#771b1d', '#a32925', '#c53f35', '#ff9f82'));
  rim(c, B, { width: 1.6, strength: 0.6 });
  return { head: c, lids };
}
const openMouth = (lip, inside, tongue, teeth, tone = '#f7ecdc') => `<defs><linearGradient id="in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f1214"/><stop offset="1" stop-color="#7a2a26"/></linearGradient><clipPath id="mo"><path d="${inside}"/></clipPath></defs><path d="${inside}" fill="url(#in)" stroke="${lip}" stroke-width="2.4" stroke-linejoin="round"/><g clip-path="url(#mo)">${tongue}<path d="${teeth}" fill="${tone}"/></g>`;

const mia = {
  size: [400, 640], lower: { head: 18, lids: 18, smile: 18, mouth: 18 }, // drawn 18 units higher than they sit
  order: ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], foot: [200, 616], scale: 0.54,
  paint: {
    legBack: () => miaLeg(172, true), legFront: () => miaLeg(218), armBack: () => miaArm(150, true), armFront: () => miaArm(252), body: miaBody, head: miaHead,
    smile: () => { const c = sheetOf([170, 215, 80, 40]); line(c, [[185, 228], [197, 235.5], [211, 237.5], [224, 234], [235, 226]], 5, '#7c3227', 1, 0.3); line(c, [[199, 243], [211, 245], [222, 242.5]], 3, '#8a4630', 0.4, 0.45); mark(c, tips.soft[0], 185, 227.5, 5, 4, 0, rgb('#7c3227'), 0.8); mark(c, tips.soft[0], 235.5, 225.5, 5, 4, 0, rgb('#7c3227'), 0.8); return c; },
    mouth: () => drawn(sheetOf([175, 212, 72, 52]), openMouth('#7c3227', 'M188,226 Q211,232 233,225 Q230,252 211,252 Q192,252 188,226 Z', '<ellipse cx="211" cy="249" rx="13" ry="7" fill="#cf6259"/><ellipse cx="214" cy="246" rx="6" ry="2.200" fill="#f0a090" opacity="0.7"/>', 'M186,222 L236,222 L230,234 Q211,239.500 192,235 Z'))
  }
};

// ====================================================================
// Oliver
// ====================================================================
const FUR = ramp('#452b1f', '#6f4a2e', '#9c7047', '#c99d69', '#f3d9a4');
const CREAM = ramp('#86705f', '#b89d80', '#e2cdac', '#f8ecd4', '#fffaee');
const PINK = ramp('#7c4038', '#a8655a', '#cf9180', '#e8b3a0', '#ffdcc4');
const inside = (x, y, cx, cy, rx, ry) => smooth(1.18, 0.82, Math.hypot((x - cx) / rx, (y - cy) / ry));
const coated = (pale, a = FUR, b = CREAM) => (t, x, y) => { const k = pale(x, y); return k <= 0 ? a(t) : k >= 1 ? b(t) : blend(a(t), b(t), k); };
/** Base color, a soft long coat, then fine hairs on top. */
function coatOfFur(c, F, colors, o) {
  for (let i = 0; i < F.m.length; i++) { const a = F.m[i] * smooth(0.6, 2, F.dist[i]); if (a > 0) touch(c, i, colors(F.lit[i] - 0.12, ...spot(c, i)), a); }
  const len = (o.len ?? 13) * 0.82;
  fur(c, F, (t, x, y) => colors(t - 0.05, x, y), { ...o, len: len * 1.15, wid: (o.wid ?? 1.9) * 2.2, gap: 3.6, alpha: 0.7, vary: 0.2 });
  fur(c, F, colors, { ...o, seed: (o.seed ?? 1) + 50, len, wid: o.wid ?? 1.9, gap: o.gap ?? 2.1, alpha: 0.75, vary: 0.42 });
}

async function oliverEar(x, tilt, back) {
  const c = sheetOf([x - 60, -8, 120, 160]), turn = (d) => `<g transform="rotate(${tilt} ${x} 130)"><path d="${d}"/></g>`, up = -Math.PI / 2 + (tilt * Math.PI) / 180;
  const F = await form(c, turn(`M${x - 17},136 C${x - 32},72 ${x - 21},17 ${x},11 C${x + 22},17 ${x + 31},72 ${x + 17},136 Z`), { round: 22, shade: (px, py) => (back ? 0.08 : 0) + 0.25 * smooth(100, 138, py) });
  coatOfFur(c, F, FUR, { seed: x, flow: (px) => up + (px - x) * 0.004, order: (px, py) => -py, len: 11 });
  const inner = await form(c, turn(`M${x - 8},132 C${x - 18},78 ${x - 12},38 ${x},29 C${x + 13},38 ${x + 19},78 ${x + 9},132 Z`), { round: 13, depth: -0.7, shade: (px, py) => 0.3 * smooth(80, 136, py) });
  let q = sheetOf(c.box);
  color(q, inner, PINK, { bounced: 0, uneven: 0.08 });
  q = brushed(q, [7, 3.5], { seed: x, ragged: 1.5 });
  over(c, q, 0.95);
  // Downy hairs grow in from both sides of the ear
  const r = rng(x + 2), rad = (tilt * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  for (let i = 0; i < 90; i++) {
    const t = r(), side = r() < 0.5 ? -1 : 1, ly = -8 - t * 90, lx = side * (9 + Math.sin(t * Math.PI) * 6 + r() * 2);
    hair(c, x + lx * cos - ly * sin, 130 + lx * sin + ly * cos, 8 + r() * 9, 1.8, up - side * (0.35 + r() * 0.35), (side > 0 ? CREAM : FUR)(0.45 + r() * 0.35), 0.7);
  }
  return c;
}
async function oliverPaw(x, back) {
  const c = sheetOf([x - 35, 230, 70, 115]), F = await form(c, `M${x - 14},254 Q${x},240 ${x + 14},254 L${x + 14},316 Q${x + 13},331 ${x},331 Q${x - 13},331 ${x - 14},316 Z`, { round: 14, shade: (px, py) => (back ? 0.12 : 0) + 0.26 * smooth(274, 246, py) });
  coatOfFur(c, F, coated((px, py) => smooth(302, 314, py)), { seed: x, flow: (px) => Math.PI / 2 - (px - x) * 0.012, len: 10 });
  for (const dx of [-4.5, 3.5]) line(c, [[x + dx, 320], [x + dx * 1.1, 325], [x + dx, 330]], 1.8, '#8d7058', 0.7);
  return c;
}
async function oliverFoot(x, back) {
  const c = sheetOf([x - 48, 320, 110, 95]), dim = back ? 0.1 : 0;
  const leg = await form(c, `<ellipse cx="${x - 4}" cy="363" rx="24" ry="28"/>`, { round: 22, shade: () => dim });
  coatOfFur(c, leg, FUR, { seed: x, flow: () => Math.PI / 2 - 0.3, len: 10 });
  const q = sheetOf(c.box), F = await form(q, `M${x - 26},393 Q${x - 28},374 ${x + 6},375 Q${x + 41},377 ${x + 41.500},394 Q${x + 41},401.500 ${x + 34},401.500 L${x - 18},401.500 Q${x - 26},401.500 ${x - 26},393 Z`, { round: 13, shade: () => dim, folds: [[[[x + 21, 385], [x + 23, 392], [x + 22, 400]], 1.8, -2.6], [[[x + 31, 386], [x + 33, 392], [x + 32, 400]], 1.8, -2.6]] });
  coatOfFur(q, F, CREAM, { seed: x + 9, flow: () => 0.12, order: (px) => px, len: 8, start: 2.5 });
  for (const dx of [21.5, 31.5]) line(q, [[x + dx, 387], [x + dx + 1.6, 393], [x + dx + 0.6, 400]], 2, '#8d7058', 0.75);
  shadow(c, F.m, { dx: -1, dy: -4, soft: 2.4, dark: 0.55 });
  return over(c, q);
}
const TEAL = ramp('#173a42', '#245660', '#37787f', '#5fa5a5', '#bfe3d2');
async function oliverBody() {
  const c = sheetOf([45, 215, 185, 190]);
  const tail = await form(c, '<circle cx="82" cy="342" r="19"/>', { round: 19 });
  coatOfFur(c, tail, CREAM, { seed: 3, flow: (x, y) => Math.atan2(y - 338, x - 90), order: (x, y) => Math.hypot(x - 90, y - 338), len: 11, wid: 2.2 });
  const F = await form(c, 'M114,238 Q150,224 188,238 C213,276 215,350 190,375 Q150,388 112,375 C85,350 89,276 114,238 Z', { round: 46, shade: (x, y) => 0.26 * smooth(276, 250, y) + 0.12 * smooth(140, 96, x) + 0.08 * smooth(350, 385, y) });
  shadow(c, F.m, { dx: -3, dy: 3, soft: 3, dark: 0.5 });
  coatOfFur(c, F, coated((x, y) => inside(x, y, 165, 318, 34, 50)), { seed: 4, flow: (x, y) => Math.PI / 2 - (x - 152) * 0.007, len: 13 });
  // Teal scarf: the hanging end first, then the wrap over it
  let q = sheetOf(c.box);
  const end = await form(q, 'M160,258 C168,263 178,264 184,259 C189,274 193,291 194,305 Q182,312 168,310 C168,293 164,275 160,258 Z', { round: 9, depth: 0.8, folds: [[[[170, 265], [175, 283], [177, 306]], 3, -2.6], [[[179, 265], [184, 284], [187, 303]], 2.6, -1.8]] });
  color(q, end, TEAL, { bounced: 0.2 });
  q = brushed(q, [6, 3], { seed: 8 });
  line(q, [[168, 296], [179, 297], [192, 292]], 4.4, '#ecd38c', 0.9, 0.05); line(q, [[168.500, 302.500], [180, 303.500], [193, 298.500]], 1.8, '#ecd38c', 0.7, 0.05);
  const r = rng(6);
  for (let i = 0; i < 15; i++) { const t = i / 14; hair(q, 169 + t * 24, 308 - t * 4 + Math.sin(t * 3) * 2, 8 + r() * 3, 2.4, 1.35 + r() * 0.3, TEAL(0.35 + t * 0.4 + r() * 0.15), 0.95); }
  rim(q, end, { width: 1.6, strength: 0.6 });
  shadow(c, alphaOf(q), { dx: -5, dy: 5, soft: 3, dark: 0.6 });
  over(c, q);
  q = sheetOf(c.box);
  const wrap = await form(q, 'M106,230 Q150,250 197,229 Q203,240 199,254 Q152,286 105,255 Q101,242 106,230 Z', { round: 13, shade: (x, y) => 0.22 * smooth(248, 234, y) + 0.12 * smooth(150, 108, x), folds: [[[[106, 243], [130, 257], [156, 262], [198, 243]], 3, -4], [[[120, 260], [144, 270], [170, 269], [194, 256]], 2.4, -2.6], [[[150, 252], [166, 254], [184, 246]], 2.4, -2]] });
  shadow(c, wrap.m, { dx: -3, dy: 6, soft: 3, dark: 0.6 });
  color(q, wrap, TEAL, { bounced: 0.2 });
  q = brushed(q, [7, 3.5], { seed: 5 });
  rim(q, wrap, { width: 1.8, strength: 0.6 });
  return over(c, q);
}
async function oliverHead() {
  const c = sheetOf([55, 85, 195, 180]), hill = (x, y, cx, cy, rx, ry, up) => up * Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
  const F = await form(c, 'M79,178 C77,130 112,105 150,105 C194,105 227,132 225,180 C223,222 190,243 154,243 C112,243 81,220 79,178 Z', {
    round: 62, depth: 0.8, bump: (x, y) => hill(x, y, 173, 204, 30, 20, 9) + hill(x, y, 108, 206, 18, 16, 3) - hill(x, y, 130, 170, 20, 19, 2.4) - hill(x, y, 196, 170, 19, 19, 2.4),
    shade: (x, y) => 0.14 * smooth(140, 82, x) + 0.06 * smooth(222, 244, y)
  });
  const from = (x, y) => [x - 171, (y - 197) * 1.05], far = (x, y) => Math.hypot(...from(x, y));
  const pale = (x, y) => Math.max(inside(x, y, 172, 209, 41, 29), 0.42 * inside(x, y, 130, 171, 24, 25), 0.42 * inside(x, y, 196, 171, 23, 25));
  coatOfFur(c, F, coated(pale), { seed: 9, flow: (x, y) => Math.atan2(from(x, y)[1], from(x, y)[0]), order: far, len: 12, sizeAt: (x, y) => 0.42 + 0.58 * smooth(12, 62, far(x, y)) });
  patch(c, 110, 207, 23, 18, '#dd6a55', 0.55); patch(c, 217, 203, 12, 15, '#dd6a55', 0.4);
  const lids = await closedEyes(c, [[130, 170, 15, 16], [196, 170, 14, 16]], '#2a1710');
  const nose = await form(c, 'M163,193 Q174,185.500 185,193 Q183,203 174,206 Q165,203 163,193 Z', { round: 8 });
  shadow(c, nose.m, { dx: -1, dy: 3, soft: 2, dark: 0.45 });
  color(c, nose, ramp('#5e2824', '#8a433b', '#b8645a', '#d98a7c', '#ffd0bd'), { bounced: 0, uneven: 0.04 });
  mark(c, tips.soft[0], 176.500, 191.500, 9, 4.4, -0.1, rgb('#fff0e2'), 0.8);
  over(c, await drawn(c, eye(130, 170, 15, 16, ['#2b1810', '#573420', '#a06a3a']) + eye(196, 170, 14, 16, ['#2b1810', '#573420', '#a06a3a'])));
  for (const [x, y, side] of [[150, 209, -1], [149, 214, -1], [151, 219, -1], [198, 208, 1], [199, 213, 1], [197, 218, 1]]) mark(c, tips.soft[0], x, y, 2.6, 2.6, 0, rgb('#a98a6c'), 0.8 + side * 0);
  for (const [x, y, len, a, b] of [[148, 208, 38, Math.PI + 0.16, 0.06], [147, 214, 38, Math.PI - 0.1, 0.1], [200, 208, 34, -0.2, -0.06], [201, 214, 34, 0.1, -0.1]]) hair(c, x, y, len, 1.9, a, rgb('#fff4dc'), 0.9, b);
  return { head: c, lids };
}
const oliver = {
  size: [300, 420], order: ['armBack', 'legBack', 'legFront', 'body', 'earBack', 'earFront', 'head', 'smile', 'armFront'], foot: [150, 400], scale: 0.5,
  paint: {
    earBack: () => oliverEar(126, -12, true), earFront: () => oliverEar(178, 10), legBack: () => oliverFoot(122, true), legFront: () => oliverFoot(170), armBack: () => oliverPaw(102, true), armFront: () => oliverPaw(200),
    body: oliverBody, head: oliverHead,
    smile: () => { const c = sheetOf([145, 198, 60, 36]); line(c, [[174, 205], [174.4, 209], [174, 213.5]], 3, '#6e382e', 1, 0.2); line(c, [[155, 213.5], [160, 218.5], [167, 219], [174, 213]], 3.8, '#6e382e', 1, 0.3); line(c, [[174, 213], [181, 219], [188, 218.5], [194, 213.5]], 3.8, '#6e382e', 1, 0.3); return c; },
    mouth: () => drawn(sheetOf([145, 200, 60, 45]), openMouth('#6e382e', 'M158,213 Q174,218 190,213 Q189,236 174,236 Q160,236 158,213 Z', '<ellipse cx="174" cy="233" rx="9.500" ry="6" fill="#d56d62"/><ellipse cx="176" cy="230.500" rx="4" ry="1.500" fill="#f3aa9b" opacity="0.7"/>', 'M168,212 h12.500 v7.500 q-6,3 -12.500,0 Z') + '<path d="M174,204 L174,214" stroke="#6e382e" stroke-width="2.600" stroke-linecap="round"/>')
  }
};

// ====================================================================
// Tilly
// ====================================================================
const TSKIN = ramp('#2f4c34', '#4b7042', '#739a55', '#a0c272', '#dceba0');
const pebbles = noise(61);
/** Small rounded scales, as a height. */
const scales = (x, y, z) => { let best = 9; const gx = Math.floor(x / z), gy = Math.floor(y / z); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) best = Math.min(best, Math.hypot(gx + i + pebbles(gx + i + 0.01, gy + j + 0.01) - x / z, gy + j + pebbles(gx + i + 50.01, gy + j + 0.01) - y / z)); return 1 - best; };
async function tillyBody() {
  let c = sheetOf([20, 30, 245, 190]);
  const scutes = ['M142,58 L176,86 L166,126 L120,126 L108,86 Z', 'M96,88 L108,128 L81,159 L46,151 Q50,112 96,88 Z', 'M188,86 L178,128 L204,159 L240,152 Q234,110 188,86 Z', 'M118,136 L168,136 L192,166 Q144,184 92,166 Z',
    'M136,53 L102,82 Q92,82 78,88 Q104,58 136,53 Z', 'M148,53 L182,82 Q194,82 208,90 Q186,58 148,53 Z'];
  const fields = [];
  for (const d of scutes) { const m = alphaOf(await drawn(c, `<path d="${d}"/>`)); fields.push(insideDistance(m, c.w, c.h, S)); }
  const near = new Float32Array(c.w * c.h), which = new Int8Array(near.length).fill(-1);
  fields.forEach((f, k) => f.forEach((v, i) => { if (v > near[i]) { near[i] = v; which[i] = k; } }));
  const at = (x, y) => clamp(Math.floor((y - c.oy) * S), 0, c.h - 1) * c.w + clamp(Math.floor((x - c.ox) * S), 0, c.w - 1);
  const wob = noise(8);
  const F = await form(c, 'M34,178 C34,84 92,44 146,44 C206,44 250,92 250,178 Q142,206 34,178 Z', {
    round: 92, depth: 0.85, shade: (x, y) => 0.1 * smooth(120, 40, x) + 0.12 * smooth(150, 196, y),
    bump: (x, y) => { const q = near[at(x, y)], t = 1 - clamp(q / 9); return 7 * Math.sqrt(1 - t * t) + Math.sin(q * 1.25 + wob(x / 12, y / 12) * 3) * 0.7 * smooth(3, 8, q); }
  });
  const SHELL = ramp('#262a18', '#474a24', '#747036', '#a99b50', '#ecd98c'), PLATE = ramp('#3a3218', '#665a26', '#9c863a', '#d2b65a', '#fff0a8'), low = ramp('#1f2414', '#30351b', '#4b4d28', '#6d6a38', '#a59a5a');
  for (let i = 0; i < F.m.length; i++) {
    if (!F.m[i]) continue;
    const [x, y] = spot(c, i), k = which[i], core = smooth(4, 20, near[i]), lit = F.lit[i] + (fbm(grain, x / 9, y / 9, 3) - 0.5) * 0.22;
    touch(c, i, k < 0 ? low(lit) : blend(SHELL(lit - 0.03), PLATE(lit + 0.04), core * 0.85 + (k % 2 ? 0 : 0.15)), F.m[i]);
  }
  // Rays that spread from the middle of each plate
  const r = rng(12), mids = [[142, 98], [78, 128], [206, 128], [142, 154]];
  for (const [mx, my] of mids) for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 9 + r() * 13, x = mx + Math.cos(a) * d * 1.15, y = my + Math.sin(a) * d * 0.8, j = at(x, y); if (near[j] > 5) mark(c, pick(r, tips.bristle), x, y, 9, 2, Math.atan2(y - my, x - mx), (r() < 0.6 ? SHELL : PLATE)(F.lit[j] + (r() < 0.6 ? -0.2 : 0.14)), 0.5); }
  c = brushed(c, [7, 3.5], { seed: 14, threshold: 0.02 });
  rim(c, F, { width: 3, strength: 0.75 });
  // Pale edge of the shell, in small plates
  const q = sheetOf(c.box), cuts = Array.from({ length: 11 }, (_, i) => { const t = (i + 1) / 12, x = 34 + t * 216, y = 174 + Math.sin(t * Math.PI) * 16; return [[[x, y - 3], [x + (t - 0.5) * 5, y + 7], [x + (t - 0.5) * 9, y + 20]], 1.8, -2.6]; });
  const edge = await form(q, 'M33,173 Q142,206 251,173 Q252,191 239,195 Q142,215 43,195 Q31,190 33,173 Z', { round: 9, folds: cuts, shade: (x, y) => 0.12 * smooth(140, 40, x) });
  color(q, edge, ramp('#6b5a34', '#978250', '#c4ae72', '#e6d59c', '#fff3c8'), { uneven: 0.14, size: 9 });
  shadow(c, edge.m, { dx: 0, dy: -3, soft: 2.4, dark: 0.55 });
  rim(q, edge, { width: 1.8, strength: 0.5 });
  over(c, brushed(q, [5, 2.6], { seed: 15 }));
  return c;
}
async function tillySkin(c, d, seed, o) {
  const F = await form(c, d, { ...o, bump: (x, y) => (o.bump?.(x, y) ?? 0) + scales(x, y, 6.5) * 1 * (o.rough?.(x, y) ?? 1) });
  let q = sheetOf(c.box);
  color(q, F, TSKIN, { uneven: 0.12, size: 12, bounce: '#c9c06a' });
  q = brushed(q, [8, 4], { seed, jitter: 0.03, impasto: 0.15, ragged: 0 });
  const groove = rgb('#3c6138'), glow = rgb('#d6e79a');
  for (let i = 0; i < F.m.length; i++) if (F.m[i] > 0) { const [x, y] = spot(q, i), k = o.rough?.(x, y) ?? 1, g = scales(x, y, 6.5); touchInside(q, i, groove, 0.34 * k * smooth(0.5, 0.2, g)); touchInside(q, i, glow, 0.22 * k * smooth(0.65, 0.95, g) * smooth(0.45, 0.8, F.lit[i])); }
  rim(q, F, { width: 2.2, strength: 0.65 });
  return [q, F];
}
async function tillyFlipper() {
  const c = sheetOf([180, 170, 100, 65]), [q] = await tillySkin(c, 'M197,184 Q236,177 262,206 Q256,226 226,220 Q200,214 197,184 Z', 31, { round: 13, shade: (x) => 0.12 * smooth(216, 198, x), folds: [[[[238, 217], [247, 212], [256, 211]], 1.8, -1.6]] });
  for (const [x, y, z] of [[222, 200, 9], [238, 207, 7], [230, 190, 5], [212, 194, 5]]) mark(q, tips.soft[0], x, y, z * 1.5, z * 1.2, 0.5, rgb('#456a3c'), 0.75);
  return over(c, q);
}
async function tillyHead() {
  const c = sheetOf([200, 38, 125, 170]);
  const [neck] = await tillySkin(c, 'M216,188 Q220,130 236,108 L284,120 Q275,160 254,196 Q234,199 216,188 Z', 32, { round: 24, shade: (x, y) => 0.32 * smooth(152, 128, y) + 0.12 * smooth(240, 218, x), folds: [[[[224, 156], [242, 164], [264, 160]], 2.6, -2.6], [[[220, 170], [238, 178], [258, 174]], 2.6, -2.4]] });
  over(c, neck);
  const [head, F] = await tillySkin(c, 'M217,94 C217,70 236,53 262,53 C289,53 307,70 307,93 C307,117 290,135 264,135 C237,135 217,118 217,94 Z', 33, { round: 40, depth: 0.85, shade: (x, y) => 0.13 * smooth(250, 218, x) + 0.05 * smooth(116, 134, y), rough: (x, y) => smooth(236, 222, x) * 0.8 + smooth(72, 60, y) * 0.8 });
  shadow(c, F.m, { dx: -2, dy: 7, soft: 4, dark: 0.45 });
  for (const [x, y, z] of [[232, 72, 10], [244, 62, 8], [226, 86, 6], [256, 59, 5], [229, 104, 5]]) mark(head, tips.soft[0], x, y, z * 1.4, z * 1.2, -0.6, rgb('#456a3c'), 0.8);
  patch(head, 239, 112, 15, 12, '#e8705a', 0.75); patch(head, 300, 108, 9, 11, '#e8705a', 0.55);
  for (const x of [289, 296]) mark(head, tips.soft[0], x - 13, 100, 2.6, 2, 0, rgb('#33502f'), 0.8);
  const lids = await closedEyes(head, [[256, 86, 11, 12], [288, 86, 9, 11]], '#2a2a14', '#2f4c34');
  over(head, await drawn(head, eye(256, 86, 11, 12, ['#33260f', '#634c1e', '#b0913f'], 2.5, '#2a2a14') + eye(288, 86, 9, 11, ['#33260f', '#634c1e', '#b0913f'], 1.5, '#2a2a14')));
  return { head: over(c, head), lids };
}
const tilly = {
  size: [320, 240], order: ['body', 'flipper', 'head', 'smile'],
  paint: {
    body: tillyBody, flipper: tillyFlipper, head: tillyHead,
    smile: () => { const c = sheetOf([250, 98, 56, 34]); line(c, [[259, 111.5], [268, 117], [277, 118], [286, 115.500], [295, 109.500]], 4.4, '#33502c', 1, 0.3); return c; },
    mouth: () => drawn(sheetOf([250, 98, 56, 42]), openMouth('#33502c', 'M260,110 Q278,115 294,108 Q294,130 277,130 Q262,130 260,110 Z', '<ellipse cx="278" cy="127" rx="10.500" ry="5.500" fill="#d56d62"/>', ''))
  }
};

// ====================================================================
// Pip, the crystal's little guardian: a young forest creature, round and shy,
// in a coat of soft plumes, with one curled fern growing on its head.
// ====================================================================
const PLUME = ramp('#392a38', '#5a4454', '#836a74', '#b0958f', '#e2c9ab'), TIP = ramp('#6f5a62', '#9c8580', '#cdb59a', '#f0dfba', '#fff6d8');
const PEACH = ramp('#7a5242', '#a97a5c', '#d8a983', '#f3d0a6', '#fff0cf'), FERN = ramp('#24452c', '#3d6a37', '#6a9544', '#a3c45a', '#e6ee9c');
/** Soft plumes, dark at the root and pale at the tip, that lie over each other. */
function plumes(c, F, { seed, floor = 999, gap = 8, len = 27, wid = 4.6, from, only = () => 1, stray = 0.3 }) {
  const r = rng(seed), roots = [], [ox, oy, w, h] = c.box;
  for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) {
    const px = x + (r() - 0.5) * gap * 1.4, py = y + (r() - 0.5) * gap * 1.4, k = r(), q = r(), g = r(), i = clamp(Math.floor(py * S), 0, c.h - 1) * c.w + clamp(Math.floor(px * S), 0, c.w - 1);
    if (F.m[i] < 0.5 || F.dist[i] < 3 || only(px + ox, py + oy) < g) continue;
    roots.push([px + ox, py + oy, k, q, F.lit[i], Math.hypot(px + ox - from[0], py + oy - from[1]) + k * 8]);
  }
  roots.sort((a, b) => b[5] - a[5]).forEach(([x, y, k, q, lit], n) => {
    const a = Math.atan2((y - from[1]) * (y > from[1] ? 0.6 : 1), x - from[0]) + (q - 0.5) * 2 * stray, l = Math.min(len * (0.8 + k * 0.45), Math.max(9, (floor - y) / Math.max(0.2, Math.sin(a) + 0.15))), turn = (q - 0.5) * 0.7;
    const pts = [0, 0.33, 0.66, 1].map((t) => [x + Math.cos(a + turn * t) * l * t, y + Math.sin(a + turn * t) * l * t + t * t * 3]), path = local(c, curve(pts, 5)), half = (u) => wid * (0.55 + 0.6 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62)) * (1 - smooth(0.66, 1, u) ** 2 * 0.8) * (0.8 + k * 0.35);
    eachOnTube(c, path.map(([px, py]) => [px - 1.6, py + 2.6]), half, (i, u, v, cover) => touchInside(c, i, PLUME(0), cover * 0.42 * (1 - v)));
    eachOnTube(c, path, half, (i, u, v, cover, nx, ny) => {
      const t = lit * 0.86 + (nx * v * 0.6 - ny * v * 0.56) * 0.16 + (grain(v * Math.sign(nx || 1) * 4 + n * 2.3, u * 3 + n) - 0.5) * 0.22 + (k - 0.5) * 0.14 - (1 - u) * 0.12;
      touch(c, i, blend(PLUME(t), TIP(t + 0.04), smooth(0.5, 0.92, u)), cover);
    });
  });
}
async function pipBody() {
  const c = sheetOf([44, 110, 230, 185]);
  const F = await form(c, 'M72,212 C72,166 106,140 150,140 C198,140 226,168 226,206 C226,240 198,263 150,265 C106,266 72,252 72,212 Z', { round: 62, depth: 0.85, shade: (x, y) => 0.22 * smooth(196, 172, y) * smooth(214, 180, x) + 0.1 * smooth(140, 84, x) + 0.1 * smooth(236, 270, y) });
  color(c, F, PLUME, { inset: 3 });
  const front = (x, y) => Math.max(inside(x, y, 113, 214, 50, 54), inside(x, y, 128, 180, 48, 34));
  plumes(c, F, { seed: 41, from: [104, 218], floor: 277, only: (x, y) => 1 - front(x, y) * 1.4 });
  coatOfFur(c, { ...F, m: F.m.map((v, i) => v * (front(...spot(c, i)) > 0.25 ? 1 : 0)) }, PEACH, { seed: 42, flow: (x) => Math.PI / 2 - (x - 122) * 0.012, len: 13, wid: 2 });
  return c;
}
async function pipArm(x, y, tx, ty, back) {
  const c = sheetOf([Math.min(x, tx) - 30, Math.min(y, ty) - 26, Math.abs(x - tx) + 62, Math.abs(y - ty) + 56]), a = Math.atan2(ty - y, tx - x);
  const F = await form(c, `<path d="M${x},${y} Q${(x + tx) / 2 - 2},${(y + ty) / 2 + 7} ${tx},${ty}" stroke="#000" stroke-width="22" stroke-linecap="round" fill="none"/>`, { round: 11, shade: () => (back ? 0.12 : -0.07) });
  const reach = Math.hypot(tx - x, ty - y);
  coatOfFur(c, F, coated((px, py) => smooth(-0.35, 0.3, ((px - x) * Math.cos(a) + (py - y) * Math.sin(a)) / reach), PLUME, PEACH), { seed: x, flow: () => a, order: (px, py) => px * Math.cos(a) + py * Math.sin(a), len: 9 });
  // The shoulder melts into the coat behind it
  if (!back) for (let i = 0; i < c.w * c.h; i++) { const [px, py] = spot(c, i), q = smooth(-9, 7, (px - x) * Math.cos(a) + (py - y) * Math.sin(a)); for (let k = 0; k < 4; k++) c.p[i * 4 + k] *= q; }
  for (const k of [-0.5, 0.35]) line(c, [[tx + Math.cos(a + k) * 5, ty + Math.sin(a + k) * 5], [tx + Math.cos(a + k * 0.8) * 11, ty + Math.sin(a + k * 0.8) * 11]], 1.9, '#80543f', 0.75);
  return c;
}
async function pipFoot(x, back) {
  const c = sheetOf([x - 50, 236, 92, 62]), F = await form(c, `M${x - 34},277 Q${x - 35},262 ${x - 14},260 L${x - 12},246 Q${x},238 ${x + 12},246 L${x + 15},274 Q${x + 14},284 ${x + 4},284 L${x - 26},284 Q${x - 34},284 ${x - 34},277 Z`, { round: 12, shade: (px, py) => (back ? 0.1 : 0) + 0.25 * smooth(264, 248, py) });
  coatOfFur(c, F, PEACH, { seed: x, flow: () => Math.PI - 0.25, order: (px) => -px, len: 8, start: 2.4 });
  for (const dx of [-26, -18]) line(c, [[x + dx, 270], [x + dx - 1.6, 276], [x + dx - 0.6, 282.500]], 1.9, '#80543f', 0.75);
  return c;
}
async function pipHead(happy = false) {
  const c = sheetOf([22, 0, 256, 205]), hill = (x, y, cx, cy, rx, ry, up) => up * Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
  const F = await form(c, 'M58,118 C56,78 92,50 140,50 C194,50 226,80 226,118 C226,160 192,186 142,186 C94,186 60,160 58,118 Z', { round: 66, depth: 0.85, shade: (x, y) => 0.12 * smooth(120, 60, x) + 0.1 * smooth(150, 184, y) });
  const face = (x, y) => Math.max(inside(x, y, 86, 116, 38, 38), inside(x, y, 128, 116, 36, 38), inside(x, y, 106, 138, 47, 38));
  // Nothing hangs below the chin: the chest shows there when the arm moves
  F.m = F.m.map((v, i) => { const [x, y] = spot(c, i); return v * (face(x, y) > 0.62 ? 1 : smooth(0, 12, Math.max(152 - y, (x - 172) * 0.8 - (y - 152) * 0.2))); });
  color(c, F, PLUME, { inset: 3 });
  plumes(c, F, { seed: 43, from: [104, 124], gap: 7, only: (x, y) => ((y > 146 && x < 184) || y > 158 ? 0 : 1 - face(x, y) * 1.5) });
  plumes(c, { ...F, m: F.m.map((v, i) => (spot(c, i)[1] < 84 ? v : 0)) }, { seed: 47, from: [112, 150], gap: 9, len: 24, stray: 0.25, only: (x, y) => 1 - face(x, y) * 1.2 });
  // The fern grows out of the plumes, with two small leaves
  const spiral = Array.from({ length: 34 }, (_, i) => { const t = i / 33, a = 0.3 - t * 7.6, d = 14 * (1 - t * 0.82); return [163 + Math.cos(a) * d, 25 + Math.sin(a) * d]; });
  const stem = [[150, 72], [155, 60], [166, 48], [176, 38], ...spiral];
  eachOnTube(c, local(c, curve(stem, 4)), (u) => 4.8 * (1 - u * 0.6), (i, u, v, a, nx, ny) => touch(c, i, FERN(0.62 + (nx * v * 0.6 - ny * v * 0.56) * 0.5 - 0.06 + (grain(u * 60, v * 3) - 0.5) * 0.2 - 0.3 * smooth(0.12, 0, u)), a));
  for (const [x, y, len, a, t] of [[156, 60, 30, -0.12, 0.72], [152, 66, 30, -2.7, 0.45], [167, 48, 15, 0.2, 0.8]]) { mark(c, tips.leaf[1], x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2, len, len * 0.46, a, FERN(t), 1, 0.12); line(c, [[x, y], [x + Math.cos(a) * len * 0.8, y + Math.sin(a) * len * 0.8]], 1.2, '#dfe89a', 0.5); }
  const mask = blurField(F.m.map((v, i) => v * (face(...spot(c, i)) > 0.5 ? 1 : 0)), c.w, c.h, 2).map((v) => (v > 0.5 ? 1 : 0));
  shadow(c, mask, { dx: 0, dy: 0, soft: 4, dark: 0.5 });
  const G = await form(c, mask, { round: 40, depth: 0.7, bump: (x, y) => hill(x, y, 98, 137, 19, 14, 8) + hill(x, y, 70, 142, 13, 12, 2.4) + hill(x, y, 134, 144, 16, 13, 3) - hill(x, y, 80, 115, 16, 17, 2.4) - hill(x, y, 128, 115, 18, 18, 2.4), shade: (x) => 0.12 * smooth(104, 58, x) });
  const far = (x, y) => Math.hypot(x - 99, y - 134), cream = (x, y) => Math.max(inside(x, y, 100, 145, 25, 17), 0.5 * inside(x, y, 80, 115, 21, 23), 0.5 * inside(x, y, 128, 115, 23, 24));
  coatOfFur(c, G, coated(cream, PEACH, CREAM), { seed: 44, flow: (x, y) => Math.atan2(y - 134, x - 99), order: far, len: 11, wid: 1.8, sizeAt: (x, y) => 0.42 + 0.7 * smooth(10, 52, far(x, y)) });
  // A few plumes fall over the forehead
  const r = rng(45);
  for (let i = 0; i < 15; i++) { const t = i / 14, x = 74 + t * 74, y = 82 - Math.sin(t * Math.PI) * 12 + r() * 4, a = 1.9 - t * 0.75 + (r() - 0.5) * 0.4, l = 13 + r() * 9; eachOnTube(c, local(c, curve([[x, y - 7], [x + Math.cos(a) * l * 0.5, y - 7 + Math.sin(a) * l * 0.5], [x + Math.cos(a - 0.4) * l, y - 7 + Math.sin(a - 0.4) * l]], 5)), (u) => 3.6 * (1 - smooth(0.3, 1, u) * 0.9), (j, u, v, cover, nx) => { const q = 0.5 + t * 0.24 + nx * v * 0.12 + (grain(v * 5 + i * 3, u * 3) - 0.5) * 0.2; touch(c, j, blend(PLUME(q), TIP(q), smooth(0.35, 0.9, u)), cover); }); }
  patch(c, 67, 143, 15, 13, '#e4604c', 0.62); patch(c, 139, 145, 19, 14, '#e4604c', 0.62);
  const lids = await closedEyes(c, [[80, 116, 12.5, 15], [128, 116, 14, 15.5]], '#2a1710');
  const nose = await form(c, 'M89,130 Q97,123.500 106,129.500 Q105,137 98,139.500 Q91,137.500 89,130 Z', { round: 7 });
  shadow(c, nose.m, { dx: -1, dy: 3, soft: 2, dark: 0.4 });
  color(c, nose, ramp('#21131a', '#3a2429', '#5c3b3d', '#8a5f5b', '#e0b5a4'), { bounced: 0, uneven: 0.03 });
  mark(c, tips.soft[0], 99.500, 129, 7, 3.6, 0, rgb('#fff0e2'), 0.85);
  over(c, await drawn(c, eye(80, 116, 12.5, 15, ['#1d1a2b', '#3b3a5c', '#7f8bb0'], -2.5) + eye(128, 116, 14, 15.5, ['#1d1a2b', '#3b3a5c', '#7f8bb0'], -2.5)));
  // Eyebrows that rise in the middle: shy, a little worried. The happy ones are high, soft arches.
  const brows = happy
    ? [[[68, 95], [76, 89], [86, 92]], [[119, 91], [131, 87.500], [142, 94]]]
    : [[[67, 98.500], [75, 93.500], [85, 91]], [[120, 90.500], [131, 92.500], [142, 98.500]]];
  for (const brow of brows) line(c, brow, 4, '#5a4454', 0.75, 0.4);
  return { head: c, lids };
}
const pip = {
  size: [300, 300], order: ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], foot: [150, 283], scale: 0.43,
  paint: {
    legBack: () => pipFoot(128, true), legFront: () => pipFoot(178), armBack: () => pipArm(106, 200, 80, 212, true), armFront: () => pipArm(160, 206, 122, 200),
    body: pipBody, head: pipHead,
    smile: () => { const c = sheetOf([76, 134, 48, 34]); line(c, [[97.500, 139], [97.800, 142.500], [97.500, 146]], 2.6, '#6e382e', 1, 0.2); line(c, [[86, 147.500], [91, 151.500], [97.500, 146.500], [105, 151.500], [111, 147]], 3.4, '#6e382e', 1, 0.3); return c; },
    mouth: () => drawn(sheetOf([76, 134, 48, 40]), openMouth('#6e382e', 'M87,147 Q98,150.500 110,147 Q108,163 98.500,163 Q89,163 87,147 Z', '<ellipse cx="98.500" cy="161" rx="7" ry="4.500" fill="#d56d62"/>', '') + '<path d="M97.500,138.500 L97.700,147.500" stroke="#6e382e" stroke-width="2.200" stroke-linecap="round"/>')
  }
};

// ---------- save, sheet and preview ----------
const layoutFile = path.join(out, 'layout.json');
async function save(group, part, c, down = 0) {
  if (LARGE) return saveBytes(group, part, c, down);
  const w = c.w >> 1, h = c.h >> 1, half = { w, h, s: SCALE, p: new Float32Array(w * h * 4) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) {
    const i = (y * 2 * c.w + x * 2) * 4 + k, v = (c.p[i] + c.p[i + 4] + c.p[i + c.w * 4] + c.p[i + c.w * 4 + 4]) / 4;
    half.p[(y * w + x) * 4 + k] = v;
  }
  for (let i = 0; i < half.p.length; i += 4) if (half.p[i + 3] < 0.012) half.p.fill(0, i, i + 4);
  return saveBytes(group, part, half, down);
}
async function saveBytes(group, part, c, down) {
  const { data, info } = await sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).trim({ threshold: 0 }).png({ compressionLevel: 9, palette: true, quality: 100, effort: 8, dither: 0.8 }).toBuffer({ resolveWithObject: true });
  await writeFile(path.join(out, `${group}${pascal(part)}.png`), data);
  return { x: c.ox - info.trimOffsetLeft / SCALE, y: c.oy + down - info.trimOffsetTop / SCALE, width: info.width / SCALE, height: info.height / SCALE };
}
const rigs = { mia, oliver, tilly, pip };
const only = process.argv[2];
await mkdir(out, { recursive: true });
sharp.concurrency(1);
const layout = JSON.parse(await readFile(layoutFile, 'utf8').catch(() => '{}'));
for (const [group, rig] of Object.entries(rigs)) {
  if (only && only !== group) continue; // sheet and preview use the parts already saved
  const parts = {};
  for (const [part, make] of Object.entries(rig.paint)) { const made = await make(); if (made.head) { parts.head = made.head; parts.lids = made.lids; } else parts[part] = made; }
  layout[group] = {};
  for (const part of Object.keys(parts).sort()) layout[group][part] = await save(group, part, parts[part], rig.lower?.[part]);
}
if (!only || only === 'pip') {
  // For the happy ending. It has the same outline, so it fits in place of the usual head.
  const box = await save('pip', 'headHappy', (await pipHead(true)).head);
  if (JSON.stringify(box) !== JSON.stringify(layout.pip.head)) throw new Error('The happy head has another outline.');
}
await writeFile(layoutFile, JSON.stringify(layout, null, 1) + '\n');

/** Puts a character together from its saved parts, in its own drawing at 1.5 pixels per unit. */
async function person(name, from = out, { size, order } = rigs[name], swap = {}) {
  const parts = JSON.parse(await readFile(path.join(from, 'layout.json'), 'utf8'))[name];
  const pieces = await Promise.all(order.flatMap((q) => swap[q] ?? [q]).map(async (part) => ({ input: await readFile(path.join(from, `${name}${pascal(part)}.png`)), left: Math.round(parts[part].x * SCALE), top: Math.round(parts[part].y * SCALE) })));
  return sharp({ create: { width: size[0] * SCALE, height: size[1] * SCALE, channels: 4, background: '#0000' } }).composite(pieces).png().toBuffer();
}
async function sheetPicture() {
  const pad = 40, tall = 640 * SCALE + pad * 2, pieces = [];
  let x = pad;
  for (const name of Object.keys(rigs)) {
    for (const from of [out]) {
      const [w, h] = rigs[name].size.map((v) => v * SCALE);
      pieces.push({ input: await person(name, from), left: Math.round(x), top: Math.round(tall - pad - h) });
      x += w;
    }
    x += pad / 2;
  }
  await sharp({ create: { width: Math.round(x + pad / 2), height: Math.round(tall), channels: 4, background: '#8aa07c' } }).composite(pieces).png().toFile(path.join(out, 'sheet.png'));
}
/** The cast in the cave scene. The cave drafts are only read. */
async function preview() {
  const K = 1.28, map = JSON.parse(await readFile(path.join(cave, 'layout.json'), 'utf8'));
  const at = async (file, b) => ({ input: await sharp(file).resize(Math.round(b.width * K), Math.round(b.height * K), { fit: 'fill' }).png().toBuffer(), left: Math.round(b.x * K), top: Math.round(b.y * K) });
  const stand = async (name, spotAt, wide) => {
    const { size, foot, scale } = rigs[name], k = scale * clamp(0.8 + ((spotAt.y - 575) / 140) * 0.2, 0.78, 1.05), under = canvas(wide, 34, 1);
    fill(under, (x, y) => [0.13, 0.14, 0.08, 0.6 * smooth(1, 0.05, Math.hypot((x - wide / 2) / (wide / 2 - 2), (y - 17) / 15))]);
    return [await at(await sharp(bytes(under), { raw: { width: wide, height: 34, channels: 4 } }).png().toBuffer(), { x: spotAt.x - wide / 2 - 6, y: spotAt.y - 18, width: wide, height: 34 }), await at(await person(name), { x: spotAt.x - foot[0] * k, y: spotAt.y - foot[1] * k, width: size[0] * k, height: size[1] * k })];
  };
  const base = await sharp(path.join(cave, 'far.jpg')).resize(2000 * K, 1100 * K).composite([
    await at(path.join(cave, 'land.webp'), map.layers.land), await at(path.join(cave, 'doorShadow.png'), map.doorShadow), await at(path.join(cave, 'door.png'), map.door),
    ...await stand('mia', map.standing.mia, 140), ...await stand('oliver', map.standing.oliver, 126), ...await stand('pip', { x: 838, y: 742 }, 112),
    await at(path.join(cave, 'foreground.webp'), map.layers.foreground)
  ]).png().toBuffer();
  const crop = (w, h, name) => sharp(base).extract({ left: Math.round((1000 - w / 2) * K), top: 0, width: Math.round(w * K), height: Math.round(h * K) }).resize(w, h).png().toFile(path.join(out, name));
  await crop(1950, 900, 'preview.png');
  await crop(1200, 900, 'preview-tablet.png');
}
if (!only || only === 'sheet') await sheetPicture();
if (!only || only === 'preview') await preview();
if (process.env.TEST) {
  const names = Object.keys(rigs).filter((q) => !only || q === only), g = { create: { width: 1000, height: 1000, channels: 4, background: '#8aa07c' } };
  for (const q of names) { const [w, h] = rigs[q].size.map((v) => v * SCALE); await sharp({ create: { ...g.create, width: w * 2, height: h } }).composite([{ input: await person(q), left: 0, top: 0 }, { input: await person(q, out, rigs[q], { smile: ['lids', 'mouth'] }), left: w, top: 0 }]).png().toFile(path.join(process.env.TEST, `${q}.png`)); }
}
