/**
 * GLSL for the estate: solid surfaces (with a depth-only variant), the sky, and falling snow.
 * All detail, from clapboard to clouds, comes from maths and textures generated at load.
 * Colours are linear light; post.ts turns the finished frame into a picture.
 */
import { DISC, SUN_COLOR } from "./light";

const vec = (v: readonly number[]) => `vec3(${v.map((n) => n.toFixed(5)).join(", ")})`;

const COMMON = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;

const vec3 DISC = ${vec(DISC)};           // where the sun is drawn
const vec3 SUN_COLOR = ${vec(SUN_COLOR)};
uniform vec3 uCam;
uniform vec3 uLight;      // direction to the sun, which moves within its disc from render to render
uniform sampler2D uNoise;
uniform sampler2D uSkyMap;

float sat(float x) { return clamp(x, 0.0, 1.0); }
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Clear air at dusk: gold by the sun, rose further round, deepening to blue overhead.
vec3 air(vec3 d) {
  float up = max(d.y, 0.0);
  float toward = 0.5 + 0.5 * dot(normalize(d.xz + 0.0001), normalize(DISC.xz));
  toward = pow(toward, 9.0);
  vec3 low = mix(vec3(0.34, 0.33, 0.44), vec3(1.60, 0.62, 0.14), toward);
  vec3 middle = mix(vec3(0.12, 0.27, 0.58), vec3(0.60, 0.46, 0.42), toward);
  vec3 c = mix(low, middle, smoothstep(0.0, 0.13, up));
  return mix(c, vec3(0.026, 0.150, 0.52), smoothstep(0.03, 0.28, up));
}
vec3 skyBase(vec3 d) {
  float s = max(dot(d, DISC), 0.0);
  return air(d) + vec3(1.7, 0.62, 0.14) * (0.16 * pow(s, 18.0) + 0.7 * pow(s, 110.0) + 2.2 * pow(s, 2200.0));
}

// The painted sky: colour, and in alpha how much of the sun shows through the cloud.
vec4 skyMap(vec3 d) {
  return textureLod(uSkyMap, vec2(atan(d.x, -d.z) / 6.2831853 + 0.5, sqrt(clamp(d.y, 0.00002, 0.9999))), 0.0);
}

// Air between you and the hills. Blue scatters most, so distance cools and lightens.
vec3 haze(vec3 c, vec3 position) {
  vec3 ray = position - uCam;
  float distance = length(ray);
  vec3 d = ray / distance;
  float s = max(dot(d, DISC), 0.0);
  vec3 far = air(vec3(d.x, 0.12, d.z)) * vec3(0.42, 0.72, 0.98) + vec3(0.9, 0.34, 0.09) * 0.4 * pow(s, 24.0);
  return mix(c, far, 1.0 - exp(-distance * vec3(0.75, 1.0, 1.3) * 0.000034));
}
`;

const PLACE = /* glsl */ `
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aSurface;
layout(location = 4) in vec4 iPlace;   // x, y, z, scale
layout(location = 5) in vec4 iVary;    // turn, tint, width, kind

uniform mat4 uView;
uniform mat4 uProjection;
uniform vec4 uFace;        // what cards turn towards: a point, or with w = 1 a direction
uniform vec4 uSight;       // the sight line to the house: direction, then distance; 0 to ignore
uniform float uSlope;      // how steeply that line falls

out vec3 vPosition;
out vec3 vNormal;
out vec2 vUv;
flat out vec4 vSurface;
flat out vec4 vVary;

void place() {
  int mat = int(aSurface.x + 0.5);
  float s = sin(iVary.x), c = cos(iVary.x);
  vec3 p = aPosition;
  float scale = iPlace.w;
  // Lower any tree that would stand between you and the house, wherever you look from.
  if (uSight.w > 0.0 && length(iPlace.xz) > 40.0 && mat != 14 && mat != 19) {
    vec2 out2 = iPlace.xz - uCam.xz;
    float ahead = dot(out2, uSight.xy), aside = abs(dot(out2, vec2(uSight.y, -uSight.x)));
    float above = iPlace.y + iPlace.w - (uCam.y - max(ahead, 0.0) * uSlope) + 6.0;
    float within = smoothstep(uSight.w * 0.88, uSight.w * 0.66, ahead) * smoothstep(-14.0, -8.0, ahead) * smoothstep(ahead * 0.85 + 22.0, ahead * 0.85 + 12.0, aside);
    scale *= 1.0 - within * smoothstep(0.0, 4.0, above);
  }
  p.xz *= iVary.z;
  p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s) * scale;
  vNormal = vec3(aNormal.x * c + aNormal.z * s, aNormal.y, aNormal.z * c - aNormal.x * s);

  if (mat == 20) {
    vec2 to = uFace.w > 0.5 ? uFace.xz : uFace.xz - iPlace.xz;
    vec3 face = normalize(vec3(to.x, 0.0, to.y));
    p = vec3(face.z, 0.0, -face.x) * aPosition.x * iVary.z * scale + vec3(0.0, aPosition.y * scale, 0.0);
    vNormal = face;
  }

  if (mat == 13) {
    vec3 right = vec3(uView[0][0], uView[1][0], uView[2][0]);
    vec3 up = vec3(uView[0][1], uView[1][1], uView[2][1]);
    float size = aSurface.y / 255.0 * (0.125 + aSurface.z / 255.0 * 0.55) * scale;
    float spin = aSurface.w;
    vec2 q = vec2(aUv.x * cos(spin) - aUv.y * sin(spin), aUv.x * sin(spin) + aUv.y * cos(spin));
    p += (right * q.x + up * q.y) * size;
  }
  vPosition = p + iPlace.xyz;
  vUv = aUv;
  vSurface = aSurface;
  vVary = iVary;
  gl_Position = uProjection * uView * vec4(vPosition, 1.0);
}
`;

const FOLIAGE = /* glsl */ `
uniform sampler2D uFoliage;
uniform sampler2D uTrees;
const float PICTURES = 5.0;

