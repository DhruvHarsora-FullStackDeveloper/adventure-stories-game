import { useIsFocused } from 'expo-router';
import { t } from 'i18next';
import { useCallback, useMemo, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { ROUTES } from '../../constants';
import { useStorySettings, useStoryWorld } from '../../hooks';
import { MagicalForest } from '../../stories';
import { navigateWithParam } from '../../utils';
import useBackdropSound from './useBackdropSound';
import type { StoryMapHookReturnType } from './StoryMapTypes';

/**
 * Logic of the start screen: the stories to choose from, and the ways out of it.
 * @returns {StoryMapHookReturnType} What to show, and the actions.
 */
const useStoryMap = (): StoryMapHookReturnType => {
  const { stories: all, earned, total, play } = useStoryWorld(MagicalForest);
  const { settings, changeSettings } = useStorySettings();
  const { muted } = settings;
  const [guideOpen, setGuideOpen] = useState(false);
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  // Begin with the story the child has not finished yet.
  const [front, bringToFront] = useState(() =>
    Math.max(
      0,
      all.findIndex(({ badges, earned: have }) => have < badges.length)
    )
  );
  const { backdrop } = all[front];
  useBackdropSound({ backdrop, playing: focused && !muted, quiet: guideOpen });

  const stories = useMemo(
    () =>
      all.map(({ id, title, cover, badges, earned: have }) => {
        const numbers = { earned: have, total: badges.length };
        return {
          id,
          title,
          cover,
          score: t('storyMap:score', numbers),
          share: have / badges.length,
          label: t('storyMap:storyLabel', { title, ...numbers })
        };
      }),
    [all]
  );
  const openGuide = useCallback(() => setGuideOpen(true), []);
  const closeGuide = useCallback(() => setGuideOpen(false), []);
  const toggleSound = useCallback(() => changeSettings({ muted: !muted }), [changeSettings, muted]);
  const openBadges = useCallback(() => navigateWithParam(ROUTES.Badges), []);
  const openParents = useCallback(() => navigateWithParam(ROUTES.Parents), []);

  return {
    worldTitle: MagicalForest.title,
    stories,
    front,
    bringToFront,
    backdrop,
    brightness: earned / total,
    moving: focused && !guideOpen && !reducedMotion,
    muted,
    toggleSound,
    guideOpen,
    openGuide,
    closeGuide,
    play,
    openBadges,
    openParents
  };
};

export default useStoryMap;
