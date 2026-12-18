import type { LatticeLayout } from './layout';
import { projectNode, type Motion, type Projected } from './scroll';

/** Never more than this many signals in flight - the diagram stays mostly at rest. */
export const MAX_PULSES = 3;
/** Edges per millisecond: about two seconds to cross from one layer to the next. */
export const PULSE_SPEED = 0.0005;
/** Length of the travelling wave, in edges. */
export const WAVE_LENGTH = 0.6;
/** Peak height of the wave, in css pixels, on an edge at least FULL_HEIGHT_SPAN wide. */
const WAVE_HEIGHT = 9;
/** Narrower edges run steep, where a tall wave would fold over itself - it shrinks to fit. */
const FULL_HEIGHT_SPAN = 260;

/**
 * One signal: the route the gates picked for it, and how far along that route its
 * leading edge has travelled, counted in edges (1.5 = halfway down the second edge).
 */
export type Pulse = { path: string[]; s: number; speed: number };

export type DrawOptions = {
  faint: string;
  accent: string;
  signal: string;
  opacity: number;
  highlight: Set<string>;
  dpr: number;
  motion: Motion;
};

/**
 * Routes a signal through the network the way a sparse router would: at every node one
 * outgoing edge wins, the rest stay silent. Returns a contiguous list of edge ids from the
 * first column to a terminal.
 */
export function routePath(layout: LatticeLayout, random: () => number): string[] {
  const starts = layout.nodes.filter((node) => node.column === 0);
  const path: string[] = [];
  let current = pick(starts, random)?.id;
  while (current !== undefined) {
    const from = current;
    const edge = pick(
      layout.edges.filter((candidate) => candidate.from === from),
      random,
    );
    if (!edge) break; // a terminal has no way onward
    path.push(edge.id);
    current = edge.to;
  }
  return path;
}

/** `path` overrides the random route - used to send signals down a hovered domain's path. */
export function spawnPulse(layout: LatticeLayout, random: () => number, path?: string[]): Pulse {
  return {
    path: path && path.length > 0 ? path : routePath(layout, random),
    s: 0,
    speed: PULSE_SPEED * (0.85 + random() * 0.3),
  };
}

/** A pulse is spent once its whole wave has run into the terminal. */
export function isSpent(pulse: Pulse) {
  return pulse.path.length === 0 || pulse.s - WAVE_LENGTH >= pulse.path.length;
}

export function advancePulses(pulses: Pulse[], delta: number): Pulse[] {
  return pulses
    .map((pulse) => ({ ...pulse, s: pulse.s + pulse.speed * delta }))
    .filter((pulse) => !isSpent(pulse))
    .slice(0, MAX_PULSES);
}

/**
 * The shape of an action potential, read from the leading edge (0) back to the tail (1):
 * a steep depolarisation to the peak, a slower repolarisation that undershoots the
 * baseline, then a calm recovery. Zero at both ends, so the wave joins the path cleanly.
 */
export function actionPotential(phase: number) {
  if (phase <= 0 || phase >= 1) return 0;
  if (phase < RISE) return smooth(phase / RISE);
  if (phase < FALL) return 1 - (1 + UNDERSHOOT) * smooth((phase - RISE) / (FALL - RISE));
  return -UNDERSHOOT * (1 - smooth((phase - FALL) / (1 - FALL)));
}

const RISE = 0.16;
const FALL = 0.5;
const UNDERSHOOT = 0.2;

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function pick<T>(items: T[], random: () => number): T | undefined {
  return items[Math.floor(random() * items.length) % Math.max(1, items.length)];
}

type Curve = { from: Projected; to: Projected; bend: number };

