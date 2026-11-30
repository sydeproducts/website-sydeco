// Sovereign Ledger fullscreen background fragment shader.
// Renders on #gl in Cool Paper (#F5F6F6) + Teal Wash (#DFF0F2) tones so all dark ink
// and muted copy preserve WCAG AA+ contrast across every viewport and scroll position.
export const ledgerBgFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform float uScroll;
uniform float uScrollY;
uniform float uVelocity;
uniform vec2 uMouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  float aspect = res.x / res.y;
  vec2 uv = vUv;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // Sovereign Ledger palette: Cool Paper (#F5F6F6), Paper (#FFFFFF), Hairline (#D9DEDE), Teal Wash (#DFF0F2)
  vec3 coolPaper = vec3(0.9608, 0.9647, 0.9647);
  vec3 purePaper = vec3(0.9960, 0.9980, 0.9980);
  vec3 tealWash  = vec3(0.8745, 0.9412, 0.9490);
  vec3 deepWash  = vec3(0.7920, 0.8960, 0.9080);
  vec3 ruleInk   = vec3(0.8400, 0.8750, 0.8800);
  vec3 tickTeal  = vec3(0.5100, 0.7700, 0.8000);

  // Scroll-coupled normalized coordinate space in CSS pixels (~240x160 cells)
  vec2 px = uv * res;
  float scrollPx = uScrollY;
  vec2 gridCoord = vec2(px.x, (res.y - px.y) + scrollPx * 0.65);

  // Architectural ledger rule spacing
  float cellX = 240.0;
  float cellY = 160.0;
  vec2 cellUv = vec2(fract(gridCoord.x / cellX), fract(gridCoord.y / cellY));
  vec2 distEdge = min(cellUv, 1.0 - cellUv) * vec2(cellX, cellY);

  // Crisp 1px hairline ledger grid rules
  float lineX = 1.0 - smoothstep(0.0, 1.35, distEdge.x);
  float lineY = 1.0 - smoothstep(0.0, 1.35, distEdge.y);
  float gridLine = max(lineX, lineY);

  // Crosshair registration ticks at grid intersections
  float nearX = smoothstep(7.0, 0.0, distEdge.x);
  float nearY = smoothstep(7.0, 0.0, distEdge.y);
  float crossTick = max(
    (1.0 - smoothstep(0.0, 1.5, distEdge.x)) * nearY,
    (1.0 - smoothstep(0.0, 1.5, distEdge.y)) * nearX
  );

  // Slow calibrated inspection wave + velocity responsiveness
  float t = uTime * 0.58;
  float vel = clamp(uVelocity * 0.025, -0.45, 0.45);
  float sweep = 0.5 + 0.5 * sin(uv.y * 3.14159 - t * 1.45 + uv.x * 1.6 - uScroll * 4.0);
  float scanHorizon = exp(-pow(fract(uv.y - t * 0.14 - uScroll * 0.4) - 0.5, 2.0) * 42.0);
  float pulse = 0.5 + 0.5 * sin((gridCoord.x * 0.0045 + gridCoord.y * 0.0035) - t * 2.1);

  // Twin analytic telemetry contour ribbons across the ledger ground
  float c1 = sin(p.x * 2.1 + t * 0.72 + uScroll * 2.4 + vel * 0.6) * 0.15
           + cos(p.x * 4.3 - t * 0.48) * 0.05;
  float ribbon1 = smoothstep(0.30, 0.0, abs(p.y - c1 + 0.12));

  float c2 = cos(p.x * 1.7 - t * 0.62 - uScroll * 1.8 - vel * 0.4) * 0.16
           + sin(p.x * 3.5 + t * 0.42) * 0.045;
  float ribbon2 = smoothstep(0.34, 0.0, abs(p.y - c2 - 0.16));

  // Crisp precision contour line tracking telemetry wave 1
  float contourLine = 1.0 - smoothstep(0.0, 0.0055, abs(p.y - c1 + 0.12));

  // Pointer resonance halo (soft paper lift + awakened intersection ticks)
  vec2 m = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  float mouseDist = length(p - m);
  float mouseHalo = smoothstep(0.68, 0.0, mouseDist);

  // Compose layer by layer staying bright (>= 0.89 luminance for WCAG AA+ ink)
  vec3 col = mix(coolPaper, tealWash, clamp(ribbon1 * 0.62 + ribbon2 * 0.48 + sweep * 0.22 + scanHorizon * 0.34, 0.0, 1.0));
  col = mix(col, deepWash, contourLine * 0.58 + scanHorizon * 0.16);
  col = mix(col, purePaper, mouseHalo * 0.42);

  // Subtle velocity horizontal scan-shimmer when actively scrolling
  float velBand = abs(vel) * (0.5 + 0.5 * sin(uv.y * 40.0 + uTime * 8.0)) * 0.18;
  col = mix(col, tealWash, velBand);

  // Draw subtle ledger grid & teal registration crosshairs
  col = mix(col, ruleInk, gridLine * (0.28 + sweep * 0.14));
  float tickStrength = 0.25 + 0.55 * pulse + mouseHalo * 0.45;
  col = mix(col, tickTeal, crossTick * clamp(tickStrength, 0.0, 0.85));

  // Tactile archival paper micro-grain
  float grain = (hash(px + fract(uTime * 0.5) * 19.0) - 0.5) * 0.014;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}
`;
