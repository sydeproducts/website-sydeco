// Single shared WebGL canvas on the GSAP clock, rendered inside #gl across navigations.
// Disabled automatically under prefers-reduced-motion, Save-Data, or missing WebGL.
import {
  Renderer,
  Camera,
  Transform,
  Plane,
  Program,
  Mesh,
  Texture,
  Vec2,
  Triangle,
} from "ogl";
import { gsap } from "gsap";
import { vertex, imageFragment, proceduralFragment } from "./shaders";
import { scrollState } from "../scroll";
import { isMobile, isTouch, prefersReducedMotion } from "../env";

type UniformMap = Record<string, { value: unknown }>;

type Item = {
  el: HTMLElement;
  mesh: Mesh;
  program: Program;
  hover: { v: number };
  revealed: boolean;
  scrub: boolean;
  io?: IntersectionObserver;
  off: () => void;
};

let renderer: Renderer | null = null;
let camera: Camera;
let scene: Transform;
let geometry: Plane;
const items: Item[] = [];
const textures = new Map<string, Texture>();
let vw = 0;
let vh = 0;
let time = 0;
let velocity = 0;
let bg: { scene: Transform; program: Program; mesh: Mesh } | null = null;
const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

const hex = (h: string) => {
  const n = parseInt(h.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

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
  camera = new Camera(gl, { near: -10, far: 10 });
  camera.position.z = 1;
  scene = new Transform();
  geometry = new Plane(gl, { widthSegments: 24, heightSegments: 24 });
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

export function clearBackground(): void {
  if (!bg) return;
  bg.mesh.setParent(null);
  bg.program.remove?.();
  bg = null;
}

function resize(): void {
  if (!renderer) return;
  vw = window.innerWidth;
  vh = window.innerHeight;
  renderer.dpr = targetDpr();
  renderer.setSize(vw, vh);
  camera.orthographic({
    left: -vw / 2,
    right: vw / 2,
    top: vh / 2,
    bottom: -vh / 2,
    near: -10,
    far: 10,
  });
}

function loadTexture(img: HTMLImageElement, program: Program): void {
  const src = img.currentSrc || img.src;
  const gl = renderer!.gl;
  let tex = textures.get(src);
  const apply = (t: Texture) => {
    (program.uniforms.tMap as { value: Texture }).value = t;
    const im = t.image as HTMLImageElement;
    (program.uniforms.uImage as { value: Vec2 }).value.set(
      im.naturalWidth || 1,
      im.naturalHeight || 1
    );
  };
  if (tex) {
    apply(tex);
    return;
  }
  tex = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR });
  textures.set(src, tex);
  const im = new Image();
  im.crossOrigin = "anonymous";
  im.decoding = "async";
  im.onload = () => {
    tex!.image = im;
    apply(tex!);
  };
  im.src = src;
}

function add(el: HTMLElement): void {
  if (!renderer) return;
  const gl = renderer.gl;
  const procedural = el.dataset.gl === "procedural";
  const uniforms: UniformMap = {
    uPlane: { value: new Vec2(1, 1) },
    uTime: { value: 0 },
    uHover: { value: 0 },
    uVelocity: { value: 0 },
    uReveal: { value: el.hasAttribute("data-gl-instant") ? 1 : 0 },
    uMouse: { value: new Vec2(0.5, 0.5) },
  };
  if (procedural) {
    const [c1, c2, c3] = (el.dataset.colors || "#1c1e1f,#484848,#dff0f2")
      .split(",")
      .map(hex);
    Object.assign(uniforms, {
      uC1: { value: c1 },
      uC2: { value: c2 },
      uC3: { value: c3 },
      uSeed: { value: parseFloat(el.dataset.seed || "1") },
    });
  } else {
    const blank = new Texture(gl, {
      image: new Uint8Array([0, 0, 0, 0]),
      width: 1,
      height: 1,
    });
    Object.assign(uniforms, {
      tMap: { value: blank },
      uImage: { value: new Vec2(1, 1) },
    });
  }
  const program = new Program(gl, {
    vertex,
    fragment: procedural ? proceduralFragment : imageFragment,
    uniforms,
    transparent: true,
  });
  const mesh = new Mesh(gl, { geometry, program });
  mesh.setParent(scene);
  const img = el.querySelector("img");
  if (img && !procedural) {
    if (img.complete && img.naturalWidth) loadTexture(img, program);
    else {
      img.addEventListener("load", () => loadTexture(img, program), {
        once: true,
      });
    }
  }
  const hover = { v: 0 };
  const enter = () =>
    gsap.to(hover, { v: 1, duration: 0.9, ease: "expo.out" });
  const leave = () =>
    gsap.to(hover, { v: 0, duration: 0.9, ease: "expo.out" });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    (program.uniforms.uMouse as { value: Vec2 }).value.set(
      (e.clientX - r.left) / Math.max(1, r.width),
      1 - (e.clientY - r.top) / Math.max(1, r.height)
    );
  };
  el.addEventListener("pointerenter", enter);
  el.addEventListener("pointerleave", leave);
  el.addEventListener("pointermove", move);
  const scrub = el.hasAttribute("data-gl-scrub");
  const item: Item = {
    el,
    mesh,
    program,
    hover,
    revealed: false,
    scrub,
    off: () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointermove", move);
    },
  };
  if (!el.hasAttribute("data-gl-instant") && !scrub) {
    item.io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !item.revealed) {
          item.revealed = true;
          gsap.to(program.uniforms.uReveal as gsap.TweenTarget, {
            value: 1,
            duration: parseFloat(el.dataset.glDuration || "1.6"),
            ease: "expo.out",
            delay: parseFloat(el.dataset.delay || "0"),
          });
          item.io?.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    item.io.observe(el);
  }
  items.push(item);
}

