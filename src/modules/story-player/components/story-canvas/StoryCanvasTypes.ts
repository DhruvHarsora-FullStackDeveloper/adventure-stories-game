import type { Art, Layout, Size, Stage } from '../../stage';
import type { BoardState, SceneDef } from '../../story';
import type { StyleProp, ViewStyle } from 'react-native';

export interface StoryCanvasProps {
  /** What is in the scene and where. */
  scene: SceneDef;
  /** The scene's id. */
  name: string;
  /** Decoded pictures. */
  art: Art;
  layout: Layout;
  /** Everything that moves. */
  stage: Stage;
  /** Size of the picture on the screen. */
  screen: Size;
  /** Boards in view, by name, with the tokens already in their places. */
  boards: Record<string, BoardState>;
  /** The board being filled: its empty places are outlined. */
  filling: string | null;
  /** Things that light up because the child can tap them. */
  glowing: string[];
  /** Confetti falls. */
  celebrating: boolean;
  /** Extra style for the canvas. */
  customStyle?: StyleProp<ViewStyle>;
  /** Id for tests. */
  testID?: string;
}

export const StoryCanvasDefaultProps = {
  testID: 'story-canvas'
} as const satisfies Partial<StoryCanvasProps>;
