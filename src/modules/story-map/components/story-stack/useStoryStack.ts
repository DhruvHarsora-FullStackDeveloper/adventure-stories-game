import { useCallback } from 'react';
import { useWindowDimensions } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { scale } from '../../../../theme';
import { OUT, STACK_WIDTH } from './StackPose';
import type { StoryStackProps } from './StoryStackTypes';

/** Shares of a card's width, and points per second, that count as a swipe. */
const SWIPE = { distance: 0.2, speed: 350 };
/** Milliseconds after a swipe in which lifting the finger is not a tap on the card under it. */
const AFTER_SWIPE = 400;
const SPRING = { damping: 19, stiffness: 150 };

/**
 * Logic of the story stack: swiping through it, and tapping its cards.
 * @param {StoryStackProps} props - The stories, which one is in front, and what to do when that changes or it is tapped.
 * @returns {object} The position of the stack, its sizes, the swipe gesture and the tap action.
 */
export const useStoryStack = ({ stories, front, onFront, onPlay }: StoryStackProps) => {
  const window = useWindowDimensions();
  const count = stories.length;
  const width = Math.min(window.height * 0.74, window.width * 0.42);

  const turn = useSharedValue(front);
  const start = useSharedValue(front);
  // Where the stack is going, so a quick second swipe counts from there.
  const goal = useSharedValue(front);

  const swipedAt = useSharedValue(0);

  // The front card stays under the finger.
  const step = width * OUT * 2;
  const pan = usePanGesture({
    activeOffsetX: [-scale(10), scale(10)],
    onActivate: () => {
      start.set(turn.get());
    },
    onUpdate: (event) => {
      turn.set(start.get() - event.translationX / step);
    },
    onDeactivate: ({ translationX, velocityX }) => {
      swipedAt.set(Date.now());
      const swiped =
        Math.abs(translationX) > width * SWIPE.distance || Math.abs(velocityX) > SWIPE.speed;
      // One card for each swipe, however wild.
      const next = goal.get() - (swiped ? Math.sign(translationX) : 0);
      goal.set(next);
      turn.set(withSpring(next, SPRING));
      scheduleOnRN(onFront, ((next % count) + count) % count);
    }
  });

  const press = useCallback(
    (index: number) => {
      if (Date.now() - swipedAt.get() < AFTER_SWIPE) return;
      if (index === front) {
        onPlay(stories[index].id);
        return;
      }
      // Take the short way round.
      const now = goal.get();
      const ahead = (((index - now) % count) + count) % count;
      const next = now + (ahead > count / 2 ? ahead - count : ahead);
      goal.set(next);
      turn.set(withSpring(next, SPRING));
      onFront(index);
    },
    [count, front, goal, onFront, onPlay, stories, swipedAt, turn]
  );

  return { count, width, stackWidth: width * STACK_WIDTH, turn, pan, press };
};
