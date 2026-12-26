import React, { useMemo } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { MagicalForestAssets } from '../../../../assets';
import { useTheme } from '../../../../hooks';
import styleSheet from './ForestStageStyles';
import { ForestStageDefaultProps } from './ForestStageTypes';
import { Firefly, Lantern, Swaying, Tree, Visitor } from './pieces';
import { stageLayout } from './StageLayout';
import { useGlow } from './useForestMotion';
import type { StageProps } from '../story-backdrop';

const { icons, pictures } = MagicalForestAssets;

/**
 * The ForestStage component: the living forest behind the start screen. Trees sway and shake when
 * tapped, lanterns go on and off, pieces of crystal lie in the grass, and Oliver and Pip look around the edges.
 * @param {StageProps} props - The props for the ForestStage component.
 * @returns {React.ReactElement} A React element.
 */
const ForestStage: React.FC<StageProps> = ({
  brightness,
  active,
  treeLabel,
  onReady,
  testID = ForestStageDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const { width, height } = useWindowDimensions();
  const { trees, crystals, lanterns, fireflies, oliver, pip } = useMemo(
    () => stageLayout(width, height),
    [width, height]
  );
  const glowStyle = useGlow(brightness, active);

  return (
    <View style={styles.stage} testID={testID}>
      <Image source={pictures.entranceFar} resizeMode="cover" style={styles.layer} />
      <Animated.Image
        source={pictures.entranceFarGlow}
        resizeMode="cover"
        style={[styles.layer, glowStyle]}
      />
      <Image
        source={pictures.entranceLand}
        resizeMode="cover"
        style={styles.layer}
        onLoad={onReady}
      />
      <Animated.Image
        source={pictures.entranceLandGlow}
        resizeMode="cover"
        style={[styles.layer, glowStyle]}
      />
      {crystals.map((box, i) => (
        <Swaying key={box.left} picture={pictures.oakChip} box={box} order={i} active={active} />
      ))}
      {lanterns.map(({ color, box }, i) => (
        <Lantern key={color} color={color} box={box} order={i} active={active} />
      ))}
      {trees.map((box, i) => (
        <Tree key={box.left} box={box} order={i} active={active} label={treeLabel} />
      ))}
      {fireflies.map((box, i) => (
        <Firefly key={box.left} box={box} order={i} active={active} />
      ))}
      <Visitor picture={icons.oliver} {...oliver} wait={1200} active={active} />
      <Visitor picture={icons.pip} {...pip} wait={4200} active={active} />
    </View>
  );
};

export default ForestStage;
ForestStage.displayName = 'ForestStage';
