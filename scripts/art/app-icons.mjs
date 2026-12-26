// The Talehop app icon (1E), and the other ideas it was chosen from. Oliver is taken from the large cast:
//   LARGE=1 node scripts/art/cast.mjs oliver && node scripts/art/app-icons.mjs [hop|book|face|letter|leap|globe|moon|islands|close|rainbow]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { bytes, canvas, lin, paintOver, rad, rng, svg } from './kit.mjs';

const drafts = path.join(import.meta.dirname, '../../art-drafts');
const out = path.join(drafts, 'app-icons');
const SIZE = 1024;
await mkdir(out, { recursive: true });

const render = (source) => sharp(Buffer.from(source), { unlimited: true }).resize(SIZE, SIZE).png().toBuffer();

/** Turns a flat drawing into brush strokes. See-through places stay see-through. */
async function painted(source, options = {}) {
  const { data } = await sharp(await render(source)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data: solid } = await sharp(await render(source)).flatten({ background: options.under ?? '#000' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const flat = canvas(SIZE, SIZE, 1);
  for (let i = 0; i < flat.p.length; i++) flat.p[i] = solid[i] / 255;
  const done = Buffer.from(bytes(paintOver(flat, { seed: 5, sizes: [22, 11, 5], length: 3.4, jitter: 0.035, impasto: 0.22, ...options })));
  for (let i = 3; i < done.length; i += 4) done[i] = data[i];
  return sharp(done, { raw: { width: SIZE, height: SIZE, channels: 4 } }).png().toBuffer();
}

// ---------- Oliver ----------
const layout = JSON.parse(await readFile(path.join(drafts, 'castLarge/layout.json'), 'utf8')).oliver;
const files = Object.fromEntries(await Promise.all(Object.keys(layout).map(async (part) =>
  [part, (await readFile(path.join(drafts, 'castLarge', `oliver${part[0].toUpperCase()}${part.slice(1)}.png`))).toString('base64')])));
/** Where each part turns, in Oliver's own drawing. */
const joints = { armBack: [103, 262], armFront: [197, 262], legBack: [118, 348], legFront: [168, 348], earBack: [122, 132], earFront: [180, 132] };
/**
 * Oliver in a pose. `turn` gives degrees for each part, `move` an offset, `order` which parts are drawn.
 */
const oliver = ({ x, y, scale, tilt = 0, turn = {}, move = {}, order }) => {
  const parts = order.map((part) => {
    const { x: px, y: py, width, height } = layout[part], [jx, jy] = joints[part] ?? [150, 240], [mx, my] = move[part] ?? [0, 0];
    return `<image x="${px}" y="${py}" width="${width}" height="${height}" preserveAspectRatio="none" href="data:image/png;base64,${files[part]}" transform="translate(${mx} ${my}) rotate(${turn[part] ?? 0} ${jx} ${jy})"/>`;
  });
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${scale}) translate(-150 -210)">${parts.join('')}</g>`;
};

// ---------- small things ----------
const star = (x, y, r, fill = '#ffd95a', turn = 0, inner = 0.5) =>
  `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * inner : r; return `${(q * Math.cos(a)).toFixed(1)},${(q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" transform="translate(${x} ${y}) rotate(${turn})" fill="${fill}" stroke="${fill}" stroke-width="${r * 0.28}" stroke-linejoin="round"/>`;
const goldStar = (x, y, r, turn = 0) => star(x, y + r * 0.1, r * 1.06, '#c77a16', turn) + star(x, y, r, 'url(#gold)', turn);
const gold = lin('gold', [[0, '#fff3a6'], [0.5, '#ffd23f'], [1, '#f5a11c']]);
const sky = (seed, count, area, max = 4) => { const r = rng(seed); return Array.from({ length: count }, () => { const x = area[0] + r() * area[2], y = area[1] + r() * area[3], s = 1.2 + r() * max; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="#fff" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`; }).join(''); };
const glow = (id, color, strength = 0.9) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${strength}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${strength * 0.45}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const puff = (x, y, s, fill, shade) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-120,40 q-50,0 -50,-42 q0,-40 44,-42 q12,-52 66,-52 q40,0 58,32 q18,-16 44,-10 q34,8 36,42 q42,2 42,36 q0,36 -44,36 Z" fill="${shade}" transform="translate(0 12)"/><path d="M-120,40 q-50,0 -50,-42 q0,-40 44,-42 q12,-52 66,-52 q40,0 58,32 q18,-16 44,-10 q34,8 36,42 q42,2 42,36 q0,36 -44,36 Z" fill="${fill}"/></g>`;
const tree = (x, y, s, turn, [dark, mid, light]) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M-12,6 L-8,-70 H8 L12,6 Z" fill="#7a5230"/><circle cx="0" cy="-104" r="58" fill="${dark}"/><circle cx="-30" cy="-84" r="36" fill="${dark}"/><circle cx="32" cy="-82" r="34" fill="${dark}"/><circle cx="6" cy="-112" r="46" fill="${mid}"/><circle cx="-24" cy="-92" r="26" fill="${mid}"/><circle cx="18" cy="-126" r="24" fill="${light}"/></g>`;
const bloom = (x, y, s, petal) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-11" rx="8" ry="11" fill="${petal}" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#f09a1c"/></g>`;

const save = async (name, layers) => {
  const [first, ...rest] = layers;
  await writeFile(path.join(out, `${name}.png`), await sharp(first).composite(rest.map((input) => ({ input }))).flatten({ background: '#000' }).png({ compressionLevel: 9 }).toBuffer());
};
/** A crystal that stands up. */
const gem = (x, y, s, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M-26,14 L-32,-54 L0,-104 L32,-54 L26,14 Z" fill="#6fd8f2"/><path d="M-26,14 L-32,-54 L0,-104 L-4,14 Z" fill="#c4f5ff"/><path d="M14,14 L16,-50 L0,-104 L32,-54 L26,14 Z" fill="#2f93c9"/></g>`;
/** A piece of land that floats in the air. */
const island = (x, y, s, top, edge, rock, dark) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-170,0 Q-130,70 -70,92 Q-40,150 6,196 Q40,140 72,96 Q140,66 170,0 Z" fill="${dark}"/><path d="M-170,0 Q-130,58 -70,76 Q-44,120 -16,150 Q-6,90 60,70 Q130,50 170,0 Z" fill="${rock}"/><ellipse cx="0" cy="10" rx="176" ry="44" fill="${edge}"/><ellipse cx="0" cy="0" rx="174" ry="40" fill="${top}"/></g>`;
const land = lin('land', [[0, '#b9e36a'], [0.16, '#7cc352'], [0.6, '#3f8f45']]);
const sea = rad('sea', [[0, '#a7f1ff'], [0.55, '#2fa6d6'], [1, '#17579c']]);
const candy = rad('candy', [[0, '#ffd3e2'], [0.55, '#f2719f'], [1, '#a83a7c']]);
const nightTeal = lin('night', [[0, '#0c2b4f'], [0.6, '#14646e'], [1, '#2a9c8b']]);
const greens = ['#2f7a3f', '#4fa34b', '#a4d65e'];
const leaping = ['legBack', 'legFront', 'armBack', 'armFront', 'body', 'earBack', 'earFront', 'head', 'mouth'];

/**
 * The chosen icon in two layers. Android cuts its icon into a circle, a square or a drop, and only
 * promises to show the middle two thirds. For Android everything is drawn smaller, the planets and
 * stars move in, and the sky and the ground go on to the edges.
 */
async function closeUp(android = false) {
  const fit = (body) => (android ? `<g transform="translate(512 512) scale(0.6667) translate(-512 -512)">${body}</g>` : body);
  const blue = android ? 'translate(214 296) scale(0.78)' : 'translate(146 196)', pink = android ? 'translate(812 286) scale(0.76)' : 'translate(880 190)';
  const stars = android ? [[176, 470, 40, -14], [852, 466, 42, 12], [150, 622, 24, 10], [880, 618, 24, -8]] : [[160, 470, 42, -14], [876, 470, 44, 12], [120, 640, 25, 10], [916, 636, 25, -8]];
  const trees = android ? tree(186, 900, 0.95, -20, greens) + tree(846, 902, 1, 22, greens) : tree(100, 962, 1.05, -24, greens) + tree(934, 966, 1.1, 26, greens);
  const back = await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#night)"/>${android ? sky(46, 50, [0, 0, 1024, 640], 3) : ''}${fit(`<circle cx="512" cy="620" r="600" fill="url(#mist)"/>${sky(45, 60, [0, 0, 1024, 700], 3.8)}
    <g transform="${blue}"><circle r="100" fill="url(#sea)"/><path d="M-90,-16 q38,-28 76,0 t76,0 t30,-4 M-92,34 q38,-28 76,0 t76,0 t34,-4" stroke="#d9fbff" stroke-width="11" fill="none" opacity="0.75" stroke-linecap="round"/></g>
    <g transform="${pink}"><circle r="86" fill="url(#candy)"/><ellipse rx="132" ry="29" fill="none" stroke="#ffe29a" stroke-width="16" transform="rotate(-20)"/><path d="M-82,-26 A86,86 0 0 1 80,-32 L80,-24 Q10,18 -80,-16 Z" fill="url(#candy)"/></g>
    <circle cx="512" cy="${android ? 1720 : 1480}" r="${android ? 880 : 640}" fill="url(#land)"/>${trees}${bloom(254, 930, 1.8, '#ffe45c')}${bloom(774, 926, 1.8, '#ffffff')}`)}`,
  lin('night', [[0, '#231a5e'], [0.55, '#5a3fa6'], [1, '#c06bb0']]) + glow('mist', '#ffb27a', 0.9) + sea + candy + land));
  const rabbit = await render(svg(SIZE, SIZE, fit(`${stars.map((at) => goldStar(...at)).join('')}
    ${oliver({ x: 512, y: 600, scale: 2.6, turn: { armBack: 118, armFront: -118, earBack: -9, earFront: 9 }, order: ['armBack', 'armFront', 'body', 'earBack', 'earFront', 'head', 'mouth'] })}`), gold));
  const hill = await painted(svg(SIZE, SIZE, fit(`<path d="M300,1024 Q360,944 512,936 Q664,944 724,1024 Q800,1130 820,1300 H204 Q224,1130 300,1024 Z" fill="#5fb14c"/>${bloom(410, 984, 1.9, '#ff9fb6')}${bloom(520, 974, 1.9, '#ffe45c')}${bloom(626, 990, 1.9, '#ffffff')}`)), { under: '#5fb14c', sizes: [14, 7, 4] });
  return { back, front: await sharp(rabbit).composite([{ input: hill }]).png().toBuffer() };
}

const ideas = {
  // 1. Oliver hops from one little world to the next.
  hop: async () => save('1-world-hop', [
    await painted(svg(SIZE, SIZE, `
      <rect width="1024" height="1024" fill="url(#night)"/><circle cx="512" cy="600" r="560" fill="url(#dawn)"/>
      ${sky(3, 70, [0, 0, 1024, 640], 3.6)}
      <circle cx="158" cy="262" r="104" fill="url(#sea)"/><path d="M62,244 q40,-30 80,0 t80,0 t38,-6 M58,296 q40,-30 80,0 t80,0 t40,-4" stroke="#d9fbff" stroke-width="11" fill="none" opacity="0.75" stroke-linecap="round"/>
      <circle cx="852" cy="222" r="88" fill="url(#candy)"/><ellipse cx="852" cy="222" rx="138" ry="31" fill="none" stroke="#ffe29a" stroke-width="16" transform="rotate(-20 852 222)"/><path d="M768,196 A88,88 0 0 1 934,190 L934,198 Q862,240 770,206 Z" fill="url(#candy)"/>
      <circle cx="512" cy="1220" r="482" fill="#ffe9a0" opacity="0.35"/>
      <circle cx="512" cy="1226" r="462" fill="url(#land)"/>
      ${tree(232, 868, 1.15, -34, greens)}${tree(118, 966, 0.95, -52, greens)}${tree(806, 878, 1.25, 36, greens)}${tree(924, 990, 0.9, 54, greens)}
      ${bloom(330, 878, 1.7, '#ffffff')}${bloom(700, 896, 1.7, '#ffe45c')}${bloom(530, 900, 1.6, '#ff9fb6')}${bloom(452, 934, 1.8, '#ffe45c')}${bloom(596, 954, 1.8, '#ffffff')}`,
    lin('night', [[0, '#231a5e'], [0.55, '#5a3fa6'], [1, '#c06bb0']]) + glow('dawn', '#ffb27a', 0.85) + rad('sea', [[0, '#a7f1ff'], [0.55, '#2fa6d6'], [1, '#17579c']]) + rad('candy', [[0, '#ffd3e2'], [0.55, '#f2719f'], [1, '#a83a7c']]) + lin('land', [[0, '#b9e36a'], [0.12, '#7cc352'], [0.45, '#3f8f45']]))),
    await render(svg(SIZE, SIZE, `<circle cx="512" cy="470" r="430" fill="url(#halo)"/>
      ${goldStar(262, 520, 30, -14)}${goldStar(330, 640, 22, 10)}${goldStar(196, 414, 21, 12)}${goldStar(790, 470, 28, 14)}${goldStar(806, 352, 20, -8)}
      <ellipse cx="516" cy="818" rx="140" ry="17" fill="#1f5a2a" opacity="0.4"/>
      ${oliver({ x: 516, y: 436, scale: 1.8, tilt: 7, turn: { armBack: 122, armFront: -128, legBack: 38, legFront: -30, earBack: -13, earFront: 11 }, move: { legBack: [-12, 6], legFront: [12, 4], armBack: [-2, 0], armFront: [2, 0] }, order: leaping })}`, glow('halo', '#fff0c0', 0.6) + gold)),
  ]),

  // 2. A story book opens, and Oliver hops out.
  book: async () => save('2-story-book', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#deep)"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M512,820 L${-420 + i * 230},-200 h110 Z" fill="#ffe08a" opacity="${i % 2 ? 0.16 : 0.26}"/>`).join('')}
      <circle cx="512" cy="700" r="600" fill="url(#light)"/>${sky(9, 46, [0, 0, 1024, 560], 3.4)}`,
    lin('deep', [[0, '#0b3f5c'], [0.6, '#12747c'], [1, '#0d4d58']]) + glow('light', '#ffe38f', 1))),
    await painted(svg(SIZE, SIZE, `<path d="M60,716 Q300,640 512,742 Q724,640 964,716 V800 H60 Z" fill="#f3dfb2"/><path d="M96,712 Q310,650 512,752 Q714,650 928,712 L900,790 H124 Z" fill="#fff6dc"/>`), { under: '#f7e6bd' }),
    await render(svg(SIZE, SIZE, oliver({ x: 512, y: 494, scale: 1.92, turn: { armBack: 116, armFront: -116, earBack: -9, earFront: 9 }, order: ['armBack', 'armFront', 'body', 'earBack', 'earFront', 'head', 'mouth'] }))),
    await painted(svg(SIZE, SIZE, `
      <path d="M34,768 Q290,704 512,812 Q734,704 990,768 V968 Q734,908 512,1010 Q290,908 34,968 Z" fill="#8c2f3c"/>
      <path d="M58,742 Q300,680 512,790 V984 Q300,884 58,940 Z" fill="url(#left)"/><path d="M966,742 Q724,680 512,790 V984 Q724,884 966,940 Z" fill="url(#right)"/>
      <path d="M58,916 Q300,858 512,960 Q724,858 966,916" fill="none" stroke="#d9bd84" stroke-width="7"/><path d="M58,930 Q300,872 512,973 Q724,872 966,930" fill="none" stroke="#d9bd84" stroke-width="5"/>
      ${tree(196, 878, 0.92, 0, greens)}${tree(294, 884, 0.68, 4, greens)}<path d="M112,878 Q230,846 392,894" stroke="#7cc352" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="770" cy="812" r="50" fill="#4a5fc0"/><ellipse cx="770" cy="812" rx="84" ry="18" fill="none" stroke="#f2a53a" stroke-width="11" transform="rotate(-16 770 812)"/>${star(664, 838, 17, '#f5b52e')}${star(872, 850, 19, '#f5b52e', 14)}${star(866, 768, 13, '#f5b52e')}`,
    lin('left', [[0, '#fffaf0'], [0.8, '#fdeecb'], [1, '#d8bb85']], 'x1="0" y1="0" x2="1" y2="0"') + lin('right', [[0, '#d8bb85'], [0.2, '#fdeecb'], [1, '#fffaf0']], 'x1="0" y1="0" x2="1" y2="0"')), { under: '#8c2f3c', sizes: [14, 7, 4] }),
    await render(svg(SIZE, SIZE, `${goldStar(150, 520, 46, -16)}${goldStar(876, 500, 42, 14)}${goldStar(196, 290, 30, 10)}${goldStar(842, 262, 34, -12)}${goldStar(90, 384, 20, 20)}${goldStar(944, 372, 20, 0)}`, gold)),
  ]),

  // 3. Only Oliver's face, easy to find between other icons.
  face: async () => save('3-happy-face', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#sun)"/>${Array.from({ length: 16 }, (_, i) => `<path d="M512,600 L${512 + 1200 * Math.cos((i * Math.PI) / 8)},${600 + 1200 * Math.sin((i * Math.PI) / 8)} L${512 + 1200 * Math.cos((i * Math.PI) / 8 + 0.2)},${600 + 1200 * Math.sin((i * Math.PI) / 8 + 0.2)} Z" fill="#fff3b8" opacity="0.5"/>`).join('')}<circle cx="512" cy="600" r="520" fill="url(#warm)"/>`,
      rad('sun', [[0, '#ffd84f'], [0.6, '#ffae2e'], [1, '#f07a24']], 'cx="0.5" cy="0.55" r="0.75"') + glow('warm', '#fff6c8', 0.95))),
    await render(svg(SIZE, SIZE, `${goldStar(116, 250, 44, -14)}${goldStar(912, 262, 48, 12)}${oliver({ x: 512, y: 758, scale: 3.45, tilt: 4, turn: { earBack: -8, earFront: 8 }, order: ['body', 'earBack', 'earFront', 'head', 'mouth'] })}`, gold)),
  ]),

  // 4. The T of Talehop, with Oliver looking over it.
  letter: async () => {
    const T = 'M196,560 H828 Q872,560 872,604 V690 Q872,734 828,734 H626 V916 Q626,960 582,960 H442 Q398,960 398,916 V734 H196 Q152,734 152,690 V604 Q152,560 196,560 Z';
    await save('4-letter-t', [
      await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#day)"/><circle cx="512" cy="420" r="520" fill="url(#air)"/>
        ${puff(170, 250, 0.92, '#ffffff', '#b9e2f4')}${puff(890, 330, 0.8, '#ffffff', '#b9e2f4')}
        <path d="M-20,860 Q230,700 520,850 T1044,800 V1044 H-20 Z" fill="#8fd05c"/><path d="M-20,930 Q300,820 560,930 T1044,900 V1044 H-20 Z" fill="#4fa34b"/>
        ${bloom(96, 960, 2, '#ffe45c')}${bloom(250, 940, 1.7, '#ffffff')}${bloom(770, 956, 1.9, '#ff9fb6')}${bloom(930, 966, 2, '#ffe45c')}`,
      lin('day', [[0, '#2f9fe0'], [0.7, '#8fdcf5'], [1, '#c9f2f5']]) + glow('air', '#ffffff', 0.7))),
      await render(svg(SIZE, SIZE, oliver({ x: 512, y: 498, scale: 2.42, turn: { earBack: -9, earFront: 9 }, order: ['earBack', 'earFront', 'head', 'mouth'] }))),
      await painted(svg(SIZE, SIZE, `<path d="${T}" fill="#a8321f" transform="translate(0 24)"/><path d="${T}" fill="url(#coral)"/><path d="M200,590 H824" stroke="#ffc9a8" stroke-width="16" stroke-linecap="round" opacity="0.85"/>`, lin('coral', [[0, '#ff8a5c'], [0.45, '#f4583f'], [1, '#d63a30']])), { under: '#d63a30', sizes: [16, 8, 4] }),
      // The paws hold on to the top of the letter.
      await render(svg(SIZE, SIZE, [292, 732].map((x) => `<g transform="translate(${x} 578)"><ellipse cx="0" cy="16" rx="66" ry="42" fill="#7c1f16" opacity="0.4"/><path d="M-62,4 Q-66,-46 0,-48 Q66,-46 62,4 Q60,40 34,38 Q20,48 0,40 Q-20,48 -34,38 Q-60,40 -62,4 Z" fill="url(#paw)" stroke="#c9ad86" stroke-width="4"/><path d="M-20,8 V36 M20,8 V36" stroke="#b08f68" stroke-width="6" stroke-linecap="round"/></g>`).join(''), rad('paw', [[0, '#fffaf0'], [0.7, '#f3e3c8'], [1, '#d9bf98']]))),
    ]);
  },
  // ---------- more of the first idea ----------
  // 1A. From one planet across to the next.
  leap: async () => save('1a-planet-leap', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#night)"/><circle cx="520" cy="470" r="520" fill="url(#mist)"/>${sky(21, 80, [0, 0, 1024, 900], 3.6)}
      <circle cx="120" cy="1000" r="330" fill="url(#land)"/>${tree(60, 676, 1.1, -10, greens)}${tree(250, 698, 0.8, 24, greens)}${bloom(150, 760, 1.6, '#ffffff')}${bloom(300, 826, 1.7, '#ffe45c')}${bloom(90, 860, 1.7, '#ff9fb6')}${bloom(230, 920, 1.8, '#ffe45c')}
      <circle cx="930" cy="920" r="270" fill="url(#candy)"/><circle cx="850" cy="800" r="34" fill="#c2488a" opacity="0.6"/><circle cx="960" cy="760" r="24" fill="#c2488a" opacity="0.6"/><circle cx="900" cy="910" r="48" fill="#c2488a" opacity="0.6"/>
      ${gem(792, 712, 1, -26)}${gem(920, 660, 1.25, 0)}`, nightTeal + glow('mist', '#8ff0dc', 0.6) + land + candy)),
    await render(svg(SIZE, SIZE, `${goldStar(236, 540, 26, -14)}${goldStar(196, 420, 20, 10)}${goldStar(238, 306, 24, 14)}${goldStar(770, 214, 30, 12)}${goldStar(856, 330, 25, -8)}${goldStar(890, 460, 20, 10)}
      ${oliver({ x: 520, y: 452, scale: 1.88, tilt: 14, turn: { armBack: 112, armFront: -118, legBack: 52, legFront: -34, earBack: -20, earFront: -2 }, move: { legBack: [-18, 0], legFront: [14, 2] }, order: leaping })}`, gold)),
  ]),
  // 1B. On top of a whole little world.
  globe: async () => save('1b-little-globe', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#dusk)"/><circle cx="512" cy="560" r="560" fill="url(#mist)"/>${puff(130, 610, 0.72, '#ffe3d0', '#f3a79a')}${puff(910, 560, 0.66, '#ffe3d0', '#f3a79a')}${puff(890, 930, 0.85, '#ffd3c4', '#e88d8b')}${puff(110, 930, 0.8, '#ffd3c4', '#e88d8b')}
      <g transform="translate(512 942) scale(1.32) translate(-512 -800)"><circle cx="512" cy="800" r="208" fill="url(#sea)"/>
      <path d="M322,716 Q380,596 512,592 Q640,594 694,702 Q640,752 580,716 Q520,690 470,742 Q400,790 322,716 Z" fill="url(#grass)"/><path d="M420,868 Q500,816 560,866 Q610,900 560,946 Q470,968 430,926 Q396,896 420,868 Z" fill="#6bbf4f"/><path d="M640,820 q40,-26 70,0 q0,46 -30,70 q-46,-12 -40,-70 Z" fill="#6bbf4f"/>
      ${tree(352, 676, 0.74, -40, greens)}${tree(676, 678, 0.78, 40, greens)}</g>`, lin('dusk', [[0, '#e8507a'], [0.5, '#ff8b5e'], [1, '#ffc46b']]) + glow('mist', '#fff0b8', 0.85) + sea + lin('grass', [[0, '#b4e368'], [1, '#4fa94b']]))),
    await render(svg(SIZE, SIZE, `${goldStar(176, 300, 38, -14)}${goldStar(858, 268, 42, 12)}${goldStar(256, 456, 24, 10)}${goldStar(790, 440, 26, -8)}${goldStar(286, 156, 20, 6)}${goldStar(752, 130, 20, -10)}
      <ellipse cx="516" cy="718" rx="116" ry="14" fill="#1f5a2a" opacity="0.4"/>
      ${oliver({ x: 514, y: 372, scale: 1.7, tilt: 4, turn: { armBack: 138, armFront: -138, legBack: 30, legFront: -30, earBack: -10, earFront: 10 }, move: { legBack: [-12, 4], legFront: [12, 4] }, order: leaping })}`, gold)),
  ]),
  // 1C. Over the moon.
  moon: async () => save('1c-moon-hop', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#deep)"/><circle cx="512" cy="520" r="560" fill="url(#mist)"/>${sky(33, 90, [0, 0, 1024, 1024], 3.8)}
      <circle cx="512" cy="560" r="396" fill="#ffe9a0" opacity="0.2"/>
      <path d="M118,560 A394,394 0 1 0 906,560 A394,300 0 0 1 118,560 Z" fill="url(#moon)"/><circle cx="400" cy="896" r="18" fill="#e9b04c" opacity="0.5"/><circle cx="560" cy="908" r="27" fill="#e9b04c" opacity="0.5"/><circle cx="664" cy="880" r="14" fill="#e9b04c" opacity="0.5"/>
      <circle cx="150" cy="236" r="80" fill="url(#land)"/>${tree(118, 168, 0.5, -20, greens)}${tree(176, 164, 0.6, 16, greens)}${bloom(130, 214, 1, '#ffe45c')}${bloom(180, 250, 1.1, '#ffffff')}<circle cx="876" cy="250" r="78" fill="url(#candy)"/><ellipse cx="876" cy="250" rx="122" ry="27" fill="none" stroke="#ffe29a" stroke-width="14" transform="rotate(-18 876 250)"/><path d="M801,228 A78,78 0 0 1 950,224 L950,230 Q886,268 804,238 Z" fill="url(#candy)"/>`,
    lin('deep', [[0, '#101c52'], [0.6, '#233f92'], [1, '#3a62b8']]) + glow('mist', '#7fa8ff', 0.6) + rad('moon', [[0, '#fff8cf'], [0.6, '#ffdc77'], [1, '#f0b144']], 'cx="0.4" cy="0.7" r="0.7"') + land + candy)),
    await render(svg(SIZE, SIZE, `${goldStar(214, 456, 28, -14)}${goldStar(812, 470, 30, 12)}${goldStar(300, 340, 18, 10)}${goldStar(742, 372, 18, -6)}
      ${oliver({ x: 516, y: 456, scale: 1.9, tilt: 5, turn: { armBack: 124, armFront: -130, legBack: 40, legFront: -30, earBack: -13, earFront: 11 }, move: { legBack: [-14, 5], legFront: [12, 4] }, order: leaping })}`, gold)),
  ]),
  // 1D. Islands in a bright sky, each one another world.
  islands: async () => save('1d-sky-islands', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#day)"/><circle cx="512" cy="430" r="540" fill="url(#mist)"/>${puff(180, 150, 0.7, '#ffffff', '#bfe6f6')}${puff(872, 130, 0.6, '#ffffff', '#bfe6f6')}${puff(520, 960, 1.35, '#ffffff', '#bfe6f6')}${puff(500, 640, 0.6, '#f4fcff', '#c9ebf8')}
      ${island(196, 770, 1.2, '#8bd152', '#4c9f45', '#9a6a42', '#6b4429')}${tree(96, 752, 1.0, -4, greens)}${tree(196, 738, 0.8, 4, greens)}${bloom(286, 762, 1.4, '#ffe45c')}${bloom(150, 780, 1.3, '#ffffff')}
      ${island(836, 740, 1.14, '#e9d6ff', '#a98fdc', '#7d63b5', '#4c3b80')}${gem(772, 734, 0.95, -10)}${gem(848, 726, 1.35, 0)}${gem(926, 738, 0.85, 12)}`,
    lin('day', [[0, '#2b98e0'], [0.65, '#86d8f5'], [1, '#d6f6f4']]) + glow('mist', '#ffffff', 0.75))),
    await render(svg(SIZE, SIZE, `${goldStar(228, 510, 28, -14)}${goldStar(238, 378, 21, 10)}${goldStar(786, 340, 22, 12)}${goldStar(824, 466, 28, -8)}
      ${oliver({ x: 514, y: 420, scale: 1.88, tilt: 8, turn: { armBack: 116, armFront: -122, legBack: 46, legFront: -34, earBack: -15, earFront: 6 }, move: { legBack: [-16, 2], legFront: [14, 3] }, order: leaping })}`, gold)),
  ]),
  // 1E. Close by, with the worlds circling around him. This one was chosen.
  close: async () => { const { back, front } = await closeUp(); await save('1e-close-up', [back, front]); },
  // 1F. A rainbow leads from world to world.
  rainbow: async () => save('1f-rainbow-road', [
    await painted(svg(SIZE, SIZE, `<rect width="1024" height="1024" fill="url(#night)"/><circle cx="512" cy="420" r="520" fill="url(#mist)"/>${sky(57, 80, [0, 0, 1024, 760], 3.6)}
      ${['#f2555a', '#ff9a3d', '#ffd84a', '#5cc46a', '#3fa7e0', '#8a63d2'].map((c, i) => `<path d="M${60 + i * 34},1060 A${452 - i * 34},${330 - i * 34} 0 0 1 ${964 - i * 34},1060" fill="none" stroke="${c}" stroke-width="37"/>`).join('')}
      <circle cx="104" cy="1010" r="190" fill="url(#land)"/>${tree(64, 836, 0.95, -12, greens)}${tree(172, 850, 0.72, 18, greens)}${bloom(112, 900, 1.6, '#ffe45c')}${bloom(212, 960, 1.6, '#ffffff')}
      <circle cx="920" cy="1010" r="190" fill="url(#sea)"/><path d="M752,930 q38,-28 76,0 t76,0 t76,0 t60,0 M738,990 q38,-28 76,0 t76,0 t76,0 t76,0" stroke="#d9fbff" stroke-width="12" fill="none" opacity="0.75" stroke-linecap="round"/>`,
    lin('night', [[0, '#17306b'], [0.6, '#3b62b5'], [1, '#8fb4e8']]) + glow('mist', '#bfe0ff', 0.6) + land + sea)),
    await render(svg(SIZE, SIZE, `${goldStar(176, 330, 34, -14)}${goldStar(852, 320, 36, 12)}${goldStar(240, 520, 24, 10)}${goldStar(796, 520, 24, -8)}${goldStar(270, 176, 20, 6)}${goldStar(760, 160, 20, -10)}
      ${oliver({ x: 514, y: 404, scale: 1.82, tilt: 6, turn: { armBack: 126, armFront: -132, legBack: 38, legFront: -30, earBack: -13, earFront: 11 }, move: { legBack: [-12, 5], legFront: [12, 4] }, order: leaping })}`, gold)),
  ]),
};
const only = process.argv[2];
await Promise.all(Object.entries(ideas).filter(([name]) => !only || name === only).map(([, make]) => make()));

// Each set as it looks on a phone: large, small, and cut into a circle.
const cut = async (name, size, round) => sharp(await sharp(path.join(out, `${name}.png`)).resize(size, size).toBuffer()).composite([{ input: Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * round}"/></svg>`), blend: 'dest-in' }]).png().toBuffer();
async function overview(file, names, across) {
  const pieces = (await Promise.all(names.map(async (name, i) => {
    const left = 40 + (i % across) * 480, top = 60 + Math.floor(i / across) * 700;
    return [
      { input: await cut(name, 440, 0.225), left, top }, { input: await cut(name, 144, 0.225), left, top: top + 480 },
      { input: await cut(name, 144, 0.5), left: left + 170, top: top + 480 }, { input: await cut(name, 72, 0.225), left: left + 340, top: top + 516 },
      { input: await sharp(Buffer.from(`<svg width="440" height="40"><text x="0" y="28" font-family="Helvetica" font-weight="bold" font-size="26" fill="#33413a">${name.split('-')[0].toUpperCase()}</text></svg>`)).png().toBuffer(), left, top: top - 40 },
    ];
  }))).flat();
  await sharp({ create: { width: across * 480 + 40, height: Math.ceil(names.length / across) * 700 + 24, channels: 3, background: '#e9edf0' } }).composite(pieces).png().toFile(path.join(out, file));
}
if (!only || ['hop', 'book', 'face', 'letter'].includes(only)) await overview('all-four.png', ['1-world-hop', '2-story-book', '3-happy-face', '4-letter-t'], 4);
if (!only || !['hop', 'book', 'face', 'letter'].includes(only)) await overview('more-world-hop.png', ['1a-planet-leap', '1b-little-globe', '1c-moon-hop', '1d-sky-islands', '1e-close-up', '1f-rainbow-road'], 3);

// ---------- the files the app and the store use ----------
if (!only || only === 'close') {
  const app = path.join(import.meta.dirname, '../../src/assets/appIcon');
  const { back, front } = await closeUp(true);
  await Promise.all([
    sharp(path.join(out, '1e-close-up.png')).png({ compressionLevel: 9 }).toFile(path.join(app, 'icon.png')),
    sharp(back).flatten().png({ compressionLevel: 9 }).toFile(path.join(app, 'androidBackground.png')),
    sharp(front).png({ compressionLevel: 9 }).toFile(path.join(app, 'androidForeground.png')),
    sharp(path.join(out, '1e-close-up.png')).resize(512).png({ compressionLevel: 9 }).toFile(path.join(out, 'google-play-512.png')),
  ]);
}
console.log('Icons written to art-drafts/app-icons.');
