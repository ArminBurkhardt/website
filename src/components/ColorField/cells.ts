import { atRest, isDragged, push, settle, type Drag } from './drag';
import {
  blurOf,
  driftOf,
  focusAt,
  placeCells,
  reach,
  BLUR_MIN,
  DRAG_MAX,
  type Box,
  type Cell,
} from './geometry';
import { FRAGMENT, MAX_CELLS, VERTEX } from './shader';

/** Elements the cells have to stay clear of; the hero marks its text with this attribute. */
const AVOID = '[data-cell-avoid]';
/** Nothing in the field is sharp, so it is drawn below the screen's resolution. */
const MAX_DPR = 1.5;
const MAX_PIXELS = 1_600_000;
/** The drift is slow enough that 30 frames a second are indistinguishable from 60. */
const FRAME_MS = 1000 / 30;
/** The moment shown as the static frame under reduced motion: the cycle's first cell is in focus. */
const STILL_TIME = 0;
/** A dragged cell is drawn out by at most this part of its radius. */
const STRETCH = 0.03;
/** The nucleus trails the cell by this part of the drag. */
const LAG = 0.3;
const INKS = ['cyto', 'rim', 'nucleus'] as const;

const REST: Drag = atRest();

export type Motion = 'running' | 'paused' | 'static';

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function createProgram(gl: WebGLRenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  return {
    res: uniform('u_res'),
    scale: uniform('u_scale'),
    size: uniform('u_g'),
    time: uniform('u_t'),
    strength: uniform('u_k'),
    cells: uniform('u_cell'),
    aux: uniform('u_aux'),
    drag: uniform('u_drag'),
    cyto: uniform('u_cyto'),
    rim: uniform('u_rim'),
    nucleus: uniform('u_nucleus'),
  };
}

/** Position of `node` inside `root`, read from the layout so entrance transforms do not count. */
function boxWithin(node: HTMLElement, root: HTMLElement): Box {
  let left = 0;
  let top = 0;
  for (let el: HTMLElement | null = node; el && el !== root; el = el.offsetParent as HTMLElement | null) {
    left += el.offsetLeft;
    top += el.offsetTop;
  }
  return { left, top, right: left + node.offsetWidth, bottom: top + node.offsetHeight };
}

/** `#rrggbb` to three floats; the cell tokens are always written that way. */
function rgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.trim().slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/**
 * Draws the field of cells on `canvas`, which it sizes and places inside `hero`. The caller
 * decides when it moves; this only knows how to draw, and holds a single frame when not
 * running. Returns null without WebGL, and the hero then keeps its colour field alone.
 */
