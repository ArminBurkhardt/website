import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  blurOf,
  driftOf,
  focusAt,
  placeCells,
  reach,
  BLUR_MIN,
  BULGE,
  DRAG_MAX,
  FOCUS_PERIOD,
  FRINGE,
  type Box,
  type Cell,
} from './geometry';

// Kicker, name, positioning and scroll hint, as laid out at each size.
const desktop: Box[] = [
  { left: 164, top: 366, right: 505, bottom: 382 },
  { left: 158, top: 402, right: 1192, bottom: 537 },
  { left: 164, top: 573, right: 1048, bottom: 645 },
  { left: 164, top: 822, right: 241, bottom: 844 },
];
const laptop: Box[] = [
  { left: 84, top: 270, right: 425, bottom: 285 },
  { left: 79, top: 305, right: 1045, bottom: 432 },
  { left: 84, top: 468, right: 968, bottom: 539 },
  { left: 84, top: 642, right: 161, bottom: 664 },
];
const phone: Box[] = [
  { left: 20, top: 340, right: 358, bottom: 356 },
  { left: 18, top: 376, right: 234, bottom: 473 },
  { left: 20, top: 497, right: 370, bottom: 608 },
  { left: 20, top: 766, right: 97, bottom: 788 },
];
const tablet: Box[] = [
  { left: 38, top: 479, right: 377, bottom: 495 },
  { left: 35, top: 515, right: 614, bottom: 591 },
  { left: 38, top: 615, right: 718, bottom: 670 },
  { left: 38, top: 946, right: 115, bottom: 968 },
];

function distance(x: number, y: number, box: Box) {
  return Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
}

/** At every moment of the drift and the focus pull, no trace of a cell reaches a text box. */
function clears(cells: Cell[], boxes: Box[]) {
  for (let t = 0; t < 900; t += 1.7) {
    const focus = focusAt(t);
    for (const cell of cells) {
      const drift = driftOf(cell, t);
      // The pointer may have dragged it as far as it gives, in any direction.
      const extent = cell.r * BULGE + blurOf(cell, focus) + FRINGE * cell.scale + cell.give;
      assert.ok(extent <= reach(cell) + 1e-6);
      for (const box of boxes) {
        if (distance(cell.cx + drift.x, cell.cy + drift.y, box) < extent) return false;
      }
    }
  }
  return true;
}

test('a desktop hero holds six cells of different sizes in its right part', () => {
  const cells = placeCells(1440, 900, desktop).filter((cell) => cell.cx > 1440 * 0.5);
  assert.equal(cells.length, 6);
  for (const cell of cells) assert.ok(cell.cx - cell.r > 1440 * 0.4);
  const radii = cells.map((cell) => cell.r).sort((a, b) => a - b);
  assert.ok(radii[5]! > radii[0]! * 4);
});

test('a few far cells lie in the upper left corner, above the kicker', () => {
  const all = placeCells(1440, 900, desktop);
  const corner = all.filter((cell) => cell.cx < 1440 * 0.5);
  assert.equal(corner.length, 3);
  for (const cell of corner) {
    assert.ok(cell.cx + cell.r < 1440 * 0.46);
    assert.ok(cell.cy < 366);
    // None of them ever comes near focus.
    assert.ok(cell.depth < -0.5 || cell.depth > 1.4);
  }
  assert.ok(clears(all, desktop));
  for (const [width, height, boxes] of [
    [390, 844, phone],
    [768, 1024, tablet],
  ] as const) {
    const narrow = placeCells(width, height, boxes).filter((cell) => cell.cx < width * 0.3);
    assert.ok(narrow.length >= 1);
    assert.ok(narrow.every((cell) => cell.depth !== 0 && cell.depth !== 1));
  }
});

test('nothing sits under the header or on the section marker', () => {
  for (const [width, height, boxes] of [
    [1440, 900, desktop],
    [768, 1024, tablet],
    [390, 844, phone],
  ] as const) {
    for (const cell of placeCells(width, height, boxes)) {
      assert.ok(cell.cy - reach(cell) >= 56 + 14);
      assert.ok(cell.cy + reach(cell) <= height - 64);
    }
  }
});

