export interface ParentsHookReturnType {
  /** The grown-up has answered the question. */
  unlocked: boolean;
  question: string;
  /** Possible answers, one of them right. */
  answers: number[];
  sound: boolean;
  subtitles: boolean;
  /** `ask` while waiting for a yes, `done` once the progress is gone. */
  reset: 'idle' | 'ask' | 'done';
  answer: (value: number) => void;
  toggleSound: () => void;
  toggleSubtitles: () => void;
  askReset: () => void;
  cancelReset: () => void;
  confirmReset: () => void;
  goBack: () => void;
}
