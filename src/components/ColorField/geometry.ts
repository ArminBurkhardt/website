export type Box = { left: number; top: number; right: number; bottom: number };

/**
 * One cell of the field. `depth` is where it lies along the lens axis: the focal plane
 * travels between 0 and 1, so only a cell at one of those two depths ever comes into focus.
 */
export type Cell = {
  cx: number;
  cy: number;
  r: number;
  depth: number;
  /** 1 on a desktop, smaller on a phone; scales blur, drift and line widths. */
  scale: number;
  /** Sets the outline, the place of the nucleus and the drift, so no two cells are alike. */
  seed: number;
  /** How much ink the cell carries. */
  weight: number;
  /** How far the pointer can drag it, in CSS px: the near cells give most. */
  give: number;
};

type Slot = {
  x: number;
  y: number;
  r: number;
  min: number;
  depth: number;
  weight: number;
  /** The cells of the upper left corner keep to the left, all others to the right. */
  left?: boolean;
};

/** The header is this tall, in CSS px. */
const HEADER = 56;
/** Clear air under the header, so nothing sits cramped against it. */
const HEADER_GAP = 44;
/** The section marker floats in the lower right corner; the cells end above it. */
const MARKER = 64;
/** Below this width the text runs the full width of the hero. */
const NARROW = 1000;
const MIN_CELLS = 3;

/** Blur radius of a cell in focus, and what one unit of depth away from the focal plane adds. */
export const BLUR_MIN = 5.5;
export const BLUR_PER_DEPTH = 21;
/** The farthest a cell wanders from its place, in CSS px at full scale. */
const DRIFT = 9;
/** The glow of the membrane ends this far outside the blurred edge. */
export const FRINGE = 8;
/** The outline of a cell bulges at most this far beyond its radius. */
export const BULGE = 1.12;
/** The farthest the pointer can drag a cell in focus, in CSS px at full scale. */
export const DRAG_MAX = 14;
/** One full pull of the focus, there and back, in seconds. */
export const FOCUS_PERIOD = 64;

/**
 * Where the cells would lie if nothing were in the way: `x` and `y` in parts of the hero,
 * radii in CSS px at full scale. The first and the third are the two the focus moves
 * between, and it starts on the third, the smaller and lower one. The others lie well in
 * front of or behind both and stay discs of light. The last ones lie in the upper left
 * corner, on plain ground, and all of them are far away.
 */
const WIDE: Slot[] = [
  { x: 0.755, y: 0.27, r: 104, min: 46, depth: 0, weight: 1 },
  { x: 0.96, y: 0.68, r: 176, min: 80, depth: 1.85, weight: 1 },
  { x: 0.8, y: 0.8, r: 56, min: 34, depth: 1, weight: 1 },
  { x: 0.6, y: 0.2, r: 30, min: 16, depth: -0.85, weight: 0.85 },
  { x: 0.93, y: 0.2, r: 22, min: 12, depth: 1.75, weight: 0.9 },
  { x: 0.7, y: 0.84, r: 26, min: 14, depth: -0.55, weight: 0.85 },
  { x: 0.0, y: 0.31, r: 96, min: 40, depth: 1.9, weight: 0.8, left: true },
  { x: 0.2, y: 0.21, r: 40, min: 18, depth: 1.8, weight: 0.8, left: true },
  { x: 0.36, y: 0.3, r: 22, min: 12, depth: -0.8, weight: 0.8, left: true },
];

const TALL: Slot[] = [
  { x: 0.66, y: 0.21, r: 104, min: 50, depth: 0, weight: 1 },
  { x: 1.0, y: 0.33, r: 150, min: 60, depth: 1.85, weight: 1 },
  { x: 0.5, y: 0.33, r: 44, min: 22, depth: 1, weight: 1 },
  { x: 0.9, y: 0.13, r: 22, min: 12, depth: 1.75, weight: 0.9 },
  { x: 0.42, y: 0.14, r: 26, min: 14, depth: -0.7, weight: 0.85 },
  { x: 0.02, y: 0.25, r: 64, min: 26, depth: 1.9, weight: 0.8, left: true },
  { x: 0.2, y: 0.17, r: 20, min: 11, depth: -0.8, weight: 0.8, left: true },
];

/** Position of the focal plane at `t` seconds: it rests at 1, travels to 0, rests, and returns. */
export function focusAt(t: number) {
  const u = (((t / FOCUS_PERIOD) % 1) + 1) % 1;
  const there = 1 - Math.abs(2 * u - 1);
  const x = Math.min(1, Math.max(0, (there - 0.2) / 0.6));
  return 1 - x * x * x * (x * (x * 6 - 15) + 10);
}

