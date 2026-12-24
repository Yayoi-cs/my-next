"use client";

import { useEffect, useRef } from "react";
import { buildVertices, FLOATS_PER_VERTEX } from "./shapes";

/** Section ids in page order; each one owns the shape with the same index. */
const SECTIONS = ["top", "whoami", "blog"];

/** Camera distance at which the viewport is exactly 2 units tall. */
const CAMERA = 2.8;

const VERTEX = `
attribute vec3 aGlobe;
attribute vec3 aLaptop;
attribute vec3 aCard;
attribute vec3 aTone;
attribute float aArc;
attribute float aRandom;

uniform float uStage;   // 0 globe, 1 laptop, 2 graphics card
uniform float uTime;
uniform float uAspect;
uniform float uPixel;   // device pixels per world unit at z = 0
uniform float uBoost;   // enlarges fine dots on short screens
uniform vec4 uGlobe;    // xyz offset, w scale
uniform vec4 uLaptop;
uniform vec4 uCard;

varying float vTone;
varying float vAlpha;

vec3 turn(vec3 p, float yaw, float pitch) {
  float c = cos(yaw), s = sin(yaw);
  p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  c = cos(pitch); s = sin(pitch);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

// Particles leave one after another rather than as a block.
float stagger(float t) {
  return smoothstep(0.0, 1.0, clamp(t * 1.5 - aRandom * 0.5, 0.0, 1.0));
}

void main() {
  float toLaptop = stagger(clamp(uStage, 0.0, 1.0));
  float toCard = stagger(clamp(uStage - 1.0, 0.0, 1.0));

  // globe
  vec3 g = turn(aGlobe, sin(uTime * 0.12) * 0.45, 0.38);
  float facing = smoothstep(-0.25, 0.35, g.z);
  float globeAlpha = mix(0.10, 0.85, facing);
  float globeSize = 0.0062;
  if (aArc >= 0.0) {
    float index = floor(aArc);
    float head = fract(uTime * 0.16 + index * 0.381);
    float behind = head * 1.3 - fract(aArc);
    float pulse = behind > 0.0 ? exp(-behind * 9.0) : 0.0;
    globeAlpha = (0.16 + 0.84 * pulse) * mix(0.15, 1.0, facing);
    globeSize = 0.0046 + 0.0060 * pulse;
  }
  g = g * uGlobe.w + uGlobe.xyz;

  // laptop
  vec3 a = turn(aLaptop, 0.45 + sin(uTime * 0.2) * 0.12, 0.42) * uLaptop.w + uLaptop.xyz;

  // graphics card, turned to show the same side wherever it stands on the screen
  float yaw = 0.42 - atan(uCard.x / ${CAMERA.toFixed(1)});
  float pitch = 0.2 + atan(uCard.y / ${CAMERA.toFixed(1)});
  vec3 k = turn(aCard, yaw + sin(uTime * 0.2) * 0.14, pitch) * uCard.w + uCard.xyz;

  vec3 p = mix(mix(g, a, toLaptop), k, toCard);
  float inFlight = toLaptop * (1.0 - toLaptop) + toCard * (1.0 - toCard);
  p += (vec3(fract(aRandom * 17.0), fract(aRandom * 71.0), fract(aRandom * 131.0)) - 0.5)
       * inFlight * 0.9;

  float size = mix(mix(globeSize, 0.0052, toLaptop) * uBoost, 0.0145 * uCard.w, toCard);
  vec3 shown = step(0.0, aTone); // negative tone: surplus particle
  vec3 tone = max(aTone, 0.0);
  vAlpha = mix(mix(globeAlpha * shown.x, 0.8 * shown.y, toLaptop), 0.85 * shown.z, toCard);
  vTone = mix(mix(tone.x, tone.y, toLaptop), tone.z, toCard);

  float depth = ${CAMERA.toFixed(1)} - p.z;
  gl_Position = vec4(p.x * ${CAMERA.toFixed(1)} / uAspect, p.y * ${CAMERA.toFixed(1)}, depth * 0.5 - 0.1, depth);
  gl_PointSize = max(1.5, size * uPixel * ${CAMERA.toFixed(1)} / depth);
}
`;

const FRAGMENT = `
precision mediump float;
varying float vTone;
varying float vAlpha;

const vec3 LIGHT = vec3(0.733, 0.541, 0.780); // #bb8ac7
const vec3 DARK = vec3(0.400, 0.031, 0.455);  // #660874

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = vAlpha * (1.0 - smoothstep(0.35, 0.5, d));
  gl_FragColor = vec4(mix(LIGHT, DARK, vTone) * a, a);
}
`;

const ATTRIBUTES: [name: string, size: number][] = [
    ["aGlobe", 3],
    ["aLaptop", 3],
    ["aCard", 3],
    ["aTone", 3],
    ["aArc", 1],
    ["aRandom", 1],
];

const createProgram = (gl: WebGLRenderingContext): WebGLProgram | null => {
    const program = gl.createProgram();
    if (!program) return null;
    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
        return null;
    }
    return program;
};

/**
 * Full-screen point cloud behind the page. It morphs between one shape per
 * section as the page scrolls. All per-particle work happens on the GPU; the
 * CPU only updates a handful of uniforms per frame.
 */
