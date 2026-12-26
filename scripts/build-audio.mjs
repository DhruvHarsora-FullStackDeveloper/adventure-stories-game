// Makes PLACEHOLDER narration (macOS `say`) and simple synthesized sounds.
// Needs macOS + ffmpeg. Replace src/assets/magicalForest/audio/<story>/*.m4a with real recordings of
// the same names, then run with --levels-only to refresh the lip-sync data.
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { promisify } from 'node:util';
import { NATURE, RATE, renderNature } from './nature.mjs';

// The app's own files import each other without `.ts`; Node wants to see it.
registerHooks({
  resolve: (name, context, next) => next(name.startsWith('.') && !path.extname(name) ? `${name}.ts` : name, context),
});
const from = '../src/stories/magical-forest';
const stories = {
  lostCrystal: (await import(`${from}/LostCrystalStory.ts`)).LostCrystalStory,
  littleStar: (await import(`${from}/LittleStarStory.ts`)).LittleStarStory,
  surpriseParty: (await import(`${from}/SurprisePartyStory.ts`)).SurprisePartyStory,
};

const run = promisify(execFile);
const english = JSON.parse(await readFile(path.join(import.meta.dirname, '../src/translations/en.json'), 'utf8'));
const out = path.join(import.meta.dirname, '../src/assets/magicalForest/audio');
const guide = path.join(import.meta.dirname, '../src/assets/howToPlay');
const levelsOnly = process.argv.includes('--levels-only');
/** Name stories, lines or sounds to redo only those: build-audio.mjs littleStar lostCrystal/oakAsk rumble */
const only = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const wanted = (...names) => !only.length || names.some((name) => only.includes(name));
const LEVELS_PER_SECOND = 20;

const voices = {
  narrator: { voice: 'Samantha', rate: 145, pitch: 1 },
  mia: { voice: 'Karen', rate: 165, pitch: 1.2 },
  oliver: { voice: 'Daniel', rate: 165, pitch: 1.42 },
  tilly: { voice: 'Moira', rate: 140, pitch: 0.9 },
  pip: { voice: 'Samantha', rate: 165, pitch: 1.45 },
  twinkle: { voice: 'Karen', rate: 170, pitch: 1.55 },
  owl: { voice: 'Daniel', rate: 140, pitch: 0.92 },
};

