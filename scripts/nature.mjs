// The sounds behind the start screen, made from nothing: a jungle by day, a hill at night, and a
// meadow with a party far away. Every animal has its own place, left or right, near or far.
// Everything wraps around at the end, so the recordings repeat without a seam. Used by build-audio.mjs.
export const RATE = 44100;
const SECONDS = 40;
const N = RATE * SECONDS;

const random = (seed) => {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Noise between two pitches. It runs around twice, so the filters have settled at the seam. */
const wind = (seed, low, high, gain) => {
  const r = random(seed), noise = Float32Array.from({ length: N }, () => r() * 2 - 1), out = new Float32Array(N);
  const a = 1 - Math.exp((-2 * Math.PI * high) / RATE), b = 1 - Math.exp((-2 * Math.PI * low) / RATE);
  let x = 0, y = 0, z = 0;
  for (let i = -N; i < N; i++) {
    x += a * (noise[(i + N) % N] - x);
    y += a * (x - y);
    z += b * (y - z);
    if (i >= 0) out[i] = (y - z) * gain;
  }
  return out;
};
/** A slow swell that fits a whole number of times into the recording. */
const swell = (i, times, phase) => 0.5 + 0.5 * Math.sin((2 * Math.PI * times * i) / N + phase);

/**
 * One whistled syllable. `path` is its pitch over time; `rough` adds the rasp of a parrot.
 */
const whistle = (out, at, { path, long, gain, tremble = 0, rough = 0, overtone = 0.12 }) => {
  const n = Math.round(long * RATE), from = Math.round(at * RATE);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, k = t * (path.length - 1), j = Math.min(Math.floor(k), path.length - 2), q = k - j;
    const smooth = q * q * (3 - 2 * q), sec = i / RATE;
    const f = path[j] + (path[j + 1] - path[j]) * smooth + tremble * Math.sin(2 * Math.PI * 27 * sec) + rough * Math.sin(2 * Math.PI * 145 * sec);
    phase += (2 * Math.PI * f) / RATE;
    const open = Math.min(1, t / 0.12) * Math.min(1, (1 - t) / 0.3), level = Math.sin((open * Math.PI) / 2) ** 2;
    out[(((from + i) % N) + N) % N] += gain * level * (Math.sin(phase) + overtone * Math.sin(2 * phase) + overtone * 0.4 * Math.sin(3 * phase));
  }
};

/** One tooth of a music box. */
const pluck = (out, at, f, gain) => {
  const from = Math.round(at * RATE);
  for (let i = 0; i < RATE * 1.4; i++) {
    const t = i / RATE, fade = Math.min(1, t * 400) * Math.exp(-t * 4.2);
    out[(from + i) % N] += gain * fade * (Math.sin(2 * Math.PI * f * t) + 0.22 * Math.exp(-t * 9) * Math.sin(2 * Math.PI * f * 3.01 * t));
  }
};

