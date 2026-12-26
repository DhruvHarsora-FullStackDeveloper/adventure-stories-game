import { useCallback, useMemo } from 'react';
import { restoreProgress } from '../modules/story-player/story/StoryEngine';
import { store, StoryActions, StorySelectors, useAppDispatch, useAppSelector } from '../redux';
import type { Progress, Story } from '../modules/story-player/story/StoryTypes';

interface StoryProgressHookReturnType {
  progress: Progress;
  saveProgress: (change: Partial<Progress>) => void;
}

/**
 * Reads and saves how far the child is in one story.
 * @param {Story} story - The story.
 * @returns {StoryProgressHookReturnType} The progress, and a function to change part of it.
 */
export default function useStoryProgress(story: Story): StoryProgressHookReturnType {
  const dispatch = useAppDispatch();
  const saved = useAppSelector((state) => StorySelectors.getProgress(state, story.id));
  const progress = useMemo(() => restoreProgress(story, saved), [saved, story]);

  const saveProgress = useCallback(
    (change: Partial<Progress>) => {
      // Read the newest value, so two quick changes never undo each other.
      const newest = restoreProgress(story, StorySelectors.getProgress(store.getState(), story.id));
      dispatch(StoryActions.saveProgress({ id: story.id, progress: { ...newest, ...change } }));
    },
    [dispatch, story]
  );

  return { progress, saveProgress };
}
