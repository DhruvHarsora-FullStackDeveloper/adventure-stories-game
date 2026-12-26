import React from 'react';
import { Canvas, Fill, Group, Image, vec } from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';
import { useTheme } from '../../../../hooks';
import { Colors } from '../../../../theme';
import { baseScale, WORLD } from '../../stage';
import {
  Actor,
  BoardPicture,
  Clue,
  Confetti,
  Fish,
  Glow,
  MIA,
  MoodFilter,
  Mote,
  OLIVER,
  PIP,
  PropPicture,
  River,
  Turtle
} from './pieces';
import styleSheet from './StoryCanvasStyles';
import { StoryCanvasDefaultProps, type StoryCanvasProps } from './StoryCanvasTypes';
import type { Prop } from '../../story';

const world = { x: 0, y: 0, ...WORLD, fit: 'fill' as const };

/** Specks of light in the air, spread evenly but not in rows. */
const MOTES = Array.from({ length: 12 }, (_, i) => ({
  x: 430 + ((i * 397) % 1150),
  y: 470 + ((i * 223) % 330),
  size: 5 + (i % 4) * 2.2,
  phase: i * 1.37
}));

/**
 * The StoryCanvas component: the whole moving picture, drawn back to front. Numbers here and in
 * the pieces are world units (see stage/World.ts); the camera scales them to the screen.
 * @param {StoryCanvasProps} props - The props for the StoryCanvas component.
 * @returns {React.ReactElement} A React element.
 */
const StoryCanvas: React.FC<StoryCanvasProps> = ({
  scene,
  name,
  art,
  layout,
  stage,
  screen,
  boards,
  filling,
  glowing,
  celebrating,
  customStyle,
  testID = StoryCanvasDefaultProps.testID
}) => {
  const { clock, cameraX, cameraY, zoom, poses, levels, speaking } = stage;
  const base = baseScale(screen);
  const { styles, theme } = useTheme(styleSheet);
  const colors = Colors[theme];
  const { mood, mirrored, river } = scene;
  const { far, land, foreground } = scene.layers;
  /** The painted layers can be turned around; everything standing on them stays where it is. */
  const facing = mirrored ? [{ scaleX: -1 }] : undefined;

  const camera = useDerivedValue(() => [
    { translateX: screen.width / 2 },
    { translateY: screen.height / 2 },
    { scale: base * zoom.value },
    { translateX: -cameraX.value },
    { translateY: -cameraY.value }
  ]);
  // Distant hills lag behind the camera and near leaves run ahead of it.
  const farAway = useDerivedValue(() => [
    { translateX: (cameraX.value - 1000) * 0.4 + Math.sin(clock.value * 0.16) * 9 }
  ]);
  const near = useDerivedValue(() => [
    { translateX: (1000 - cameraX.value) * 0.5 - Math.sin(clock.value * 0.16) * 14 },
    { translateY: Math.sin(clock.value * 0.5) * 4 },
    { scale: 1.03 + (zoom.value - 1) * 0.7 }
  ]);
  // The front rail hides feet on the bridge, but not friends on the stones.
  const railInFront = useDerivedValue(() => {
    const onDeck = (p: { x: number; y: number }) => p.x > 740 && p.x < 1230 && p.y < 680;
    return onDeck(poses.mia.value) || onDeck(poses.oliver.value) ? 1 : 0;
  });

  const props = Object.entries(scene.props);
  const motions = stage.props[name];
  const tokensOn = (prop?: string) =>
    Object.entries(boards).map(([id, state]) => {
      const board = scene.boards?.[id];
      if (!board || board.on !== prop) return null;
      return (
        <BoardPicture key={id} board={board} state={state} art={art} showGaps={filling === id} />
      );
    });
  const picture = ([id, prop]: [string, Prop]) => (
    <MoodFilter key={id} mood={prop.bright ? undefined : mood} friends={!!prop.talks}>
      <PropPicture prop={prop} motion={motions[id]} art={art} stage={stage} colors={colors}>
        {tokensOn(id)}
      </PropPicture>
    </MoodFilter>
  );
  const at = (depth: Prop['depth'], layer?: string) =>
    props
      .filter(([, p]) => p.art && p.depth === depth && (depth !== 'backdrop' || p.layer === layer))
      .map(picture);
  const cast = { art, layout, colors, clock, dance: stage.dance };
  const { bridge } = layout;
  const rail = river && art.bridgeFront && (
    <Image image={art.bridgeFront} {...bridge.front} fit="fill" />
  );

  return (
    <Canvas style={[styles.canvas, customStyle]} testID={testID}>
      <Group transform={camera}>
        <Group transform={farAway} origin={vec(1000, 550)}>
          <Group transform={[{ scale: 1.06 }]} origin={vec(1000, 550)}>
            <MoodFilter mood={mood}>
              <Group transform={facing} origin={vec(1000, 550)}>
                {art[far] && <Image image={art[far]} {...world} />}
              </Group>
            </MoodFilter>
            {at('backdrop', 'far')}
          </Group>
        </Group>
        <MoodFilter mood={mood}>
          {river && <River clock={clock} />}
          {motions.fish && <Fish art={art} layout={layout} motion={motions.fish} clock={clock} />}
          <Group transform={facing} origin={vec(1000, 550)}>
            {art[land] && <Image image={art[land]} {...world} />}
          </Group>
        </MoodFilter>
        {at('backdrop', 'land')}
        {glowing.map((id) =>
          scene.targets[id] ? (
            <Glow key={id} box={scene.targets[id]} clock={clock} colors={colors} />
          ) : null
        )}
        <MoodFilter mood={mood}>
          {river && art.bridgeBack && <Image image={art.bridgeBack} {...bridge.back} fit="fill" />}
          {rail}
        </MoodFilter>
        {motions.turtle && (
          <Turtle
            art={art}
            layout={layout}
            stage={stage}
            shown={motions.turtle.shown}
            colors={colors}
          />
        )}
        {at('back')}
        {tokensOn(undefined)}
        <MoodFilter mood={mood} friends>
          <Actor rig={PIP} {...cast} pose={poses.pip} level={levels.pip} speaking={speaking.pip} />
          <Actor rig={MIA} {...cast} pose={poses.mia} level={levels.mia} speaking={speaking.mia} />
          <Actor
            rig={OLIVER}
            {...cast}
            pose={poses.oliver}
            level={levels.oliver}
            speaking={speaking.oliver}
          />
        </MoodFilter>
        {rail && (
          <MoodFilter mood={mood}>
            <Group opacity={railInFront}>{rail}</Group>
          </MoodFilter>
        )}
        {at('front')}
        {motions.clue && <Clue shown={motions.clue.shown} colors={colors} />}
        {MOTES.map((mote, i) => (
          <Mote key={i} {...mote} clock={clock} colors={colors} />
        ))}
        <Group transform={near} origin={vec(1000, 550)}>
          <MoodFilter mood={mood}>
            {art[foreground] && <Image image={art[foreground]} {...world} />}
          </MoodFilter>
        </Group>
      </Group>
      {celebrating && (
        <Confetti clock={clock} from={stage.partyFrom} screen={screen} colors={colors} />
      )}
      <Group opacity={stage.veil}>
        <Fill color={colors.storyVeil} />
      </Group>
    </Canvas>
  );
};

export default StoryCanvas;
StoryCanvas.displayName = 'StoryCanvas';
