/** Turns the lit scene into a finished picture: contact shadows, bloom, sun shafts and film-like colour. */

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
`;

/** Contact shadows, from how depth changes around each point. Also stores distance, for the blur. */
export const OCCLUSION_FRAGMENT = `${HEAD}
uniform highp sampler2D uDepth;
uniform vec4 uLens;      // 1 / projection x and y, near, far
uniform vec2 uShift;
float away(vec2 uv) {
  float d = textureLod(uDepth, uv, 0.0).r * 2.0 - 1.0;
  return 2.0 * uLens.z * uLens.w / (uLens.w + uLens.z - d * (uLens.w - uLens.z));
}
// Always measured at the centre of a depth pixel; between two, rounding could pick either.
vec3 place(vec2 uv) {
  vec2 size = vec2(textureSize(uDepth, 0));
  uv = (floor(uv * size + 0.25) + 0.5) / size;
  float z = away(uv);
  return vec3((uv * 2.0 - 1.0 - uShift) * uLens.xy * z, -z);
}
void main() {
  vec2 texel = 1.0 / vec2(textureSize(uDepth, 0));
  // Stay off the border, where there is no neighbour to compare with.
  vec2 here = clamp(vUv, texel * 1.5, 1.0 - texel * 1.5);
  vec3 p = place(here);
  if (-p.z > 260.0) { outColor = vec4(1.0); return; }
  vec3 a = place(here + vec2(texel.x, 0.0)) - p, b = p - place(here - vec2(texel.x, 0.0));
  vec3 e = place(here + vec2(0.0, texel.y)) - p, f = p - place(here - vec2(0.0, texel.y));
  vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(e.z) < abs(f.z) ? e : f));
  float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float reach = 1.7;
  float dark = 0.0;
  for (int i = 0; i < 10; i++) {
    float r = (float(i) + 0.5) / 10.0;
    float angle = spin + float(i) * 2.39996;
    vec2 offset = vec2(cos(angle), sin(angle)) * r * reach / (uLens.xy * -p.z) * 0.5;
    vec3 v = place(here + offset) - p;
    float far2 = dot(v, v);
    dark += max(0.0, dot(v, n) - 0.012 * -p.z * 0.1) / (far2 + 0.10) * smoothstep(reach * reach * 1.6, 0.0, far2);
  }
  float light = clamp(1.0 - dark * 0.19, 0.0, 1.0);
  outColor = vec4(mix(light, 1.0, smoothstep(140.0, 260.0, -p.z)), min(-p.z / 260.0, 1.0), 0.0, 1.0);
}
`;

/** Halves the picture. The first pass keeps only what is bright enough to glow. */
export const DOWN_FRAGMENT = `${HEAD}
uniform sampler2D uSource;
uniform float uThreshold;
void main() {
  vec2 t = 1.0 / vec2(textureSize(uSource, 0));
  vec3 c = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    vec3 tap = textureLod(uSource, vUv + (vec2(i & 1, i >> 1) * 2.0 - 1.0) * t, 0.0).rgb;
    float weight = uThreshold > 0.0 ? 1.0 / (1.0 + max(tap.r, max(tap.g, tap.b))) : 1.0;
    c += tap * weight;
    total += weight;
  }
  c /= total;
  if (uThreshold > 0.0) {
    float bright = max(c.r, max(c.g, c.b));
    c *= smoothstep(uThreshold, uThreshold * 2.2, bright);
  }
  outColor = vec4(c, 1.0);
}
`;

export const UP_FRAGMENT = `${HEAD}
uniform sampler2D uSource;
void main() {
  vec2 t = 1.0 / vec2(textureSize(uSource, 0));
  vec3 c = textureLod(uSource, vUv, 0.0).rgb * 4.0;
  for (int i = 0; i < 4; i++) {
    c += textureLod(uSource, vUv + (vec2(i & 1, i >> 1) * 2.0 - 1.0) * t, 0.0).rgb;
    c += textureLod(uSource, vUv + (i < 2 ? vec2(float(i) * 2.0 - 1.0, 0.0) : vec2(0.0, float(i) * 2.0 - 5.0)) * t, 0.0).rgb * 2.0;
  }
  outColor = vec4(c / 16.0, 1.0);
}
`;

/** Light streaming past trees and ridges: the open sky, smeared away from the sun. */
export const SHAFT_FRAGMENT = `${HEAD}
uniform sampler2D uSource;
uniform highp sampler2D uDepth;
uniform vec2 uSun;
void main() {
  vec2 stride = (uSun - vUv) * 0.052;
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 at = vUv + stride * jitter;
  vec3 sum = vec3(0.0);
  float weight = 1.0;
  for (int i = 0; i < 16; i++) {
    if (textureLod(uDepth, at, 0.0).r >= 1.0) sum += min(textureLod(uSource, at, 0.0).rgb, vec3(4.0)) * weight;
    weight *= 0.93;
    at += stride;
  }
  outColor = vec4(sum / 16.0, 1.0);
}
`;

export const FINISH_FRAGMENT = `${HEAD}
uniform sampler2D uSource;
uniform sampler2D uOcclusion;
uniform sampler2D uBloom;
uniform sampler2D uShafts;
uniform float uExposure;
uniform float uShaft;
uniform float uContact;

