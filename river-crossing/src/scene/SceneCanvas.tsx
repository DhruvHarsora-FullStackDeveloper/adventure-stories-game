import { Canvas, Circle, Group, Image, Oval, Path, RadialGradient, RoundedRect, rect, vec } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { StoneSymbol, TargetId } from '../story/types';
import { Actor, Face, MIA, OLIVER, Part } from './Actor';
import { layout, type Art } from './art';
import { River } from './River';
import type { Stage } from './useStage';
import { baseScale, FLOWER, STONES, TARGETS, TURTLE, WORLD, type Size } from './world';

const world = { x: 0, y: 0, width: WORLD.width, height: WORLD.height, fit: 'fill' as const };

export function SceneCanvas({ art, stage, screen, stones, showGaps, glowing }: {
  art: Art;
  stage: Stage;
  screen: Size;
  /** Stones already in the river, in order. */
  stones: StoneSymbol[];
  /** Outline the places that still need a stone. */
  showGaps: boolean;
  glowing: TargetId[];
}) {
  const { clock, cameraX, cameraY, zoom, miaPose, oliverPose } = stage;
  const base = baseScale(screen);

  const camera = useDerivedValue(() => [
    { translateX: screen.width / 2 },
    { translateY: screen.height / 2 },
    { scale: base * zoom.value },
    { translateX: -cameraX.value },
    { translateY: -cameraY.value },
  ]);
  // Distant hills lag behind the camera and near leaves run ahead of it.
  const far = useDerivedValue(() => [
    { translateX: (cameraX.value - 1000) * 0.4 + Math.sin(clock.value * 0.16) * 9 },
  ]);
  const near = useDerivedValue(() => [
    { translateX: (1000 - cameraX.value) * 0.5 - Math.sin(clock.value * 0.16) * 14 },
    { translateY: Math.sin(clock.value * 0.5) * 4 },
    { scale: 1.03 + (zoom.value - 1) * 0.7 },
  ]);
  // The front rail hides feet on the bridge, but not friends on the stones.
  const railInFront = useDerivedValue(() => {
    const onDeck = (p: { x: number; y: number }) => p.x > 740 && p.x < 1230 && p.y < 680;
    return onDeck(miaPose.value) || onDeck(oliverPose.value) ? 1 : 0;
  });

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Group transform={camera}>
        <Group transform={far} origin={vec(1000, 550)}>
          <Image image={art.far} {...world} x={-60} width={WORLD.width + 120} />
        </Group>
        <River clock={clock} />
        <Fish art={art} stage={stage} />
        <Image image={art.land} {...world} />
        {glowing.map((id) => <Glow key={id} id={id} clock={clock} />)}
        <Image image={art['bridge-back']} {...layout.bridge.back} fit="fill" />
        <Image image={art['bridge-front']} {...layout.bridge.front} fit="fill" />
        <Turtle art={art} stage={stage} />
        {STONES.map(({ x, y }, i) => {
          if (i >= stones.length && !showGaps) return null;
          const image = i < stones.length ? art[`stone-${stones[i]}`] : art['stone-empty'];
          const size = i === stones.length ? 116 : 106;
          return <Image key={i} image={image} x={x - size / 2} y={y - size / 2} width={size} height={size} />;
        })}
        <Flower art={art} stage={stage} />
        <Actor rig={MIA} art={art} pose={miaPose} clock={clock} level={stage.levels.mia} speaking={stage.speaking.mia} />
        <Actor rig={OLIVER} art={art} pose={oliverPose} clock={clock} level={stage.levels.oliver} speaking={stage.speaking.oliver} />
        <Group opacity={railInFront}>
          <Image image={art['bridge-front']} {...layout.bridge.front} fit="fill" />
        </Group>
        <Clue clue={stage.clue} />
        {MOTES.map((mote, i) => <Mote key={i} {...mote} clock={clock} />)}
        <Group transform={near} origin={vec(1000, 550)}>
          <Image image={art.foreground} {...world} />
        </Group>
      </Group>
    </Canvas>
  );
}

