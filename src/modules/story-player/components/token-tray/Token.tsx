import React, { useEffect, useRef, type ComponentRef } from 'react';
import { Image, View } from 'react-native';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '../../../../hooks';
import { scale } from '../../../../theme';
import styleSheet from './TokenTrayStyles';
import type { TokenProps } from './TokenTrayTypes';

/**
 * One token in the tray. A right one goes to its place, a wrong one floats back.
 * @param {TokenProps} props - The props for the Token component.
 * @returns {React.ReactElement} A React element.
 */
const Token: React.FC<TokenProps> = ({
  token,
  picture,
  label,
  gaps,
  anyOrder,
  size,
  nodding,
  onOffer,
  testID
}) => {
  const { styles } = useTheme(styleSheet);
  const home = useRef<ComponentRef<typeof View>>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const growth = useSharedValue(1);
  const nod = useSharedValue(0);
  const held = useSharedValue(0);

  useEffect(() => {
    nod.set(
      nodding
        ? withRepeat(
            withSequence(
              withTiming(1, { duration: 320 }),
              withTiming(0, { duration: 320 }),
              withDelay(500, withTiming(0, { duration: 1 }))
            ),
            -1
          )
        : withTiming(0)
    );
  }, [nod, nodding]);

  const goHome = () => {
    x.set(withSpring(0, { damping: 15 }));
    y.set(withSpring(0, { damping: 15 }));
  };
  const offer = (slot: number) => {
    if (onOffer(token, slot)) {
      // The token is in its place now; a new one grows back in the tray.
      x.set(0);
      y.set(0);
      growth.set(0);
      growth.set(withDelay(350, withSpring(1, { damping: 13 })));
    } else goHome();
  };
  const flyToGap = () => {
    // With several places free, a tapped shape goes to where it belongs.
    const gap = (anyOrder && gaps.find((g) => g.token === token)) || gaps[0];
    if (!gap) return;
    const { slot } = gap;
    home.current?.measureInWindow((left, top, width, height) => {
      x.set(withTiming(gap.x - left - width / 2, { duration: 380 }));
      y.set(
        withTiming(gap.y - top - height / 2, { duration: 380 }, (finished) => {
          if (finished) scheduleOnRN(offer, slot);
        })
      );
    });
  };

  const drop = (fingerX: number, fingerY: number) => {
    // Forgiving: a token counts when it lands anywhere near a gap.
    const far = gaps.map((gap) => Math.hypot(fingerX - gap.x, fingerY - gap.y));
    const nearest = far.indexOf(Math.min(...far));
    if (far[nearest] < size * 1.5) offer(gaps[nearest].slot);
    else goHome();
  };

  const pan = usePanGesture({
    minDistance: scale(6),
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
    }
  });
  const tap = useTapGesture({
    maxDuration: 600,
    onActivate: () => {
      scheduleOnRN(flyToGap);
    }
  });
  const gesture = useExclusiveGestures(pan, tap);

  const nodHeight = scale(14);
  const style = useAnimatedStyle(() => ({
    zIndex: held.value > 0 ? 1 : 0,
    transform: [
      { translateX: x.value },
      { translateY: y.value - nod.value * nodHeight },
      { scale: growth.value * (1 + held.value * 0.12) }
    ]
  }));

  return (
    <View ref={home} collapsable={false} style={{ width: size, height: size }}>
      <GestureDetector gesture={gesture}>
        <Animated.View
          accessible
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={flyToGap}
          style={[{ width: size, height: size }, style]}
        >
          <Image source={picture} resizeMode="contain" style={styles.picture} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

export default Token;
Token.displayName = 'Token';
