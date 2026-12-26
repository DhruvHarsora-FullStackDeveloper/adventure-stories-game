import type { Box, PeekSpot } from '../forest-stage/ForestStageTypes';

export interface PartyLayout {
  /** Two bunches of balloons on the ground, left and right. */
  bunches: Box[];
  /** Two bunches that fly up from below, and how far. */
  risers: Box[];
  way: { x: number; y: number };
  butterflies: Box[];
  oliver: { size: number; spots: PeekSpot[] };
  pip: { size: number; spots: PeekSpot[] };
}

/**
 * Places everything on the party meadow for one screen size.
 * @param {number} width - Width of the screen.
 * @param {number} height - Height of the screen.
 * @returns {PartyLayout} All places in points.
 */
export const partyLayout = (width: number, height: number): PartyLayout => {
  const balloons = (x: number, top: number, tall: number): Box => ({
    left: width * x - tall * 0.29,
    top,
    width: tall * 0.58,
    height: tall
  });
  const butterfly = (x: number, y: number, size: number): Box => ({
    left: width * x,
    top: height * y,
    width: height * size * 1.12,
    height: height * size
  });
  const oliver = height * 0.36;
  const pip = height * 0.29;

  return {
    bunches: [
      balloons(0.15, height * 0.34, height * 0.56),
      balloons(0.865, height * 0.36, height * 0.54)
    ],
    risers: [balloons(0.3, height, height * 0.4), balloons(0.72, height, height * 0.34)],
    way: { x: width * 0.03, y: -height * 1.45 },
    butterflies: [
      butterfly(0.05, 0.5, 0.09),
      butterfly(0.6, 0.9, 0.08),
      butterfly(0.93, 0.44, 0.08)
    ],
    oliver: {
      size: oliver,
      spots: [
        { left: -width * 0.01, top: height, dx: 0, dy: -oliver * 0.92, turn: 5 },
        { left: width * 0.86, top: height, dx: 0, dy: -oliver * 0.92, turn: -5 }
      ]
    },
    pip: {
      size: pip,
      spots: [
        { left: width, top: height * 0.5, dx: -pip * 0.85, dy: 0, turn: -20 },
        { left: width * 0.24, top: height, dx: 0, dy: -pip * 0.62, turn: -6 }
      ]
    }
  };
};
