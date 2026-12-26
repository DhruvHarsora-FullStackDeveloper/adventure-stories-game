import React from 'react';
import { StatusBar, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StoryIcons } from '../../assets';
import { HowToPlay, ImageButton } from '../../components';
import { Strings } from '../../constants';
import { useTheme } from '../../hooks';
import { scale } from '../../theme';
import { StoryBackdrop, StoryStack } from './components';
import styleSheet from './StoryMapStyles';
import useStoryMap from './useStoryMap';

/**
 * The StoryMapScreen component: the start screen. The stories as a stack of cards, and behind
 * them a living scene that belongs to the story in front.
 * @returns {React.ReactElement} A React element.
 */
const StoryMapScreen: React.FC = () => {
  const { styles } = useTheme(styleSheet);
  const insets = useSafeAreaInsets();
  const {
    worldTitle,
    stories,
    front,
    bringToFront,
    backdrop,
    brightness,
    moving,
    muted,
    toggleSound,
    guideOpen,
    openGuide,
    closeGuide,
    play,
    openBadges,
    openParents
  } = useStoryMap();
  const top = Math.max(insets.top, scale(14));
  const side = Math.max(insets.left, insets.right, scale(18));

  return (
    <GestureHandlerRootView style={styles.screen} testID="story-map">
      <StatusBar hidden />
      <StoryBackdrop
        backdrop={backdrop}
        brightness={brightness}
        active={moving}
        treeLabel={Strings.StoryMap.btnForest}
      />

      <View pointerEvents="box-none" style={styles.center}>
        <Text
          accessibilityRole="header"
          style={[styles.worldTitle, backdrop === 'party' && styles.worldTitleDark]}
        >
          {worldTitle}
        </Text>
        <StoryStack stories={stories} front={front} onFront={bringToFront} onPlay={play} />
      </View>

      <View style={[styles.floating, styles.buttons, { top, left: side }]}>
        <ImageButton
          accessibilityLabel={Strings.StoryPlayer.btnHowTo}
          image={StoryIcons.buttonHelp}
          testID="story-map-how-to"
          onPress={openGuide}
        />
        <ImageButton
          accessibilityLabel={
            muted ? Strings.StoryPlayer.btnSoundOn : Strings.StoryPlayer.btnSoundOff
          }
          image={muted ? StoryIcons.buttonSoundOff : StoryIcons.buttonSoundOn}
          testID="story-map-sound"
          onPress={toggleSound}
        />
      </View>
      <View style={[styles.floating, styles.buttons, { top, right: side }]}>
        <ImageButton
          accessibilityLabel={Strings.StoryMap.btnBadges}
          image={StoryIcons.buttonBadges}
          testID="story-map-badges"
          onPress={openBadges}
        />
        <ImageButton
          accessibilityLabel={Strings.StoryMap.btnParents}
          image={StoryIcons.buttonParents}
          testID="story-map-parents"
          onPress={openParents}
        />
      </View>
      {guideOpen && <HowToPlay muted={muted} onClose={closeGuide} />}
    </GestureHandlerRootView>
  );
};

export default StoryMapScreen;
StoryMapScreen.displayName = 'StoryMapScreen';
