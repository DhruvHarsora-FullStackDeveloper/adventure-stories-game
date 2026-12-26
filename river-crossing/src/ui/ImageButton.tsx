import { Image, Pressable, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

export function ImageButton({ label, image, size = 60, onPress, style }: {
  /** Read by screen readers; the button itself has no text. */
  label: string;
  image: ImageSourcePropType;
  size?: number;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [{ width: size, height: size, transform: [{ scale: pressed ? 0.9 : 1 }] }, style]}
    >
      <Image source={image} style={{ width: size, height: size }} />
    </Pressable>
  );
}
