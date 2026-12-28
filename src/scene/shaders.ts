const light = /* glsl */ `
uniform vec3 uLamp;
uniform vec3 uLight;
uniform float uReach;
uniform float uDust;
uniform float uLampSize;

float fade(float distance) { return 1.0 / (1.0 + pow(distance / uReach, 2.0)); }
float noise(vec2 pixel) { return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715)))); }

/** The light that hangs in the air between the eye and a point, for a lamp without anything in its way. */
float air(vec3 eye, vec3 ray, float far) {
  vec3 to = uLamp - eye;
  float along = dot(to, ray);
  float beside = sqrt(max(dot(to, to) - along * along, 0.0) + uLampSize * uLampSize);
  return (atan((far - along) / beside) + atan(along / beside)) / beside;
}
`

export const BAR_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 middle;
layout(location = 3) in vec3 size;
layout(location = 4) in vec4 look;
uniform mat4 uView;
uniform float uMirror;
out vec3 vPoint;
out vec3 vInside;
flat out vec3 vNormal;
flat out vec3 vSize;
flat out vec4 vLook;
void main() {
  vInside = position * size;
  vPoint = middle + vInside;
  vNormal = normal;
  vSize = size;
  vLook = look;
  gl_Position = uView * vec4(vPoint.x, vPoint.y * uMirror, vPoint.z, 1.0);
}
`

export const BAR_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${light}
uniform vec3 uEye;
uniform float uMirror;
uniform float uFill;
in vec3 vPoint;
in vec3 vInside;
flat in vec3 vNormal;
flat in vec3 vSize;
flat in vec4 vLook;
out vec4 color;

/** A thin line along the edges of a bar. */
float outline() {
  vec3 width = max(fwidth(vInside), vec3(1e-4));
  vec3 near = 1.0 - smoothstep(vec3(0.5), vec3(1.7), (vSize * 0.5 - abs(vInside)) / width);
  // On each face one of the three axes is always at its edge, so the second closest one is the outline
  float a = max(near.x, near.y), b = min(near.x, near.y);
  float line = max(b, min(a, near.z));
  // Bars that are only a few pixels high would be nothing but edge
  vec3 pixels = vSize / width;
  return line * smoothstep(3.0, 9.0, min(max(pixels.x, pixels.y), max(min(pixels.x, pixels.y), pixels.z)));
}

void main() {
  if (vPoint.y < 0.0) discard;
  float pale = vLook.x, red = vLook.y, white = vLook.z, seed = vLook.w;
  vec3 to = uLamp - vPoint;
  float distance = length(to);
  vec3 l = to / distance;
  vec3 view = normalize(uEye - vPoint);
  float facing = dot(vNormal, l);
  float wrapped = max(0.0, (facing + 0.12) / 1.12);
  float grazing = pow(1.0 - abs(dot(vNormal, view)), 3.0);
  float shine = pow(max(dot(reflect(-l, vNormal), view), 0.0), 18.0);
  float edges = outline();
  float reaches = fade(distance);
  vec3 lit = uLight * reaches * (pale * wrapped * 0.75 + (grazing * 0.45 + shine * 0.9) * wrapped + edges * (0.05 + 0.32 * max(facing + 0.45, 0.0)));
  // A little light from the side of the camera, so nothing is only a hole
  lit += pale * uFill * (0.45 + 0.4 * max(vNormal.y, 0.0) + 0.25 * abs(vNormal.z)) + edges * uFill * 0.7;
  vec3 glow = red * vec3(2.6, 0.075, 0.035) * (0.62 + 0.3 * abs(vNormal.z) + 0.25 * grazing + 0.25 * max(vNormal.y, 0.0)) + red * edges * vec3(1.2, 0.35, 0.3);
  color = vec4(mix(lit, lit * 0.25, min(red, 1.0)) + glow + white * vec3(1.0, 0.98, 0.95), 1.0);
  if (uMirror < 0.0) {
    vec3 ray = vPoint - uEye;
    float far = length(ray);
    color.rgb += uLight * uDust * air(uEye, ray / far, far);
  }
}
`

