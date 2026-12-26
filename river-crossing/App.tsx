import { Andika_400Regular, Andika_700Bold, useFonts } from '@expo-google-fonts/andika';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { loadProgress } from './src/progress';
import { useArt } from './src/scene/art';
import type { Size } from './src/scene/world';
import { SceneScreen } from './src/SceneScreen';
import type { Progress } from './src/story/engine';
import { riverCrossing } from './src/story/riverCrossing';

export default function App() {
  const art = useArt();
  const [fontsReady, fontError] = useFonts({ Andika_400Regular, Andika_700Bold });
  const [progress, setProgress] = useState<Progress | null>(null);
  const [screen, setScreen] = useState<Size | null>(null);

  useEffect(() => {
    loadProgress(riverCrossing).then(setProgress);
  }, []);

  const ready = art && progress && screen && (fontsReady || fontError);
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <StatusBar hidden />
        <View
          style={styles.root}
          onLayout={({ nativeEvent: { layout } }) => {
            if (layout.width > 0 && layout.height > 0) setScreen({ width: layout.width, height: layout.height });
          }}
        >
          {ready && <SceneScreen scene={riverCrossing} art={art} saved={progress} screen={screen} />}
        </View>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#2d5948' } });