// Keeps leaves from thinning out as they shrink into the distance.
float thicken(vec2 uv, float size) {
  vec2 w = fwidth(uv) * size;
  return 1.0 + 0.13 * max(0.0, log2(max(max(w.x, w.y), 1.0)));
}
// Foliage pictures: 0 bough, 1 shrub leaves, 2 bare twigs, 3 reeds. Returns brightness and coverage.
vec2 foliage(float cell, vec2 uv) {
  vec4 t = texture(uFoliage, vec2((cell + clamp(uv.x, 0.004, 0.996)) / 4.0, uv.y));
  return vec2(t.r / max(t.a, 0.02), t.a * thicken(uv, 256.0));
}
vec4 treePicture(vec4 surface, vec4 vary, vec2 uv) {
  float cell = surface.y < 0.5 ? floor(vary.y * 2.999) : 3.0 + floor(vary.y * 1.999);
  float x = vary.x > 3.14159 ? 1.0 - uv.x : uv.x;
  vec4 t = texture(uTrees, vec2((cell + clamp(x, 0.004, 0.996)) / PICTURES, uv.y));
  t.rgb /= max(t.a, 0.02);
  if (vary.x > 3.14159) t.r = 1.0 - t.r;
  t.a *= thicken(uv, float(textureSize(uTrees, 0).y));
  return t;
}
`;

export const SOLID_VERTEX = `${COMMON}${PLACE}
void main() { place(); }
`;

export const DEPTH_FRAGMENT = `${COMMON}
in vec3 vPosition;
in vec2 vUv;
flat in vec4 vSurface;
flat in vec4 vVary;
${FOLIAGE}
void main() {
  int mat = int(vSurface.x + 0.5);
  if (mat == 10) discard;
  if (mat == 12 && foliage(0.0, vUv).y < 0.45) discard;
  if (mat == 13 && foliage(1.0, vUv * 0.5 + 0.5).y < 0.45) discard;
  if (mat == 14 && foliage(3.0, vUv).y < 0.45) discard;
  if (mat == 22 && foliage(2.0, vUv).y < 0.35) discard;
  if (mat == 20 && treePicture(vSurface, vVary, vUv).a < 0.45) discard;
}
`;

/** Photographs a tree model from the side: which way each point faces, its brightness, and its outline. */
export const BAKE_FRAGMENT = `${COMMON}
in vec3 vPosition;
in vec3 vNormal;
in vec2 vUv;
flat in vec4 vSurface;
flat in vec4 vVary;
out vec4 outColor;
${FOLIAGE}
void main() {
  int mat = int(vSurface.x + 0.5);
  float shade = 0.2;
  vec3 n = normalize(vNormal);
  if (mat == 12) {
    vec2 t = foliage(0.0, vUv);
    if (t.y < 0.45) discard;
    shade = t.x * (0.55 + 0.45 * vUv.y);
  } else if (mat == 22) {
    vec2 t = foliage(2.0, vUv);
    if (t.y < 0.35) discard;
    shade = t.x * 0.8;
  }
  outColor = vec4(n.xy * 0.5 + 0.5, shade, 1.0);
}
`;

export const SOLID_FRAGMENT = `${COMMON}
uniform mat4 uShadowMatrix;
uniform mat4 uFarShadowMatrix;
uniform mat4 uTopMatrix;
uniform sampler2DShadow uShadow;
uniform sampler2DShadow uFarShadow;
uniform sampler2DShadow uTop;
uniform sampler2D uPlan;     // distances to water, drive, open ground, meadow
uniform sampler2D uTrails;
uniform sampler2D uMirror;   // the scene upside down, for the pond
uniform vec4 uMirrorInfo;    // water level, strength, 1 / screen size
uniform float uClip;         // hide everything below this height
uniform vec4 uLamps[8];
uniform mat4 uSkyMatrix[4];
uniform sampler2DShadow uSkyShadow;
uniform vec4 uSkyRay[4];     // directions of skylight, with w = 1; w = 0 estimates all of them at once
uniform float uGrain;        // changes with every render, so cut-outs blend smoothly; 0 while moving

in vec3 vPosition;
in vec3 vNormal;
in vec2 vUv;
flat in vec4 vSurface;
flat in vec4 vVary;
out vec4 outColor;
${FOLIAGE}

float noise(vec2 p) { return texture(uNoise, p).r; }
vec2 noise2(vec2 p) { return texture(uNoise, p).rg; }

float shadowAt(vec3 p, vec3 n) {
  float spin = hash2(gl_FragCoord.xy + uGrain) * 6.283;
  vec2 turn = vec2(cos(spin), sin(spin));
  float result = 1.0;
  // Woods and long tree shadows on a wide map, then everything near the house on a sharp one.
  vec4 s = uFarShadowMatrix * vec4(p + n * 0.5, 1.0);
  vec3 q = s.xyz * 0.5 + 0.5;
  vec2 edge = smoothstep(vec2(0.5), vec2(0.40), abs(q.xy - 0.5));
  if (edge.x * edge.y > 0.0 && q.z < 1.0) {
    vec2 r = turn * 0.0008;
    float light = texture(uFarShadow, vec3(q.xy + r, q.z - 0.0015)) + texture(uFarShadow, vec3(q.xy - r, q.z - 0.0015));
    result = mix(1.0, light * 0.5, edge.x * edge.y);
  }
  s = uShadowMatrix * vec4(p + n * 0.12, 1.0);
  q = s.xyz * 0.5 + 0.5;
  edge = smoothstep(vec2(0.5), vec2(0.45), abs(q.xy - 0.5));
  if (edge.x * edge.y > 0.0 && q.z < 1.0) {
    float light = 0.0;
    for (int i = 0; i < 4; i++) {
      float a = spin + float(i) * 2.4;
      light += texture(uShadow, vec3(q.xy + vec2(cos(a), sin(a)) * (0.0002 + 0.00012 * float(i)), q.z - 0.0010));
    }
    result = mix(result, light * 0.25, edge.x * edge.y);
  }
  return result;
}

// Whether a ray of skylight gets here, and how much of the answer to trust near the map's edge.
vec2 skyReaches(vec3 p, vec3 n, int i) {
  vec3 q = (uSkyMatrix[i] * vec4(p + n * 0.16, 1.0)).xyz * 0.5 + 0.5;
  vec2 edge = smoothstep(vec2(0.5), vec2(0.42), abs(q.xy - 0.5));
  vec2 tile = (clamp(q.xy, 0.002, 0.998) + vec2(i & 1, i >> 1)) * 0.5;
  return vec2(texture(uSkyShadow, vec3(tile, q.z - 0.0016)), q.z < 1.0 ? edge.x * edge.y : 0.0);
}

