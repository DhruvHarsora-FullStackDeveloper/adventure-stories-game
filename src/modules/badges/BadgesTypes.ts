import type { StoryBadge } from '../../hooks';

/** The badges of one story. */
export interface BadgeGroup {
  id: string;
  title: string;
  /** For example "4 / 10". */
  score: string;
  /** Their labels also say what a tap does. */
  badges: StoryBadge[];
}

export interface BadgesHookReturnType {
  groups: BadgeGroup[];
  earnedText: string;
  pendingText: string;
  /** Part of all badges that has been earned, 0–1. */
  share: number;
  /** Plays the phase that ends with this badge. */
  playPhase: (storyId: string, badgeId: string) => void;
  goBack: () => void;
}
