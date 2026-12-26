import type { Box, PeekSpot } from './ForestStageTypes';

type LanternColor = 'Red' | 'Yellow' | 'Blue' | 'YellowRight';

export interface StageLayout {
  trees: Box[];
  /** Pieces of crystal in the grass. */
  crystals: Box[];
  lanterns: { color: LanternColor; box: Box }[];
  fireflies: Box[];
  oliver: { size: number; spots: PeekSpot[] };
  pip: { size: number; spots: PeekSpot[] };
}

/**
 * Places everything on the start screen for one screen size. The trees and lanterns stand at the
 * sides, where the story cards leave room; the friends wait just outside the edges.
 * @param {number} width - Width of the screen.
 * @param {number} height - Height of the screen.
 * @returns {StageLayout} All places in points.
 */
export const stageLayout = (width: number, height: number): StageLayout => {
  const tree = height * 0.78;
  const lamp = height * 0.17;
  const chip = (x: number, y: number, size: number): Box => ({
    left: width * x,
    top: height * y,
    width: height * 0.1 * size,
    height: height * 0.1 * size
  });
  const fly = height * 0.09;
  const oliver = height * 0.36;
  const pip = height * 0.29;
  const lantern = (color: LanternColor, x: number, y: number) => ({
    color,
    box: { left: width * x - lamp * 0.375, top: height * y, width: lamp * 0.75, height: lamp }
  });
  const firefly = (x: number, y: number): Box => ({
    left: width * x,
    top: height * y,
    width: fly * 1.09,
    height: fly
  });

  return {
    trees: [
      { left: -tree * 0.56, top: height * 0.96 - tree * 0.95, width: tree * 1.056, height: tree },
      {
        left: width - tree * 0.5,
        top: height * 0.96 - tree * 0.95,
        width: tree * 1.056,
        height: tree
      }
    ],
    crystals: [chip(0.16, 0.83, 1), chip(0.205, 0.89, 0.7), chip(0.81, 0.86, 0.85)],
    lanterns: [
      lantern('Yellow', 0.27, -0.06),
      lantern('Red', 0.36, -0.05),
      lantern('Blue', 0.64, -0.05),
      lantern('YellowRight', 0.73, -0.06)
    ],
    fireflies: [
      firefly(0.12, 0.62),
      firefly(0.33, 0.12),
      firefly(0.5, 0.86),
      firefly(0.64, 0.1),
      firefly(0.86, 0.66)
    ],
    // Up from below, around the left edge, and up on the other side.
    oliver: {
      size: oliver,
      spots: [
        { left: -width * 0.015, top: height, dx: 0, dy: -oliver * 0.92, turn: 4 },
        { left: width * 0.17, top: height, dx: 0, dy: -oliver * 0.6, turn: -5 },
        { left: -oliver, top: height * 0.5, dx: oliver * 0.8, dy: 0, turn: 24 },
        { left: width * 0.85, top: height, dx: 0, dy: -oliver * 0.92, turn: -4 }
      ]
    },
    pip: {
      size: pip,
      spots: [
        { left: width, top: height * 0.32, dx: -pip * 0.85, dy: 0, turn: -20 },
        { left: width * 0.69, top: height, dx: 0, dy: -pip * 0.62, turn: 6 }
      ]
    }
  };
};