// How open the sky is directly above: soft contact shadows, and where snow can settle.
vec2 openSky(vec3 p, vec3 n) {
  vec4 s = uTopMatrix * vec4(p + n * 0.25 + vec3(0.0, 0.1, 0.0), 1.0);
  vec3 q = s.xyz * 0.5 + 0.5;
  if (any(lessThan(q.xy, vec2(0.0))) || any(greaterThan(q.xy, vec2(1.0)))) return vec2(1.0);
  float spin = hash2(gl_FragCoord.yx + uGrain) * 6.283;
  float open = 0.0;
  for (int i = 0; i < 6; i++) {
    float a = spin + float(i) * 2.4;
    float r = 0.004 + 0.0042 * float(i);
    open += texture(uTop, vec3(q.xy + vec2(cos(a), sin(a)) * r, q.z - 0.002));
  }
  return vec2(open / 6.0, texture(uTop, vec3(q.xy, q.z - 0.002)));
}

float line(float x, float width) {
  float f = fract(x);
  float w = max(fwidth(x), 0.0001);
  float edge = smoothstep(width + w, width, min(f, 1.0 - f));
  return edge * sat(1.4 - w * 2.2);
}

vec3 stonework(vec2 uv, float size) {
  vec2 p = uv / vec2(size * 1.5, size);
  p.x += floor(p.y) * 0.37 + 0.25 * sin(floor(p.y) * 2.1);
  p.y += 0.18 * sin(p.x * 1.7 + floor(p.x));
  vec2 cell = floor(p);
  float tone = hash2(cell);
  float joint = max(line(p.x, 0.05), line(p.y, 0.07));
  vec3 c = mix(vec3(0.24, 0.19, 0.14), vec3(0.50, 0.42, 0.31), tone);
  c = mix(c, vec3(0.34, 0.33, 0.32), step(0.68, hash2(cell + 7.0)) * 0.8);
  c *= 0.75 + 0.5 * noise(uv * 0.21);
  return mix(c, vec3(0.20, 0.17, 0.14), joint * 0.75);
}

struct Surface { vec3 color; vec3 normal; vec3 emit; float gloss; float snow; };

// Mount Mansfield and its neighbours, from the woods at the edge of the estate to the summit ridge.
void mountain(inout Surface s, float r) {
  vec2 p = vPosition.xz;
  float altitude = vPosition.y + 372.0 + r * r * 0.0000000683;
  float n1 = noise(p * 0.00042);
  float n2 = noise(p * 0.0019 + 0.3);
  float steep = 1.0 - normalize(vNormal).y;

  // Tree crowns, each lit on its sunny side.
  vec2 away = -normalize(uLight.xz) * 0.012;
  float crowns = texture(uNoise, p * 0.0062).b;
  float crowded = texture(uNoise, p * 0.00165 + 0.17).b;
  float relief = (crowns - texture(uNoise, p * 0.0062 + away).b) * 0.85 + (crowded - texture(uNoise, p * 0.00165 + 0.17 + away * 0.6).b) * 0.8;
  // Seen edge on, crowns merge into an even canopy.
  relief *= smoothstep(0.0, 0.14, dot(normalize(vNormal), normalize(uCam - vPosition)));
  float tone = clamp(0.50 + 0.36 * crowns * crowded + relief, 0.15, 1.4);

  // Bare maple and birch low down, spruce and fir above about 750 m, rock on the ridge.
  float evergreen = smoothstep(-0.16, 0.16, (altitude - 740.0) / 900.0 + (n1 - 0.5) * 0.7 + (n2 - 0.5) * 0.55);
  evergreen = max(evergreen, smoothstep(0.60, 0.72, noise(p * 0.0011 + 0.6)) * 0.85);
  // Single stands of spruce among the maples.
  evergreen = max(evergreen, smoothstep(0.52, 0.60, noise(p * 0.0085)) * 0.75);
  s.color = mix(vec3(0.105, 0.098, 0.110) * (0.7 + 0.6 * n2), vec3(0.018, 0.036, 0.026), evergreen) * tone * 1.5;
  float rime = smoothstep(780.0, 1080.0, altitude + n2 * 160.0);
  s.snow = mix(mix(0.62, 0.50, evergreen), 0.95, rime) * smoothstep(0.1, 0.9, tone);

  // Farm fields in the valley.
  float field = smoothstep(0.645, 0.66, noise(p * 0.00052 + 0.11)) * smoothstep(560.0, 470.0, altitude) * smoothstep(0.03, 0.015, steep);
  s.snow = mix(s.snow, 1.0, field);

  // Above the trees: schist ledges and cliffs.
  float bare = smoothstep(1130.0, 1235.0, altitude + (n2 - 0.5) * 170.0 + steep * 160.0);
  bare = max(bare, smoothstep(0.24, 0.34, steep + (noise(p * 0.004) - 0.5) * 0.14) * smoothstep(780.0, 960.0, altitude));
  float ledge = noise(p * vec2(0.011, 0.007));
  s.color = mix(s.color, mix(vec3(0.145, 0.135, 0.125), vec3(0.27, 0.255, 0.245), ledge), bare);
  s.snow = mix(s.snow, 0.60 + 0.6 * ledge, bare);

  // The ski trails, traced from photographs of the mountain.
  float bearing = degrees(atan(p.x, -p.y));
  vec2 at = vec2((bearing + 8.0) / 35.0, (r - 3900.0) / 5000.0);
  if (at.x > 0.0 && at.x < 1.0 && at.y > 0.0 && at.y < 1.0) {
    float trail = smoothstep(34.0, 20.0, texture(uTrails, at).r * 150.0 + (n2 - 0.5) * 16.0);
    s.snow = mix(s.snow, 1.0, trail);
    relief *= 1.0 - trail;
  }
  s.normal = normalize(normalize(vNormal) * vec3(1.5, 1.0, 1.5) + vec3(uLight.x, 0.0, uLight.z) * relief * 0.5);
}

vec4 planAt(vec2 p) { return (texture(uPlan, p / 380.0 + 0.5) - 0.5) * vec4(24.0, 24.0, 48.0, 48.0); }

// How far a point on the drive is along the arc that cars turn on.
float arcOf(vec2 p, float drive) {
  float ring = length(p - vec2(2.0, 24.0));
  return mix(drive * 0.42, ring * 0.30, smoothstep(17.5, 14.5, ring));
}
float rut(float x) { return smoothstep(0.50, 0.66, texture(uNoise, vec2(x * 0.62, 0.37)).r); }