test('the cells spread out instead of lying on top of one another', () => {
  const cells = placeCells(1440, 900, desktop).filter((cell) => cell.cx > 1440 * 0.5);
  cells.forEach((a, i) => {
    for (const b of cells.slice(i + 1)) {
      assert.ok(Math.hypot(a.cx - b.cx, a.cy - b.cy) >= 0.85 * (a.r + b.r) - 1e-6);
    }
  });
  // They are spread over the height of the hero, above and below the name.
  assert.ok(cells.some((cell) => cell.cy < 402));
  assert.ok(cells.some((cell) => cell.cy > 537));
});

test('at most one cell is near focus, and the others never come close', () => {
  const cells = placeCells(1440, 900, desktop);
  for (let t = 0; t < FOCUS_PERIOD; t += 0.5) {
    const focus = focusAt(t);
    const blurs = cells.map((cell) => blurOf(cell, focus) / cell.scale);
    assert.ok(blurs.filter((blur) => blur < BLUR_MIN * 2).length <= 1);
    cells.forEach((cell, index) => {
      if (cell.depth !== 0 && cell.depth !== 1) assert.ok(blurs[index]! > BLUR_MIN * 2.5);
    });
  }
});

test('the focus rests on one cell, travels to the other and comes back', () => {
  assert.equal(focusAt(0), 1);
  assert.equal(focusAt(FOCUS_PERIOD / 2), 0);
  assert.equal(focusAt(FOCUS_PERIOD), 1);
  assert.equal(focusAt(4), 1);
  let last = 1;
  for (let t = 0; t <= FOCUS_PERIOD / 2; t += 0.25) {
    const focus = focusAt(t);
    assert.ok(focus <= last && focus >= 0);
    // It is a pull, not a cut.
    assert.ok(last - focus < 0.03);
    last = focus;
  }
});

test('the cycle starts on the smaller, lower of the two cells the focus visits', () => {
  for (const [width, height, boxes] of [
    [1440, 900, desktop],
    [1280, 720, laptop],
    [768, 1024, tablet],
    [390, 844, phone],
  ] as const) {
    const cells = placeCells(width, height, boxes);
    const first = cells.find((cell) => cell.depth === focusAt(0))!;
    const second = cells.find((cell) => cell.depth === focusAt(FOCUS_PERIOD / 2))!;
    assert.ok(first.r < second.r);
    assert.ok(first.cy > second.cy);
  }
});

test('the near cells give most to the pointer and the far ones little', () => {
  const cells = placeCells(1440, 900, desktop);
  for (const cell of cells) {
    if (cell.depth === 0 || cell.depth === 1) assert.equal(cell.give, DRAG_MAX);
    else assert.ok(cell.give > 3 && cell.give < 10);
  }
});

test('the drift is slow and small', () => {
  const cell = placeCells(1440, 900, desktop)[0]!;
  for (let t = 0; t < 600; t += 1) {
    const a = driftOf(cell, t);
    const b = driftOf(cell, t + 1);
    assert.ok(Math.hypot(a.x, a.y) <= 9);
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.6);
  }
});

test('on a phone and a tablet the cells stay above and beside the text', () => {
  for (const [width, height, boxes] of [
    [390, 844, phone],
    [768, 1024, tablet],
  ] as const) {
    const cells = placeCells(width, height, boxes);
    assert.ok(cells.length >= 3 && cells.length <= 7);
    assert.ok(cells.every((cell) => cell.scale <= 1 && cell.cy < boxes[1]!.bottom));
    // Both cells the focus visits lie in the right part, among the colour.
    const focal = cells.filter((cell) => cell.depth === 0 || cell.depth === 1);
    assert.equal(focal.length, 2);
    assert.ok(focal.every((cell) => cell.cx > width * 0.4));
    assert.ok(clears(cells, boxes));
  }
});

test('with no room above the text there are no cells', () => {
  const squeezed: Box[] = [
    { left: 42, top: 143, right: 500, bottom: 158 },
    { left: 39, top: 178, right: 802, bottom: 262 },
  ];
  assert.deepEqual(placeCells(844, 390, squeezed), []);
});
