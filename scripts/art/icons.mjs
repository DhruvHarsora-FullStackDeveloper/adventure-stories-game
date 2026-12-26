// Draws the small pictures: extra buttons, choice pictures, portraits and the story badge.
// Run after the scene scripts:  node scripts/art/icons.mjs
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { lin, rad, svg } from './kit.mjs';

const root = path.join(import.meta.dirname, '../..');
const drafts = path.join(root, 'art-drafts');
const shared = path.join(root, 'src/assets/storyIcons');
const forest = path.join(root, 'src/assets/magicalForest/icons');
await mkdir(forest, { recursive: true });

/** Saves a square master picture at the three screen densities. */
async function save(folder, name, master, width) {
  await Promise.all([1, 2, 3].map((d) => sharp(master).resize(width * d, width * d, { fit: 'contain', background: '#0000' }).png({ compressionLevel: 9, palette: true, quality: 94, dither: 0.7 }).toFile(path.join(folder, `${name}${d > 1 ? `@${d}x` : ''}.png`))));
}
const render = (source, density = 288) => sharp(Buffer.from(source), { density }).png().toBuffer();

// ---------- buttons ----------
const button = (mark) => svg(160, 160, `<circle cx="80" cy="86" r="70" fill="#8a6237"/><circle cx="80" cy="78" r="70" fill="url(#btn)"/><circle cx="80" cy="78" r="66" fill="none" stroke="#fff" stroke-width="4" opacity="0.7"/><g fill="none" stroke="#3b4a2f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${mark}</g>`, lin('btn', [[0, '#fffaf0'], [1, '#ecd9b0']]));
await save(shared, 'buttonHome', await render(button('<path d="M42,80 L80,46 L118,80"/><path d="M54,74 V108 H106 V74" /><path d="M80,108 V90"/>')), 60);
await save(shared, 'buttonParents', await render(button('<circle cx="64" cy="62" r="13"/><path d="M40,108 q0,-26 24,-26 q24,0 24,26"/><circle cx="102" cy="76" r="9" stroke-width="8"/><path d="M98,108 h20 q0,-18 -16,-18" stroke-width="8"/>')), 60);

await save(shared, 'buttonHelp', await render(button('<path d="M60,64 q0,-22 21,-22 q21,0 21,20 q0,13 -13,20 q-8,5 -8,14"/><path d="M81,112 v1" stroke-width="12"/>')), 60);
await save(shared, 'buttonDone', await render(button('<path d="M48,82 L71,104 L114,56" stroke-width="13"/>')), 60);

// ---------- hands ----------
/** A cartoon hand: every stroke is drawn wide and dark first, then narrower and light on top. */
const hand = (strokes, palm) => {
  const lines = (color, extra) => strokes.map(([d, w]) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w + extra}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return svg(240, 240, `<g>${lines('#8a5a32', 12)}<path d="${palm}" fill="#8a5a32" stroke="#8a5a32" stroke-width="12" stroke-linejoin="round"/>${lines('#f6c795', 0)}<path d="${palm}" fill="#f6c795"/></g>`);
};
// One clapping hand, seen a little from the side. The app mirrors it for the other one.
await save(shared, 'handClap', await render(hand([['M96,120 L80,44', 25], ['M122,116 L118,28', 25], ['M147,120 L154,38', 25], ['M168,132 L186,64', 23], ['M92,166 Q58,150 46,116', 25]], 'M84,112 H180 Q186,170 160,204 H104 Q80,170 84,112 Z')), 72);
await save(shared, 'handPoint', await render(hand([['M104,126 L104,34', 28], ['M134,128 L134,104', 27], ['M160,134 L160,114', 26], ['M184,144 L184,128', 24], ['M92,176 Q62,164 52,134', 25]], 'M91,120 H196 Q202,176 176,210 H112 Q88,176 91,120 Z')), 72);

// ---------- pictures for How to play ----------
await save(shared, 'starHole', await render(svg(200, 200, `<path d="M100,20 L123,74 L182,79 L137,118 L151,176 L100,145 L49,176 L63,118 L18,79 L77,74 Z" fill="#8d8468" stroke="#5c5540" stroke-width="8" stroke-linejoin="round" stroke-dasharray="14 12"/>`)), 88);

// ---------- choice pictures ----------
await save(forest, 'heart', await render(svg(200, 200, `<path d="M100,176 C-22,92 24,12 74,24 Q94,30 100,54 Q106,30 126,24 C176,12 222,92 100,176 Z" fill="#8f2f42" transform="translate(0 7)"/><path d="M100,176 C-22,92 24,12 74,24 Q94,30 100,54 Q106,30 126,24 C176,12 222,92 100,176 Z" fill="url(#h)"/><path d="M48,58 Q56,42 72,44" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.75"/>`, rad('h', [[0, '#ff9aa6'], [0.6, '#e25a6e'], [1, '#b93a50']]))), 88);

