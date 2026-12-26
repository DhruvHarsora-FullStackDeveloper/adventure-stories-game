// Shared painting helpers for every picture in the game. Everything here is
// repeatable: the same seed always paints the same picture.
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const n = (v) => Math.round(v * 10) / 10;
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
};

export const defs = `
<filter id="brush" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="fur" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.22 0.12" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
${[2, 4, 8, 16, 40].map((b) => `<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}`;

export const svg = (w, h, body, extra = '') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}${extra}</defs>${body}</svg>`);
export const lin = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const rad = (id, stops, dir = 'cx="0.4" cy="0.3" r="0.75"') =>
  `<radialGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

// ---------- foliage ----------
/** A clump of leaves, dark at the bottom, sunlit at the top right. */
export function clump(r, cx, cy, rx, ry, [dark, mid, light], count, size) {
  let s = `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * 0.86)}" ry="${n(ry * 0.84)}" fill="${dark}"/>`;
  const leaves = Array.from({ length: count }, () => {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, k: r(), z: r() };
  }).sort((p, q) => q.y - p.y);
  for (const l of leaves) {
    const lit = 0.52 - l.y * 0.42 + l.x * 0.22 + (l.k - 0.5) * 0.5;
    const c = lit < 0.5 ? mix(dark, mid, lit * 2) : mix(mid, light, lit * 2 - 1);
    const z = size * (0.6 + l.z * 0.8);
    s += `<ellipse cx="${n(cx + l.x * rx)}" cy="${n(cy + l.y * ry)}" rx="${n(z)}" ry="${n(z * 0.55)}" fill="${c}" opacity="${n(0.7 + l.k * 0.3)}" transform="rotate(${Math.round(l.k * 160 - 80)} ${n(cx + l.x * rx)} ${n(cy + l.y * ry)})"/>`;
  }
  return s;
}
export function tree(r, x, base, h, greens, bark) {
  const w = h * 0.085;
  let s = `<path d="M${n(x - w)},${base} C${n(x - w * 0.4)},${n(base - h * 0.2)} ${n(x - w * 0.6)},${n(base - h * 0.4)} ${n(x - w * 0.5)},${n(base - h * 0.62)} L${n(x + w * 0.5)},${n(base - h * 0.62)} C${n(x + w * 0.5)},${n(base - h * 0.4)} ${n(x + w * 0.4)},${n(base - h * 0.2)} ${n(x + w * 1.1)},${base} Z" fill="${bark[0]}"/>`;
  for (let i = 0; i < 26; i++) {
    const o = (r() - 0.35) * w, y = base - r() * h * 0.5;
    s += `<path d="M${n(x + o)},${n(y)} q${n(r() * 4 - 2)},-14 0,-${n(20 + r() * 22)}" stroke="${mix(bark[0], bark[1], r() + (o > 0 ? 0.35 : 0))}" stroke-width="${n(1.5 + r() * 3)}" fill="none" stroke-linecap="round"/>`;
  }
  const blobs = [[-0.24, 0.62, 0.24], [0.25, 0.64, 0.23], [-0.13, 0.8, 0.25], [0.15, 0.82, 0.24], [0, 0.94, 0.2], [0.02, 0.68, 0.24]];
  for (const [dx, dy, k] of blobs) s += clump(r, x + dx * h, base - dy * h, k * h, k * h * 0.78, greens, 170, h * 0.021);
  return s;
}
export function grass(r, count, area, colors, len, inside = () => true) {
  const blades = [];
  for (let i = 0; i < count; i++) {
    const x = area[0] + r() * area[2], y = area[1] + r() * area[3];
    if (inside(x, y)) blades.push([x, y]);
  }
  return blades.sort((a, b) => a[1] - b[1]).map(([x, y]) => {
    const near = (y - 420) / 680, l = len * (0.25 + near) * (0.6 + r() * 0.8), bend = (r() - 0.4) * l * 0.7;
    return `<path d="M${n(x)},${n(y)} q${n(bend * 0.2)},${n(-l * 0.6)} ${n(bend)},${n(-l)}" stroke="${mix(colors[0], colors[1], r())}" stroke-width="${n(0.8 + near * 2.4)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  }).join('');
}
export const flower = (x, y, s, petal, heart) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"><path d="M0,0 q-2,14 1,26" stroke="#4d7440" stroke-width="2.6" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6.5" rx="4.4" ry="6.6" fill="${petal}" transform="rotate(${a})"/>`).join('')}<circle r="3.6" fill="${heart}"/></g>`;

// ====================================================================
// Paint engine: real pixels and textured brush strokes, instead of vectors.
// A canvas holds premultiplied RGBA from 0 to 1. Positions and sizes are always
// in world units; `s` is how many pixels one world unit gets.
// ====================================================================
export const canvas = (width, height, s = 1) => {
  const w = Math.round(width * s), h = Math.round(height * s);
  return { w, h, s, p: new Float32Array(w * h * 4) };
};
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = (c) => hex(c).map((v) => v / 255);
/** Turns a list of hex colors into a function that blends along them, 0–1. */
export const ramp = (...colors) => {
  const list = colors.map(rgb), last = list.length - 1;
  return (t) => {
    const k = clamp(t) * last, i = Math.min(last - 1, Math.floor(k)), f = k - i;
    return [0, 1, 2].map((j) => list[i][j] + (list[i + 1][j] - list[i][j]) * f);
  };
};
/** Smooth random field: noise(seed) gives f(x, y) from 0 to 1. */
export const noise = (seed) => {
  const r = rng(seed), g = Float32Array.from({ length: 65536 }, r);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
    const a = g[y0 + x0], b = g[y0 + x1], c = g[y1 + x0], d = g[y1 + x1];
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  };
};
export const fbm = (f, x, y, octaves = 4) => {
  let sum = 0, amp = 0.5, total = 0;
  for (let i = 0; i < octaves; i++) { sum += f(x, y) * amp; total += amp; amp *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; }
  return sum / total;
};

/** Three box blurs, close to a Gaussian. Works on any 4-channel float array. */
export function blurPixels(src, w, h, sigma) {
  const rad = Math.max(1, Math.round(sigma * 0.98));
  let a = Float32Array.from(src), b = new Float32Array(src.length);
  const k = 1 / (rad * 2 + 1);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) for (let ch = 0; ch < 4; ch++) {
      const row = y * w * 4 + ch;
      let sum = 0;
      for (let i = -rad; i <= rad; i++) sum += a[row + clamp(i, 0, w - 1) * 4];
      for (let x = 0; x < w; x++) {
        b[row + x * 4] = sum * k;
        sum += a[row + Math.min(w - 1, x + rad + 1) * 4] - a[row + Math.max(0, x - rad) * 4];
      }
    }
    const acc = new Float64Array(w * 4), stride = w * 4;
    for (let i = -rad; i <= rad; i++) { const o = clamp(i, 0, h - 1) * stride; for (let x = 0; x < stride; x++) acc[x] += b[o + x]; }
    for (let y = 0; y < h; y++) {
      const o = y * stride, add = Math.min(h - 1, y + rad + 1) * stride, sub = Math.max(0, y - rad) * stride;
      for (let x = 0; x < stride; x++) { a[o + x] = acc[x] * k; acc[x] += b[add + x] - b[sub + x]; }
    }
  }
  return a;
}
export const blurred = (c, sigma) => ({ ...c, p: blurPixels(c.p, c.w, c.h, sigma * c.s) });
/** Blurs a one-channel field, such as a height map. */
export function blurField(f, w, h, sigma) {
  const t = new Float32Array(f.length * 4);
  for (let i = 0; i < f.length; i++) t[i * 4] = f[i];
  const b = blurPixels(t, w, h, sigma);
  return f.map((_, i) => b[i * 4]);
}

/** Puts one canvas on top of another. Both must have the same size. */
export function over(dst, src, opacity = 1) {
  const d = dst.p, q = src.p;
  for (let i = 0; i < d.length; i += 4) {
    const a = q[i + 3] * opacity;
    if (a <= 0) continue;
    for (let k = 0; k < 3; k++) d[i + k] = q[i + k] * opacity + d[i + k] * (1 - a);
    d[i + 3] = a + d[i + 3] * (1 - a);
  }
  return dst;
}
/** Calls fn(x, y) in world units for each pixel; fn returns [r, g, b, a] or nothing. */
export function fill(c, fn, box = [0, 0, c.w / c.s, c.h / c.s]) {
  const x0 = Math.max(0, Math.floor(box[0] * c.s)), x1 = Math.min(c.w, Math.ceil((box[0] + box[2]) * c.s));
  const y0 = Math.max(0, Math.floor(box[1] * c.s)), y1 = Math.min(c.h, Math.ceil((box[1] + box[3]) * c.s));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const v = fn((x + 0.5) / c.s, (y + 0.5) / c.s);
    if (!v) continue;
    const a = v[3] ?? 1, i = (y * c.w + x) * 4;
    for (let k = 0; k < 3; k++) c.p[i + k] = clamp(v[k]) * a + c.p[i + k] * (1 - a);
    c.p[i + 3] = a + c.p[i + 3] * (1 - a);
  }
  return c;
}
/** Changes the colors already on the canvas: fn(x, y, [r, g, b]) returns new ones. */
export function glaze(c, fn) {
  for (let y = 0, i = 0; y < c.h; y++) for (let x = 0; x < c.w; x++, i += 4) {
    const a = c.p[i + 3];
    if (a <= 0.002) continue;
    const v = fn((x + 0.5) / c.s, (y + 0.5) / c.s, [c.p[i] / a, c.p[i + 1] / a, c.p[i + 2] / a]);
    if (v) for (let k = 0; k < 3; k++) c.p[i + k] = clamp(v[k]) * a;
  }
  return c;
}
/** 8-bit pixels for sharp: sharp(data, { raw: { width, height, channels: 4 } }). */
export function bytes(c) {
  const out = Buffer.alloc(c.w * c.h * 4), r = rng(1);
  for (let i = 0; i < out.length; i += 4) {
    const a = clamp(c.p[i + 3]), grain = r() - 0.5;
    for (let k = 0; k < 3; k++) out[i + k] = a > 0.002 ? clamp(Math.round((c.p[i + k] / a) * 255 + grain), 0, 255) : 0;
    out[i + 3] = Math.round(a * 255);
  }
  return out;
}

// ---------- brushes ----------
const TW = 128, TH = 32;
const makeTip = (fn) => {
  const tip = { a: new Float32Array(TW * TH), tone: new Float32Array(TW * TH) };
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const [a, tone] = fn((x + 0.5) / TW, ((y + 0.5) / TH) * 2 - 1);
    tip.a[y * TW + x] = clamp(a); tip.tone[y * TW + x] = tone;
  }
  return tip;
};
/** Brush shapes. u runs along the stroke from 0 to 1, v across it from -1 to 1. */
export const tips = {
  // Flat bristle brushes, each with its own streaks and dry, broken tail
  bristle: Array.from({ length: 8 }, (_, i) => {
    const f = noise(900 + i);
    return makeTip((u, v) => {
      const hair = f(v * 7 + 40, u * 1.6), start = f(v * 5 + 9, 3) * 0.12, stop = 1 - f(v * 8 + 70, 7) * 0.34;
      const ends = smooth(start, start + 0.07, u) * (1 - smooth(stop - 0.12, stop, u));
      const side = 1 - smooth(0.66 + f(u * 6, 20) * 0.22, 0.99, Math.abs(v));
      const dry = smooth(0.12, 0.34, hair + (1 - u) * 0.5);
      return [ends * side * dry, (hair - 0.5) * 0.9];
    });
  }),
  leaf: Array.from({ length: 4 }, (_, i) => {
    const f = noise(950 + i);
    return makeTip((u, v) => {
      const edge = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.75) * (0.86 + f(u * 5, 2) * 0.14);
      return [1 - smooth(edge - 0.24, edge, Math.abs(v)), (v < 0 ? 0.28 : -0.2) + (f(u * 4, v * 3 + 9) - 0.5) * 0.4];
    });
  }),
  blade: [makeTip((u, v) => {
    const edge = Math.pow(1 - u, 0.65) * 0.96;
    return [(1 - smooth(edge - 0.3, edge, Math.abs(v))) * smooth(0, 0.05, u), v * 0.22 + u * 0.2];
  })],
  soft: [makeTip((u, v) => [Math.pow(clamp(1 - Math.hypot(u * 2 - 1, v)), 1.4), 0])]
};
/**
 * One touch of the brush. (x, y) is its middle, `angle` its direction in radians.
 * `bend` curves it, as a share of its length. Thickness of paint goes into `relief`.
 */
export function dab(c, tip, x, y, len, wid, angle, color, alpha = 1, bend = 0, relief = null) {
  const s = c.s, L = len * s;
  let W = wid * s;
  if (W < 1.7) { alpha *= Math.max(0.35, W / 1.7); W = 1.7; }
  const cx = x * s, cy = y * s, cos = Math.cos(angle), sin = Math.sin(angle), B = bend * L;
  const v0 = -W / 2 + Math.min(0, B), v1 = W / 2 + Math.max(0, B), ux = Math.abs(cos) * (L / 2), uy = Math.abs(sin) * (L / 2);
  const xa = Math.min(-sin * v0, -sin * v1), xb = Math.max(-sin * v0, -sin * v1), ya = Math.min(cos * v0, cos * v1), yb = Math.max(cos * v0, cos * v1);
  const x0 = Math.max(0, Math.floor(cx - ux + xa)), x1 = Math.min(c.w - 1, Math.ceil(cx + ux + xb));
  const y0 = Math.max(0, Math.floor(cy - uy + ya)), y1 = Math.min(c.h - 1, Math.ceil(cy + uy + yb));
  const { p, w } = c, [r, g, b] = color;
  for (let py = y0; py <= y1; py++) {
    const dy = py + 0.5 - cy;
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - cx, u = (dx * cos + dy * sin) / L + 0.5;
      if (u <= 0 || u >= 1) continue;
      const v = (dy * cos - dx * sin - B * u * u) / W + 0.5;
      if (v <= 0 || v >= 1) continue;
      const tu = u * TW - 0.5, tv = v * TH - 0.5, iu = tu < 0 ? 0 : tu > TW - 2 ? TW - 2 : tu | 0, iv = tv < 0 ? 0 : tv > TH - 2 ? TH - 2 : tv | 0;
      const fu = clamp(tu - iu), fv = clamp(tv - iv), t = iv * TW + iu;
      const a = ((tip.a[t] * (1 - fu) + tip.a[t + 1] * fu) * (1 - fv) + (tip.a[t + TW] * (1 - fu) + tip.a[t + TW + 1] * fu) * fv) * alpha;
      if (a < 0.004) continue;
      const tone = tip.tone[t], m = 1 + tone * 0.22, i = (py * w + px) * 4, q = 1 - a;
      p[i] = Math.min(1, r * m) * a + p[i] * q; p[i + 1] = Math.min(1, g * m) * a + p[i + 1] * q; p[i + 2] = Math.min(1, b * m) * a + p[i + 2] * q;
      p[i + 3] = a + p[i + 3] * q;
      if (relief) { const j = py * w + px; relief[j] = relief[j] * q + (0.5 + tone) * a; }
    }
  }
}
/** A stroke that starts at (x, y) and grows along `angle`: grass, stems, whiskers. */
export const blade = (c, x, y, len, wid, angle, color, alpha = 1, bend = 0) =>
  dab(c, tips.blade[0], x + Math.cos(angle) * len * 0.5, y + Math.sin(angle) * len * 0.5, len, wid, angle, color, alpha, bend);
export const pick = (r, list) => list[Math.floor(r() * list.length)];

/**
 * The finishing pass: repaints a whole canvas with brush strokes, big ones first.
 * Strokes take their color from the picture, follow its shapes, and stop where
 * the color changes. `flow(x, y)` gives a direction for areas without a shape of
 * their own. `detail(x, y)` from 0 to 1 says where small strokes are worth it.
 */
export function paintOver(src, { seed = 1, sizes = [30, 15, 7.5], flow = () => 0, detail = () => 1, jitter = 0.05, length = 4, threshold = 0.045, impasto = 0.35, ragged = 2.5 } = {}) {
  const { w, h, s } = src, r = rng(seed), size = w * h;
  // Colors continue beyond see-through edges, so no dark or pale fringe appears
  const flat = { w, h, s, p: Float32Array.from(src.p) };
  const near = blurPixels(src.p, w, h, 3 * s), wide = blurPixels(src.p, w, h, 24 * s);
  for (let i = 0; i < size * 4; i += 4) {
    const from = src.p[i + 3] > 0.7 ? src.p : near[i + 3] > 0.05 ? near : wide, a = Math.max(from[i + 3], 1e-4);
    for (let k = 0; k < 3; k++) flat.p[i + k] = from[i + k] / a;
    flat.p[i + 3] = 1;
  }
  // Direction of the shapes: across the change of light, smoothed over an area
  const base = blurPixels(flat.p, w, h, 1.6 * s), tensor = new Float32Array(size * 4);
  const lum = (i) => base[i] * 0.35 + base[i + 1] * 0.5 + base[i + 2] * 0.15;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = (y * w + x) * 4, gx = lum(i + 4) - lum(i - 4), gy = lum(i + w * 4) - lum(i - w * 4);
    tensor[i] = gx * gx; tensor[i + 1] = gy * gy; tensor[i + 2] = gx * gy;
  }
  const J = blurPixels(tensor, w, h, 5 * s), out = { w, h, s, p: new Float32Array(size * 4) }, relief = new Float32Array(size).fill(0.5);
  sizes.forEach((wid, layer) => {
    const ref = blurPixels(flat.p, w, h, Math.max(0.6, wid * 0.16 * s));
    if (!layer) out.p.set(ref);
    const step = wid * (layer ? 0.6 : 0.5) * s, spots = [];
    for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) spots.push([x + (r() - 0.5) * step * 1.3, y + (r() - 0.5) * step * 1.3, r()]);
    spots.sort((a, b) => a[2] - b[2]);
    for (const [fx, fy, k] of spots) {
      const x = clamp(Math.round(fx), 1, w - 2), y = clamp(Math.round(fy), 1, h - 2), i = (y * w + x) * 4;
      if (wide[i + 3] < 0.02) continue;
      if (layer) {
        let gap = 0;
        for (const o of [i, i + 4, i - 4, i + w * 4, i - w * 4]) gap += Math.abs(ref[o] - out.p[o]) + Math.abs(ref[o + 1] - out.p[o + 1]) + Math.abs(ref[o + 2] - out.p[o + 2]);
        if (gap / 15 < threshold * (1.9 - 1.4 * detail(x / s, y / s)) * (0.6 + k * 0.8)) continue;
      }
      const xx = J[i], yy = J[i + 1], xy = J[i + 2], strength = Math.hypot(xx - yy, 2 * xy) / (xx + yy + 2e-5);
      const own = 0.5 * Math.atan2(2 * xy, xx - yy) + Math.PI / 2;
      const angle = (strength > 0.3 ? own : flow(x / s, y / s)) + (r() - 0.5) * (0.7 - strength * 0.45);
      const cos = Math.cos(angle), sin = Math.sin(angle), max = (wid * length * (0.55 + r() * 0.7) * s) / 2, reach = [0, 0];
      for (const side of [0, 1]) for (let d = 2; d < max; d += 2) {
        const qx = Math.round(x + cos * d * (side ? 1 : -1)), qy = Math.round(y + sin * d * (side ? 1 : -1));
        if (qx < 0 || qy < 0 || qx >= w || qy >= h) break;
        const o = (qy * w + qx) * 4;
        if (Math.abs(ref[o] - ref[i]) + Math.abs(ref[o + 1] - ref[i + 1]) + Math.abs(ref[o + 2] - ref[i + 2]) > 0.17) break;
        reach[side] = d;
      }
      const len = Math.max(wid * 1.25 * s, reach[0] + reach[1] + wid * 0.5 * s), mid = (reach[1] - reach[0]) / 2;
      const lift = 1 + (r() - 0.5) * 2 * jitter, warm = (r() - 0.5) * jitter * 0.7;
      const color = [ref[i] * lift + warm, ref[i + 1] * lift, ref[i + 2] * lift - warm].map((v) => clamp(v));
      dab(out, pick(r, tips.bristle), (x + cos * mid) / s, (y + sin * mid) / s, len / s, wid * (0.75 + r() * 0.5), r() < 0.5 ? angle : angle + Math.PI, color, 0.86, (r() - 0.5) * 0.16, relief);
    }
  });
  // Ridges of paint catch the light from the upper right; the outline turns brushy
  const f = noise(seed + 71), p = out.p;
  const done = new Float32Array(p.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x, i = j * 4, left = relief[y * w + Math.max(0, x - 1)], right = relief[y * w + Math.min(w - 1, x + 1)];
    const above = relief[Math.max(0, y - 1) * w + x], below = relief[Math.min(h - 1, y + 1) * w + x];
    const m = 1 + clamp((left + below - right - above) / 2, -0.35, 0.35) * impasto;
    let a = src.p[i + 3];
    if (ragged) {
      const ox = Math.round((f(x / s / 7, y / s / 7) - 0.5) * 2 * ragged * s), oy = Math.round((f(x / s / 7 + 90, y / s / 7) - 0.5) * 2 * ragged * s);
      a = 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) a += src.p[(clamp(y + oy + dy, 0, h - 1) * w + clamp(x + ox + dx, 0, w - 1)) * 4 + 3] / 5;
    }
    for (let k = 0; k < 3; k++) done[i + k] = clamp(p[i + k] * m) * a;
    done[i + 3] = a;
  }
  return { w, h, s, p: done };
}

// ---------- solid things ----------
/** Sunlight, shade and corners for a height map. Heights are in world units. */
export function lightRelief(H, w, h, s, { light = [0.6, -0.56, 0.57], ao = 14, cast = 26, castLength = 90 } = {}) {
  const size = w * h, nx = new Float32Array(size), ny = new Float32Array(size), nz = new Float32Array(size), sun = new Float32Array(size);
  const soft = blurField(H, w, h, ao * s), corner = new Float32Array(size), flat = Math.hypot(light[0], light[1]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x, l = x ? j - 1 : j, r = x < w - 1 ? j + 1 : j, u = y ? j - w : j, d = y < h - 1 ? j + w : j;
    const gx = clamp((H[r] - H[l]) * s * 0.5, -4, 4), gy = clamp((H[d] - H[u]) * s * 0.5, -4, 4), len = 1 / Math.hypot(gx, gy, 1);
    nx[j] = -gx * len; ny[j] = -gy * len; nz[j] = len;
    corner[j] = clamp(1 + (H[j] - soft[j]) / (ao * 0.9), 0.12, 1.25);
    let block = 0;
    if (cast) for (let i = 1; i <= cast; i++) {
      const t = (i / cast) ** 1.4 * castLength, qx = Math.round(x + (light[0] / flat) * t * s), qy = Math.round(y + (light[1] / flat) * t * s);
      if (qx >= w || qy < 0 || qx < 0 || qy >= h) break;
      const above = H[qy * w + qx] - (H[j] + 1.5 + (t * light[2]) / flat);
      if (above > 0) block = Math.max(block, clamp(above / (3 + t * 0.12)));
    }
    sun[j] = Math.max(0, nx[j] * light[0] + ny[j] * light[1] + nz[j] * light[2]) * (1 - block);
  }
  return { nx, ny, nz, sun, corner };
}
/** Adds one chiselled stone to a height map H, and writes its number into `ids`. */
export function addRock(H, ids, w, h, s, { x, y, rx, ry, turn = 0, z = 0, tall, id, seed }) {
  const r = rng(seed), f = noise(seed + 5), cos = Math.cos(turn), sin = Math.sin(turn), up = tall ?? Math.min(rx, ry) * 0.62;
  const sides = 8 + Math.floor(r() * 3), planes = [];
  for (let i = 0; i < sides; i++) { const a = ((i + (r() - 0.5) * 0.7) / sides) * Math.PI * 2; planes.push([Math.cos(a), Math.sin(a), 0.84 + r() * 0.2, 1.1 + r() * 2.4]); }
  for (let i = 0; i < 4; i++) { const a = r() * Math.PI * 2, t = 0.15 + r() * 0.4; planes.push([Math.cos(a) * t, Math.sin(a) * t, 0.8 + r() * 0.16, 1]); }
  const big = Math.max(rx, ry) * 1.25, x0 = Math.max(0, Math.floor((x - big) * s)), x1 = Math.min(w, Math.ceil((x + big) * s)), y0 = Math.max(0, Math.floor((y - big) * s)), y1 = Math.min(h, Math.ceil((y + big) * s));
  for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
    const wx = px / s - x, wy = py / s - y;
    let u = (wx * cos + wy * sin) / rx, v = (wy * cos - wx * sin) / ry;
    if (u * u + v * v > 1.6) continue;
    u += (f(wx / 22 + 50, wy / 22 + 50) - 0.5) * 0.2; v += (f(wx / 22 + 90, wy / 22 + 20) - 0.5) * 0.2;
    let sum = 0;
    for (const [dx, dy, e, k] of planes) { const q = (e - u * dx - v * dy) * k; if (q <= 0) { sum = Infinity; break; } sum += 1 / (q * q * q * q * q * q); }
    if (sum === Infinity) continue;
    const top = z + up * sum ** (-1 / 6), j = py * w + px;
    if (top > H[j]) { H[j] = top; ids[j] = id; }
  }
}
/**
 * A rounded mass of leaves painted dark to light. `leaves` is a ramp of colors
 * from deep shade to full sun; `light` points towards the sun.
 */
export function foliage(c, r, { x, y, rx, ry, leaves, size = 9, density = 1, light = [0.6, -0.62, 0.5], sun = 1, puffs = 9 }) {
  const parts = Array.from({ length: puffs }, (_, i) => {
    const a = i * 2.4 + r(), d = Math.sqrt((i + 0.3) / puffs) * 0.8;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, z: Math.sqrt(1 - d * d), k: 0.2 + r() ** 1.5 * 0.34 + (1 - d) * 0.14 };
  }).sort((a, b) => a.z - b.z + (b.y - a.y) * 0.5);
  for (const q of parts) {
    const count = Math.round(((q.k * rx * q.k * ry * 4) / (size * size)) * 5.5 * density), dabs = [];
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2, stray = r() < 0.13, d = stray ? 1 + r() ** 2 * 0.45 : Math.sqrt(r()), px = Math.cos(a) * d, py = Math.sin(a) * d, pz = Math.sqrt(Math.max(0, 1 - d * d));
      const own = px * light[0] + py * light[1] + pz * light[2] * 0.7, whole = q.x * light[0] + q.y * light[1] + q.z * light[2] * 0.5;
      dabs.push([px, py, clamp(0.3 + own * 0.36 + whole * 0.32 + (r() - 0.5) * 0.26) * sun, r(), r()]);
    }
    dabs.sort((a, b) => a[2] - b[2] + (a[3] - b[3]) * 0.16);
    for (const [px, py, lit, k, m] of dabs) {
      const z = size * (0.7 + k * 0.8) * (1.15 - lit * 0.3), edge = 1 + (m - 0.5) * 0.16;
      dab(c, pick(r, tips.leaf), x + (q.x + px * q.k * edge) * rx, y + (q.y + py * q.k * edge) * ry, z * 1.7, z * 0.85, Math.PI * 0.35 + px * 0.8 + (m - 0.5) * 3.4, leaves(lit), 0.9, (k - 0.5) * 0.3);
    }
  }
}

// ---------- rounded cut-outs: characters, clothes, props ----------
/** Distance to the nearest see-through pixel, in world units, for a coverage field from 0 to 1. */
export function insideDistance(mask, w, h, s) {
  const far = 1e9, d = new Float64Array(w * h), line = Math.max(w, h), v = new Int32Array(line), z = new Float64Array(line + 1), f = new Float64Array(line);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] > 0.5 ? far : 0;
  const pass = (count, start, step) => {
    for (let i = 0; i < count; i++) f[i] = d[start + i * step];
    let k = 0;
    v[0] = 0; z[0] = -far; z[1] = far;
    for (let q = 1; q < count; q++) {
      let m;
      do { m = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (m <= z[k] && --k >= 0);
      k++; v[k] = q; z[k] = m; z[k + 1] = far;
    }
    k = 0;
    for (let q = 0; q < count; q++) { while (z[k + 1] < q) k++; d[start + q * step] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < w; x++) pass(h, x, w);
  for (let y = 0; y < h; y++) pass(w, y * w, 1);
  return Float32Array.from(d, (q) => Math.min(Math.sqrt(q), 1e4) / s);
}
/** A smooth line through a few points. */
export function curve(points, steps = 8) {
  const out = [], at = (i) => points[clamp(i, 0, points.length - 1)];
  for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < steps; k++) {
    const t = k / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  return [...out, points[points.length - 1]];
}
/**
 * Visits every pixel of a round tube along a line, for curls, folds and stems.
 * half(u) is half the thickness. visit(index, u, v, cover, nx, ny): u runs along the tube
 * from 0 to 1, v across it from 0 to 1, and (nx, ny) points from its middle to its side.
 */
export function eachOnTube(c, pts, half, visit) {
  const { w, h, s } = c, sums = [0];
  for (let i = 1; i < pts.length; i++) sums.push(sums[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = sums[sums.length - 1] || 1, wide = Math.max(...[0, 0.2, 0.4, 0.6, 0.8, 1].map(half)) * 1.1 + 1 / s;
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x0 = Math.max(0, Math.floor((Math.min(...xs) - wide) * s)), x1 = Math.min(w, Math.ceil((Math.max(...xs) + wide) * s));
  const y0 = Math.max(0, Math.floor((Math.min(...ys) - wide) * s)), y1 = Math.min(h, Math.ceil((Math.max(...ys) + wide) * s)), bw = x1 - x0, bh = y1 - y0;
  if (bw <= 0 || bh <= 0) return;
  const best = new Float32Array(bw * bh).fill(9), info = new Float32Array(bw * bh * 4);
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, len = sums[i] - sums[i - 1], sq = len * len || 1;
    const left = Math.max(x0, Math.floor((Math.min(ax, ax + bx) - wide) * s)), right = Math.min(x1, Math.ceil((Math.max(ax, ax + bx) + wide) * s));
    const top = Math.max(y0, Math.floor((Math.min(ay, ay + by) - wide) * s)), low = Math.min(y1, Math.ceil((Math.max(ay, ay + by) + wide) * s));
    for (let y = top; y < low; y++) for (let x = left; x < right; x++) {
      const px = (x + 0.5) / s - ax, py = (y + 0.5) / s - ay, t = clamp((px * bx + py * by) / sq), dx = px - bx * t, dy = py - by * t;
      const dist = Math.hypot(dx, dy), u = (sums[i - 1] + t * len) / total, hw = Math.max(0.05, half(u)), v = dist / hw, j = (y - y0) * bw + x - x0;
      if (v >= best[j] || dist > hw + 0.6 / s) continue;
      best[j] = v; info[j * 4] = u; info[j * 4 + 1] = clamp((hw - dist) * s + 0.5); info[j * 4 + 2] = dx / (dist || 1); info[j * 4 + 3] = dy / (dist || 1);
    }
  }
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const j = y * bw + x, k = j * 4;
    if (info[k + 1] > 0.003) visit((y + y0) * w + x + x0, info[k], Math.min(1, best[j]), info[k + 1], info[k + 2], info[k + 3]);
  }
}
/** Lays one color over one pixel. */
export const touch = (c, index, color, a) => {
  const i = index * 4, q = 1 - a;
  for (let k = 0; k < 3; k++) c.p[i + k] = clamp(color[k]) * a + c.p[i + k] * q;
  c.p[i + 3] = a + c.p[i + 3] * q;
};
