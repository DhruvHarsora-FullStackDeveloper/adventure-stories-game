import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { HowToPlayAudio } from '../../assets';
import { TOPICS, type GuideVoiceHookReturnType, type Topic } from './HowToPlayTypes';

/** How long each card is shown when nothing is spoken, in milliseconds. */
const QUIET_TIME = 3500;
const PAUSE_BETWEEN = 500;

/**
 * Explains the cards of the guide one after the other. A tapped card is explained on its own.
 * @param {boolean} muted - Go through the cards without speaking.
 * @returns {GuideVoiceHookReturnType} The card being explained, and a way to repeat one.
 */
export default function useGuideVoice(muted: boolean): GuideVoiceHookReturnType {
  const [current, setCurrent] = useState<Topic | null>(null);
  const player = useRef<AudioPlayer | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    player.current?.remove();
    player.current = null;
  }, []);

  const speak = useCallback(
    (topic: Topic, goOn: boolean) => {
      const say = (now: Topic) => {
        stop();
        setCurrent(now);
        const next = goOn ? TOPICS[TOPICS.indexOf(now) + 1] : undefined;
        const over = () => {
          stop();
          timer.current = setTimeout(() => (next ? say(next) : setCurrent(null)), PAUSE_BETWEEN);
        };
        if (muted) {
          timer.current = setTimeout(over, QUIET_TIME);
          return;
        }
        const voice = createAudioPlayer(HowToPlayAudio[now]);
        player.current = voice;
        voice.addListener('playbackStatusUpdate', ({ didJustFinish }) => {
          if (didJustFinish && player.current === voice) over();
        });
        voice.play();
      };
      say(topic);
    },
    [muted, stop]
  );

  useEffect(() => {
    speak(TOPICS[0], true);
    // Leaving the app ends the talking.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      stop();
      setCurrent(null);
    });
    return () => {
      subscription.remove();
      stop();
    };
  }, [speak, stop]);

  const explain = useCallback((topic: Topic) => speak(topic, false), [speak]);
  return { current, explain };
}