/** Trims a painted cut-out and centers it in a square. */
const squared = async (file, size = 420, room = 0.94) => {
  const inside = Math.round(size * room);
  const cut = await sharp(file).trim().resize(inside, inside, { fit: 'inside' }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: '#0000' } }).composite([{ input: cut, gravity: 'center' }]).png().toBuffer();
};
const pictures = {
  flower: 'entrance/flowerBig.png', prints: 'oak/footprintsIcon@3x.png', berries: 'oak/berryTrailIcon@3x.png', chip: 'oak/crystalChipIcon@3x.png',
};
await Promise.all(Object.entries(pictures).map(async ([name, file]) => save(forest, name, await squared(path.join(drafts, file)), 88)));
await Promise.all(['Circle', 'Square', 'Star'].map(async (id) => save(forest, `token${id}`, await squared(path.join(drafts, `cave/shape${id}.png`), 420, 0.98), 112)));

// ---------- portraits ----------
const layout = JSON.parse(await readFile(path.join(drafts, 'cast/layout.json'), 'utf8'));
/** Puts a character's parts together and cuts out a square around the face. */
async function portrait(name, parts, [x, y, size], drawing) {
  const s = 3;
  const input = await Promise.all(parts.map(async (part) => {
    const box = layout[name][part];
    const file = path.join(drafts, 'cast', `${name}${part[0].toUpperCase()}${part.slice(1)}.png`);
    return { input: await sharp(file).resize(Math.round(box.width * s), Math.round(box.height * s), { fit: 'fill' }).toBuffer(), left: Math.round(box.x * s), top: Math.round(box.y * s) };
  }));
  const whole = await sharp({ create: { width: drawing * s, height: drawing * s, channels: 4, background: '#0000' } }).composite(input).png().toBuffer();
  return sharp(whole).extract({ left: Math.round(x * s), top: Math.round(y * s), width: size * s, height: size * s }).png().toBuffer();
}
await save(forest, 'mia', await portrait('mia', ['body', 'armBack', 'armFront', 'head', 'smile'], [62, 48, 278], 700), 88);
await save(forest, 'oliver', await portrait('oliver', ['earBack', 'body', 'earFront', 'head', 'smile'], [16, 0, 278], 500), 88);
await save(forest, 'turtle', await portrait('tilly', ['body', 'flipper', 'head', 'smile'], [20, 0, 300], 420), 88);
await save(forest, 'pattern', await squared(path.join(drafts, 'river/tokenSun@3x.png')), 88);
await Promise.all(['Sun', 'Moon', 'Heart'].map(async (id) => save(forest, `token${id}`, await squared(path.join(drafts, `river/token${id}@3x.png`), 420, 0.98), 112)));
const wings = await Promise.all(['WingLeft', 'WingRight', 'Body'].map((part) => sharp(path.join(drafts, `entrance/butterfly${part}.png`)).toBuffer()));
const wide = await sharp(wings[0]).composite(wings.slice(1).map((input) => ({ input }))).png().toBuffer();
await save(forest, 'butterfly', await squared(wide), 88);