/** Scan a page for [data-gl] elements. Call on every page load. */
export function mountGL(root: ParentNode = document): void {
  if (!renderer) return;
  root.querySelectorAll<HTMLElement>("[data-gl]").forEach(add);
}

/** Remove all planes before a page swap; textures stay cached. */
export function unmountGL(): void {
  while (items.length) {
    const it = items.pop()!;
    it.off();
    it.io?.disconnect();
    it.mesh.setParent(null);
    it.program.remove?.();
  }
}

/** Fade every plane out as part of a page-leave transition. */
export function hideGL(duration = 0.6) {
  return gsap.to(
    items.map((i) => i.program.uniforms.uReveal),
    { value: 0, duration, ease: "expo.in" }
  );
}

function render(t: number): void {
  if (!renderer || document.hidden) return;
  time = t;
  const s = scrollState();
  const target = Math.max(-40, Math.min(40, s.velocity));
  velocity += (target - velocity) * 0.12;
  let visible = 0;
  for (const it of items) {
    const r = it.el.getBoundingClientRect();
    const onScreen = r.bottom > -100 && r.top < vh + 100 && r.width > 0;
    it.mesh.visible = onScreen;
    if (!onScreen) continue;
    visible++;
    it.mesh.scale.set(r.width, r.height, 1);
    it.mesh.position.set(
      r.left + r.width / 2 - vw / 2,
      vh / 2 - (r.top + r.height / 2),
      0
    );
    const u = it.program.uniforms;
    (u.uPlane as { value: Vec2 }).value.set(r.width, r.height);
    (u.uTime as { value: number }).value = time;
    (u.uHover as { value: number }).value = it.hover.v;
    (u.uVelocity as { value: number }).value = velocity * 0.05;
    if (it.scrub) {
      (u.uReveal as { value: number }).value = Math.min(
        1,
        Math.max(0, (vh - r.top) / (vh * 0.75))
      );
    }
  }
  mouse.x += (mouse.tx - mouse.x) * 0.08;
  mouse.y += (mouse.ty - mouse.y) * 0.08;
  if (bg) {
    const u = bg.program.uniforms;
    (u.uTime as { value: number }).value = time;
    (u.uResolution as { value: Vec2 }).value.set(vw, vh);
    (u.uScroll as { value: number }).value = s.progress;
    (u.uScrollY as { value: number }).value = s.y;
    (u.uVelocity as { value: number }).value = velocity;
    (u.uMouse as { value: Vec2 }).value.set(mouse.x, mouse.y);
    renderer.render({ scene: bg.scene, camera });
    if (items.length > 0) {
      renderer.render({ scene, camera, clear: false });
    }
  } else if (visible || renderer.gl.canvas.dataset.dirty !== "0") {
    renderer.render({ scene, camera });
    renderer.gl.canvas.dataset.dirty = visible ? "1" : "0";
  }
}
