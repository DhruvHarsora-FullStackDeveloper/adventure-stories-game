import React, { useEffect } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue
} from 'react-native-reanimated';
import { MagicalForestAssets, StoryIcons } from '../../assets';
import { Strings } from '../../constants';
import { useTheme } from '../../hooks';
import { scale } from '../../theme';
import { ImageButton } from '../image-button';
import styleSheet from './HowToPlayStyles';
import { HowToPlayDefaultProps, TOPICS, type HowToPlayProps, type Topic } from './HowToPlayTypes';
import useGuideVoice from './useGuideVoice';

const { icons } = MagicalForestAssets;
/** One round of the little shows on the cards, in milliseconds. */
const ROUND = 2600;
// Distances of the little shows, worked out once because animations cannot call `scale`.
const REST = { x: scale(22), y: scale(16) };
const PRESS = scale(6);
const CARRY = { x: scale(64), y: -scale(22) };
const GRAB = { x: -scale(34), y: scale(2) };

interface ShowProps {
  /** Goes from 0 to 1 again and again. */
  time: SharedValue<number>;
}

/** A hand taps a picture, and the picture answers. */
const TapShow: React.FC<ShowProps & { picture: number }> = ({ time, picture }) => {
  const { styles } = useTheme(styleSheet);
  const hand = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(time.get(), [0, 0.35, 0.45, 0.55, 1], [REST.x, 0, 0, 0, REST.x]) },
      {
        translateY: interpolate(time.get(), [0, 0.35, 0.45, 0.55, 1], [REST.y, 0, PRESS, 0, REST.y])
      }
    ]
  }));
  const answer = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(time.get(), [0, 0.45, 0.58, 0.75, 1], [1, 1, 1.16, 1, 1]) }]
  }));
  return (
    <>
      <Animated.Image source={picture} resizeMode="contain" style={[styles.picture, answer]} />
      <Animated.Image source={StoryIcons.handPoint} style={[styles.hand, hand]} />
    </>
  );
};

/** A hand carries a star to its place. */
const DragShow: React.FC<ShowProps> = ({ time }) => {
  const { styles } = useTheme(styleSheet);
  const way = [0, 0.2, 0.65, 1];
  const star = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(time.get(), way, [0, 0, CARRY.x, CARRY.x]) },
      { translateY: interpolate(time.get(), way, [0, 0, CARRY.y, CARRY.y]) }
    ]
  }));
  const hand = useAnimatedStyle(() => ({
    opacity: interpolate(time.get(), [0, 0.1, 0.75, 0.9], [0, 1, 1, 0], 'clamp'),
    transform: [
      {
        translateX: GRAB.x + interpolate(time.get(), way, [0, 0, CARRY.x, CARRY.x])
      },
      {
        translateY: GRAB.y + interpolate(time.get(), way, [0, 0, CARRY.y, CARRY.y])
      }
    ]
  }));
  return (
    <>
      <Image source={StoryIcons.starHole} resizeMode="contain" style={styles.hole} />
      <Animated.Image source={icons.star} resizeMode="contain" style={[styles.shape, star]} />
      <Animated.Image source={StoryIcons.handPoint} style={[styles.hand, hand]} />
    </>
  );
};

/** What each card shows. */
const Show: React.FC<ShowProps & { topic: Topic }> = ({ topic, time }) => {
  if (topic === 'tap') return <TapShow time={time} picture={icons.butterfly} />;
  if (topic === 'drag') return <DragShow time={time} />;
  if (topic === 'listen') return <TapShow time={time} picture={StoryIcons.buttonRepeat} />;
  return <BadgeShow time={time} />;
};

/** A badge that sways happily. */
const BadgeShow: React.FC<ShowProps> = ({ time }) => {
  const { styles } = useTheme(styleSheet);
  const sway = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${Math.sin(time.get() * Math.PI * 2) * 10}deg` },
      { scale: 1.12 + Math.sin(time.get() * Math.PI * 4) * 0.05 }
    ]
  }));
  return (
    <Animated.Image
      source={icons.badgeFriend}
      resizeMode="contain"
      style={[styles.picture, sway]}
    />
  );
};

/**
 * The HowToPlay component: four moving picture cards. Each one is read aloud, because the
 * children it is for cannot read yet.
 * @param {HowToPlayProps} props - The props for the HowToPlay component.
 * @returns {React.ReactElement} A React element.
 */
const HowToPlay: React.FC<HowToPlayProps> = ({
  muted,
  onClose,
  customStyle,
  testID = HowToPlayDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const { current, explain } = useGuideVoice(muted);
  const time = useSharedValue(0);
  useEffect(() => {
    time.set(withRepeat(withTiming(1, { duration: ROUND, easing: Easing.linear }), -1));
    return () => cancelAnimation(time);
  }, [time]);

  return (
    <Animated.View
      accessibilityViewIsModal
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      testID={testID}
      style={[styles.cover, customStyle]}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {Strings.HowToPlay.title}
      </Text>
      <View style={styles.cards}>
        {TOPICS.map((topic) => (
          <Pressable
            key={topic}
            accessibilityRole="button"
            accessibilityLabel={Strings.HowToPlay[topic]}
            testID={`${testID}-${topic}`}
            onPress={() => explain(topic)}
            style={[styles.card, current === topic && styles.cardCurrent]}
          >
            <View style={styles.stage}>
              <Show topic={topic} time={time} />
            </View>
            <Text style={styles.label}>{Strings.HowToPlay[topic]}</Text>
          </Pressable>
        ))}
      </View>
      <ImageButton
        accessibilityLabel={Strings.HowToPlay.btnClose}
        image={StoryIcons.buttonDone}
        testID={`${testID}-close`}
        onPress={onClose}
      />
    </Animated.View>
  );
};

export default HowToPlay;
HowToPlay.displayName = 'HowToPlay';
