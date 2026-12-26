import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useStoryProgress, useStorySettings } from '../../hooks';
import { SoundStage } from './audio';
import { boxOnScreen, clampCamera, toScreen, useSceneArt, useStage } from './stage';
import { useStory, type Progress } from './story';
import type { StoryPlayerHookReturnType, StoryPlayerOptions } from './StoryPlayerTypes';

const MISSES_BEFORE_HINT = 2;

/**
 * Plays a story: joins the moving stage, the pictures, the sound and saved progress.
 * @param {StoryPlayerOptions} options - The story, and the size of the picture on the screen.
 * @returns {StoryPlayerHookReturnType} What to draw, and the actions the child can take.
 */
const useStoryPlayer = ({ playable, screen }: StoryPlayerOptions): StoryPlayerHookReturnType => {
  const { story: script, assets } = playable;
  const { progress, saveProgress } = useStoryProgress(script);
  const { settings, changeSettings } = useStorySettings();
  // Where the child was when this screen opened.
  const [resumeAt] = useState(progress.node);
  const [paused, setPaused] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const sound = useRef<SoundStage | null>(null);

  const onLand = useCallback(() => sound.current?.play('hop'), []);
  const stage = useStage(script, screen, paused, onLand);
  const { controls } = stage;
  const { current, prepare, show } = useSceneArt(assets);

  useEffect(() => {
    const created = new SoundStage(assets, controls.level);
    sound.current = created;
    return () => {
      sound.current = null;
      created.dispose();
    };
  }, [assets, controls]);
  useEffect(() => sound.current?.setMuted(settings.muted), [settings.muted]);

  const showScene = useCallback(
    async (scene: string) => {
      await show(scene);
      const next = assets.after[scene];
      if (next) prepare(next);
    },
    [assets, prepare, show]
  );
  const change = useCallback((next: Partial<Progress>) => saveProgress(next), [saveProgress]);
  const story = useStory({
    story: script,
    stage: controls,
    sound,
    progress,
    onProgress: change,
    showScene,
    paused
  });
  const { enter, restart: restartStory } = story;

  // The story starts by itself; after the last page it starts again from the first.
  useEffect(() => {
    const over = script.nodes[resumeAt].exit.kind === 'end';
    enter(over ? script.start : resumeAt, true);
  }, [enter, resumeAt, script]);

  const pause = useCallback(() => {
    setPaused(true);
    sound.current?.setPaused(true);
  }, []);
  const resume = useCallback(() => {
    setPaused(false);
    sound.current?.setPaused(false);
  }, []);
  const restart = useCallback(() => {
    resume();
    restartStory();
  }, [restartStory, resume]);

  const openGuide = useCallback(() => setGuideOpen(true), []);
  const closeGuide = useCallback(() => setGuideOpen(false), []);

  // A phone call or the home button pauses the story by itself.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') pause();
    });
    return () => subscription.remove();
  }, [pause]);

  const def = script.scenes[story.scene];
  const camera = useMemo(
    () => clampCamera(def.shots[story.shot] ?? def.shots.wide, screen),
    [def, screen, story.shot]
  );
  const playing = !paused;
  const touchAreas = playing
    ? [...story.extras, ...story.targets].map((id) => ({
        id,
        ...boxOnScreen(def.targets[id], camera, screen)
      }))
    : [];

  const { filling } = story;
  const board = filling ? def.boards?.[filling] : undefined;
  const state = filling ? story.boards[filling] : undefined;
  const gaps =
    board && state
      ? board.slots.flatMap((slot, i) =>
          state.filled[i] ? [] : [{ slot: i, token: slot.token, ...toScreen(slot, camera, screen) }]
        )
      : [];
  const tokenTurn =
    playing && board && state && gaps.length > 0
      ? {
          // Shapes that are used up leave the tray; pattern stones never run out.
          tray: board.single
            ? board.tray.filter((token) => gaps.some((gap) => gap.token === token))
            : board.tray,
          gaps: board.anyOrder ? gaps : gaps.slice(0, 1),
          anyOrder: !!board.anyOrder,
          hint: state.misses >= MISSES_BEFORE_HINT ? gaps[0].token : null
        }
      : null;

  const celebration = useMemo(() => {
    if (paused || !story.celebration) return null;
    const { badge } = story.celebration;
    return { badge: badge ? playable.badges[badge] : null };
  }, [paused, playable, story.celebration]);

  let phase: StoryPlayerHookReturnType['phase'] = 'playing';
  if (paused) phase = 'paused';
  else if (story.ended) phase = 'ended';

  return {
    stage,
    picture: current && { ...current, def: script.scenes[current.scene] },
    camera,
    settings,
    found: progress.found,
    phase,
    scene: story.scene,
    boards: story.boards,
    filling,
    glowing: story.glowing,
    touchAreas,
    pictures: playing ? story.pictures : [],
    search: playing
      ? story.search.map(({ target, picture }) => ({
          id: target,
          picture: picture ?? target,
          found: story.collected.includes(target)
        }))
      : [],
    tokenTurn,
    celebration,
    subtitle: playing && settings.subtitles ? story.subtitle : null,
    guideOpen,
    openGuide,
    closeGuide,
    pause,
    resume,
    restart,
    repeat: story.repeat,
    tapTarget: story.tapTarget,
    offerToken: story.offerToken,
    changeSettings
  };
};

export default useStoryPlayer;