/** What each kind of animal sings. No two songs are exactly the same. */
const songs = {
  // A mellow flute, like an oriole.
  oriole: (out, at, r, gain) => {
    const tunes = [[[1500, 2050], [2100, 1650], [1700, 2350, 1500]], [[1900, 1600], [1550, 2200, 2000], [1500, 1350]], [[1450, 1900, 1750], [2250, 1500]]];
    let t = at;
    for (const path of tunes[Math.floor(r() * tunes.length)]) {
      const long = 0.2 + r() * 0.14, lift = 0.96 + r() * 0.08;
      whistle(out, t, { path: path.map((f) => f * lift), long, gain, overtone: 0.18 });
      t += long + 0.05 + r() * 0.07;
    }
  },
  // Two notes again and again: tea-cher, tea-cher.
  tit: (out, at, r, gain) => {
    const times = 3 + Math.floor(r() * 3);
    for (let i = 0; i < times; i++) {
      whistle(out, at + i * 0.36, { path: [4300, 4050], long: 0.12, gain });
      whistle(out, at + i * 0.36 + 0.16, { path: [3250, 3150], long: 0.13, gain: gain * 0.9 });
    }
  },
  // A fast falling trill.
  warbler: (out, at, r, gain) => {
    const count = 14 + Math.floor(r() * 6);
    for (let i = 0; i < count; i++) {
      const f = 5200 - i * 85 + r() * 60;
      whistle(out, at + i * 0.066, { path: [f + 700, f - 500], long: 0.05, gain: gain * Math.min(1, 0.3 + i * 0.12) });
    }
  },
  // Deep and far away: hoo, hoo-hoo.
  dove: (out, at, r, gain) => {
    for (const [t, long, f] of [[0, 0.5, 455], [0.75, 0.28, 480], [1.1, 0.55, 440]]) {
      whistle(out, at + t, { path: [f * 0.94, f, f * 0.97], long, gain, overtone: 0.06 });
    }
  },
  // A small green parrot, chatting.
  parrot: (out, at, r, gain) => {
    let t = at;
    for (let i = 0; i < 3 + r() * 3; i++) {
      whistle(out, t, { path: [2500 + r() * 300, 3300 + r() * 300, 2700], long: 0.09 + r() * 0.05, gain, rough: 260, overtone: 0.3 });
      t += 0.15 + r() * 0.12;
    }
  },
  // A long note that climbs, as from the deep jungle.
  caller: (out, at, r, gain) => {
    for (let i = 0; i < 3; i++) whistle(out, at + i * 0.62, { path: [1050 + i * 70, 1150 + i * 70, 1750 + i * 110], long: 0.42, gain: gain * (0.7 + i * 0.15), tremble: 12, overtone: 0.1 });
  },
  // Hoo ... hoo-hoo-hooo.
  owl: (out, at, r, gain) => {
    for (const [t, long, f] of [[0, 0.42, 372], [0.95, 0.2, 380], [1.22, 0.2, 380], [1.5, 0.75, 366]]) {
      whistle(out, at + t, { path: [f * 0.92, f, f * 0.95], long, gain, overtone: 0.08, tremble: 3 });
    }
  },
  // A small frog at the pond.
  frog: (out, at, r, gain) => {
    const times = 2 + Math.floor(r() * 3);
    for (let i = 0; i < times; i++) whistle(out, at + i * 0.34, { path: [520, 690, 610], long: 0.17, gain, rough: 110, overtone: 0.35 });
  },
  cuckoo: (out, at, r, gain) => {
    for (let i = 0; i < 3; i++) {
      whistle(out, at + i * 1.25, { path: [780, 787, 770], long: 0.2, gain, overtone: 0.08 });
      whistle(out, at + i * 1.25 + 0.36, { path: [655, 660, 648], long: 0.32, gain, overtone: 0.08 });
    }
  },
  // A cricket that never stops: three short beats, a rest. It fits a whole number of times.
  cricket: (out, at, r, gain) => {
    const times = 64, pitch = 4150 + r() * 500;
    for (let i = 0; i < times; i++) for (let k = 0; k < 3; k++) {
      whistle(out, at + (i * SECONDS) / times + k * 0.052, { path: [pitch, pitch * 1.01], long: 0.034, gain: gain * (0.6 + 0.4 * Math.sin((i / times) * Math.PI * 8 + at * 9)), overtone: 0.05 });
    }
  },
  // A music box at a party behind the hill. Sixteen bars fill the recording exactly.
  musicBox: (out, at, r, gain) => {
    const C = 1046.5, note = { c: C, d: C * 1.1225, e: C * 1.2599, g: C * 1.4983, a: C * 1.6818, C: C * 2, D: C * 2.2449 };
    const one = 'e.g.a.g.|e.gec...|d.e.g.e.|d.....g.', two = 'e.g.a.C.|a.g.e...|d.e.g.d.|c.......', three = 'C.a.g.a.|C.D.C...|a.g.e.g.|a...g...';
    const beats = [one, two, three, two].join('|').replaceAll('|', '');
    [...beats].forEach((letter, i) => { if (note[letter]) pluck(out, at + (i * SECONDS) / beats.length, note[letter], gain * (i % 8 ? 0.85 : 1)); });
  },
};

/**
 * The places. `program` says who sings when, how loud, how far to the left (-1) or right (1), and
 * how far away (0-1). The other numbers are how loud the leaves, tree tops, stream and insects are.
 */
