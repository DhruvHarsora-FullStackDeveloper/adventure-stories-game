import { ARRIVE, LEAVE, LEFT, OFF_LEFT, OFF_RIGHT, SHOTS, WORLD_BOX, layersOf } from './Places';
import type { Story } from '../../modules/story-player/story/StoryTypes';

/**
 * The Lost Crystal: Mia helps Oliver find out why the flowers stopped glowing.
 * The words of each line live in `translations/en.json` under `lostCrystalLines`.
 */
export const LostCrystalStory: Story = {
  // The first story had the forest to itself. Its id stays, so saved badges keep counting.
  id: 'magical-forest',
  start: 'hook',
  discoveries: ['butterfly', 'turtle', 'pattern'],
  badges: [
    { id: 'wonders', from: 'hook' },
    { id: 'friend', from: 'oak' },
    { id: 'clues', from: 'clues' },
    { id: 'song', from: 'song' },
    { id: 'mushrooms', from: 'mud' },
    { id: 'river', from: 'river' },
    { id: 'shadows', from: 'glade' },
    { id: 'cave', from: 'cave' },
    { id: 'pip', from: 'crystal' },
    { id: 'forest', from: 'light' }
  ],

  // Who says each line.
  lines: {
    hookOnce: 'narrator',
    hookDark: 'narrator',
    hookAsk: 'narrator',
    entranceArrive: 'narrator',
    entranceGray: 'mia',
    entranceTap: 'narrator',
    entranceFlower: 'mia',
    entranceMushroom: 'mia',
    entranceButterfly: 'mia',
    entranceFollow: 'narrator',

    oakArrive: 'narrator',
    oakTap: 'narrator',
    oakHello: 'oliver',
    oakSad: 'oliver',
    oakAsk: 'narrator',
    oakHelp: 'mia',
    oakWhat: 'mia',
    oakExplain: 'oliver',
    oakYes: 'mia',
    oakThanks: 'oliver',
    badgeFriend: 'narrator',

    cluesAsk: 'narrator',
    cluesHint: 'narrator',
    cluesPrints: 'oliver',
    cluesBerries: 'mia',
    cluesCrystal: 'oliver',
    cluesDone: 'narrator',
    badgeClues: 'narrator',

    riverArrive: 'narrator',
    riverHow: 'narrator',
    riverBridge: 'narrator',
    riverStones: 'narrator',
    riverNudge: 'narrator',
    riverFlower: 'oliver',
    riverFish: 'mia',
    riverTakeBridge: 'mia',
    riverSomeone: 'narrator',
    riverTilly: 'tilly',
    riverClue: 'tilly',
    riverThanks: 'oliver',
    riverPattern: 'oliver',
    riverNext: 'narrator',
    riverAfterMoon: 'narrator',
    riverLookAgain: 'narrator',
    riverHop: 'mia',
    riverDone: 'oliver',
    badgeRiver: 'narrator',
    riverOnward: 'narrator',

    caveArrive: 'narrator',
    caveHoles: 'oliver',
    caveWhich: 'narrator',
    caveHint: 'narrator',
    caveCircle: 'narrator',
    caveSquare: 'narrator',
    caveStar: 'narrator',
    badgeCave: 'narrator',
    caveOpen: 'mia',
    caveEnter: 'oliver',

    crystalArrive: 'narrator',
    crystalStop: 'pip',
    crystalPip: 'narrator',
    crystalAsk: 'narrator',
    crystalMia: 'mia',
    crystalMiaPip: 'pip',
    crystalOliver: 'oliver',
    crystalOliverPip: 'pip',
    crystalGift: 'mia',
    crystalGiftPip: 'pip',
    crystalShare: 'pip',
    crystalLight: 'narrator',

    badgeWonders: 'narrator',
    songArrive: 'narrator',
    songListen: 'mia',
    songTurn: 'narrator',
    songHint: 'narrator',
    songMore: 'oliver',
    songMoreTurn: 'narrator',
    songMoreHint: 'narrator',
    badgeSong: 'narrator',
    songOnward: 'oliver',
    mushArrive: 'narrator',
    mushHow: 'mia',
    mushIdea: 'oliver',
    mushAsk: 'narrator',
    mushHint: 'narrator',
    mushSmall: 'narrator',
    mushMiddle: 'narrator',
    badgeMushrooms: 'narrator',
    mushOver: 'mia',
    mushOnward: 'oliver',
    shadowArrive: 'narrator',
    shadowLook: 'mia',
    shadowAsk: 'narrator',
    shadowHint: 'narrator',
    shadowLeaf: 'narrator',
    shadowMushroom: 'narrator',
    shadowButterfly: 'narrator',
    badgeShadows: 'narrator',
    shadowOnward: 'oliver',
    badgePip: 'narrator',
    wakeAsk: 'narrator',
    wakeFlower: 'mia',
    wakeTrees: 'oliver',
    wakeSky: 'pip',

    endGlow: 'narrator',
    endThanks: 'oliver',
    endTogether: 'mia',
    endBadge: 'narrator'
  },

  scenes: {
    entrance: {
      layers: { far: 'entranceFar', land: 'entranceLand', foreground: 'entranceForeground' },
      ambience: 'forest',
      props: {
        glowFar: {
          art: 'entranceFarGlow',
          box: WORLD_BOX,
          depth: 'backdrop',
          layer: 'far',
          appear: 'fade'
        },
        glowLand: {
          art: 'entranceLandGlow',
          box: WORLD_BOX,
          depth: 'backdrop',
          layer: 'land',
          appear: 'fade'
        },
        flower: {
          art: 'entranceFlower',
          box: { x: 686, y: 424, width: 320, height: 310 },
          depth: 'back',
          always: true,
          idle: 'sway'
        },
        flowerGlow: {
          art: 'entranceFlowerGlow',
          box: { x: 686, y: 424, width: 320, height: 310 },
          depth: 'back',
          appear: 'fade',
          idle: 'sway'
        },
        mushroom: {
          art: 'entranceMushroom',
          box: { x: 1213, y: 584, width: 250, height: 196 },
          depth: 'back',
          always: true
        },
        butterfly: {
          art: 'butterflyBody',
          wings: ['butterflyWingLeft', 'butterflyWingRight'],
          box: { x: 967, y: 430, width: 190, height: 150 },
          depth: 'front',
          always: true,
          idle: 'flutter'
        }
      },
      targets: {
        flower: { x: 740, y: 440, width: 220, height: 280 },
        mushroom: { x: 1230, y: 585, width: 215, height: 195 },
        butterfly: { x: 972, y: 425, width: 180, height: 165 },
        trees: { x: 1330, y: 380, width: 270, height: 400 },
        sky: { x: 990, y: 190, width: 300, height: 220 }
      },
      places: {
        offLeft: { mia: { x: -90, y: 715 } },
        clearing: { mia: { x: 545, y: 715 } },
        archway: { mia: { x: 1150, y: 640 } },
        together: {
          mia: { x: 545, y: 715 },
          oliver: { x: 672, y: 735 },
          pip: { x: 1090, y: 745 }
        }
      },
      routes: {
        arrive: { mode: 'walk', end: 'clearing', via: [] },
        follow: { mode: 'walk', end: 'archway', via: [{ x: 1010, y: 730 }] }
      },
      shots: {
        wide: { x: 1000, y: 450, zoom: 1 },
        flower: { x: 900, y: 560, zoom: 1.45 }
      }
    },

    oak: {
      layers: { far: 'oakFar', land: 'oakLand', foreground: 'oakForeground' },
      ambience: 'forest',
      props: {
        roots: {
          art: 'oakRoots',
          box: { x: 940, y: 620, width: 410, height: 150 },
          depth: 'front',
          appear: 'fade'
        },
        prints: {
          art: 'oakPrints',
          box: { x: 735, y: 742, width: 190, height: 96 },
          depth: 'back',
          appear: 'fade'
        },
        chip: {
          art: 'oakChip',
          box: { x: 1370, y: 626, width: 158, height: 118 },
          depth: 'back',
          appear: 'fade',
          idle: 'shine'
        },
        berries: {
          art: 'oakBerries',
          box: { x: 1258, y: 588, width: 152, height: 112 },
          depth: 'back',
          appear: 'fade'
        }
      },
      targets: {
        hollow: { x: 1010, y: 465, width: 250, height: 270 },
        prints: { x: 720, y: 725, width: 220, height: 130 },
        chip: { x: 1392, y: 618, width: 130, height: 140 },
        berries: { x: 1265, y: 580, width: 126, height: 130 }
      },
      places: {
        offLeft: { mia: { x: -90, y: 715 }, oliver: { x: 1140, y: 704 } },
        hiding: { mia: { x: 545, y: 715 }, oliver: { x: 1140, y: 704 } },
        meeting: { mia: { x: 545, y: 715 }, oliver: { x: 985, y: 735 } },
        offRight: { mia: { x: 2090, y: 715 }, oliver: { x: 2220, y: 735 } }
      },
      routes: {
        arrive: { mode: 'walk', end: 'hiding', via: [] },
        comeOut: { mode: 'hop', end: 'meeting', via: [] },
        leave: { mode: 'walk', end: 'offRight', via: [] }
      },
      shots: {
        wide: { x: 1000, y: 450, zoom: 1 },
        // Low enough to keep everyone's feet above the picture buttons.
        meet: { x: 880, y: 600, zoom: 1.12 },
        // Keeps the footprints above the row of clues.
        search: { x: 1000, y: 610, zoom: 1 }
      }
    },

    // The meadow where the flowers sing.
    flowers: {
      layers: layersOf('meadow'),
      ambience: 'forest',
      props: {
        bellYellow: {
          art: 'bellYellow',
          box: { x: 850, y: 465, width: 170, height: 276 },
          depth: 'back',
          always: true,
          idle: 'sway'
        },
        bellPink: {
          art: 'bellPink',
          box: { x: 1065, y: 480, width: 170, height: 276 },
          depth: 'back',
          always: true,
          idle: 'sway'
        },
        bellBlue: {
          art: 'bellBlue',
          box: { x: 1280, y: 465, width: 170, height: 276 },
          depth: 'back',
          always: true,
          idle: 'sway'
        }
      },
      targets: {
        bellYellow: { x: 840, y: 455, width: 190, height: 290 },
        bellPink: { x: 1055, y: 470, width: 190, height: 290 },
        bellBlue: { x: 1270, y: 455, width: 190, height: 290 }
      },
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    },

    // The muddy end of the meadow.
    mud: {
      layers: layersOf('meadow'),
      mirrored: true,
      ambience: 'forest',
      props: {
        mud: {
          art: 'mud',
          box: { x: 715, y: 668, width: 500, height: 118 },
          depth: 'back',
          always: true
        }
      },
      targets: {},
      boards: {
        stairs: {
          slots: [
            { x: 790, y: 700, size: 110, token: 'mushroomSmall' },
            { x: 925, y: 682, size: 150, token: 'mushroomMiddle' },
            { x: 1085, y: 660, size: 200, token: 'mushroomBig' }
          ],
          tray: ['mushroomMiddle', 'mushroomBig', 'mushroomSmall'],
          single: true,
          emptyArt: 'mushroomGap',
          sound: 'hop',
          lines: {
            hint: 'mushHint',
            placed: { mushroomSmall: 'mushSmall', mushroomMiddle: 'mushMiddle' }
          }
        }
      },
      places: {
        offLeft: OFF_LEFT,
        left: LEFT,
        across: { mia: { x: 1300, y: 715 }, oliver: { x: 1430, y: 735 } },
        offRight: OFF_RIGHT
      },
      routes: {
        arrive: ARRIVE,
        hopOver: {
          mode: 'hop',
          end: 'across',
          via: [
            { x: 790, y: 652 },
            { x: 925, y: 616 },
            { x: 1085, y: 574 },
            { x: 1240, y: 700 }
          ]
        },
        leave: LEAVE
      },
      shots: SHOTS
    },

    river: {
      layers: { far: 'riverFar', land: 'riverLand', foreground: 'riverForeground' },
      ambience: 'river',
      river: true,
      props: {
        turtle: { box: { x: 940, y: 560, width: 300, height: 190 }, depth: 'back', appear: 'rise' },
        clue: { box: { x: 1190, y: 560, width: 200, height: 134 }, depth: 'front', appear: 'pop' },
        fish: {
          box: { x: 870, y: 830, width: 230, height: 70 },
          depth: 'backdrop',
          always: true
        },
        flower: {
          art: 'riverFlower',
          box: { x: 426, y: 770, width: 88, height: 110 },
          depth: 'back',
          always: true,
          idle: 'sway'
        }
      },
      targets: {
        bridge: { x: 755, y: 455, width: 460, height: 195 },
        stones: { x: 735, y: 672, width: 500, height: 145 },
        turtle: { x: 965, y: 585, width: 250, height: 210 },
        flower: { x: 405, y: 745, width: 130, height: 150 },
        fish: { x: 800, y: 790, width: 370, height: 110 }
      },
      extras: [
        { target: 'flower', line: 'riverFlower' },
        { target: 'fish', line: 'riverFish', sound: 'splash' }
      ],
      board: 'stones',
      boards: {
        stones: {
          slots: [
            { x: 795, y: 768, size: 106, token: 'sun', given: true },
            { x: 890, y: 750, size: 106, token: 'moon', given: true },
            { x: 985, y: 768, size: 106, token: 'sun', given: true },
            { x: 1080, y: 750, size: 106, token: 'moon' },
            { x: 1175, y: 768, size: 106, token: 'sun' }
          ],
          tray: ['heart', 'moon', 'sun'],
          emptyArt: 'stoneEmpty',
          sound: 'splash',
          lines: { hint: 'riverLookAgain', placed: { moon: 'riverAfterMoon' } }
        }
      },
      // Oliver always leads, so the friends never have to walk through each other.
      places: {
        offLeft: { mia: { x: -200, y: 715 }, oliver: { x: -70, y: 735 } },
        leftBank: { mia: { x: 545, y: 715 }, oliver: { x: 672, y: 735 } },
        bridgeMid: { mia: { x: 905, y: 580 }, oliver: { x: 1015, y: 575 } },
        rightBank: { mia: { x: 1345, y: 715 }, oliver: { x: 1475, y: 735 } },
        offRight: { mia: { x: 2090, y: 715 }, oliver: { x: 2220, y: 735 } }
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
            { x: 1275, y: 742 }
          ]
        },
        leave: { mode: 'walk', end: 'offRight', via: [] }
      },
      shots: {
        wide: { x: 1000, y: 450, zoom: 1 },
        // Both leave room for a subtitle above Mia's head, also on wide phones.
        bridge: { x: 985, y: 475, zoom: 1.2 },
        stones: { x: 925, y: 660, zoom: 1.1 }
      }
    },

    // The old stone between the trees.
    glade: {
      layers: layersOf('entrance'),
      mood: 'dusk',
      ambience: 'forest',
      props: {
        stone: {
          art: 'shadowStone',
          box: { x: 880, y: 390, width: 544, height: 357 },
          depth: 'back',
          always: true
        }
      },
      targets: { stone: { x: 900, y: 400, width: 500, height: 330 } },
      boards: {
        shadows: {
          slots: [
            { x: 990.5, y: 565, size: 127.5, token: 'leaf' },
            { x: 1152, y: 565, size: 127.5, token: 'mushroom' },
            { x: 1313.5, y: 565, size: 127.5, token: 'butterfly' }
          ],
          tray: ['butterfly', 'leaf', 'mushroom'],
          anyOrder: true,
          single: true,
          on: 'stone',
          sound: 'tap',
          lines: {
            hint: 'shadowHint',
            placed: {
              leaf: 'shadowLeaf',
              mushroom: 'shadowMushroom',
              butterfly: 'shadowButterfly'
            }
          }
        }
      },
      places: { offLeft: OFF_LEFT, left: LEFT, offRight: OFF_RIGHT },
      routes: { arrive: ARRIVE, leave: LEAVE },
      shots: SHOTS
    },

    cave: {
      layers: { far: 'caveFar', land: 'caveLand', foreground: 'caveForeground' },
      ambience: 'forest',
      props: {
        doorShadow: {
          art: 'caveDoorShadow',
          box: { x: 855, y: 228, width: 520, height: 520 },
          depth: 'back',
          appear: 'roll',
          roll: { x: 385, turn: 0 }
        },
        door: {
          art: 'caveDoor',
          box: { x: 885, y: 258, width: 460, height: 460 },
          depth: 'back',
          appear: 'roll',
          roll: { x: 385, turn: 1.816 }
        }
      },
      targets: { door: { x: 900, y: 275, width: 430, height: 430 } },
      boards: {
        door: {
          slots: [
            { x: 995, y: 490, size: 128, token: 'circle' },
            { x: 1115, y: 490, size: 128, token: 'square' },
            { x: 1235, y: 490, size: 128, token: 'star' }
          ],
          tray: ['star', 'circle', 'square'],
          anyOrder: true,
          single: true,
          on: 'door',
          sound: 'tap',
          lines: {
            hint: 'caveHint',
            placed: { circle: 'caveCircle', square: 'caveSquare', star: 'caveStar' }
          }
        }
      },
      places: {
        offLeft: { mia: { x: -200, y: 715 }, oliver: { x: -70, y: 735 } },
        outside: { mia: { x: 545, y: 715 }, oliver: { x: 672, y: 735 } },
        inside: { mia: { x: 1070, y: 700 }, oliver: { x: 1175, y: 705 } }
      },
      routes: {
        arrive: { mode: 'walk', end: 'outside', via: [] },
        enter: { mode: 'walk', end: 'inside', via: [{ x: 900, y: 735 }] }
      },
      shots: {
        wide: { x: 1000, y: 450, zoom: 1 },
        // Keeps the door above the tray of shapes.
        door: { x: 1000, y: 540, zoom: 1.05 }
      }
    },

    crystal: {
      layers: { far: 'crystalFar', land: 'crystalLand', foreground: 'crystalForeground' },
      ambience: 'cave',
      props: {
        crystal: {
          art: 'crystalCrystal',
          box: { x: 1080, y: 400, width: 180, height: 240 },
          depth: 'back',
          always: true,
          idle: 'shine'
        },
        light: { art: 'crystalLight', box: WORLD_BOX, depth: 'front', appear: 'fade' }
      },
      targets: {
        pip: { x: 1230, y: 590, width: 200, height: 190 },
        crystal: { x: 1070, y: 390, width: 200, height: 260 }
      },
      places: {
        offLeft: {
          mia: { x: -200, y: 715 },
          oliver: { x: -70, y: 735 },
          pip: { x: 1330, y: 745 }
        },
        near: {
          mia: { x: 545, y: 715 },
          oliver: { x: 700, y: 735 },
          pip: { x: 1330, y: 745 }
        }
      },
      routes: { arrive: { mode: 'walk', end: 'near', via: [] } },
      shots: {
        wide: { x: 1000, y: 450, zoom: 1 },
        // Low enough to keep everyone's feet above the picture buttons.
        talk: { x: 960, y: 635, zoom: 1.1 }
      }
    }
  },

  nodes: {
    // The hook: the child sees what was lost before the adventure begins.
    hook: {
      scene: 'entrance',
      place: 'offLeft',
      shown: ['glowFar', 'glowLand', 'flowerGlow'],
      hidden: ['flower'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'hookOnce' },
        { do: 'camera', shot: 'flower' },
        { do: 'sound', name: 'dim' },
        { do: 'show', prop: 'flower' },
        { do: 'hide', prop: 'flowerGlow' },
        { do: 'hide', prop: 'glowLand' },
        { do: 'hide', prop: 'glowFar' },
        { do: 'say', line: 'hookDark' },
        { do: 'say', line: 'hookAsk', highlight: 'flower' }
      ],
      exit: { kind: 'tap', target: 'flower', nudge: 'hookAsk', to: 'arrive' }
    },

    // 1. Look around
    arrive: {
      scene: 'entrance',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'entranceArrive' },
        { do: 'say', line: 'entranceGray' }
      ],
      exit: { kind: 'next', to: 'explore' }
    },
    explore: {
      scene: 'entrance',
      place: 'clearing',
      steps: [{ do: 'say', line: 'entranceTap' }],
      exit: {
        kind: 'find',
        nudge: 'entranceTap',
        items: [
          { target: 'flower', line: 'entranceFlower' },
          { target: 'mushroom', line: 'entranceMushroom' },
          { target: 'butterfly', line: 'entranceButterfly' }
        ],
        to: 'follow'
      }
    },
    follow: {
      scene: 'entrance',
      place: 'clearing',
      discovery: 'butterfly',
      steps: [
        { do: 'celebrate', line: 'badgeWonders', badge: 'wonders' },
        { do: 'say', line: 'entranceFollow' },
        { do: 'move', route: 'follow' }
      ],
      exit: { kind: 'next', to: 'oak' }
    },

    // 2. Meet Oliver
    oak: {
      scene: 'oak',
      place: 'offLeft',
      shown: ['roots'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'oakArrive' },
        { do: 'say', line: 'oakTap', highlight: 'hollow' }
      ],
      exit: { kind: 'tap', target: 'hollow', nudge: 'oakTap', to: 'meet' }
    },
    meet: {
      scene: 'oak',
      place: 'hiding',
      shown: ['roots'],
      steps: [
        { do: 'say', line: 'oakHello' },
        { do: 'hide', prop: 'roots' },
        { do: 'move', route: 'comeOut' },
        { do: 'camera', shot: 'meet' },
        { do: 'say', line: 'oakSad' }
      ],
      exit: { kind: 'next', to: 'reply' }
    },
    reply: {
      scene: 'oak',
      place: 'meeting',
      steps: [
        { do: 'camera', shot: 'meet' },
        { do: 'say', line: 'oakAsk' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'oakAsk',
        options: [
          { target: 'help', to: 'replyHelp', picture: 'heart' },
          { target: 'ask', to: 'replyAsk', picture: 'flower' }
        ]
      }
    },
    replyHelp: {
      scene: 'oak',
      place: 'meeting',
      steps: [
        { do: 'say', line: 'oakHelp' },
        { do: 'say', line: 'oakThanks' }
      ],
      exit: { kind: 'next', to: 'friends' }
    },
    replyAsk: {
      scene: 'oak',
      place: 'meeting',
      steps: [
        { do: 'say', line: 'oakWhat' },
        { do: 'say', line: 'oakExplain' },
        { do: 'say', line: 'oakYes' },
        { do: 'say', line: 'oakThanks' }
      ],
      exit: { kind: 'next', to: 'friends' }
    },
    friends: {
      scene: 'oak',
      place: 'meeting',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeFriend', badge: 'friend' }
      ],
      exit: { kind: 'next', to: 'clues' }
    },

    // 3. Footprint clues
    clues: {
      scene: 'oak',
      place: 'meeting',
      steps: [
        { do: 'camera', shot: 'search' },
        { do: 'show', prop: 'prints' },
        { do: 'show', prop: 'berries' },
        { do: 'show', prop: 'chip' }
      ],
      exit: { kind: 'next', to: 'search' }
    },
    search: {
      scene: 'oak',
      place: 'meeting',
      shown: ['prints', 'berries', 'chip'],
      steps: [
        { do: 'camera', shot: 'search' },
        { do: 'say', line: 'cluesAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'cluesHint',
        hidden: true,
        items: [
          { target: 'prints', line: 'cluesPrints', picture: 'prints' },
          { target: 'berries', line: 'cluesBerries', picture: 'berries' },
          { target: 'chip', line: 'cluesCrystal', picture: 'chip' }
        ],
        to: 'searched'
      }
    },
    searched: {
      scene: 'oak',
      place: 'meeting',
      shown: ['prints', 'berries', 'chip'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeClues', badge: 'clues' },
        { do: 'say', line: 'cluesDone' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'song' }
    },

    // 4. The song of the flowers
    song: {
      scene: 'flowers',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'songArrive' }
      ],
      exit: { kind: 'next', to: 'songShort' }
    },
    songShort: {
      scene: 'flowers',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'songListen' },
        { do: 'poke', prop: 'bellYellow', sound: 'noteYellow' },
        { do: 'poke', prop: 'bellPink', sound: 'notePink' },
        { do: 'poke', prop: 'bellBlue', sound: 'noteBlue' },
        { do: 'say', line: 'songTurn' }
      ],
      exit: {
        kind: 'order',
        nudge: 'songTurn',
        hint: 'songHint',
        items: [
          { target: 'bellYellow', sound: 'noteYellow' },
          { target: 'bellPink', sound: 'notePink' },
          { target: 'bellBlue', sound: 'noteBlue' }
        ],
        to: 'songLong'
      }
    },
    songLong: {
      scene: 'flowers',
      place: 'left',
      steps: [
        { do: 'say', line: 'songMore' },
        { do: 'poke', prop: 'bellPink', sound: 'notePink' },
        { do: 'poke', prop: 'bellYellow', sound: 'noteYellow' },
        { do: 'poke', prop: 'bellBlue', sound: 'noteBlue' },
        { do: 'poke', prop: 'bellPink', sound: 'notePink' },
        { do: 'say', line: 'songMoreTurn' }
      ],
      exit: {
        kind: 'order',
        nudge: 'songMoreTurn',
        hint: 'songMoreHint',
        items: [
          { target: 'bellPink', sound: 'notePink' },
          { target: 'bellYellow', sound: 'noteYellow' },
          { target: 'bellBlue', sound: 'noteBlue' },
          { target: 'bellPink', sound: 'notePink' }
        ],
        to: 'songDone'
      }
    },
    songDone: {
      scene: 'flowers',
      place: 'left',
      steps: [
        { do: 'celebrate', line: 'badgeSong', badge: 'song' },
        { do: 'say', line: 'songOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'mud' }
    },

    // 5. Mushroom stairs
    mud: {
      scene: 'mud',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'mushArrive' },
        { do: 'say', line: 'mushHow' },
        { do: 'say', line: 'mushIdea' }
      ],
      exit: { kind: 'next', to: 'stairs' }
    },
    stairs: {
      scene: 'mud',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'play' },
        { do: 'say', line: 'mushAsk' }
      ],
      exit: { kind: 'fill', board: 'stairs', nudge: 'mushAsk', to: 'stairsBuilt' }
    },
    stairsBuilt: {
      scene: 'mud',
      place: 'left',
      built: ['stairs'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeMushrooms', badge: 'mushrooms' },
        { do: 'move', route: 'hopOver' }
      ],
      exit: { kind: 'next', to: 'mudCrossed' }
    },
    mudCrossed: {
      scene: 'mud',
      place: 'across',
      built: ['stairs'],
      steps: [
        { do: 'say', line: 'mushOver' },
        { do: 'say', line: 'mushOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'river' }
    },

    // 6. River crossing
    river: {
      scene: 'river',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'riverArrive' },
        { do: 'say', line: 'riverHow' }
      ],
      exit: { kind: 'next', to: 'choose' }
    },
    choose: {
      scene: 'river',
      place: 'leftBank',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'riverBridge', highlight: 'bridge' },
        { do: 'say', line: 'riverStones', highlight: 'stones' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'riverNudge',
        options: [
          { target: 'bridge', to: 'bridge' },
          { target: 'stones', to: 'stones' }
        ]
      }
    },
    bridge: {
      scene: 'river',
      place: 'leftBank',
      steps: [
        { do: 'say', line: 'riverTakeBridge' },
        { do: 'move', route: 'ontoBridge' },
        { do: 'camera', shot: 'bridge' },
        { do: 'sound', name: 'splash' },
        { do: 'show', prop: 'turtle' },
        { do: 'say', line: 'riverSomeone', highlight: 'turtle' }
      ],
      exit: { kind: 'tap', target: 'turtle', nudge: 'riverSomeone', to: 'turtleTalk' }
    },
    turtleTalk: {
      scene: 'river',
      place: 'bridgeMid',
      shown: ['turtle'],
      discovery: 'turtle',
      steps: [
        { do: 'camera', shot: 'bridge' },
        { do: 'say', line: 'riverTilly' },
        { do: 'show', prop: 'clue' },
        { do: 'say', line: 'riverClue' },
        { do: 'say', line: 'riverThanks' },
        { do: 'hide', prop: 'clue' },
        { do: 'sound', name: 'splash' },
        { do: 'hide', prop: 'turtle' },
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'offBridge' }
      ],
      exit: { kind: 'next', to: 'across' }
    },
    stones: {
      scene: 'river',
      place: 'leftBank',
      steps: [
        { do: 'say', line: 'riverPattern' },
        { do: 'camera', shot: 'stones' },
        { do: 'say', line: 'riverNext', highlight: 'stones' }
      ],
      exit: { kind: 'fill', board: 'stones', nudge: 'riverNext', to: 'stonesSolved' }
    },
    stonesSolved: {
      scene: 'river',
      place: 'leftBank',
      built: ['stones'],
      discovery: 'pattern',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'riverHop' },
        { do: 'move', route: 'hopStones' }
      ],
      exit: { kind: 'next', to: 'across' }
    },
    across: {
      scene: 'river',
      place: 'rightBank',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'riverDone' },
        { do: 'celebrate', line: 'badgeRiver', badge: 'river' },
        { do: 'say', line: 'riverOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'glade' }
    },

    // 7. The stone with the shadows
    glade: {
      scene: 'glade',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'shadowArrive' },
        { do: 'say', line: 'shadowLook', highlight: 'stone' }
      ],
      exit: { kind: 'next', to: 'shadows' }
    },
    shadows: {
      scene: 'glade',
      place: 'left',
      steps: [
        { do: 'camera', shot: 'play' },
        { do: 'say', line: 'shadowAsk' }
      ],
      exit: { kind: 'fill', board: 'shadows', nudge: 'shadowAsk', to: 'shadowsFound' }
    },
    shadowsFound: {
      scene: 'glade',
      place: 'left',
      built: ['shadows'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeShadows', badge: 'shadows' },
        { do: 'say', line: 'shadowOnward' },
        { do: 'move', route: 'leave' }
      ],
      exit: { kind: 'next', to: 'cave' }
    },

    // 8. Cave puzzle
    cave: {
      scene: 'cave',
      place: 'offLeft',
      shown: ['door', 'doorShadow'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'caveArrive' },
        { do: 'say', line: 'caveHoles', highlight: 'door' }
      ],
      exit: { kind: 'next', to: 'shapes' }
    },
    shapes: {
      scene: 'cave',
      place: 'outside',
      shown: ['door', 'doorShadow'],
      steps: [
        { do: 'camera', shot: 'door' },
        { do: 'say', line: 'caveWhich' }
      ],
      exit: { kind: 'fill', board: 'door', nudge: 'caveWhich', to: 'caveOpens' }
    },
    caveOpens: {
      scene: 'cave',
      place: 'outside',
      shown: ['door', 'doorShadow'],
      built: ['door'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgeCave', badge: 'cave' },
        { do: 'say', line: 'caveOpen' },
        { do: 'sound', name: 'rumble' },
        { do: 'hide', prop: 'doorShadow' },
        { do: 'hide', prop: 'door' },
        { do: 'say', line: 'caveEnter' },
        { do: 'move', route: 'enter' }
      ],
      exit: { kind: 'next', to: 'crystal' }
    },

    // 9. Be kind to Pip
    crystal: {
      scene: 'crystal',
      place: 'offLeft',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'move', route: 'arrive' },
        { do: 'say', line: 'crystalArrive', highlight: 'crystal' },
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'crystalStop' },
        { do: 'say', line: 'crystalPip' }
      ],
      exit: { kind: 'next', to: 'approach' }
    },
    approach: {
      scene: 'crystal',
      place: 'near',
      steps: [
        { do: 'camera', shot: 'talk' },
        { do: 'say', line: 'crystalAsk' }
      ],
      exit: {
        kind: 'choice',
        nudge: 'crystalAsk',
        options: [
          { target: 'talk', to: 'miaTalks', picture: 'mia' },
          { target: 'friend', to: 'oliverTalks', picture: 'oliver' },
          { target: 'gift', to: 'giveGift', picture: 'chip' }
        ]
      }
    },
    miaTalks: {
      scene: 'crystal',
      place: 'near',
      steps: [
        { do: 'say', line: 'crystalMia' },
        { do: 'say', line: 'crystalMiaPip' }
      ],
      exit: { kind: 'next', to: 'pipSmiles' }
    },
    oliverTalks: {
      scene: 'crystal',
      place: 'near',
      steps: [
        { do: 'say', line: 'crystalOliver' },
        { do: 'say', line: 'crystalOliverPip' }
      ],
      exit: { kind: 'next', to: 'pipSmiles' }
    },
    giveGift: {
      scene: 'crystal',
      place: 'near',
      steps: [
        { do: 'say', line: 'crystalGift' },
        { do: 'say', line: 'crystalGiftPip' }
      ],
      exit: { kind: 'next', to: 'pipSmiles' }
    },
    pipSmiles: {
      scene: 'crystal',
      place: 'near',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'celebrate', line: 'badgePip', badge: 'pip' }
      ],
      exit: { kind: 'next', to: 'light' }
    },

    // 10. Bring back the light
    light: {
      scene: 'crystal',
      place: 'near',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'crystalShare' },
        { do: 'sound', name: 'chime' },
        { do: 'show', prop: 'light' },
        { do: 'say', line: 'crystalLight' }
      ],
      exit: { kind: 'next', to: 'wake' }
    },
    wake: {
      scene: 'entrance',
      place: 'together',
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'say', line: 'wakeAsk' }
      ],
      exit: {
        kind: 'find',
        nudge: 'wakeAsk',
        items: [
          { target: 'flower', line: 'wakeFlower', shows: 'flowerGlow' },
          { target: 'trees', line: 'wakeTrees', shows: 'glowLand' },
          { target: 'sky', line: 'wakeSky', shows: 'glowFar' }
        ],
        to: 'restored'
      }
    },
    restored: {
      scene: 'entrance',
      place: 'together',
      shown: ['flowerGlow', 'glowLand', 'glowFar'],
      hidden: ['flower'],
      steps: [
        { do: 'camera', shot: 'wide' },
        { do: 'sound', name: 'reward' },
        { do: 'hide', prop: 'flower' },
        { do: 'say', line: 'endGlow' },
        { do: 'say', line: 'endThanks' },
        { do: 'say', line: 'endTogether' },
        { do: 'celebrate', line: 'endBadge', badge: 'forest' }
      ],
      exit: { kind: 'end' }
    }
  }
};
