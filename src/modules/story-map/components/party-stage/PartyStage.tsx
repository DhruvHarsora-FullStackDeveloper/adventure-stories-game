import React, { useMemo } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { MagicalForestAssets } from '../../../../assets';
import { useTheme } from '../../../../hooks';
import { Swaying, Visitor } from '../forest-stage/pieces';
import { useCrossing, useFlutter, useSway } from '../forest-stage/useForestMotion';
import { partyLayout } from './PartyLayout';
import styleSheet from './PartyStageStyles';
import { PartyStageDefaultProps } from './PartyStageTypes';
import type { Box } from '../forest-stage/ForestStageTypes';
import type { StageProps } from '../story-backdrop';

const { icons, pictures } = MagicalForestAssets;
const BUNCHES = [pictures.balloonsLeft, pictures.balloonsRight];
/** Milliseconds: the balloons fly up one after the other. */
const RISE = [
  { first: 1500, time: 11000, rest: 5000 },
  { first: 8000, time: 13000, rest: 4000 }
];

interface PieceProps {
  box: Box;
  order: number;
  active: boolean;
}

/**
 * Balloons that somebody let go.
 * @param {PieceProps & { way: { x: number; y: number } }} props - Their place, number and way up.
 * @returns {React.ReactElement} A React element.
 */
const Riser: React.FC<PieceProps & { way: { x: number; y: number } }> = ({
  box,
  order,
  active,
  way
}) => {
  const { styles } = useTheme(styleSheet);
  const style = useCrossing(way, RISE[order], active);
  return (
    <Animated.Image
      source={BUNCHES[1 - order]}
      resizeMode="contain"
      style={[styles.piece, box, style]}
    />
  );
};

/**
 * A butterfly that flutters over the flowers.
 * @param {PieceProps} props - Its place, number, and whether it flies.
 * @returns {React.ReactElement} A React element.
 */
const Butterfly: React.FC<PieceProps> = ({ box, order, active }) => {
  const { styles } = useTheme(styleSheet);
  const { style } = useSway(order, 16, box.height * 0.8, active);
  const wings = useFlutter(active);
  return (
    <Animated.View pointerEvents="none" style={[styles.piece, box, style]}>
      <Animated.Image
        source={pictures.tokenButterfly}
        resizeMode="contain"
        style={[styles.layer, wings]}
      />
    </Animated.View>
  );
};

/**
 * The PartyStage component: the sunny meadow behind The Surprise Party. Balloons sway and fly up,
 * butterflies flutter, and Oliver and Pip look around the edges.
 * @param {StageProps} props - The props for the PartyStage component.
 * @returns {React.ReactElement} A React element.
 */
const PartyStage: React.FC<StageProps> = ({
  active,
  onReady,
  testID = PartyStageDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const { width, height } = useWindowDimensions();
  const { bunches, risers, way, butterflies, oliver, pip } = useMemo(
    () => partyLayout(width, height),
    [width, height]
  );

  return (
    <View style={styles.stage} testID={testID}>
      <Image source={pictures.meadowFar} resizeMode="cover" style={styles.layer} />
      <Image
        source={pictures.meadowLand}
        resizeMode="cover"
        style={styles.layer}
        onLoad={onReady}
      />
      {risers.map((box, i) => (
        <Riser key={box.left} box={box} order={i} way={way} active={active} />
      ))}
      {bunches.map((box, i) => (
        <Swaying key={box.left} picture={BUNCHES[i]} box={box} order={i} turn={4} active={active} />
      ))}
      {butterflies.map((box, i) => (
        <Butterfly key={box.left} box={box} order={i} active={active} />
      ))}
      <Visitor picture={icons.oliver} {...oliver} wait={1200} active={active} />
      <Visitor picture={icons.pip} {...pip} wait={4200} active={active} />
    </View>
  );
};

export default PartyStage;
PartyStage.displayName = 'PartyStage';
Riser.displayName = 'Riser';
Butterfly.displayName = 'Butterfly';
