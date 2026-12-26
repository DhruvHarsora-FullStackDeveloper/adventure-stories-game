import { useCallback, useMemo } from 'react';
import { ROUTES } from '../constants';
import { restoreProgress } from '../modules/story-player/story/StoryEngine';
import { store, StoryActions, StorySelectors, useAppDispatch, useAppSelector } from '../redux';
import { navigateWithParam } from '../utils';
import type { Backdrop, StoryWorld } from '../modules/story-player/StoryPlayerTypes';
import type { ImageSourcePropType } from 'react-native';

/** One phase of a story and the badge it ends with. */
export interface StoryBadge {
  id: string;
  picture: ImageSourcePropType;
  label: string;
  earned: boolean;
  /** Phases already earned, and the first one after them, can be played. */
  open: boolean;
}

/** A story with what the child has reached in it. */
export interface StoryOverview {
  id: string;
  title: string;
  cover: ImageSourcePropType;
  backdrop: Backdrop;
  badges: StoryBadge[];
  earned: number;
  finished: boolean;
}

interface StoryWorldHookReturnType {
  stories: StoryOverview[];
  /** Badges of all stories together. */
  earned: number;
  total: number;
  /** Plays a story from where the child left it. */
  play: (storyId: string) => void;
  /** Plays a story from the start of one phase. */
  playPhase: (storyId: string, badgeId: string) => void;
}

/**
 * What the child has reached in all stories of a world, and the ways into them.
 * @param {StoryWorld} world - The world.
 * @returns {StoryWorldHookReturnType} The stories with their badges, and the actions.
 */
export default function useStoryWorld(world: StoryWorld): StoryWorldHookReturnType {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(StorySelectors.getAllProgress);

  const stories = useMemo(
    () =>
      world.stories.map(({ story, title, cover, backdrop, badges }): StoryOverview => {
        const { badges: have, finished } = restoreProgress(story, saved[story.id]);
        const list = story.badges.map(({ id }, i) => {
          const earned = have.includes(id);
          const before = story.badges[i - 1];
          return { ...badges[id], id, earned, open: earned || !before || have.includes(before.id) };
        });
        return {
          id: story.id,
          title,
          cover,
          backdrop,
          badges: list,
          earned: have.length,
          finished
        };
      }),
    [saved, world]
  );

  const play = useCallback((id: string) => navigateWithParam(ROUTES.Story, { id }), []);
  const playPhase = useCallback(
    (storyId: string, badgeId: string) => {
      const story = world.stories.find((s) => s.story.id === storyId)?.story;
      const phase = story?.badges.find((badge) => badge.id === badgeId);
      if (!story || !phase) return;
      const progress = restoreProgress(
        story,
        StorySelectors.getProgress(store.getState(), storyId)
      );
      dispatch(
        StoryActions.saveProgress({ id: storyId, progress: { ...progress, node: phase.from } })
      );
      play(storyId);
    },
    [dispatch, play, world]
  );

  return {
    stories,
    earned: stories.reduce((sum, story) => sum + story.earned, 0),
    total: stories.reduce((sum, story) => sum + story.badges.length, 0),
    play,
    playPhase
  };
}
