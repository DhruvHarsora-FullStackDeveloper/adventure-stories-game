import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '../../../../hooks';
import styleSheet from './SubtitleStyles';
import { SubtitleDefaultProps, type SubtitleProps } from './SubtitleTypes';

/**
 * The Subtitle component: the line being spoken, in a bubble with the speaker's color.
 * @param {SubtitleProps} props - The props for the Subtitle component.
 * @returns {React.ReactElement} A React element.
 */
const Subtitle: React.FC<SubtitleProps> = ({
  text,
  speaker,
  customStyle,
  testID = SubtitleDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Animated.View
      key={text}
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(120)}
      pointerEvents="none"
      testID={testID}
      style={[styles.row, customStyle]}
    >
      <View style={[styles.bubble, styles[speaker]]}>
        <Text style={styles.text}>{text}</Text>
      </View>
    </Animated.View>
  );
};

export default Subtitle;
Subtitle.displayName = 'Subtitle';
