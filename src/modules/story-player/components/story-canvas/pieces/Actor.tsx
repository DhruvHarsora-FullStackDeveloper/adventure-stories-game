import { Group, Oval, RadialGradient, vec } from '@shopify/react-native-skia';
import React from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { depthScale, type Art, type Layout, type Pose } from '../../../stage';
import Face from './Face';
import Part from './Part';
import type { Rig } from './Rigs';
import type { ThemeColors } from '../../../../../theme';

interface ActorProps {
  rig: Rig;
  art: Art;
  layout: Layout;
  colors: ThemeColors;
  pose: SharedValue<Pose>;
  clock: SharedValue<number>;
  /** Loudness of this character's current line, 0–1. */
  level: SharedValue<number>;
  /** Eases to 1 while this character has a line. */
  speaking: SharedValue<number>;
  /** Eases to 1 while everybody dances. */
  dance: SharedValue<number>;
}

/**
 * A walking, hopping, talking character made of jointed parts.
 * @param {ActorProps} props - The props for the Actor piece.
 * @returns {React.ReactElement} A React element.
 */
const Actor: React.FC<ActorProps> = ({
  rig,
  art,
  layout,
  colors,
  pose,
  clock,
  level,
  speaking,
  dance
}) => {
  const { name, joints, foot, scale, stepRate } = rig;

  // Everybody dances to the same beat, but not exactly together.
  const beat = useDerivedValue(() => Math.sin(clock.value * 6.4 + rig.blinkOffset) * dance.value);
  const jump = useDerivedValue(() => Math.abs(beat.value) * 26);
  const cheer = useDerivedValue(
    () => dance.value * (2.15 + Math.sin(clock.value * 12.8 + rig.blinkOffset) * 0.3)
  );
  const facing = Math.sign(rig.gesture);

  const shadow = useDerivedValue(() => {
    const s = depthScale(pose.value.y);
    return [
      { translateX: pose.value.x },
      { translateY: pose.value.y },
      { scale: s * (1 - (pose.value.lift + jump.value) / 160) }
    ];
  });
  const root = useDerivedValue(() => {
    const { x, y, lift, stride } = pose.value;
    const s = depthScale(y) * scale;
    const bob = Math.abs(Math.sin(clock.value * stepRate)) * 9 * stride;
    const breathe = 1 + Math.sin(clock.value * 2.1 + rig.blinkOffset) * 0.006;
    return [
      { translateX: x },
      { translateY: y - lift - jump.value },
      { scaleX: s },
      { scaleY: s * breathe },
      { rotate: beat.value * 0.08 },
      { translateX: -foot[0] },
      { translateY: -foot[1] - bob }
    ];
  });
  const swing = useDerivedValue(() => Math.sin(clock.value * stepRate) * pose.value.stride);
  const tuck = useDerivedValue(() => pose.value.lift / 58);

  const legFront = useDerivedValue(() => [
    { rotate: swing.value * 0.42 - tuck.value * 0.35 - beat.value * 0.22 }
  ]);
  const legBack = useDerivedValue(() => [
    { rotate: -swing.value * 0.42 + tuck.value * 0.3 - beat.value * 0.22 }
  ]);
  const armFront = useDerivedValue(() => [
    {
      rotate:
        -swing.value * 0.5 -
        tuck.value * 0.9 -
        cheer.value * facing -
        (1 - dance.value) * speaking.value * rig.gesture * (0.75 + Math.sin(clock.value * 5) * 0.16)
    }
  ]);
  const armBack = useDerivedValue(() => [
    {
      rotate:
        swing.value * 0.5 +
        tuck.value * 0.9 +
        cheer.value * facing +
        0.06 +
        Math.sin(clock.value * 1.7) * 0.02
    }
  ]);
  const head = useDerivedValue(() => [
    { translateY: Math.sin(clock.value * 2.1 - 0.5) * 1.6 },
    {
      rotate:
        Math.sin(clock.value * 0.9 + rig.blinkOffset) * 0.028 +
        speaking.value * Math.sin(clock.value * 4.2) * 0.035
    }
  ]);
  const earFront = useDerivedValue(() => {
    const twitch = (clock.value + 1) % 5 < 0.35 ? Math.sin(((clock.value + 1) % 5) * 36) * 0.12 : 0;
    return [{ rotate: twitch + tuck.value * 0.3 + swing.value * 0.05 }];
  });
  const earBack = useDerivedValue(() => [
    {
      rotate: Math.sin(clock.value * 1.3) * 0.03 - tuck.value * 0.3 - swing.value * 0.05
    }
  ]);

  return (
    <>
      <Group transform={shadow}>
        <Oval x={-62} y={-14} width={124} height={28}>
          <RadialGradient
            c={vec(0, 0)}
            r={62}
            colors={[colors.groundShadow, colors.groundShadowEdge]}
          />
        </Oval>
      </Group>
      <Group transform={root}>
        <Group origin={vec(...joints.armBack)} transform={armBack}>
          <Part art={art} layout={layout} group={name} part="armBack" />
        </Group>
        <Group origin={vec(...joints.legBack)} transform={legBack}>
          <Part art={art} layout={layout} group={name} part="legBack" />
        </Group>
        <Group origin={vec(...joints.legFront)} transform={legFront}>
          <Part art={art} layout={layout} group={name} part="legFront" />
        </Group>
        <Part art={art} layout={layout} group={name} part="body" />
        <Group origin={vec(...joints.head)} transform={head}>
          {rig.ears && (
            <>
              <Group origin={vec(...rig.ears.earBack)} transform={earBack}>
                <Part art={art} layout={layout} group={name} part="earBack" />
              </Group>
              <Group origin={vec(...rig.ears.earFront)} transform={earFront}>
                <Part art={art} layout={layout} group={name} part="earFront" />
              </Group>
            </>
          )}
          <Part art={art} layout={layout} group={name} part="head" />
          <Face
            art={art}
            layout={layout}
            group={name}
            mouth={rig.mouth}
            clock={clock}
            level={level}
            blinkOffset={rig.blinkOffset}
          />
        </Group>
        <Group origin={vec(...joints.armFront)} transform={armFront}>
          <Part art={art} layout={layout} group={name} part="armFront" />
        </Group>
      </Group>
    </>
  );
};

export default Actor;
Actor.displayName = 'Actor';
