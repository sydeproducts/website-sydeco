// Single shared WebGL canvas on the GSAP clock, rendered inside #gl across navigations.
// Disabled automatically under prefers-reduced-motion, Save-Data, or missing WebGL.
import { Renderer, Transform, Program, Mesh, Vec2, Triangle } from "ogl";
import { gsap } from "gsap";
import { scrollState } from "../scroll";
import { isMobile, isTouch, prefersReducedMotion } from "../env";

type UniformMap = Record<string, { value: unknown }>;

let renderer: Renderer | null = null;
let vw = 0;
let vh = 0;
let time = 0;
let velocity = 0;
let bg: { scene: Transform; program: Program; mesh: Mesh } | null = null;
const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

export function glSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl");
  } catch {
    return false;
  }
}

const targetDpr = () =>
  isMobile() || isTouch() ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

export function initGL(): void {
  if (renderer || !glSupported()) return;
  renderer = new Renderer({
    dpr: targetDpr(),
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  const gl = renderer.gl;
  gl.canvas.classList.add("gl-canvas");
  gl.canvas.setAttribute("aria-hidden", "true");
  (document.getElementById("gl") || document.body).appendChild(gl.canvas);
  document.documentElement.classList.add("gl-on");
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener(
    "pointermove",
    (e) => {
      if (vw > 0 && vh > 0) {
        mouse.tx = e.clientX / vw;
        mouse.ty = 1 - e.clientY / vh;
      }
    },
    { passive: true }
  );
  gsap.ticker.add(render);
}

/** Re-attach the persistent GL canvas after a soft Next.js root-layout swap (e.g. 404 -> locale). */
export function ensureGLHost(): void {
  if (!renderer) {
    initGL();
    return;
  }
  const host = document.getElementById("gl") || document.body;
  if (!renderer.gl.canvas.isConnected || renderer.gl.canvas.parentElement !== host) {
    host.appendChild(renderer.gl.canvas);
  }
  document.documentElement.classList.add("gl-on");
  resize();
}

function clearBackground(): void {
  if (!bg) return;
  bg.mesh.setParent(null);
  bg.program.remove?.();
  bg = null;
}

/**
 * Fullscreen shader layer drawn under DOM content (cool paper fields, grids, light).
 * Built-in uniforms: uTime (s), uResolution (px), uScroll (0..1), uScrollY (px),
 * uVelocity (smoothed scroll velocity), uMouse (0..1 smoothed). Varying: vUv.
 */
export function setBackground(
  fragment: string,
  uniforms: UniformMap = {}
): Program | null {
  if (!renderer) return null;
  clearBackground();
  const gl = renderer.gl;
  const program = new Program(gl, {
    vertex: `attribute vec2 uv; attribute vec2 position; varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`,
    fragment,
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: new Vec2(vw, vh) },
      uScroll: { value: 0 },
      uScrollY: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new Vec2(0.5, 0.5) },
      ...uniforms,
    },
    depthTest: false,
    depthWrite: false,
  });
  const bgScene = new Transform();
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  mesh.setParent(bgScene);
  bg = { scene: bgScene, program, mesh };
  return program;
}

function resize(): void {
  if (!renderer) return;
  vw = window.innerWidth;
  vh = window.innerHeight;
  renderer.dpr = targetDpr();
  renderer.setSize(vw, vh);
}

function render(t: number): void {
  if (!renderer || document.hidden || !bg) return;
  time = t;
  const s = scrollState();
  const target = Math.max(-40, Math.min(40, s.velocity));
  velocity += (target - velocity) * 0.12;
  mouse.x += (mouse.tx - mouse.x) * 0.08;
  mouse.y += (mouse.ty - mouse.y) * 0.08;
  const u = bg.program.uniforms;
  (u.uTime as { value: number }).value = time;
  (u.uResolution as { value: Vec2 }).value.set(vw, vh);
  (u.uScroll as { value: number }).value = s.progress;
  (u.uScrollY as { value: number }).value = s.y;
  (u.uVelocity as { value: number }).value = velocity;
  (u.uMouse as { value: Vec2 }).value.set(mouse.x, mouse.y);
  renderer.render({ scene: bg.scene });
}