// ---------- badges ----------
const petals = Array.from({ length: 12 }, (_, i) => `<path d="M200,18 C234,46 232,86 200,104 C168,86 166,46 200,18 Z" fill="url(#p${i % 2})" stroke="#c98a1e" stroke-width="3" transform="rotate(${i * 30} 200 200)"/>`).join('');
const PLATE = `<circle cx="200" cy="208" r="140" fill="#5c3d14" opacity="0.35"/>${petals}<circle cx="200" cy="200" r="122" fill="#b97a18"/><circle cx="200" cy="200" r="114" fill="url(#g)"/><circle cx="200" cy="200" r="98" fill="url(#f)"/><path d="M118,168 A92,92 0 0 1 178,112" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.45"/>`;
/** A golden flower medal with a picture in the middle. Each badge has its own color. */
async function medal(name, picture, field, room = 290) {
  const plate = await render(svg(400, 400, PLATE,
    lin('p0', [[0, '#fff0a0'], [1, '#f2b83a']]) + lin('p1', [[0, '#ffe07a'], [1, '#e39f2a']]) + lin('g', [[0, '#fff0a8'], [1, '#e2a02c']]) + rad('f', field.map((color, k) => [[0, 0.7, 1][k], color]))), 108);
  await save(forest, name, await sharp(plate).resize(600, 600).composite([{ input: await sharp(picture).resize(room, room).toBuffer(), gravity: 'center' }]).png().toBuffer(), 132);
}
const river = JSON.parse(await readFile(path.join(drafts, 'river/layout.json'), 'utf8')).bridge;
const bridgeBox = river.back;
const whole = await Promise.all(['Back', 'Front'].map(async (part) => {
  const box = river[part.toLowerCase()];
  return { input: await sharp(path.join(drafts, `river/bridge${part}.png`)).resize(Math.round(box.width), Math.round(box.height), { fit: 'fill' }).toBuffer(), left: Math.round(box.x - bridgeBox.x) + 40, top: Math.round(box.y - bridgeBox.y) + 40 };
}));
const bridge = await sharp({ create: { width: Math.round(bridgeBox.width) + 80, height: Math.round(bridgeBox.height) + 140, channels: 4, background: '#0000' } }).composite(whole).png().toBuffer();
await medal('badge', await squared(path.join(drafts, 'crystal/crystal.png'), 260, 0.72), ['#4f9a80', '#2f6b58', '#1f4a3d']);
await medal('badgeFriend', await sharp(path.join(forest, 'heart@3x.png')).toBuffer(), ['#fff3d6', '#f7d9a8', '#dba866'], 190);
await medal('badgeClues', await squared(path.join(drafts, pictures.prints), 260, 0.94), ['#d9ecc4', '#a3c983', '#6f9a4c'], 230);
await medal('badgeRiver', await squared(bridge, 260, 0.98), ['#8fdcea', '#3f9fb8', '#24708a'], 250);
await medal('badgeCave', await squared(path.join(drafts, 'cave/shapeStar.png'), 260, 0.94), ['#b9a6e0', '#7a63b5', '#4c3b80'], 200);

// ---------- pictures and badges made from the things of all three stories ----------
const thing = (name) => path.join(drafts, 'things', `${name}.png`);
const things = {
  leaf: 'leaf', mushroom: 'mushroomOne', note: 'note', boots: 'boots', owl: 'owlAwake', firefly: 'firefly', stardust: 'stardust', drum: 'drum', bell: 'bell', horn: 'horn',
  lanternRed: 'lanternRed', lanternYellow: 'lanternYellow', lanternBlue: 'lanternBlue', letterOwl: 'letterOwl', letterRabbit: 'letterRabbit', letterTurtle: 'letterTurtle',
  basketTwo: 'basket2', basketThree: 'basket3', basketFour: 'basket4', flagRed: 'flagRed', flagYellow: 'flagYellow', flagBlue: 'flagBlue', lidRed: 'lidRed', lidBlue: 'lidBlue', lidGreen: 'lidGreen',
};
await Promise.all(Object.entries(things).map(async ([name, file]) => save(forest, name, await squared(thing(file)), 88)));
// Sorting by size only works when the sizes are easy to see
for (const [name, file, room] of [['mushroomSmall', 'mushroomOne', 0.42], ['mushroomMiddle', 'mushroomOne', 0.66], ['mushroomBig', 'mushroomOne', 0.96], ['cakeSmall', 'cakeSmall', 0.48], ['cakeMiddle', 'cakeMiddle', 0.7], ['cakeBig', 'cakeBig', 0.96]]) await save(forest, name, await squared(thing(file), 420, room), 88);
await save(forest, 'pip', await portrait('pip', ['body', 'armBack', 'armFront', 'head', 'smile'], [0, 0, 300], 420).then((face) => squared(face)), 88);

/** Puts several things into one picture: [file, left, top, width]. */
const together = async (w, h, parts) => sharp({ create: { width: w, height: h, channels: 4, background: '#0000' } })
  .composite(await Promise.all(parts.map(async ([file, left, top, width]) => ({ input: await sharp(typeof file === 'string' ? thing(file) : file).resize({ width }).toBuffer(), left, top })))).png().toBuffer();
