import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { StoryIcons as icons } from '../../../../assets';
import { ImageButton } from '../../../../components';
import { Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import styleSheet from './MenuPanelStyles';
import { MenuPanelDefaultProps, type MenuPanelProps } from './MenuPanelTypes';

/**
 * The MenuPanel component: covers the scene before the story starts and while it is paused.
 * @param {MenuPanelProps} props - The props for the MenuPanel component.
 * @returns {React.ReactElement} A React element.
 */
const MenuPanel: React.FC<MenuPanelProps> = ({
  title,
  playLabel,
  settings: { muted, subtitles },
  onPlay,
  onChange,
  onHowTo,
  onRestart,
  onHome,
  customStyle,
  testID = MenuPanelDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const toggleSound = useCallback(() => onChange({ muted: !muted }), [muted, onChange]);
  const toggleSubtitles = useCallback(
    () => onChange({ subtitles: !subtitles }),
    [onChange, subtitles]
  );

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(250)}
      testID={testID}
      style={[styles.cover, customStyle]}
    >
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <ImageButton
        accessibilityLabel={playLabel}
        image={icons.buttonPlay}
        size="large"
        testID={`${testID}-play`}
        onPress={onPlay}
      />
      <View style={styles.row}>
        {onHome && (
          <ImageButton
            accessibilityLabel={Strings.StoryPlayer.btnHome}
            image={icons.buttonHome}
            testID={`${testID}-home`}
            onPress={onHome}
          />
        )}
        <ImageButton
          accessibilityLabel={Strings.StoryPlayer.btnHowTo}
          image={icons.buttonHelp}
          testID={`${testID}-how-to`}
          onPress={onHowTo}
        />
        <ImageButton
          accessibilityLabel={
            muted ? Strings.StoryPlayer.btnSoundOn : Strings.StoryPlayer.btnSoundOff
          }
          image={muted ? icons.buttonSoundOff : icons.buttonSoundOn}
          testID={`${testID}-sound`}
          onPress={toggleSound}
        />
        <ImageButton
          accessibilityLabel={
            subtitles ? Strings.StoryPlayer.btnHideSubtitles : Strings.StoryPlayer.btnShowSubtitles
          }
          image={subtitles ? icons.buttonTextOn : icons.buttonTextOff}
          testID={`${testID}-subtitles`}
          onPress={toggleSubtitles}
        />
        {onRestart && (
          <ImageButton
            accessibilityLabel={Strings.StoryPlayer.btnRestart}
            image={icons.buttonAgain}
            testID={`${testID}-restart`}
            onPress={onRestart}
          />
        )}
      </View>
    </Animated.View>
  );
};

export default MenuPanel;
MenuPanel.displayName = 'MenuPanel';