export const SCREEN_VERTEX = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  gl_Position = vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
}
`

/** What the wet floor mirrors where there is no bar: the light in the air. */
export const SKY_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${light}
uniform mat4 uToWorld;
uniform vec3 uEye;
in vec2 vUv;
out vec4 color;
void main() {
  vec4 far = uToWorld * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 ray = normalize(far.xyz / far.w - vec3(uEye.x, -uEye.y, uEye.z));
  ray.y = -ray.y;
  color = vec4(uLight * uDust * air(uEye, ray, 260.0), 1.0);
}
`

export const FLOOR_VERTEX = /* glsl */ `#version 300 es
precision highp float;
uniform mat4 uView;
uniform vec3 uEye;
out vec3 vPoint;
void main() {
  vec2 at = vec2(gl_VertexID % 2, gl_VertexID / 2) * 2.0 - 1.0;
  vPoint = vec3(uEye.x + at.x * 260.0, 0.0, uEye.z + at.y * 260.0);
  gl_Position = uView * vec4(vPoint, 1.0);
}
`

export const FLOOR_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
${light}
uniform vec3 uEye;
uniform sampler2D uMirrored;
uniform vec2 uScreen;
in vec3 vPoint;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bumps(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

void main() {
  vec3 toEye = uEye - vPoint;
  float away = length(toEye);
  vec3 view = toEye / away;
  // Wet in some places and only damp in others
  float wet = smoothstep(0.25, 0.75, bumps(vPoint.xz * 0.22) * 0.65 + bumps(vPoint.xz * 0.9) * 0.35);
  float rough = mix(0.035, 0.008, wet);
  vec2 uv = gl_FragCoord.xy / uScreen;
  vec2 wave = vec2(bumps(vPoint.xz * 5.0) - 0.5, bumps(vPoint.xz * 5.0 + 40.0) - 0.5) * 0.014 / (1.0 + away * 0.05);
  vec3 mirrored = vec3(0.0);
  float jitter = noise(gl_FragCoord.xy) - 0.5;
  for (int i = 0; i < 7; i++) {
    float t = (float(i) - 3.0 + jitter) / 3.0;
    mirrored += textureLod(uMirrored, uv + wave + vec2(jitter * rough * 0.25, t * rough * 1.6), mix(2.6, 1.0, wet)).rgb;
  }
  mirrored /= 7.0;
  float fresnel = mix(0.16, 0.95, pow(1.0 - max(view.y, 0.0), 3.0)) * mix(0.55, 1.0, wet);
  vec3 to = uLamp - vPoint;
  float distance = length(to);
  vec3 lit = uLight * fade(distance) * max(to.y / distance, 0.0) * mix(0.09, 0.035, wet);
  color = vec4(mirrored * fresnel * 0.8 + lit, 1.0);
}
`

/** The names of the steps, above their doors. */
export const WORD_VERTEX = /* glsl */ `#version 300 es
precision highp float;
uniform mat4 uView;
uniform vec4 uPlace;
uniform vec2 uSize;
uniform vec2 uRow;
out vec2 vUv;
void main() {
  vec2 at = vec2(gl_VertexID % 2, gl_VertexID / 2);
  vUv = vec2(at.x, mix(uRow.x, uRow.y, 1.0 - at.y));
  gl_Position = uView * vec4(uPlace.x, uPlace.y + (at.y - 0.5) * uSize.y, uPlace.z + (at.x - 0.5) * uSize.x, 1.0);
}
`
export const WORD_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uWords;
uniform vec3 uInk;
in vec2 vUv;
out vec4 color;
void main() {
  float ink = texture(uWords, vUv).r;
  if (ink < 0.02) discard;
  color = vec4(uInk * ink, ink);
}
`

/** White where the lamp can be seen past everything that stands in front of it. */
export const SEEN_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uDepth;
uniform vec2 uRange;
uniform float uLampDepth;
in vec2 vUv;
out vec4 color;
void main() {
  vec2 pixel = 1.0 / vec2(textureSize(uDepth, 0));
  float seen = 0.0;
  for (int i = 0; i < 4; i++) {
    float depth = texture(uDepth, vUv + (vec2(i % 2, i / 2) - 0.5) * pixel * 1.6).r * 2.0 - 1.0;
    float away = 2.0 * uRange.x * uRange.y / (uRange.y + uRange.x - depth * (uRange.y - uRange.x));
    seen += smoothstep(uLampDepth - 1.0, uLampDepth + 0.5, away);
  }
  color = vec4(seen * 0.25);
}
`

/** Smears the picture along the lines that come from the lamp. Two passes of this are shafts of light. */
export const SMEAR_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uFrom;
uniform vec2 uCenter;
uniform float uLength;
in vec2 vUv;
out vec4 color;
float noise(vec2 pixel) { return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec2 way = (uCenter - vUv) * uLength / 14.0;
  vec2 at = vUv + way * (uLength > 0.5 ? noise(gl_FragCoord.xy) : 0.0);
  float sum = 0.0, total = 0.0;
  for (int i = 0; i < 14; i++) {
    float weight = 1.0 - float(i) * 0.035;
    vec2 uv = clamp(at, 0.001, 0.999);
    sum += texture(uFrom, uv).r * weight;
    total += weight;
    at += way;
  }
  color = vec4(sum / total);
}
`

/** Puts the light that hangs in the air over the picture. */
export const AIR_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
${light}
uniform sampler2D uScene;
uniform sampler2D uDepth;
uniform sampler2D uShafts;
uniform mat4 uToWorld;
uniform vec3 uEye;
uniform float uShade;
in vec2 vUv;
out vec4 color;
void main() {
  vec4 far = uToWorld * vec4(vUv * 2.0 - 1.0, texture(uDepth, vUv).r * 2.0 - 1.0, 1.0);
  vec3 ray = far.xyz / far.w - uEye;
  float surface = length(ray);
  float shafts = texture(uShafts, vUv).r;
  float hanging = air(uEye, ray / surface, surface);
  color = vec4(texture(uScene, vUv).rgb + uLight * uDust * hanging * mix(1.0, shafts, uShade), 1.0);
}
`

export const SHRINK_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uFrom;
uniform float uFirst;
in vec2 vUv;
out vec4 color;
void main() {
  vec2 pixel = 1.0 / vec2(textureSize(uFrom, 0));
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 c = texture(uFrom, vUv + (vec2(i % 2, i / 2) * 2.0 - 1.0) * pixel).rgb;
    // Only what is too bright for the screen blooms
    if (uFirst > 0.5) c = min(max(c - 0.9, 0.0), vec3(12.0));
    sum += c;
  }
  color = vec4(sum * 0.25, 1.0);
}
`

export const GROW_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uFrom;
in vec2 vUv;
out vec4 color;
void main() {
  vec2 pixel = 1.0 / vec2(textureSize(uFrom, 0));
  vec3 sum = texture(uFrom, vUv).rgb * 4.0;
  for (int i = 0; i < 4; i++) {
    vec2 at = vec2(i % 2, i / 2) * 2.0 - 1.0;
    sum += texture(uFrom, vUv + at * pixel).rgb;
    sum += texture(uFrom, vUv + (i < 2 ? vec2(at.x, 0.0) : vec2(0.0, i == 2 ? 1.0 : -1.0)) * pixel * 1.4).rgb * 2.0;
  }
  color = vec4(sum / 16.0, 1.0);
}
`

export const FINAL_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uTime;
uniform float uRush;
uniform float uFlood;
in vec2 vUv;
out vec4 color;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 off = vUv - 0.5;
  // The edges of the lens pull the colors apart, more when it is fast
  vec2 split = off * dot(off, off) * (0.004 + 0.02 * uRush);
  vec3 c = vec3(texture(uScene, vUv + split).r, texture(uScene, vUv).g, texture(uScene, vUv - split).b);
  c += texture(uBloom, vUv).rgb * 0.24;
  c = 1.0 - exp(-c);
  c *= 1.0 - dot(off, off) * 0.42;
  c += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.022;
  color = vec4(mix(c, vec3(1.0), uFlood), 1.0);
}
`
