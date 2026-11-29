import React, { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "../../../lib/utils";

export interface AuroraProps {
  colorStops?: string[];
  amplitude?: number;
  blend?: number;
  speed?: number;
  height?: number;
  glow?: number;
  brightness?: number;
  layers?: number;
  direction?: "top" | "bottom";
  mouseInteraction?: boolean;
  opacity?: number;
  lightMode?: boolean;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[3];
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uGlow;
uniform float uBrightness;
uniform float uFlip;
uniform vec3 uPointer;
uniform float uOpacity;
uniform float uLightMode;
out vec4 outColor;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m * m * m;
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

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * 2.0;
  if (x < 1.0) return mix(uStops[0], uStops[1], x);
  return mix(uStops[1], uStops[2], x - 1.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  y = mix(y, 1.0 - y, uFlip);
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / max(uResolution.y, 1.0);
  float t = uTime;
  float reach = uPointer.z * exp(-pow((X - uPointer.x) / 0.42, 2.0));

  float warp = snoise(vec2(X * 0.5 + t * 0.03, t * 0.06));
  float wave = snoise(vec2(X * 0.85 + warp * 0.35 - t * 0.04, t * 0.08)) * 0.72
             + snoise(vec2(X * 1.6 + warp * 0.45 + t * 0.05, t * 0.11)) * 0.28;
  float hem = uHeight + wave * 0.16 * uAmplitude + reach * 0.08;
  float soft = 0.06 + uBlend * 0.22;
  float rise = hem - y;
  float body = pow(smootherstep(-soft - uGlow * 0.14, 0.26 + soft * 0.6, rise), 1.6);
  vec3 tint = ramp(u + 0.08 * sin(t * 0.2 + X));

  float alpha = clamp(body * uOpacity * uBrightness, 0.0, 1.0);
  if (uLightMode > 0.5) {
    alpha *= 0.24;
  } else {
    alpha *= 0.5;
  }
  outColor = vec4(tint * alpha, alpha);
}`;

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.6, 0, 0.07];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function Aurora({
  colorStops = ["#990011", "#E6001A", "#FF6B79"],
  amplitude = 1.0,
  blend = 0.65,
  speed = 0.8,
  height = 0.48,
  glow = 0.7,
  brightness = 1.0,
  direction = "top",
  mouseInteraction = true,
  opacity = 1,
  lightMode = false,
  paused = false,
  className = "",
  style,
}: AuroraProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  const stopsRef = useRef(colorStops);
  stopsRef.current = colorStops;
  const propsRef = useRef({
    amplitude,
    blend,
    speed,
    height,
    glow,
    brightness,
    flip: direction === "bottom" ? 1 : 0,
    mouseInteraction,
    opacity,
    lightMode,
    paused,
  });
  propsRef.current = {
    amplitude,
    blend,
    speed,
    height,
    glow,
    brightness,
    flip: direction === "bottom" ? 1 : 0,
    mouseInteraction,
    opacity,
    lightMode,
    paused,
  };

  useEffect(() => {
    const isJsdom = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
    if (isJsdom) {
      setFallback(true);
      return undefined;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      setFallback(true);
      return undefined;
    }

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
      gl.deleteShader(sh);
      return null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setFallback(true);
      return undefined;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return undefined;
    }

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uStops: gl.getUniformLocation(program, "uStops"),
      uAmplitude: gl.getUniformLocation(program, "uAmplitude"),
      uBlend: gl.getUniformLocation(program, "uBlend"),
      uHeight: gl.getUniformLocation(program, "uHeight"),
      uGlow: gl.getUniformLocation(program, "uGlow"),
      uBrightness: gl.getUniformLocation(program, "uBrightness"),
      uFlip: gl.getUniformLocation(program, "uFlip"),
      uPointer: gl.getUniformLocation(program, "uPointer"),
      uOpacity: gl.getUniformLocation(program, "uOpacity"),
      uLightMode: gl.getUniformLocation(program, "uLightMode"),
    };

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;
    let clock = 0;
    let last = 0;
    const pointer = { x: 0, reach: 0, inside: false };

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(container);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointer.inside = px >= 0 && py >= 0 && px <= rect.width && py <= rect.height;
      if (pointer.inside) {
        pointer.x = (px - rect.width / 2) / Math.max(1, rect.height);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const s = propsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      if (!s.paused && !reduce) {
        clock += dt * s.speed * 0.45;
      }
      pointer.reach += ((pointer.inside && s.mouseInteraction ? 1 : 0) - pointer.reach) * 0.08;

      const palette = new Float32Array(9);
      const st = stopsRef.current;
      [0, 1, 2].forEach((i) => {
        const rgb = parseHexColor(st[i] ?? st[0] ?? "#990011");
        palette.set(rgb, i * 3);
      });

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(loc.uResolution, canvas.width, canvas.height);
      gl.uniform1f(loc.uTime, clock);
      gl.uniform3fv(loc.uStops, palette);
      gl.uniform1f(loc.uAmplitude, s.amplitude);
      gl.uniform1f(loc.uBlend, s.blend);
      gl.uniform1f(loc.uHeight, s.height);
      gl.uniform1f(loc.uGlow, s.glow);
      gl.uniform1f(loc.uBrightness, s.brightness);
      gl.uniform1f(loc.uFlip, s.flip);
      gl.uniform3f(loc.uPointer, pointer.x, 0.5, pointer.reach);
      gl.uniform1f(loc.uOpacity, s.opacity);
      gl.uniform1f(loc.uLightMode, s.lightMode ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full h-full overflow-hidden pointer-events-none", className)}
      style={style}
      aria-hidden="true"
    >
      {fallback ? (
        <div className="absolute inset-0 bg-gradient-to-b from-[#990011]/15 via-[#E6001A]/8 to-transparent" />
      ) : (
        <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
      )}
    </div>
  );
}

export default Aurora;
