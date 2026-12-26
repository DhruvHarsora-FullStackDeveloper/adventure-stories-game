import type { ImageSourcePropType } from 'react-native';
import type { Camera, Layout, SceneArt, Size, Stage } from './stage';
import type { BoardState, ChoiceOption, Point, SceneDef, Story } from './story';

/** Everything a story shows and plays. */
export interface StoryAssets {
  /** Characters and other pictures used in every scene. */
  cast: Record<string, number>;
  /** Pictures of each scene. Only one scene is in memory at a time. */
  scenes: Record<string, Record<string, number>>;
  /** Which scene usually follows, so it can be prepared early. */
  after: Record<string, string | undefined>;
  layout: Layout;
  /** Pictures shown as buttons, tokens and rewards. */
  icons: Record<string, ImageSourcePropType>;
  lines: Record<string, number>;
  /** Loudness of each line, 20 values a second, for moving mouths. */
  levels: Record<string, number[]>;
  effects: Record<string, number>;
  ambience: Record<string, number>;
}

/** Something to be proud of: a picture and its name. */
export interface Reward {
  picture: ImageSourcePropType;
  label: string;
}

/** A story with its words and assets, ready to play. */
/** The scenes there are behind the start screen. Each has its own sound. */
export type Backdrop = 'forest' | 'night' | 'party';

export interface PlayableStory {
  story: Story;
  assets: StoryAssets;
  title: string;
  /** Shown on the start screen. */
  cover: ImageSourcePropType;
  /** The scene and sound of the start screen while this story is in front. */
  backdrop: Backdrop;
  words: Record<string, string>;
  /** Screen reader names of the things that can be tapped, by scene and target. */
  labels: Record<string, string>;
  /** Picture of each token in the tray. */
  tokens: Record<string, ImageSourcePropType>;
  /** The badge of each part of the story. */
  badges: Record<string, Reward>;
  /** Picture and name of each discovery. */
  rewards: Record<string, Reward>;
}

/** A place with several stories. */
export interface StoryWorld {
  title: string;
  stories: PlayableStory[];
}

export interface StorySettings {
  muted: boolean;
  subtitles: boolean;
}

/** A place on the screen the child can tap. */
export interface TouchArea {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** An empty place on the board, in screen points. */
export interface Gap extends Point {
  slot: number;
  token: string;
}

/** The board puzzle as the tray needs it. */
export interface TokenTurn {
  tray: string[];
  gaps: Gap[];
  anyOrder: boolean;
  /** The right token, once the child has missed a few times. */
  hint: string | null;
}

export interface StoryPlayerOptions {
  playable: PlayableStory;
  /** Size of the picture on the screen. */
  screen: Size;
}

/** What the story screen draws and which actions it offers. */
export interface StoryPlayerHookReturnType {
  stage: Stage;
  /** Null until the first pictures are ready. */
  picture: (SceneArt & { def: SceneDef }) | null;
  camera: Camera;
  settings: StorySettings;
  found: string[];
  phase: 'playing' | 'paused' | 'ended';
  scene: string;
  /** Boards in view, by name. */
  boards: Record<string, BoardState>;
  /** The board the child is working on. */
  filling: string | null;
  glowing: string[];
  touchAreas: TouchArea[];
  /** Answers shown as big picture buttons. */
  pictures: ChoiceOption[];
  /** Hidden things to find, and whether they have been found. */
  search: { id: string; picture: string; found: boolean }[];
  tokenTurn: TokenTurn | null;
  /** Clapping and dancing are going on, perhaps for a badge. */
  celebration: { badge: Reward | null } | null;
  /** The line being spoken, if subtitles are on. */
  subtitle: string | null;
  /** The How to play guide covers the pause menu. */
  guideOpen: boolean;
  openGuide: () => void;
  closeGuide: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  repeat: () => void;
  tapTarget: (target: string) => void;
  offerToken: (token: string, slot: number) => boolean;
  changeSettings: (change: Partial<StorySettings>) => void;
}
