import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeCell, type Box } from './geometry';

const desktop: Box[] = [
  { left: 164, top: 366, right: 505, bottom: 382 },
  { left: 158, top: 392, right: 1192, bottom: 512 },
  { left: 164, top: 570, right: 1040, bottom: 642 },
];
const phone: Box[] = [
  { left: 20, top: 340, right: 358, bottom: 356 },
  { left: 18, top: 368, right: 234, bottom: 470 },
  { left: 20, top: 492, right: 362, bottom: 606 },
];

function clears(cell: NonNullable<ReturnType<typeof placeCell>>, boxes: Box[]) {
  // Every corner and edge midpoint of every box lies outside the ellipse.
  return boxes.every((box) =>
    [box.left, (box.left + box.right) / 2, box.right].every((x) =>
      [box.top, box.bottom].every(
        (y) => ((x - cell.cx) / cell.rx) ** 2 + ((y - cell.cy) / cell.ry) ** 2 > 1,
      ),
    ),
  );
}

test('the cell sits in the upper right, above the name', () => {
  const cell = placeCell(1440, 900, desktop);
  assert.ok(cell);
  assert.ok(cell.cx > 1440 * 0.6);
  assert.ok(cell.cy + cell.ry < 392);
  assert.ok(clears(cell, desktop));
});

test('the cell passes beside a short line of text and stops above a wide one', () => {
  const cell = placeCell(1440, 900, desktop);
  assert.ok(cell);
  // The kicker ends left of the cell, so the cell may reach below its top edge.
  assert.ok(cell.cy + cell.ry > 366 - 34);
});

test('on a phone the cell is cropped by the right edge and stays above the text', () => {
  const cell = placeCell(390, 844, phone);
  assert.ok(cell);
  assert.ok(cell.cx + cell.rx > 390);
  assert.ok(cell.cx - cell.rx > 0);
  assert.ok(cell.cy + cell.ry < 340);
  assert.ok(clears(cell, phone));
  assert.ok(cell.glow < 1);
});

test('a cell that ends exactly on its floor is kept', () => {
  const tablet: Box[] = [
    { left: 37, top: 411, right: 703, bottom: 427 },
    { left: 34, top: 447, right: 703, bottom: 520 },
  ];
  for (const width of [725, 740, 768, 1000]) assert.ok(placeCell(width, 900, tablet));
});

test('with no room above the text there is no cell', () => {
  const squeezed: Box[] = [{ left: 20, top: 96, right: 800, bottom: 180 }];
  assert.equal(placeCell(844, 390, squeezed), null);
});

test('without text the cell is capped, not as tall as the hero', () => {
  const cell = placeCell(1920, 1080, []);
  assert.ok(cell);
  assert.ok(cell.ry <= 250);
});
