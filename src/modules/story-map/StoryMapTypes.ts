import type { Backdrop } from '../story-player/StoryPlayerTypes';
import type { ImageSourcePropType } from 'react-native';

/** One story to choose. */
export interface StoryChoice {
  id: string;
  title: string;
  cover: ImageSourcePropType;
  /** For example "4 / 10". */
  score: string;
  /** Part of its badges that has been earned, 0–1. */
  share: number;
  /** Title and progress for screen readers. */
  label: string;
}

export interface StoryMapHookReturnType {
  worldTitle: string;
  stories: StoryChoice[];
  /** Number of the story in front. */
  front: number;
  bringToFront: (index: number) => void;
  /** The scene behind the cards. It belongs to the story in front. */
  backdrop: Backdrop;
  /** Part of all badges that has been earned, 0–1. */
  brightness: number;
  /** The forest behind the cards moves. */
  moving: boolean;
  /** All sound is off, here and in the stories. */
  muted: boolean;
  toggleSound: () => void;
  /** The How to play guide is open. */
  guideOpen: boolean;
  openGuide: () => void;
  closeGuide: () => void;
  play: (storyId: string) => void;
  openBadges: () => void;
  openParents: () => void;
}