/** A soft golden light around something that can be tapped. */
function Glow({ id, clock }: { id: TargetId; clock: SharedValue<number> }) {
  const { x, y, width, height } = TARGETS[id];
  const pulse = useDerivedValue(() => 0.7 + Math.sin(clock.value * 3.6) * 0.3);
  const transform = useDerivedValue(() => [{ scale: 1 + Math.sin(clock.value * 3.6) * 0.03 }]);
  const cx = x + width / 2;
  const cy = y + height / 2 + 12;
  return (
    <Group opacity={pulse} origin={vec(cx, cy)} transform={transform}>
      <Group origin={vec(cx, cy)} transform={[{ scaleY: height / width }]}>
        <Circle cx={cx} cy={cy} r={width * 0.62}>
          <RadialGradient c={vec(cx, cy)} r={width * 0.62} colors={['#fff2a8ee', '#ffe07aa8', '#ffd86000']} positions={[0, 0.62, 1]} />
        </Circle>
      </Group>
    </Group>
  );
}

function Turtle({ art, stage }: { art: Art; stage: Stage }) {
  const { clock, turtle, speaking, levels } = stage;
  const { x, waterline, scale } = TURTLE;
  const body = useDerivedValue(() => [
    { translateX: x },
    { translateY: waterline + 170 * (1 - turtle.value) + Math.sin(clock.value * 1.8) * 4 },
    { rotate: Math.sin(clock.value * 1.3) * 0.025 },
    { scale },
    { translateX: -150 },
    { translateY: -190 },
  ]);
  const flipper = useDerivedValue(() => [{ rotate: -speaking.tilly.value * (0.5 + Math.sin(clock.value * 6) * 0.35) }]);
  const head = useDerivedValue(() => [{ rotate: Math.sin(clock.value * 1.1) * 0.04 + speaking.tilly.value * Math.sin(clock.value * 3.8) * 0.05 }]);
  const ripple = useDerivedValue(() => Math.min(1, Math.max(0, turtle.value)) * 0.6);
  const spread = useDerivedValue(() => [{ scaleX: 1 + Math.sin(clock.value * 1.8) * 0.05 }]);
  return (
    <>
      <Group clip={rect(x - 160, waterline - 260, 320, 260)}>
        <Group transform={body}>
          <Part art={art} group="tilly" part="body" />
          <Group origin={vec(200, 190)} transform={flipper}><Part art={art} group="tilly" part="flipper" /></Group>
          <Group origin={vec(236, 180)} transform={head}>
            <Part art={art} group="tilly" part="head" />
            <Face art={art} group="tilly" mouth={[277, 110]} clock={clock} level={levels.tilly} blinkOffset={2.4} />
          </Group>
        </Group>
      </Group>
      <Group opacity={ripple} origin={vec(x, waterline)} transform={spread}>
        <Oval x={x - 98} y={waterline - 9} width={196} height={18} color="#e9f6ea" style="stroke" strokeWidth={5} />
        <Oval x={x - 122} y={waterline - 14} width={244} height={30} color="#e9f6ea88" style="stroke" strokeWidth={3} />
      </Group>
    </>
  );
}

/** Swims under the surface, and leaps when it is tapped. */
function Fish({ art, stage }: { art: Art; stage: Stage }) {
  const { clock, fishTap } = stage;
  const since = useDerivedValue(() => clock.value - fishTap.value);
  const transform = useDerivedValue(() => {
    const swim = Math.sin(clock.value * 0.45);
    const right = Math.cos(clock.value * 0.45) > 0 ? 1 : -1;
    const p = Math.min(1, Math.max(0, since.value / 1.1));
    const leaping = p > 0 && p < 1;
    return [
      { translateX: 985 + swim * 115 },
      { translateY: 868 + Math.sin(clock.value * 1.7) * 5 - (leaping ? Math.sin(p * Math.PI) * 105 : 0) },
      { rotate: leaping ? (p - 0.5) * 1.7 * right : 0 },
      { scaleX: right * 0.72 },
      { scaleY: 0.72 },
      { translateX: -60 },
      { translateY: -35 },
    ];
  });
  const opacity = useDerivedValue(() => (since.value > 0 && since.value < 1.1 ? 1 : 0.42));
  return (
    <Group transform={transform} opacity={opacity}>
      <Part art={art} group="fish" part="body" />
    </Group>
  );
}

