import { t } from 'i18next';
import { useCallback, useMemo, useState } from 'react';
import { useStorySettings } from '../../hooks';
import { StoryActions, useAppDispatch } from '../../redux';
import { navigateBack } from '../../utils';
import type { ParentsHookReturnType } from './ParentsTypes';

const between = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1));

/** A multiplication with four answers: easy for a grown-up, too hard for a five-year-old. */
const newGate = () => {
  const a = between(6, 9);
  const b = between(3, 9);
  const right = a * b;
  const answers = [right, right + a, right - b, right + 10].sort(() => Math.random() - 0.5);
  return { a, b, right, answers };
};

/**
 * Logic of the parent corner: the question at the door, the settings and the reset.
 * @returns {ParentsHookReturnType} What to show, and the actions.
 */
const useParents = (): ParentsHookReturnType => {
  const dispatch = useAppDispatch();
  const { settings, changeSettings } = useStorySettings();
  const [gate, setGate] = useState(newGate);
  const [unlocked, setUnlocked] = useState(false);
  const [reset, setReset] = useState<ParentsHookReturnType['reset']>('idle');

  const answer = useCallback(
    (value: number) => {
      if (value === gate.right) setUnlocked(true);
      // A new question each time, so tapping through the answers does not open the door.
      else setGate(newGate());
    },
    [gate]
  );
  const { muted, subtitles } = settings;

  return {
    unlocked,
    question: useMemo(() => t('parents:gateQuestion', { a: gate.a, b: gate.b }), [gate]),
    answers: gate.answers,
    sound: !muted,
    subtitles,
    reset,
    answer,
    toggleSound: useCallback(() => changeSettings({ muted: !muted }), [changeSettings, muted]),
    toggleSubtitles: useCallback(
      () => changeSettings({ subtitles: !subtitles }),
      [changeSettings, subtitles]
    ),
    askReset: useCallback(() => setReset('ask'), []),
    cancelReset: useCallback(() => setReset('idle'), []),
    confirmReset: useCallback(() => {
      dispatch(StoryActions.resetProgress());
      setReset('done');
    }, [dispatch]),
    goBack: navigateBack
  };
};

export default useParents;