// The lie of the snow, in metres: wind drifts, ploughed banks and wheel tracks.
float snowTop(vec2 p) {
  vec4 plan = planAt(p);
  float drive = max(plan.g, 4.4 - length(p - vec2(1.0, 26.5)));
  float on = smoothstep(0.5, -0.9, drive);
  float drifts = noise(p * 0.021) * 1.3 + noise(p * 0.071 + 0.4) * 0.15 + noise(p * vec2(0.34, 0.21)) * 0.022;
  float wobble = (noise(p * 0.017) - 0.5) * 0.5;
  float tracks = rut(arcOf(p, plan.g) + wobble) * (0.6 + 0.4 * noise(p * 0.12));
  float bank = exp(-(drive - 0.9) * (drive - 0.9) * 0.9) * (0.24 + 0.36 * noise(p * 0.16));
  return mix(drifts, drifts * 0.25 - 0.15 * tracks + noise(p * 0.8) * 0.02, on) + bank;
}

void ground(inout Surface s) {
  vec2 p = vPosition.xz;
  float r = length(p);
  if (r > 330.0) { mountain(s, r); return; }
  float n1 = noise(p * 0.021);
  float n2 = noise(p * 0.13);
  float n3 = noise(p * 0.7);
  vec4 plan = planAt(p);

  // Everything lies under snow; twigs and litter show a little among the trees.
  float woods = smoothstep(1.5, -2.5, plan.b + (n2 - 0.5) * 4.0);
  s.color = mix(vec3(0.17, 0.14, 0.09), vec3(0.075, 0.052, 0.036), woods) * (0.6 + 0.8 * n3);
  s.snow = mix(1.0, 0.92, woods);
  float drive = max(plan.g, 4.4 - length(p - vec2(1.0, 26.5)));
  float on = smoothstep(0.5, -0.9, drive);
  if (r < 170.0) {
    float reach = max(0.12, length(uCam - vPosition) * 0.0022);
    float here = snowTop(p);
    vec2 slope = vec2(snowTop(p + vec2(reach, 0.0)), snowTop(p + vec2(0.0, reach))) - here;
    s.normal = normalize(s.normal + vec3(-slope.x, 0.0, -slope.y) / reach * smoothstep(170.0, 120.0, r));
    // Packed by tyres, the snow lets a little of the stone through.
    float tracks = rut(arcOf(p, plan.g) + (noise(p * 0.017) - 0.5) * 0.5);
    s.snow = mix(s.snow, 1.0 - 0.17 * tracks * (0.5 + n2), on);
    s.color = mix(s.color, vec3(0.27, 0.235, 0.21), on);
  }
  if (r > 185.0) {
    Surface wild = s;
    wild.normal = normalize(vNormal);
    mountain(wild, r);
    float t = smoothstep(190.0, 325.0, r);
    s.color = mix(s.color, wild.color * 0.7, t);
    s.snow = mix(s.snow, wild.snow, t);
    s.normal = normalize(mix(s.normal, wild.normal, t));
  }

  // The two spring-fed ponds. The rim freezes first; the springs keep the middle open.
  float pond = plan.r + (n2 - 0.5) * 0.7;
  if (pond < 1.4) {
    bool lower = p.y > 58.0;
    vec3 shore = lower ? vec3(0.070, 0.062, 0.030) * (0.6 + n3) : mix(vec3(0.12, 0.10, 0.07), stonework(p, 0.7), 0.6);
    s.color = mix(s.color, shore, smoothstep(1.2, 0.2, pond + (n1 - 0.5) * 1.6));
    if (pond < 0.0) {
      float ice = smoothstep(-8.5, -3.0, pond + (n1 - 0.5) * 6.0);
      vec3 depths = lower ? vec3(0.012, 0.017, 0.014) : vec3(0.008, 0.034, 0.038);
      s.color = mix(depths, vec3(0.30, 0.40, 0.47), ice);
      vec2 a = noise2(p * 0.05) - 0.5, b = noise2(p * 0.17 + 0.3) - 0.5;
      vec2 swell = (a + b * 0.6) * mix(0.045, 0.015, ice);
      s.normal = normalize(vec3(swell.x, 1.0, swell.y));
      s.gloss = mix(1.0, 0.35, ice);
      s.snow = smoothstep(0.35, 1.0, ice + (n3 - 0.5) * 0.4) * 0.95;
    }
  }
}

vec3 warm() { return vec3(1.0, 0.56, 0.21); }

void glazing(inout Surface s, int mat, vec3 view) {
  vec2 uv = vUv;
  vec2 panes = uv * vSurface.yz;
  float bars = max(line(panes.x, 0.055 * vSurface.y * 0.35), line(panes.y, 0.045 * vSurface.z * 0.35));
  float frame = 0.045;
  float inside = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  if (mat == 6) {
    float rise = vSurface.y > 5.0 ? 0.42 : 0.33;
    vec2 e = vec2((uv.x - 0.5) * 2.0, max(uv.y - (1.0 - rise), 0.0) / rise);
    inside = min(inside, (1.0 - length(e)) * 0.5);
    if (inside < 0.0) discard;
  } else if (mat == 7) {
    vec2 e = uv * 2.0 - 1.0;
    inside = (1.0 - length(e)) * 0.5;
    if (inside < 0.0) discard;
  }
  float white = max(bars, smoothstep(frame + fwidth(inside), frame, inside));
  float seed = vSurface.w / 251.0;

  // A lamp-lit room behind the glass: brighter low down, curtains to the sides.
  float curtain = smoothstep(0.22, 0.05, min(uv.x, 1.0 - uv.x)) * step(0.4, seed);
  float room = 0.45 + 0.65 * smoothstep(1.1, 0.1, length(uv - vec2(0.3 + 0.4 * seed, 0.42)));
  room *= (0.7 + 0.6 * hash(vSurface.w)) * (1.0 - 0.35 * curtain);
  vec3 bounced = reflect(-view, s.normal);
  float fresnel = 0.20 + 0.80 * pow(1.0 - sat(dot(view, s.normal)), 4.0);
  vec3 mirror = skyMap(normalize(vec3(bounced.x, abs(bounced.y) + 0.05, bounced.z))).rgb;
  // Old glass is never quite flat, and the woods show in its lower half.
  float ripples = noise(vPosition.xy * 0.11 + vPosition.z * 0.13) - 0.5;
  mirror *= mix(vec3(0.16, 0.18, 0.15), vec3(1.0), smoothstep(-0.02, 0.12, bounced.y + ripples * 0.2));
  vec3 glass = vec3(0.018, 0.022, 0.026) + mirror * fresnel * 0.75;
  s.emit = mix(glass + warm() * room * 2.1, vec3(0.0), white);
  s.color = mix(vec3(0.0), vec3(0.78, 0.76, 0.71), white);
  s.snow = 0.0;
}

