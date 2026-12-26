import { ARRIVE, LEAVE, LEFT, OFF_LEFT, OFF_RIGHT, SHOTS, around, layersOf } from './Places';
import type { Prop, SceneDef, Story } from '../../modules/story-player/story/StoryTypes';

const RED_APPLES = [
  { x: 1010, y: 335 },
  { x: 1180, y: 235 },
  { x: 1310, y: 330 },
  { x: 1155, y: 400 }
];
const GREEN_APPLES = [
  { x: 1435, y: 300 },
  { x: 1075, y: 255 }
];

/** Where the candles stand on the cake, by their middle and their foot. */
const CANDLES = [
  { x: 922, y: 506 },
  { x: 1000, y: 398 },
  { x: 1060, y: 398 },
  { x: 1138, y: 506 }
];

/** Makes one entry for each place in a row: `apple1`, `apple2`, and so on. */
const each = <P, T>(name: string, places: P[], make: (place: P, i: number) => T) =>
  Object.fromEntries(places.map((place, i) => [`${name}${i + 1}`, make(place, i)]));

const ALL_CANDLES = CANDLES.map((_, i) => `candle${i + 1}`);
const ALL_FLAMES = CANDLES.map((_, i) => `flame${i + 1}`);
const GREEN = GREEN_APPLES.map((_, i) => `greenApple${i + 1}`);
const RED = RED_APPLES.map((_, i) => `apple${i + 1}`);

/** Colors matter for the apples, so they keep their own: `bright`. */
const apple =
  (art: string) =>
  (at: { x: number; y: number }): Prop => ({
    art,
    box: around(at, 82, 88),
    depth: 'back',
    bright: true,
    appear: 'pop'
  });

/** Pip waits beside the picture until the surprise. */
const COMING = { pip: { x: 2150, y: 745 } };
const PARTY_PLACES: SceneDef['places'] = {
  offLeft: { ...OFF_LEFT, ...COMING },
  left: { ...LEFT, ...COMING },
  offRight: { ...OFF_RIGHT, ...COMING },
  together: { ...LEFT, pip: { x: 1345, y: 745 } }
};

/**
 * The Surprise Party: it is Pip's birthday, and everybody prepares a party in secret.
 * The words are in `translations/en.json` under `surprisePartyLines`.
 */
