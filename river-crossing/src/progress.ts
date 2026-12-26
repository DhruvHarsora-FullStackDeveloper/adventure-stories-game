import AsyncStorage from '@react-native-async-storage/async-storage';
import { restoreProgress, type Progress } from './story/engine';
import type { Scene } from './story/types';

const key = (scene: Scene) => `progress:${scene.id}`;

export async function loadProgress(scene: Scene): Promise<Progress> {
  const saved = await AsyncStorage.getItem(key(scene)).catch(() => null);
  return restoreProgress(scene, saved);
}

export function saveProgress(scene: Scene, progress: Progress) {
  // Losing a save must never interrupt play.
  AsyncStorage.setItem(key(scene), JSON.stringify(progress)).catch(console.warn);
}
