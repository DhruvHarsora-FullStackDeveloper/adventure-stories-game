import { MagicalForestAssets as assets } from '../../src/assets';
import {
  exitTargets,
  freshProgress,
  itemsOf,
  placeToken,
  restoreProgress,
  startBoard,
  validateStory
} from '../../src/modules/story-player/story/StoryEngine';
import { MagicalForest } from '../../src/stories';

// Strings reads the saved language from native storage, which does not exist in tests.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => ({ getString: () => undefined, set: () => undefined })
}));

const { stories } = MagicalForest;
const [{ story }] = stories;
const boardOf = (scene: string, board: string) => {
  const found = story.scenes[scene].boards?.[board];
  if (!found) throw new Error(`${scene} should have a board ${board}`);
  return found;
};
const effects = Object.keys(assets.effects);

describe('The Magical Forest', () => {
  it('has three to five stories, each with its own id, title and 10 to 12 phases', () => {
    expect(stories.length).toBeGreaterThanOrEqual(3);
    expect(stories.length).toBeLessThanOrEqual(5);
    expect(new Set(stories.map((s) => s.story.id)).size).toBe(stories.length);
    expect(new Set(stories.map((s) => s.title)).size).toBe(stories.length);
    for (const { story: one } of stories) {
      expect(one.badges.length).toBeGreaterThanOrEqual(10);
      expect(one.badges.length).toBeLessThanOrEqual(12);
    }
    // Progress saved before there were other stories belongs to the first one.
    expect(story.id).toBe('magical-forest');
  });

  it('gives every badge of every story its own name and picture', () => {
    const all = stories.flatMap(({ badges }) => Object.values(badges));
    expect(all.filter(({ picture, label }) => !picture || !label)).toEqual([]);
    expect(new Set(all.map(({ label }) => label)).size).toBe(all.length);
  });
});

describe.each(stories.map((playable) => [playable.title, playable] as const))(
  '%s',
  (_, playable) => {
    const { story: tale, assets: files, words, labels, tokens } = playable;

    it('has no broken references, dead ends or jumps', () => {
      expect(validateStory(tale)).toEqual([]);
    });

    it('has words, a recording and mouth movement for every line', () => {
      const ids = Object.keys(tale.lines).sort();
      expect(Object.keys(words).sort()).toEqual(ids);
      expect(Object.keys(files.lines).sort()).toEqual(ids);
      expect(Object.keys(files.levels).sort()).toEqual(ids);
      // A missing translation shows up as its own key.
      for (const id of ids) expect(words[id]).not.toMatch(/Lines[:.]/);
    });

    it('has every picture and sound the scenes ask for', () => {
      for (const [id, scene] of Object.entries(tale.scenes)) {
        const boards = Object.values(scene.boards ?? {});
        const wanted = [
          ...Object.values(scene.layers),
          ...Object.values(scene.props).flatMap((p) => [p.art ?? [], p.wings ?? []].flat()),
          ...boards.flatMap(({ slots, emptyArt }) => [
            ...slots.map(({ token }) => `token${token[0].toUpperCase()}${token.slice(1)}`),
            ...slots.flatMap(({ empty }) => empty ?? []),
            ...(emptyArt ? [emptyArt] : [])
          ])
        ];
        expect(wanted.filter((name) => !files.scenes[id][name])).toEqual([]);
        expect(Object.keys(assets.ambience)).toContain(scene.ambience);
        const pieces = boards.flatMap(({ tray }) => tray);
        expect(pieces.filter((token) => !tokens[token])).toEqual([]);
        expect(boards.filter(({ sound }) => sound && !effects.includes(sound))).toEqual([]);
      }
    });

    it('names everything a child can tap for screen readers', () => {
      for (const node of Object.values(tale.nodes)) {
        const { scene, exit } = node;
        const targets = [
          ...(exit.kind === 'choice' ? exit.options.map((o) => o.target) : []),
          ...(exit.kind === 'tap' ? [exit.target] : []),
          ...itemsOf(node).map((i) => i.target),
          ...(tale.scenes[scene].extras?.map((e) => e.target) ?? [])
        ];
        expect(targets.filter((id) => !labels[id])).toEqual([]);
      }
      expect(Object.keys(tokens).filter((id) => !labels[id])).toEqual([]);
    });

    it('has every choice picture', () => {
      const wanted = Object.values(tale.nodes).flatMap((node) => [
        ...(node.exit.kind === 'choice' ? node.exit.options.map((o) => o.picture) : []),
        ...itemsOf(node).map((item) => ('picture' in item ? item.picture : undefined))
      ]);
      expect(wanted.filter((name) => name && !files.icons[name])).toEqual([]);
    });

    it('leads every choice to one ending, with every badge once and in order', () => {
      const order = tale.badges.map(({ id }) => id);
      expect(Object.keys(playable.badges)).toEqual(order);
      const endings = new Set<string>();
      const visit = (id: string, earned: string[]) => {
        const now = [
          ...earned,
          ...tale.nodes[id].steps.flatMap((step) =>
            step.do === 'celebrate' && step.badge ? [step.badge] : []
          )
        ];
        const next = exitTargets(tale.nodes[id]);
        if (!next.length) {
          endings.add(id);
          expect(now).toEqual(order);
        }
        next.forEach((to) => visit(to, now));
      };
      visit(tale.start, []);
      expect(endings.size).toBe(1);
    });

    it('starts each phase right after the badge before it', () => {
      const earnedBefore = (goal: string) => {
        const found: string[] = [];
        const visit = (id: string, earned: string[]) => {
          if (id === goal) {
            found.push(earned.join());
            return;
          }
          const now = [
            ...earned,
            ...tale.nodes[id].steps.flatMap((step) =>
              step.do === 'celebrate' && step.badge ? [step.badge] : []
            )
          ];
          exitTargets(tale.nodes[id]).forEach((to) => visit(to, now));
        };
        visit(tale.start, []);
        return [...new Set(found)];
      };
      tale.badges.forEach(({ from }, i) => {
        const before = tale.badges.slice(0, i).map(({ id }) => id);
        expect([from, earnedBefore(from)]).toEqual([from, [before.join()]]);
      });
    });

    it('celebrates after every puzzle', () => {
      for (const { exit } of Object.values(tale.nodes)) {
        const isPuzzle = exit.kind === 'fill' || (exit.kind === 'find' && exit.hidden);
        if (!isPuzzle) continue;
        expect(tale.nodes[exit.to].steps.some((step) => step.do === 'celebrate')).toBe(true);
      }
    });

    it('has every sound effect the story plays', () => {
      const names = Object.values(tale.nodes).flatMap((node) => [
        ...node.steps.flatMap((step) =>
          step.do === 'sound' ? [step.name] : step.do === 'poke' ? [step.sound] : []
        ),
        ...itemsOf(node).map(({ sound }) => sound),
        ...(node.exit.kind === 'choice' ? [node.exit.sound] : [])
      ]);
      const wanted = [...names, 'clap', 'reward', 'chime', 'again', 'tap', 'hop'];
      expect(wanted.filter((name) => name && !effects.includes(name))).toEqual([]);
    });
  }
);

