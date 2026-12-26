import { Group, Oval, rect, vec } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { Art, Layout, Stage } from '../../../stage';
import Face from './Face';
import Part from './Part';
import type { ThemeColors } from '../../../../../theme';

/** Where she surfaces, in world units. */
const TURTLE = { x: 1090, waterline: 742, scale: 0.62 };

interface TurtleProps {
  art: Art;
  layout: Layout;
  stage: Stage;
  /** 0 under water, 1 in view. */
  shown: SharedValue<number>;
  colors: ThemeColors;
}

/**
 * Tilly the turtle, who rises out of the water.
 * @param {TurtleProps} props - The props for the Turtle piece.
 * @returns {React.ReactElement} A React element.
 */
const Turtle: React.FC<TurtleProps> = ({ art, layout, stage, shown, colors }) => {
  const { clock, speaking, levels } = stage;
  const { x, waterline, scale } = TURTLE;
  const body = useDerivedValue(() => [
    { translateX: x },
    {
      translateY: waterline + 170 * (1 - shown.value) + Math.sin(clock.value * 1.8) * 4
    },
    { rotate: Math.sin(clock.value * 1.3) * 0.025 },
    { scale },
    { translateX: -150 },
    { translateY: -190 }
  ]);
  const flipper = useDerivedValue(() => [
    {
      rotate: -speaking.tilly.value * (0.5 + Math.sin(clock.value * 6) * 0.35)
    }
  ]);
  const head = useDerivedValue(() => [
    {
      rotate:
        Math.sin(clock.value * 1.1) * 0.04 +
        speaking.tilly.value * Math.sin(clock.value * 3.8) * 0.05
    }
  ]);
  const ripple = useDerivedValue(() => Math.min(1, Math.max(0, shown.value)) * 0.6);
  const spread = useDerivedValue(() => [{ scaleX: 1 + Math.sin(clock.value * 1.8) * 0.05 }]);
  return (
    <>
      <Group clip={rect(x - 160, waterline - 260, 320, 260)}>
        <Group transform={body}>
          <Part art={art} layout={layout} group="tilly" part="body" />
          <Group origin={vec(200, 190)} transform={flipper}>
            <Part art={art} layout={layout} group="tilly" part="flipper" />
          </Group>
          <Group origin={vec(236, 180)} transform={head}>
            <Part art={art} layout={layout} group="tilly" part="head" />
            <Face
              art={art}
              layout={layout}
              group="tilly"
              mouth={[277, 110]}
              clock={clock}
              level={levels.tilly}
              blinkOffset={2.4}
            />
          </Group>
        </Group>
      </Group>
      <Group opacity={ripple} origin={vec(x, waterline)} transform={spread}>
        <Oval
          x={x - 98}
          y={waterline - 9}
          width={196}
          height={18}
          color={colors.ripple}
          style="stroke"
          strokeWidth={5}
        />
        <Oval
          x={x - 122}
          y={waterline - 14}
          width={244}
          height={30}
          color={colors.rippleSoft}
          style="stroke"
          strokeWidth={3}
        />
      </Group>
    </>
  );
};

export default Turtle;
Turtle.displayName = 'Turtle';
