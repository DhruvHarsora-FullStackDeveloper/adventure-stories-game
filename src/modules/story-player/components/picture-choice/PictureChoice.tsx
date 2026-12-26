import React from 'react';
import { Image, Pressable } from 'react-native';
import Animated, { FadeOutDown, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../../../../hooks';
import styleSheet from './PictureChoiceStyles';
import { PictureChoiceDefaultProps, type PictureChoiceProps } from './PictureChoiceTypes';

/**
 * The PictureChoice component: two or three big round pictures to answer a question with.
 * @param {PictureChoiceProps} props - The props for the PictureChoice component.
 * @returns {React.ReactElement} A React element.
 */
const PictureChoice: React.FC<PictureChoiceProps> = ({
  options,
  icons,
  labels,
  size,
  onChoose,
  customStyle,
  testID = PictureChoiceDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Animated.View
      exiting={FadeOutDown.duration(200)}
      pointerEvents="box-none"
      testID={testID}
      style={[styles.row, customStyle]}
    >
      {options.map(({ target, picture = target }, i) => (
        <Animated.View key={target} entering={ZoomIn.delay(i * 140).duration(320)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={labels[target]}
            testID={`${testID}-${target}`}
            onPress={() => onChoose(target)}
            style={({ pressed }) => [
              styles.choice,
              { height: size, width: size },
              pressed && styles.pressed
            ]}
          >
            <Image source={icons[picture]} resizeMode="contain" style={styles.picture} />
          </Pressable>
        </Animated.View>
      ))}
    </Animated.View>
  );
};

export default PictureChoice;
PictureChoice.displayName = 'PictureChoice';
