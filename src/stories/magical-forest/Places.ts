// What the stories of the Magical Forest have in common: the painted places and where friends stand.
import type { ActorId, Box, Point, SceneDef } from '../../modules/story-player/story/StoryTypes';

type Place = Partial<Record<ActorId, Point>>;

/** The whole painted world. */
export const WORLD_BOX: Box = { x: 0, y: 0, width: 2000, height: 1100 };

/** The three painted layers of a place. */
export const layersOf = (place: string): SceneDef['layers'] => ({
  far: `${place}Far`,
  land: `${place}Land`,
  foreground: `${place}Foreground`
});

/** Mia and Oliver beside the picture, on the left, and on the right. Oliver always leads. */
export const OFF_LEFT: Place = { mia: { x: -200, y: 715 }, oliver: { x: -70, y: 735 } };
export const LEFT: Place = { mia: { x: 545, y: 715 }, oliver: { x: 672, y: 735 } };
export const OFF_RIGHT: Place = { mia: { x: 2090, y: 715 }, oliver: { x: 2220, y: 735 } };

export const ARRIVE = { mode: 'walk', end: 'left', via: [] } satisfies SceneDef['routes'][string];
export const LEAVE = {
  mode: 'walk',
  end: 'offRight',
  via: []
} satisfies SceneDef['routes'][string];

export const SHOTS = {
  wide: { x: 1000, y: 450, zoom: 1 },
  // Low enough to keep everyone's feet above the picture buttons.
  talk: { x: 960, y: 635, zoom: 1.1 },
  // Room for a row of pieces under the puzzle.
  play: { x: 1000, y: 620, zoom: 1 },
  // The same for a puzzle that hangs from a rope.
  rope: { x: 1000, y: 500, zoom: 1 }
} satisfies SceneDef['shots'];

/** A box around its middle. */
export const around = ({ x, y }: Point, width: number, height = width): Box => ({
  x: x - width / 2,
  y: y - height / 2,
  width,
  height
});
