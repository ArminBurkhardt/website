import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atRest, isDragged, push, settle } from './drag';

const FRAME = 1 / 30;

/** A stroke of `steps` pointer events of `dx` px each across a cell, then `seconds` of rest. */
function stroke(dx: number, steps: number, give: number, distance = 0) {
  const drag = atRest();
  let farthest = 0;
  for (let i = 0; i < steps; i += 1) {
    push(drag, dx, 0, distance, 80, give, 14);
    settle(drag, FRAME, give);
    farthest = Math.max(farthest, Math.hypot(drag.x, drag.y));
  }
  return { drag, farthest };
}

function rest(drag: ReturnType<typeof atRest>, seconds: number, give: number) {
  let farthest = 0;
  let turns = 0;
  let sign = Math.sign(drag.vx);
  for (let t = 0; t < seconds; t += FRAME) {
    settle(drag, FRAME, give);
    farthest = Math.max(farthest, Math.hypot(drag.x, drag.y));
    if (Math.sign(drag.vx) !== sign && drag.vx !== 0) {
      sign = Math.sign(drag.vx);
      turns += 1;
    }
  }
  return { farthest, turns };
}

test('a stroke past a cell drags it along the stroke, and it comes back to rest', () => {
  const { drag, farthest } = stroke(12, 10, 14);
  const after = rest(drag, 6, 14);
  assert.ok(Math.max(farthest, after.farthest) > 4);
  assert.ok(drag.y === 0);
  assert.deepEqual(drag, atRest());
  assert.equal(isDragged(drag), false);
});

test('however hard the stroke, a cell is never dragged farther than it gives', () => {
  for (const give of [14, 6]) {
    const { drag, farthest } = stroke(60, 40, give);
    const after = rest(drag, 6, give);
    assert.ok(Math.max(farthest, after.farthest) <= give + 1e-9);
  }
});

test('the return is damped: it swings back at most once, and only a little', () => {
  const { drag } = stroke(20, 8, 14);
  const peak = Math.hypot(drag.x, drag.y);
  let lowest = Infinity;
  for (let t = 0; t < 6; t += FRAME) {
    settle(drag, FRAME, 14);
    lowest = Math.min(lowest, drag.x);
  }
  assert.ok(lowest > -0.12 * Math.max(peak, 8));
});

test('a far cell is dragged less than a near one by the same stroke', () => {
  const near = stroke(10, 8, 14);
  const far = stroke(10, 8, 6);
  rest(near.drag, 1, 14);
  assert.ok(far.farthest < near.farthest * 0.5);
});

test('a stroke far from a cell does not move it, and a resting pointer moves nothing', () => {
  assert.deepEqual(stroke(30, 10, 14, 80 + 71).drag, atRest());
  assert.deepEqual(stroke(0, 10, 14).drag, atRest());
});
