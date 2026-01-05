import { useEffect, useRef } from "react";
import { usePlayer } from "../context/PlayerContext";

export default function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Uint8Array>(new Uint8Array(0));

  const { audioRef, isPlaying } = usePlayer();

  useEffect(() => {
    const canvas = canvasRef.current;
    const audio = audioRef.current;
    if (!canvas || !audio) return;

    const gl = canvas.getContext("webgl");
    if (!gl) return;

    if (!audioCtxRef.current) {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      dataRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }

    /* ================= SHADERS ================= */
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

      vec3 swirl(vec2 p, float t) {
        float r = length(p);
        float a = atan(p.y, p.x);
        float s = sin(a * 3.0 + t * 0.5);
        float c = cos(a * 2.0 - t * 0.3);
        return vec3(0.1 + 0.2 * s, 0.05 + 0.15 * c, 0.2 + 0.3 * s * c);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / iResolution.xy;
        vec2 p = uv * 2.0 - 1.0;
        p.x *= iResolution.x / iResolution.y;

        float bass = clamp(uBass, 0.0, 1.0);
        float energy = clamp(uEnergy, 0.0, 1.0);

        vec2 swirlPos = p;
        swirlPos.x += sin(iTime * 0.3 + p.y * 2.0) * 0.2 * energy;
        swirlPos.y += cos(iTime * 0.2 + p.x * 2.0) * 0.2 * bass;

        vec3 col = swirl(swirlPos, iTime);

        // subtle glow
        float glow = exp(-length(p) * 3.0) * 0.2;
        col += vec3(0.3, 0.2, 0.5) * glow;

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
      const analyser = analyserRef.current;
      const raw = dataRef.current;

      let bass = 0;
      let energy = 0;

      if (isPlaying && analyser && raw.length) {
        const safe = new Uint8Array(raw.buffer as ArrayBuffer);
        analyser.getByteFrequencyData(safe);

        bass =
          safe.slice(0, 10).reduce((a, b) => a + b, 0) / (10 * 255);

        energy =
          safe.reduce((a, b) => a + b, 0) / (safe.length * 255);
      }

      smoothBass = smoothBass * 0.88 + bass * 0.12;
      smoothEnergy = smoothEnergy * 0.88 + energy * 0.12;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (performance.now() - start) * 0.001);
      gl.uniform1f(bassLoc, smoothBass);
      gl.uniform1f(energyLoc, smoothEnergy);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(render);
    };

    render();
    return () => window.removeEventListener("resize", resize);
  }, [audioRef, isPlaying]);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10" />;
}