void main() {
  int mat = int(vSurface.x + 0.5);
  vec3 view = normalize(uCam - vPosition);
  Surface s = Surface(vec3(0.5), normalize(vNormal), vec3(0.0), 0.0, 1.0);
  vec2 uv = vUv;
  float grain = noise(uv * 0.23);
  float leafy = 0.0;
  float cover2 = 1.0;
  if (vPosition.y < uClip) discard;

  if (mat == 0) {
    float board = vPosition.y / 0.19;
    s.color = vec3(0.64, 0.545, 0.395) * (0.93 + 0.12 * grain);
    float lap = fract(board);
    float detail = sat(1.3 - fwidth(board) * 1.6);
    s.color *= 1.0 - detail * 0.42 * smoothstep(0.2, 0.0, lap);
    s.normal = normalize(s.normal + vec3(0.0, -0.16 * detail, 0.0));
  } else if (mat == 1) {
    s.color = vec3(0.80, 0.78, 0.73);
  } else if (mat == 2) {
    vec2 tab = uv / vec2(0.42, 0.24);
    tab.x += floor(tab.y) * 0.5;
    float detail = sat(1.35 - fwidth(tab.y) * 1.3);
    float tone = hash2(floor(tab));
    s.color = mix(vec3(0.098, 0.087, 0.078), vec3(0.200, 0.176, 0.155), mix(0.5, tone, detail)) * (0.65 + 0.7 * grain);
    // Weathering runs down the slope.
    s.color *= 0.86 + 0.28 * noise(vec2(uv.x * 0.31, uv.y * 0.02));
    s.color *= 1.0 - detail * 0.55 * max(line(tab.x, 0.05), smoothstep(0.24, 0.0, fract(tab.y)));
  } else if (mat == 3) {
    // Dark standing-seam roofs. Snow slides off them, first from the top.
    float seam = line(uv.x / 0.52, 0.07);
    s.color = mix(vec3(0.050, 0.062, 0.080), vec3(0.085, 0.10, 0.122), grain) * (1.0 + 0.9 * seam);
    s.gloss = 0.45;
    float slid = noise(vec2(floor(uv.x / 0.52) * 0.137, uv.y * 0.045)) + (noise(uv * 0.12) - 0.5) * 0.35;
    s.snow = smoothstep(0.42, 0.52, slid + 0.26 - uv.y * 0.052);
  } else if (mat == 4) {
    s.color = stonework(uv, 0.36);
  } else if (mat == 5 || mat == 6 || mat == 7) {
    glazing(s, mat, view);
  } else if (mat == 8) {
    s.color = vec3(0.022, 0.060, 0.042) * (1.0 - 0.5 * line(uv.y / 0.8, 0.03));
    s.gloss = 0.3;
  } else if (mat == 9) {
    s.color = vec3(0.62, 0.57, 0.47) * (1.0 - 0.35 * max(line(uv.y / 0.68, 0.03), line(uv.x / 0.64, 0.02)));
  } else if (mat == 10) {
    ground(s);
  } else if (mat == 11) {
    vec3 birch = mix(vec3(0.62, 0.60, 0.55), vec3(0.06), step(0.68, noise(vec2(uv.x * 0.1, vPosition.y * 0.35))));
    s.color = mix(vec3(0.120, 0.090, 0.070), birch, step(1.5, vVary.w) * step(vVary.w, 2.5));
    s.snow = 1.0;
  } else if (mat == 12 || (mat == 20 && vSurface.y < 0.5)) {
    float shade, seed, tip;
    if (mat == 12) {
      vec2 t = foliage(0.0, uv);
      shade = t.x * (0.50 + 0.6 * uv.y);
      cover2 = t.y;
      seed = vSurface.w / 255.0;
      tip = uv.y;
    } else {
      vec4 t = treePicture(vSurface, vVary, uv);
      vec3 face = s.normal;
      vec2 n = t.rg * 2.0 - 1.0;
      s.normal = normalize(vec3(face.z, 0.0, -face.x) * n.x + vec3(0.0, n.y, 0.0) + face * sqrt(max(0.05, 1.0 - dot(n, n))));
      // Neighbours shade the lower half of every tree in the woods.
      shade = t.b * mix(0.30, 1.1, smoothstep(0.1, 0.75, uv.y));
      cover2 = t.a;
      seed = 0.5;
      tip = t.b * 0.85 + 0.08;
    }
    vec3 spruce = mix(vec3(0.016, 0.042, 0.030), vec3(0.034, 0.066, 0.036), vVary.y);
    spruce = mix(spruce, vec3(0.075, 0.135, 0.130), step(0.5, vVary.w) * step(vVary.w, 1.5));
    s.color = spruce * (0.22 + 1.75 * shade) * (0.75 + 0.5 * seed);
    s.snow = 0.95 * smoothstep(0.22, 0.62, tip * 0.75 + shade * 0.28 + (seed - 0.5) * 0.35 + (noise(uv * 0.33 + seed) - 0.5) * 0.5);
    leafy = 0.6;
  } else if (mat == 13) {
    vec2 t = foliage(1.0, uv * 0.5 + 0.5);
    float seed = vSurface.w / 255.0;
    cover2 = t.y;
    s.normal = normalize(s.normal + (vec3(uv.x, uv.y, 0.0) + (seed - 0.5)) * 0.35);
    vec3 leaves = mix(vec3(0.030, 0.052, 0.026), vec3(0.085, 0.060, 0.036), step(4.5, vVary.w));
    s.color = leaves * (0.25 + 1.45 * t.x);
    s.snow = smoothstep(0.22, 0.6, t.x + 0.15);
    leafy = 0.8;
  } else if (mat == 22 || mat == 20) {
    float shade;
    if (mat == 22) {
      vec2 t = foliage(2.0, uv);
      shade = t.x;
      cover2 = t.y;
    } else {
      vec4 t = treePicture(vSurface, vVary, uv);
      vec3 face = s.normal;
      vec2 n = t.rg * 2.0 - 1.0;
      s.normal = normalize(vec3(face.z, 0.0, -face.x) * n.x + vec3(0.0, abs(n.y) + 0.35, 0.0) + face * sqrt(max(0.05, 1.0 - dot(n, n))));
      shade = t.b * mix(0.45, 1.1, smoothstep(0.15, 0.8, uv.y));
      cover2 = t.a;
    }
    vec3 twigs = mix(vec3(0.118, 0.100, 0.092), vec3(0.40, 0.37, 0.34), step(1.5, vVary.w) * step(vVary.w, 2.5) * 0.5);
    s.color = twigs * (0.45 + 0.9 * shade);
    s.snow = 0.30;
    leafy = 0.6;
  } else if (mat == 14) {
    vec2 t = foliage(3.0, uv);
    cover2 = t.y;
    s.color = mix(vec3(0.15, 0.105, 0.060), vec3(0.34, 0.27, 0.17), uv.y) * (0.35 + t.x);
    s.normal = vec3(0.0, 1.0, 0.0);
    s.snow = 0.25 + 0.6 * uv.y;
    leafy = 0.8;
  } else if (mat == 15) {
    s.color = vec3(0.6, 0.5, 0.35);
    s.emit = warm() * 7.0;
    s.snow = 0.0;
  } else if (mat == 18) {
    float boards = line(uv.y / 0.16, 0.05);
    s.color = mix(vec3(0.30, 0.225, 0.145), vec3(0.42, 0.335, 0.23), grain) * (1.0 - 0.5 * boards);
  } else if (mat == 19) {
    float lichen = smoothstep(0.52, 0.72, noise(vPosition.xz * 0.35 + vPosition.y * 0.4));
    s.color = mix(vec3(0.21, 0.195, 0.175), vec3(0.36, 0.335, 0.295), grain) * (0.7 + 0.6 * noise(vPosition.xz * 0.9 + vPosition.y));
    s.color = mix(s.color, vec3(0.30, 0.31, 0.22), lichen * 0.45);
    s.normal = normalize(s.normal + (vec3(noise(vPosition.xy * 0.6), noise(vPosition.yz * 0.6), noise(vPosition.xz * 0.6)) - 0.5) * 0.9);
  } else if (mat == 21) {
    s.color = vec3(0.80, 0.84, 0.91);
  } else {
    s.color = vec3(0.028, 0.026, 0.025);
  }

  // Soft, antialiased cut-outs: coverage comes from the alpha written at the end.
  if (cover2 < 0.999) {
    cover2 = clamp((cover2 - 0.42) / max(fwidth(cover2), 0.02) + 0.5, 0.0, 1.0);
    // Evenly spread from render to render, so few renders are needed.
    if (cover2 < (uGrain > 0.0 ? fract(hash2(gl_FragCoord.xy * 0.37) + hash(floor(length(vPosition - uCam) * 2.0)) + uGrain * 0.61803) : 0.06)) discard;
  }
  float range = length(vPosition - uCam);

  vec2 open = openSky(vPosition, s.normal);
  float ao = mix(0.34, 1.0, open.x);

  bool isWater = mat == 10 && s.gloss > 0.95;

  // Snow settles on surfaces that face up and are open to the sky.
  float level = smoothstep(0.30, 0.72, s.normal.y + (noise(vPosition.xz * 0.06) - 0.5) * 0.35);
  if (mat == 12 || mat == 20) level = smoothstep(0.10, 0.62, s.normal.y);
  if (mat == 13 || mat == 22) level = smoothstep(-0.1, 0.5, s.normal.y);
  if (mat == 11) level = smoothstep(0.25, 0.6, s.normal.y);
  float cover = level * s.snow * mix(0.12, 1.0, mat == 10 ? smoothstep(0.05, 0.35, open.x) : open.y);
  if (mat == 21) cover = 1.0;
  if (cover > 0.002) {
    vec3 powder = vec3(0.80, 0.84, 0.91);
    s.color = mix(s.color, powder, cover);
    s.gloss *= 1.0 - cover;
    vec2 g = vec2(noise(vPosition.xz * 0.10 + 0.02) - noise(vPosition.xz * 0.10), noise(vPosition.xz * 0.10 + vec2(0.0, 0.02)) - noise(vPosition.xz * 0.10));
    s.normal = normalize(s.normal + vec3(g.x, 0.0, g.y) * cover * (mat == 10 ? 0.0 : 0.7));
    leafy *= 1.0 - cover * 0.6;
    // Fresh powder glitters when the sun is on it.
    if (mat == 10 && range < 220.0) {
      float glint = texture(uNoise, vPosition.xz * 0.9 + view.xz * 0.35).a;
      s.emit += SUN_COLOR * smoothstep(0.985, 1.0, glint) * cover * 0.5 * sat(dot(s.normal, uLight) * 3.0) * shadowAt(vPosition, normalize(vNormal)) * smoothstep(220.0, 60.0, range);
    }
  }

  float ndl = dot(s.normal, uLight);
  float facing = mix(sat(ndl), sat(ndl * 0.6 + 0.4), leafy);
  float shade = facing > 0.0 ? shadowAt(vPosition, normalize(vNormal)) : 0.0;

  float sunlit = facing * shade;
  // The edge of a shadow on skin-like things (snow, leaves, cream paint) glows a little warm.
  vec3 light = SUN_COLOR * mix(vec3(sunlit), pow(vec3(sunlit), vec3(0.82, 1.0, 1.12)), 0.5);
  // Skylight. While you move it is estimated; at rest each render follows one ray, and they add up to the truth.
  vec3 around = skyBase(normalize(vec3(s.normal.x, max(s.normal.y, 0.0) + 0.45, s.normal.z))) * (0.5 + 0.5 * s.normal.y) * ao;
  if (uSkyRay[0].w > 0.5) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      float turned = dot(s.normal, uSkyRay[i].xyz);
      vec2 reaches = skyReaches(vPosition, normalize(vNormal), i);
      vec3 ray = min(skyBase(uSkyRay[i].xyz), vec3(2.2)) * 2.0 * mix(sat(turned), sat(turned * 0.6 + 0.4), leafy) * reaches.x;
      sum += mix(around, ray, reaches.y);
    }
    around = sum * 0.25;
  }
  // Snow throws light back up: blue from the sky, and gold where the sun is on it.
  vec3 bounce = vec3(0.30, 0.25, 0.25) * (0.62 - 0.5 * s.normal.y) * ao;
  light += (around * vec3(0.98, 1.22, 0.92) + bounce) * 0.86;
  // Light glowing through leaves.
  light += SUN_COLOR * leafy * shade * 0.35 * pow(sat(dot(-view, uLight)), 3.0);

  if (length(vPosition.xz) < 60.0) {
    for (int i = 0; i < 8; i++) {
      vec3 to = uLamps[i].xyz - vPosition;
      float d2 = dot(to, to);
      light += warm() * uLamps[i].w * mix(2.6, 0.3, sunlit) * (0.35 + 0.65 * sat(dot(s.normal, to) / sqrt(d2))) / (1.0 + d2 * 0.16);
    }
  }

  vec3 c = s.color * light + s.emit;
  if (s.gloss > 0.01) {
    vec3 bounced = reflect(-view, s.normal);
    float fresnel = isWater ? 0.03 + 0.97 * pow(1.0 - sat(dot(view, s.normal)), 5.0) : 0.05 + 0.5 * pow(1.0 - sat(dot(view, s.normal)), 4.0);
    vec3 mirror = isWater ? skyMap(normalize(vec3(bounced.x, max(bounced.y, 0.03), bounced.z))).rgb
      : skyBase(normalize(vec3(bounced.x, max(bounced.y, 0.03), bounced.z)));
    if (isWater) {
      // Suggest the tree line reflected at the far bank.
      mirror *= mix(vec3(0.22, 0.27, 0.20), vec3(1.0), smoothstep(0.10, 0.30, bounced.y + (noise(vPosition.xz * 0.05) - 0.5) * 0.12));
      if (uMirrorInfo.y > 0.0 && abs(vPosition.y - uMirrorInfo.x) < 0.4) {
        vec2 screen = gl_FragCoord.xy * uMirrorInfo.zw + s.normal.xz * vec2(0.55, 1.3) * min(1.0, 26.0 / range);
        mirror = texture(uMirror, clamp(screen, 0.002, 0.998)).rgb;
      }
    }
    float sun = pow(sat(dot(bounced, uLight)), isWater ? 420.0 : 34.0) * (isWater ? 5.0 : 0.5);
    c = mix(c, mirror * mix(0.6, 1.0, ao), fresnel * s.gloss) + SUN_COLOR * sun * shade * s.gloss;
  }
  outColor = vec4(min(haze(c, vPosition), vec3(12.0)), cover2);
}
`;

/** A triangle that covers the whole target. */
export const SCREEN_VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  gl_Position = vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
}
`;

