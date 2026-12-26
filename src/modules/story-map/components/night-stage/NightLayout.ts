import type { Box, PeekSpot } from '../forest-stage/ForestStageTypes';

export interface NightLayout {
  sparkles: Box[];
  fireflies: Box[];
  /** Twinkle, the little star of the story. */
  twinkle: Box;
  owl: Box;
  /** A shooting star: its place before it falls, its tail, and how far it goes. */
  comet: { parts: Box[]; way: { x: number; y: number } };
  oliver: { size: number; spots: PeekSpot[] };
}

/**
 * Places everything on the hill at night for one screen size.
 * @param {number} width - Width of the screen.
 * @param {number} height - Height of the screen.
 * @returns {NightLayout} All places in points.
 */
export const nightLayout = (width: number, height: number): NightLayout => {
  const square = (x: number, y: number, size: number, ratio = 1): Box => ({
    left: width * x - (size * ratio) / 2,
    top: height * y - size / 2,
    width: size * ratio,
    height: size
  });
  const oliver = height * 0.36;

  return {
    sparkles: [
      [0.05, 0.42, 0.09],
      [0.2, 0.36, 0.07],
      [0.31, 0.08, 0.1],
      [0.42, 0.05, 0.07],
      [0.6, 0.06, 0.09],
      [0.8, 0.46, 0.07],
      [0.95, 0.4, 0.1]
    ].map(([x, y, size]) => square(x, y, height * size, 1.18)),
    fireflies: [
      [0.08, 0.74],
      [0.2, 0.86],
      [0.45, 0.94],
      [0.74, 0.9],
      [0.82, 0.68]
    ].map(([x, y]) => square(x, y, height * 0.09, 1.09)),
    twinkle: square(0.13, 0.5, height * 0.23),
    owl: square(0.9, 0.74, height * 0.34, 0.79),
    comet: {
      parts: [0.1, 0.065, 0.045, 0.03].map((size, i) =>
        square(0.04 - i * 0.022, -0.06 - i * 0.022, height * size, 1.18)
      ),
      way: { x: width * 0.75, y: height * 0.62 }
    },
    oliver: {
      size: oliver,
      spots: [
        { left: width * 0.02, top: height, dx: 0, dy: -oliver * 0.9, turn: 5 },
        { left: width * 0.71, top: height, dx: 0, dy: -oliver * 0.62, turn: -5 },
        { left: -oliver, top: height * 0.55, dx: oliver * 0.8, dy: 0, turn: 24 }
      ]
    }
  };
};
