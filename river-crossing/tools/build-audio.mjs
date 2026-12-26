// Makes PLACEHOLDER narration (macOS `say`) and simple synthesized sounds.
// Needs macOS + ffmpeg. Replace assets/audio/*.m4a with real recordings of the
// same names, then run with --levels-only to refresh the lip-sync data.
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { riverCrossing } from '../src/story/riverCrossing.ts';

const run = promisify(execFile);
const out = path.join(import.meta.dirname, '../assets/audio');
const levelsOnly = process.argv.includes('--levels-only');
const LEVELS_PER_SECOND = 20;

const voices = {
  narrator: { voice: 'Samantha', rate: 145, pitch: 1 },
  mia: { voice: 'Karen', rate: 165, pitch: 1.2 },
  oliver: { voice: 'Daniel', rate: 165, pitch: 1.42 },
  tilly: { voice: 'Moira', rate: 140, pitch: 0.9 },
};

const aac = ['-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '80k'];
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

async function narrate(id, line, tmp) {
  const { voice, rate, pitch } = voices[line.speaker];
  const raw = path.join(tmp, `${id}.aiff`);
  await run('say', ['-v', voice, '-r', String(rate), '-o', raw, line.text]);
  const filter = [
    'aresample=44100',
    `asetrate=${Math.round(44100 * pitch)}`,
    'aresample=44100',
    `atempo=${(1 / pitch).toFixed(4)}`,
    'loudnorm=I=-17:TP=-2',
    'apad=pad_dur=0.25',
  ].join(',');
  await ffmpeg('-i', raw, '-af', filter, ...aac, path.join(out, `${id}.m4a`));
}

/** Loudness over time, 0–1, so mouths open with the actual recording. */
async function levels(id) {
  const rate = 8000;
  const { stdout } = await run(
    'ffmpeg',
    ['-v', 'error', '-i', path.join(out, `${id}.m4a`), '-f', 's16le', '-ac', '1', '-ar', String(rate), '-'],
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

const sounds = {
  // Last second is cross-faded into the first so the loop has no click.
  river: [
    ...noise('pink', 13),
    ...tone([chirp(2, 3100), chirp(2.35, 3400), chirp(6.6, 2700), chirp(9.8, 3300), chirp(10.1, 3000)].join('+'), 13),
    '-filter_complex',
    '[0]highpass=f=250,lowpass=f=1500,tremolo=f=0.4:d=0.25,volume=0.5[w];[w][1]amix=2:normalize=0,asplit[a][b];' +
      '[a]atrim=0:12,asetpts=PTS-STARTPTS,afade=t=in:d=1[x];[b]atrim=12:13,asetpts=PTS-STARTPTS,afade=t=out:d=1[y];[x][y]amix=2:normalize=0:duration=first',
  ],
  splash: [...noise('white', 0.5), '-af', 'highpass=f=500,lowpass=f=3800,afade=t=in:d=0.03,afade=t=out:st=0.05:d=0.45,volume=0.35'],
  hop: tone('0.45*exp(-16*t)*sin(2*PI*(220+500*t)*t)', 0.3),
  tap: tone('0.35*exp(-22*t)*sin(2*PI*(520+900*t)*t)', 0.25),
  again: tone(`${bell(0, 392, 0.2)}+${bell(0.16, 349, 0.2)}`, 0.9),
  chime: tone([bell(0, 659, 0.2), bell(0.1, 784, 0.2), bell(0.2, 1047, 0.2)].join('+'), 1.5),
  reward: tone([523, 659, 784, 1047, 1319].map((f, i) => bell(i * 0.13, f, 0.16)).join('+'), 2.2),
};

const lines = Object.entries(riverCrossing.lines);
const lipSync = {};
const jobs = [
  ...(levelsOnly ? [] : Object.entries(sounds).map(([id, args]) => () => ffmpeg(...args, ...aac, path.join(out, `${id}.m4a`)))),
  ...lines.map(([id, line]) => async () => {
    if (!levelsOnly) await narrate(id, line, tmp);
    lipSync[id] = await levels(id);
  }),
];

const tmp = await mkdtemp(path.join(tmpdir(), 'narration-'));
try {
  const workers = Math.max(2, Math.min(4, availableParallelism() >> 1));
  await Promise.all(Array.from({ length: workers }, async () => { while (jobs.length) await jobs.shift()(); }));
} finally {
  await rm(tmp, { recursive: true });
}
const sorted = Object.fromEntries(lines.map(([id]) => [id, lipSync[id]]));
await writeFile(path.join(out, 'levels.json'), JSON.stringify(sorted) + '\n');
console.log(`Wrote ${lines.length} lines and ${levelsOnly ? 0 : Object.keys(sounds).length} sounds.`);
