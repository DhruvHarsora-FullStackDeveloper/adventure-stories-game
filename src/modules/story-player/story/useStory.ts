import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { itemsOf, placeToken, startBoard } from './StoryEngine';
import type { SoundStage } from '../audio';
import type { Stage } from '../stage';
import type { BoardState, Progress, SceneDef, Step, Story, StoryNode, TapItem } from './StoryTypes';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const FIRST_NUDGE = 8000;
const MAX_NUDGES = 3;
const MISSES_BEFORE_HINT = 2;
/** How long a flower sings before the next one begins, in milliseconds. */
const POKE = 850;

type Boards = Record<string, BoardState>;

/** The boards in view in one node. An unfinished puzzle always begins afresh. */
const boardsFor = (scene: SceneDef, node: StoryNode, before: Boards): Boards => {
  const { built = [], exit } = node;
  const active = exit.kind === 'fill' ? exit.board : undefined;
  const names = new Set([scene.board, active, ...built].flatMap((name) => name ?? []));
  return Object.fromEntries(
    [...names].map((name) => {
      const board = scene.boards![name];
      if (built.includes(name)) return [name, startBoard(board, true)];
      return [name, (name !== active && before[name]) || startBoard(board)];
    })
  );
};

interface View {
  node: string;
  shot: string;
  subtitle: string | null;
  highlight: string | null;
  /** The child can act now. */
  open: boolean;
  /** The story has said its piece and is waiting quietly. */
  idle: boolean;
  /** Boards in view, by name. */
  boards: Boards;
  /** Things already tapped in the current search or row. */
  collected: string[];
  /** Taps in the wrong order since the last right one. */
  slips: number;
  ended: boolean;
  /** Something was achieved just now, perhaps with a badge. */
  celebration: { badge: string | null } | null;
}

interface StoryOptions {
  story: Story;
  stage: Stage['controls'];
  sound: RefObject<SoundStage | null>;
  progress: Progress;
  onProgress: (change: Partial<Progress>) => void;
  /** Loads a scene's pictures and draws it. */
  showScene: (scene: string) => Promise<void>;
  paused: boolean;
}

/**
 * Runs a story: plays each node's steps, then waits for the child.
 * @param {StoryOptions} options - The story and the parts that bring it to life.
 * @returns {object} What to show, and the actions the child can take.
 */
