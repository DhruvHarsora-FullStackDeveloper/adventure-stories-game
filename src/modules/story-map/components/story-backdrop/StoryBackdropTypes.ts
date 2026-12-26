import type { Backdrop } from '../../../story-player/StoryPlayerTypes';

/** What every scene behind the start screen gets. */
export interface StageProps {
  /** Part of all badges that has been earned, 0–1. The more, the brighter the forest glows. */
  brightness: number;
  /** Everything moves. False while another screen is on top, or when motion should be reduced. */
  active: boolean;
  /** Read by screen readers for the two forest trees, which shake when tapped. */
  treeLabel: string;
  /** Called when the painting is loaded and can be shown. */
  onReady?: () => void;
  /** Id for tests. */
  testID?: string;
}

export interface StoryBackdropProps extends Omit<StageProps, 'onReady'> {
  /** The scene to show. */
  backdrop: Backdrop;
}

export const StoryBackdropDefaultProps = {
  testID: 'story-backdrop'
} as const satisfies Partial<StoryBackdropProps>;
