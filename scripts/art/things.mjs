// Things the stories of the Magical Forest use: puzzle pieces, props and small characters.
// Usage: node scripts/art/things.mjs [name...]    Every picture lands in art-drafts/things/.
// They are drawn as shapes with light from the upper right, then repainted with brush strokes.
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { rng, canvas, ramp, bytes, foliage, lin, paintOver, rad, svg, tips, dab, pick, rgb, clamp } from './kit.mjs';

const drafts = path.join(import.meta.dirname, '../../art-drafts');
const out = path.join(drafts, 'things');
await mkdir(out, { recursive: true });
const only = process.argv.slice(2);
const S = 1.6;
/** Where the big stars hang above the hill. The story uses the same places. */
export const SKYWAY = [[440, 500], [610, 385], [790, 440], [955, 320], [1120, 375]];

const raw = async (png, w, h) => {
  const { data, info } = await sharp(png).resize(Math.round(w * S), Math.round(h * S), { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const c = { w: info.width, h: info.height, s: S, p: new Float32Array(info.width * info.height * 4) };
  for (let i = 0; i < data.length; i += 4) { const a = data[i + 3] / 255; for (let k = 0; k < 3; k++) c.p[i + k] = (data[i + k] / 255) * a; c.p[i + 3] = a; }
  return c;
};
const write = (c, name) => sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).png({ compressionLevel: 9, palette: true, quality: 95, dither: 0.7 }).toFile(path.join(out, `${name}.png`));
/** Gradient colors may end in an opacity, like #ffd86000; SVG wants that written separately. */
const clear = (defs) => defs.replace(/stop-color="(#[0-9a-f]{6})([0-9a-f]{2})" stop-opacity="1"/gi, (_, color, a) => `stop-color="${color}" stop-opacity="${(parseInt(a, 16) / 255).toFixed(3)}"`);
const draw = (w, h, body, defs = '') => sharp(svg(w, h, body, clear(defs)), { density: 72 * S }).png().toBuffer();
/**
 * Shapes first, then a coat of real brush strokes. `crisp` keeps small details such as eyes, and
 * soft light (every shape filled with `url(#g)`) goes underneath without strokes.
 */
async function thing(name, w, h, body, defs = '', { sizes = [9, 4.5, 2.4], crisp = '', impasto = 0.22 } = {}) {
  if (only.length && !only.includes(name)) return;
  const light = body.match(/<(circle|ellipse)[^>]*url\(#g\)[^>]*\/>/g)?.join('') ?? '';
  const solid = body.replace(/<(circle|ellipse)[^>]*url\(#g\)[^>]*\/>/g, '');
  const c = paintOver(await raw(await draw(w, h, solid, defs), w, h), { seed: name.length * 7 + 3, sizes, jitter: 0.06, threshold: 0.03, impasto, ragged: 0.7 });
  if (!crisp && !light) return void (await write(c, name));
  const layer = async (shapes) => ({ input: await sharp(await draw(w, h, shapes || '<g/>', defs)).resize(c.w, c.h, { fit: 'fill' }).toBuffer() });
  const painted = { input: await sharp(bytes(c), { raw: { width: c.w, height: c.h, channels: 4 } }).png().toBuffer() };
  await sharp({ create: { width: c.w, height: c.h, channels: 4, background: '#0000' } }).composite([await layer(light), painted, await layer(crisp)])
    .png({ compressionLevel: 9, palette: !light, quality: 95 }).toFile(path.join(out, `${name}.png`));
}
/** Soft light around something: strongest in the middle, gone at the edge. */
const glow = (stops) => rad('g', stops, 'cx="0.5" cy="0.5" r="0.5"');
const starPath = (cx, cy, R, r, round = 0.32) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r : R; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; });
  const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return pts.map((p, i) => { const a = mid(p, pts[(i + 9) % 10], round), b = mid(p, pts[(i + 1) % 10], round); return `${i ? 'L' : 'M'}${a.map((v) => v.toFixed(1))} Q${p.map((v) => v.toFixed(1))} ${b.map((v) => v.toFixed(1))}`; }).join(' ') + 'Z';
};
const eye = (x, y, z) => `<ellipse cx="${x}" cy="${y}" rx="${z}" ry="${z * 1.2}" fill="#33251c"/><circle cx="${x + z * 0.35}" cy="${y - z * 0.45}" r="${z * 0.36}" fill="#fff"/><circle cx="${x - z * 0.3}" cy="${y + z * 0.45}" r="${z * 0.18}" fill="#fff" opacity="0.7"/>`;
const blush = (x, y, z) => `<ellipse cx="${x}" cy="${y}" rx="${z}" ry="${z * 0.6}" fill="#ef7f6b" opacity="0.5"/>`;
const smile = (x, y, z, w = 3.4) => `<path d="M${x - z},${y} Q${x},${y + z * 1.1} ${x + z},${y}" stroke="#5a3322" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const shut = (x, y, z, w = 3.4) => `<path d="M${x - z},${y} Q${x},${y + z * 0.9} ${x + z},${y}" stroke="#4a3022" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

const jobs = [];
const add = (...args) => jobs.push(() => thing(...args));

// ---------- The Lost Crystal: mushrooms to hop on, flowers that sing ----------
const spots = [[62, 70, 13, 10], [100, 42, 16, 11], [142, 66, 13, 10], [94, 86, 11, 7], [170, 88, 8, 6], [32, 92, 8, 6]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fdf3dc"/><ellipse cx="${x - 2}" cy="${y + 3}" rx="${a * 0.8}" ry="${b * 0.6}" fill="#d9c3a4" opacity="0.6"/>`).join('');
add('mushroomOne', 200, 200, `<path d="M74,100 Q80,150 66,188 Q100,200 134,188 Q122,150 126,100 Z" fill="url(#stem)"/><path d="M84,108 Q88,150 78,186" stroke="#b99f7c" stroke-width="7" fill="none" opacity="0.6"/><path d="M66,118 Q100,136 134,118 L130,100 H70 Z" fill="#eadbbd"/><path d="M8,104 C10,40 60,12 102,12 C148,12 190,44 192,104 Q100,128 8,104 Z" fill="url(#cap)"/><path d="M8,104 Q100,128 192,104 Q100,116 8,104 Z" fill="#6e1f1c" opacity="0.7"/>${spots}<path d="M120,22 Q164,34 180,76" stroke="#ffb59a" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.7"/>`,
  lin('stem', [[0, '#cdb894'], [0.6, '#f6ead0'], [1, '#fff6e2']], 'x1="0" y1="0" x2="1" y2="0"') + rad('cap', [[0, '#f4744f'], [0.5, '#d23c30'], [1, '#8e211f']], 'cx="0.66" cy="0.24" r="0.86"'));
add('mud', 820, 110, `<path d="M20,62 C40,18 200,8 330,14 C470,2 640,10 760,30 C830,50 810,88 700,96 C520,112 260,108 120,98 C40,92 6,82 20,62 Z" fill="#5a4028"/><path d="M48,60 C80,26 220,20 340,26 C480,14 640,22 738,38 C790,54 770,78 680,84 C510,98 260,96 140,88 C70,82 36,76 48,60 Z" fill="url(#mud)"/>${[[180, 48, 60, 6], [420, 40, 80, 6], [620, 58, 70, 7], [310, 74, 50, 5]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#d9c09a" opacity="0.55"/>`).join('')}`, lin('mud', [[0, '#9a7650'], [1, '#6b4a2c']]));
for (const [name, dark, main, light] of [['Yellow', '#c98a1c', '#f3bd3a', '#ffe58a'], ['Pink', '#b0466f', '#ea83a6', '#ffc6d6'], ['Blue', '#3a63a8', '#6f9fe0', '#c0dcff']]) {
  const petals = [-64, -32, 0, 32, 64].map((a) => `<path d="M80,96 C52,70 56,24 80,12 C104,24 108,70 80,96 Z" fill="url(#p)" stroke="${dark}" stroke-width="1.6" stroke-opacity="0.5" transform="rotate(${a} 80 100)"/>`).join('');
  add(`bell${name}`, 160, 260, `<path d="M80,120 Q90,190 78,254" stroke="#4d7a3c" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M80,206 Q30,196 12,158 Q62,156 80,206 Z" fill="#5e9148"/><path d="M82,228 Q130,214 150,176 Q100,176 82,228 Z" fill="#79ab54"/>${petals}<circle cx="80" cy="98" r="40" fill="url(#f)"/>`,
    lin('p', [[0, light], [0.6, main], [1, dark]]) + rad('f', [[0, '#fff3cf'], [0.75, '#f8d98d'], [1, '#d9a04a']], 'cx="0.62" cy="0.36" r="0.75"'), { crisp: `${eye(66, 94, 5.5)}${eye(95, 94, 5.5)}${blush(55, 106, 7)}${blush(106, 106, 7)}<ellipse cx="80" cy="112" rx="7" ry="8" fill="#7a3430"/><ellipse cx="80" cy="116" rx="4.6" ry="3.6" fill="#ef8f86"/>` });
}

