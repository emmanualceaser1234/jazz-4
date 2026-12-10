"use client";
import { useEffect, useRef } from "react";
import { useEngine } from "@/lib/context";
import { CHAPTERS } from "@/content/site";

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform vec2 uMouse;
uniform float uFlow;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float f = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    f += a * snoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return f;
}

void main() {
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(asp, 1.0);
  float t = uTime * 0.05;

  vec2 m = (uMouse - 0.5) * vec2(asp, 1.0);
  vec2 toM = p - m;
  float md = length(toM);

  vec2 q = vec2(fbm(p * 0.75 + vec2(t, -t * 0.6) + uFlow * 0.12),
                fbm(p * 0.75 + vec2(-t * 0.7, t) + 4.7));
  q += 0.22 * toM / (md + 0.25) * exp(-md * md * 3.0);
  float n = fbm(p * 0.9 + q * 1.2 + vec2(0.0, uFlow * 0.25)) * 0.5 + 0.5;

  vec3 col = mix(uA, uB, smoothstep(0.15, 0.92, n));

  // a warm pool of light rising from the bottom of the screen
  vec2 pc = (uv - vec2(0.5, -0.22)) * vec2(asp * 0.62, 1.0);
  float pool = exp(-dot(pc, pc) * 2.6);
  float glow = smoothstep(0.6, 1.0, n) * 0.42 + pool * 0.62;
  col = mix(col, uC, clamp(glow, 0.0, 1.0) * 0.58);

  // soft light that follows the pointer
  col = mix(col, uC, 0.22 * exp(-md * md * 7.0));

  // a very soft vignette: the light theme only needs a hint of depth at the edges
  float v = smoothstep(1.35, 0.2, length((uv - 0.5) * vec2(asp * 0.85, 1.15)));
  col *= mix(0.93, 1.0, v);

  // dithering avoids banding in the soft gradients
  float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (d - 0.5) * (2.5 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const PALETTES = CHAPTERS.map((c) => c.palette.map(hex));

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

export function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useEngine();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const root = document.documentElement;

    // CSS fallback colours (also used when WebGL is unavailable)
    const setCssPalette = (cur: number) => {
      const i = Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(cur)));
      const [a, b, c] = CHAPTERS[i].palette;
      root.style.setProperty("--bg-a", a);
      root.style.setProperty("--bg-b", b);
      root.style.setProperty("--bg-c", c);
    };

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
    if (!gl) {
      canvas.style.display = "none";
      return engine.onProgress(setCssPalette);
    }
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      canvas.style.display = "none";
      return engine.onProgress(setCssPalette);
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("uRes");
    const uTime = u("uTime");
    const uA = u("uA");
    const uB = u("uB");
    const uC = u("uC");
    const uMouse = u("uMouse");
    const uFlow = u("uFlow");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.6, tx: 0.5, ty: 0.6 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = 1 - e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // The field is soft and low-frequency, so a small buffer upscaled by the browser looks the same.
    const mobile = window.innerWidth < 820;
    const resize = () => {
      const scale = window.innerWidth < 820 ? 0.3 : 0.42;
      canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const col = [new Float32Array(3), new Float32Array(3), new Float32Array(3)];
    let raf = 0;
    let running = true;
    const start = performance.now();
    let flow = 0;
    let lastDraw = 0;
    let lastCurrent = Number.NaN;

    const frame = (now: number) => {
      if (!running) return;
      // Full frame rate only while the page is moving on desktop; the slow drift alone looks
      // identical at 30fps and costs half the GPU time (and battery on phones).
      const moving = Math.abs(engine.current - lastCurrent) > 0.0005;
      lastCurrent = engine.current;
      if (now - lastDraw < (moving && !mobile ? 0 : 32)) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastDraw = now;
      const cur = Math.max(0, Math.min(CHAPTERS.length - 1, engine.current));
      const i0 = Math.floor(cur);
      const i1 = Math.min(CHAPTERS.length - 1, i0 + 1);
      const f = cur - i0;
      const e = f * f * (3 - 2 * f);
      for (let k = 0; k < 3; k++) {
        const a = PALETTES[i0][k];
        const b = PALETTES[i1][k];
        col[k][0] = a[0] + (b[0] - a[0]) * e;
        col[k][1] = a[1] + (b[1] - a[1]) * e;
        col[k][2] = a[2] + (b[2] - a[2]) * e;
      }
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      flow += (engine.current - flow) * 0.05;
      const time = reduced ? 12 : ((performance.now() - start) / 1000) % 2000;

      gl.uniform1f(uTime, time);
      gl.uniform3fv(uA, col[0]);
      gl.uniform3fv(uB, col[1]);
      gl.uniform3fv(uC, col[2]);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uFlow, flow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [engine]);

  return (
    <>
      <div className="bg-fallback" aria-hidden />
      <canvas ref={canvasRef} className="bg-canvas" aria-hidden />
      <div className="grain" aria-hidden />
    </>
  );
}