const cake = await together(320, 330, [['cakeBig', 10, 200, 300], ['cakeMiddle', 50, 128, 220], ['cakeSmall', 87, 62, 146], ['candle', 143, 8, 30]]);
const present = await together(200, 230, [['boxRed', 15, 98, 170], ['lidRed', 5, -0, 190]]);
const candle = await together(140, 250, [['candle', 40, 80, 60], ['flame', 0, 0, 140]]);
const blue = ['#cfe6ff', '#6d9bd8', '#365d9c'], night = ['#6f7fc4', '#3a4688', '#1d2454'], pink = ['#ffe3ea', '#f0a3b8', '#c9607f'], green = ['#e4f3c8', '#a5cc78', '#64933f'], orange = ['#ffe9c4', '#f4b866', '#c97b2c'], violet = ['#e6dbff', '#a98fdc', '#6b4fa8'], teal = ['#d3f3ec', '#79c4b4', '#36877a'];
const badges = {
  badgeWonders: [await squared(wide), green, 210], badgeSong: [thing('bellPink'), blue, 220], badgeMushrooms: [thing('mushroomOne'), green, 200], badgeShadows: [thing('leaf'), violet, 200], badgePip: [path.join(forest, 'pip@3x.png'), pink, 220],
  badgeStar: [thing('twinkle'), night, 220], badgeHug: [thing('note'), pink, 190], badgeFireflies: [thing('firefly'), night, 230], badgeLanterns: [thing('lanternYellow'), violet, 220], badgeOwl: [thing('owlAwake'), teal, 210],
  badgeStardust: [thing('stardust'), violet, 240], badgeLamps: [candle, night, 230], badgeSky: [thing('skyWay1'), blue, 260], badgeMemory: [path.join(forest, 'mia@3x.png'), orange, 220], badgeNight: [path.join(forest, 'tokenMoon@3x.png'), night, 210],
  badgeSecret: [thing('letter'), teal, 210], badgeLetters: [thing('letterTurtle'), orange, 220], badgeApples: [thing('appleRed'), green, 200], badgeBerries: [thing('basket3'), blue, 230], badgeFlags: [thing('flagRed'), teal, 190],
  badgeCake: [cake, blue, 230], badgePresents: [present, violet, 220], badgeMusic: [thing('drum'), pink, 210], badgeCandles: [candle, pink, 230], badgeParty: [thing('balloonsLeft'), teal, 250],
};
await Promise.all(Object.entries(badges).map(async ([name, [picture, field, room]]) => medal(name, await squared(picture, 420, 0.96), field, room)));

// ---------- covers: a picture for each story on the start screen ----------
const figures = {
  mia: await portrait('mia', ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], [0, 0, 700], 700).then((b) => sharp(b).trim().toBuffer()),
  oliver: await portrait('oliver', ['armBack', 'legBack', 'legFront', 'body', 'earBack', 'earFront', 'head', 'smile', 'armFront'], [0, 0, 500], 500).then((b) => sharp(b).trim().toBuffer()),
  pip: await portrait('pip', ['armBack', 'legBack', 'legFront', 'body', 'head', 'smile', 'armFront'], [0, 0, 420], 420).then((b) => sharp(b).trim().toBuffer()),
};
const covers = {
  coverCrystal: { place: 'crystal', cut: [430, 180, 1080, 675], parts: [[path.join(drafts, 'crystal/crystal.png'), 1040, 330, 250], [figures.mia, 560, 0, 0, 330, 770], [figures.oliver, 760, 0, 0, 240, 790]] },
  coverStar: { place: 'hill', cut: [560, 110, 1080, 675], parts: [[figures.mia, 860, 0, 0, 300, 735], [figures.oliver, 1080, 0, 0, 220, 745], [thing('twinkle'), 700, 230, 190]] },
  coverParty: { place: 'meadow', cut: [460, 180, 1080, 675], parts: [[thing('balloonsRight'), 1330, 330, 220], [thing('balloonsLeft'), 520, 320, 220], [thing('table'), 780, 580, 520], [cake, 880, 280, 320], [figures.oliver, 640, 0, 0, 220, 790], [figures.pip, 1290, 0, 0, 170, 800]] },
};
await Promise.all(Object.entries(covers).map(async ([name, { place, cut, parts }]) => {
  const layer = (file) => sharp(path.join(drafts, place, file)).resize(2000, 1100, { fit: 'fill' }).toBuffer();
  const input = await Promise.all(parts.map(async ([file, left, top, width, height, feet]) => {
    const picture = await sharp(file).resize(height ? { height } : { width }).toBuffer();
    return { input: picture, left, top: height ? feet - height : top };
  }));
  const all = await sharp(await layer('far.jpg')).composite([{ input: await layer('land.webp') }, ...input]).png().toBuffer();
  const [left, top, width, height] = cut;
  const picture = await sharp(all).extract({ left, top, width, height }).toBuffer();
  await Promise.all([1, 2, 3].map((d) => sharp(picture).resize(240 * d, 150 * d).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(forest, `${name}${d === 1 ? '' : `@${d}x`}.jpg`))));
}));
await save(shared, 'buttonBadges', await render(button('<circle cx="80" cy="66" r="24"/><path d="M66,86 L58,116 L80,104 L102,116 L94,86"/>')), 60);
console.log('Icons written.');

// ---------- start picture ----------
// The app icon itself is painted by app-icons.mjs.
const appIcon = path.join(root, 'src/assets/appIcon');
await mkdir(appIcon, { recursive: true });
await sharp(path.join(forest, 'badge@3x.png')).resize(400).png().toFile(path.join(appIcon, 'splash.png'));