// A film curve, applied half to brightness alone, so orange cloud and blue shade keep their hue as they brighten.
vec3 curve(vec3 c) { return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); }
vec3 film(vec3 c) {
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(mix(vec3(grey), c, 1.26), 0.0);
  // Deepen the shade a little and leave the highlights alone.
  c *= mix(0.72, 1.0, smoothstep(0.0, 0.55, grey));
  float peak = max(max(c.r, max(c.g, c.b)), 1e-5);
  float top = curve(vec3(peak)).r;
  vec3 pure = mix(c / peak, vec3(1.0), pow(top, 9.0) * 0.45) * top;
  c = mix(curve(c), pure, 0.60);
  return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 t = 1.0 / vec2(textureSize(uSource, 0));
  vec3 c = textureLod(uSource, vUv, 0.0).rgb;
  // A touch of sharpening, held back where contrast is already high.
  vec3 around = (textureLod(uSource, vUv + vec2(t.x, 0.0), 0.0).rgb + textureLod(uSource, vUv - vec2(t.x, 0.0), 0.0).rgb
    + textureLod(uSource, vUv + vec2(0.0, t.y), 0.0).rgb + textureLod(uSource, vUv - vec2(0.0, t.y), 0.0).rgb) * 0.25;
  vec3 crisp = c + (c - around) * 0.32;
  c = clamp(crisp, min(c, around) * 0.82, max(c, around) * 1.18);

  // Blur the contact shadows, but not across edges. Finished pictures have real ones instead.
  if (uContact > 0.0) {
    vec2 o = 1.0 / vec2(textureSize(uOcclusion, 0));
    vec2 middle = textureLod(uOcclusion, vUv, 0.0).rg;
    float light = middle.r, total = 1.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7854 + 0.3;
      vec2 tap = textureLod(uOcclusion, vUv + vec2(cos(a), sin(a)) * o * (i % 2 == 0 ? 1.3 : 2.5), 0.0).rg;
      float weight = exp(-abs(tap.g - middle.g) * 900.0);
      light += tap.r * weight;
      total += weight;
    }
    light /= total;
    c *= mix(vec3(light), vec3(1.0), 0.06 + 0.12 * (1.0 - light));
  }

  c += textureLod(uBloom, vUv, 0.0).rgb * 0.085;
  c += textureLod(uShafts, vUv, 0.0).rgb * uShaft;
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * 0.42;
  c = film(c * uExposure);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  outColor = vec4(clamp(c, 0.0, 1.0) + grain * 0.010, 1.0);
}
`;

/** Passes a render through, to be blended into the running total. */
export const ADD_FRAGMENT = `${HEAD}
uniform sampler2D uSource;
void main() { outColor = vec4(textureLod(uSource, vUv, 0.0).rgb, 1.0); }
`;

/** Puts a finished picture on screen, fading over from the one before. */
export const SHOW_FRAGMENT = `${HEAD}
uniform sampler2D uSource;
uniform sampler2D uOld;
uniform float uFade;
void main() {
  outColor = vec4(mix(textureLod(uOld, vUv, 0.0).rgb, textureLod(uSource, vUv, 0.0).rgb, uFade), 1.0);
}
`;
