import {
  ARRIVE,
  LEAVE,
  LEFT,
  OFF_LEFT,
  OFF_RIGHT,
  SHOTS,
  WORLD_BOX,
  around,
  layersOf
} from './Places';
import type { Prop, SceneDef, Story } from '../../modules/story-player/story/StoryTypes';

/** Twinkle floats above Mia's shoulder. */
const TWINKLE: Prop = {
  art: 'twinkle',
  box: { x: 72, y: -395, width: 112, height: 112 },
  depth: 'front',
  follow: 'mia',
  idle: 'float',
  talks: 'twinkle',
  bright: true,
  always: true
};

const FIREFLIES = [
  { x: 835, y: 380 },
  { x: 1000, y: 600 },
  { x: 1215, y: 340 },
  { x: 1440, y: 460 },
  { x: 1330, y: 680 }
];

const LAMPS = [
  { x: 850, y: 330, color: 'Yellow' },
  { x: 1010, y: 270, color: 'Red' },
  { x: 1320, y: 280, color: 'Blue' },
  { x: 1475, y: 370, color: 'Yellow' }
];

/** The path of big stars above the hill. The pictures `skyWay…` are drawn for these places. */
const SKYWAY = [
  { x: 440, y: 500 },
  { x: 610, y: 385 },
  { x: 790, y: 440 },
  { x: 955, y: 320 },
  { x: 1120, y: 375 }
];

/** Makes one entry for each place in a row: `fly1`, `fly2`, and so on. */
const each = <P, T>(name: string, places: P[], make: (place: P, i: number) => T) =>
  Object.fromEntries(places.map((place, i) => [`${name}${i + 1}`, make(place, i)]));

const HILL_PLACES: SceneDef['places'] = {
  offLeft: { ...OFF_LEFT, pip: { x: 2150, y: 745 } },
  top: { mia: { x: 1290, y: 715 }, oliver: { x: 1410, y: 735 }, pip: { x: 1545, y: 745 } }
};

/**
 * The Little Lost Star: a small star has fallen out of the sky, and the friends take it home
 * through the forest at night. The words are in `translations/en.json` under `littleStarLines`.
 */
