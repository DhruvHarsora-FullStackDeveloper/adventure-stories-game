import React from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../../../../hooks';
import ForestStage from '../forest-stage';
import NightStage from '../night-stage';
import PartyStage from '../party-stage';
import styleSheet from './StoryBackdropStyles';
import {
  StoryBackdropDefaultProps,
  type StageProps,
  type StoryBackdropProps
} from './StoryBackdropTypes';
import { useBackdropLayers, useFadeIn } from './useBackdropLayers';
import type { Backdrop } from '../../../story-player/StoryPlayerTypes';

const STAGES: Record<Backdrop, React.FC<StageProps>> = {
  forest: ForestStage,
  night: NightStage,
  party: PartyStage
};

interface FadingStageProps extends StageProps {
  name: Backdrop;
  layer: number;
  onShown: (layer: number) => void;
}

/**
 * One scene that fades in over the one before.
 * @param {FadingStageProps} props - Which scene, its number, and what the scene needs.
 * @returns {React.ReactElement} A React element.
 */
const FadingStage: React.FC<FadingStageProps> = ({ name, layer, onShown, ...props }) => {
  const { styles } = useTheme(styleSheet);
  const { style, onReady } = useFadeIn(layer, onShown);
  const Stage = STAGES[name];
  return (
    <Animated.View style={[styles.layer, style]}>
      <Stage {...props} onReady={onReady} />
    </Animated.View>
  );
};

/**
 * The StoryBackdrop component: the living scene behind the story cards. It changes softly when
 * another story comes to the front.
 * @param {StoryBackdropProps} props - The props for the StoryBackdrop component.
 * @returns {React.ReactElement} A React element.
 */
const StoryBackdrop: React.FC<StoryBackdropProps> = ({
  backdrop,
  brightness,
  active,
  treeLabel,
  testID = StoryBackdropDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const { layers, settle } = useBackdropLayers(backdrop);
  return (
    <View style={styles.layer} testID={testID}>
      {layers.map(({ key, name }) => (
        <FadingStage
          key={key}
          name={name}
          layer={key}
          onShown={settle}
          brightness={brightness}
          active={active}
          treeLabel={treeLabel}
          testID={`${testID}-${name}`}
        />
      ))}
    </View>
  );
};

export default StoryBackdrop;
StoryBackdrop.displayName = 'StoryBackdrop';
FadingStage.displayName = 'FadingStage';
