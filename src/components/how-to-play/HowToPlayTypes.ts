import type { StyleProp, ViewStyle } from 'react-native';

export interface HowToPlayProps {
  /** Show the guide without speaking. */
  muted: boolean;
  /** Called when the guide is closed. */
  onClose: () => void;
  /** Extra style for the panel. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

/** The things the guide explains, in the order they are spoken. */
export const TOPICS = ['tap', 'drag', 'listen', 'badges'] as const;
export type Topic = (typeof TOPICS)[number];

export interface GuideVoiceHookReturnType {
  /** The card being explained now. */
  current: Topic | null;
  /** Explains one card again. */
  explain: (topic: Topic) => void;
}

export const HowToPlayDefaultProps = {
  testID: 'how-to-play'
} as const satisfies Partial<HowToPlayProps>;
