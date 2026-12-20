/**
 * The pointer does not move a cell; it stirs the fluid the cell lies in. A stroke past a
 * cell gives it a push in the stroke's direction, and a damped spring brings it back to its
 * drift path. Everything here is plain arithmetic, so it can be tested without a browser.
 */
export type Drag = { x: number; y: number; vx: number; vy: number };

/** Angular frequency of the spring, per second, and its damping ratio: it settles in about 2 s. */
const OMEGA = 2.4;
const DAMPING = 0.72;
/** Part of the pointer's travel that becomes speed of the cell, per second. */
const GAIN = 0.5;
/** A push peaks at about this part of its speed, in seconds; used to cap the speed. */
const PEAK = 0.19;
/** The push reaches this far beyond the cell's radius, in CSS px at full scale. */
const NEAR = 70;

export const atRest = (): Drag => ({ x: 0, y: 0, vx: 0, vy: 0 });

/**
 * Pushes `drag` by a pointer stroke of `dx`, `dy` that ended `distance` px from the centre
 * of a cell of radius `r`. `give` is the farthest the cell may be dragged, and `full` what
 * a cell in focus gives: a far cell is pushed less by the same stroke.
 */
export function push(
  drag: Drag,
  dx: number,
  dy: number,
  distance: number,
  r: number,
  give: number,
  full: number,
) {
  const reachOut = r + (NEAR * full) / 14;
  if (distance >= reachOut || give <= 0) return;
  const x = Math.min(1, Math.max(0, (reachOut - distance) / (reachOut - r * 0.9)));
  const near = x * x * (3 - 2 * x);
  const part = (GAIN * near * give) / full;
  drag.vx += dx * part;
  drag.vy += dy * part;
  const limit = give / PEAK;
  const speed = Math.hypot(drag.vx, drag.vy);
  if (speed > limit) {
    drag.vx *= limit / speed;
    drag.vy *= limit / speed;
  }
}

/** Advances the spring by `dt` seconds and keeps the cell within `give`. */
export function settle(drag: Drag, dt: number, give: number) {
  const step = Math.min(dt, 0.05);
  drag.vx += (-OMEGA * OMEGA * drag.x - 2 * DAMPING * OMEGA * drag.vx) * step;
  drag.vy += (-OMEGA * OMEGA * drag.y - 2 * DAMPING * OMEGA * drag.vy) * step;
  drag.x += drag.vx * step;
  drag.y += drag.vy * step;
  const far = Math.hypot(drag.x, drag.y);
  if (far > give) {
    drag.x *= give / far;
    drag.y *= give / far;
  }
  if (far < 0.02 && Math.hypot(drag.vx, drag.vy) < 0.02) {
    drag.x = drag.y = drag.vx = drag.vy = 0;
  }
}

export const isDragged = (drag: Drag) => Math.hypot(drag.x, drag.y) > 0.5;
