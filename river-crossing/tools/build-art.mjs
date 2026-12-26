// Paints PLACEHOLDER art as layered images, in the same shape real art should
// be delivered: background layers plus cut-out character parts.
// Usage: node tools/build-art.mjs [name-filter]
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const out = path.join(import.meta.dirname, '../assets/art');
const only = process.argv[2];
const W = 2000, H = 1100; // world size, see src/scene/world.ts

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (v) => Math.round(v * 10) / 10;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
};

const defs = `
<filter id="brush" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="fur" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.22 0.12" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
${[2, 4, 8, 16, 40].map((b) => `<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}`;

const svg = (w, h, body, extra = '') =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}${extra}</defs>${body}</svg>`);
const lin = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops, dir = 'cx="0.4" cy="0.3" r="0.75"') =>
  `<radialGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

// ---------- foliage ----------
/** A clump of leaves, dark at the bottom, sunlit at the top right. */
function clump(r, cx, cy, rx, ry, [dark, mid, light], count, size) {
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
function tree(r, x, base, h, greens, bark) {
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
function grass(r, count, area, colors, len, inside = () => true) {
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
const flower = (x, y, s, petal, heart) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"><path d="M0,0 q-2,14 1,26" stroke="#4d7440" stroke-width="2.6" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6.5" rx="4.4" ry="6.6" fill="${petal}" transform="rotate(${a})"/>`).join('')}<circle r="3.6" fill="${heart}"/></g>`;

// ---------- landscape ----------
const riverPath = 'M955,425 C930,480 900,520 860,570 C800,640 770,700 735,770 C700,850 660,960 630,1110 L1390,1110 C1355,960 1310,850 1255,770 C1200,695 1160,645 1110,575 C1075,520 1050,480 1040,425 Z';
const edge = (y) => {
  const t = Math.max(0, (y - 425) / 685);
  return [955 - 325 * t ** 0.93 - 28 * Math.sin(t * Math.PI), 1040 + 350 * t ** 0.93 + 28 * Math.sin(t * Math.PI)];
};
const onLand = (x, y) => { const [a, b] = edge(y); return x < a - 14 || x > b + 14; };

function far() {
  const r = rng(11);
  let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="1230" cy="300" r="520" fill="url(#sun)"/>`;
  for (let i = 0; i < 9; i++) {
    const x = r() * W, y = 60 + r() * 170;
    s += `<g filter="url(#b16)" opacity="0.6">${Array.from({ length: 5 }, () => `<ellipse cx="${n(x + r() * 190 - 95)}" cy="${n(y + r() * 26)}" rx="${n(50 + r() * 70)}" ry="${n(12 + r() * 16)}" fill="#fff3da"/>`).join('')}</g>`;
  }
  const ridges = [['#b9cfbe', 330, 38, 70, 8], ['#93b79f', 372, 34, 80, 4], ['#6d9c7d', 408, 26, 95, 2]];
  for (const [c, base, amp, size, blur] of ridges) {
    let trees = '';
    for (let x = -40; x < W + 60; x += 13 + r() * 17) {
      const y = base + Math.sin(x / 170 + base) * amp * 0.6 + Math.sin(x / 61) * amp * 0.25;
      const h = size * (0.6 + r() * 0.7), shade = mix(c, '#fbe6b4', Math.max(0, 0.42 - Math.abs(x - 1230) / 1000) + r() * 0.1);
      trees += r() < 0.45
        ? `<path d="M${n(x)},${n(y - h * 1.25)} L${n(x - h * 0.26)},${n(y + 30)} L${n(x + h * 0.26)},${n(y + 30)} Z" fill="${shade}"/>`
        : `<ellipse cx="${n(x)}" cy="${n(y - h * 0.35)}" rx="${n(h * 0.4)}" ry="${n(h * 0.55)}" fill="${shade}"/>`;
    }
    s += `<g filter="url(#b${blur})"><g filter="url(#rough)">${trees}<rect y="${base + 5}" width="${W}" height="500" fill="${c}"/></g></g>`;
    s += `<rect y="${base - 30}" width="${W}" height="120" fill="url(#mist)"/>`;
  }
  let rays = '';
  for (const [a, w] of [[18, 60], [34, 34], [48, 80], [66, 40], [-12, 50], [-30, 36]]) {
    rays += `<path d="M1230,180 l${-w / 2},900 l${w * 2},0 Z" transform="rotate(${a} 1230 180)" fill="url(#ray)"/>`;
  }
  return svg(W, H, s + `<g filter="url(#b16)">${rays}</g>`,
    lin('sky', [[0, '#7fb6bd'], [0.18, '#a9cfc6'], [0.33, '#f3deaa'], [0.42, '#fbe3ae']]) +
    rad('sun', [[0, '#fffbe6', 0.95], [0.18, '#fff0c0', 0.7], [1, '#fff0c0', 0]], 'cx="0.5" cy="0.5" r="0.5"') +
    lin('mist', [[0, '#fff2d0', 0], [0.6, '#fff2d0', 0.5], [1, '#fff2d0', 0]]) +
    lin('ray', [[0, '#fff6d2', 0.32], [1, '#fff6d2', 0]]));
}