// ---------- The Little Lost Star ----------
add('twinkle', 200, 200, `<path d="${starPath(100, 106, 94, 52, 0.42)}" fill="#c47f1c"/><path d="${starPath(100, 103, 90, 50, 0.42)}" fill="url(#gold)"/><path d="M128,58 Q150,74 168,80" stroke="#fffbe0" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.8"/>`, rad('gold', [[0, '#fffbd6'], [0.45, '#ffe37a'], [1, '#f0a92e']], 'cx="0.6" cy="0.36" r="0.72"'), { crisp: `${eye(80, 98, 9)}${eye(122, 98, 9)}${blush(64, 116, 11)}${blush(138, 116, 11)}${smile(101, 116, 11, 4)}` });
const spark = (x, y, z, c = '#fff3b8') => `<path d="M${x},${y - z} Q${x + z * 0.12},${y - z * 0.12} ${x + z},${y} Q${x + z * 0.12},${y + z * 0.12} ${x},${y + z} Q${x - z * 0.12},${y + z * 0.12} ${x - z},${y} Q${x - z * 0.12},${y - z * 0.12} ${x},${y - z} Z" fill="${c}"/>`;
add('stardust', 130, 110, `<ellipse cx="65" cy="62" rx="60" ry="42" fill="url(#g)"/>${spark(62, 50, 40, '#ffe48a')}${spark(62, 50, 28, '#fffdf0')}${spark(102, 78, 19)}${spark(28, 82, 16)}${spark(104, 28, 12)}`, glow([[0, '#ffe58a'], [1, '#ffd86000']]), { sizes: [5, 2.4], impasto: 0.05 });
for (const [name, dark, main, light] of [['Red', '#8d2a26', '#e2564a', '#ffc09a'], ['Yellow', '#a8701a', '#f2b437', '#fff3b4'], ['Blue', '#27508a', '#4c8fd6', '#cdeeff'], ['Off', '#4e5a66', '#8893a0', '#b8c0c8']]) {
  add(`lantern${name}`, 120, 160, `<path d="M60,2 V26" stroke="#5b4326" stroke-width="5"/><path d="M38,24 H82 L88,36 H32 Z" fill="#7a5a34"/><path d="M32,36 C4,58 4,112 34,132 H86 C116,112 116,58 88,36 Z" fill="url(#body)"/>${[-22, 0, 22].map((x) => `<path d="M${60 + x * 0.7},36 C${60 + x * 1.9},62 ${60 + x * 1.9},106 ${60 + x * 0.7},132" stroke="${dark}" stroke-width="3" fill="none" opacity="0.55"/>`).join('')}<path d="M34,130 H86 L82,142 H38 Z" fill="#7a5a34"/><path d="M60,142 V158" stroke="${main}" stroke-width="6" stroke-linecap="round"/>`,
    rad('body', name === 'Off' ? [[0, light], [1, dark]] : [[0, '#fffbe6'], [0.35, light], [0.75, main], [1, dark]], 'cx="0.52" cy="0.55" r="0.62"'));
}
add('lanternRope', 840, 110, `<path d="M4,10 Q210,92 420,74 Q640,92 836,10" stroke="#3f2f1d" stroke-width="11" fill="none"/><path d="M4,8 Q210,89 420,71 Q640,89 836,8" stroke="#a5834f" stroke-width="6" fill="none" stroke-dasharray="13 3"/>`);
add('firefly', 120, 110, `<ellipse cx="60" cy="72" rx="52" ry="38" fill="url(#g)"/><ellipse cx="38" cy="34" rx="25" ry="13" fill="#dff0ff" opacity="0.75" transform="rotate(24 38 34)"/><ellipse cx="82" cy="34" rx="25" ry="13" fill="#eef8ff" opacity="0.85" transform="rotate(-24 82 34)"/><ellipse cx="60" cy="74" rx="17" ry="23" fill="url(#tail)"/><ellipse cx="60" cy="50" rx="15" ry="14" fill="#5b4636"/><circle cx="60" cy="33" r="13" fill="#6d5442"/><path d="M52,24 Q46,10 38,10 M68,24 Q74,10 82,10" stroke="#5b4636" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  glow([[0, '#fff08a'], [0.5, '#ffe27a88'], [1, '#ffd86000']]) + lin('tail', [[0, '#ffd23f'], [1, '#fffbd0']]), { sizes: [6, 3, 1.8], crisp: `${eye(55, 32, 3.6)}${eye(66, 32, 3.6)}` });
add('leaf', 180, 180, `<path d="M92,166 C20,140 14,66 34,20 C96,24 166,58 158,120 C152,150 120,166 92,166 Z" fill="url(#l)"/><path d="M36,24 Q86,84 100,172" stroke="#dcecab" stroke-width="7" fill="none" stroke-linecap="round"/>${[[56, 50, 40, 74], [72, 76, 50, 104], [86, 106, 66, 132], [62, 52, 96, 50], [82, 78, 124, 78], [94, 108, 140, 110]].map(([a, b, x, y]) => `<path d="M${a},${b} L${x},${y}" stroke="#cfe39c" stroke-width="4" stroke-linecap="round"/>`).join('')}`, lin('l', [[0, '#a9d465'], [0.6, '#5fa043'], [1, '#356f35']], 'x1="1" y1="0" x2="0" y2="1"'));
const owl = (dy = 0, eyes = '') => `<g transform="translate(0 ${dy})"><path d="M52,60 Q44,22 58,8 Q74,22 92,26 H128 Q146,22 162,8 Q176,22 168,60 Q190,120 172,176 Q150,214 110,214 Q70,214 48,176 Q30,120 52,60 Z" fill="url(#owl)"/><path d="M110,104 Q150,112 148,166 Q138,204 110,204 Q82,204 72,166 Q70,112 110,104 Z" fill="#f2dfbd"/>${[[92, 132], [110, 138], [128, 132], [84, 154], [102, 160], [120, 160], [138, 154], [94, 178], [112, 182], [130, 178]].map(([x, y]) => `<path d="M${x - 7},${y} q7,9 14,0" stroke="#b18a5c" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join('')}<path d="M50,84 Q22,130 48,184 Q70,160 66,108 Z" fill="#7d5a3b"/><path d="M170,84 Q198,130 172,184 Q150,160 154,108 Z" fill="#9b7450"/><circle cx="82" cy="74" r="31" fill="#f6e6c8"/><circle cx="138" cy="74" r="31" fill="#fbeed6"/><path d="M110,78 L98,90 Q110,112 122,90 Z" fill="#eaa53a"/>${eyes}</g>`;
const owlColors = rad('owl', [[0, '#c69a6c'], [0.6, '#97704a'], [1, '#644630']], 'cx="0.64" cy="0.28" r="0.85"');
const stump = lin('w', [[0, '#7d5b3a'], [0.6, '#a57c50'], [1, '#c39a68']], 'x1="0" y1="0" x2="1" y2="0"');
const onStump = `<path d="M40,232 Q130,206 222,232 L236,318 Q130,338 24,318 Z" fill="url(#w)"/><ellipse cx="131" cy="232" rx="92" ry="19" fill="#d9b684"/><ellipse cx="131" cy="232" rx="62" ry="11" fill="none" stroke="#a98252" stroke-width="4"/><ellipse cx="131" cy="232" rx="30" ry="5" fill="none" stroke="#a98252" stroke-width="4"/>${[62, 98, 150, 196].map((x) => `<path d="M${x},252 q6,30 -2,62" stroke="#5d432b" stroke-width="5" fill="none" opacity="0.6"/>`).join('')}<g transform="translate(20 14)">${owl()}</g>`;
add('owlAsleep', 260, 330, onStump, owlColors + stump, { crisp: `<g transform="translate(20 14)">${shut(82, 74, 14, 5)}${shut(138, 74, 14, 5)}${blush(62, 94, 10)}${blush(158, 94, 10)}</g>` });
add('owlUp', 260, 330, onStump, owlColors + stump, { crisp: `<g transform="translate(20 14)">${eye(84, 74, 15)}${eye(136, 74, 15)}${blush(58, 96, 9)}${blush(162, 96, 9)}</g>` });
add('owlAwake', 220, 226, owl(4), owlColors, { crisp: `<g transform="translate(0 4)">${eye(84, 74, 15)}${eye(136, 74, 15)}${blush(58, 96, 9)}${blush(162, 96, 9)}</g>` });
SKYWAY.forEach(([x, y], i) => {
  const digit = (color) => `<text x="75" y="93" font-family="Andika, Helvetica, Arial" font-weight="700" font-size="46" text-anchor="middle" fill="${color}">${i + 1}</text>`;
  add(`skyStar${i + 1}`, 150, 150, `<circle cx="75" cy="76" r="72" fill="url(#g)"/><path d="${starPath(75, 78, 60, 34, 0.38)}" fill="#b9c4e6"/><path d="${starPath(75, 76, 54, 31, 0.38)}" fill="#e6ecff"/>`, glow([[0, '#dfe8ffaa'], [1, '#dfe8ff00']]), { sizes: [5, 2.4], crisp: digit('#4a5688') });
  // The lit star, together with the ribbon of light from the star before it
  const [px, py] = SKYWAY[i - 1] ?? [x, y], left = Math.min(x, px) - 75, top = Math.min(y, py) - 75, w = Math.abs(x - px) + 150, h = Math.abs(y - py) + 150, X = x - left, Y = y - top;
  add(`skyWay${i + 1}`, w, h, `${i ? [[26, 0.18], [13, 0.45], [5, 0.95]].map(([wide, a]) => `<path d="M${px - left},${py - top} L${X},${Y}" stroke="#ffe9a0" stroke-width="${wide}" stroke-linecap="round" opacity="${a}"/>`).join('') : ''}<circle cx="${X}" cy="${Y + 1}" r="74" fill="url(#g)"/><path d="${starPath(X, Y + 3, 62, 36, 0.38)}" fill="#d9921f"/><path d="${starPath(X, Y + 1, 57, 33, 0.38)}" fill="url(#gold)"/>`,
    glow([[0, '#ffe88acc'], [1, '#ffd86000']]) + rad('gold', [[0, '#fffbd6'], [0.5, '#ffe37a'], [1, '#f0a92e']]), { sizes: [5, 2.4], impasto: 0.08, crisp: `<g transform="translate(${X - 75} ${Y - 75})">${digit('#8a5a14')}</g>` });
});

// ---------- The Surprise Party ----------
const envelope = `<rect x="6" y="14" width="148" height="100" rx="9" fill="#b98f5e"/><rect x="6" y="10" width="148" height="100" rx="9" fill="url(#paper)"/><path d="M8,106 L62,58 M152,106 L98,58" stroke="#c9a877" stroke-width="4"/><path d="M8,14 L80,72 L152,14 Z" fill="#fff6e0" stroke="#c9a877" stroke-width="4" stroke-linejoin="round"/>`;
add('letter', 160, 122, `${envelope}<path d="M80,88 C52,68 60,46 72,49 Q79,51 80,58 Q81,51 88,49 C100,46 108,68 80,88 Z" fill="#d8485c"/>`, lin('paper', [[0, '#fffaf0'], [1, '#ecd3a8']]));
for (const count of [2, 3, 4]) {
  const at = [[[92, 66], [150, 66]], [[74, 70], [121, 60], [168, 70]], [[60, 72], [101, 60], [142, 60], [183, 72]]][count - 2];
  add(`basket${count}`, 240, 200, `<path d="M42,92 C44,-14 196,-14 198,92" stroke="#8a6236" stroke-width="13" fill="none"/><path d="M42,90 C46,-8 194,-8 198,90" stroke="#c99a5c" stroke-width="6" fill="none"/>${at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="url(#berry)"/><ellipse cx="${x + 8}" cy="${y - 9}" rx="6" ry="4.4" fill="#ffd6c8"/><path d="M${x},${y - 23} q3,-10 11,-12" stroke="#4f7a34" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('')}<path d="M22,90 H218 L196,186 Q120,204 44,186 Z" fill="url(#cane)"/>${[104, 126, 148, 170].map((y, k) => Array.from({ length: 11 }, (_, i) => `<path d="M${30 + i * 17 + (k % 2) * 8},${y} q8,-8 16,0" stroke="${i % 2 ? '#8b6233' : '#ecc78c'}" stroke-width="5" fill="none"/>`).join('')).join('')}<path d="M16,92 H224" stroke="#9c7040" stroke-width="15" stroke-linecap="round"/><path d="M18,89 H222" stroke="#e2b878" stroke-width="7" stroke-linecap="round" stroke-dasharray="15 5"/>`,
    rad('berry', [[0, '#ff8d74'], [0.5, '#d8362f'], [1, '#8a1a1e']], 'cx="0.64" cy="0.32" r="0.75"') + lin('cane', [[0, '#a67640'], [0.65, '#cf9f60'], [1, '#e2ba7c']], 'x1="0" y1="0" x2="1" y2="0"'));
}
/** One round cake with icing that runs down its side. */
const layer = (w, h, cake, icing, light) => { const drips = Math.round(w / 34), step = (w - 16) / drips; return `<path d="M8,30 V${h - 24} Q${w / 2},${h + 12} ${w - 8},${h - 24} V30 Z" fill="${cake}"/><path d="M8,${h * 0.62} Q${w / 2},${h * 0.62 + 32} ${w - 8},${h * 0.62}" stroke="#fff3da" stroke-width="7" fill="none" opacity="0.85"/><path d="M8,28 ${Array.from({ length: drips }, (_, i) => `V${36 + ((i * 7) % 3) * 7 + Math.sin(((i + 0.5) / drips) * Math.PI) * 14} q${step / 2},15 ${step},0`).join(' ')} V28 Z" fill="${icing}"/><ellipse cx="${w / 2}" cy="28" rx="${w / 2 - 8}" ry="20" fill="${light}"/><ellipse cx="${w / 2 + 6}" cy="25" rx="${w / 2 - 22}" ry="13" fill="#fff" opacity="0.28"/>`; };
add('cakeBig', 300, 120, layer(300, 120, 'url(#a)', '#e98aa6', '#f7b3c6'), lin('a', [[0, '#a8713c'], [1, '#dba968']], 'x1="0" y1="0" x2="1" y2="0"'));
add('cakeMiddle', 220, 108, layer(220, 108, 'url(#a)', '#f0d9a4', '#fff0c9'), lin('a', [[0, '#8a5530'], [1, '#bd8450']], 'x1="0" y1="0" x2="1" y2="0"'));
add('cakeSmall', 146, 96, layer(146, 96, 'url(#a)', '#9cc7e6', '#cfe8f8'), lin('a', [[0, '#a8713c'], [1, '#dba968']], 'x1="0" y1="0" x2="1" y2="0"'));
add('table', 520, 230, `<path d="M70,60 L58,222 H84 L104,60 Z M450,60 L462,222 H436 L416,60 Z" fill="#7a5632"/><ellipse cx="260" cy="42" rx="252" ry="36" fill="#6d4b2a"/><path d="M8,36 Q14,96 40,112 Q66,92 92,122 Q124,98 156,128 Q192,102 226,132 Q260,104 294,132 Q330,102 364,128 Q396,98 428,122 Q454,92 480,112 Q506,96 512,36 Z" fill="url(#cloth)"/><ellipse cx="260" cy="36" rx="252" ry="34" fill="#fff8ea"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${52 + i * 52}" cy="${88 + (i % 2) * 14}" r="8" fill="#d8566a"/>`).join('')}<ellipse cx="260" cy="38" rx="172" ry="19" fill="#c9b48e" opacity="0.6"/><ellipse cx="260" cy="33" rx="172" ry="19" fill="#eef4f6"/>`, lin('cloth', [[0, '#fff8ea'], [1, '#e2cda6']]));
add('candle', 34, 92, `<rect x="9" y="18" width="16" height="72" rx="6" fill="url(#c)"/>${[30, 50, 70].map((y) => `<path d="M9,${y + 8} L25,${y}" stroke="#e2566a" stroke-width="6"/>`).join('')}<path d="M17,18 V7" stroke="#4a3a2a" stroke-width="3.4" stroke-linecap="round"/>`, lin('c', [[0, '#e2d2b0'], [1, '#fffaf0']], 'x1="0" y1="0" x2="1" y2="0"'), { sizes: [4, 2] });
add('flame', 90, 100, `<circle cx="45" cy="56" r="44" fill="url(#g)"/><path d="M45,10 C64,40 66,58 60,70 Q45,90 30,70 C24,58 28,40 45,10 Z" fill="#f59a2c"/><path d="M45,34 C56,52 57,62 53,70 Q45,80 37,70 C33,62 36,50 45,34 Z" fill="#fff2a6"/>`, glow([[0, '#ffe58acc'], [1, '#ffd86000']]), { sizes: [4, 2], impasto: 0.05 });
for (const [name, dark, main, light] of [['Red', '#8a1a1e', '#d8362f', '#ff9a7c'], ['Green', '#477a2a', '#86b545', '#dbee92']]) add(`apple${name}`, 100, 108, `<path d="M50,30 C28,12 4,28 8,60 C12,92 36,108 50,98 C64,108 88,92 92,60 C96,28 72,12 50,30 Z" fill="url(#a)"/><path d="M50,34 Q48,16 58,6" stroke="#5e4022" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M56,18 Q74,2 90,12 Q78,28 56,18 Z" fill="#6da044"/><ellipse cx="70" cy="44" rx="8" ry="12" fill="#fff" opacity="0.6" transform="rotate(-24 70 44)"/>`, rad('a', [[0, light], [0.45, main], [1, dark]], 'cx="0.66" cy="0.3" r="0.8"'), { sizes: [6, 3, 1.8] });
for (const [name, dark, main, light, marks] of [['Red', '#97302f', '#dc574f', '#f6957f', (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffeccb"/>`], ['Blue', '#2d5b93', '#4f8fd0', '#9fcdf2', (x, y) => `<path d="${starPath(x, y, 13, 6)}" fill="#fff1b8"/>`], ['Green', '#3f7140', '#6fae5b', '#b7dd8d', (x) => `<path d="M${x},0 V150" stroke="#f3f7cf" stroke-width="10"/>`]]) {
  const grid = (w, y0, h) => (name === 'Green' ? [0.16, 0.38, 0.62, 0.84].map((k) => marks(w * k)) : Array.from({ length: Math.ceil(h / 34) * 5 }, (_, i) => marks(w * (0.12 + (i % 5) * 0.19) + (Math.floor(i / 5) % 2) * 12, y0 + 18 + Math.floor(i / 5) * 34))).join('');
  add(`box${name}`, 170, 130, `<clipPath id="k"><rect x="6" y="4" width="158" height="122" rx="7"/></clipPath><g clip-path="url(#k)"><rect width="170" height="130" fill="url(#b)"/>${grid(170, 6, 120)}<rect x="6" y="4" width="158" height="16" fill="${dark}" opacity="0.55"/><rect x="6" y="4" width="26" height="126" fill="${dark}" opacity="0.28"/></g>`, lin('b', [[0, dark], [0.5, main], [1, light]], 'x1="0" y1="0" x2="1" y2="0"'));
  add(`lid${name}`, 190, 190, `<g transform="translate(0 62)"><path d="M95,34 C40,-40 14,8 95,34 C176,8 150,-40 95,34 Z" fill="#f6cf62" stroke="#b9862a" stroke-width="5"/><ellipse cx="95" cy="30" rx="15" ry="13" fill="#e2a93a"/><clipPath id="k"><rect x="4" y="38" width="182" height="46" rx="8"/></clipPath><g clip-path="url(#k)"><rect y="36" width="190" height="50" fill="url(#b)"/><g transform="translate(0 38)">${grid(190, 4, 34)}</g><rect x="4" y="76" width="182" height="8" fill="${dark}" opacity="0.6"/></g></g>`, lin('b', [[0, dark], [0.5, main], [1, light]], 'x1="0" y1="0" x2="1" y2="0"'));
}
add('drum', 200, 190, `<path d="M14,54 V140 Q100,206 186,140 V54 Z" fill="url(#d)"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${20 + i * 34},${66 + Math.sin(((i + 0.3) / 5) * 3.14) * 24} L${36 + i * 34},${140 + Math.sin(((i + 0.8) / 5) * 3.14) * 24} L${52 + i * 34},${66 + Math.sin(((i + 1.2) / 5) * 3.14) * 24}" stroke="#ffeec2" stroke-width="5" fill="none"/>`).join('')}<path d="M14,136 Q100,202 186,136" stroke="#e2a93a" stroke-width="12" fill="none"/><ellipse cx="100" cy="54" rx="88" ry="34" fill="#d79a34"/><ellipse cx="100" cy="50" rx="80" ry="28" fill="#fff4dc"/><path d="M34,14 L98,48 M168,10 L118,46" stroke="#9a6c3a" stroke-width="9" stroke-linecap="round"/><circle cx="98" cy="48" r="10" fill="#f2d7a6"/><circle cx="118" cy="46" r="10" fill="#f2d7a6"/>`, lin('d', [[0, '#8d2a2c'], [0.65, '#d1493f'], [1, '#ee8062']], 'x1="0" y1="0" x2="1" y2="0"'));
add('bell', 170, 190, `<path d="M85,4 V30" stroke="#7a4a26" stroke-width="18" stroke-linecap="round"/><path d="M85,28 C132,30 130,84 138,118 Q142,138 160,150 H10 Q28,138 32,118 C40,84 38,30 85,28 Z" fill="url(#b)"/><path d="M12,150 H158" stroke="#b67a1c" stroke-width="12" stroke-linecap="round"/><circle cx="85" cy="166" r="17" fill="#b67a1c"/><path d="M108,46 Q118,76 122,112" stroke="#fffbe0" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.8"/>`, lin('b', [[0, '#c4841d'], [0.6, '#f4c34a'], [1, '#ffe48c']], 'x1="0" y1="0" x2="1" y2="0"'));
add('triangle', 190, 180, `<path d="M96,6 V26" stroke="#b8475a" stroke-width="7"/><path d="M128,154 H34 Q14,152 24,134 L84,34 Q96,18 108,34 L168,134" stroke="#7d8c98" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M128,151 H36 Q20,149 28,134 L86,37 Q96,24 106,37 L165,132" stroke="#e4eef4" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M182,60 L136,112" stroke="#7a4a26" stroke-width="10" stroke-linecap="round"/>`);
add('horn', 210, 160, `<path d="M14,66 L112,58 Q150,52 188,14 Q206,78 188,146 Q150,106 112,102 L14,92 Z" fill="url(#h)"/><ellipse cx="189" cy="80" rx="15" ry="66" fill="#8a5a14"/><ellipse cx="186" cy="80" rx="9" ry="56" fill="#5e3c0e"/><rect x="4" y="62" width="17" height="34" rx="7" fill="#b67a1c"/><path d="M52,96 Q58,140 96,134 Q124,128 118,100" stroke="#d6982c" stroke-width="12" fill="none"/>`, lin('h', [[0, '#ffe99a'], [0.5, '#f1bd45'], [1, '#b67a1c']]));
for (const [name, dark, main, light] of [['Red', '#97302f', '#de5a50', '#ff9f88'], ['Yellow', '#b97c1a', '#f3bf42', '#ffe99a'], ['Blue', '#2d5b93', '#4f8fd0', '#a9d4f5'], ['Empty', '', '', '']]) {
  add(`flag${name}`, 130, 140, name === 'Empty' ? `<path d="M12,12 H118 L65,128 Z" fill="#fff8ea" fill-opacity="0.45" stroke="#7a5a34" stroke-width="6" stroke-dasharray="13 9" stroke-linejoin="round"/>` : `<path d="M8,10 H122 L65,134 Z" fill="url(#f)" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/><path d="M8,10 H122 L114,28 H16 Z" fill="${dark}" opacity="0.35"/><circle cx="65" cy="58" r="14" fill="#fff6dc"/>`, name === 'Empty' ? '' : lin('f', [[0, main], [0.6, main], [1, light]], 'x1="0" y1="1" x2="1" y2="0"'));
}
for (const [k, [name, colors]] of [['balloonsLeft', ['#de5a50', '#f3bf42', '#4f8fd0']], ['balloonsRight', ['#6fae5b', '#e98aa6', '#f3bf42']]].entries()) add(name, 220, 380, [[58, 96, 0], [160, 92, 2], [108, 58, 1]].map(([x, y, i]) => `<path d="M${x},${y + 60} Q${110 + (k ? -14 : 14)},250 110,374" stroke="#8a7452" stroke-width="3" fill="none"/><path d="M${x - 8},${y + 66} L${x},${y + 54} L${x + 8},${y + 66} Z" fill="${colors[i]}"/><ellipse cx="${x}" cy="${y}" rx="46" ry="57" fill="${colors[i]}"/><ellipse cx="${x - 8}" cy="${y + 12}" rx="36" ry="42" fill="#3a2414" opacity="0.12"/><ellipse cx="${x + 16}" cy="${y - 22}" rx="10" ry="15" fill="#fff" opacity="0.65" transform="rotate(24 ${x + 16} ${y - 22})"/>`).join(''));

// ---------- pictures for questions ----------
add('note', 180, 180, `<path d="M62,138 V34 L146,16 V120" stroke="#2f6d74" stroke-width="13" fill="none" stroke-linejoin="round"/><path d="M62,58 L146,40" stroke="#2f6d74" stroke-width="15"/><ellipse cx="44" cy="140" rx="26" ry="19" fill="#3f8a92" transform="rotate(-18 44 140)"/><ellipse cx="128" cy="122" rx="26" ry="19" fill="#4da3ab" transform="rotate(-18 128 122)"/>`);
add('boots', 200, 180, [[0, 0], [84, -16]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M24,34 H72 L74,112 Q112,114 112,140 V158 H22 Z" fill="url(#b)"/><rect x="18" y="26" width="58" height="18" rx="8" fill="#ee7f6c"/><path d="M20,158 H114 V170 H20 Z" fill="#6e1f1c"/></g>`).join(''), lin('b', [[0, '#a52c29'], [1, '#e2564a']], 'x1="0" y1="0" x2="1" y2="0"'));

// ---------- pictures made from others ----------
/** Broad tree for the apples, painted like the trees of the meadow. */
async function appleTree() {
  const c = canvas(760, 720, S), r = rng(3101), bark = ramp('#33291f', '#54422f', '#7d6446', '#b08c5c', '#e0b87c'), leaves = ramp('#2f5534', '#4f7a3a', '#7fa045', '#b9c25c', '#e6dc8a');
  dab(c, tips.soft[0], 380, 694, 460, 46, 0, rgb('#22351f'), 0.5);
  const limb = (x0, y0, x1, y1, w0, w1) => { for (let i = 0; i < 520; i++) { const t = r(), o = r() * 2 - 1, w = w0 + (w1 - w0) * t + 34 * Math.exp(-t * 12) * (w0 > 60 ? 1 : 0); dab(c, pick(r, tips.bristle), x0 + (x1 - x0) * t + o * w * 0.5, y0 + (y1 - y0) * t, 54, 13, Math.atan2(y1 - y0, x1 - x0) + (r() - 0.5) * 0.14, bark(clamp(0.36 + o * 0.36 + (r() - 0.5) * 0.4)), 0.95); } };
  limb(380, 696, 384, 350, 92, 60); limb(376, 470, 210, 300, 40, 24); limb(392, 450, 560, 280, 40, 24);
  for (const [x, y, rx, ry] of [[380, 172, 200, 92], [262, 240, 150, 92], [516, 234, 156, 92], [380, 250, 230, 116], [280, 330, 150, 62], [500, 326, 150, 62]]) foliage(c, r, { x, y, rx, ry, leaves, size: 12, puffs: 20 });
  await write(c, 'appleTree');
}
/** An old stone with three hollows. Each hollow has exactly the shape of the piece that fits. */
async function shadowStone() {
  const w = 640, h = 420, r = rng(3201);
  const slab = await raw(await draw(w, h, `<path d="M30,406 C8,300 20,150 44,86 C70,22 190,14 320,18 C452,10 574,24 600,92 C626,170 630,310 612,406 Z" fill="#59606a"/><path d="M34,404 C16,300 28,152 54,92 C80,32 194,24 322,28 C448,20 562,34 588,96 C610,172 614,306 596,404 Z" fill="url(#s)"/>${Array.from({ length: 46 }, () => { const x = 50 + r() * 530, y = 44 + r() * 340; return `<ellipse cx="${x}" cy="${y}" rx="${14 + r() * 42}" ry="${6 + r() * 16}" fill="${r() < 0.5 ? '#c9cbc0' : '#7b828a'}" opacity="0.28"/>`; }).join('')}<path d="M40,404 Q60,360 130,378 Q200,340 280,384 L280,404 Z M430,404 Q520,350 600,380 L600,404 Z" fill="#6b8a4c"/><path d="M420,40 Q520,22 584,80 Q600,110 596,150 Q560,70 420,40 Z" fill="#88a35a"/>`, lin('s', [[0, '#7c858c'], [0.6, '#a5a9a4'], [1, '#c8c8b8']], 'x1="0" y1="0" x2="1" y2="0"')), w, h);
  const base = await sharp(bytes(paintOver(slab, { seed: 9, sizes: [16, 8, 4], jitter: 0.08, threshold: 0.03, impasto: 0.35, ragged: 1 })), { raw: { width: slab.w, height: slab.h, channels: 4 } }).png().toBuffer();
  const hollows = await Promise.all(['leaf', 'mushroomOne', 'butterfly'].map(async (name, i) => {
    const size = Math.round(150 * S), { data } = await sharp(path.join(out, `${name}.png`)).resize(size, size, { fit: 'contain', background: '#0000' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const tone = (rgbv, k) => { const q = Buffer.from(data); for (let j = 0; j < q.length; j += 4) { q[j] = rgbv[0]; q[j + 1] = rgbv[1]; q[j + 2] = rgbv[2]; q[j + 3] = data[j + 3] * k; } return sharp(q, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer(); };
    const left = Math.round((130 + i * 190) * S - size / 2), top = Math.round(206 * S - size / 2);
    return [{ input: await tone([232, 232, 214], 0.75), left: left - 4, top: top + 5 }, { input: await tone([44, 50, 62], 0.94), left, top }];
  }));
  await sharp(base).composite(hollows.flat()).png({ compressionLevel: 9, palette: true, quality: 95 }).toFile(path.join(out, 'shadowStone.png'));
}
/** Pale shapes that show where something is still missing. */
async function gaps() {
  for (const name of ['mushroomOne', 'letter', 'lidRed', 'cakeBig', 'cakeMiddle', 'cakeSmall']) {
    const { data, info } = await sharp(path.join(out, `${name}.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 128, q = Buffer.alloc(data.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!solid(x, y)) continue;
      const edge = !solid(x - 6, y) || !solid(x + 6, y) || !solid(x, y - 6) || !solid(x, y + 6);
      q.set(edge ? [122, 90, 52, 210] : [255, 248, 234, 125], (y * w + x) * 4);
    }
    await sharp(q, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true }).toFile(path.join(out, `${name.replace(/One|Red/, '')}Gap.png`));
  }
}
/** The entrance's butterfly in one piece, spread out flat. */
async function butterfly() {
  const part = (p) => path.join(drafts, `entrance/butterfly${p}.png`);
  await sharp(part('WingLeft')).composite([{ input: part('WingRight') }, { input: part('Body') }]).png().toBuffer().then((b) => sharp(b).trim().png().toFile(path.join(out, 'butterfly.png')));
}
const cast = JSON.parse(await readFile(path.join(drafts, 'cast/layout.json'), 'utf8'));
/** Puts a character together from its parts, standing still. */
async function whole(name, parts, w, h) {
  const k = 2, input = await Promise.all(parts.map(async (part) => { const box = cast[name][part]; return { input: await sharp(path.join(drafts, 'cast', `${name}${part[0].toUpperCase()}${part.slice(1)}.png`)).resize(Math.round(box.width * k), Math.round(box.height * k), { fit: 'fill' }).toBuffer(), left: Math.round(box.x * k), top: Math.round(box.y * k) }; }));
  return sharp({ create: { width: w * k, height: h * k, channels: 4, background: '#0000' } }).composite(input).png().toBuffer();
}
async function tilly() { await sharp(await whole('tilly', ['body', 'flipper', 'head', 'smile'], 420, 300)).trim().resize({ width: 460 }).png({ compressionLevel: 9, palette: true, quality: 95 }).toFile(path.join(out, 'tilly.png')); }
/** Letters with a friend's face as the stamp. */
async function letters() {
  const plain = await draw(160, 122, envelope, lin('paper', [[0, '#fffaf0'], [1, '#ecd3a8']]));
  const faces = { Turtle: [await whole('tilly', ['body', 'flipper', 'head', 'smile'], 420, 300)], Rabbit: [await whole('oliver', ['earBack', 'body', 'earFront', 'head', 'smile'], 300, 420), { left: 60, top: 0, width: 520, height: 520 }], Owl: [path.join(out, 'owlAwake.png')] };
  for (const [name, [face, cut]] of Object.entries(faces)) {
    const picture = await sharp(face).trim().toBuffer().then(async (b) => { const m = await sharp(b).metadata(); return cut ? sharp(b).extract({ left: 0, top: 0, width: m.width, height: Math.min(m.height, Math.round(m.width * 1.25)) }).toBuffer() : b; });
    const disc = await draw(100, 100, '<circle cx="50" cy="50" r="48" fill="#fffaf0" stroke="#d8485c" stroke-width="5"/>');
    await sharp(plain).resize(480).composite([{ input: await sharp(disc).resize(270).toBuffer(), left: 105, top: 66 }, { input: await sharp(picture).resize(200, 200, { fit: 'inside' }).toBuffer().then(async (b) => { const m = await sharp(b).metadata(); return sharp({ create: { width: 200, height: 200, channels: 4, background: '#0000' } }).composite([{ input: b, left: (200 - m.width) >> 1, top: (200 - m.height) >> 1 }]).png().toBuffer(); }), left: 140, top: 101 }]).png().toFile(path.join(out, `letter${name}.png`));
  }
}

if (import.meta.filename === process.argv[1]) {
  const queue = [...jobs];
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) await queue.shift()(); }));
  const late = { gaps, butterfly, shadowStone, appleTree, tilly, letters };
  for (const [name, paint] of Object.entries(late)) if (!only.length || only.includes(name)) await paint();
}
