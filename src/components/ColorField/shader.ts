import { BULGE, FRINGE } from './geometry';

/**
 * One quad, one pass. Every cell is a distance field seen through a lens: its body, its
 * membrane and its nucleus are edges whose softness is the cell's blur, so a cell far from
 * the focal plane spreads into a disc of light and a near one gathers into a soft cell.
 * The output is premultiplied colour over nothing; the canvas blends like the stains do.
 */
export const MAX_CELLS = 10;

export const VERTEX = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const FRAGMENT = `
precision highp float;

uniform vec2 u_res;        // drawing buffer, device px
uniform float u_scale;     // device px per CSS px
uniform float u_g;         // size scale, 1 on a desktop and smaller on a phone
uniform float u_t;         // seconds
uniform float u_k;         // overall strength
uniform vec4 u_cell[${MAX_CELLS}];    // centre x, y, radius, blur; CSS px from the canvas's top left
uniform vec4 u_aux[${MAX_CELLS}];     // seed, weight, sharpness (1 in focus), unused
uniform vec4 u_drag[${MAX_CELLS}];    // stretch along the drag (cos, sin of twice its angle, scaled), lag of the nucleus
uniform vec3 u_cyto;
uniform vec3 u_rim;
uniform vec3 u_nucleus;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_scale;
  float g = u_g;
  float t = u_t;

  // Each layer is an amount of one ink; they add up like washes.
  float aCyto = 0.0;
  float aRim = 0.0;
  float aNucleus = 0.0;

  for (int i = 0; i < ${MAX_CELLS}; i++) {
    vec4 cell = u_cell[i];
    vec4 aux = u_aux[i];
    vec4 drag = u_drag[i];
    float r = cell.z;
    float b = cell.w;
    float fringe = ${FRINGE.toFixed(1)} * g;
    vec2 p = frag - cell.xy;
    float far = r * ${BULGE} + b + fringe;
    if (r <= 0.0 || dot(p, p) > far * far) continue;

    float seed = aux.x;
    float sharp = aux.z;
    float ang = atan(p.y, p.x);

    // No cell is a circle: low harmonics of the angle, turning very slowly.
    float outline = 1.0
      + 0.05 * sin(2.0 * ang + seed + t * 0.031)
      + 0.026 * sin(3.0 * ang - seed * 1.7 - t * 0.024)
      + 0.012 * sin(5.0 * ang + seed * 2.9 + t * 0.02)
      // A dragged cell is drawn out a little along the way it is going.
      + (drag.x * (p.x * p.x - p.y * p.y) + drag.y * 2.0 * p.x * p.y) / max(dot(p, p), 1e-3);
    float d = length(p) - r * outline;   // signed distance to the membrane, CSS px

    // Cytoplasm: a soft-edged body, a little denser towards the membrane.
    float body = 1.0 - smoothstep(-b, b, d);
    float tone = mix(0.68, 1.0, smoothstep(-0.95 * r, -0.08 * r, d));
    float grainy = noise(frag / (15.0 * g) + seed * 7.0) - 0.5;
    float cyto = body * tone * mix(0.105, 0.21, sharp) * (1.0 + 0.5 * sharp * sharp * grainy);

    // Membrane: never a line. Its width is the blur, and it gives the far discs their rim.
    float w = sqrt(14.0 * g * g + 0.42 * b * b);
    float m = (d + 0.55 * w) / w;
    float band = exp(-m * m) * pow(3.74 * g / w, 0.55);
    band *= 1.0 - smoothstep(0.45 * (b + fringe), b + fringe, d);
    // It is not evenly stained: it thins out and comes back along its length.
    float along = 0.62 + 0.38 * sin(2.0 * ang + seed * 1.9 + t * 0.02) * sin(ang - seed - t * 0.015);
    float rim = band * mix(0.13, 0.19, sharp) * along;

    // Nucleus: a hematoxylin body off centre, with a trace of chromatin when it is near.
    float turn = seed * 2.3 + t * 0.013;
    // The nucleus is heavier than the cell around it and trails behind when the cell is dragged.
    vec2 q = p - r * 0.2 * vec2(cos(turn), sin(turn)) + drag.zw;
    float rn = r * (0.37 + 0.05 * sin(seed * 5.0));
    float stretch = 1.0 + 0.14 * sin(seed * 3.0);
    float dn = length(q * vec2(stretch, 1.0 / stretch)) - rn;
    float bn = 0.85 * b + 1.5 * g;
    float chromatin = noise(q / (rn * 0.42) + seed * 3.0) - 0.5;
    float nucleus = (1.0 - smoothstep(-bn, bn, dn))
      * mix(0.2, 0.5, sharp) * (1.0 + 0.6 * sharp * chromatin);

    aCyto += cyto * aux.y;
    aRim += rim * aux.y;
    aNucleus += nucleus * aux.y;
  }

  float amount = aCyto + aRim + aNucleus;
  vec3 ink = (u_cyto * aCyto + u_rim * aRim + u_nucleus * aNucleus) / max(amount, 1e-4);

  float alpha = (1.0 - exp(-amount * 1.5)) * u_k;
  // A little dither, so the wide falloffs do not band at 8 bits. It does not move.
  alpha += (hash(gl_FragCoord.xy + 0.37) - 0.5) * 0.008 * step(0.004, alpha);
  alpha = clamp(alpha, 0.0, 1.0);

  gl_FragColor = vec4(ink * alpha, alpha);
}
`;
