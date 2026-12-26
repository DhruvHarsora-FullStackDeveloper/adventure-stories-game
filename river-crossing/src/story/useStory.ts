import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { SoundStage } from '../audio/SoundStage';
import type { Stage } from '../scene/useStage';
import { placeStone, startPuzzle, type Progress, type PuzzleState } from './engine';
import type { PatternPuzzle, Scene, Step, StoneSymbol, StoryNode, TargetId } from './types';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const FIRST_NUDGE = 8000;
const MAX_NUDGES = 3;

type View = {
  node: string;
  shot: string;
  subtitle: string | null;
  highlight: TargetId | null;
  /** The child can act now. */
  open: boolean;
  /** The story has said its piece and is waiting quietly. */
  idle: boolean;
  puzzle: PuzzleState | null;
  /** The finished path stays in the river until the story starts over. */
  solved: boolean;
  ended: boolean;
};

/** Which stones are in the river: the given ones, plus what the child has placed. */
function stonesInRiver(scene: Scene, state: PuzzleState | null, solved: boolean): StoneSymbol[] {
  for (const node of Object.values(scene.nodes)) {
    if (node.exit.kind !== 'puzzle') continue;
    const { sequence, given } = node.exit.puzzle;
    return sequence.slice(0, solved ? sequence.length : (state?.placed ?? given));
  }
  return [];
}

/** True for the node that follows a solved puzzle. */
const followsPuzzle = (scene: Scene, id: string) =>
  Object.values(scene.nodes).some((node) => node.exit.kind === 'puzzle' && node.exit.to === id);

const puzzleOf = (node: StoryNode): PatternPuzzle | null =>
  node.exit.kind === 'puzzle' ? node.exit.puzzle : null;

