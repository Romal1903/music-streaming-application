import { useEffect, useRef } from "react";
import { usePlayer } from "../context/PlayerContext";

export default function Waveform() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const { analyser, isPlaying } = usePlayer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl");
    if (!gl) return;

    /* ================= SHADERS (UNCHANGED) ================= */
    const vs = `
      attribute vec4 aVertexPosition;
      void main() {
        gl_Position = aVertexPosition;
      }
    `;

    const fs = `
      precision highp float;
      uniform vec2 iResolution;
      uniform float iTime;
      uniform float uBass;
      uniform float uEnergy;

      vec3 bgLeft = vec3(0.02, 0.0, 0.05);
      vec3 bgRight = vec3(0.12, 0.02, 0.2);
      vec3 lineCol = vec3(0.85, 0.55, 1.0);

      float plasma(float x) {
        return sin(x) + sin(x * 1.3 + 1.2) + sin(x * 1.7 + 2.4);
      }

      float drawLine(vec2 p, float y, float w) {
        return smoothstep(w, 0.0, abs(p.y - y));
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / iResolution.xy;
        vec2 p = uv * 2.0 - 1.0;
        p.x *= iResolution.x / iResolution.y;

        vec3 col = mix(bgLeft, bgRight, uv.x);

        float bass = clamp(uBass, 0.0, 1.0);
        float energy = clamp(uEnergy, 0.0, 1.0);

        p.y += plasma(p.x * 1.2 + iTime * 0.6) * 0.12 * (0.4 + bass);
        p.x += plasma(p.y * 1.0 + iTime * 0.4) * 0.08 * energy;

        float thickness = max(0.01, energy * 0.04);
        float baseAmp = 0.02;

        for (int i = 0; i < 18; i++) {
          float fi = float(i);
          float phase = fi * 0.35;
          float speed = 0.4 + fi * 0.03;
          float amp = baseAmp + bass * 0.25;

          float y =
            sin(p.x * 2.2 + iTime * speed + phase)
            * amp * (0.6 + plasma(iTime * 0.3 + fi) * 0.25);

          float a = drawLine(p, y, thickness);
          col += a * lineCol * 0.08;
          col += a * lineCol * (0.6 + 0.4 * sin(iTime + fi)) * 0.04;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "aVertexPosition");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "iResolution");
    const timeLoc = gl.getUniformLocation(program, "iTime");
    const bassLoc = gl.getUniformLocation(program, "uBass");
    const energyLoc = gl.getUniformLocation(program, "uEnergy");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();
    let smoothBass = 0;
    let smoothEnergy = 0;

    const render = () => {
      let bass = 0;
      let energy = 0;

      if (isPlaying && analyser) {
        const raw = new Uint8Array(analyser.frequencyBinCount);

        analyser.getByteFrequencyData(raw);

        // 🔑 FIX: convert to number[]
        const data = Array.from(raw);

        bass = data.slice(0, 10).reduce((a, b) => a + b, 0) / (10 * 255);
        energy = data.reduce((a, b) => a + b, 0) / (data.length * 255);
      }

      smoothBass = smoothBass * 0.88 + bass * 0.12;
      smoothEnergy = smoothEnergy * 0.88 + energy * 0.12;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (performance.now() - start) * 0.001);
      gl.uniform1f(bassLoc, smoothBass);
      gl.uniform1f(energyLoc, smoothEnergy);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [analyser, isPlaying]);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10" />;
}