import { MagicalForestAssets as assets } from '../../assets';
import { Strings } from '../../constants';
import { LittleStarStory } from './LittleStarStory';
import { LostCrystalStory } from './LostCrystalStory';
import { SurprisePartyStory } from './SurprisePartyStory';
import type { PlayableStory, StoryWorld } from '../../modules/story-player/StoryPlayerTypes';
import type { SceneDef, Story } from '../../modules/story-player/story/StoryTypes';

const { icons, voices } = assets;
const {
  MagicalForest: titles,
  MagicalForestBadges: badgeNames,
  MagicalForestFound: foundNames,
  MagicalForestLabels: labels
} = Strings;

const pictures: Record<string, number> = assets.pictures;
const TURTLE = ['tillyBody', 'tillyFlipper', 'tillyHead', 'tillyLids', 'tillyMouth', 'tillySmile'];
const capital = (word: string) => word[0].toUpperCase() + word.slice(1);

/** Names of all pictures needed to draw a scene. */
const pictureNames = ({ layers, props, boards = {}, river }: SceneDef): string[] => [
  ...Object.values(layers),
  ...Object.values(props).flatMap(({ art, wings = [] }) => [...(art ? [art] : []), ...wings]),
  ...Object.values(boards).flatMap(({ slots, emptyArt }) => [
    ...slots.flatMap(({ token, empty }) => [`token${capital(token)}`, ...(empty ? [empty] : [])]),
    ...(emptyArt ? [emptyArt] : [])
  ]),
  ...(river ? ['bridgeBack', 'bridgeFront'] : []),
  ...(props.fish ? ['fishBody'] : []),
  ...(props.turtle ? TURTLE : [])
];
const picturesOf = (scene: SceneDef) =>
  Object.fromEntries(pictureNames(scene).map((name) => [name, pictures[name]]));

/** Which scene follows each scene, in the order the story first visits them. */
const sceneOrder = ({ nodes }: Story): Record<string, string> => {
  const after: Record<string, string> = {};
  for (const { scene, exit } of Object.values(nodes)) {
    const next = 'to' in exit ? nodes[exit.to].scene : scene;
    if (next !== scene) after[scene] ??= next;
  }
  return after;
};

/** Pictures of the puzzle pieces in the tray. */
const tokens: PlayableStory['tokens'] = {
  sun: icons.sun,
  moon: icons.moon,
  heart: icons.stoneHeart,
  circle: icons.circle,
  square: icons.square,
  star: icons.star,
  leaf: icons.leaf,
  mushroom: icons.mushroom,
  butterfly: icons.butterfly,
  mushroomSmall: icons.mushroomSmall,
  mushroomMiddle: icons.mushroomMiddle,
  mushroomBig: icons.mushroomBig,
  lanternRed: icons.lanternRed,
  lanternYellow: icons.lanternYellow,
  lanternBlue: icons.lanternBlue,
  letterRabbit: icons.letterRabbit,
  letterTurtle: icons.letterTurtle,
  letterOwl: icons.letterOwl,
  flagRed: icons.flagRed,
  flagYellow: icons.flagYellow,
  flagBlue: icons.flagBlue,
  cakeBig: icons.cakeBig,
  cakeMiddle: icons.cakeMiddle,
  cakeSmall: icons.cakeSmall,
  lidRed: icons.lidRed,
  lidBlue: icons.lidBlue,
  lidGreen: icons.lidGreen
};

/** Something small to find in each story. A missing one is a reason to play again. */
const rewards: PlayableStory['rewards'] = {
  butterfly: { picture: icons.butterfly, label: foundNames.butterfly },
  turtle: { picture: icons.turtle, label: foundNames.turtle },
  pattern: { picture: icons.pattern, label: foundNames.pattern },
  hug: { picture: icons.heart, label: foundNames.hug },
  song: { picture: icons.note, label: foundNames.song },
  softly: { picture: icons.owl, label: foundNames.softly },
  loudly: { picture: icons.boots, label: foundNames.loudly }
};

type BadgeId = keyof typeof badgeNames;
/** The picture of a badge is named after its id. The first story's last badge came first of all. */
const badgePicture = (id: string) =>
  id === 'forest' ? icons.badge : icons[`badge${capital(id)}` as keyof typeof icons];

const playable = (
  story: Story,
  name: keyof typeof voices,
  cover: PlayableStory['cover'],
  backdrop: PlayableStory['backdrop'],
  words: Record<string, string>
): PlayableStory => ({
  story,
  title: titles[name],
  cover,
  backdrop,
  words,
  assets: {
    cast: assets.cast,
    scenes: Object.fromEntries(
      Object.entries(story.scenes).map(([id, scene]) => [id, picturesOf(scene)])
    ),
    after: sceneOrder(story),
    layout: assets.layout,
    icons,
    ...voices[name],
    effects: assets.effects,
    ambience: assets.ambience
  },
  labels,
  tokens,
  badges: Object.fromEntries(
    story.badges.map(({ id }) => [
      id,
      { picture: badgePicture(id), label: badgeNames[id as BadgeId] }
    ])
  ),
  rewards
});

const LostCrystal = playable(
  LostCrystalStory,
  'lostCrystal',
  icons.coverCrystal,
  'forest',
  Strings.LostCrystalLines
);
// Pip only comes to the entrance at the end of this story, and is happy then.
LostCrystal.assets.scenes.entrance.pipHead = assets.happyPip;

/** The Magical Forest: its stories in the order they are offered. */
export const MagicalForest: StoryWorld = {
  title: titles.title,
  stories: [
    LostCrystal,
    playable(LittleStarStory, 'littleStar', icons.coverStar, 'night', Strings.LittleStarLines),
    playable(
      SurprisePartyStory,
      'surpriseParty',
      icons.coverParty,
      'party',
      Strings.SurprisePartyLines
    )
  ]
};
