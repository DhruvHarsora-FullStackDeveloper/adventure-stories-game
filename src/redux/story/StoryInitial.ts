import type { Progress } from '../../modules/story-player/story/StoryTypes';

export interface StoryStateType {
  /** Where the child is in each story, by story id. */
  progress: Record<string, Progress>;
  /** Voices, effects and background sound are off. */
  muted: boolean;
  /** Spoken words are shown on the screen. */
  subtitles: boolean;
}

const INITIAL_STATE: StoryStateType = {
  progress: {},
  muted: false,
  subtitles: true
};

export default INITIAL_STATE;