export const LittleStarStory: Story = {
  id: 'little-star',
  start: 'hook',
  discoveries: ['hug', 'song', 'softly', 'loudly'],
  badges: [
    { id: 'star', from: 'hook' },
    { id: 'hug', from: 'comfort' },
    { id: 'fireflies', from: 'dark' },
    { id: 'lanterns', from: 'lanterns' },
    { id: 'owl', from: 'owl' },
    { id: 'stardust', from: 'river' },
    { id: 'lamps', from: 'cave' },
    { id: 'sky', from: 'hill' },
    { id: 'memory', from: 'remember' },
    { id: 'night', from: 'farewell' }
  ],

  // Who says each line.
  lines: {
    hookPlay: 'narrator',
    hookFall: 'narrator',
    hookAsk: 'narrator',
    starOuch: 'twinkle',
    starArrive: 'mia',
    starLost: 'twinkle',
    starHelp: 'oliver',
    badgeStar: 'narrator',
    hugSad: 'narrator',
    hugAsk: 'narrator',
    hugHug: 'mia',
    hugWarm: 'twinkle',
    hugSing: 'oliver',
    hugLaugh: 'twinkle',
    badgeHug: 'narrator',
    hugOnward: 'oliver',
    flyArrive: 'mia',
    flyAsk: 'narrator',
    flyOne: 'narrator',
    flyTwo: 'narrator',
    flyThree: 'narrator',
    flyFour: 'narrator',
    flyFive: 'narrator',
    badgeFireflies: 'narrator',
    flyOnward: 'twinkle',
    lampArrive: 'oliver',
    lampDark: 'mia',
    lampAsk: 'narrator',
    lampAfter: 'narrator',
    lampHint: 'narrator',
    badgeLanterns: 'narrator',
    lampOnward: 'twinkle',
    owlArrive: 'narrator',
    owlKnow: 'oliver',
    owlAsk: 'narrator',
    owlSing: 'mia',
    owlSoft: 'owl',
    owlStomp: 'oliver',
    owlLoud: 'owl',
    owlSorry: 'mia',
    owlWay: 'owl',
    badgeOwl: 'narrator',
    dustArrive: 'twinkle',
    dustAsk: 'narrator',
    dustHint: 'narrator',
    dustBridge: 'mia',
    dustGrass: 'oliver',
    dustFar: 'mia',
    badgeStardust: 'narrator',
    dustCross: 'oliver',
    caveScared: 'pip',
    caveKnow: 'mia',
    caveAsk: 'narrator',
    caveOne: 'narrator',
    caveTwo: 'narrator',
    caveThree: 'narrator',
    caveFour: 'narrator',
    badgeLamps: 'narrator',
    cavePip: 'pip',
    caveCome: 'twinkle',
    hillArrive: 'narrator',
    hillPath: 'twinkle',
    hillAsk: 'narrator',
    hillHint: 'narrator',
    badgeSky: 'narrator',
    rememberAsk: 'twinkle',
    rememberOwl: 'narrator',
    rememberPip: 'narrator',
    rememberNot: 'narrator',
    badgeMemory: 'narrator',
    homeTime: 'twinkle',
    homeAsk: 'narrator',
    homeFly: 'narrator',
    homeBright: 'narrator',
    homeMia: 'mia',
    endBadge: 'narrator'
  },

  scenes: {
    entrance: {
      layers: layersOf('entrance'),
      mood: 'night',
      ambience: 'night',
      props: {
        star: {
          art: 'twinkle',
          box: { x: 1030, y: 585, width: 150, height: 150 },
          depth: 'back',
          appear: 'fly',
          roll: { x: -650, y: -780, turn: -6 },
          talks: 'twinkle',
          bright: true
        }
      },
      targets: { fallenStar: { x: 1010, y: 560, width: 190, height: 190 } },
      places: { offLeft: OFF_LEFT, left: LEFT },
      routes: { arrive: ARRIVE },
      shots: SHOTS
    },

    oak: {
      layers: layersOf('oak'),
      mood: 'night',
      ambience: 'night',
      props: {
        twinkle: TWINKLE,
        ...each(
          'fly',
          FIREFLIES,
          (at): Prop => ({
            art: 'firefly',
            box: around(at, 104, 95),
            depth: 'front',
            always: true,
            idle: 'flutter',
            bright: true
          })
        )
      },
      targets: each('fly', FIREFLIES, (at) => around(at, 160, 140)),
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    },

    meadow: {
      layers: layersOf('meadow'),
      mood: 'night',
      ambience: 'night',
      props: {
        twinkle: TWINKLE,
        rope: {
          art: 'lanternRope',
          box: { x: 740, y: 240, width: 840, height: 110 },
          depth: 'back',
          always: true
        }
      },
      targets: {},
      board: 'lanterns',
      boards: {
        lanterns: {
          slots: [
            { x: 835, y: 352, size: 152, token: 'lanternRed', given: true },
            { x: 965, y: 376, size: 152, token: 'lanternYellow', given: true },
            { x: 1095, y: 388, size: 152, token: 'lanternBlue', given: true },
            { x: 1225, y: 388, size: 152, token: 'lanternRed', given: true },
            { x: 1355, y: 376, size: 152, token: 'lanternYellow' },
            { x: 1485, y: 352, size: 152, token: 'lanternBlue' }
          ],
          tray: ['lanternBlue', 'lanternRed', 'lanternYellow'],
          emptyArt: 'lanternOff',
          sound: 'tap',
          lines: { hint: 'lampHint', placed: { lanternYellow: 'lampAfter' } }
        }
      },
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    },

    owl: {
      layers: layersOf('meadow'),
      mirrored: true,
      mood: 'night',
      ambience: 'night',
      props: {
        twinkle: TWINKLE,
        asleep: {
          art: 'owlAsleep',
          box: { x: 1050, y: 420, width: 260, height: 330 },
          depth: 'back'
        },
        awake: {
          art: 'owlUp',
          box: { x: 1050, y: 420, width: 260, height: 330 },
          depth: 'back',
          talks: 'owl'
        }
      },
      targets: { owl: { x: 1060, y: 420, width: 240, height: 320 } },
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    },

    river: {
      layers: layersOf('river'),
      mood: 'night',
      ambience: 'river',
      river: true,
      props: {
        twinkle: TWINKLE,
        fish: {
          box: { x: 870, y: 830, width: 230, height: 70 },
          depth: 'backdrop',
          always: true
        },
        dustBridge: {
          art: 'stardust',
          box: { x: 930, y: 440, width: 118, height: 100 },
          depth: 'back',
          idle: 'float',
          bright: true
        },
        dustGrass: {
          art: 'stardust',
          box: { x: 455, y: 760, width: 118, height: 100 },
          depth: 'front',
          idle: 'float',
          bright: true
        },
        dustFar: {
          art: 'stardust',
          box: { x: 1440, y: 545, width: 118, height: 100 },
          depth: 'back',
          idle: 'float',
          bright: true
        }
      },
      targets: {
        dustBridge: { x: 910, y: 415, width: 160, height: 150 },
        dustGrass: { x: 435, y: 735, width: 160, height: 150 },
        dustFar: { x: 1420, y: 520, width: 160, height: 150 }
      },
      places: {
        offLeft: OFF_LEFT,
        left: LEFT,
        right: { mia: { x: 1345, y: 715 }, oliver: { x: 1475, y: 735 } },
        offRight: OFF_RIGHT
      },
      routes: {
        arrive: ARRIVE,
        cross: {
          mode: 'walk',
          end: 'right',
          via: [
            { x: 770, y: 622 },
            { x: 985, y: 575 },
            { x: 1200, y: 622 }
          ]
        },
        leave: LEAVE
      },
      shots: { ...SHOTS, search: { x: 1000, y: 610, zoom: 1 } }
    },

    cave: {
      layers: layersOf('crystal'),
      mood: 'dark',
      ambience: 'cave',
      props: {
        twinkle: TWINKLE,
        ...each(
          'off',
          LAMPS,
          (at): Prop => ({
            art: 'lanternOff',
            box: around(at, 114, 152),
            depth: 'back',
            always: true
          })
        ),
        ...each(
          'lit',
          LAMPS,
          (at): Prop => ({
            art: `lantern${at.color}`,
            box: around(at, 114, 152),
            depth: 'back',
            idle: 'shine',
            bright: true
          })
        ),
        // The cave in its own colors, over the dark one.
        light: {
          art: layersOf('crystal').land,
          box: WORLD_BOX,
          depth: 'backdrop',
          layer: 'land',
          appear: 'fade',
          bright: true
        }
      },
      targets: each('lamp', LAMPS, (at) => around(at, 158, 180)),
      places: {
        offLeft: { ...OFF_LEFT, pip: { x: 1330, y: 745 } },
        left: { ...LEFT, pip: { x: 1330, y: 745 } }
      },
      routes: { arrive: ARRIVE },
      shots: SHOTS
    },

    hill: {
      layers: layersOf('hill'),
      ambience: 'night',
      props: {
        rider: { ...TWINKLE, always: undefined, appear: 'pop' },
        ...each(
          'star',
          SKYWAY,
          (at, i): Prop => ({
            art: `skyStar${i + 1}`,
            box: around(at, 150),
            depth: 'back',
            always: true
          })
        ),
        // Each lit star brings the ribbon of light from the star before it.
        ...each('way', SKYWAY, (at, i): Prop => {
          const from = SKYWAY[i - 1] ?? at;
          return {
            art: `skyWay${i + 1}`,
            box: {
              x: Math.min(at.x, from.x) - 75,
              y: Math.min(at.y, from.y) - 75,
              width: Math.abs(at.x - from.x) + 150,
              height: Math.abs(at.y - from.y) + 150
            },
            depth: 'back'
          };
        }),
        home: {
          art: 'twinkle',
          box: { x: 1195, y: 190, width: 150, height: 150 },
          depth: 'back',
          appear: 'fly',
          roll: { x: 148, y: 111, turn: -6.283 },
          idle: 'shine'
        }
      },
      targets: {
        ...each('star', SKYWAY, (at) => around(at, 156)),
        twinkle: { x: 1330, y: 290, width: 180, height: 170 }
      },
      places: HILL_PLACES,
      routes: { arrive: { mode: 'walk', end: 'top', via: [] } },
      shots: SHOTS
    }
  },

  nodes: {
    // 1. A star falls
    hook: {
      scene: 'entrance',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'hookPlay' },
        { do: 'sound', name: 'dim' },
        { do: 'show', prop: 'star' },
        { do: 'say', line: 'hookFall' },
        { do: 'say', line: 'hookAsk', highlight: 'fallenStar' }
      ],
      exit: { kind: 'tap', target: 'fallenStar', nudge: 'hookAsk', to: 'found' }
    },
    found: {
      scene: 'entrance',
      place: 'offLeft',
      shown: ['star'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'starOuch' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'starArrive' },
        { do: 'say', line: 'starLost' },
        { do: 'say', line: 'starHelp' },
        { do: 'celebrate', line: 'badgeStar', badge: 'star' }
      ],
      exit: { kind: 'next', to: 'comfort' }
    },

    // 2. Comfort Twinkle
    comfort: {
      scene: 'entrance',
      place: 'left',
      shown: ['star'],
      steps: [
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'hugSad' },
        { do: 'say', line: 'hugAsk' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'hugAsk',
        options: [
          { target: 'hug', to: 'giveHug', picture: 'heart' },
          { target: 'sing', to: 'singSong', picture: 'note' }
        ]
      }
    },
    giveHug: {
      scene: 'entrance',
      place: 'left',
      shown: ['star'],
      discovery: 'hug',
      steps: [
        { do: 'say', line: 'hugHug' },
        { do: 'say', line: 'hugWarm' }
      ],
      exit: { kind: 'next', to: 'comforted' }
    },
    singSong: {
      scene: 'entrance',
      place: 'left',
      shown: ['star'],
      discovery: 'song',
      steps: [
        { do: 'say', line: 'hugSing' },
        { do: 'sound', name: 'chime' },
        { do: 'say', line: 'hugLaugh' }
      ],
      exit: { kind: 'next', to: 'comforted' }
    },
    comforted: {
      scene: 'entrance',
      place: 'left',
      shown: ['star'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeHug', badge: 'hug' },
        { do: 'say', line: 'hugOnward' }
      ],
      exit: { kind: 'next', to: 'dark' }
    },

    // 3. Count the fireflies
    dark: {
      scene: 'oak',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'flyArrive' }
      ],
      exit: { kind: 'next', to: 'fireflies' }
    },
    fireflies: {
      scene: 'oak',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'flyAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'flyAsk',
        items: FIREFLIES.map((_, i) => ({ target: `fly${i + 1}` })),
        count: ['flyOne', 'flyTwo', 'flyThree', 'flyFour', 'flyFive'],
        to: 'counted'
      }
    },
    counted: {
      scene: 'oak',
      place: 'left',
      steps: [
        { do: 'celebrate', line: 'badgeFireflies', badge: 'fireflies' },
        { do: 'say', line: 'flyOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'lanterns' }
    },

    // 4. Lantern pattern
    lanterns: {
      scene: 'meadow',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'lampArrive' },
        { do: 'say', line: 'lampDark' }
      ],
      exit: { kind: 'next', to: 'lanternRow' }
    },
    lanternRow: {
      scene: 'meadow',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'rope' },
        { do: 'say', line: 'lampAsk' }
      ],
      exit: { kind: 'fill', board: 'lanterns', nudge: 'lampAsk', to: 'lanternsLit' }
    },
    lanternsLit: {
      scene: 'meadow',
      place: 'left',
      built: ['lanterns'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeLanterns', badge: 'lanterns' },
        { do: 'say', line: 'lampOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'owl' }
    },

    // 5. Wake the owl
    owl: {
      scene: 'owl',
      place: 'offLeft',
      shown: ['asleep'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'owlArrive', highlight: 'owl' },
        { do: 'say', line: 'owlKnow' }
      ],
      exit: { kind: 'next', to: 'wakeOwl' }
    },
    wakeOwl: {
      scene: 'owl',
      place: 'left',
      shown: ['asleep'],
      steps: [
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'owlAsk' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'owlAsk',
        options: [
          { target: 'whisper', to: 'softly', picture: 'note' },
          { target: 'stomp', to: 'loudly', picture: 'boots' }
        ]
      }
    },
    softly: {
      scene: 'owl',
      place: 'left',
      shown: ['asleep'],
      discovery: 'softly',
      steps: [
        { do: 'say', line: 'owlSing' },
        { do: 'show', prop: 'awake' },
        { do: 'hide', prop: 'asleep' },
        { do: 'say', line: 'owlSoft' }
      ],
      exit: { kind: 'next', to: 'owlHelps' }
    },
    loudly: {
      scene: 'owl',
      place: 'left',
      shown: ['asleep'],
      discovery: 'loudly',
      steps: [
        { do: 'say', line: 'owlStomp' },
        { do: 'sound', name: 'rumble' },
        { do: 'show', prop: 'awake' },
        { do: 'hide', prop: 'asleep' },
        { do: 'say', line: 'owlLoud' },
        { do: 'say', line: 'owlSorry' }
      ],
      exit: { kind: 'next', to: 'owlHelps' }
    },
    owlHelps: {
      scene: 'owl',
      place: 'left',
      shown: ['awake'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'owlWay' },
        { do: 'celebrate', line: 'badgeOwl', badge: 'owl' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'river' }
    },

    // 6. Look for stardust
    river: {
      scene: 'river',
      place: 'offLeft',
      shown: ['dustBridge', 'dustGrass', 'dustFar'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'dustArrive' }
      ],
      exit: { kind: 'next', to: 'stardust' }
    },
    stardust: {
      scene: 'river',
      place: 'left',
      shown: ['dustBridge', 'dustGrass', 'dustFar'],
      steps: [
        { do: 'camera', shot: 'search' },
        { do: 'say', line: 'dustAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'dustHint',
        hidden: true,
        items: [
          {
            target: 'dustBridge',
            line: 'dustBridge',
            picture: 'stardust',
            hides: 'dustBridge'
          },
          { target: 'dustGrass', line: 'dustGrass', picture: 'stardust', hides: 'dustGrass' },
          { target: 'dustFar', line: 'dustFar', picture: 'stardust', hides: 'dustFar' }
        ],
        to: 'shining'
      }
    },
    shining: {
      scene: 'river',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeStardust', badge: 'stardust' },
        { do: 'say', line: 'dustCross' },
        { do: 'move', route: 'cross' }
      ],
      exit: { kind: 'next', to: 'overBridge' }
    },
    overBridge: {
      scene: 'river',
      place: 'right',
      steps: [{ do: 'move', route: 'leave' }],
      exit: { kind: 'next', to: 'cave' }
    },

    // 7. Light in the cave
    cave: {
      scene: 'cave',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'caveScared' },
        { do: 'say', line: 'caveKnow' }
      ],
      exit: { kind: 'next', to: 'lamps' }
    },
    lamps: {
      scene: 'cave',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'caveAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'caveAsk',
        items: LAMPS.map((_, i) => ({ target: `lamp${i + 1}`, shows: `lit${i + 1}` })),
        count: ['caveOne', 'caveTwo', 'caveThree', 'caveFour'],
        to: 'bright'
      }
    },
    bright: {
      scene: 'cave',
      place: 'left',
      shown: ['lit1', 'lit2', 'lit3', 'lit4'],
      steps: [
        { do: 'show', prop: 'light' },
        { do: 'celebrate', line: 'badgeLamps', badge: 'lamps' },
        { do: 'say', line: 'cavePip' },
        { do: 'say', line: 'caveCome' }
      ],
      exit: { kind: 'next', to: 'hill' }
    },

    // 8. The path of stars
    hill: {
      scene: 'hill',
      place: 'offLeft',
      shown: ['rider'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'hillArrive' },
        { do: 'say', line: 'hillPath' }
      ],
      exit: { kind: 'next', to: 'starPath' }
    },
    starPath: {
      scene: 'hill',
      place: 'top',
      shown: ['rider'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'hillAsk' }
      ],
      exit: {
        kind: 'order',
        nudge: 'hillAsk',
        hint: 'hillHint',
        items: SKYWAY.map((_, i) => ({ target: `star${i + 1}`, shows: `way${i + 1}` })),
        to: 'pathDone'
      }
    },
    pathDone: {
      scene: 'hill',
      place: 'top',
      shown: ['rider', 'way1', 'way2', 'way3', 'way4', 'way5'],
      steps: [{ do: 'celebrate', line: 'badgeSky', badge: 'sky' }],
      exit: { kind: 'next', to: 'remember' }
    },

    // 9. Remember the night
    remember: {
      scene: 'hill',
      place: 'top',
      shown: ['rider', 'way1', 'way2', 'way3', 'way4', 'way5'],
      steps: [
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'rememberAsk' },
        { do: 'say', line: 'rememberOwl' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'rememberOwl',
        options: [
          { target: 'whoTurtle', line: 'rememberNot', picture: 'turtle' },
          { target: 'whoOwl', to: 'rememberMore', picture: 'owl' },
          { target: 'whoFirefly', line: 'rememberNot', picture: 'firefly' }
        ]
      }
    },
    rememberMore: {
      scene: 'hill',
      place: 'top',
      shown: ['rider', 'way1', 'way2', 'way3', 'way4', 'way5'],
      steps: [{ do: 'say', line: 'rememberPip' }],
      exit: {
        kind: 'choice',
        nudge: 'rememberPip',
        options: [
          { target: 'whoPip', to: 'remembered', picture: 'pip' },
          { target: 'whoOliver', line: 'rememberNot', picture: 'oliver' },
          { target: 'whoOwl', line: 'rememberNot', picture: 'owl' }
        ]
      }
    },
    remembered: {
      scene: 'hill',
      place: 'top',
      shown: ['rider', 'way1', 'way2', 'way3', 'way4', 'way5'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeMemory', badge: 'memory' }
      ],
      exit: { kind: 'next', to: 'farewell' }
    },

    // 10. Twinkle goes home
    farewell: {
      scene: 'hill',
      place: 'top',
      shown: ['rider', 'way1', 'way2', 'way3', 'way4', 'way5'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'homeTime' },
        { do: 'say', line: 'homeAsk', highlight: 'twinkle' }
      ],
      exit: { kind: 'tap', target: 'twinkle', nudge: 'homeAsk', to: 'home' }
    },
    home: {
      scene: 'hill',
      place: 'top',
      shown: ['rider', 'way1', 'way2', 'way3', 'way4', 'way5'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'sound', name: 'rise' },
        { do: 'hide', prop: 'rider' },
        { do: 'show', prop: 'home' },
        { do: 'say', line: 'homeFly' },
        { do: 'say', line: 'homeBright' },
        { do: 'say', line: 'homeMia' },
        { do: 'celebrate', line: 'endBadge', badge: 'night' }
      ],
      exit: { kind: 'end' }
    }
  }
};
