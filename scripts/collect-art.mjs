// Copies the finished pictures from art-drafts/ into the app and joins their layouts.
// Run after any scene script, then run scripts/art/icons.mjs:  node scripts/collect-art.mjs
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.join(import.meta.dirname, '..');
const drafts = path.join(root, 'art-drafts');
const out = path.join(root, 'src/assets/magicalForest/art');
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
await mkdir(out, { recursive: true });

const layers = (scene) => ({ [`${scene}Far.jpg`]: `${scene}/far.jpg`, [`${scene}Land.webp`]: `${scene}/land.webp`, [`${scene}Foreground.webp`]: `${scene}/foreground.webp` });
const files = {
  ...layers('entrance'), ...layers('oak'), ...layers('river'), ...layers('cave'), ...layers('crystal'), ...layers('meadow'), ...layers('hill'),
  'entranceFarGlow.jpg': 'entrance/farGlow.jpg', 'entranceLandGlow.webp': 'entrance/landGlow.webp',
  'entranceFlower.png': 'entrance/flowerBig.png', 'entranceFlowerGlow.png': 'entrance/flowerBigGlow.png', 'entranceMushroom.png': 'entrance/mushroom.png',
  'butterflyBody.png': 'entrance/butterflyBody.png', 'butterflyWingLeft.png': 'entrance/butterflyWingLeft.png', 'butterflyWingRight.png': 'entrance/butterflyWingRight.png',
  'pipHeadHappy.png': 'cast/pipHeadHappy.png',
  'oakRoots.png': 'oak/rootFront.png', 'oakPrints.png': 'oak/footprints.png', 'oakBerries.png': 'oak/berryTrail.png', 'oakChip.png': 'oak/crystalChip.png',
  'riverFlower.png': 'river/flower.png', 'fishBody.png': 'river/fishBody.png', 'bridgeBack.png': 'river/bridgeBack.png', 'bridgeFront.png': 'river/bridgeFront.png',
  ...Object.fromEntries(['Sun', 'Moon', 'Heart', 'Empty'].map((id) => [`stone${id}.png`, `river/stone${id}.png`])),
  'caveDoor.png': 'cave/door.png', 'caveDoorShadow.png': 'cave/doorShadow.png',
  ...Object.fromEntries(['Circle', 'Square', 'Star'].map((id) => [`shape${id}.png`, `cave/shape${id}.png`])),
  'crystalCrystal.png': 'crystal/crystal.png', 'crystalLight.webp': 'crystal/light.webp',
};

for (const name of ['mushroomOne', 'mushroomGap', 'mud', 'leaf', 'shadowStone', 'bellYellow', 'bellPink', 'bellBlue',
  'twinkle', 'firefly', 'lanternRope', 'lanternRed', 'lanternYellow', 'lanternBlue', 'lanternOff', 'owlAsleep', 'owlUp', 'stardust',
  ...[1, 2, 3, 4, 5].flatMap((i) => [`skyStar${i}`, `skyWay${i}`]),
  'letter', 'letterGap', 'letterOwl', 'letterRabbit', 'letterTurtle', 'tilly', 'appleTree', 'appleRed', 'appleGreen',
  'flagRed', 'flagYellow', 'flagEmpty', 'table', 'cakeBig', 'cakeMiddle', 'cakeSmall', 'cakeBigGap', 'cakeMiddleGap', 'cakeSmallGap',
  'boxRed', 'boxBlue', 'boxGreen', 'lidRed', 'lidBlue', 'lidGreen', 'lidGap', 'candle', 'flame', 'balloonsLeft', 'balloonsRight']) files[`${name}.webp`] = `things/${name}.png`;
files['butterfly.webp'] = 'things/butterfly.png';

const cast = await json(path.join(drafts, 'cast/layout.json'));
for (const [name, parts] of Object.entries(cast)) {
  for (const part of Object.keys(parts)) {
    const file = `${name}${part[0].toUpperCase()}${part.slice(1)}.png`;
    files[file] = `cast/${file}`;
  }
}

const missing = [];
await Promise.all(Object.entries(files).map(async ([to, from]) => {
  const source = path.join(drafts, from);
  if (!existsSync(source)) missing.push(from);
  else if (path.extname(from) === path.extname(to)) await copyFile(source, path.join(out, to));
  // The many small things take a third of the room this way.
  else await sharp(source).webp({ quality: 88, alphaQuality: 92, effort: 6 }).toFile(path.join(out, to));
}));
const river = path.join(drafts, 'river/layout.json');
if (existsSync(river)) {
  const { bridge, fish } = await json(river);
  await writeFile(path.join(out, 'layout.json'), `${JSON.stringify({ ...cast, bridge, fish }, null, 2)}\n`);
}
console.log(missing.length ? `Not painted yet: ${missing.join(', ')}` : 'All pictures are in the app.');