/** Blur radius of `cell`, in CSS px, with the focal plane at `focus`. */
export function blurOf(cell: Pick<Cell, 'depth' | 'scale'>, focus: number) {
  return cell.scale * (BLUR_MIN + BLUR_PER_DEPTH * Math.abs(cell.depth - focus));
}

/** How far `cell` has wandered from its place at `t` seconds. Every cell keeps its own time. */
export function driftOf(cell: Pick<Cell, 'seed' | 'scale'>, t: number) {
  const a = DRIFT * cell.scale * 0.7;
  const s = cell.seed;
  return {
    x: a * Math.sin(t * (0.05 + 0.011 * Math.sin(s * 3.1)) + s * 2.4),
    y: a * Math.cos(t * (0.041 + 0.009 * Math.cos(s * 1.7)) + s * 4.1),
  };
}

/** How far the pointer can drag a cell at `depth`: the farther from both focal planes, the less. */
function giveOf(depth: number, scale: number) {
  const away = Math.max(0, -depth, depth - 1);
  return (DRAG_MAX * scale) / (1 + 1.4 * away);
}

/** What a cell needs around its radius at its most blurred: blur, drift, drag and glow. */
function margin(depth: number, scale: number) {
  const blur = Math.max(blurOf({ depth, scale }, 0), blurOf({ depth, scale }, 1));
  return blur + (DRIFT + FRINGE) * scale + giveOf(depth, scale);
}

/** The farthest from its centre that `cell` ever leaves a trace. */
export function reach(cell: Cell) {
  return cell.r * BULGE + margin(cell.depth, cell.scale);
}

function distanceToBox(x: number, y: number, box: Box) {
  const dx = Math.max(box.left - x, 0, x - box.right);
  const dy = Math.max(box.top - y, 0, y - box.bottom);
  return Math.hypot(dx, dy);
}

/**
 * Lays a small field of cells in the right part of the hero: above the name, beside its end
 * and below it, and on a phone or a tablet above the text only. A few far ones lie in the
 * upper left corner. Each cell is moved from its slot and shrunk until, at its most blurred,
 * farthest adrift and dragged as far as it gives, it still clears the header
 * and every text box grown by a little; a cell that would shrink to a speck is left out.
 * Returns an empty list when the first cell or fewer than three find room.
 */
export function placeCells(width: number, height: number, boxes: Box[]): Cell[] {
  const scale = Math.min(1, Math.max(0.62, Math.min(width, height) / 860));
  const narrow = width < NARROW;
  const pad = 10 * scale;
  const ceiling = HEADER + HEADER_GAP * scale;
  const textTop = Math.min(height, ...boxes.map((box) => box.top));
  const floor = narrow ? Math.max(...boxes.slice(0, 2).map((box) => box.bottom), textTop) : height - MARKER;
  const leftEdge = narrow ? 0 : width * 0.4;
  const rightEdge = narrow ? width * 0.5 : width * 0.46;
  const step = Math.min(width, height) * 0.035;
  const cells: Cell[] = [];

  (narrow ? TALL : WIDE).forEach((slot, index) => {
    const around = margin(slot.depth, scale);
    const wanted = slot.r * scale;
    let best: { cx: number; cy: number; r: number; score: number } | null = null;
    for (let i = -5; i <= 5; i += 1) {
      for (let j = -5; j <= 5; j += 1) {
        const cx = Math.max(Math.min(slot.x * width + i * step, width * 1.03), width * -0.03);
        const cy = slot.y * height + j * step;
        const side = slot.left ? rightEdge - cx : cx - leftEdge;
        // The air under the header is for looks only, so a dragged cell may enter it.
        let room = Math.min(cy - ceiling + giveOf(slot.depth, scale), floor - cy, side);
        for (const box of boxes) room = Math.min(room, distanceToBox(cx, cy, box) - pad);
        let r = (room - around) / BULGE;
        // Cells may lean on each other, but not lie on top of one another.
        for (const other of cells) {
          r = Math.min(r, Math.hypot(cx - other.cx, cy - other.cy) / 0.85 - other.r);
        }
        r = Math.min(r, wanted);
        if (r < slot.min * scale) continue;
        const score = r - 0.22 * Math.hypot(i, j) * step;
        if (!best || score > best.score) best = { cx, cy, r, score };
      }
    }
    if (best) {
      cells.push({
        cx: best.cx,
        cy: best.cy,
        r: best.r,
        depth: slot.depth,
        scale,
        seed: 1.3 + index * 2.37,
        weight: slot.weight,
        give: giveOf(slot.depth, scale),
      });
    }
  });

  // Without its first cell the field is a few specks, and the hero does better without them.
  const anchored = cells.some((cell) => cell.depth === 0);
  return anchored && cells.length >= MIN_CELLS ? cells : [];
}
