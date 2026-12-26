import React from 'react';
import { Image, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { StoryIcons as icons } from '../../../../assets';
import { ImageButton } from '../../../../components';
import { Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import styleSheet from './EndPanelStyles';
import { EndPanelDefaultProps, type EndPanelProps } from './EndPanelTypes';

/**
 * The EndPanel component: the badges of the story, and a star for each discovery. A missing one is an
 * invitation to play again, not a failure.
 * @param {EndPanelProps} props - The props for the EndPanel component.
 * @returns {React.ReactElement} A React element.
 */
const EndPanel: React.FC<EndPanelProps> = ({
  badges,
  rewards,
  discoveries,
  found,
  onAgain,
  onHome,
  customStyle,
  testID = EndPanelDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      pointerEvents="box-none"
      testID={testID}
      style={[styles.end, customStyle]}
    >
      <View style={styles.card}>
        <View style={styles.badges} testID={`${testID}-badges`}>
          {badges.map(({ picture, label }, i) => (
            <Animated.View
              key={label}
              accessible
              accessibilityLabel={label}
              entering={ZoomIn.delay(200 + i * 90).springify()}
            >
              <Image source={picture} resizeMode="contain" style={styles.badge} />
            </Animated.View>
          ))}
        </View>
        {discoveries.length > 0 && (
          <View style={styles.row}>
            {discoveries.map((id, i) => {
              const have = found.includes(id);
              return (
                <View
                  key={id}
                  accessible
                  accessibilityLabel={have ? rewards[id].label : Strings.StoryPlayer.labelNotFound}
                  testID={`${testID}-${id}`}
                  style={styles.discovery}
                >
                  <View style={[styles.medal, !have && styles.medalEmpty]}>
                    {have ? (
                      <Image
                        source={rewards[id].picture}
                        resizeMode="contain"
                        style={styles.picture}
                      />
                    ) : (
                      <Text style={styles.question}>{Strings.StoryPlayer.notFoundMark}</Text>
                    )}
                  </View>
                  {have && (
                    <Animated.Image
                      entering={ZoomIn.delay(350 + i * 250).springify()}
                      source={icons.star}
                      resizeMode="contain"
                      style={styles.star}
                    />
                  )}
                </View>
              );
            })}
          </View>
        )}
        <View style={styles.row}>
          <ImageButton
            accessibilityLabel={Strings.StoryPlayer.btnHome}
            image={icons.buttonHome}
            testID={`${testID}-home`}
            onPress={onHome}
          />
          <ImageButton
            accessibilityLabel={Strings.StoryPlayer.btnPlayAgain}
            image={icons.buttonAgain}
            testID={`${testID}-again`}
            onPress={onAgain}
          />
        </View>
      </View>
    </Animated.View>
  );
};

export default EndPanel;
EndPanel.displayName = 'EndPanel';
