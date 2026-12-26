import { t } from 'i18next';
import { useMemo } from 'react';
import { useStoryWorld } from '../../hooks';
import { MagicalForest } from '../../stories';
import { navigateBack } from '../../utils';
import type { BadgesHookReturnType } from './BadgesTypes';

/**
 * Logic of the badge screen: every badge of every story, earned or still to come.
 * @returns {BadgesHookReturnType} What to show, and the actions.
 */
const useBadges = (): BadgesHookReturnType => {
  const { stories, earned, total, playPhase } = useStoryWorld(MagicalForest);

  const groups = useMemo(
    () =>
      stories.map(({ id, title, badges, earned: have }) => ({
        id,
        title,
        score: t('badges:score', { earned: have, total: badges.length }),
        badges: badges.map((badge) => {
          const next = badge.open ? 'badges:labelNext' : 'badges:labelPending';
          return {
            ...badge,
            label: t(badge.earned ? 'badges:labelAgain' : next, { badge: badge.label })
          };
        })
      })),
    [stories]
  );

  return {
    groups,
    earnedText: t('badges:earned', { number: earned }),
    pendingText: t('badges:pending', { number: total - earned }),
    share: earned / total,
    playPhase,
    goBack: navigateBack
  };
};

export default useBadges;