/** Paints the whole sky once, with clouds of real depth, into a panorama. */
export const SKY_MAP_FRAGMENT = `${COMMON}
uniform highp sampler3D uPuffs;
in vec2 vUv;
out vec4 outColor;

float tex(vec2 p) { return textureLod(uNoise, p, 0.0).r; }

const float FLOOR = 1500.0;
const float THICK = 1050.0;

// Broken stratocumulus: long banks, edges worn away by billowing noise.
float cloudAt(vec3 p, bool fine) {
  float h = (p.y - FLOOR) / THICK;
  if (h < 0.0 || h > 1.0) return 0.0;
  // Banks lie across the view, as they do when weather clears from the west.
  vec2 q = vec2(p.x * 0.55 + p.z * 0.30, p.z * 1.05 - p.x * 0.18) * 0.000046 + vec2(0.13, 0.42);
  float body = tex(q) * 0.70 + textureLod(uNoise, q * 2.6 + 0.31, 0.0).g * 0.30;
  float d = body - 0.655 - h * h * 0.30 - (1.0 - smoothstep(0.0, 0.16, h)) * 0.07;
  if (d < -0.18) return 0.0;
  d += (textureLod(uPuffs, p / 2300.0, 0.0).r - 0.42) * 0.50;
  if (fine) d += (textureLod(uPuffs, p / 760.0 + 0.3, 0.0).r - 0.42) * 0.26 + (textureLod(uPuffs, p / 260.0 + 0.7, 0.0).r - 0.42) * 0.10;
  return smoothstep(0.0, 0.20, d);
}

void main() {
  float angle = (vUv.x - 0.5) * 6.2831853;
  float up = vUv.y * vUv.y;
  float flatness = sqrt(max(0.0, 1.0 - up * up));
  vec3 d = vec3(sin(angle) * flatness, up, -cos(angle) * flatness);
  vec3 c = skyBase(d);
  float through = 1.0;
  float s = dot(d, DISC);
  float toward = pow(sat(0.5 + 0.5 * s), 3.0);

  // High, thin cloud, lit pink from below.
  vec2 high = d.xz / (up + 0.10) * 0.055;
  float wisps = smoothstep(0.55, 0.90, tex(high * vec2(1.0, 2.6)) * 0.62 + tex(high * vec2(3.1, 6.0)) * 0.28 + tex(high * 9.0) * 0.1);
  wisps *= smoothstep(0.01, 0.10, up) * 0.22;
  c = mix(c, c * 0.5 + mix(vec3(0.52, 0.27, 0.32), vec3(1.4, 0.60, 0.24), toward), wisps);
  through *= 1.0 - wisps * 0.6;

  // March through the cloud layer.
  if (up > 0.012) {
    float near = FLOOR / up;
    float far = min((FLOOR + THICK) / up, near + 8000.0);
    const int STEPS = 72;
    float size = (far - near) / float(STEPS);
    float t = near + size * hash2(gl_FragCoord.xy);
    float g = 0.6;
    float phase = 0.62 + 0.5 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * s, 1.5);
    vec3 sunColor = mix(vec3(2.9, 0.80, 0.27), vec3(3.8, 1.16, 0.20), toward) * phase * 0.54;
    vec3 sum = vec3(0.0);
    float left = 1.0;
    // The sun is so low that it lights the clouds from the side and from beneath.
    vec3 toSun = normalize(vec3(DISC.x, -0.10, DISC.z));
    for (int i = 0; i < STEPS; i++) {
      vec3 p = d * t;
      float density = cloudAt(p, true);
      if (density > 0.0) {
        float depth = cloudAt(p + toSun * 90.0, false) + cloudAt(p + toSun * 260.0, false) * 1.5 + cloudAt(p + toSun * 620.0, false) * 1.9;
        float lit = 0.80 * exp(-depth * 1.15) + 0.20 * exp(-depth * 0.28);
        float h = (p.y - FLOOR) / THICK;
        vec3 here = sunColor * lit + mix(vec3(0.17, 0.15, 0.24), vec3(0.11, 0.17, 0.32), sat(h * 1.5));
        float solid = 1.0 - exp(-density * size * 0.0062);
        sum += here * solid * left;
        left *= 1.0 - solid;
        if (left < 0.02) break;
      }
      t += size;
    }
    // Clouds far off fade into the air near the horizon.
    float airy = exp(-near * 0.000020);
    c = c * left + mix(c * (1.0 - left), sum, airy);
    through *= left;
  }
  outColor = vec4(min(c, vec3(60.0)), through);
}
`;

