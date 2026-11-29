import React, { useEffect, useRef, useState } from "react";
import { Mesh, Program, Renderer, Triangle, Vec3 } from "ogl";
import { cn } from "../../../lib/utils";

export interface IridescenceProps {
  color?: [number, number, number];
  speed?: number;
  amplitude?: number;
  mouseReact?: boolean;
  className?: string;
}

const VERT = /* glsl */ `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uResolution;
  uniform vec2 uMouse;
  uniform float uAmplitude;
  uniform float uSpeed;
  varying vec2 vUv;

  void main() {
    float mr = min(uResolution.x, uResolution.y);
    vec2 uv = (vUv.xy * 2.0 - 1.0) * uResolution.xy / mr;

    uv += (uMouse - vec2(0.5)) * uAmplitude;

    float d = -uTime * 0.5 * uSpeed;
    float a = 0.0;
    for (float i = 0.0; i < 6.0; ++i) {
      a += cos(i - d - a * uv.x);
      d += sin(uv.y * i + a);
    }
    d += uTime * 0.5 * uSpeed;

    vec3 col = vec3(cos(uv * vec2(d, a)) * 0.5 + 0.5, cos(a + d) * 0.4 + 0.5);
    col = cos(col * cos(vec3(d, a, 2.5)) * 0.45 + 0.55) * uColor;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Interactive WebGL Iridescence background adapted from React Bits (OGL).
 * Tinted cleanly toward Renamr's warm porcelain & crimson palette with CSS fallback.
 */
export function Iridescence({
  color = [0.95, 0.25, 0.3],
  speed = 0.65,
  amplitude = 0.1,
  mouseReact = true,
  className = "",
}: IridescenceProps) {
  const ctnDom = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(true);
  const mousePos = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const ctn = ctnDom.current;
    if (!ctn) return undefined;

    const isJsdom = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
    if (isJsdom) {
      setWebglReady(false);
      return undefined;
    }

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let renderer: Renderer | null = null;
    let gl: WebGLRenderingContext | null = null;

    try {
      renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 1.5) });
      gl = renderer.gl as unknown as WebGLRenderingContext;
      if (!gl) throw new Error("No WebGL context");
    } catch {
      setWebglReady(false);
      return undefined;
    }

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    ctn.appendChild(canvas);

    const geometry = new Triangle(gl as any);
    const program = new Program(gl as any, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new Vec3(color[0], color[1], color[2]) },
        uResolution: { value: new Vec3(ctn.offsetWidth || 300, ctn.offsetHeight || 300, 1) },
        uMouse: { value: new Float32Array([0.5, 0.5]) },
        uAmplitude: { value: amplitude },
        uSpeed: { value: reduceMotion ? 0 : speed },
      },
    });

    const mesh = new Mesh(gl as any, { geometry, program });

    const resize = () => {
      if (!renderer || !ctn) return;
      const w = Math.max(ctn.offsetWidth, 1);
      const h = Math.max(ctn.offsetHeight, 1);
      renderer.setSize(w, h);
      program.uniforms.uResolution.value.set(w, h, w / h);
    };

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(ctn);
    window.addEventListener("resize", resize);
    resize();

    let rafId = 0;
    const update = (t: number) => {
      rafId = requestAnimationFrame(update);
      program.uniforms.uTime.value = reduceMotion ? 0 : t * 0.001;
      renderer?.render({ scene: mesh });
    };
    rafId = requestAnimationFrame(update);

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseReact || !ctn) return;
      const rect = ctn.getBoundingClientRect();
      const x = (e.clientX - rect.left) / (rect.width || 1);
      const y = 1.0 - (e.clientY - rect.top) / (rect.height || 1);
      mousePos.current = { x, y };
      program.uniforms.uMouse.value[0] = x;
      program.uniforms.uMouse.value[1] = y;
    };

    if (mouseReact) {
      ctn.addEventListener("mousemove", handleMouseMove);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      if (mouseReact) ctn.removeEventListener("mousemove", handleMouseMove);
      if (canvas.parentElement === ctn) ctn.removeChild(canvas);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [color, speed, amplitude, mouseReact]);

  return (
    <div
      ref={ctnDom}
      className={cn("relative w-full h-full overflow-hidden", className)}
      aria-hidden="true"
    >
      {!webglReady && (
        <div className="w-full h-full bg-gradient-to-br from-[#990011]/25 via-[#E6001A]/15 to-transparent" />
      )}
    </div>
  );
}

export default Iridescence;