const ParticleField: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const gl = canvas?.getContext("webgl", { antialias: false, depth: false });
        if (!canvas || !gl) return; // the page is complete without it

        const touch = matchMedia("(pointer: coarse)").matches;
        const still = matchMedia("(prefers-reduced-motion: reduce)");
        const count = touch ? 9000 : 16000;
        const vertices = buildVertices(count);

        let maxRatio = touch ? 1.5 : 2;
        let uniforms: Record<string, WebGLUniformLocation | null> = {};
        let ready = false;

        const setup = () => {
            const program = createProgram(gl);
            if (!program) return;
            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
            gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
            let offset = 0;
            for (const [name, size] of ATTRIBUTES) {
                const at = gl.getAttribLocation(program, name);
                gl.enableVertexAttribArray(at);
                gl.vertexAttribPointer(at, size, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, offset);
                offset += size * 4;
            }
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            uniforms = Object.fromEntries(
                ["uStage", "uTime", "uAspect", "uPixel", "uBoost", "uGlobe", "uLaptop", "uCard"].map((name) => [
                    name,
                    gl.getUniformLocation(program, name),
                ]),
            );
            ready = true;
        };

        const resize = () => {
            if (!ready) return;
            const { clientWidth: w, clientHeight: h } = canvas;
            if (!w || !h) return;
            const ratio = Math.min(devicePixelRatio, maxRatio);
            canvas.width = Math.round(w * ratio);
            canvas.height = Math.round(h * ratio);
            gl.viewport(0, 0, canvas.width, canvas.height);

            const aspect = w / h;
            gl.uniform1f(uniforms.uAspect, aspect);
            // Dots are sized relative to the viewport, but never microscopic.
            gl.uniform1f(uniforms.uPixel, (h / 2) * ratio);
            gl.uniform1f(uniforms.uBoost, Math.max(1, 760 / h));
            if (aspect > 1) {
                // beside the text
                gl.uniform4f(uniforms.uGlobe, aspect * 0.42, 0.02, -0.2, 0.84);
                gl.uniform4f(uniforms.uLaptop, aspect * -0.43, 0, 0, Math.min(0.75, aspect * 0.35));
                // on a short screen the heading takes up more of the height
                if (h < 560) gl.uniform4f(uniforms.uCard, aspect * -0.567, -0.32, 0, 0.5);
                else gl.uniform4f(uniforms.uCard, aspect * -0.567, -0.12, 0, Math.min(0.56, aspect * 0.3));
            } else {
                // above the text
                gl.uniform4f(uniforms.uGlobe, aspect * 0.16, 0.26, -0.2, aspect * 0.92);
                gl.uniform4f(uniforms.uLaptop, aspect * 0.04, 0.3, 0, aspect * 0.68);
                const size = Math.min(0.3, aspect * 0.5);
                gl.uniform4f(uniforms.uCard, aspect * 0.9 - size * 1.1, 0.55, 0, size);
            }
        };

        // ---- scroll position expressed in sections ----
        const sections = SECTIONS.map((id) => document.getElementById(id));
        const readStage = () => {
            const tops = sections.map((el) => el?.getBoundingClientRect().top ?? 0);
            let stage = 0;
            for (let i = 0; i < tops.length - 1; i++) {
                const t = -tops[i] / (tops[i + 1] - tops[i] || 1);
                stage += Math.min(1, Math.max(0, t));
            }
            return stage;
        };

        let target = readStage();
        let stage = target;
        let clock = 0;
        let last = 0;
        let frame = 0;
        let slowFrames = 0;

        const draw = () => {
            if (!ready) return;
            gl.uniform1f(uniforms.uStage, stage);
            gl.uniform1f(uniforms.uTime, clock);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.POINTS, 0, count);
        };

        const tick = (now: number) => {
            frame = requestAnimationFrame(tick);
            const elapsed = now - last;
            const moving = Math.abs(target - stage) > 0.001;
            // The idle drift is slow enough for 30 fps; save the battery.
            if (!moving && elapsed < 30) return;
            last = now;

            const dt = Math.min(elapsed, 100) / 1000;
            clock += dt;
            stage = moving ? stage + (target - stage) * (1 - Math.exp(-dt * 5)) : target;
            draw();

            // Struggling device: trade resolution for smoothness.
            slowFrames = elapsed > 45 && elapsed < 500 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
            if (slowFrames > 20 && maxRatio > 0.75) {
                maxRatio = Math.max(0.75, Math.min(devicePixelRatio, maxRatio) * 0.7);
                slowFrames = 0;
                resize();
            }
        };

        const drawStill = () => {
            stage = Math.round(target);
            draw();
        };

        const start = () => {
            cancelAnimationFrame(frame);
            if (document.hidden || !ready) return;
            if (still.matches) {
                drawStill();
            } else {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        const onScroll = () => {
            target = readStage();
            if (still.matches) drawStill();
        };
        const onResize = () => {
            resize();
            target = readStage();
            if (still.matches) drawStill();
            else draw();
        };
        const onLost = (e: Event) => {
            e.preventDefault();
            ready = false;
            cancelAnimationFrame(frame);
        };
        const onRestored = () => {
            setup();
            resize();
            start();
        };

        setup();
        const observer = new ResizeObserver(onResize);
        observer.observe(canvas);
        resize();
        start();

        addEventListener("scroll", onScroll, { passive: true });
        document.addEventListener("visibilitychange", start);
        still.addEventListener("change", start);
        canvas.addEventListener("webglcontextlost", onLost);
        canvas.addEventListener("webglcontextrestored", onRestored);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            removeEventListener("scroll", onScroll);
            document.removeEventListener("visibilitychange", start);
            still.removeEventListener("change", start);
            canvas.removeEventListener("webglcontextlost", onLost);
            canvas.removeEventListener("webglcontextrestored", onRestored);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 -z-10 h-lvh w-full"
        />
    );
};

export default ParticleField;
