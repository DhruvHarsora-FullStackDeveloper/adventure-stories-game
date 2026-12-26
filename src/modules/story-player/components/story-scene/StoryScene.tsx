import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StoryIcons } from '../../../../assets';
import { HowToPlay, ImageButton } from '../../../../components';
import { Strings } from '../../../../constants';
import { useTheme } from '../../../../hooks';
import { scale } from '../../../../theme';
import useStoryPlayer from '../../useStoryPlayer';
import Celebration from '../celebration';
import EndPanel from '../end-panel';
import MenuPanel from '../menu-panel';
import PictureChoice from '../picture-choice';
import SearchRow from '../search-row';
import StoryCanvas from '../story-canvas';
import Subtitle from '../subtitle';
import TokenTray from '../token-tray';
import styleSheet from './StorySceneStyles';
import { StorySceneDefaultProps, type StorySceneProps } from './StorySceneTypes';

/**
 * The StoryScene component: the picture, the places the child can tap on it, and the buttons.
 * @param {StorySceneProps} props - The props for the StoryScene component.
 * @returns {React.ReactElement} A React element.
 */
const StoryScene: React.FC<StorySceneProps> = ({
  playable,
  screen,
  onHome,
  customStyle,
  testID = StorySceneDefaultProps.testID
}) => {
  const { styles } = useTheme(styleSheet);
  const insets = useSafeAreaInsets();
  const player = useStoryPlayer({ playable, screen });
  const { phase, picture, pictures, search, settings, subtitle, tokenTurn } = player;
  const { assets, labels, story, words } = playable;

  const top = Math.max(insets.top, scale(14));
  const side = Math.max(insets.left, insets.right, scale(18));
  const bottom = { bottom: Math.max(insets.bottom, scale(10)) };
  const besideButtons = side + scale(76);
  const pictureSize = Math.min(scale(112), screen.height * 0.25);

  return (
    <View style={[styles.scene, customStyle]} testID={testID}>
      {picture && (
        <StoryCanvas
          scene={picture.def}
          name={picture.scene}
          art={picture.art}
          layout={assets.layout}
          stage={player.stage}
          screen={screen}
          boards={player.boards}
          filling={player.filling}
          celebrating={player.celebration !== null}
          glowing={picture.scene === player.scene ? player.glowing : []}
        />
      )}

      {player.touchAreas.map(({ id, ...area }) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={labels[id]}
          testID={`${testID}-${id}`}
          onPress={() => player.tapTarget(id)}
          style={[styles.floating, area]}
        />
      ))}

      {search.length > 0 && <SearchRow items={search} icons={assets.icons} customStyle={bottom} />}
      {pictures.length > 0 && (
        <PictureChoice
          options={pictures}
          icons={assets.icons}
          labels={labels}
          size={pictureSize}
          onChoose={player.tapTarget}
          customStyle={bottom}
        />
      )}
      {tokenTurn && (
        <TokenTray
          {...tokenTurn}
          icons={playable.tokens}
          labels={labels}
          size={pictureSize}
          onOffer={player.offerToken}
          customStyle={bottom}
        />
      )}

      {player.celebration && (
        <Celebration badge={player.celebration.badge} customStyle={{ top: top + scale(50) }} />
      )}

      {subtitle && (
        <Subtitle
          text={words[subtitle]}
          speaker={story.lines[subtitle]}
          customStyle={{ top, left: besideButtons, right: besideButtons }}
        />
      )}

      {phase === 'playing' && (
        <>
          <ImageButton
            accessibilityLabel={Strings.StoryPlayer.btnPause}
            image={StoryIcons.buttonPause}
            testID={`${testID}-pause`}
            onPress={player.pause}
            customStyle={[styles.floating, { top, left: side }]}
          />
          <ImageButton
            accessibilityLabel={Strings.StoryPlayer.btnRepeat}
            image={StoryIcons.buttonRepeat}
            testID={`${testID}-repeat`}
            onPress={player.repeat}
            customStyle={[styles.floating, { top, right: side }]}
          />
        </>
      )}

      {phase === 'ended' && (
        <EndPanel
          badges={story.badges.map(({ id }) => playable.badges[id])}
          rewards={playable.rewards}
          discoveries={story.discoveries}
          found={player.found}
          onAgain={player.restart}
          onHome={onHome}
        />
      )}

      {phase === 'paused' && (
        <MenuPanel
          title={Strings.StoryPlayer.paused}
          playLabel={Strings.StoryPlayer.btnKeepPlaying}
          settings={settings}
          onChange={player.changeSettings}
          onPlay={player.resume}
          onHowTo={player.openGuide}
          onRestart={player.restart}
          onHome={onHome}
        />
      )}

      {player.guideOpen && <HowToPlay muted={settings.muted} onClose={player.closeGuide} />}
    </View>
  );
};

export default StoryScene;
StoryScene.displayName = 'StoryScene';
