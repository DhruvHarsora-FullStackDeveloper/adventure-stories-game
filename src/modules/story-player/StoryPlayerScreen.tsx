import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StatusBar, View, type LayoutChangeEvent } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks';
import { MagicalForest } from '../../stories';
import { navigateBack } from '../../utils';
import { StoryScene } from './components';
import styleSheet from './StoryPlayerStyles';
import type { Size } from './stage';

/**
 * The StoryPlayerScreen component. Shows the story named by the route's `id` once the size of the screen is known.
 * @returns {React.ReactElement} A React element.
 */
const StoryPlayerScreen: React.FC = () => {
  const { styles } = useTheme(styleSheet);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { stories } = MagicalForest;
  const playable = stories.find(({ story }) => story.id === id) ?? stories[0];
  const [screen, setScreen] = useState<Size | null>(null);

  const onLayout = useCallback(({ nativeEvent: { layout } }: LayoutChangeEvent) => {
    if (layout.width > 0 && layout.height > 0) {
      setScreen({ width: layout.width, height: layout.height });
    }
  }, []);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        {/* The route also sets `statusBarHidden`: iOS development builds only listen to this one. */}
        <StatusBar hidden />
        <View style={styles.root} onLayout={onLayout}>
          {screen && <StoryScene playable={playable} screen={screen} onHome={navigateBack} />}
        </View>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

export default StoryPlayerScreen;
StoryPlayerScreen.displayName = 'StoryPlayerScreen';
