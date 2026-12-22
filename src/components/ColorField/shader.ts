import { BULGE, FRINGE } from './geometry';

/**
 * One quad, one pass. Every cell is a distance field seen through a lens: its body, its
 * membrane and its nucleus are edges whose softness is the cell's blur, so a cell far from
 * the focal plane spreads into a disc of light and a near one gathers into a soft cell. Only a
 * cell close to focus shows what is inside it: a double membrane, vesicles, mitochondria, the
 * folds around the nucleus and a nucleolus. They fade in with the focus, as under a real lens.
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

/** Distance to the nearest of a set of scattered points, one per grid cell; y is its random size. */
vec2 scatter(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 best = vec2(8.0, 0.0);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y));
      float h = hash(i + o + 3.7);
      vec2 at = o + 0.2 + 0.6 * vec2(h, hash(i + o + 11.3)) - f;
      float away = length(at);
      if (away < best.x) best = vec2(away, h);
    }
  }
  return best;
}

/** A soft line of half width w around zero. */
float stroke(float d, float w) {
  float m = d / w;
  return exp(-m * m);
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
    float w = sqrt(5.0 * g * g + 0.42 * b * b);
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

    // What only shows close to focus. It stays faint and soft, so it never draws the eye
    // away from the text.
    float near = 0.5 * (1.0 - smoothstep(4.5 * g, 12.0 * g, b));
    if (near > 0.0 && d < 0.0) {
      float inside = smoothstep(4.0 * g, 11.0 * g, -d);
      float outside = smoothstep(2.0 * g, 7.0 * g, dn);
      float plasm = inside * outside * near;

      // The inner leaf of the membrane.
      rim += 0.15 * near * stroke(d + 8.0 * g, 2.8 * g) * along;

      // Folds of the endoplasmic reticulum, stacked around one side of the nucleus.
      float side = smoothstep(-0.25, 0.75, cos(atan(q.y, q.x) - seed * 1.3));
      float fold = dn / (5.2 * g) + 1.5 * noise(q / (17.0 * g) + seed) + 0.3 * sin(3.0 * ang + seed);
      float sheet = pow(0.5 + 0.5 * cos(6.2832 * fold), 1.6);
      float gaps = smoothstep(0.28, 0.55, noise(q / (9.0 * g) + seed * 5.0));
      nucleus += 0.4 * plasm * side * sheet * gaps * (1.0 - smoothstep(0.16 * r, 0.32 * r, dn));

      // Vesicles: small rings of different sizes, some of them filled.
      vec2 v = scatter(p / (13.0 * g) + seed * 9.0);
      float size = 0.09 + 0.2 * fract(v.y * 7.3);
      float vesicle = stroke(v.x - size, 0.16) + step(0.62, v.y) * (1.0 - smoothstep(size - 0.14, size + 0.1, v.x));
      rim += 0.2 * plasm * vesicle * step(0.3, v.y) * (1.0 - 0.7 * side * step(dn, 0.3 * r));

      // Mitochondria: a few beans with folds across, lying along the outline.
      for (int k = 0; k < 6; k++) {
        float fk = float(k);
        float at = seed * 1.9 + fk * 1.0472 + 0.2 * sin(seed + fk * 2.6);
        vec2 dir = vec2(cos(at), sin(at));
        vec2 c = p - dir * r * (0.7 + 0.07 * sin(fk * 3.1 + seed));
        float lie = at + 1.5708 + 0.7 * sin(fk * 1.7 + seed);
        vec2 l = vec2(c.x * cos(lie) + c.y * sin(lie), -c.x * sin(lie) + c.y * cos(lie));
        l.y += 0.9 * l.x * l.x / r;
        float half_ = 0.085 * r;
        float thick = 0.045 * r + 1.2 * g;
        float bean = length(vec2(max(abs(l.x) - half_, 0.0), l.y)) - thick;
        float hull = stroke(bean, 2.4 * g);
        float cristae = (1.0 - smoothstep(-3.0 * g, 1.0 * g, bean)) * (0.5 + 0.3 * cos(l.x * 1.7 / g + 1.6 * sin(l.y * 0.6 / g)));
        nucleus += plasm * (0.3 * hull + 0.2 * max(cristae, 0.0));
      }

      // The envelope of the nucleus, with its pores, and the nucleolus inside.
      float pores = 0.86 + 0.14 * cos(atan(q.y, q.x) * floor(rn / (2.2 * g)));
      nucleus += 0.34 * near * stroke(dn + 1.5 * g, 2.9 * g) * pores;
      vec2 o = q - rn * 0.3 * vec2(cos(seed * 4.0), sin(seed * 4.0));
      nucleus += 0.55 * near * (1.0 - smoothstep(0.1 * rn, 0.42 * rn, length(o)));
      // Chromatin gathers in threads.
      float thread = 1.0 - abs(2.0 * noise(q / (4.6 * g) + seed * 4.0) - 1.0);
      nucleus += 0.32 * near * (1.0 - smoothstep(-5.0 * g, -1.0 * g, dn)) * smoothstep(0.55, 1.0, thread);
    }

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
