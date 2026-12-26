import { interpolate } from 'react-native-reanimated';

/**
 * How far out a card is when it changes places with the front one, as a share of its width. Just
 * over half, so the two do not touch when one slips under the other.
 */
export const OUT = 0.56;
/** How far out a waiting card rests. */
const REST = 0.4;
/** Size of a waiting card. */
const SMALL = 0.82;
/** Room for the whole stack, in card widths. Android ignores taps outside of it. */
export const STACK_WIDTH = 2 * REST + SMALL;

/**
 * Where a card lies in the stack.
 * @param {number} away - Cards between it and the front. Below zero to the left of it.
 * @param {number} count - Number of cards in the stack.
 * @returns {object} Its shift in card widths, its size, and how far back it lies (0 in front).
 */
export const stackPose = (away: number, count: number) => {
  'worklet';
  // The stack is a ring: after the last card comes the first.
  const near = away - Math.round(away / count) * count;
  const back = Math.abs(near);
  const last = Math.max(count / 2, 1.01);
  const shift = interpolate(back, [0, 0.5, 1, last], [0, OUT, REST, 0], 'clamp');
  return {
    back,
    shift: near < 0 ? -shift : shift,
    size: interpolate(back, [0, 1, last], [1, SMALL, SMALL - 0.06], 'clamp')
  };
};
