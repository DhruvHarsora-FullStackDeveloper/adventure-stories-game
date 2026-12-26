import levelsJson from '../../assets/audio/levels.json';

/** Loudness of each line, 20 values a second. */
export const levels: Record<string, number[]> = levelsJson;
export const LEVELS_PER_SECOND = 20;

export const lineAudio: Record<string, number> = {
  arrive: require('../../assets/audio/arrive.m4a'),
  howCross: require('../../assets/audio/howCross.m4a'),
  askBridge: require('../../assets/audio/askBridge.m4a'),
  askStones: require('../../assets/audio/askStones.m4a'),
  nudgeChoice: require('../../assets/audio/nudgeChoice.m4a'),
  flower: require('../../assets/audio/flower.m4a'),
  fish: require('../../assets/audio/fish.m4a'),
  takeBridge: require('../../assets/audio/takeBridge.m4a'),
  someone: require('../../assets/audio/someone.m4a'),
  tillyHello: require('../../assets/audio/tillyHello.m4a'),
  tillyClue: require('../../assets/audio/tillyClue.m4a'),
  thanks: require('../../assets/audio/thanks.m4a'),
  pattern: require('../../assets/audio/pattern.m4a'),
  whatNext: require('../../assets/audio/whatNext.m4a'),
  afterMoon: require('../../assets/audio/afterMoon.m4a'),
  lookAgain: require('../../assets/audio/lookAgain.m4a'),
  hopAcross: require('../../assets/audio/hopAcross.m4a'),
  didIt: require('../../assets/audio/didIt.m4a'),
  onward: require('../../assets/audio/onward.m4a'),
};

export const soundAudio = {
  tap: require('../../assets/audio/tap.m4a'),
  hop: require('../../assets/audio/hop.m4a'),
  splash: require('../../assets/audio/splash.m4a'),
  again: require('../../assets/audio/again.m4a'),
  chime: require('../../assets/audio/chime.m4a'),
  reward: require('../../assets/audio/reward.m4a'),
};
export type SoundName = keyof typeof soundAudio;

export const riverAudio: number = require('../../assets/audio/river.m4a');
