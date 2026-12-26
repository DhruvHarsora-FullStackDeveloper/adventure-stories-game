import type { Point, TargetId } from '../story/types';

// The painted world is 2000 × 1100 units. The wide shot shows 900 units of
// height; how much width is visible depends on the screen (about 1200 on a
// tablet, 1950 on a long phone), so anything important stays within 400–1600.
export const WORLD = { width: 2000, height: 1100 };
const VIEW_HEIGHT = 900;
const MAX_VIEW_WIDTH = 1960;

export type Size = { width: number; height: number };
export type Camera = { x: number; y: number; zoom: number };
export type Rect = { x: number; y: number; width: number; height: number };

export const baseScale = (screen: Size) =>
  Math.max(screen.height / VIEW_HEIGHT, screen.width / MAX_VIEW_WIDTH);

/** Keeps the camera from looking past the edge of the painting. */
export function clampCamera(camera: Camera, screen: Size): Camera {
  const scale = baseScale(screen) * camera.zoom;
  const halfW = screen.width / 2 / scale;
  const halfH = screen.height / 2 / scale;
  return {
    zoom: camera.zoom,
    x: Math.min(WORLD.width - halfW, Math.max(halfW, camera.x)),
    y: Math.min(WORLD.height - halfH, Math.max(halfH, camera.y)),
  };
}

export function toScreen(point: Point, camera: Camera, screen: Size): Point {
  const scale = baseScale(screen) * camera.zoom;
  return {
    x: (point.x - camera.x) * scale + screen.width / 2,
    y: (point.y - camera.y) * scale + screen.height / 2,
  };
}

/** Generous touch areas, in world units. */
export const TARGETS: Record<TargetId, Rect> = {
  bridge: { x: 755, y: 455, width: 460, height: 195 },
  stones: { x: 735, y: 672, width: 500, height: 145 },
  turtle: { x: 965, y: 585, width: 250, height: 210 },
  flower: { x: 405, y: 745, width: 130, height: 150 },
  fish: { x: 800, y: 822, width: 370, height: 90 },
};

export const STONES: Point[] = [
  { x: 795, y: 768 },
  { x: 890, y: 750 },
  { x: 985, y: 768 },
  { x: 1080, y: 750 },
  { x: 1175, y: 768 },
];
export const TURTLE = { x: 1090, waterline: 742, scale: 0.62 };
export const FLOWER = { x: 470, y: 880, width: 88, height: 110 };
