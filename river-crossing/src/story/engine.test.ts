import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  exitTargets,
  freshProgress,
  placeStone,
  restoreProgress,
  startPuzzle,
  validateScene,
} from './engine.ts';
import { riverCrossing as scene } from './riverCrossing.ts';

test('river crossing has no broken references or dead ends', () => {
  assert.deepEqual(validateScene(scene), []);
});

test('both choices rejoin the main story', () => {
  const ends = exitTargets(scene.nodes.choose).map((id) => {
    while (scene.nodes[id].exit.kind !== 'end') id = exitTargets(scene.nodes[id])[0];
    return id;
  });
  assert.deepEqual(ends, ['across', 'across']);
});

test('validateScene catches missing nodes and loops with no way out', () => {
  const broken = structuredClone(scene);
  broken.nodes.bridge.exit = { kind: 'next', to: 'nowhere' };
  broken.nodes.stones.exit = { kind: 'next', to: 'stones' };
  const problems = validateScene(broken).join('\n');
  assert.match(problems, /bridge: next node "nowhere"/);
  assert.match(problems, /bridge: can never reach an ending/);
  assert.match(problems, /stones: can never reach an ending/);
});

test('pattern puzzle: wrong stones keep progress, right stones solve it', () => {
  const { exit } = scene.nodes.stones;
  assert.ok(exit.kind === 'puzzle');
  const { puzzle } = exit;
  let turn = placeStone(puzzle, startPuzzle(puzzle), 'heart');
  assert.equal(turn.result, 'wrong');
  assert.deepEqual(turn.state, { placed: 3, misses: 1 });
  turn = placeStone(puzzle, turn.state, 'moon');
  assert.equal(turn.result, 'right');
  turn = placeStone(puzzle, turn.state, 'moon');
  assert.deepEqual(turn, { state: { placed: 4, misses: 1 }, result: 'wrong' });
  turn = placeStone(puzzle, turn.state, 'sun');
  assert.equal(turn.result, 'solved');
});

test('saved progress survives, damaged progress falls back safely', () => {
  const fresh = freshProgress(scene);
  const saved = { node: 'turtleTalk', found: ['turtle'], muted: true, subtitles: false };
  assert.deepEqual(restoreProgress(scene, JSON.stringify(saved)), saved);
  for (const bad of [null, '', '{oops', 'null', '7', '{"node":"toString","found":"x"}']) {
    assert.deepEqual(restoreProgress(scene, bad), fresh);
  }
});
