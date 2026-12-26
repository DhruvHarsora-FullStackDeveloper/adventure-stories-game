import { createSlice, type Draft, type PayloadAction } from '@reduxjs/toolkit';
import INITIAL_STATE, { type StoryStateType } from './StoryInitial';
import type { Progress } from '../../modules/story-player/story/StoryTypes';

/**
 * Story progress and settings. Everything stays on the device, so there are no API calls.
 */
const storySlice = createSlice({
  name: 'story',
  initialState: INITIAL_STATE,
  reducers: {
    saveProgress: (
      state: Draft<StoryStateType>,
      { payload }: PayloadAction<{ id: string; progress: Progress }>
    ) => {
      state.progress[payload.id] = payload.progress;
    },
    changeSettings: (
      state: Draft<StoryStateType>,
      { payload }: PayloadAction<Partial<Pick<StoryStateType, 'muted' | 'subtitles'>>>
    ) => {
      Object.assign(state, payload);
    },
    /** Forgets all progress and rewards; settings stay as they are. */
    resetProgress: (state: Draft<StoryStateType>) => {
      state.progress = {};
    }
  }
});

export const StoryActions = storySlice.actions;
export const StoryReducer = storySlice.reducer;
