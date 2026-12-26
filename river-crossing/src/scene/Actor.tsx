import { Group, Image, Oval, RadialGradient, vec } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { layout, type Art, type ArtName } from './art';
import { depthScale, type Pose } from './motion';

type Rig = {
  name: 'mia' | 'oliver';
  scale: number;
  foot: [number, number];
  /** Joints the cut-out parts turn around, in the character's own drawing. */
  joints: Record<'legBack' | 'legFront' | 'armBack' | 'armFront' | 'head', [number, number]>;
  ears?: { earBack: [number, number]; earFront: [number, number] };
  mouth: [number, number];
  stepRate: number;
  blinkOffset: number;
};

export const MIA: Rig = {
  name: 'mia',
  scale: 0.54,
  foot: [200, 616],
  joints: { legBack: [172, 458], legFront: [218, 458], armBack: [150, 320], armFront: [252, 320], head: [202, 306] },
  mouth: [211, 244],
  stepRate: 9,
  blinkOffset: 0,
};

export const OLIVER: Rig = {
  name: 'oliver',
  scale: 0.5,
  foot: [150, 400],
  joints: { legBack: [122, 345], legFront: [170, 345], armBack: [102, 252], armFront: [200, 252], head: [154, 244] },
  ears: { earBack: [126, 128], earFront: [178, 128] },
  mouth: [174, 213],
  stepRate: 12,
  blinkOffset: 1.7,
};

export function Part({ art, group, part }: { art: Art; group: string; part: string }) {
  const box = layout[group][part];
  return <Image image={art[`${group}-${part}` as ArtName]} {...box} fit="fill" />;
}

/** Eyelids and mouth, shared by every talking character. */
export function Face({ art, group, mouth, clock, level, blinkOffset }: {
  art: Art;
  group: string;
  mouth: [number, number];
  clock: SharedValue<number>;
  level: SharedValue<number>;
  blinkOffset: number;
}) {
  const lids = useDerivedValue(() => ((clock.value + blinkOffset) % 3.9 < 0.14 ? 1 : 0));
  const talking = useDerivedValue(() => (level.value > 0.08 ? 1 : 0));
  const resting = useDerivedValue(() => 1 - talking.value);
  const open = useDerivedValue(() => [{ scaleY: 0.25 + level.value * 0.85 }]);
  return (
    <>
      <Group opacity={lids}><Part art={art} group={group} part="lids" /></Group>
      <Group opacity={resting}><Part art={art} group={group} part="smile" /></Group>
      <Group opacity={talking} origin={vec(...mouth)} transform={open}>
        <Part art={art} group={group} part="mouth" />
      </Group>
    </>
  );
}

export function Actor({ rig, art, pose, clock, level, speaking }: {
  rig: Rig;
  art: Art;
  pose: SharedValue<Pose>;
  clock: SharedValue<number>;
  /** Loudness of this character's current line, 0–1. */
  level: SharedValue<number>;
  /** Eases to 1 while this character has a line. */
  speaking: SharedValue<number>;
}) {
  const { name, joints, foot, scale, stepRate } = rig;

  const shadow = useDerivedValue(() => {
    const s = depthScale(pose.value.y);
    return [{ translateX: pose.value.x }, { translateY: pose.value.y }, { scale: s * (1 - pose.value.lift / 160) }];
  });
  const root = useDerivedValue(() => {
    const { x, y, lift, stride } = pose.value;
    const s = depthScale(y) * scale;
    const bob = Math.abs(Math.sin(clock.value * stepRate)) * 9 * stride;
    const breathe = 1 + Math.sin(clock.value * 2.1 + rig.blinkOffset) * 0.006;
    return [
      { translateX: x },
      { translateY: y - lift },
      { scaleX: s },
      { scaleY: s * breathe },
      { translateX: -foot[0] },
      { translateY: -foot[1] - bob },
    ];
  });
  const swing = useDerivedValue(() => Math.sin(clock.value * stepRate) * pose.value.stride);
  const tuck = useDerivedValue(() => pose.value.lift / 58);

  const legFront = useDerivedValue(() => [{ rotate: swing.value * 0.42 - tuck.value * 0.35 }]);
  const legBack = useDerivedValue(() => [{ rotate: -swing.value * 0.42 + tuck.value * 0.3 }]);
  const armFront = useDerivedValue(() => [
    { rotate: -swing.value * 0.5 - tuck.value * 0.9 - speaking.value * (0.75 + Math.sin(clock.value * 5) * 0.16) },
  ]);
  const armBack = useDerivedValue(() => [
    { rotate: swing.value * 0.5 + tuck.value * 0.9 + 0.06 + Math.sin(clock.value * 1.7) * 0.02 },
  ]);
  const head = useDerivedValue(() => [
    { translateY: Math.sin(clock.value * 2.1 - 0.5) * 1.6 },
    { rotate: Math.sin(clock.value * 0.9 + rig.blinkOffset) * 0.028 + speaking.value * Math.sin(clock.value * 4.2) * 0.035 },
  ]);
  const earFront = useDerivedValue(() => {
    const twitch = (clock.value + 1) % 5 < 0.35 ? Math.sin(((clock.value + 1) % 5) * 36) * 0.12 : 0;
    return [{ rotate: twitch + tuck.value * 0.3 + swing.value * 0.05 }];
  });
  const earBack = useDerivedValue(() => [
    { rotate: Math.sin(clock.value * 1.3) * 0.03 - tuck.value * 0.3 - swing.value * 0.05 },
  ]);

  return (
    <>
      <Group transform={shadow}>
        <Oval x={-62} y={-14} width={124} height={28}>
          <RadialGradient c={vec(0, 0)} r={62} colors={['#1d3320aa', '#1d332000']} />
        </Oval>
      </Group>
      <Group transform={root}>
        <Group origin={vec(...joints.armBack)} transform={armBack}><Part art={art} group={name} part="armBack" /></Group>
        <Group origin={vec(...joints.legBack)} transform={legBack}><Part art={art} group={name} part="legBack" /></Group>
        <Group origin={vec(...joints.legFront)} transform={legFront}><Part art={art} group={name} part="legFront" /></Group>
        <Part art={art} group={name} part="body" />
        <Group origin={vec(...joints.head)} transform={head}>
          {rig.ears && (
            <>
              <Group origin={vec(...rig.ears.earBack)} transform={earBack}><Part art={art} group={name} part="earBack" /></Group>
              <Group origin={vec(...rig.ears.earFront)} transform={earFront}><Part art={art} group={name} part="earFront" /></Group>
            </>
          )}
          <Part art={art} group={name} part="head" />
          <Face art={art} group={name} mouth={rig.mouth} clock={clock} level={level} blinkOffset={rig.blinkOffset} />
        </Group>
        <Group origin={vec(...joints.armFront)} transform={armFront}><Part art={art} group={name} part="armFront" /></Group>
      </Group>
    </>
  );
}
