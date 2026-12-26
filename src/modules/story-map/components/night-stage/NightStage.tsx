import React, { useMemo } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { MagicalForestAssets } from '../../../../assets';
import { useTheme } from '../../../../hooks';
import { Firefly, Swaying, Visitor } from '../forest-stage/pieces';
import { useCrossing } from '../forest-stage/useForestMotion';
import { nightLayout } from './NightLayout';
import styleSheet from './NightStageStyles';
import { NightStageDefaultProps } from './NightStageTypes';
import type { StageProps } from '../story-backdrop';

const { icons, pictures } = MagicalForestAssets;
/** Milliseconds between the shooting stars. */
const COMET = { first: 2200, time: 1500, rest: 6500 };

/**
 * The NightStage component: the starry hill behind The Little Lost Star. Stars twinkle, one falls
 * now and then, Twinkle floats, an owl sits on its stump, and Oliver looks around the edges.
 * @param {StageProps} props - The props for the NightStage component.
 * @returns {React.ReactElement} A React element.
 */
const NightStage: React.FC<StageProps> = ({
  active,
  onReady,
  testID = NightStageDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const { width, height } = useWindowDimensions();
  const { sparkles, fireflies, twinkle, owl, comet, oliver } = useMemo(
    () => nightLayout(width, height),
    [width, height]
  );
  const cometStyle = useCrossing(comet.way, COMET, active);

  return (
    <View style={styles.stage} testID={testID}>
      <Image source={pictures.hillFar} resizeMode="cover" style={styles.layer} />
      {sparkles.map((box, i) => (
        <Firefly key={box.left} picture={pictures.stardust} box={box} order={i} active={active} />
      ))}
      <Animated.View pointerEvents="none" style={[styles.layer, cometStyle]}>
        {comet.parts.map((box) => (
          <Image
            key={box.left}
            source={pictures.stardust}
            resizeMode="contain"
            style={[styles.piece, box]}
          />
        ))}
      </Animated.View>
      <Image source={pictures.hillLand} resizeMode="cover" style={styles.layer} onLoad={onReady} />
      <Swaying picture={pictures.owlUp} box={owl} order={1} turn={1.2} active={active} />
      <Swaying
        picture={pictures.twinkle}
        box={twinkle}
        order={0}
        turn={7}
        lift={height * 0.025}
        footed={false}
        active={active}
      />
      {fireflies.map((box, i) => (
        <Firefly key={box.left} box={box} order={i} active={active} />
      ))}
      <Visitor picture={icons.oliver} {...oliver} wait={1500} active={active} />
    </View>
  );
};

export default NightStage;
NightStage.displayName = 'NightStage';