function land() {
  const r = rng(23);
  let s = `<rect x="-20" y="428" width="${W + 40}" height="${H}" fill="url(#ground)"/>`;
  // Sunlit and shaded patches
  for (let i = 0; i < 70; i++) {
    const y = 440 + r() ** 1.3 * 640, k = (y - 400) / 600;
    s += `<ellipse cx="${n(r() * W)}" cy="${n(y)}" rx="${n(60 + k * 190 * r())}" ry="${n(5 + k * 26)}" fill="${r() < 0.5 ? '#d3d678' : '#456b3a'}" opacity="0.2" filter="url(#b8)"/>`;
  }
  // Soft hedge along the horizon, so meadow and forest melt together
  for (let x = -20; x < W + 40; x += 30 + r() * 34) {
    const z = 13 + r() * 20;
    if (x + z < 940 || x - z > 1056) s += clump(r, x, 432 - z * 0.25, z * 1.7, z * 0.8, ['#6f9c74', '#93b77c', '#dfe0a0'], 34, z * 0.2);
  }
  s += `<rect x="-20" y="396" width="${W + 40}" height="80" fill="url(#haze)"/>`;
  // Path the friends walk along
  s += `<g filter="url(#b4)"><path d="M-20,705 C300,690 560,716 640,712 C700,700 735,660 815,618 L845,640 C780,690 740,752 660,762 C500,776 260,752 -20,770 Z" fill="#c9ad78" opacity="0.85"/><path d="M2020,700 C1760,690 1480,716 1390,712 C1310,700 1250,660 1165,618 L1140,640 C1200,690 1260,752 1360,762 C1500,776 1760,752 2020,770 Z" fill="#c9ad78" opacity="0.85"/></g>`;
  s += grass(r, 5200, [-10, 440, W + 20, 660], ['#3f6d38', '#a9bd57'], 26, (x, y) => onLand(x, y) && !(y > 700 && y < 768 && r() < 0.86));
  const g1 = ['#24482f', '#4d7f3f', '#c3c75f'], g2 = ['#1f4436', '#3f7a4c', '#a8c565'], bark = ['#4a3627', '#a8835a'];
  s += tree(r, 640, 492, 250, ['#4a7552', '#7aa562', '#dcd987'], ['#6e5a45', '#a98d6a']);
  s += tree(r, 1420, 495, 270, ['#4a7552', '#7aa562', '#e2dc88'], ['#6e5a45', '#a98d6a']);
  s += tree(r, 1660, 545, 420, g1, bark) + tree(r, 380, 548, 440, g2, bark);
  s += tree(r, 110, 640, 720, g1, bark) + tree(r, 1905, 640, 740, g2, bark);
  for (const [x, y, z] of [[250, 600, 62], [500, 520, 38], [1530, 560, 52], [1780, 625, 74], [20, 690, 90], [1995, 690, 90]]) {
    s += `<ellipse cx="${x}" cy="${y + z * 0.5}" rx="${z * 1.4}" ry="${z * 0.24}" fill="#26422b" opacity="0.4" filter="url(#b8)"/>` + clump(r, x, y, z * 1.3, z * 0.72, g1, 190, z * 0.11);
  }
  // Flowers that have lost their glow: soft greys and mauves
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = 590 + r() * 480;
    if (onLand(x, y) && (y < 690 || y > 790)) s += flower(x, y, 0.5 + (y - 560) / 420, r() < 0.5 ? '#c3bccb' : '#d3cfc6', '#a59a86');
  }
  // Banks: wet earth, then stones, then overhanging grass
  let bank = '', rocks = '', tufts = '';
  for (const side of [0, 1]) {
    const pts = [];
    for (let y = 430; y <= 1110; y += 12) pts.push([edge(y)[side], y]);
    bank += `<path d="M${pts.map((p) => p.map(n).join(',')).join(' L')}" stroke="#4b3a28" stroke-width="26" fill="none" opacity="0.75"/>`;
    for (const [x, y] of pts) {
      const k = (y - 400) / 700, out = side ? 1 : -1;
      if (r() < 0.62) {
        const z = (7 + r() * 17) * (0.35 + k * 1.3), cx = x + out * r() * 12 * k, c = mix('#77766a', '#a59b86', r());
        rocks += `<ellipse cx="${n(cx)}" cy="${n(y + 3)}" rx="${n(z * 1.15)}" ry="${n(z * 0.72)}" fill="#3a3a30"/><ellipse cx="${n(cx)}" cy="${n(y)}" rx="${n(z)}" ry="${n(z * 0.62)}" fill="${c}"/><ellipse cx="${n(cx + z * 0.22)}" cy="${n(y - z * 0.22)}" rx="${n(z * 0.55)}" ry="${n(z * 0.25)}" fill="#ddd3b3" opacity="0.65"/>`;
      }
      for (let i = 0; i < 5; i++) {
        const l = (14 + r() * 20) * (0.4 + k), tx = x + out * (14 + r() * 24) * (0.4 + k);
        tufts += `<path d="M${n(tx)},${n(y + 5)} q${n(-out * l * 0.2)},${n(-l)} ${n(-out * l * (0.3 + r() * 0.5))},${n(-l * 0.8)}" stroke="${mix('#3b6a37', '#b1c25d', r())}" stroke-width="${n(1.4 + k * 2.4)}" fill="none" stroke-linecap="round"/>`;
      }
    }
  }
  const hole = `<mask id="hole"><rect width="${W}" height="${H}" fill="#fff"/><path d="${riverPath}" fill="#000" filter="url(#rough)"/></mask>`;
  return svg(W, H, `<g mask="url(#hole)">${s}</g><g filter="url(#rough)">${bank}</g>${rocks}${tufts}`,
    hole + lin('haze', [[0, '#fbeabc', 0], [0.5, '#fbeabc', 0.42], [1, '#fbeabc', 0]]) + lin('ground', [[0, '#b7c877'], [0.18, '#8fae58'], [0.5, '#6d9448'], [1, '#3f6936']]));
}

