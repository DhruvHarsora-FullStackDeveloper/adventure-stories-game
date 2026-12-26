import type { Box, Point } from '../story';

// The painted world is 2000 × 1100 units. The wide shot shows 900 units of
// height; how much width is visible depends on the screen (about 1200 on a
// tablet, 1950 on a long phone), so anything important stays within 400–1600.
export const WORLD = { width: 2000, height: 1100 };
const VIEW_HEIGHT = 900;
const MAX_VIEW_WIDTH = 1960;

export type Size = { width: number; height: number };
export type Camera = { x: number; y: number; zoom: number };

/**
 * Screen points for one world unit in the wide shot.
 * @param {Size} screen - The size of the picture on the screen.
 * @returns {number} The scale.
 */
export const baseScale = (screen: Size): number =>
  Math.max(screen.height / VIEW_HEIGHT, screen.width / MAX_VIEW_WIDTH);

/**
 * Keeps the camera from looking past the edge of the painting.
 * @param {Camera} camera - The shot the story asks for.
 * @param {Size} screen - The size of the picture on the screen.
 * @returns {Camera} The nearest shot that stays inside.
 */
export function clampCamera(camera: Camera, screen: Size): Camera {
  const scale = baseScale(screen) * camera.zoom;
  const halfW = screen.width / 2 / scale;
  const halfH = screen.height / 2 / scale;
  return {
    zoom: camera.zoom,
    x: Math.min(WORLD.width - halfW, Math.max(halfW, camera.x)),
    y: Math.min(WORLD.height - halfH, Math.max(halfH, camera.y))
  };
}

/**
 * Where a place in the picture is on the screen.
 * @param {Point} point - A place in world units.
 * @param {Camera} camera - The current shot.
 * @param {Size} screen - The size of the picture on the screen.
 * @returns {Point} The same place in screen points.
 */
export function toScreen(point: Point, camera: Camera, screen: Size): Point {
  const scale = baseScale(screen) * camera.zoom;
  return {
    x: (point.x - camera.x) * scale + screen.width / 2,
    y: (point.y - camera.y) * scale + screen.height / 2
  };
}

/**
 * Where a touch area is on the screen.
 * @param {Box} box - The area in world units.
 * @param {Camera} camera - The current shot.
 * @param {Size} screen - The size of the picture on the screen.
 * @returns {{ left: number; top: number; width: number; height: number }} Screen position.
 */
export function boxOnScreen(box: Box, camera: Camera, screen: Size) {
  const scale = baseScale(screen) * camera.zoom;
  const { x: left, y: top } = toScreen(box, camera, screen);
  return { left, top, width: box.width * scale, height: box.height * scale };
}
