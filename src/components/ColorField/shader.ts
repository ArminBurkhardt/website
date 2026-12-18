/**
 * One quad, one pass. The membrane is a distance field and every glow is a falloff of it.
 * The output is premultiplied colour over nothing: the canvas has no ground of its own, so
 * the cell lies in the colour field like a stained cell on paper or a lit one in the dark.
 */
export const VERTEX = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const FRAGMENT = `
precision highp float;

uniform vec2 u_res;      // drawing buffer, device px
uniform float u_scale;   // device px per CSS px
uniform vec2 u_c;        // membrane centre, CSS px from the canvas's top left
uniform vec2 u_r;        // membrane radii, CSS px
uniform float u_g;       // glow scale, 1 on a desktop and smaller on a phone
uniform float u_t;       // seconds
uniform float u_k;       // overall strength
uniform vec3 u_core;     // the thin line of the membrane itself
uniform vec3 u_rim;      // the tight glow around it
uniform vec3 u_halo;     // the bloom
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

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_scale;
  vec2 size = u_res / u_scale;
  float t = u_t;
  float g = u_g;

  // The cell drifts a few pixels and breathes on a 20 s cycle.
  vec2 c = u_c + vec2(sin(t * 0.19), cos(t * 0.157)) * 4.0 * g;
  vec2 p = frag - c;
  float ang = atan(p.y, p.x);

  // A living outline: low harmonics of the angle whose phases wander slowly.
  float wobble = 1.0
    + 0.010 * sin(t * 0.314)
    + 0.020 * sin(2.0 * ang + 0.6 + t * 0.21)
    + 0.012 * sin(3.0 * ang - 1.3 - t * 0.17)
    + 0.006 * sin(5.0 * ang + 2.1 + t * 0.26);
  vec2 r = u_r * wobble;

  float k = length(p / r);
  float d = (k - 1.0) * k / max(length(p / (r * r)), 1e-5); // signed distance, CSS px
  float inside = max(-d, 0.0);
  float outside = max(d, 0.0);

  // The lower arc is nearer the lens: wider, softer, and it throws the bloom.
  float low = smoothstep(-0.4, 1.0, p.y / r.y);

  // The membrane is not evenly lit: it thins out and comes back along its length.
  float along = 0.66 + 0.34 * sin(ang * 2.0 + 1.7 + t * 0.11) * sin(ang - 0.4 - t * 0.07);

  float coreW = mix(1.1, 2.6, low) * g;
  float core = exp(-(d * d) / (coreW * coreW));
  float tight = exp(-abs(d) / (mix(4.0, 11.0, low) * g));
  float mid = exp(-outside / (mix(20.0, 46.0, low) * g)) * exp(-inside / (mix(12.0, 34.0, low) * g));
  float wide = exp(-outside / (mix(60.0, 110.0, low) * g)) * exp(-inside / (mix(30.0, 80.0, low) * g));

  // Each layer is an amount of one ink; they add up like washes.
  float aCore = core * mix(0.62, 0.5, low) * along;
  float aRim = tight * 0.34 * along;
  float aHalo = (mid * mix(0.12, 0.24, low) + wide * mix(0.03, 0.12, low)) * along;

  // Cytoplasm: barely-there clouding inside the cell.
  float cell = smoothstep(3.0, -50.0 * g, d);
  float cloud = fbm(p / (120.0 * g) + vec2(t * 0.012, -t * 0.009));
  aHalo += cell * cloud * cloud * 0.1;

  // Nucleus: a soft hematoxylin body, off centre, drifting against the membrane.
  vec2 n = c + r * vec2(0.2, -0.16) + vec2(cos(t * 0.13), sin(t * 0.11)) * 6.0 * g;
  vec2 q = (frag - n) / (r * vec2(0.3, 0.32));
  float aNucleus = exp(-dot(q, q) * 1.6) * (0.7 + 0.6 * fbm(q * 1.9 + t * 0.02)) * 0.3;

  float amount = aCore + aRim + aHalo + aNucleus;
  vec3 ink = (u_core * aCore + u_rim * aRim + u_halo * aHalo + u_nucleus * aNucleus)
    / max(amount, 1e-4);

  // Nothing may end at the edge of the canvas: the last of the bloom is eased out over a
  // long way, as even a faint step would show as the outline of a box.
  vec2 edge = smoothstep(vec2(0.0), vec2(120.0 * g), min(frag, size - frag));
  float fade = edge.x * edge.y;

  float alpha = (1.0 - exp(-amount * 1.5)) * u_k * fade;
  // A little dither, so the faint outer falloff does not band at 8 bits.
  alpha += (hash(gl_FragCoord.xy + 0.37) - 0.5) * 0.008 * step(0.004, alpha);
  alpha = clamp(alpha, 0.0, 1.0);

  gl_FragColor = vec4(ink * alpha, alpha);
}
`;
