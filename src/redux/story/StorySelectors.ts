import type { RootStateType } from '../Store';
import type { Progress } from '../../modules/story-player/story/StoryTypes';

interface StorySelectorsType {
  getProgress: (state: RootStateType, id: string) => Progress | undefined;
  getAllProgress: (state: RootStateType) => Record<string, Progress>;
  getMuted: (state: RootStateType) => boolean;
  getSubtitles: (state: RootStateType) => boolean;
}

const StorySelectors: StorySelectorsType = {
  getProgress: (state, id) => state.story.progress[id],
  getAllProgress: (state) => state.story.progress,
  getMuted: (state) => state.story.muted,
  getSubtitles: (state) => state.story.subtitles
};

export default StorySelectors;
