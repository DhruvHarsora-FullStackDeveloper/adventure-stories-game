import React, { type PropsWithChildren } from 'react';
import { Circle, Group, Image, RadialGradient, vec } from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';
import type { ThemeColors } from '../../../../../theme';
import type { Art, PropMotion, Stage } from '../../../stage';
import type { Prop } from '../../../story';

interface PropPictureProps {
  prop: Prop;
  motion: PropMotion;
  art: Art;
  stage: Stage;
  colors: ThemeColors;
}

/**
 * Any object on the stage: it can appear, leave, sway, shine and react to a tap.
 * Children are drawn on top and move along with it.
 * @param {PropsWithChildren<PropPictureProps>} props - The props for the PropPicture piece.
 * @returns {React.ReactElement} A React element.
 */
const PropPicture: React.FC<PropsWithChildren<PropPictureProps>> = ({
  prop,
  motion,
  art,
  stage,
  colors,
  children
}) => {
  const { box, idle, appear = 'fade', roll } = prop;
  const { shown, tapped } = motion;
  const { clock } = stage;
  // Constant for the life of a prop. A prop without a voice listens to Tilly, but at strength 0.
  const voice = prop.talks && prop.talks !== 'narrator' ? prop.talks : 'tilly';
  const chatty = prop.talks ? 1 : 0;
  const speaking = stage.speaking[voice];
  const level = stage.levels[voice];
  const friend = stage.poses[prop.follow ?? 'mia'];
  const following = prop.follow ? 1 : 0;
  const middle = vec(box.x + box.width / 2, box.y + box.height / 2);
  // Plants sway from the ground; everything else moves around its middle.
  const origin = idle === 'sway' ? vec(middle.x, box.y + box.height) : middle;

  const opacity = useDerivedValue(() => {
    if (appear === 'roll') return 1;
    if (appear === 'fly') return Math.min(1, Math.max(0, shown.value * 12));
    return Math.min(1, Math.max(0, appear === 'pop' ? shown.value * 2 : shown.value));
  });
  const transform = useDerivedValue(() => {
    const since = clock.value - tapped.value;
    const wobble = since < 1.4 ? Math.sin(since * 13) * (1 - since / 1.4) : 0;
    const away = appear === 'roll' || appear === 'fly' ? 1 - shown.value : 0;
    const flutter = idle === 'flutter' ? 1 : 0;
    const float = idle === 'float' ? Math.sin(clock.value * 1.9) * 9 : 0;
    const swing =
      (idle === 'sway' ? Math.sin(clock.value * 1.2) * 0.035 : 0) +
      chatty * speaking.value * Math.sin(clock.value * 4.4) * 0.06;
    return [
      {
        translateX:
          (roll?.x ?? 0) * away +
          following * friend.value.x +
          flutter * Math.sin(clock.value * 0.8) * 26
      },
      {
        translateY:
          (roll?.y ?? 0) * away +
          following * (friend.value.y - friend.value.lift) +
          float +
          flutter * (Math.sin(clock.value * 1.7) * 14 - Math.max(0, wobble) * 50)
      },
      { rotate: (roll?.turn ?? 0) * away + swing + wobble * 0.13 },
      {
        scale:
          (appear === 'pop' ? Math.max(0.001, shown.value) : 1) +
          Math.abs(wobble) * 0.05 +
          chatty * level.value * 0.07
      }
    ];
  });
  // The butterfly rests with slow wing beats and flaps fast when tapped.
  const flap = useDerivedValue(() => {
    const speed = clock.value - tapped.value < 1.4 ? 16 : 4.5;
    return [{ scaleX: 0.62 + Math.abs(Math.sin(clock.value * speed)) * 0.38 }];
  });
  const shine = useDerivedValue(
    () => (0.55 + Math.sin(clock.value * 2.2) * 0.25) * Math.min(1, Math.max(0, shown.value))
  );
  const image = prop.art ? art[prop.art] : undefined;
  const reach = Math.max(box.width, box.height) * 0.95;

  return (
    <Group opacity={opacity}>
      {idle === 'shine' && (
        <Group opacity={shine}>
          <Circle c={middle} r={reach}>
            <RadialGradient c={middle} r={reach} colors={[colors.shineCore, colors.shineEdge]} />
          </Circle>
        </Group>
      )}
      <Group origin={origin} transform={transform}>
        {prop.wings && (
          <Group origin={middle} transform={flap}>
            {prop.wings.map((wing) => (
              <Image key={wing} image={art[wing] ?? null} {...box} fit="fill" />
            ))}
          </Group>
        )}
        {image && <Image image={image} {...box} fit="fill" />}
        {children}
      </Group>
    </Group>
  );
};

export default PropPicture;
PropPicture.displayName = 'PropPicture';
