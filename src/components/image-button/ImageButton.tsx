import React, { memo } from 'react';
import { Image, Pressable } from 'react-native';
import { useTheme } from '../../hooks';
import { scale } from '../../theme';
import styleSheet from './ImageButtonStyles';
import { ImageButtonDefaultProps, type ImageButtonProps } from './ImageButtonTypes';

/**
 * The ImageButton component: a big round picture button for children who cannot read yet.
 * @param {ImageButtonProps} props - The props for the ImageButton component.
 * @returns {React.ReactElement} A React element.
 */
const ImageButton: React.FC<ImageButtonProps> = ({
  accessibilityLabel,
  image,
  onPress,
  size = ImageButtonDefaultProps.size,
  customStyle,
  testID = ImageButtonDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={scale(10)}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles[size], pressed && styles.pressed, customStyle]}
    >
      <Image source={image} resizeMode="contain" style={styles.image} />
    </Pressable>
  );
};

ImageButton.displayName = 'ImageButton';
export default memo(ImageButton);
