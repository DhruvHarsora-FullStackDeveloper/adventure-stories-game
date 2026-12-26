import { useEffect, useRef, type ComponentRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { tokenArt } from '../scene/art';
import type { Point, StoneSymbol } from '../story/types';
import { colors } from './theme';

/** Drag a stone to the river, or just tap it: both work. */
export function StoneTray({ tray, gap, size, bottom, hint, onOffer }: {
  tray: StoneSymbol[];
  /** Where the next stone belongs, in screen points. */
  gap: Point;
  size: number;
  bottom: number;
  /** After a few misses, the right stone starts to nod. */
  hint: StoneSymbol | null;
  onOffer: (symbol: StoneSymbol) => boolean;
}) {
  return (
    <Animated.View entering={FadeInDown.duration(350)} exiting={FadeOutDown.duration(250)} pointerEvents="box-none" style={[styles.row, { bottom }]}>
      <View style={styles.tray}>
        {tray.map((symbol) => (
          <Token key={symbol} symbol={symbol} gap={gap} size={size} hint={hint === symbol} onOffer={onOffer} />
        ))}
      </View>
    </Animated.View>
  );
}

function Token({ symbol, gap, size, hint, onOffer }: {
  symbol: StoneSymbol;
  gap: Point;
  size: number;
  hint: boolean;
  onOffer: (symbol: StoneSymbol) => boolean;
}) {
  const home = useRef<ComponentRef<typeof View>>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const nod = useSharedValue(0);
  const held = useSharedValue(0);

  useEffect(() => {
    nod.set(
      hint
        ? withRepeat(withSequence(withTiming(1, { duration: 320 }), withTiming(0, { duration: 320 }), withDelay(500, withTiming(0, { duration: 1 }))), -1)
        : withTiming(0),
    );
  }, [hint, nod]);

  const goHome = () => {
    x.set(withSpring(0, { damping: 15 }));
    y.set(withSpring(0, { damping: 15 }));
  };
  const offer = () => {
    if (onOffer(symbol)) {
      // The stone is in the river now; a new one grows back in the tray.
      x.set(0);
      y.set(0);
      scale.set(0);
      scale.set(withDelay(350, withSpring(1, { damping: 13 })));
    } else goHome();
  };
  const flyToGap = () => {
    home.current?.measureInWindow((left, top, width, height) => {
      x.set(withTiming(gap.x - left - width / 2, { duration: 380 }));
      y.set(
        withTiming(gap.y - top - height / 2, { duration: 380 }, (finished) => {
          if (finished) scheduleOnRN(offer);
        }),
      );
    });
  };

  const drop = (fingerX: number, fingerY: number) => {
    // Forgiving: a stone counts when it lands anywhere near the gap.
    if (Math.hypot(fingerX - gap.x, fingerY - gap.y) < size * 1.5) offer();
    else goHome();
  };

  const pan = usePanGesture({
    minDistance: 6,
    onActivate: () => {
      held.set(withTiming(1, { duration: 120 }));
    },
    onUpdate: (event) => {
      x.set(event.translationX);
      y.set(event.translationY);
    },
    onDeactivate: (event) => {
      scheduleOnRN(drop, event.absoluteX, event.absoluteY);
    },
    onFinalize: () => {
      held.set(withTiming(0, { duration: 160 }));
    },
  });
  const tap = useTapGesture({
    maxDuration: 600,
    onActivate: () => {
      scheduleOnRN(flyToGap);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const style = useAnimatedStyle(() => ({
    zIndex: held.value > 0 ? 1 : 0,
    transform: [
      { translateX: x.value },
      { translateY: y.value - nod.value * 14 },
      { scale: scale.value * (1 + held.value * 0.12) },
    ],
  }));

  return (
    <View ref={home} collapsable={false} style={{ width: size, height: size }}>
      <GestureDetector gesture={gesture}>
        <Animated.View
          accessible
          accessibilityRole="button"
          accessibilityLabel={`${symbol} stone`}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={flyToGap}
          style={[{ width: size, height: size }, style]}
        >
          <Image source={tokenArt[symbol]} style={{ width: size, height: size }} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  tray: { flexDirection: 'row', gap: 22, paddingHorizontal: 24, paddingVertical: 4, borderRadius: 40, backgroundColor: colors.shade },
});
