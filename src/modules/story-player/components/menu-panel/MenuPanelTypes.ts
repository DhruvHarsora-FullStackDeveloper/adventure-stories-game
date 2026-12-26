import type { StorySettings } from '../../StoryPlayerTypes';
import type { StyleProp, ViewStyle } from 'react-native';

export interface MenuPanelProps {
  /** The heading. */
  title: string;
  /** What the play button does, for screen readers. */
  playLabel: string;
  /** Sound and subtitle choices. */
  settings: StorySettings;
  /** Called when the play button is tapped. */
  onPlay: () => void;
  /** Called when a setting is switched. */
  onChange: (change: Partial<StorySettings>) => void;
  /** Opens the How to play guide. */
  onHowTo: () => void;
  /** Starts the story over. Without it there is no such button. */
  onRestart?: () => void;
  /** Leaves the story. Without it there is no such button. */
  onHome?: () => void;
  /** Extra style for the panel. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const MenuPanelDefaultProps = {
  testID: 'menu-panel'
} as const satisfies Partial<MenuPanelProps>;