export function mountCells(canvas: HTMLCanvasElement, hero: HTMLElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  let uniforms = createProgram(gl);
  if (!uniforms) return null;

  let cells: Cell[] = [];
  let origin = { x: 0, y: 0 };
  let scale = 1;
  let frame = 0;
  let motion: Motion = 'paused';
  let elapsed = 0;
  let lastTick = 0;
  let lastDraw = 0;
  const placed = new Float32Array(MAX_CELLS * 4);
  const aux = new Float32Array(MAX_CELLS * 4);
  const pulls = new Float32Array(MAX_CELLS * 4);
  let drags: Drag[] = [];
  let pointer: { x: number; y: number } | null = null;
  let heroAt = { x: 0, y: 0 };

  const draw = () => {
    if (!uniforms || cells.length === 0 || gl.isContextLost()) return;
    const style = getComputedStyle(canvas);
    const still = motion === 'static';
    const time = still ? STILL_TIME : elapsed;
    const focus = focusAt(time);
    placed.fill(0);
    aux.fill(0);
    pulls.fill(0);
    let dragged = false;
    cells.forEach((cell, index) => {
      const drift = driftOf(cell, time);
      const blur = blurOf(cell, focus);
      const drag = (!still && drags[index]) || REST;
      placed.set(
        [cell.cx + drift.x + drag.x - origin.x, cell.cy + drift.y + drag.y - origin.y, cell.r, blur],
        index * 4,
      );
      const far = Math.hypot(drag.x, drag.y);
      if (far > 0.01) {
        // Twice the angle: a stretch has no front or back.
        const amount = STRETCH / (cell.give * far);
        pulls.set(
          [amount * (drag.x * drag.x - drag.y * drag.y), amount * 2 * drag.x * drag.y, LAG * drag.x, LAG * drag.y],
          index * 4,
        );
        dragged ||= isDragged(drag);
      }
      aux.set([cell.seed, cell.weight, (BLUR_MIN * cell.scale) / blur, 0], index * 4);
    });
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.scale, scale);
    gl.uniform1f(uniforms.size, cells[0]!.scale);
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.strength, Number.parseFloat(style.getPropertyValue('--cell-strength')) || 1);
    gl.uniform4fv(uniforms.cells, placed);
    gl.uniform4fv(uniforms.aux, aux);
    gl.uniform4fv(uniforms.drag, pulls);
    for (const ink of INKS) {
      gl.uniform3f(uniforms[ink], ...rgb(style.getPropertyValue(`--cell-${ink}`)));
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.drawn = 'true';
    if (canvas.dataset.dragged !== String(dragged)) canvas.dataset.dragged = String(dragged);
  };

  const layout = () => {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    if (width === 0 || height === 0) return;
    const boxes = Array.from(hero.querySelectorAll<HTMLElement>(AVOID), (node) =>
      boxWithin(node, hero),
    );
    cells = placeCells(width, height, boxes);
    drags = cells.map(atRest);
    pointer = null;
    const frameBox = hero.getBoundingClientRect();
    heroAt = { x: frameBox.left + window.scrollX, y: frameBox.top + window.scrollY };
    canvas.hidden = cells.length === 0;
    canvas.dataset.cells = String(cells.length);
    if (cells.length === 0) return;

    // The canvas is only as large as the cells and what surrounds them, cut at the hero's edges.
    const left = Math.max(0, Math.floor(Math.min(...cells.map((cell) => cell.cx - reach(cell)))));
    const top = Math.max(0, Math.floor(Math.min(...cells.map((cell) => cell.cy - reach(cell)))));
    const right = Math.min(width, Math.ceil(Math.max(...cells.map((cell) => cell.cx + reach(cell)))));
    const bottom = Math.min(height, Math.ceil(Math.max(...cells.map((cell) => cell.cy + reach(cell)))));
    origin = { x: left, y: top };
    const w = right - left;
    const h = bottom - top;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    scale = Math.min(window.devicePixelRatio || 1, MAX_DPR, Math.sqrt(MAX_PIXELS / (w * h)));
    const bufferWidth = Math.round(w * scale);
    const bufferHeight = Math.round(h * scale);
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }
    draw();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - lastDraw < FRAME_MS - 2) return;
    const dt = Math.min(now - lastTick, 100) / 1000;
    elapsed += dt;
    cells.forEach((cell, index) => settle(drags[index]!, dt, cell.give));
    lastTick = now;
    lastDraw = now;
    draw();
  };

  /** Starts or stops the loop; a stopped field keeps the frame it has. */
  const setMotion = (next: Motion) => {
    motion = next;
    if (next === 'running' && frame === 0) {
      lastTick = performance.now();
      lastDraw = 0;
      frame = requestAnimationFrame(tick);
    } else if (next !== 'running' && frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (next !== 'running') pointer = null;
    if (next === 'static') {
      drags = cells.map(atRest);
      draw();
    }
  };

  /**
   * A stroke of the mouse past a cell pushes it along. Only the stroke counts, not where the
   * pointer is, and nothing is drawn here: the running loop shows it. Touch and pen are left
   * out, as is everything while the field stands still.
   */
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || motion !== 'running') {
      pointer = null;
      return;
    }
    const x = event.pageX - heroAt.x;
    const y = event.pageY - heroAt.y;
    if (pointer) {
      const dx = Math.max(-60, Math.min(60, x - pointer.x));
      const dy = Math.max(-60, Math.min(60, y - pointer.y));
      cells.forEach((cell, index) => {
        const drift = driftOf(cell, elapsed);
        const distance = Math.hypot(x - cell.cx - drift.x, y - cell.cy - drift.y);
        push(drags[index]!, dx, dy, distance, cell.r, cell.give, DRAG_MAX * cell.scale);
      });
    }
    pointer = { x, y };
  };
  const onLeave = () => {
    pointer = null;
  };

  const onLost = (event: Event) => {
    event.preventDefault();
    uniforms = null;
    delete canvas.dataset.drawn;
  };
  const onRestored = () => {
    uniforms = createProgram(gl);
    layout();
  };

  const resize = new ResizeObserver(layout);
  resize.observe(hero);
  // The inks follow the theme, also while the field stands still.
  const theme = new MutationObserver(draw);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  // The text boxes move when the web fonts arrive.
  void document.fonts?.ready.then(layout);
  layout();

  return {
    setMotion,
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    },
  };
}