const PLACES = {
  jungle: {
    leaves: 0.21, tops: 0.05, stream: 0.07, insects: 0.075, gain: 1.5,
    program: [
      ['oriole', 1.2, 0.12, -0.5, 0.35], ['tit', 4.4, 0.05, 0.6, 0.3], ['dove', 6.8, 0.09, 0.2, 0.8],
      ['warbler', 9.9, 0.05, -0.75, 0.4], ['oriole', 12.2, 0.09, 0.45, 0.6], ['parrot', 14.8, 0.035, 0.85, 0.55],
      ['caller', 17.1, 0.07, -0.3, 0.8], ['tit', 20.4, 0.035, -0.6, 0.55], ['oriole', 22.6, 0.12, -0.4, 0.35],
      ['dove', 24.6, 0.08, 0.25, 0.8], ['warbler', 27.4, 0.045, 0.7, 0.45], ['oriole', 29.6, 0.08, 0.5, 0.65],
      ['parrot', 31.6, 0.03, -0.85, 0.6], ['tit', 33.3, 0.05, 0.55, 0.3], ['caller', 35.4, 0.06, 0.1, 0.85],
      ['oriole', 38.6, 0.1, -0.55, 0.45],
    ],
  },
  crickets: {
    leaves: 0.13, tops: 0.015, stream: 0.03, insects: 0.02, gain: 1.5,
    program: [
      ['cricket', 0, 0.026, -0.7, 0.2], ['cricket', 0.31, 0.02, 0.75, 0.35], ['cricket', 0.17, 0.011, 0.1, 0.8],
      ['owl', 3.2, 0.13, 0.5, 0.75], ['frog', 7.4, 0.045, -0.8, 0.5], ['frog', 9.6, 0.03, -0.55, 0.7], ['owl', 14.2, 0.08, -0.4, 0.95],
      ['frog', 19.1, 0.045, -0.8, 0.5], ['owl', 23.4, 0.13, 0.5, 0.75], ['frog', 28.3, 0.035, 0.85, 0.6], ['frog', 30.2, 0.045, -0.8, 0.5], ['owl', 34.6, 0.07, -0.4, 0.95],
    ],
  },
  meadow: {
    leaves: 0.12, tops: 0.035, stream: 0, insects: 0.03, gain: 1.5,
    program: [
      ['musicBox', 0, 0.045, 0.15, 0.55],
      ['tit', 1.8, 0.045, -0.6, 0.3], ['warbler', 5.6, 0.045, 0.7, 0.4], ['cuckoo', 9.4, 0.06, -0.35, 0.85], ['oriole', 14.6, 0.07, 0.5, 0.4],
      ['tit', 18.2, 0.04, 0.65, 0.4], ['warbler', 21.7, 0.045, -0.7, 0.35], ['oriole', 25.3, 0.07, -0.5, 0.45], ['cuckoo', 29.1, 0.05, 0.4, 0.9],
      ['tit', 34.2, 0.045, -0.55, 0.3], ['warbler', 37.2, 0.035, 0.6, 0.5],
    ],
  },
};
export const NATURE = Object.keys(PLACES);

/** Echo between the trees: many short reflections that die away. */
const echo = (dry, seed) => {
  const r = random(seed), out = new Float32Array(N);
  for (let k = 0; k < 110; k++) {
    const late = 0.018 + (k / 110) ** 1.4 * 1.5 + r() * 0.012, by = Math.round(late * RATE), gain = (r() < 0.5 ? -1 : 1) * 0.16 * Math.exp(-late * 3.4);
    for (let i = 0; i < N; i++) out[i] += gain * dry[(i - by + N) % N];
  }
  // Leaves swallow the high notes.
  let soft = 0;
  for (let i = -RATE; i < N; i++) {
    soft += 0.28 * (out[(i + N) % N] - soft);
    if (i >= 0) out[i] = soft;
  }
  return out;
};

/**
 * Renders the recording of one place.
 * @param {string} name - One of NATURE.
 * @returns {Buffer} Two channels of 16 bit sound at 44.1 kHz.
 */
export function renderNature(name) {
  const place = PLACES[name];
  const sides = [new Float32Array(N), new Float32Array(N)], far = [new Float32Array(N), new Float32Array(N)];
  const r = random(41);
  for (const [who, at, gain, side, away] of place.program) {
    const one = new Float32Array(N);
    songs[who](one, at, r, gain);
    const angle = ((side + 1) * Math.PI) / 4, pan = [Math.cos(angle), Math.sin(angle)];
    for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) {
      if (!one[i]) continue;
      sides[c][i] += one[i] * pan[c] * (1 - away * 0.75);
      far[c][i] += one[i] * (0.3 + pan[c] * 0.7) * (0.5 + away);
    }
  }
  const pcm = new Int16Array(N * 2);
  for (let c = 0; c < 2; c++) {
    const trees = echo(far[c], 70 + c), leaves = wind(3 + c, 260, 1500, place.leaves), tops = wind(13 + c, 1400, 5200, place.tops), stream = wind(23 + c, 500, 2400, place.stream), hiss = wind(33 + c, 4600, 7600, place.insects);
    for (let i = 0; i < N; i++) {
      const t = i / RATE;
      const gust = 0.35 + 0.65 * (swell(i, 3, c * 0.5) * 0.6 + swell(i, 7, 1.3 + c * 0.7) * 0.4) ** 1.5;
      // Insects sing in waves, with a fast beat inside.
      const insects = hiss[i] * swell(i, 5, 2 + c * 1.9) ** 2 * (0.55 + 0.45 * Math.sin(2 * Math.PI * 42 * t));
      const v = sides[c][i] + trees[i] + (leaves[i] + tops[i]) * gust + stream[i] + insects;
      pcm[i * 2 + c] = Math.max(-1, Math.min(1, Math.tanh(v * place.gain))) * 30000;
    }
  }
  return Buffer.from(pcm.buffer);
}