describe('checking a story', () => {
  it('reports missing nodes and loops with no way out', () => {
    const broken = structuredClone(story);
    broken.nodes.bridge.exit = { kind: 'next', to: 'nowhere' };
    broken.nodes.stones.exit = { kind: 'next', to: 'stones' };
    const problems = validateStory(broken).join('\n');
    expect(problems).toMatch(/bridge.*"nowhere"/);
    expect(problems).toMatch(/stones: can never reach an ending/);
  });
});

describe('puzzles', () => {
  it('keeps the stones after a wrong one and is solved by the right ones', () => {
    const board = boardOf('river', 'stones');
    let turn = placeToken(board, startBoard(board), 'heart', 3);
    expect(turn.result).toBe('wrong');
    expect(turn.state).toEqual({ filled: [true, true, true, false, false], misses: 1 });
    turn = placeToken(board, turn.state, 'moon', 3);
    expect(turn.result).toBe('right');
    turn = placeToken(board, turn.state, 'sun', 4);
    expect(turn.result).toBe('solved');
  });

  it('accepts the shapes in any order, each only in its own place', () => {
    const board = boardOf('cave', 'door');
    let turn = placeToken(board, startBoard(board), 'star', 0);
    expect(turn.result).toBe('wrong');
    turn = placeToken(board, turn.state, 'star', 2);
    expect(turn.result).toBe('right');
    turn = placeToken(board, turn.state, 'star', 2);
    expect(turn.result).toBe('wrong');
    turn = placeToken(board, turn.state, 'circle', 0);
    turn = placeToken(board, turn.state, 'square', 1);
    expect(turn.result).toBe('solved');
  });
});

describe('saved progress', () => {
  it('is restored, and damaged data is ignored', () => {
    const badges = story.badges.map(({ id }) => id);
    const saved = { node: 'turtleTalk', found: ['turtle'], badges, finished: true };
    expect(restoreProgress(story, saved)).toEqual(saved);
    expect(restoreProgress(story, { ...saved, found: ['turtle', 'gone'] })).toEqual(saved);
    // Saved before there were badges: a finished story has earned them all.
    expect(restoreProgress(story, { ...saved, badges: undefined })).toEqual(saved);
    expect(
      restoreProgress(story, { ...saved, badges: ['gone', 'river', 'friend'], finished: false })
        .badges
    ).toEqual(['friend', 'river']);
    for (const bad of [undefined, null, 7, 'x', [], { node: 'toString', found: 'x' }]) {
      expect(restoreProgress(story, bad)).toEqual(freshProgress(story));
    }
  });
});
