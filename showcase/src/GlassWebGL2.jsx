import { useEffect, useRef, useState } from "react";

/**
 * WebGL2 Liquid Glass Component
 * Renders a glass surface that truly refracts the background behind it:
 * animated simplex-noise flow distortion + multi-tap blur + edge highlight
 * + a slowly moving specular sheen. The background texture is generated
 * from the live theme (--winery-bg + the hero ambient radial glow), so the
 * glass always matches the page it sits on.
 *
 * Fallback: when WebGL2 is unavailable (or prefers-reduced-motion is set),
 * renders a CSS backdrop-filter surface instead.
 */

const VERTEX_SRC = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
uniform sampler2D u_background;
uniform vec2 u_resolution;
uniform float u_blur;
uniform float u_refraction;
uniform vec4 u_tint;
uniform vec4 u_highlight;
uniform float u_time;

out vec4 fragColor;

// Ashima simplex noise 2D
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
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

void main() {
  vec2 uv = v_uv;
  float t = u_time * 0.12;

  // Liquid flow: two octaves of animated noise distort the sampling UVs
  float n1 = snoise(uv * 2.5 + vec2(t * 0.8, t * 0.3));
  float n2 = snoise(uv * 5.0 - vec2(t * 0.5, t * 0.7) + 31.7);
  vec2 flow = vec2(n1 + 0.5 * n2, n2 - 0.5 * n1) * u_refraction * 0.1;
  vec2 refractedUv = clamp(uv + flow, vec2(0.002), vec2(0.998));

  // Blur: 9-tap, distance-weighted
  vec2 texel = 1.0 / u_resolution;
  vec4 color = vec4(0.0);
  float total = 0.0;
  for (float x = -1.0; x <= 1.0; x += 1.0) {
    for (float y = -1.0; y <= 1.0; y += 1.0) {
      float w = 1.0 / (1.0 + length(vec2(x, y)));
      color += texture(u_background, refractedUv + vec2(x, y) * texel * u_blur) * w;
      total += w;
    }
  }
  color /= total;

  // Tint
  color.rgb = mix(color.rgb, u_tint.rgb, u_tint.a);

  // Edge highlight: inner glow along the border
  float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  float edge = smoothstep(0.0, 0.04, edgeDist);
  color.rgb = mix(u_highlight.rgb, color.rgb, edge);

  // Slowly moving specular sheen
  float sheenPos = fract(u_time * 0.04) * 1.6 - 0.3;
  float sheen = smoothstep(0.18, 0.0, abs((uv.x + uv.y) * 0.5 - sheenPos));
  color.rgb += u_highlight.rgb * sheen * 0.07;

  fragColor = color;
}`;

function parseColor(str) {
  const m = str.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function GlassWebGL2({
  children,
  className = "",
  style = {},
  variant = "card",
  blurAmount = 12,
  refractionStrength = 0.15,
  tint = [1, 1, 1, 0.06],
  highlight = [1, 1, 1, 0.25],
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const propsRef = useRef({ blurAmount, refractionStrength, tint, highlight });
  propsRef.current = { blurAmount, refractionStrength, tint, highlight };
  const [webglOk, setWebglOk] = useState(null);

  const isHero = variant === "hero";

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let gl;
    try {
      gl = canvas.getContext("webgl2");
    } catch {
      gl = null;
    }
    if (!gl || reducedMotion) {
      setWebglOk(false);
      return;
    }
    setWebglOk(true);

    // --- Shaders ---
    function createShader(gl, type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vertexShader || !fragmentShader) { setWebglOk(false); return; }

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      setWebglOk(false);
      return;
    }

    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uBackground = gl.getUniformLocation(program, "u_background");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uBlur = gl.getUniformLocation(program, "u_blur");
    const uRefraction = gl.getUniformLocation(program, "u_refraction");
    const uTint = gl.getUniformLocation(program, "u_tint");
    const uHighlight = gl.getUniformLocation(program, "u_highlight");
    const uTime = gl.getUniformLocation(program, "u_time");

    // --- Background texture: live theme colors + hero ambient glow ---
    const texture = gl.createTexture();

    function buildBackgroundTexture() {
      const w = Math.max(2, Math.round(container.offsetWidth * dpr));
      const h = Math.max(2, Math.round(container.offsetHeight * dpr));
      const bgCanvas = document.createElement("canvas");
      bgCanvas.width = w;
      bgCanvas.height = h;
      const ctx = bgCanvas.getContext("2d");
      const rootStyle = getComputedStyle(document.documentElement);
      const bg = rootStyle.getPropertyValue("--winery-bg").trim() || "#f9f8f6";
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Ambient radial glow, matching .showcase__hero-glass::before
      const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
      grad.addColorStop(0, "rgba(129, 109, 112, 0.08)");
      grad.addColorStop(0.7, "rgba(129, 109, 112, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bgCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    function resize() {
      const w = Math.max(2, Math.round(container.offsetWidth * dpr));
      const h = Math.max(2, Math.round(container.offsetHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        buildBackgroundTexture();
      }
    }

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Regenerate texture when the theme changes
    const themeObserver = new MutationObserver(() => buildBackgroundTexture());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-winery-theme"],
    });

    // --- Render loop ---
    let animationId;
    function render(time) {
      const { blurAmount: b, refractionStrength: r, tint: t, highlight: hi } = propsRef.current;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uBackground, 0);

      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uBlur, b);
      gl.uniform1f(uRefraction, r);
      gl.uniform4f(uTint, ...t);
      gl.uniform4f(uHighlight, ...hi);
      gl.uniform1f(uTime, time * 0.001);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationId = requestAnimationFrame(render);
    }
    render(0);

    return () => {
      cancelAnimationFrame(animationId);
      ro.disconnect();
      themeObserver.disconnect();
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
    };
  }, []);

  const fallbackStyle = isHero
    ? {
        backdropFilter: "blur(16px) saturate(1.1)",
        WebkitBackdropFilter: "blur(16px) saturate(1.1)",
        background: "color-mix(in srgb, var(--winery-bg) 55%, transparent)",
      }
    : {
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        background: "rgba(255, 255, 255, 0.1)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        borderRadius: "12px",
      };

  return (
    <div
      ref={containerRef}
      className={`glass-webgl2-container ${isHero ? "glass-webgl2--hero" : ""} ${className}`}
      style={style}
    >
      {webglOk && <canvas ref={canvasRef} className="glass-webgl2-canvas" />}
      {webglOk === false && <div className="glass-fallback" style={fallbackStyle} />}
      <div className={`glass-content ${isHero ? "glass-content--hero" : ""}`}>{children}</div>
    </div>
  );
}
