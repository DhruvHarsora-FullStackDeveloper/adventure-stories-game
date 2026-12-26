import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SoundStage } from './audio/SoundStage';
import { saveProgress } from './progress';
import { uiArt, type Art } from './scene/art';
import { SceneCanvas } from './scene/SceneCanvas';
import { useStage } from './scene/useStage';
import { baseScale, clampCamera, STONES, TARGETS, toScreen, type Size } from './scene/world';
import type { Progress } from './story/engine';
import type { Scene, TargetId } from './story/types';
import { useStory } from './story/useStory';
import { ImageButton } from './ui/ImageButton';
import { EndPanel, MenuPanel } from './ui/Panels';
import { StoneTray } from './ui/StoneTray';
import { Subtitle } from './ui/Subtitle';

const TARGET_LABELS: Record<TargetId, string> = {
  bridge: 'Wooden bridge',
  stones: 'Stepping stones',
  turtle: 'Say hello to the turtle',
  flower: 'Flower',
  fish: 'Fish',
};
const MISSES_BEFORE_HINT = 2;

export function SceneScreen({ scene, art, saved, screen }: {
  scene: Scene;
  art: Art;
  saved: Progress;
  screen: Size;
}) {
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(saved);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const sound = useRef<SoundStage | null>(null);

  const onLand = useCallback(() => sound.current?.play('hop'), []);
  const stage = useStage(scene, screen, paused, onLand);
  const { controls } = stage;

  useEffect(() => {
    const created = new SoundStage(controls.level);
    sound.current = created;
    controls.place(scene.nodes[saved.node].place);
    return () => {
      sound.current = null;
      created.dispose();
    };
  }, [controls, saved, scene]);
  useEffect(() => sound.current?.setMuted(progress.muted), [progress.muted]);

  const change = useCallback((next: Partial<Progress>) => setProgress((p) => ({ ...p, ...next })), []);
  useEffect(() => saveProgress(scene, progress), [progress, scene]);

  const story = useStory({ scene, stage: controls, sound, progress, onProgress: change, paused });

  const pause = useCallback(() => {
    setPaused(true);
    sound.current?.setPaused(true);
  }, []);
  const resume = useCallback(() => {
    setPaused(false);
    sound.current?.setPaused(false);
  }, []);
  // A phone call or the home button pauses the story by itself.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && started) pause();
    });
    return () => subscription.remove();
  }, [pause, started]);

  const camera = useMemo(() => clampCamera(scene.shots[story.shot], screen), [scene, screen, story.shot]);
  const playing = started && !paused;
  const top = Math.max(insets.top, 14);
  const side = Math.max(insets.left, insets.right, 18);

  const puzzle = story.activePuzzle;
  const placed = story.puzzle?.placed ?? 0;
  const tokenSize = Math.min(112, screen.height * 0.25);

  return (
    <View style={StyleSheet.absoluteFill}>
      <SceneCanvas
        art={art}
        stage={stage}
        screen={screen}
        stones={story.stones}
        showGaps={story.puzzle !== null}
        glowing={started ? story.glowing : []}
      />

      {playing &&
        [...story.extras, ...story.targets].map((id) => {
          const { x, y, width, height } = TARGETS[id];
          const at = toScreen({ x, y }, camera, screen);
          const scale = baseScale(screen) * camera.zoom;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={TARGET_LABELS[id]}
              onPress={() => story.tapTarget(id)}
              style={{ position: 'absolute', left: at.x, top: at.y, width: width * scale, height: height * scale }}
            />
          );
        })}

      {playing && puzzle && placed < puzzle.sequence.length && (
        <StoneTray
          tray={puzzle.tray}
          gap={toScreen(STONES[placed], camera, screen)}
          size={tokenSize}
          bottom={Math.max(insets.bottom, 10)}
          hint={(story.puzzle?.misses ?? 0) >= MISSES_BEFORE_HINT ? puzzle.sequence[placed] : null}
          onOffer={story.offerStone}
        />
      )}

      {playing && progress.subtitles && story.subtitle && (
        <Subtitle line={scene.lines[story.subtitle]} top={top} sideSpace={side + 76} />
      )}

      {playing && !story.ended && (
        <>
          <ImageButton label="Pause" image={uiArt.pause} onPress={pause} style={[styles.corner, { top, left: side }]} />
          <ImageButton label="Hear it again" image={uiArt.repeat} onPress={story.repeat} style={[styles.corner, { top, right: side }]} />
        </>
      )}

      {playing && story.ended && (
        <EndPanel discoveries={scene.discoveries} found={progress.found} onAgain={story.restart} />
      )}

      {!started && (
        <MenuPanel
          title="The River Crossing"
          playLabel={saved.node === scene.start ? 'Play' : 'Continue the story'}
          settings={progress}
          onChange={change}
          onPlay={() => {
            setStarted(true);
            resume();
            story.enter(progress.node);
          }}
        />
      )}
      {started && paused && (
        <MenuPanel
          title="Paused"
          playLabel="Keep playing"
          settings={progress}
          onChange={change}
          onPlay={resume}
          onRestart={() => {
            resume();
            story.restart();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ corner: { position: 'absolute' } });
