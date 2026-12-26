import type { Board, BoardState, Progress, Story, StoryNode } from './StoryTypes';

/**
 * Every node a node can lead to.
 * @param {StoryNode} node - The node to look at.
 * @returns {string[]} The ids of the following nodes.
 */
export function exitTargets(node: StoryNode): string[] {
  switch (node.exit.kind) {
    case 'end':
      return [];
    case 'choice':
      return node.exit.options.flatMap((o) => o.to ?? []);
    default:
      return [node.exit.to];
  }
}

/** The things to tap one after the other in this node, if there are any. */
export const itemsOf = ({ exit }: StoryNode) =>
  exit.kind === 'find' || exit.kind === 'order' ? exit.items : [];

/** Props in view when a node is over, besides the ones that always are. */
const shownAfter = (story: Story, node: StoryNode): string[] => {
  const shown = new Set(node.shown);
  for (const step of node.steps) {
    if (step.do === 'show') shown.add(step.prop);
    if (step.do === 'hide') shown.delete(step.prop);
  }
  for (const { shows, hides } of itemsOf(node)) {
    if (shows) shown.add(shows);
    if (hides) shown.delete(hides);
  }
  const props = story.scenes[node.scene]?.props ?? {};
  return [...shown].filter((id) => !props[id]?.always).sort();
};

/** Where the characters stand when a node's steps are over. */
const placeAfter = (story: Story, node: StoryNode): string =>
  node.steps.reduce(
    (place, step) =>
      step.do === 'move' ? (story.scenes[node.scene]?.routes[step.route]?.end ?? place) : place,
    node.place
  );

/**
 * Checks a story for mistakes a child would get stuck on or notice.
 * @param {Story} story - The story to check.
 * @returns {string[]} Readable problems. An empty list means every path can finish.
 */
export function validateStory(story: Story): string[] {
  const problems: string[] = [];
  const need = (table: object | undefined, key: string, what: string) => {
    if (!table || !Object.hasOwn(table, key)) problems.push(`${what} "${key}" does not exist`);
  };

  need(story.nodes, story.start, 'start node');
  const steps = Object.values(story.nodes).flatMap((node) => node.steps);
  for (const { id, from } of story.badges) {
    need(story.nodes, from, `badge ${id}: first node`);
    if (!steps.some((step) => step.do === 'celebrate' && step.badge === id)) {
      problems.push(`badge ${id}: can never be earned`);
    }
  }
  for (const [id, scene] of Object.entries(story.scenes)) {
    for (const extra of scene.extras ?? []) {
      need(story.lines, extra.line, `${id}: extra line`);
      need(scene.targets, extra.target, `${id}: extra target`);
    }
    for (const [name, route] of Object.entries(scene.routes)) {
      need(scene.places, route.end, `${id}: route ${name}: place`);
    }
    if (scene.board) need(scene.boards, scene.board, `${id}: board`);
    for (const [name, board] of Object.entries(scene.boards ?? {})) {
      const where = `${id}: board ${name}`;
      need(story.lines, board.lines.hint, `${where}: hint line`);
      if (board.on) need(scene.props, board.on, `${where}: prop`);
      if (board.slots.every((slot) => slot.given)) problems.push(`${where} has nothing to solve`);
      for (const slot of board.slots.filter((s) => !s.given)) {
        if (!board.tray.includes(slot.token)) {
          problems.push(`${where}: "${slot.token}" is missing from the tray`);
        }
      }
      for (const line of Object.values(board.lines.placed)) {
        need(story.lines, line, `${where}: placed line`);
      }
    }
  }

  for (const [id, node] of Object.entries(story.nodes)) {
    const scene = story.scenes[node.scene];
    need(story.scenes, node.scene, `${id}: scene`);
    if (!scene) continue;
    need(scene.places, node.place, `${id}: place`);
    for (const prop of [...(node.shown ?? []), ...(node.hidden ?? [])])
      need(scene.props, prop, `${id}: prop`);
    for (const board of node.built ?? []) need(scene.boards, board, `${id}: board`);
    if (node.discovery && !story.discoveries.includes(node.discovery)) {
      problems.push(`${id}: discovery "${node.discovery}" does not exist`);
    }
    for (const step of node.steps) {
      if (step.do === 'say') {
        need(story.lines, step.line, `${id}: line`);
        if (step.highlight) need(scene.targets, step.highlight, `${id}: highlight`);
      }
      if (step.do === 'celebrate') {
        if (step.line) need(story.lines, step.line, `${id}: line`);
        if (step.badge && !story.badges.some((badge) => badge.id === step.badge)) {
          problems.push(`${id}: badge "${step.badge}" does not exist`);
        }
      }
      if (step.do === 'move') need(scene.routes, step.route, `${id}: route`);
      if (step.do === 'camera') need(scene.shots, step.shot, `${id}: shot`);
      if ('prop' in step) need(scene.props, step.prop, `${id}: prop`);
    }
    const { exit } = node;
    if ('nudge' in exit) need(story.lines, exit.nudge, `${id}: nudge line`);
    if (exit.kind === 'tap') need(scene.targets, exit.target, `${id}: target`);
    if (exit.kind === 'order') need(story.lines, exit.hint, `${id}: hint line`);
    if (exit.kind === 'fill') {
      need(scene.boards, exit.board, `${id}: board`);
      const next = story.nodes[exit.to];
      if (next?.scene === node.scene && !next.built?.includes(exit.board)) {
        problems.push(`${id}: board ${exit.board} falls apart in ${exit.to}`);
      }
    }
    for (const { target, shows, hides } of itemsOf(node)) {
      need(scene.targets, target, `${id}: target`);
      if (shows) need(scene.props, shows, `${id}: prop`);
      if (hides) need(scene.props, hides, `${id}: prop`);
    }
    if (exit.kind === 'find') {
      const said = exit.count ?? exit.items.map(({ line }) => line ?? '');
      if (said.length !== exit.items.length) problems.push(`${id}: counts wrong`);
      for (const line of said) need(story.lines, line, `${id}: line`);
    }
    if (exit.kind === 'choice') {
      if (exit.options.length < 2) problems.push(`${id}: a choice needs at least two options`);
      for (const option of exit.options) {
        if (!option.to) need(story.lines, option.line ?? '', `${id}: ${option.target}: line`);
        if (!option.picture) need(scene.targets, option.target, `${id}: target`);
      }
    }
    // Inside one scene the picture must not jump from one node to the next.
    for (const to of exitTargets(node)) {
      need(story.nodes, to, `${id}: next node`);
      const next = story.nodes[to];
      if (!next || next.scene !== node.scene || to === story.start) continue;
      if (placeAfter(story, node) !== next.place) problems.push(`${id}: friends jump before ${to}`);
      if (shownAfter(story, node).join() !== [...(next.shown ?? [])].sort().join()) {
        problems.push(`${id}: props jump before ${to}`);
      }
    }
  }

  // Walk backwards from the endings: any node not reached is a dead end.
  const canFinish = new Set(
    Object.keys(story.nodes).filter((id) => story.nodes[id].exit.kind === 'end')
  );
  for (let grew = true; grew; ) {
    grew = false;
    for (const [id, node] of Object.entries(story.nodes)) {
      if (!canFinish.has(id) && exitTargets(node).some((to) => canFinish.has(to))) {
        canFinish.add(id);
        grew = true;
      }
    }
  }
  for (const id of Object.keys(story.nodes)) {
    if (!canFinish.has(id)) problems.push(`${id}: can never reach an ending`);
  }
  return problems;
}