const aac = ['-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '80k'];
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

async function narrate(id, speaker, tmp, words, folder) {
  const { voice, rate, pitch } = voices[speaker];
  const raw = path.join(tmp, `${path.basename(folder)}-${id}.aiff`);
  await run('say', ['-v', voice, '-r', String(rate), '-o', raw, words]);
  const filter = [
    'aresample=44100',
    `asetrate=${Math.round(44100 * pitch)}`,
    'aresample=44100',
    `atempo=${(1 / pitch).toFixed(4)}`,
    'loudnorm=I=-17:TP=-2',
    'apad=pad_dur=0.25',
  ].join(',');
  await ffmpeg('-i', raw, '-af', filter, ...aac, path.join(folder, `${id}.m4a`));
}

/** Loudness over time, 0–1, so mouths open with the actual recording. */
async function levels(folder, id) {
  const rate = 8000;
  const { stdout } = await run(
    'ffmpeg',
    ['-v', 'error', '-i', path.join(folder, `${id}.m4a`), '-f', 's16le', '-ac', '1', '-ar', String(rate), '-'],
    { encoding: 'buffer', maxBuffer: 1 << 26 },
  );
  const pcm = new Int16Array(stdout.buffer, stdout.byteOffset, stdout.length >> 1);
  const size = rate / LEVELS_PER_SECOND;
  const rms = [];
  for (let i = 0; i < pcm.length; i += size) {
    const chunk = pcm.subarray(i, i + size);
    rms.push(Math.sqrt(chunk.reduce((sum, v) => sum + v * v, 0) / chunk.length));
  }
  const peak = Math.max(...rms, 1);
  return rms.map((v) => Math.round(Math.min(1, (v / peak) * 1.2) * 100) / 100);
}

const chirp = (at, f) =>
  `0.05*sin(2*PI*(${f}+900*sin(38*(t-${at})))*(t-${at}))*between(t,${at},${at + 0.22})*sin(PI*(t-${at})/0.22)`;
const bell = (at, f, gain) =>
  `${gain}*gte(t,${at})*exp(-4*(t-${at}))*(sin(2*PI*${f}*(t-${at}))+0.3*sin(4*PI*${f}*(t-${at})))`;
const tone = (expr, seconds) => ['-f', 'lavfi', '-i', `aevalsrc='${expr}':s=44100:d=${seconds}`];
const noise = (color, seconds) => ['-f', 'lavfi', '-i', `anoisesrc=color=${color}:d=${seconds}:r=44100:seed=7`];

/** A 12 second loop: the last second is cross-faded into the first so it has no click. */
const loop = (bed, birds) => [
  ...noise('pink', 13),
  ...tone(birds, 13),
  '-filter_complex',
  `[0]${bed}[w];[w][1]amix=2:normalize=0,asplit[a][b];` +
    '[a]atrim=0:12,asetpts=PTS-STARTPTS,afade=t=in:d=1[x];[b]atrim=12:13,asetpts=PTS-STARTPTS,afade=t=out:d=1[y];[x][y]amix=2:normalize=0:duration=first',
];
const drop = (at, f) => `0.09*gte(t,${at})*exp(-14*(t-${at}))*sin(2*PI*(${f}+260*(t-${at}))*(t-${at}))`;

const claps = [0.27, 0.31, 0.25, 0.34, 0.29].flatMap((pace, who) =>
  Array.from({ length: 11 }, (_, i) => [(who * 0.053 + i * pace).toFixed(3), (0.32 + ((who * 7 + i * 3) % 5) * 0.05).toFixed(2)]).filter(([at]) => Number(at) < 2.7));

const sounds = {
  river: loop(
    'highpass=f=250,lowpass=f=1500,tremolo=f=0.4:d=0.25,volume=0.5',
    [chirp(2, 3100), chirp(2.35, 3400), chirp(6.6, 2700), chirp(9.8, 3300), chirp(10.1, 3000)].join('+'),
  ),
  forest: loop(
    'highpass=f=180,lowpass=f=700,tremolo=f=0.15:d=0.5,volume=0.22',
    [chirp(1.2, 3300), chirp(1.5, 3600), chirp(1.8, 3300), chirp(4.7, 2600), chirp(7.3, 3500), chirp(7.6, 3200), chirp(10.4, 2800)].join('+'),
  ),
  cave: loop(
    'lowpass=f=320,tremolo=f=0.12:d=0.4,volume=0.3',
    [drop(1.4, 900), drop(4.1, 1150), drop(4.35, 820), drop(8.2, 980), drop(10.6, 1240)].join('+'),
  ),
  // Crickets, and a far away hoot.
  night: loop(
    'highpass=f=150,lowpass=f=600,tremolo=f=0.12:d=0.5,volume=0.16',
    [...[0.4, 2.1, 3.9, 5.6, 7.2, 9.1, 10.8].flatMap((at) => [0, 0.09, 0.18].map((d) => `0.02*sin(2*PI*4300*t)*between(t,${(at + d).toFixed(2)},${(at + d + 0.055).toFixed(3)})`)),
      ...[[6.2, 0.3], [6.7, 0.6]].map(([at, long]) => `0.05*sin(2*PI*390*t)*between(t,${at},${at + long})*sin(PI*(t-${at})/${long})`)].join('+'),
  ),
  rumble: [...noise('brown', 2.4), '-af', 'lowpass=f=240,tremolo=f=9:d=0.45,afade=t=in:d=0.2,afade=t=out:st=1.7:d=0.7,volume=1.6'],
  splash: [...noise('white', 0.5), '-af', 'highpass=f=500,lowpass=f=3800,afade=t=in:d=0.03,afade=t=out:st=0.05:d=0.45,volume=0.35'],
  hop: tone('0.45*exp(-16*t)*sin(2*PI*(220+500*t)*t)', 0.3),
  tap: tone('0.35*exp(-22*t)*sin(2*PI*(520+900*t)*t)', 0.25),
  again: tone(`${bell(0, 392, 0.2)}+${bell(0.16, 349, 0.2)}`, 0.9),
  chime: tone([bell(0, 659, 0.2), bell(0.1, 784, 0.2), bell(0.2, 1047, 0.2)].join('+'), 1.5),
  // The light goes out: bells that fall and fade.
  dim: tone([1047, 880, 698, 523, 392].map((f, i) => bell(i * 0.2, f, 0.13)).join('+'), 2.4),
  // Many small claps, a few people each at their own speed.
  clap: [
    ...tone(claps.map(([at, gain], i) => `${gain}*random(${i % 8})*gte(t,${at})*lt(t,${(Number(at) + 0.09).toFixed(3)})*exp(-55*(t-${at}))`).join('+'), 2.8),
    '-af', 'highpass=f=700,lowpass=f=4200,afade=t=in:d=0.1,afade=t=out:st=2:d=0.8,volume=1.5',
  ],
  // The three notes of the singing flowers.
  noteYellow: tone(`${bell(0, 523, 0.3)}+${bell(0.02, 1046, 0.08)}`, 1.1),
  notePink: tone(`${bell(0, 659, 0.3)}+${bell(0.02, 1318, 0.08)}`, 1.1),
  noteBlue: tone(`${bell(0, 784, 0.3)}+${bell(0.02, 1568, 0.08)}`, 1.1),
  // Instruments to recognize.
  drum: tone([0, 0.42, 0.63, 0.84].map((at) => `0.8*gte(t,${at})*exp(-11*(t-${at}))*sin(2*PI*(95+70*exp(-30*(t-${at})))*(t-${at}))`).join('+'), 1.6),
  bell: tone([0, 0.45, 0.9].map((at) => `gte(t,${at})*exp(-5*(t-${at}))*(0.16*sin(2*PI*1480*(t-${at}))+0.1*sin(2*PI*2210*(t-${at}))+0.06*sin(2*PI*3990*(t-${at})))`).join('+'), 1.9),
  horn: tone([[0, 0.28, 349], [0.32, 0.9, 523]].map(([at, long, f]) => `between(t,${at},${at + long})*min(1,(t-${at})*30)*min(1,(${at + long}-t)*20)*(0.12*sin(2*PI*${f}*t)+0.08*sin(4*PI*${f}*t)+0.05*sin(6*PI*${f}*t))`).join('+'), 1.3),
  // A star flies up.
  rise: tone([392, 523, 659, 784, 1047, 1319, 1568].map((f, i) => bell(i * 0.17, f, 0.12)).join('+'), 2.6),
  reward: tone([523, 659, 784, 1047, 1319].map((f, i) => bell(i * 0.13, f, 0.16)).join('+'), 2.2),
};

/** A place for the start screen, in stereo. */
async function nature(name, tmp) {
  const raw = path.join(tmp, `${name}.raw`);
  await writeFile(raw, renderNature(name));
  await ffmpeg('-f', 's16le', '-ar', String(RATE), '-ac', '2', '-i', raw, '-c:a', 'aac', '-b:a', '96k', path.join(out, `${name}.m4a`));
}

const known = Object.keys(sounds).concat(NATURE, Object.entries(stories).flatMap(([name, { lines }]) => [name, ...Object.keys(lines).map((id) => `${name}/${id}`)]), ['tap', 'drag', 'listen', 'badges'].map((id) => `guide-${id}`));
const unknown = only.filter((name) => !known.includes(name));
if (unknown.length) throw new Error(`Not found: ${unknown.join(', ')}`);

const folderOf = (name) => path.join(out, name);
const lipSync = Object.fromEntries(await Promise.all(Object.keys(stories).map(async (name) =>
  [name, JSON.parse(await readFile(path.join(folderOf(name), 'levels.json'), 'utf8').catch(() => '{}'))])));
const jobs = [
  ...(levelsOnly ? [] : Object.entries(sounds).filter(([id]) => wanted(id)).map(([id, args]) => () => ffmpeg(...args, ...aac, path.join(out, `${id}.m4a`)))),
  ...(levelsOnly ? [] : NATURE.filter((id) => wanted(id)).map((id) => () => nature(id, tmp))),
  ...(levelsOnly ? [] : ['tap', 'drag', 'listen', 'badges'].filter((id) => wanted(`guide-${id}`)).map((id) => () => narrate(id, 'narrator', tmp, english.howToPlay[id], guide))),
  ...Object.entries(stories).flatMap(([name, { lines }]) => Object.entries(lines).filter(([id]) => wanted(name, `${name}/${id}`)).map(([id, speaker]) => async () => {
    if (!levelsOnly) await narrate(id, speaker, tmp, english[`${name}Lines`][id], folderOf(name));
    lipSync[name][id] = await levels(folderOf(name), id);
  })),
];
const count = jobs.length;

await Promise.all([guide, ...Object.keys(stories).map(folderOf)].map((folder) => mkdir(folder, { recursive: true })));
const tmp = await mkdtemp(path.join(tmpdir(), 'narration-'));
try {
  const workers = Math.max(2, Math.min(4, availableParallelism() >> 1));
  await Promise.all(Array.from({ length: workers }, async () => { while (jobs.length) await jobs.shift()(); }));
} finally {
  await rm(tmp, { recursive: true });
}
for (const [name, { lines }] of Object.entries(stories)) {
  const ids = Object.keys(lines);
  await writeFile(path.join(folderOf(name), 'levels.json'), JSON.stringify(Object.fromEntries(ids.map((id) => [id, lipSync[name][id]]))) + '\n');
  await writeFile(path.join(folderOf(name), 'index.ts'), `/** One recording for each line of the story. Written by scripts/build-audio.mjs. */\nexport default {\n${ids.map((id) => `  ${id}: require('./${id}.m4a')`).join(',\n')}\n};\n`);
}
console.log(`Made ${count} recordings and sounds.`);
