// Story content model. Everything a scene needs is plain data, so a new scene
// means new data + art + audio, not new gameplay code.

export type Speaker = 'narrator' | 'mia' | 'oliver' | 'tilly';

export type Line = { speaker: Speaker; text: string };

/** Something in the picture that can glow, be tapped, or both. */
export type TargetId = 'bridge' | 'stones' | 'turtle' | 'flower' | 'fish';

export type StoneSymbol = 'sun' | 'moon' | 'heart';

export type Step =
  | { do: 'say'; line: string; highlight?: TargetId }
  | { do: 'move'; route: string }
  | { do: 'camera'; shot: string }
  | { do: 'turtle'; visible: boolean }
  | { do: 'clue'; visible: boolean };

export type PatternPuzzle = {
  kind: 'pattern';
  /** The full correct sequence, one symbol per stepping stone. */
  sequence: StoneSymbol[];
  /** How many stones at the start are already in place. */
  given: number;
  tray: StoneSymbol[];
  lines: { hint: string; next: string };
};

export type Exit =
  | { kind: 'next'; to: string }
  | { kind: 'choice'; nudge: string; options: { target: TargetId; to: string }[] }
  | { kind: 'tap'; target: TargetId; nudge: string; to: string }
  | { kind: 'puzzle'; puzzle: PatternPuzzle; nudge: string; to: string }
  | { kind: 'end' };

export type StoryNode = {
  /** Where the characters stand when this node begins (also used on resume). */
  place: string;
  /** Remembered as a discovery once the child gets here. */
  discovery?: string;
  steps: Step[];
  exit: Exit;
};

export type Point = { x: number; y: number };

export type Scene = {
  id: string;
  start: string;
  lines: Record<string, Line>;
  /** Named standing positions, in world units (see src/scene/world.ts). */
  places: Record<string, { mia: Point; oliver: Point }>;
  routes: Record<string, { mode: 'walk' | 'hop'; end: string; via: Point[] }>;
  shots: Record<string, { x: number; y: number; zoom: number }>;
  /** Optional extras the child can tap while the story waits for them. */
  extras: { target: TargetId; line: string }[];
  discoveries: { id: string; label: string }[];
  nodes: Record<string, StoryNode>;
};