export const SurprisePartyStory: Story = {
  id: 'surprise-party',
  start: 'hook',
  discoveries: [],
  badges: [
    { id: 'secret', from: 'hook' },
    { id: 'letters', from: 'friends' },
    { id: 'apples', from: 'orchard' },
    { id: 'berries', from: 'berries' },
    { id: 'flags', from: 'decorate' },
    { id: 'cake', from: 'cake' },
    { id: 'presents', from: 'presents' },
    { id: 'music', from: 'music' },
    { id: 'candles', from: 'candles' },
    { id: 'party', from: 'pipComes' }
  ],

  // Who says each line.
  lines: {
    hookDay: 'narrator',
    hookLetter: 'narrator',
    ideaRead: 'mia',
    ideaForgot: 'oliver',
    ideaParty: 'mia',
    badgeSecret: 'narrator',
    ideaOnward: 'oliver',
    letterArrive: 'narrator',
    letterAsk: 'narrator',
    letterHint: 'narrator',
    letterRabbit: 'oliver',
    letterTurtle: 'tilly',
    letterOwl: 'owl',
    badgeLetters: 'narrator',
    letterOnward: 'tilly',
    applesArrive: 'mia',
    applesAsk: 'narrator',
    applesGreen: 'narrator',
    applesOne: 'narrator',
    applesTwo: 'narrator',
    applesThree: 'narrator',
    applesFour: 'narrator',
    badgeApples: 'narrator',
    berriesHave: 'oliver',
    berriesThree: 'narrator',
    berriesCount: 'narrator',
    berriesMost: 'narrator',
    badgeBerries: 'narrator',
    berriesOnward: 'mia',
    flagsArrive: 'oliver',
    flagsAsk: 'narrator',
    flagsAfter: 'narrator',
    flagsHint: 'narrator',
    badgeFlags: 'narrator',
    cakeArrive: 'tilly',
    cakeAsk: 'narrator',
    cakeHint: 'narrator',
    cakeBig: 'narrator',
    cakeMiddle: 'narrator',
    badgeCake: 'narrator',
    cakeOnward: 'mia',
    giftsArrive: 'mia',
    giftsAsk: 'narrator',
    giftsHint: 'narrator',
    giftsRed: 'narrator',
    giftsBlue: 'narrator',
    giftsGreen: 'narrator',
    badgePresents: 'narrator',
    musicArrive: 'oliver',
    musicDrum: 'narrator',
    musicNot: 'narrator',
    musicBell: 'narrator',
    badgeMusic: 'narrator',
    musicOnward: 'mia',
    candlesArrive: 'tilly',
    candlesAsk: 'narrator',
    candlesOne: 'narrator',
    candlesTwo: 'narrator',
    candlesThree: 'narrator',
    candlesFour: 'narrator',
    badgeCandles: 'narrator',
    candlesHush: 'owl',
    surprisePip: 'pip',
    surpriseAsk: 'narrator',
    surpriseShout: 'mia',
    surpriseJoy: 'pip',
    surpriseBlow: 'narrator',
    endThanks: 'pip',
    endBadge: 'narrator'
  },

  scenes: {
    entrance: {
      layers: layersOf('entrance'),
      mood: 'autumn',
      ambience: 'forest',
      props: {
        letter: {
          art: 'letter',
          bright: true,
          box: { x: 1050, y: 580, width: 180, height: 137 },
          depth: 'back',
          idle: 'float',
          appear: 'pop'
        }
      },
      targets: { letter: { x: 1030, y: 555, width: 220, height: 190 } },
      places: { offLeft: OFF_LEFT, left: LEFT },
      routes: { arrive: ARRIVE },
      shots: SHOTS
    },

    oak: {
      layers: layersOf('oak'),
      mood: 'autumn',
      ambience: 'forest',
      props: {
        tilly: {
          art: 'tilly',
          box: { x: 965, y: 590, width: 230, height: 153 },
          depth: 'back',
          always: true,
          talks: 'tilly'
        },
        owl: {
          art: 'owlUp',
          box: { x: 1310, y: 440, width: 240, height: 305 },
          depth: 'back',
          always: true,
          talks: 'owl'
        }
      },
      targets: {},
      boards: {
        letters: {
          slots: [
            { x: 790, y: 805, size: 128, token: 'letterRabbit' },
            { x: 1080, y: 805, size: 128, token: 'letterTurtle' },
            { x: 1430, y: 805, size: 128, token: 'letterOwl' }
          ],
          tray: ['letterOwl', 'letterRabbit', 'letterTurtle'],
          anyOrder: true,
          single: true,
          emptyArt: 'letterGap',
          sound: 'tap',
          lines: {
            hint: 'letterHint',
            placed: {
              letterRabbit: 'letterRabbit',
              letterTurtle: 'letterTurtle',
              letterOwl: 'letterOwl'
            }
          }
        }
      },
      places: {
        offLeft: { mia: { x: -200, y: 715 }, oliver: { x: -20, y: 735 } },
        waiting: { mia: { x: 560, y: 715 }, oliver: { x: 790, y: 735 } }
      },
      routes: { arrive: { mode: 'walk', end: 'waiting', via: [] } },
      shots: { ...SHOTS, play: { x: 1000, y: 650, zoom: 1 } }
    },

    orchard: {
      layers: layersOf('meadow'),
      mood: 'autumn',
      ambience: 'forest',
      props: {
        tree: {
          art: 'appleTree',
          box: { x: 880, y: 110, width: 680, height: 644 },
          depth: 'back',
          always: true
        },
        ...each('apple', RED_APPLES, apple('appleRed')),
        ...each('greenApple', GREEN_APPLES, apple('appleGreen'))
      },
      targets: {
        ...each('apple', RED_APPLES, (at) => around(at, 124)),
        ...each('greenApple', GREEN_APPLES, (at) => around(at, 116))
      },
      extras: GREEN.map((target) => ({ target, line: 'applesGreen', sound: 'again' })),
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    },

    // The place of the party: flags above, the cake on its table below.
    party: {
      layers: layersOf('meadow'),
      mirrored: true,
      mood: 'autumn',
      ambience: 'forest',
      props: {
        balloonsLeft: {
          art: 'balloonsLeft',
          bright: true,
          box: { x: 395, y: 230, width: 210, height: 363 },
          depth: 'back',
          appear: 'rise',
          idle: 'sway'
        },
        balloonsRight: {
          art: 'balloonsRight',
          bright: true,
          box: { x: 1390, y: 230, width: 210, height: 363 },
          depth: 'back',
          appear: 'rise',
          idle: 'sway'
        },
        rope: {
          art: 'lanternRope',
          box: { x: 610, y: 215, width: 840, height: 110 },
          depth: 'back',
          always: true
        },
        owl: {
          art: 'owlUp',
          box: { x: 1440, y: 450, width: 190, height: 241 },
          depth: 'back',
          appear: 'fade',
          talks: 'owl'
        },
        table: {
          art: 'table',
          bright: true,
          box: { x: 800, y: 545, width: 460, height: 203 },
          depth: 'back',
          always: true
        },
        ...each(
          'candle',
          CANDLES,
          (at): Prop => ({
            art: 'candle',
            bright: true,
            box: { x: at.x - 15, y: at.y - 81, width: 30, height: 81 },
            depth: 'front',
            appear: 'pop'
          })
        ),
        ...each(
          'flame',
          CANDLES,
          (at): Prop => ({
            art: 'flame',
            box: { x: at.x - 32, y: at.y - 135, width: 64, height: 71 },
            depth: 'front',
            appear: 'pop',
            bright: true
          })
        ),
        tilly: {
          art: 'tilly',
          box: { x: 900, y: 690, width: 210, height: 140 },
          depth: 'front',
          appear: 'fade',
          talks: 'tilly'
        }
      },
      targets: {
        ...each('candle', CANDLES, (at, i) => ({
          // The two in the middle stand close together, so their areas grow outwards.
          x: at.x - (i === 2 ? 30 : 60),
          y: at.y - 140,
          width: 90,
          height: 150
        })),
        pip: { x: 1240, y: 560, width: 210, height: 210 }
      },
      boards: {
        flags: {
          slots: [
            { x: 717, y: 316, size: 126, token: 'flagRed', given: true },
            { x: 842, y: 338, size: 126, token: 'flagRed', given: true },
            { x: 967, y: 349, size: 126, token: 'flagYellow', given: true },
            { x: 1093, y: 349, size: 126, token: 'flagRed', given: true },
            { x: 1218, y: 338, size: 126, token: 'flagRed' },
            { x: 1343, y: 316, size: 126, token: 'flagYellow' }
          ],
          tray: ['flagYellow', 'flagBlue', 'flagRed'],
          emptyArt: 'flagEmpty',
          sound: 'tap',
          lines: { hint: 'flagsHint', placed: { flagRed: 'flagsAfter' } }
        },
        cake: {
          slots: [
            { x: 1030, y: 531, size: 264, token: 'cakeBig', empty: 'cakeBigGap' },
            { x: 1030, y: 465, size: 194, token: 'cakeMiddle', empty: 'cakeMiddleGap' },
            { x: 1030, y: 407, size: 128, token: 'cakeSmall', empty: 'cakeSmallGap' }
          ],
          tray: ['cakeSmall', 'cakeBig', 'cakeMiddle'],
          single: true,
          sound: 'tap',
          lines: {
            hint: 'cakeHint',
            placed: { cakeBig: 'cakeBig', cakeMiddle: 'cakeMiddle' }
          }
        }
      },
      places: PARTY_PLACES,
      routes: {
        arrive: ARRIVE,
        leave: LEAVE,
        pipComes: { mode: 'walk', end: 'together', via: [] }
      },
      shots: { ...SHOTS, cake: { x: 1030, y: 440, zoom: 1.6 } }
    },

    // Behind the big oak, where Pip cannot see the presents.
    wrapping: {
      layers: layersOf('oak'),
      mirrored: true,
      mood: 'autumn',
      ambience: 'forest',
      props: each(
        'box',
        ['boxBlue', 'boxGreen', 'boxRed'],
        (art, i): Prop => ({
          art,
          bright: true,
          box: { x: 800 + i * 225, y: 620, width: 170, height: 130 },
          depth: 'back',
          always: true
        })
      ),
      targets: {},
      boards: {
        lids: {
          slots: [
            { x: 885, y: 589, size: 190, token: 'lidBlue' },
            { x: 1110, y: 589, size: 190, token: 'lidGreen' },
            { x: 1335, y: 589, size: 190, token: 'lidRed' }
          ],
          tray: ['lidRed', 'lidBlue', 'lidGreen'],
          anyOrder: true,
          single: true,
          emptyArt: 'lidGap',
          sound: 'tap',
          lines: {
            hint: 'giftsHint',
            placed: { lidRed: 'giftsRed', lidBlue: 'giftsBlue', lidGreen: 'giftsGreen' }
          }
        }
      },
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    }
  },

  nodes: {
    // 1. The secret
    hook: {
      scene: 'entrance',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'hookDay' },
        { do: 'sound', name: 'chime' },
        { do: 'show', prop: 'letter' },
        { do: 'say', line: 'hookLetter', highlight: 'letter' }
      ],
      exit: { kind: 'tap', target: 'letter', nudge: 'hookLetter', to: 'idea' }
    },
    idea: {
      scene: 'entrance',
      place: 'offLeft',
      shown: ['letter'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'ideaRead' },
        { do: 'say', line: 'ideaForgot' },
        { do: 'say', line: 'ideaParty' },
        { do: 'celebrate', line: 'badgeSecret', badge: 'secret' },
        { do: 'say', line: 'ideaOnward' }
      ],
      exit: { kind: 'next', to: 'friends' }
    },

    // 2. A letter for everybody
    friends: {
      scene: 'oak',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'letterArrive' }
      ],
      exit: { kind: 'next', to: 'letters' }
    },
    letters: {
      scene: 'oak',
      place: 'waiting',
      steps: [
        { do: 'camera', shot: 'play' },
        { do: 'say', line: 'letterAsk' }
      ],
      exit: { kind: 'fill', board: 'letters', nudge: 'letterAsk', to: 'invited' }
    },
    invited: {
      scene: 'oak',
      place: 'waiting',
      built: ['letters'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeLetters', badge: 'letters' },
        { do: 'say', line: 'letterOnward' }
      ],
      exit: { kind: 'next', to: 'orchard' }
    },

    // 3. Red apples
    orchard: {
      scene: 'orchard',
      place: 'offLeft',
      shown: [...RED, ...GREEN],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'applesArrive' }
      ],
      exit: { kind: 'next', to: 'apples' }
    },
    apples: {
      scene: 'orchard',
      place: 'left',
      shown: [...RED, ...GREEN],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'applesAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'applesAsk',
        items: RED.map((id) => ({ target: id, hides: id })),
        count: ['applesOne', 'applesTwo', 'applesThree', 'applesFour'],
        to: 'picked'
      }
    },
    picked: {
      scene: 'orchard',
      place: 'left',
      shown: GREEN,
      steps: [{ do: 'celebrate', line: 'badgeApples', badge: 'apples' }],
      exit: { kind: 'next', to: 'berries' }
    },

    // 4. Three berries, and the most berries
    berries: {
      scene: 'orchard',
      place: 'left',
      shown: GREEN,
      steps: [
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'berriesHave' },
        { do: 'say', line: 'berriesThree' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'berriesThree',
        options: [
          { target: 'basketFour', line: 'berriesCount', picture: 'basketFour' },
          { target: 'basketTwo', line: 'berriesCount', picture: 'basketTwo' },
          { target: 'basketThree', to: 'mostBerries', picture: 'basketThree' }
        ]
      }
    },
    mostBerries: {
      scene: 'orchard',
      place: 'left',
      shown: GREEN,
      steps: [{ do: 'say', line: 'berriesMost' }],
      exit: {
        kind: 'choice',
        nudge: 'berriesMost',
        options: [
          { target: 'basketTwo', line: 'berriesCount', picture: 'basketTwo' },
          { target: 'basketFour', to: 'berriesDone', picture: 'basketFour' },
          { target: 'basketThree', line: 'berriesCount', picture: 'basketThree' }
        ]
      }
    },
    berriesDone: {
      scene: 'orchard',
      place: 'left',
      shown: GREEN,
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeBerries', badge: 'berries' },
        { do: 'say', line: 'berriesOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'decorate' }
    },

    // 5. A row of flags
    decorate: {
      scene: 'party',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'flagsArrive' }
      ],
      exit: { kind: 'next', to: 'flags' }
    },
    flags: {
      scene: 'party',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'rope' },
        { do: 'say', line: 'flagsAsk' }
      ],
      exit: { kind: 'fill', board: 'flags', nudge: 'flagsAsk', to: 'decorated' }
    },
    decorated: {
      scene: 'party',
      place: 'left',
      built: ['flags'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeFlags', badge: 'flags' }
      ],
      exit: { kind: 'next', to: 'cake' }
    },

    // 6. Build the cake
    cake: {
      scene: 'party',
      place: 'left',
      built: ['flags'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'show', prop: 'tilly' },
        { do: 'say', line: 'cakeArrive' },
        { do: 'hide', prop: 'tilly' }
      ],
      exit: { kind: 'next', to: 'buildCake' }
    },
    buildCake: {
      scene: 'party',
      place: 'left',
      built: ['flags'],
      steps: [
        { do: 'camera', shot: 'rope' },
        { do: 'say', line: 'cakeAsk' }
      ],
      exit: { kind: 'fill', board: 'cake', nudge: 'cakeAsk', to: 'baked' }
    },
    baked: {
      scene: 'party',
      place: 'left',
      built: ['flags', 'cake'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeCake', badge: 'cake' },
        { do: 'say', line: 'cakeOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'presents' }
    },

    // 7. A lid for every box
    presents: {
      scene: 'wrapping',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'giftsArrive' }
      ],
      exit: { kind: 'next', to: 'lids' }
    },
    lids: {
      scene: 'wrapping',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'play' },
        { do: 'say', line: 'giftsAsk' }
      ],
      exit: { kind: 'fill', board: 'lids', nudge: 'giftsAsk', to: 'wrapped' }
    },
    wrapped: {
      scene: 'wrapping',
      place: 'left',
      built: ['lids'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgePresents', badge: 'presents' }
      ],
      exit: { kind: 'next', to: 'music' }
    },

    // 8. Listen: who makes that sound?
    music: {
      scene: 'wrapping',
      place: 'left',
      built: ['lids'],
      steps: [
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'musicArrive' },
        { do: 'sound', name: 'drum' },
        { do: 'say', line: 'musicDrum' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'musicDrum',
        sound: 'drum',
        options: [
          { target: 'horn', line: 'musicNot', picture: 'horn' },
          { target: 'bell', line: 'musicNot', picture: 'bell' },
          { target: 'drum', to: 'moreMusic', picture: 'drum' }
        ]
      }
    },
    moreMusic: {
      scene: 'wrapping',
      place: 'left',
      built: ['lids'],
      steps: [
        { do: 'say', line: 'musicBell' },
        { do: 'sound', name: 'bell' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'musicDrum',
        sound: 'bell',
        options: [
          { target: 'bell', to: 'band', picture: 'bell' },
          { target: 'drum', line: 'musicNot', picture: 'drum' },
          { target: 'horn', line: 'musicNot', picture: 'horn' }
        ]
      }
    },
    band: {
      scene: 'wrapping',
      place: 'left',
      built: ['lids'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeMusic', badge: 'music' },
        { do: 'say', line: 'musicOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'candles' }
    },

    // 9. Count the candles
    candles: {
      scene: 'party',
      place: 'offLeft',
      built: ['flags', 'cake'],
      shown: ['tilly'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        ...ALL_CANDLES.map((prop) => ({ do: 'show' as const, prop })),
        { do: 'say', line: 'candlesArrive' }
      ],
      exit: { kind: 'next', to: 'lightCandles' }
    },
    lightCandles: {
      scene: 'party',
      place: 'left',
      built: ['flags', 'cake'],
      shown: ['tilly', ...ALL_CANDLES],
      steps: [
        { do: 'camera', shot: 'cake' },
        { do: 'say', line: 'candlesAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'candlesAsk',
        items: ALL_CANDLES.map((target, i) => ({ target, shows: ALL_FLAMES[i] })),
        count: ['candlesOne', 'candlesTwo', 'candlesThree', 'candlesFour'],
        to: 'candlesLit'
      }
    },
    candlesLit: {
      scene: 'party',
      place: 'left',
      built: ['flags', 'cake'],
      shown: ['tilly', ...ALL_CANDLES, ...ALL_FLAMES],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeCandles', badge: 'candles' }
      ],
      exit: { kind: 'next', to: 'pipComes' }
    },

    // 10. Surprise!
    pipComes: {
      scene: 'party',
      place: 'left',
      built: ['flags', 'cake'],
      shown: ['tilly', ...ALL_CANDLES, ...ALL_FLAMES],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'show', prop: 'owl' },
        { do: 'say', line: 'candlesHush' },
        { do: 'move', route: 'pipComes' },
        { do: 'say', line: 'surprisePip' },
        { do: 'say', line: 'surpriseAsk', highlight: 'pip' }
      ],
      exit: { kind: 'tap', target: 'pip', nudge: 'surpriseAsk', to: 'surprise' }
    },
    surprise: {
      scene: 'party',
      place: 'together',
      built: ['flags', 'cake'],
      shown: ['tilly', 'owl', ...ALL_CANDLES, ...ALL_FLAMES],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'show', prop: 'balloonsLeft' },
        { do: 'show', prop: 'balloonsRight' },
        { do: 'celebrate', line: 'surpriseShout' },
        { do: 'say', line: 'surpriseJoy' },
        { do: 'say', line: 'surpriseBlow' },
        ...ALL_FLAMES.map((prop) => ({ do: 'hide' as const, prop })),
        { do: 'say', line: 'endThanks' },
        { do: 'celebrate', line: 'endBadge', badge: 'party' }
      ],
      exit: { kind: 'end' }
    }
  }
};
