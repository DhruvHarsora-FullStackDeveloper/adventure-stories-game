// Story content model. Everything a story needs is plain data, so a new story
// means new data + art + audio, not new gameplay code.

export type ActorId = 'mia' | 'oliver' | 'pip';
export type Speaker = ActorId | 'tilly' | 'twinkle' | 'owl' | 'narrator';
export type Point = { x: number; y: number };
export type Box = Point & { width: number; height: number };

export type Step =
  | { do: 'say'; line: string; highlight?: string }
  | { do: 'move'; route: string }
  | { do: 'camera'; shot: string }
  | { do: 'show' | 'hide'; prop: string }
  | { do: 'sound'; name: string }
  /** A prop shows itself, with a sound: a flower sings its note. */
  | { do: 'poke'; prop: string; sound: string }
  /** Clapping, confetti and dancing, while somebody says `line`. May award a badge. */
  | { do: 'celebrate'; line?: string; badge?: string };

/**
 * One answer to a question. It is either a place in the picture or a big picture button.
 * An answer without `to` is not the one we look for: it says `line`, and the child tries again.
 */
export type ChoiceOption = { target: string; to?: string; line?: string; picture?: string };

/** One thing to tap, and what the tap changes in the picture. */
export type TapItem = { target: string; shows?: string; hides?: string; sound?: string };

export type Exit =
  | { kind: 'next'; to: string }
  /** `sound` is the question itself, for example the instrument to recognize. */
  | { kind: 'choice'; nudge: string; sound?: string; options: ChoiceOption[] }
  | { kind: 'tap'; target: string; nudge: string; to: string }
  /** Tap every item, in any order. Each one has something to say. */
  | {
      kind: 'find';
      nudge: string;
      items: (TapItem & { line?: string; picture?: string })[];
      /** Said instead of the items' own lines, to count along: one, two, three. */
      count?: string[];
      /** The things are hidden, so they do not glow. */
      hidden?: boolean;
      to: string;
    }
  /** Tap every item in the order given. `hint` is said after a wrong one. */
  | { kind: 'order'; nudge: string; hint: string; items: TapItem[]; to: string }
  /** Fill the empty places of a board. */
  | { kind: 'fill'; board: string; nudge: string; to: string }
  | { kind: 'end' };

export type StoryNode = {
  scene: string;
  /** Where the characters stand when this node begins (also used on resume). */
  place: string;
  /** Props in view when this node begins, besides the ones that always are. */
  shown?: string[];
  /** Props out of view when this node begins, although they usually always are in view. */
  hidden?: string[];
  /** Boards that have been completed and still are in view. */
  built?: string[];
  /** Remembered as a discovery once the child gets here. */
  discovery?: string;
  steps: Step[];
  exit: Exit;
};

/** A picture on the stage that can come, go, react to a tap, or carry the board. */
export type Prop = {
  /** Name of the picture. Left out when the prop is drawn by its own piece (see `Pieces`). */
  art?: string;
  box: Box;
  /** `back` is behind the characters, `front` hides their feet. */
  depth: 'backdrop' | 'back' | 'front';
  /** Left and right wing, drawn behind `art` and flapping. */
  wings?: [string, string];
  /** For `backdrop`: the painted layer it lies on. */
  layer?: 'far' | 'land';
  /** In view all the time. */
  always?: boolean;
  /** `fly` is a `roll` that cannot be seen until it begins. */
  appear?: 'fade' | 'pop' | 'rise' | 'roll' | 'fly';
  /** For `roll` and `fly`: how far it travels and turns when it is hidden. */
  roll?: { x: number; y?: number; turn: number };
  idle?: 'sway' | 'flutter' | 'shine' | 'float';
  /** Travels along with a character. `box` is measured from between the character's feet. */
  follow?: ActorId;
  /** Nods along while this speaker has a line. */
  talks?: Speaker;
  /** Gives light, so it keeps its own colors at night. */
  bright?: boolean;
};

/** Places to fill with tokens: a pattern to continue, or shapes to match. */
export type Board = {
  slots: (Point & {
    token: string;
    size: number;
    given?: boolean;
    /** Picture while it is still empty, if it differs from `emptyArt`. */
    empty?: string;
  })[];
  tray: string[];
  /** Any free slot may be filled next, not only the first. */
  anyOrder?: boolean;
  /** Each token is used once, so it leaves the tray. */
  single?: boolean;
  /** Picture for a place that is still empty. */
  emptyArt?: string;
  /** The prop the slots are fixed to, so they move along with it. */
  on?: string;
  /** Heard when a token lands in its place. */
  sound: string;
  lines: { hint: string; placed: Record<string, string> };
};

/** Colors laid over a painted place, so it can be used at another time of day or year. */
export type Mood = 'night' | 'autumn' | 'dusk' | 'dark';

export type SceneDef = {
  layers: { far: string; land: string; foreground: string };
  mood?: Mood;
  /** Shows the painted place as in a mirror. */
  mirrored?: boolean;
  /** Water flows under a bridge through the middle of the picture. */
  river?: boolean;
  props: Record<string, Prop>;
  /** Generous touch areas, in world units (see stage/World.ts). */
  targets: Record<string, Box>;
  /** Named standing positions. A character without one is not in the scene. */
  places: Record<string, Partial<Record<ActorId, Point>>>;
  routes: Record<string, { mode: 'walk' | 'hop'; end: string; via: Point[] }>;
  shots: Record<string, Point & { zoom: number }>;
  /** Optional things to tap while the story waits for an answer or a search. */
  extras?: { target: string; line: string; sound?: string }[];
  boards?: Record<string, Board>;
  /** The board that is always in view, solved or not. */
  board?: string;
  /** Background sound. */
  ambience: string;
};

/** A whole playable story. */
export type Story = {
  id: string;
  start: string;
  /** Who says each line. The words are in the translations, under the same id. */
  lines: Record<string, Speaker>;
  scenes: Record<string, SceneDef>;
  discoveries: string[];
  /** The parts of the story in order. Each one ends with its own badge. */
  badges: { id: string; from: string }[];
  nodes: Record<string, StoryNode>;
};

export type BoardState = { filled: boolean[]; misses: number };

export type Progress = {
  /** Node to resume from. */
  node: string;
  found: string[];
  /** Badges earned, in story order. */
  badges: string[];
  /** Played to the end at least once. */
  finished: boolean;
};