function Flower({ art, stage }: { art: Art; stage: Stage }) {
  const { clock, flowerTap } = stage;
  const { x, y, width, height } = FLOWER;
  const since = useDerivedValue(() => clock.value - flowerTap.value);
  const transform = useDerivedValue(() => {
    const wobble = since.value < 1.6 ? Math.sin(since.value * 13) * 0.16 * (1 - since.value / 1.6) : 0;
    return [{ rotate: Math.sin(clock.value * 1.2) * 0.035 + wobble }];
  });
  // It tries to light up, flickers and fades: the forest still needs help.
  const flicker = useDerivedValue(() =>
    since.value < 1.8 ? Math.max(0, Math.sin((since.value / 1.8) * Math.PI) * (0.65 + 0.35 * Math.sin(since.value * 22))) : 0,
  );
  return (
    <>
      <Group opacity={flicker}>
        <Circle cx={x} cy={y - height * 0.62} r={95}>
          <RadialGradient c={vec(x, y - height * 0.62)} r={95} colors={['#fff4b0', '#ffe27a88', '#ffe27a00']} />
        </Circle>
      </Group>
      <Group origin={vec(x, y)} transform={transform}>
        <Image image={art.flower} x={x - width / 2} y={y - height} width={width} height={height} fit="fill" />
      </Group>
    </>
  );
}

/** Tilly's clue for the cave: three shapes in a speech bubble. */
function Clue({ clue }: { clue: SharedValue<number> }) {
  const transform = useDerivedValue(() => [{ scale: Math.max(0.001, clue.value) }]);
  const opacity = useDerivedValue(() => Math.min(1, Math.max(0, clue.value * 2)));
  return (
    <Group origin={vec(1190, 690)} transform={transform} opacity={opacity}>
      <Path path="M1190,694 L1222,640 L1262,664 Z" color="#fffaf0" />
      <RoundedRect x={1205} y={560} width={186} height={108} r={34} color="#fffaf0" />
      <Circle cx={1246} cy={614} r={19} color="#4a78b8" />
      <RoundedRect x={1280} y={596} width={36} height={36} r={5} color="#cf5a6c" />
      <Path path="M1351,590 L1358,606 L1375,608 L1362,619 L1366,636 L1351,627 L1336,636 L1340,619 L1327,608 L1344,606 Z" color="#e0a021" />
    </Group>
  );
}

const MOTES = Array.from({ length: 12 }, (_, i) => ({
  x: 430 + ((i * 397) % 1150),
  y: 470 + ((i * 223) % 330),
  size: 5 + (i % 4) * 2.2,
  phase: i * 1.37,
}));

function Mote({ x, y, size, phase, clock }: (typeof MOTES)[number] & { clock: SharedValue<number> }) {
  const transform = useDerivedValue(() => [
    { translateX: x + Math.sin(clock.value * 0.31 + phase) * 60 },
    { translateY: y + Math.sin(clock.value * 0.47 + phase * 2) * 34 },
  ]);
  const opacity = useDerivedValue(() => 0.3 + 0.35 * Math.sin(clock.value * 1.3 + phase * 3));
  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={0} r={size}>
        <RadialGradient c={vec(0, 0)} r={size} colors={['#fffbdc', '#fff0a800']} />
      </Circle>
    </Group>
  );
}