export const SKY_FRAGMENT = `${COMMON}
uniform mat4 uInverse;
in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 far = uInverse * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 d = normalize(far.xyz / far.w - uCam);
  // Fray the painted clouds slightly, which hides the panorama's own resolution.
  vec2 at = vec2(atan(d.x, -d.z) * 2.3, d.y * 6.0);
  vec2 fray = vec2(textureLod(uNoise, at + 0.2, 0.0).g, textureLod(uNoise, at + 0.7, 0.0).g) - 0.5;
  vec4 painted = skyMap(normalize(d + vec3(-d.z * fray.x, fray.y * 0.6, d.x * fray.x) * 0.006 * smoothstep(0.03, 0.12, d.y)));
  float disc = smoothstep(0.99994, 0.99998, dot(d, DISC));
  outColor = vec4(min(painted.rgb + vec3(40.0, 22.0, 9.0) * disc * painted.a, vec3(40.0)), 1.0);
}
`;

/** Everything that keeps moving over the finished picture. One draw per effect: 0 snow, 1 chimney smoke, 2 lamp glow. */
export const PARTICLE_VERTEX = `${COMMON}
uniform mat4 uView;
uniform mat4 uProjection;
uniform float uTime;
uniform int uKind;
uniform float uPixels;      // pixels covered by one metre at one metre away
uniform vec4 uSpots[8];
out vec2 vUv;
out float vAlpha;
out float vAway;
out vec3 vColor;

void main() {
  int corner = gl_VertexID % 6;
  int id = gl_VertexID / 6;
  vec2 q = vec2(corner == 1 || corner == 2 || corner == 4 ? 1.0 : -1.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : -1.0);
  vUv = q;
  float seed = float(id);
  vec3 r = vec3(hash(seed + 0.13), hash(seed + 71.7), hash(seed + 193.3));
  vec3 right = vec3(uView[0][0], uView[1][0], uView[2][0]);
  vec3 up = vec3(uView[0][1], uView[1][1], uView[2][1]);
  vec3 forward = -vec3(uView[0][2], uView[1][2], uView[2][2]);
  vec3 p;

  if (uKind == 0) {
    // A box of slow snow around the camera, which wraps at its edges.
    vec3 size = vec3(96.0, 44.0, 84.0);
    p = r * size + vec3(0.32, -0.62 - 0.5 * r.x, 0.12) * uTime;
    p += vec3(sin(uTime * (0.35 + 0.4 * r.y) + seed), 0.0, cos(uTime * (0.3 + 0.4 * r.z) + seed * 1.7)) * (0.5 + 0.5 * r.x);
    vec3 base = uCam + forward * 42.0 - size * 0.5;
    p = mod(p - base, size) + base;
    float away = length(p - uCam);
    // Flakes close to the lens are large, soft and faint, as they are on film.
    float blur = 0.030 * max(0.0, 13.0 - away) / 13.0;
    float radius = max(0.042 + 0.038 * r.y, 1.0 * away / uPixels);
    float spread = radius + blur * 1.6;
    p += (right * q.x + up * q.y) * spread;
    vAlpha = smoothstep(2.0, 5.0, away) * (radius * radius) / (spread * spread) * mix(0.92, 0.62, smoothstep(20.0, 80.0, away));
    // Lit gold where you look towards the sun, blue-white elsewhere.
    float glow = pow(sat(dot(normalize(p - uCam), DISC)), 7.0);
    vColor = mix(vec3(0.86, 0.89, 0.97), vec3(1.0, 0.86, 0.68), glow);
  } else if (uKind == 1) {
    float age = fract(uTime * 0.042 + r.x);
    vec4 flue = uSpots[id % 2];
    p = flue.xyz + vec3(age * age * 4.2 + (r.y - 0.5) * age * 2.0, age * 6.5, (r.z - 0.5) * age * 2.0 - age);
    p += (right * q.x + up * q.y) * (0.32 + age * 1.9);
    vAlpha = smoothstep(0.0, 0.10, age) * pow(1.0 - age, 1.6) * 0.12;
    vColor = mix(vec3(0.95, 0.74, 0.62), vec3(0.72, 0.70, 0.80), age);
  } else {
    vec4 spot = uSpots[id % 8];
    p = spot.xyz + (right * q.x + up * q.y) * spot.w + normalize(uCam - spot.xyz) * 0.6;
    vAlpha = step(0.01, spot.w) * (0.9 + 0.1 * sin(uTime * 2.3 + seed * 2.0) * sin(uTime * 3.7 + seed));
    vColor = vec3(1.0, 0.60, 0.25);
  }
  vAway = length(p - uCam);
  gl_Position = uProjection * uView * vec4(p, 1.0);
}
`;

export const PARTICLE_FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform int uKind;
uniform highp sampler2D uDepth;
uniform vec2 uRange;        // near and far
uniform vec2 uScreen;       // 1 / canvas size
in vec2 vUv;
in float vAlpha;
in float vAway;
in vec3 vColor;
out vec4 outColor;
void main() {
  float d = length(vUv);
  if (d > 1.0 || vAlpha < 0.004) discard;
  // Hidden by whatever stands in front of it in the finished picture.
  float z = textureLod(uDepth, gl_FragCoord.xy * uScreen, 0.0).r * 2.0 - 1.0;
  float wall = 2.0 * uRange.x * uRange.y / (uRange.y + uRange.x - z * (uRange.y - uRange.x));
  if (vAway > wall * 1.12 + 0.6) discard;
  float a = vAlpha * (uKind == 0 ? smoothstep(1.0, 0.35, d) : uKind == 1 ? smoothstep(1.0, 0.0, d) : pow(1.0 - d, 2.6) * 0.42);
  // Premultiplied; glows add light instead of covering what is behind.
  outColor = vec4(vColor * a, uKind == 2 ? 0.0 : a);
}
`;
