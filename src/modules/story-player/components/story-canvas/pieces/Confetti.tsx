import { Group, RoundedRect } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { ThemeColors } from '../../../../../theme';
import type { Size } from '../../../stage';

interface ConfettiProps {
  clock: SharedValue<number>;
  /** Clock time when the celebration began. */
  from: SharedValue<number>;
  /** Size of the picture on the screen. */
  screen: Size;
  colors: ThemeColors;
}

interface PieceProps extends ConfettiProps {
  index: number;
  color: string;
}

const COUNT = 46;
const SECONDS_TO_FALL = 1.9;

const Piece: React.FC<PieceProps> = ({ clock, from, screen, index, color }) => {
  // Spread evenly but not in rows.
  const column = ((index * 397) % 1000) / 1000;
  const late = ((index * 223) % 100) / 100;
  const size = screen.height * (0.03 + (index % 3) * 0.008);

  const transform = useDerivedValue(() => {
    const age = clock.value - from.value - late * 0.9;
    const fallen = Math.max(0, age / SECONDS_TO_FALL);
    return [
      { translateX: column * screen.width + Math.sin(age * 3 + index) * size * 1.6 },
      { translateY: -size * 2 + fallen * (screen.height + size * 4) },
      { rotate: age * (2 + (index % 4)) },
      { scaleY: Math.cos(age * 5 + index) }
    ];
  });

  return (
    <Group transform={transform}>
      <RoundedRect
        x={-size / 2}
        y={-size * 0.35}
        width={size}
        height={size * 0.7}
        r={size * 0.14}
        color={color}
      />
    </Group>
  );
};

/**
 * Paper confetti falling in front of the picture.
 * @param {ConfettiProps} props - The props for the Confetti piece.
 * @returns {React.ReactElement} A React element.
 */
const Confetti: React.FC<ConfettiProps> = (props) => {
  const { colors } = props;
  const palette = [
    colors.speakerMia,
    colors.storyDanger,
    colors.speakerOliver,
    colors.storyCream,
    colors.speakerTilly
  ];
  return (
    <>
      {Array.from({ length: COUNT }, (_, i) => (
        <Piece key={i} {...props} index={i} color={palette[i % palette.length]} />
      ))}
    </>
  );
};

export default Confetti;
Confetti.displayName = 'Confetti';