/**
 * A board as the child first sees it, or already completed.
 * @param {Board} board - The board of a scene.
 * @param {boolean} solved - Whether every place is already filled.
 * @returns {BoardState} The state of the board.
 */
export const startBoard = (board: Board, solved = false): BoardState => ({
  filled: board.slots.map((slot) => solved || slot.given === true),
  misses: 0
});

/**
 * Offers a token for one place. A wrong one never loses progress; it only counts towards a hint.
 * @param {Board} board - The board of the scene.
 * @param {BoardState} state - What has been filled so far.
 * @param {string} token - The token the child chose.
 * @param {number} slot - The place it was offered to.
 * @returns {{ state: BoardState; result: 'wrong' | 'right' | 'solved' }} The new state.
 */
export function placeToken(
  board: Board,
  state: BoardState,
  token: string,
  slot: number
): { state: BoardState; result: 'wrong' | 'right' | 'solved' } {
  if (state.filled[slot] !== false || board.slots[slot].token !== token) {
    return { state: { ...state, misses: state.misses + 1 }, result: 'wrong' };
  }
  const filled = state.filled.map((was, i) => was || i === slot);
  return { state: { filled, misses: 0 }, result: filled.every(Boolean) ? 'solved' : 'right' };
}

/**
 * A new game.
 * @param {Story} story - The story to begin.
 * @returns {Progress} Progress at the very start.
 */
export const freshProgress = (story: Story): Progress => ({
  node: story.start,
  found: [],
  badges: [],
  finished: false
});

/**
 * Checks saved progress. Saved data can be old or damaged; whatever is still valid is kept.
 * @param {Story} story - The story it belongs to.
 * @param {unknown} saved - What was saved.
 * @returns {Progress} Progress that is safe to use.
 */
export function restoreProgress(story: Story, saved: unknown): Progress {
  const fresh = freshProgress(story);
  if (!saved || typeof saved !== 'object') return fresh;
  const { node, found, badges, finished } = saved as Partial<Record<keyof Progress, unknown>>;
  return {
    node: typeof node === 'string' && Object.hasOwn(story.nodes, node) ? node : fresh.node,
    found: Array.isArray(found) ? story.discoveries.filter((id) => found.includes(id)) : [],
    // Stories finished before there were badges for each part have earned them all.
    badges: story.badges
      .map(({ id }) => id)
      .filter((id) => (Array.isArray(badges) ? badges.includes(id) : finished === true)),
    finished: finished === true
  };
}
