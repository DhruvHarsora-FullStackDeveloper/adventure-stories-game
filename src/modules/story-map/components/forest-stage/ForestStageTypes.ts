import type { StageProps } from '../story-backdrop';

export const ForestStageDefaultProps = {
  testID: 'forest-stage'
} as const satisfies Partial<StageProps>;

/** A place and size in points on the screen. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A place beside the screen where somebody can look around the edge. */
export interface PeekSpot {
  left: number;
  top: number;
  /** How far they come in, in points. */
  dx: number;
  dy: number;
  /** Lean while looking, in degrees. */
  turn: number;
}
