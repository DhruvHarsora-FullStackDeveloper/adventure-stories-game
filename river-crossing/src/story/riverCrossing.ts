import type { Scene } from './types';

export const riverCrossing: Scene = {
  id: 'magical-forest/river-crossing',
  start: 'arrive',

  lines: {
    arrive: { speaker: 'narrator', text: 'Oh no! Mia and Oliver have reached a river.' },
    howCross: { speaker: 'narrator', text: 'How can they cross it?' },
    askBridge: { speaker: 'narrator', text: 'Shall they walk over the wooden bridge?' },
    askStones: { speaker: 'narrator', text: 'Or hop across the stepping stones?' },
    nudgeChoice: { speaker: 'narrator', text: 'Tap the bridge, or tap the stones.' },
    flower: { speaker: 'oliver', text: 'This flower has lost its glow.' },
    fish: { speaker: 'mia', text: 'Look! A little fish!' },

    takeBridge: { speaker: 'mia', text: "Let's take the bridge!" },
    someone: { speaker: 'narrator', text: 'Somebody is down in the water. Tap to say hello!' },
    tillyHello: { speaker: 'tilly', text: "Hello there! I'm Tilly the turtle." },
    tillyClue: { speaker: 'tilly', text: 'Look for a cave with three shapes. Circle, square, star!' },
    thanks: { speaker: 'oliver', text: 'Thank you, Tilly!' },

    pattern: { speaker: 'oliver', text: 'Ooh! The stones make a pattern.' },
    whatNext: { speaker: 'narrator', text: 'Sun, moon, sun. What comes next?' },
    afterMoon: { speaker: 'narrator', text: 'Yes, the moon! And what comes after the moon?' },
    lookAgain: { speaker: 'narrator', text: "Let's look again. Sun, moon. Sun, moon." },
    hopAcross: { speaker: 'mia', text: 'We made a path! Hop, hop, hop!' },

    didIt: { speaker: 'oliver', text: 'We did it, Mia!' },
    onward: { speaker: 'narrator', text: 'Mia and Oliver are across the river. Now, on to the cave!' },
  },

  // Oliver always leads, so the friends never have to walk through each other.
  places: {
    offLeft: { mia: { x: -200, y: 715 }, oliver: { x: -70, y: 735 } },
    leftBank: { mia: { x: 545, y: 715 }, oliver: { x: 672, y: 735 } },
    bridgeMid: { mia: { x: 905, y: 580 }, oliver: { x: 1015, y: 575 } },
    rightBank: { mia: { x: 1345, y: 715 }, oliver: { x: 1475, y: 735 } },
  },

  routes: {
    arrive: { mode: 'walk', end: 'leftBank', via: [] },
    ontoBridge: { mode: 'walk', end: 'bridgeMid', via: [{ x: 770, y: 622 }] },
    offBridge: { mode: 'walk', end: 'rightBank', via: [{ x: 1200, y: 622 }] },
    hopStones: {
      mode: 'hop',
      end: 'rightBank',
      via: [
        { x: 712, y: 748 },
        { x: 795, y: 762 },
        { x: 890, y: 744 },
        { x: 985, y: 762 },
        { x: 1080, y: 744 },
        { x: 1175, y: 762 },
        { x: 1275, y: 742 },
      ],
    },
  },

  shots: {
    wide: { x: 1000, y: 450, zoom: 1 },
    bridge: { x: 985, y: 570, zoom: 1.45 },
    stones: { x: 925, y: 740, zoom: 1.25 },
  },

  extras: [
    { target: 'flower', line: 'flower' },
    { target: 'fish', line: 'fish' },
  ],

  discoveries: [
    { id: 'turtle', label: 'Tilly the turtle' },
    { id: 'pattern', label: 'The stone pattern' },
  ],

  nodes: {
    arrive: {
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'arrive' },
        { do: 'say', line: 'howCross' },
      ],
      exit: { kind: 'next', to: 'choose' },
    },
    choose: {
      place: 'leftBank',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'askBridge', highlight: 'bridge' },
        { do: 'say', line: 'askStones', highlight: 'stones' },
      ],
      exit: {
        kind: 'choice',
        nudge: 'nudgeChoice',
        options: [
          { target: 'bridge', to: 'bridge' },
          { target: 'stones', to: 'stones' },
        ],
      },
    },
    bridge: {
      place: 'leftBank',
      steps: [
        { do: 'say', line: 'takeBridge' },
        { do: 'move', route: 'ontoBridge' },
        { do: 'camera', shot: 'bridge' },
        { do: 'turtle', visible: true },
        { do: 'say', line: 'someone', highlight: 'turtle' },
      ],
      exit: { kind: 'tap', target: 'turtle', nudge: 'someone', to: 'turtleTalk' },
    },
    turtleTalk: {
      place: 'bridgeMid',
      discovery: 'turtle',
      steps: [
        { do: 'camera', shot: 'bridge' },
        { do: 'turtle', visible: true },
        { do: 'say', line: 'tillyHello' },
        { do: 'clue', visible: true },
        { do: 'say', line: 'tillyClue' },
        { do: 'say', line: 'thanks' },
        { do: 'clue', visible: false },
        { do: 'turtle', visible: false },
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'offBridge' },
      ],
      exit: { kind: 'next', to: 'across' },
    },
    stones: {
      place: 'leftBank',
      steps: [
        { do: 'say', line: 'pattern' },
        { do: 'camera', shot: 'stones' },
        { do: 'say', line: 'whatNext', highlight: 'stones' },
      ],
      exit: {
        kind: 'puzzle',
        nudge: 'whatNext',
        puzzle: {
          kind: 'pattern',
          sequence: ['sun', 'moon', 'sun', 'moon', 'sun'],
          given: 3,
          tray: ['heart', 'moon', 'sun'],
          lines: { hint: 'lookAgain', next: 'afterMoon' },
        },
        to: 'stonesSolved',
      },
    },
    stonesSolved: {
      place: 'leftBank',
      discovery: 'pattern',
      steps: [
        { do: 'say', line: 'hopAcross' },
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'hopStones' },
      ],
      exit: { kind: 'next', to: 'across' },
    },
    across: {
      place: 'rightBank',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'didIt' },
        { do: 'say', line: 'onward' },
      ],
      exit: { kind: 'end' },
    },
  },
};
