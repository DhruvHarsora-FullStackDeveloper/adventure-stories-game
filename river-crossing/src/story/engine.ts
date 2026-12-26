import type { PatternPuzzle, Scene, StoneSymbol, StoryNode } from './types';

export function exitTargets(node: StoryNode): string[] {
  switch (node.exit.kind) {
    case 'end':
      return [];
    case 'choice':
      return node.exit.options.map((o) => o.to);
    default:
      return [node.exit.to];
  }
}

/**
 * Checks a scene for mistakes a child would get stuck on. Returns readable
 * problems; an empty list means every path through the scene can finish.
 */
export function validateScene(scene: Scene): string[] {
  const problems: string[] = [];
  const has = (table: object, key: string) => Object.hasOwn(table, key);
  const need = (table: object, key: string, what: string) => {
    if (!has(table, key)) problems.push(`${what} "${key}" does not exist`);
  };

  need(scene.nodes, scene.start, 'start node');
  for (const extra of scene.extras) need(scene.lines, extra.line, 'extra: line');
  for (const [id, route] of Object.entries(scene.routes)) {
    need(scene.places, route.end, `route ${id}: place`);
  }

  for (const [id, node] of Object.entries(scene.nodes)) {
    need(scene.places, node.place, `${id}: place`);
    if (node.discovery && !scene.discoveries.some((d) => d.id === node.discovery)) {
      problems.push(`${id}: discovery "${node.discovery}" does not exist`);
    }
    for (const step of node.steps) {
      if (step.do === 'say') need(scene.lines, step.line, `${id}: line`);
      if (step.do === 'move') need(scene.routes, step.route, `${id}: route`);
      if (step.do === 'camera') need(scene.shots, step.shot, `${id}: shot`);
    }
    for (const to of exitTargets(node)) need(scene.nodes, to, `${id}: next node`);

    const { exit } = node;
    if ('nudge' in exit) need(scene.lines, exit.nudge, `${id}: nudge line`);
    if (exit.kind === 'choice' && exit.options.length < 2) {
      problems.push(`${id}: a choice needs at least two options`);
    }
    if (exit.kind === 'puzzle') {
      const { sequence, given, tray, lines } = exit.puzzle;
      need(scene.lines, lines.hint, `${id}: hint line`);
      need(scene.lines, lines.next, `${id}: next line`);
      if (given >= sequence.length) problems.push(`${id}: puzzle has nothing to solve`);
      for (const symbol of sequence.slice(given)) {
        if (!tray.includes(symbol)) problems.push(`${id}: "${symbol}" is missing from the tray`);
      }
    }
  }

  // Walk backwards from the endings: any node not reached is a dead end.
  const canFinish = new Set(
    Object.keys(scene.nodes).filter((id) => scene.nodes[id].exit.kind === 'end'),
  );
  for (let grew = true; grew; ) {
    grew = false;
    for (const [id, node] of Object.entries(scene.nodes)) {
      if (!canFinish.has(id) && exitTargets(node).some((to) => canFinish.has(to))) {
        canFinish.add(id);
        grew = true;
      }
    }
  }
  for (const id of Object.keys(scene.nodes)) {
    if (!canFinish.has(id)) problems.push(`${id}: can never reach an ending`);
  }
  return problems;
}

export type PuzzleState = { placed: number; misses: number };

export const startPuzzle = (puzzle: PatternPuzzle): PuzzleState => ({
  placed: puzzle.given,
  misses: 0,
});

/** A wrong stone never loses progress; it only counts towards showing a hint. */
export function placeStone(
  puzzle: PatternPuzzle,
  state: PuzzleState,
  symbol: StoneSymbol,
): { state: PuzzleState; result: 'wrong' | 'right' | 'solved' } {
  if (puzzle.sequence[state.placed] !== symbol) {
    return { state: { ...state, misses: state.misses + 1 }, result: 'wrong' };
  }
  const placed = state.placed + 1;
  return {
    state: { placed, misses: 0 },
    result: placed === puzzle.sequence.length ? 'solved' : 'right',
  };
}

export type Progress = {
  /** Node to resume from. */
  node: string;
  found: string[];
  muted: boolean;
  subtitles: boolean;
};

export const freshProgress = (scene: Scene): Progress => ({
  node: scene.start,
  found: [],
  muted: false,
  subtitles: true,
});

/** Saved data can be old or damaged; keep whatever is still valid. */
export function restoreProgress(scene: Scene, json: string | null): Progress {
  const fresh = freshProgress(scene);
  let saved: Partial<Progress> | null = null;
  try {
    saved = json ? JSON.parse(json) : null;
  } catch {
    return fresh;
  }
  if (!saved || typeof saved !== 'object') return fresh;
  const known = scene.discoveries.map((d) => d.id);
  return {
    node:
      typeof saved.node === 'string' && Object.hasOwn(scene.nodes, saved.node)
        ? saved.node
        : fresh.node,
    found: Array.isArray(saved.found) ? known.filter((id) => saved.found!.includes(id)) : [],
    muted: saved.muted === true,
    subtitles: saved.subtitles !== false,
  };
}
