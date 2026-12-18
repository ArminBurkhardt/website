import { placeCell, type Box, type Cell } from './geometry';
import { FRAGMENT, VERTEX } from './shader';

/** Elements the cell has to stay clear of; the hero marks its text with this attribute. */
const AVOID = '[data-cell-avoid]';
const MAX_DPR = 2;
/** The drift is slow enough that 30 frames a second are indistinguishable from 60. */
const FRAME_MS = 1000 / 30;
/** The phase shown as the static frame under reduced motion. */
const STILL_TIME = 7;
/** Room around the membrane for its bloom, in CSS px at full glow scale. */
const BLOOM = { side: 180, top: 130, bottom: 230 };
const INKS = ['core', 'rim', 'halo', 'nucleus'] as const;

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
    centre: uniform('u_c'),
    radii: uniform('u_r'),
    glow: uniform('u_g'),
    time: uniform('u_t'),
    strength: uniform('u_k'),
    core: uniform('u_core'),
    rim: uniform('u_rim'),
    halo: uniform('u_halo'),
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
 * Draws the cell on `canvas`, which it sizes and places inside `hero`. The caller decides
 * when it moves; this only knows how to draw, and holds a single frame when not running.
 * Returns null without WebGL, and the hero then keeps its colour field alone.
 */
export function mountMembrane(canvas: HTMLCanvasElement, hero: HTMLElement) {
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

  let cell: Cell | null = null;
  let origin = { x: 0, y: 0 };
  let scale = 1;
  let frame = 0;
  let motion: Motion = 'paused';
  let elapsed = 0;
  let lastTick = 0;
  let lastDraw = 0;

  const draw = () => {
    if (!uniforms || !cell || gl.isContextLost()) return;
    const style = getComputedStyle(canvas);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.scale, scale);
    gl.uniform2f(uniforms.centre, cell.cx - origin.x, cell.cy - origin.y);
    gl.uniform2f(uniforms.radii, cell.rx, cell.ry);
    gl.uniform1f(uniforms.glow, cell.glow);
    gl.uniform1f(uniforms.time, motion === 'static' ? STILL_TIME : elapsed);
    gl.uniform1f(uniforms.strength, Number.parseFloat(style.getPropertyValue('--cell-strength')) || 1);
    for (const ink of INKS) {
      gl.uniform3f(uniforms[ink], ...rgb(style.getPropertyValue(`--cell-${ink}`)));
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.drawn = 'true';
  };

  const layout = () => {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    if (width === 0 || height === 0) return;
    const boxes = Array.from(hero.querySelectorAll<HTMLElement>(AVOID), (node) =>
      boxWithin(node, hero),
    );
    cell = placeCell(width, height, boxes);
    canvas.hidden = cell === null;
    if (!cell) return;

    const g = cell.glow;
    origin = {
      x: Math.floor(cell.cx - cell.rx - BLOOM.side * g),
      y: Math.floor(cell.cy - cell.ry - BLOOM.top * g),
    };
    const w = Math.ceil(2 * (cell.rx + BLOOM.side * g));
    const h = Math.ceil(2 * cell.ry + (BLOOM.top + BLOOM.bottom) * g);
    canvas.style.left = `${origin.x}px`;
    canvas.style.top = `${origin.y}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    scale = Math.min(window.devicePixelRatio || 1, MAX_DPR);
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
    elapsed += Math.min(now - lastTick, 100) / 1000;
    lastTick = now;
    lastDraw = now;
    draw();
  };

  /** Starts or stops the loop; a stopped cell keeps the frame it has. */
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
    if (next === 'static') draw();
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
  // The inks follow the theme, also while the cell stands still.
  const theme = new MutationObserver(draw);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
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
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    },
  };
}