export default function useStory({
  story,
  stage,
  sound,
  progress,
  onProgress,
  showScene,
  paused
}: StoryOptions) {
  const [view, setView] = useState<View>({
    node: progress.node,
    shot: 'wide',
    subtitle: null,
    highlight: null,
    open: false,
    idle: false,
    boards: {},
    collected: [],
    slips: 0,
    ended: false,
    celebration: null
  });
  const patch = useCallback((change: Partial<View>) => setView((v) => ({ ...v, ...change })), []);
  // Each visit to a node gets a number; work from an earlier visit stops itself.
  const visit = useRef(0);
  const sceneRef = useRef<string | null>(null);
  const foundRef = useRef(progress.found);
  const badgesRef = useRef(progress.badges);
  // Kept outside React state so two quick taps are always judged in order.
  const boardsRef = useRef<Boards>({});
  const collectedRef = useRef<string[]>([]);
  useEffect(() => () => void visit.current++, []);

  const say = useCallback(
    async (line: string) => {
      const speech = sound.current?.say(line);
      if (!speech) return false;
      patch({ subtitle: line, idle: false });
      stage.speak(story.lines[line]);
      const completed = await speech;
      if (completed) {
        stage.speak(null);
        patch({ subtitle: null });
      }
      return completed;
    },
    [patch, story, sound, stage]
  );

  /** Plays one node. Resolves to the next node if the story carries on by itself. */
  const playNode = useCallback(
    async (id: string, fresh: boolean): Promise<string | null> => {
      const me = ++visit.current;
      const stale = () => visit.current !== me;
      const node = story.nodes[id];
      const scene = story.scenes[node.scene];
      sound.current?.hush();
      stage.speak(null);
      patch({
        subtitle: null,
        highlight: null,
        open: false,
        idle: false,
        ended: false,
        celebration: null
      });

      let { current: found } = foundRef;
      if (node.discovery && !found.includes(node.discovery)) found = [...found, node.discovery];
      foundRef.current = found;
      onProgress({ node: id, found });

      const newScene = fresh || sceneRef.current !== node.scene;
      if (newScene) {
        if (sceneRef.current) await wait(stage.veil(true));
        if (stale()) return null;
        await showScene(node.scene);
        if (stale()) return null;
        sceneRef.current = node.scene;
        sound.current?.ambience(scene.ambience);
      }
      stage.place(node.scene, node.place);
      if (newScene) {
        // Set the stage exactly as this node expects it, also when resuming.
        for (const [name, prop] of Object.entries(scene.props)) {
          const visible = prop.always ? !node.hidden?.includes(name) : !!node.shown?.includes(name);
          stage.show(node.scene, name, visible, true);
        }
        const first = node.steps.find((step) => step.do === 'camera');
        const shot = first?.do === 'camera' ? first.shot : 'wide';
        stage.camera(node.scene, shot, true);
        patch({ shot });
      }

      const boards = boardsFor(scene, node, newScene ? {} : boardsRef.current);
      boardsRef.current = boards;
      collectedRef.current = [];
      patch({ node: id, boards, collected: [], slips: 0 });
      if (newScene) await wait(stage.veil(false));
      if (stale()) return null;

      const perform = async (step: Step) => {
        switch (step.do) {
          case 'say':
            patch({ highlight: step.highlight ?? null });
            await say(step.line);
            return;
          case 'move':
            await stage.move(node.scene, step.route, node.place);
            return;
          case 'camera':
            patch({ shot: step.shot });
            await wait(stage.camera(node.scene, step.shot));
            return;
          case 'show':
          case 'hide': {
            const time = stage.show(node.scene, step.prop, step.do === 'show');
            // Things that move together do not wait for each other.
            const at = node.steps.indexOf(step);
            if (node.steps[at + 1]?.do !== step.do) await wait(time);
            return;
          }
          case 'sound':
            sound.current?.play(step.name);
            return;
          case 'poke':
            stage.poke(node.scene, step.prop);
            sound.current?.play(step.sound);
            await wait(POKE);
            return;
          case 'celebrate': {
            const { badge = null, line } = step;
            if (badge && !badgesRef.current.includes(badge)) {
              badgesRef.current = [...badgesRef.current, badge];
              onProgress({ badges: badgesRef.current });
            }
            patch({ celebration: { badge }, highlight: null });
            sound.current?.play('clap');
            sound.current?.play(badge ? 'reward' : 'chime');
            await Promise.all([stage.celebrate(), line && say(line)]);
            stage.calmDown();
            if (!stale()) patch({ celebration: null });
            return;
          }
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
        onProgress({ finished: true });
        sound.current?.play('reward');
        patch({ ended: true });
        return null;
      }
      patch({ open: true, idle: true, highlight: null });
      return null;
    },
    [onProgress, patch, say, showScene, story, sound, stage]
  );

  const enter = useCallback(
    async (id: string, fresh = false) => {
      let first = fresh;
      for (let next: string | null = id; next; ) {
        next = await playNode(next, first);
        first = false;
      }
    },
    [playNode]
  );

  /** Says something without leaving the current node. Resolves true if nothing interrupted it. */
  const aside = useCallback(
    async (line: string) => {
      const me = ++visit.current;
      patch({ highlight: null });
      await say(line);
      if (visit.current !== me) return false;
      patch({ idle: true });
      return true;
    },
    [patch, say]
  );

  const node = story.nodes[view.node];
  const scene = story.scenes[node.scene];
  const nudgeLine = 'nudge' in node.exit ? node.exit.nudge : null;

  /** Asks again, with the sound the question is about. */
  const ask = useCallback(async () => {
    if (!nudgeLine || !(await aside(nudgeLine))) return;
    if (node.exit.kind === 'choice' && node.exit.sound) sound.current?.play(node.exit.sound);
  }, [aside, node, nudgeLine, sound]);

  // Gentle reminders, further and further apart, then silence.
  const nudges = useRef(0);
  useEffect(() => {
    nudges.current = 0;
  }, [view.node, view.boards, view.collected]);
  useEffect(() => {
    if (!view.idle || paused || !nudgeLine || nudges.current >= MAX_NUDGES) return;
    const timer = setTimeout(
      () => {
        nudges.current++;
        ask();
      },
      FIRST_NUDGE * 2 ** nudges.current
    );
    return () => clearTimeout(timer);
  }, [ask, nudgeLine, paused, view.idle]);

  /** Changes the picture the way a tapped item asks for. */
  const change = useCallback(
    ({ shows, hides, sound: name }: TapItem) => {
      sound.current?.play(name ?? 'chime');
      if (shows) stage.show(node.scene, shows, true);
      if (hides) stage.show(node.scene, hides, false);
    },
    [node, sound, stage]
  );

  const collect = useCallback(
    async (target: string) => {
      const { exit } = node;
      const item = itemsOf(node).find((i) => i.target === target);
      if (exit.kind !== 'find' || !item) return;
      const isNew = !collectedRef.current.includes(target);
      if (isNew) collectedRef.current = [...collectedRef.current, target];
      const collected = collectedRef.current;
      patch({ collected });
      if (isNew) change(item);
      else sound.current?.play('tap');
      const line = exit.count
        ? exit.count[isNew ? collected.length - 1 : -1]
        : exit.items.find((i) => i === item)?.line;
      if (!line) return;
      const all = collected.length === exit.items.length;
      // The last thing found still gets its say before the story moves on.
      if (all && isNew) patch({ open: false });
      if ((await aside(line)) && collectedRef.current.length === exit.items.length) enter(exit.to);
    },
    [aside, change, enter, node, patch, sound]
  );

  const follow = useCallback(
    async (target: string) => {
      const { exit } = node;
      if (exit.kind !== 'order') return;
      const item = exit.items[collectedRef.current.length];
      if (item.target !== target) {
        sound.current?.play('again');
        setView((v) => ({ ...v, slips: v.slips + 1 }));
        aside(exit.hint);
        return;
      }
      change(item);
      const collected = [...collectedRef.current, target];
      collectedRef.current = collected;
      patch({ collected, slips: 0 });
      if (collected.length < exit.items.length) return;
      const me = ++visit.current;
      sound.current?.hush();
      stage.speak(null);
      patch({ open: false, idle: false, subtitle: null });
      await wait(POKE);
      if (visit.current === me) enter(exit.to);
    },
    [aside, change, enter, node, patch, sound, stage]
  );

  const tapTarget = useCallback(
    async (target: string) => {
      if (!view.open) return;
      const { exit } = node;
      stage.poke(node.scene, target);
      if (itemsOf(node).some((i) => i.target === target)) {
        if (exit.kind === 'order') follow(target);
        else collect(target);
        return;
      }
      const option =
        exit.kind === 'choice' ? exit.options.find((o) => o.target === target) : undefined;
      if (option && !option.to) {
        sound.current?.play('again');
        const { sound: question } = exit.kind === 'choice' ? exit : {};
        if (option.line && (await aside(option.line)) && question) sound.current?.play(question);
        return;
      }
      const to = exit.kind === 'tap' && exit.target === target ? exit.to : option?.to;
      if (to) {
        sound.current?.play('tap');
        enter(to);
        return;
      }
      const extra = scene.extras?.find((e) => e.target === target);
      if (!extra) return;
      sound.current?.play(extra.sound ?? 'tap');
      aside(extra.line);
    },
    [aside, collect, enter, follow, node, scene, sound, stage, view.open]
  );

  const offerToken = useCallback(
    (token: string, slot: number): boolean => {
      const { exit } = node;
      if (exit.kind !== 'fill' || !view.open) return false;
      const board = scene.boards![exit.board];
      const { state, result } = placeToken(board, boardsRef.current[exit.board], token, slot);
      boardsRef.current = { ...boardsRef.current, [exit.board]: state };
      patch({ boards: boardsRef.current });
      if (result === 'wrong') {
        sound.current?.play('again');
        aside(board.lines.hint);
        return false;
      }
      sound.current?.play(board.sound);
      sound.current?.play('chime');
      const praise = board.lines.placed[token];
      if (result === 'right') {
        if (praise) aside(praise);
        return true;
      }
      patch({ open: false });
      if (praise && board.single) {
        aside(praise).then((done) => {
          if (done) enter(exit.to);
        });
      } else enter(exit.to);
      return true;
    },
    [aside, enter, node, patch, scene, sound, view.open]
  );

  const repeat = useCallback(() => {
    if (!sound.current?.restart() && view.idle) ask();
  }, [ask, sound, view.idle]);

  const { exit } = node;
  const targets: string[] = [];
  if (view.open) {
    if (exit.kind === 'choice') {
      targets.push(...exit.options.filter((o) => !o.picture).map((o) => o.target));
    }
    if (exit.kind === 'tap') targets.push(exit.target);
    targets.push(...new Set(itemsOf(node).map((i) => i.target)));
  }
  let waiting = targets.filter((id) => !view.collected.includes(id));
  if (exit.kind === 'order') {
    // After a few slips only the next one glows.
    const rest = exit.items.slice(view.collected.length).map((i) => i.target);
    waiting = view.slips >= MISSES_BEFORE_HINT ? rest.slice(0, 1) : [...new Set(rest)];
  }
  // While a line talks about one thing, only that glows. Hidden things do not give themselves away.
  const glowing = view.highlight ? [view.highlight] : view.idle ? waiting : [];

  return {
    ...view,
    scene: node.scene,
    targets,
    extras:
      (exit.kind === 'choice' || exit.kind === 'find') && view.open
        ? (scene.extras ?? []).map((e) => e.target)
        : [],
    glowing: exit.kind === 'find' && exit.hidden ? [] : glowing,
    /** Answers shown as big picture buttons. */
    pictures: exit.kind === 'choice' && view.open ? exit.options.filter((o) => o.picture) : [],
    search: exit.kind === 'find' && exit.hidden ? exit.items : [],
    /** The board the child is working on. */
    filling: exit.kind === 'fill' && view.open ? exit.board : null,
    enter,
    tapTarget,
    offerToken,
    repeat,
    restart: useCallback(() => enter(story.start, true), [enter, story])
  };
}