/** Runs a scene: plays each node's steps, then waits for the child. */
export function useStory({ scene, stage, sound, progress, onProgress, paused }: {
  scene: Scene;
  stage: Stage['controls'];
  sound: RefObject<SoundStage | null>;
  progress: Progress;
  onProgress: (change: Partial<Progress>) => void;
  paused: boolean;
}) {
  const [view, setView] = useState<View>({
    node: progress.node,
    shot: 'wide',
    subtitle: null,
    highlight: null,
    open: false,
    idle: false,
    puzzle: null,
    solved: followsPuzzle(scene, progress.node),
    ended: false,
  });
  const patch = useCallback((change: Partial<View>) => setView((v) => ({ ...v, ...change })), []);
  // Each visit to a node gets a number; work from an earlier visit stops itself.
  const visit = useRef(0);
  const foundRef = useRef(progress.found);
  // Kept outside React state so two quick stones are always judged in order.
  const puzzleRef = useRef<PuzzleState | null>(null);
  useEffect(() => () => void visit.current++, []);

  const say = useCallback(
    async (line: string) => {
      const speech = sound.current?.say(line);
      if (!speech) return false;
      patch({ subtitle: line, idle: false });
      stage.speak(scene.lines[line].speaker);
      const completed = await speech;
      if (completed) {
        stage.speak(null);
        patch({ subtitle: null });
      }
      return completed;
    },
    [patch, scene, sound, stage],
  );

  /** Plays one node. Resolves to the next node if the story carries on by itself. */
  const playNode = useCallback(
    async (id: string): Promise<string | null> => {
      const me = ++visit.current;
      const stale = () => visit.current !== me;
      const node = scene.nodes[id];
      sound.current?.hush();
      stage.speak(null);
      stage.place(node.place);

      let found = foundRef.current;
      if (node.discovery && !found.includes(node.discovery)) found = [...found, node.discovery];
      foundRef.current = found;
      onProgress({ node: id, found });

      const puzzle = puzzleOf(node);
      const puzzleState = puzzle ? startPuzzle(puzzle) : null;
      puzzleRef.current = puzzleState;
      setView((v) => ({
        ...v,
        node: id,
        subtitle: null,
        highlight: null,
        open: false,
        idle: false,
        puzzle: puzzleState,
        solved: followsPuzzle(scene, id) || (v.solved && id !== scene.start),
        ended: false,
      }));

      const perform = async (step: Step) => {
        switch (step.do) {
          case 'say':
            patch({ highlight: step.highlight ?? null });
            await say(step.line);
            return;
          case 'move':
            await stage.move(step.route, node.place);
            return;
          case 'camera':
            patch({ shot: step.shot });
            if (stage.camera(step.shot)) await wait(1000);
            return;
          case 'turtle':
            stage.turtle(step.visible);
            if (step.visible && id === 'turtleTalk') return;
            sound.current?.play('splash');
            await wait(800);
            return;
          case 'clue':
            stage.clue(step.visible);
            return;
        }
      };

      for (const [i, step] of node.steps.entries()) {
        // Once only talking is left, an eager child may answer straight away.
        const canAct = node.exit.kind !== 'next' && node.exit.kind !== 'end';
        if (canAct && node.steps.slice(i).every((s) => s.do === 'say')) patch({ open: true });
        await perform(step);
        if (stale()) return null;
      }

      if (node.exit.kind === 'next') return node.exit.to;
      if (node.exit.kind === 'end') {
        sound.current?.play('reward');
        patch({ ended: true });
        return null;
      }
      patch({ open: true, idle: true, highlight: null });
      return null;
    },
    [onProgress, patch, say, scene, sound, stage],
  );
  const enter = useCallback(
    async (id: string) => {
      for (let next: string | null = id; next; ) next = await playNode(next);
    },
    [playNode],
  );

  /** Says something without leaving the current node. */
  const aside = useCallback(
    async (line: string) => {
      const me = ++visit.current;
      patch({ highlight: null });
      await say(line);
      if (visit.current === me) patch({ idle: true });
    },
    [patch, say],
  );

  const node = scene.nodes[view.node];
  const nudgeLine =
    node.exit.kind === 'puzzle' && view.puzzle && view.puzzle.placed > node.exit.puzzle.given
      ? node.exit.puzzle.lines.next
      : 'nudge' in node.exit
        ? node.exit.nudge
        : null;

  // Gentle reminders, further and further apart, then silence.
  const nudges = useRef(0);
  useEffect(() => {
    nudges.current = 0;
  }, [view.node, view.puzzle]);
  useEffect(() => {
    if (!view.idle || paused || !nudgeLine || nudges.current >= MAX_NUDGES) return;
    const timer = setTimeout(() => {
      nudges.current++;
      aside(nudgeLine);
    }, FIRST_NUDGE * 2 ** nudges.current);
    return () => clearTimeout(timer);
  }, [aside, nudgeLine, paused, view.idle]);

  const tapTarget = useCallback(
    (target: TargetId) => {
      if (!view.open) return;
      const { exit } = node;
      const to =
        exit.kind === 'choice'
          ? exit.options.find((o) => o.target === target)?.to
          : exit.kind === 'tap' && exit.target === target
            ? exit.to
            : undefined;
      if (to) {
        sound.current?.play('tap');
        enter(to);
        return;
      }
      const extra = scene.extras.find((e) => e.target === target);
      if (!extra) return;
      if (target === 'flower' || target === 'fish') stage.poke(target);
      sound.current?.play(target === 'fish' ? 'splash' : 'tap');
      aside(extra.line);
    },
    [aside, enter, node, scene, sound, stage, view.open],
  );

  const offerStone = useCallback(
    (symbol: StoneSymbol): boolean => {
      const { exit } = node;
      if (exit.kind !== 'puzzle' || !puzzleRef.current || !view.open) return false;
      const { state, result } = placeStone(exit.puzzle, puzzleRef.current, symbol);
      puzzleRef.current = state;
      patch({ puzzle: state });
      if (result === 'wrong') {
        sound.current?.play('again');
        aside(exit.puzzle.lines.hint);
        return false;
      }
      sound.current?.play('splash');
      sound.current?.play('chime');
      if (result === 'solved') enter(exit.to);
      else aside(exit.puzzle.lines.next);
      return true;
    },
    [aside, enter, node, patch, sound, view.open],
  );

  const repeat = useCallback(() => {
    if (!sound.current?.restart() && view.idle && nudgeLine) aside(nudgeLine);
  }, [aside, nudgeLine, sound, view.idle]);

  const targets: TargetId[] = !view.open
    ? []
    : node.exit.kind === 'choice'
      ? node.exit.options.map((o) => o.target)
      : node.exit.kind === 'tap'
        ? [node.exit.target]
        : [];

  return {
    ...view,
    targets,
    extras: node.exit.kind === 'choice' && view.open ? scene.extras.map((e) => e.target) : [],
    /** While a line talks about one thing, only that glows. */
    glowing: view.highlight ? [view.highlight] : view.idle ? targets : [],
    stones: stonesInRiver(scene, view.puzzle, view.solved),
    activePuzzle: view.open ? puzzleOf(node) : null,
    enter,
    tapTarget,
    offerStone,
    repeat,
    restart: useCallback(() => {
      stage.turtle(false);
      stage.clue(false);
      enter(scene.start);
    }, [enter, scene, stage]),
  };
}