function foreground() {
  const r = rng(5);
  let s = '';
  for (const [x, y, z, o] of [[-10, 40, 190, 1], [200, -30, 130, 1], [2010, 30, 200, 1], [1800, -40, 130, 1], [1990, 1010, 190, 1], [0, 1030, 190, 1]]) {
    s += clump(r, x, y, z * 1.25, z * 0.7, ['#16301f', '#2b5631', '#7c9b48'], 200, z * 0.12);
  }
  return svg(W, H, `<g filter="url(#b4)">${s}</g>`);
}

// ---------- bridge ----------
const deckY = (x) => 622 - 48 * Math.sin(((x - 770) / 430) * Math.PI);
function bridgeBack() {
  const r = rng(31);
  let s = `<path d="M790,650 Q985,585 1180,650 L1180,672 Q985,612 790,672 Z" fill="#1d3436" opacity="0.4" filter="url(#b4)"/>`;
  s += rail(r, -24, 0.9);
  for (let i = 0; i < 22; i++) {
    const x = 770 + i * 19.6, y = deckY(x + 9), c = mix('#8d6540', '#c79a64', r());
    s += `<g transform="rotate(${n((deckY(x + 19) - deckY(x)) * 2.2)} ${n(x + 9)} ${n(y)})"><path d="M${n(x + 5)},${n(y - 18)} l17,0 l-5,34 l-17,0 Z" fill="${c}" stroke="#4c3420" stroke-width="1.6"/><path d="M${n(x + 9)},${n(y - 14)} l-3,26 M${n(x + 15)},${n(y - 15)} l-3,26" stroke="#5f4329" stroke-width="1" opacity="0.6"/><path d="M${n(x)},${n(y + 16)} l17,0 l0,9 l-17,0 Z" fill="${mix(c, '#2c1c10', 0.5)}"/></g>`;
  }
  return svg(W, H, `<g filter="url(#rough)">${s}</g>`);
}
function rail(r, dy, k) {
  let s = '';
  const xs = [782, 884, 985, 1086, 1188];
  for (let i = 0; i < xs.length - 1; i++) for (const lift of [52, 28]) {
    const [a, b] = [xs[i], xs[i + 1]], [ya, yb] = [deckY(a) + dy - lift * k, deckY(b) + dy - lift * k];
    const d = `M${a},${n(ya)} Q${(a + b) / 2},${n((ya + yb) / 2 + 13)} ${b},${n(yb)}`;
    s += `<path d="${d}" stroke="#5b4327" stroke-width="7" fill="none"/><path d="${d}" stroke="#d0ab73" stroke-width="3.4" fill="none" stroke-dasharray="7 3"/>`;
  }
  for (const x of xs) {
    const y = deckY(x) + dy;
    s += `<path d="M${x - 7},${n(y + 8)} L${x - 6},${n(y - 62 * k)} Q${x},${n(y - 70 * k)} ${x + 6},${n(y - 62 * k)} L${x + 7},${n(y + 8)} Z" fill="#6b4a2d"/><path d="M${x + 2},${n(y + 4)} L${x + 2},${n(y - 60 * k)}" stroke="#c89b66" stroke-width="3.5"/>`;
  }
  return s;
}
const bridgeFront = () => svg(W, H, `<g filter="url(#rough)">${rail(rng(8), 20, 0.62)}</g>`);

// ---------- characters ----------
const skin = rad('skin', [[0, '#e9b48c'], [0.6, '#cf9068'], [1, '#a9694a']]);
const coat = lin('coat', [[0, '#f4c446'], [0.55, '#e3a62f'], [1, '#b87a1f']], 'x1="0.9" y1="0" x2="0.2" y2="1"');
const boot = lin('boot', [[0, '#c9503f'], [1, '#84291f']]);

