export type Box = { left: number; top: number; right: number; bottom: number };
export type Cell = { cx: number; cy: number; rx: number; ry: number; glow: number };

/** The header is this tall, in CSS px; the cell keeps clear of it. */
const HEADER = 56;
/** The cell is a little wider than it is tall. */
const ASPECT = 1.2;
/** Below this vertical radius the cell is a speck, and the hero does better without it. */
const MIN_RADIUS = 60;

/**
 * Places the cell in the upper right of the hero, where the colour field is densest. It
 * sits above the text: as tall as the room between the header and the first line of text
 * that reaches under it allows, never touching a text box grown by `pad`. On a phone it is
 * pushed part of the way off the right edge. Returns null when there is no room for it.
 */
export function placeCell(width: number, height: number, boxes: Box[]): Cell | null {
  const glow = Math.min(1, Math.max(0.62, Math.min(width, height) / 860));
  const pad = 30 * glow;
  const top = HEADER + 26 * glow;
  const largest = Math.min(250, Math.min(width, height) * 0.27);
  const centre = (rx: number) => (width < 720 ? width - rx * 0.66 : width * 0.8);

  // Try the lowest floor first: the hero itself, then the top of each text box.
  const floors = [height * 0.72, ...boxes.map((box) => box.top - pad)].sort((a, b) => b - a);
  for (const floor of floors) {
    const ry = Math.min(largest, (floor - top) / 2);
    if (ry < MIN_RADIUS) break;
    const rx = ry * ASPECT;
    const cx = centre(rx);
    const cy = top + ry;
    const clear = boxes.every(
      (box) => box.top - pad >= cy + ry || box.right + pad <= cx - rx || box.left - pad >= cx + rx,
    );
    if (clear) return { cx, cy, rx, ry, glow };
  }
  return null;
}
