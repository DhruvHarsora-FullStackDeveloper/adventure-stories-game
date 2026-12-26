import { useCallback, useMemo } from 'react';
import { StoryActions, StorySelectors, useAppDispatch, useAppSelector } from '../redux';

interface StorySettingsType {
  muted: boolean;
  subtitles: boolean;
}

interface StorySettingsHookReturnType {
  settings: StorySettingsType;
  changeSettings: (change: Partial<StorySettingsType>) => void;
}

/**
 * Reads and saves the sound and subtitle settings, shared by all stories.
 * @returns {StorySettingsHookReturnType} The settings, and a function to change them.
 */
export default function useStorySettings(): StorySettingsHookReturnType {
  const dispatch = useAppDispatch();
  const muted = useAppSelector(StorySelectors.getMuted);
  const subtitles = useAppSelector(StorySelectors.getSubtitles);
  const settings = useMemo(() => ({ muted, subtitles }), [muted, subtitles]);
  const changeSettings = useCallback(
    (change: Partial<StorySettingsType>) => {
      dispatch(StoryActions.changeSettings(change));
    },
    [dispatch]
  );
  return { settings, changeSettings };
}
