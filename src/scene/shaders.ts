export const vertex = /* glsl */ `#version 300 es
precision highp float;

in vec3 position;
in vec3 normal;

in vec3 logo;
in vec3 logoSize;
in vec3 wall;
in vec3 wallSize;
in vec4 traits;
in float failed;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uArrive;
uniform float uScatter;
uniform float uFocus;
uniform float uOpen;
uniform float uStream;
uniform vec2 uWall;

out vec3 vNormal;
out vec3 vPlace;
out vec3 vInside;
out vec3 vSize;
out vec4 vTraits;
out float vFailed;
out float vWall;
out float vDepth;

float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float settle(float x) { x = clamp(x, 0.0, 1.0); return 1.0 - pow(1.0 - x, 4.0); }

void main() {
  float random = traits.x;

  // Every bar leaves at its own moment, so the logo comes apart row by row
  float scatter = ease((uScatter - random * 0.45) / 0.55);
  scatter = mix(1.0, scatter, traits.w);
  if (failed > 0.5) scatter = ease(uScatter);

  // Requests pass from right to left and come back on the other side
  vec3 passing = wall;
  float moving = uStream * traits.y * (1.0 - failed);
  passing.x = mod(wall.x - moving + uWall.x, uWall.x * 2.0) - uWall.x;

  vec3 center = mix(logo, passing, scatter);
  vec3 size = mix(logoSize, wallSize, scatter);
  center.z += sin(scatter * 3.14159) * (6.0 * random - 1.0) * traits.w;

  // At first the logo arrives from the sides, as traffic does
  float arrive = settle((uArrive - random * 0.35 - (logo.y + 10.0) * 0.012) / 0.5);
  float side = traits.z > 0.5 ? 1.0 : -1.0;
  center.x += (1.0 - arrive) * side * (34.0 + 30.0 * random) * traits.w * (1.0 - scatter);
  size.x *= mix(1.0 + 3.0 * (1.0 - arrive), 1.0, 1.0 - traits.w);

  // The logo breathes: every bar slides a little on its own
  center.z += sin(uTime * 0.7 + random * 6.283) * 0.16 * traits.w * (1.0 - scatter);

  // The failed request stays in front and everything else steps back
  center.z -= uFocus * (1.0 - failed) * 10.0;
  if (failed > 0.5) {
    size.x = mix(size.x, 90.0, uOpen);
    size.y = mix(size.y, 0.09, uOpen);
    size.z = mix(size.z, 0.05, uOpen);
  }

  vec4 seen = modelViewMatrix * vec4(center + position * size, 1.0);
  vNormal = normalize(mat3(modelViewMatrix) * normal);
  vPlace = center + position * size;
  vInside = position * size;
  vSize = size;
  vTraits = traits;
  vFailed = failed;
  vWall = scatter;
  vDepth = -seen.z;
  gl_Position = projectionMatrix * seen;
}
`

export const fragment = /* glsl */ `#version 300 es
precision highp float;

in vec3 vNormal;
in vec3 vPlace;
in vec3 vInside;
in vec3 vSize;
in vec4 vTraits;
in float vFailed;
in float vWall;
in float vDepth;

uniform float uTime;
uniform float uFocus;
uniform float uOpen;
uniform float uCalm;
uniform float uDistance;
uniform vec3 uPointer;
uniform vec3 uBackground;
uniform vec3 uRed;

out vec4 color;

/** A line of one pixel along the edges of the face that is seen. */
float outline() {
  vec3 toEdge = vSize * 0.5 - abs(vInside);
  vec3 width = max(fwidth(vInside), vec3(1e-4));
  vec3 near = 1.0 - smoothstep(vec3(0.6), vec3(1.6), toEdge / width);
  // On each face one of the three axes is always at its edge, so the second closest one is the outline
  float a = max(near.x, near.y), b = min(near.x, near.y);
  return max(b, min(a, near.z));
}

void main() {
  vec3 n = normalize(vNormal);
  float key = max(dot(n, normalize(vec3(-0.45, 0.75, 0.55))), 0.0);
  float rim = pow(max(dot(n, normalize(vec3(0.9, 0.25, -0.1))), 0.0), 1.5);
  float front = max(n.z, 0.0);

  // Light travels through the logo the way requests travel through an app
  float along = vPlace.x * 0.5 - vPlace.y * 0.35 + vTraits.x * 2.5;
  float wave = fract(along / 26.0 - uTime * 0.11);
  float pulse = smoothstep(0.0, 0.03, wave) * (1.0 - smoothstep(0.03, 0.32, wave));

  float reach = length(vPlace.xy - uPointer.xy);
  float lamp = uPointer.z / (1.0 + reach * reach * 0.09);

  // Some bars are hollow and some are full, like the steps of a trace
  float full = step(0.42, vTraits.z);
  float shade = mix(0.10, 0.34 + 0.52 * vTraits.x, full);
  float inLogo = shade * (0.30 + 0.75 * key + 0.35 * front) + rim * 0.26 + pulse * (0.10 + 0.34 * full) + lamp * 0.35;
  float inWall = mix(0.05, 0.17, full * vTraits.x) + lamp * 0.35 + 0.04 * key;
  // Traffic stays quiet while the logo is there
  inWall *= mix(0.75, 1.0, uCalm);
  float light = mix(inLogo, inWall, vWall);

  float edge = outline();
  float edgeLight = mix(0.42 + 0.4 * pulse + lamp * 0.6, 0.20 + lamp * 0.5, vWall);
  // Dark bars get a bright edge and bright ones a dark edge, so neighbors never melt together
  light = mix(light, light > edgeLight ? light * 0.62 : edgeLight, edge);

  vec3 seen = mix(uBackground, vec3(0.955, 0.965, 0.97), clamp(light, 0.0, 1.0));

  float redLight = mix(0.62 + 0.5 * key + 0.25 * sin(uTime * 3.0) * 0.4, 1.0, max(uFocus, uOpen));
  vec3 red = uRed * redLight + vec3(1.0, 0.75, 0.75) * edge * 0.22;
  seen = mix(seen, red, vFailed);

  // Far bars fade into the page, and all but one do when that one matters
  float fog = smoothstep(uDistance + 4.0, uDistance + 34.0, vDepth) * mix(1.0, 0.85, vWall);
  float behind = (1.0 - vFailed) * max(fog, uFocus * 0.86);
  // And those that are too close, so none of them covers the text
  float close = (1.0 - vFailed) * vWall * (1.0 - smoothstep(uDistance * 0.45, uDistance * 0.8, vDepth));
  color = vec4(mix(seen, uBackground, clamp(max(behind, close), 0.0, 1.0)), 1.0);
}
`