function curls(r, count, spread, seedColor = ['#2e1a12', '#54301d', '#9a6238']) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const [x, y, k] = spread(r), z = 9 + r() * 10, lit = Math.max(0, Math.min(1, k + (r() - 0.5) * 0.4));
    s += `<path d="M${n(x - z)},${n(y)} a${n(z)},${n(z)} 0 1 1 ${n(z * 1.5)},${n(z * 0.7)}" stroke="${mix(seedColor[lit < 0.4 ? 0 : 1], seedColor[lit < 0.4 ? 1 : 2], lit < 0.4 ? lit * 2.5 : lit - 0.4)}" stroke-width="${n(5 + r() * 4)}" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
const eye = (x, y, w, h, iris) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fdf8ee"/><circle cx="${x + 2.5}" cy="${y + 1}" r="${h * 0.8}" fill="${iris}"/><circle cx="${x + 2.5}" cy="${y + 1}" r="${h * 0.46}" fill="#1c100b"/><circle cx="${x + 6}" cy="${y - 4}" r="${h * 0.24}" fill="#fff"/><path d="M${x - w - 2},${y - 2} Q${x},${y - h * 1.75} ${x + w + 2},${y - 2}" stroke="#2c1911" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;

const legArt = (x) => `<path d="M${x - 13},452 L${x - 12},560 L${x + 13},560 L${x + 15},452 Z" fill="#40597a"/><path d="M${x + 4},456 L${x + 5},552" stroke="#6d88a8" stroke-width="7" opacity="0.6"/><path d="M${x - 18},540 L${x + 18},540 L${x + 18},584 Q${x + 46},588 ${x + 46},611 Q${x + 46},618 ${x + 38},618 L${x - 16},618 Q${x - 22},618 ${x - 21},606 Z" fill="url(#boot)"/><path d="M${x - 19},540 h38 v9 h-38 Z" fill="#e0705a"/><path d="M${x + 21},594 Q${x + 36},594 ${x + 38},603" stroke="#f0998a" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/><path d="M${x - 21},612 h67" stroke="#4b1712" stroke-width="5"/>`;
const armArt = (x) => `<path d="M${x - 17},322 Q${x},300 ${x + 17},322 L${x + 20},420 Q${x},432 ${x - 18},420 Z" fill="url(#coat)" stroke="#a86d1b" stroke-width="1.5"/><path d="M${x + 8},326 L${x + 11},412" stroke="#ffe08a" stroke-width="6" opacity="0.5" stroke-linecap="round"/><path d="M${x - 18},408 Q${x},420 ${x + 20},408" stroke="#a86d1b" stroke-width="3" fill="none"/><path d="M${x - 11},424 Q${x - 14},452 ${x},456 Q${x + 15},454 ${x + 13},424 Z" fill="url(#skin)"/><path d="M${x + 10},430 q9,6 5,16" stroke="#c98a63" stroke-width="7" stroke-linecap="round" fill="none"/>`;

const mia = {
  size: [400, 640], defs: skin + coat + boot + rad('cheek', [[0, '#d9644e', 0.5], [1, '#d9644e', 0]], 'cx="0.5" cy="0.5" r="0.5"'),
  parts: {
    legBack: legArt(172), legFront: legArt(218), armBack: armArt(150), armFront: armArt(252),
    body: `<path d="M158,298 Q200,282 242,298 C262,330 276,420 292,486 Q200,512 112,486 C126,420 138,330 158,298 Z" fill="url(#coat)" stroke="#a86d1b" stroke-width="1.5"/><path d="M206,300 C210,370 212,440 212,500" stroke="#a86d1b" stroke-width="3" fill="none"/>${[340, 388, 436].map((y) => `<circle cx="222" cy="${y}" r="6.5" fill="#7a4a24"/><circle cx="224" cy="${y - 2}" r="2.2" fill="#d8a070"/>`).join('')}<path d="M236,310 C254,360 266,420 276,480" stroke="#ffe08a" stroke-width="13" opacity="0.38" fill="none" filter="url(#b4)"/><path d="M130,470 C138,410 146,360 160,316" stroke="#8a5512" stroke-width="16" opacity="0.3" fill="none" filter="url(#b4)"/><path d="M238,428 h34 l5,34 q-20,8 -36,2 Z" fill="#d99a2a" stroke="#a86d1b" stroke-width="2"/><path d="M150,300 Q200,336 250,300 Q246,276 200,276 Q154,276 150,300 Z" fill="#5a86a0"/><path d="M160,302 Q204,324 242,300" stroke="#8db4c6" stroke-width="5" fill="none"/>`,
    head: (() => {
      const r = rng(77);
      const back = curls(r, 210, (q) => { const a = q() * 6.283, d = Math.sqrt(q()); return [196 + Math.cos(a) * d * 108, 168 + Math.sin(a) * d * 106, 0.45 - Math.sin(a) * d * 0.35 + Math.cos(a) * d * 0.2]; });
      const fringe = curls(r, 70, (q) => { const a = Math.PI * (1.02 + q() * 0.96); return [204 + Math.cos(a) * (74 + q() * 26), 172 + Math.sin(a) * (66 + q() * 34), 0.75 - Math.cos(a) * -0.2]; });
      return `<ellipse cx="196" cy="168" rx="104" ry="102" fill="#2e1a12"/>${back}<path d="M184,250 L184,294 Q202,306 220,294 L220,250 Z" fill="#a9694a"/><path d="M134,172 C134,112 172,96 206,96 C250,96 276,124 276,174 C276,222 244,262 208,262 C170,262 134,226 134,172 Z" fill="url(#skin)"/><circle cx="160" cy="212" r="26" fill="url(#cheek)"/><circle cx="252" cy="212" r="24" fill="url(#cheek)"/><path d="M214,190 Q228,206 214,210" stroke="#a5613f" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="217" cy="197" rx="5" ry="4" fill="#f3c7a2" opacity="0.7"/>${eye(178, 180, 14, 13, '#6b4021')}${eye(242, 180, 13, 13, '#6b4021')}<path d="M160,152 Q176,142 194,150 M228,150 Q244,142 258,153" stroke="#3a2015" stroke-width="5" fill="none" stroke-linecap="round"/>${fringe}<path d="M116,120 q-26,-26 -4,-34 q18,-2 14,24 q22,-20 30,-2 q2,20 -28,18 Z" fill="#d9574a"/><circle cx="126" cy="112" r="7" fill="#a83a30"/>`;
    })(),
    lids: `<path d="M161,181 Q178,158 195,181 Q178,197 161,181 Z M226,181 Q242,158 258,181 Q242,197 226,181 Z" fill="#cf9068"/><path d="M162,183 Q178,196 194,183 M227,183 Q242,196 257,183" stroke="#2c1911" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    smile: `<path d="M186,228 Q210,246 234,226" stroke="#8a3d2f" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    mouth: `<path d="M188,226 Q211,232 233,225 Q230,252 211,252 Q192,252 188,226 Z" fill="#6d2320"/><path d="M193,228 Q211,233 228,228 L226,234 Q211,238 195,234 Z" fill="#fff"/><ellipse cx="211" cy="246" rx="11" ry="5" fill="#d8665c"/>`,
  },
};

const furGrad = rad('furg', [[0, '#e3c39a'], [0.55, '#bd9164'], [1, '#825a38']]) + rad('cream', [[0, '#fffaf0'], [1, '#e6d2b2']]) + rad('blush', [[0, '#e08a7a', 0.5], [1, '#e08a7a', 0]], 'cx="0.5" cy="0.5" r="0.5"');
const furMarks = (seed, count, [x, y, w, h]) => {
  const r = rng(seed);
  return Array.from({ length: count }, () => { const px = x + r() * w, py = y + r() * h; return `<path d="M${n(px)},${n(py)} q2,5 ${n(r() * 5 - 2)},11" stroke="${r() < 0.5 ? '#f0d6ae' : '#8d6340'}" stroke-width="1.6" opacity="0.5" fill="none" stroke-linecap="round"/>`; }).join('');
};
const ear = (x, tilt) => `<g transform="rotate(${tilt} ${x} 130)"><path d="M${x - 17},134 C${x - 34},70 ${x - 22},14 ${x},8 C${x + 23},14 ${x + 33},70 ${x + 17},134 Z" fill="url(#furg)" filter="url(#fur)"/><path d="M${x - 8},126 C${x - 18},76 ${x - 12},36 ${x},28 C${x + 13},36 ${x + 19},76 ${x + 9},126 Z" fill="#e2a592" opacity="0.9"/></g>`;
const paw = (x) => `<g filter="url(#fur)"><path d="M${x - 15},252 Q${x},238 ${x + 15},252 L${x + 14},318 Q${x},336 ${x - 14},318 Z" fill="url(#furg)"/></g><ellipse cx="${x}" cy="318" rx="13" ry="12" fill="url(#cream)"/>`;
const foot = (x) => `<g filter="url(#fur)"><ellipse cx="${x - 4}" cy="362" rx="25" ry="28" fill="url(#furg)"/></g><path d="M${x - 26},396 Q${x - 28},372 ${x + 6},374 Q${x + 42},376 ${x + 42},396 Q${x + 42},402 ${x + 34},402 L${x - 18},402 Q${x - 26},402 ${x - 26},396 Z" fill="url(#cream)"/><path d="M${x + 20},388 v10 M${x + 30},389 v9" stroke="#b89a78" stroke-width="2.4" stroke-linecap="round"/>`;
const oliver = {
  size: [300, 420], defs: furGrad,
  parts: {
    earBack: ear(126, -12), earFront: ear(178, 10), legBack: foot(122), legFront: foot(170), armBack: paw(102), armFront: paw(200),
    body: `<ellipse cx="82" cy="342" rx="22" ry="20" fill="#fff6e6" filter="url(#fur)"/><g filter="url(#fur)"><path d="M112,236 Q150,222 190,236 C216,276 218,352 192,378 Q150,392 110,378 C82,352 86,276 112,236 Z" fill="url(#furg)"/></g>${furMarks(4, 60, [98, 260, 40, 100])}<ellipse cx="164" cy="318" rx="33" ry="48" fill="url(#cream)" filter="url(#fur)"/><path d="M108,232 Q150,262 196,232 L198,252 Q150,284 106,252 Z" fill="#3f7f86"/><path d="M110,240 Q150,268 196,240" stroke="#7cb8b6" stroke-width="4" fill="none"/><path d="M178,256 l24,46 l-20,8 l-18,-44 Z" fill="#367077"/><path d="M190,296 l-20,8" stroke="#e8cf8a" stroke-width="4"/>`,
    head: `<g filter="url(#fur)"><path d="M76,178 C74,128 110,102 150,102 C196,102 230,130 228,180 C226,224 192,246 154,246 C110,246 78,222 76,178 Z" fill="url(#furg)"/></g>${furMarks(9, 70, [90, 118, 60, 80])}<g filter="url(#rough)"><ellipse cx="172" cy="208" rx="41" ry="30" fill="url(#cream)"/></g><circle cx="110" cy="206" r="19" fill="url(#blush)"/>${eye(130, 170, 15, 16, '#4a2c18')}${eye(196, 170, 14, 16, '#4a2c18')}<path d="M164,192 Q174,186 184,192 Q182,203 174,205 Q166,203 164,192 Z" fill="#b5594f"/><ellipse cx="172" cy="193" rx="4" ry="2" fill="#f0b0a4"/><path d="M146,208 l-34,-5 M146,214 l-33,5 M202,208 l30,-6 M202,214 l30,4" stroke="#f6ead4" stroke-width="2" stroke-linecap="round"/>`,
    lids: `<path d="M112,171 Q130,146 148,171 Q130,192 112,171 Z M179,171 Q196,146 213,171 Q196,192 179,171 Z" fill="#c69a6c"/><path d="M114,174 Q130,188 146,174 M181,174 Q196,188 211,174" stroke="#2c1911" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    smile: `<path d="M174,206 v7 M156,214 Q165,224 174,213 Q183,224 193,214" stroke="#7a4236" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
    mouth: `<path d="M158,213 Q174,218 190,213 Q189,236 174,236 Q160,236 158,213 Z" fill="#6d2320"/><path d="M168,214 h12 v8 h-12 Z" fill="#fff"/><ellipse cx="174" cy="231" rx="8" ry="4" fill="#d8665c"/>`,
  },
};

const shell = rad('shell', [[0, '#b9a45a'], [0.5, '#7f7a3c'], [1, '#454a26']]) + rad('tskin', [[0, '#b5cf86'], [0.6, '#7ea35d'], [1, '#4c7345']]);
const tilly = {
  size: [320, 240], defs: shell,
  parts: {
    body: `<path d="M34,176 C34,84 92,44 146,44 C206,44 250,92 250,176 Q142,204 34,176 Z" fill="url(#shell)"/>${['M142,58 L176,86 L166,126 L120,126 L108,86 Z', 'M98,88 L110,128 L82,158 L48,150 Q52,112 98,88 Z', 'M186,86 L176,128 L202,158 L238,152 Q232,110 186,86 Z', 'M118,136 L168,136 L192,166 Q144,184 92,166 Z'].map((d, i) => `<path d="${d}" fill="${['#a59850', '#7d7a40', '#918a49', '#6c6e38'][i]}" stroke="#3f4322" stroke-width="4" stroke-linejoin="round"/>`).join('')}<path d="M34,174 Q142,206 250,174 Q250,192 238,194 Q142,214 44,194 Q32,190 34,174 Z" fill="#d9c98a"/><path d="M116,60 Q146,46 176,62" stroke="#f3e6a6" stroke-width="7" opacity="0.6" fill="none" stroke-linecap="round" filter="url(#b2)"/>`,
    flipper: `<path d="M196,184 Q236,176 262,206 Q256,226 226,220 Q200,214 196,184 Z" fill="url(#tskin)" stroke="#4c7345" stroke-width="2"/><circle cx="222" cy="200" r="4" fill="#567c49"/><circle cx="238" cy="207" r="3" fill="#567c49"/>`,
    head: `<path d="M216,186 Q220,130 236,112 L282,124 Q274,160 254,194 Z" fill="url(#tskin)"/><ellipse cx="262" cy="94" rx="45" ry="41" fill="url(#tskin)"/><circle cx="232" cy="72" r="4.5" fill="#567c49"/><circle cx="244" cy="62" r="3.4" fill="#567c49"/><circle cx="240" cy="112" r="11" fill="#e08a7a" opacity="0.4"/>${eye(256, 86, 11, 12, '#54421d')}${eye(288, 86, 9, 11, '#54421d')}`,
    lids: `<path d="M242,87 Q256,68 270,87 Q256,102 242,87 Z M277,87 Q288,68 299,87 Q288,102 277,87 Z" fill="#8fb26b"/><path d="M244,89 Q256,100 268,89 M279,89 Q288,99 297,89" stroke="#2c1911" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
    smile: `<path d="M260,112 Q276,124 294,110" stroke="#3b5631" stroke-width="4.4" fill="none" stroke-linecap="round"/>`,
    mouth: `<path d="M260,110 Q278,115 294,108 Q294,130 277,130 Q262,130 260,110 Z" fill="#6d2320"/><ellipse cx="278" cy="125" rx="9" ry="4" fill="#d8665c"/>`,
  },
};
const fish = { size: [120, 70], defs: lin('fin', [[0, '#f6a35a'], [1, '#d65f38']]), parts: { body: `<path d="M34,36 L6,14 Q14,36 6,58 Z" fill="#d65f38"/><path d="M28,36 Q58,4 96,20 Q112,28 114,36 Q104,58 76,60 Q46,60 28,36 Z" fill="url(#fin)"/><path d="M54,14 Q66,2 80,14 Z" fill="#d65f38"/><path d="M40,42 Q72,58 104,42" stroke="#ffe3ba" stroke-width="7" opacity="0.7" fill="none" stroke-linecap="round"/><circle cx="96" cy="31" r="6" fill="#fff"/><circle cx="98" cy="31" r="3.4" fill="#22130c"/>` } };