/** Point and upward unit normal on an edge - a cubic that leaves and arrives horizontally. */
function along({ from, to, bend }: Curve, t: number) {
  const u = 1 - t;
  const x1 = from.x + bend;
  const x2 = to.x - bend;
  const x = u * u * u * from.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * to.x;
  const y = u * u * u * from.y + 3 * u * u * t * from.y + 3 * u * t * t * to.y + t * t * t * to.y;
  const dx = 3 * u * u * (x1 - from.x) + 6 * u * t * (x2 - x1) + 3 * t * t * (to.x - x2);
  const dy = 6 * u * t * (to.y - from.y);
  const length = Math.hypot(dx, dy) || 1;
  return { x, y, nx: dy / length, ny: -dx / length };
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  layout: LatticeLayout,
  pulses: Pulse[],
  options: DrawOptions,
) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(options.dpr, options.dpr);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Project once per frame, in css pixels - the space the layout was built in. Every later
  // pass reads these positions, so edges and pulses cannot drift out of step with nodes.
  const cssWidth = width / options.dpr;
  const cssHeight = height / options.dpr;
  const byId = new Map(
    layout.nodes.map((node) => [node.id, projectNode(node, options.motion, cssWidth, cssHeight)]),
  );
  const curves = new Map<string, Curve>();
  for (const edge of layout.edges) {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (from && to) curves.set(edge.id, { from, to, bend: (to.x - from.x) * 0.5 });
  }

  // Pathways: hairlines, the hovered domain's route in the accent.
  for (const [id, curve] of curves) {
    const lit = options.highlight.has(id);
    const depth = (curve.from.depth + curve.to.depth) / 2;
    ctx.strokeStyle = lit ? options.accent : options.faint;
    ctx.globalAlpha = Math.min(1, options.opacity * (lit ? 3.4 : depthFade(depth)));
    ctx.lineWidth = lit ? 1.25 : 1;
    ctx.beginPath();
    ctx.moveTo(curve.from.x, curve.from.y);
    ctx.bezierCurveTo(
      curve.from.x + curve.bend,
      curve.from.y,
      curve.to.x - curve.bend,
      curve.to.y,
      curve.to.x,
      curve.to.y,
    );
    ctx.stroke();
  }

  // How strongly each node is firing: full as a wave front arrives, fading as it leaves.
  const firing = new Map<string, number>();
  const fire = (nodeId: string, since: number) => {
    if (since < 0) return;
    const level = Math.max(0, 1 - since / WAVE_LENGTH);
    firing.set(nodeId, Math.max(firing.get(nodeId) ?? 0, level));
  };
  for (const pulse of pulses) {
    pulse.path.forEach((edgeId, index) => {
      const edge = layout.edges.find((candidate) => candidate.id === edgeId);
      if (!edge) return;
      if (index === 0) fire(edge.from, pulse.s);
      fire(edge.to, pulse.s - (index + 1));
    });
  }

  // Nodes: hollow rings punched out of the pathways; terminals carry a core.
  const litNodes = new Set<string>();
  for (const edge of layout.edges) {
    if (options.highlight.has(edge.id)) litNodes.add(edge.from).add(edge.to);
  }
  for (const node of layout.nodes) {
    const point = byId.get(node.id);
    if (!point) continue;
    const radius = node.domain ? 4 : 2.75;
    const lit = litNodes.has(node.id);
    const level = firing.get(node.id) ?? 0;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    ctx.strokeStyle = lit ? options.accent : options.faint;
    ctx.globalAlpha = Math.min(1, options.opacity * (lit ? 3.4 : 2.2 * depthFade(point.depth)));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.stroke();

    if (node.domain) {
      ctx.fillStyle = lit ? options.accent : options.faint;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
    if (level > 0) {
      ctx.fillStyle = options.signal;
      ctx.globalAlpha = Math.min(1, options.opacity * 3.6) * level;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius - 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Signals: each a short wave riding its route, displaced along the path's normal.
  ctx.strokeStyle = options.signal;
  ctx.lineWidth = 1.25;
  for (const pulse of pulses) {
    const head = Math.min(pulse.s, pulse.path.length);
    const tail = Math.max(0, pulse.s - WAVE_LENGTH);
    if (head <= tail) continue;
    ctx.globalAlpha = Math.min(1, options.opacity * 3.6);
    ctx.beginPath();
    const steps = Math.max(2, Math.ceil((head - tail) / 0.012));
    let started = false;
    for (let step = 0; step <= steps; step += 1) {
      const s = tail + ((head - tail) * step) / steps;
      const index = Math.min(pulse.path.length - 1, Math.floor(s));
      const curve = curves.get(pulse.path[index] ?? '');
      if (!curve) continue;
      const point = along(curve, s - index);
      const scale = Math.min(1, Math.max(0.3, Math.abs(curve.to.x - curve.from.x) / FULL_HEIGHT_SPAN));
      const lift = actionPotential((pulse.s - s) / WAVE_LENGTH) * WAVE_HEIGHT * scale;
      const x = point.x + point.nx * lift;
      const y = point.y + point.ny * lift;
      if (started) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
      started = true;
    }
    ctx.stroke();
  }

  ctx.restore();
}

/** Distance haze - far pathways read fainter, which keeps the diagram from going flat. */
function depthFade(depth: number) {
  return 0.6 + depth * 0.6;
}