for (const part of ['head', 'lids', 'smile', 'mouth']) mia.parts[part] = `<g transform="translate(0 18)">${mia.parts[part]}</g>`;

// ---------- props and buttons ----------
const symbols = {
  sun: ['#f3b52f', '#fff2b8', `<circle r="17" fill="#fff2b8"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-6,-22 L0,-35 L6,-22 Z" fill="#fff2b8" transform="rotate(${i * 45})"/>`).join('')}`],
  moon: ['#4a78b8', '#e2efff', `<path d="M9,-29 A30,30 0 1 0 27,14 A24,24 0 0 1 9,-29 Z" fill="#e2efff"/>`],
  heart: ['#cf5a6c', '#ffe1e4', `<path d="M0,28 C-44,-2 -26,-32 -8,-26 Q-2,-24 0,-16 Q2,-24 8,-26 C26,-32 44,-2 0,28 Z" fill="#ffe1e4"/>`],
};
const stone = ([c, , mark], flat) => {
  const ky = flat ? 0.5 : 0.84;
  return svg(200, 200, `<g transform="translate(100 ${flat ? 100 : 96})"><g filter="url(#rough)"><ellipse cy="${flat ? 20 : 14}" rx="88" ry="${88 * ky}" fill="#3f4139"/><ellipse rx="88" ry="${84 * ky}" fill="url(#rock)"/></g><ellipse rx="68" ry="${66 * ky}" fill="${c}"/><ellipse rx="68" ry="${66 * ky}" fill="url(#gloss)"/><g transform="scale(1.32 ${1.32 * ky})">${mark}</g></g>`,
    rad('rock', [[0, '#d5cdb6'], [0.6, '#9a9684'], [1, '#5e5f53']]) + rad('gloss', [[0, '#fff', 0.45], [0.6, '#fff', 0], [1, '#000', 0.25]]));
};
const emptyStone = () => svg(200, 200, `<g transform="translate(100 100)"><ellipse rx="86" ry="42" fill="#0f3a42" opacity="0.45" filter="url(#b4)"/><ellipse rx="80" ry="38" fill="none" stroke="#f4fbef" stroke-width="6" stroke-dasharray="17 13" stroke-linecap="round" opacity="0.9"/></g>`);

const button = (mark, base = ['#fffaf0', '#ecd9b0', '#8a6237']) => svg(160, 160, `<circle cx="80" cy="86" r="70" fill="${base[2]}"/><circle cx="80" cy="78" r="70" fill="url(#btn)"/><circle cx="80" cy="78" r="66" fill="none" stroke="#fff" stroke-width="4" opacity="0.7"/><g fill="none" stroke="#3b4a2f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${mark}</g>`, lin('btn', [[0, base[0]], [1, base[1]]]));
const speaker = `<path d="M42,66 h16 l22,-18 v60 l-22,-18 h-16 Z" fill="#3b4a2f"/>`;
const buttons = {
  pause: `<path d="M64,54 v48 M96,54 v48" stroke-width="15"/>`,
  play: `<path d="M66,50 L108,78 L66,106 Z" fill="#3b4a2f"/>`,
  soundOn: speaker + `<path d="M96,62 q12,16 0,32 M110,50 q22,28 0,56"/>`,
  soundOff: speaker + `<path d="M98,64 l24,28 M122,64 l-24,28"/>`,
  textOn: `<path d="M44,50 h72 q8,0 8,8 v32 q0,8 -8,8 h-30 l-14,14 v-14 h-28 q-8,0 -8,-8 v-32 q0,-8 8,-8 Z" stroke-width="8"/><path d="M54,68 h52 M54,82 h34" stroke-width="7"/>`,
  textOff: `<path d="M44,50 h72 q8,0 8,8 v32 q0,8 -8,8 h-30 l-14,14 v-14 h-28 q-8,0 -8,-8 v-32 q0,-8 8,-8 Z" stroke-width="8" opacity="0.45"/><path d="M46,112 L114,44"/>`,
  repeat: speaker.replace('M42', 'M34').replace('fill', 'transform="translate(-4 0)" fill') + `<path d="M92,96 a24,24 0 1 0 -2,-34 M86,48 v17 h17" stroke-width="8"/>`,
  again: `<path d="M52,58 a36,36 0 1 1 -8,30 M48,36 v24 h24" stroke-width="11"/>`,
};
const star = svg(200, 200, `<path d="M100,14 L125,70 L186,77 L140,118 L153,178 L100,147 L47,178 L60,118 L14,77 L75,70 Z" fill="#b97a18" transform="translate(0 7)" stroke="#b97a18" stroke-width="12" stroke-linejoin="round"/><path d="M100,14 L125,70 L186,77 L140,118 L153,178 L100,147 L47,178 L60,118 L14,77 L75,70 Z" fill="url(#gold)" stroke="#f0b63a" stroke-width="12" stroke-linejoin="round"/><path d="M76,78 L30,84" stroke="#fffbe0" stroke-width="8" stroke-linecap="round" opacity="0.8"/>`, rad('gold', [[0, '#fff3a8'], [0.6, '#f9cf4e'], [1, '#e29f2a']]));
const glowFlower = svg(160, 200, `<ellipse cx="80" cy="190" rx="44" ry="8" fill="#26422b" opacity="0.4" filter="url(#b4)"/><path d="M80,190 Q74,140 80,84" stroke="#4d7440" stroke-width="8" fill="none"/><path d="M78,160 q-34,-4 -40,-30 q34,0 40,30 M80,146 q30,-8 34,-32 q-30,4 -34,32" fill="#5f8a4a"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="80" cy="42" rx="16" ry="28" fill="${i % 2 ? '#c9c1d2' : '#b7adc3'}" transform="rotate(${i * 51.4} 80 74)"/>`).join('')}<circle cx="80" cy="74" r="15" fill="#a08f6d"/><circle cx="84" cy="70" r="6" fill="#d2c39c"/>`);

// ---------- write ----------
const jobs = [];
const add = (name, fn) => { if (!only || name.includes(only)) jobs.push(fn); };
const image = (name, source, scale, format) => add(name, async () => {
  const img = sharp(typeof source === 'function' ? source() : source, { density: 72 * scale, limitInputPixels: false });
  await (format === 'jpg' ? img.jpeg({ quality: 86, mozjpeg: true }) : format === 'webp' ? img.webp({ quality: 86, alphaQuality: 90 }) : img.png({ compressionLevel: 9 })).toFile(path.join(out, `${name}.${format}`));
});

image('far', far, 1, 'jpg');
image('land', land, 1.28, 'webp');
image('foreground', foreground, 0.6, 'webp');
for (const [id, mark] of Object.entries(symbols)) { image(`stone-${id}`, stone(mark, true), 1.5, 'png'); image(`token-${id}`, stone(mark, false), 1.5, 'png'); }
image('stone-empty', emptyStone, 1.5, 'png');
for (const [id, mark] of Object.entries(buttons)) image(`button-${id}`, button(mark, id === 'play' || id === 'again' ? ['#ffe28a', '#f0b43c', '#a4691d'] : undefined), 1.5, 'png');
image('portrait-tilly', svg(320, 240, ['body', 'flipper', 'head', 'smile'].map((part) => tilly.parts[part]).join(''), tilly.defs), 1.5, 'png');
image('star', star, 1.5, 'png');
image('flower', glowFlower, 1.5, 'png');

// Cut-out parts are trimmed; layout.json remembers where each one belongs.
const layoutFile = path.join(out, 'layout.json');
const layout = JSON.parse(await readFile(layoutFile, 'utf8').catch(() => '{}'));
async function cutout(group, part, source, scale) {
  const { data, info } = await sharp(source, { density: 72 * scale }).trim({ threshold: 0 }).png({ compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
  await writeFile(path.join(out, `${group}-${part}.png`), data);
  (layout[group] ??= {})[part] = { x: -info.trimOffsetLeft / scale, y: -info.trimOffsetTop / scale, width: info.width / scale, height: info.height / scale };
}
for (const [group, rig] of Object.entries({ mia, oliver, tilly, fish })) {
  for (const [part, art] of Object.entries(rig.parts)) add(`${group}-${part}`, () => cutout(group, part, svg(...rig.size, art, rig.defs), 1.5));
}
add('bridge', () => cutout('bridge', 'back', bridgeBack(), 1.28));
add('bridge', () => cutout('bridge', 'front', bridgeFront(), 1.28));

sharp.concurrency(1);
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
const sorted = Object.fromEntries(Object.keys(layout).sort().map((g) => [g, Object.fromEntries(Object.keys(layout[g]).sort().map((p) => [p, layout[g][p]]))]));
await writeFile(layoutFile, JSON.stringify(sorted, null, 1) + '\n');
