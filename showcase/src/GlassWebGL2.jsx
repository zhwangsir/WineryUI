import { useEffect, useRef, useState } from "react";

/**
 * Decorative liquid glass, NOT a capture/refraction of arbitrary DOM.
 * WebGL distorts a synthetic texture (theme background + ambient radial glow).
 * The CSS fallback can blur the actual backdrop; children remain ordinary DOM.
 *
 * Lifecycle references:
 * https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextlost_event
 * https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event
 * https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices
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
  float n1 = snoise(uv * 2.5 + vec2(t * 0.8, t * 0.3));
  float n2 = snoise(uv * 5.0 - vec2(t * 0.5, t * 0.7) + 31.7);
  vec2 flow = vec2(n1 + 0.5 * n2, n2 - 0.5 * n1) * u_refraction * 0.1;
  vec2 refractedUv = clamp(uv + flow, vec2(0.002), vec2(0.998));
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
  color.rgb = mix(color.rgb, u_tint.rgb, u_tint.a);
  float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  float edge = smoothstep(0.0, 0.04, edgeDist);
  color.rgb = mix(color.rgb, u_highlight.rgb, (1.0 - edge) * u_highlight.a);
  // Reversed smoothstep edges are undefined in GLSL; invert its result instead.
  float sheenPos = fract(u_time * 0.04) * 1.6 - 0.3;
  float sheen = 1.0 - smoothstep(0.0, 0.18, abs((uv.x + uv.y) * 0.5 - sheenPos));
  color.rgb += u_highlight.rgb * u_highlight.a * sheen * 0.07;
  fragColor = color;
}`;

// One owner for all partial allocations, including shader/link/upload failures.
function createSurface(gl) {
  const disposers = [];
  function own(value, dispose) {
    if (!value) throw new Error("WebGL allocation failed");
    disposers.push(() => dispose(value));
    return value;
  }
  function dispose() {
    // Handles from a lost context are already invalid, not reusable resources.
    const canDelete = !gl.isContextLost();
    for (const release of disposers.splice(0).reverse()) if (canDelete) release();
  }
  try {
    function shader(type, source) {
      const result = own(gl.createShader(type), (value) => gl.deleteShader(value));
      gl.shaderSource(result, source);
      gl.compileShader(result);
      if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error("Shader compilation failed");
      return result;
    }
    const vertex = shader(gl.VERTEX_SHADER, VERTEX_SRC);
    const fragment = shader(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    const program = own(gl.createProgram(), (value) => gl.deleteProgram(value));
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Program linking failed");
    const buffer = own(gl.createBuffer(), (value) => gl.deleteBuffer(value));
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    if (position < 0) throw new Error("Missing position attribute");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniforms = {};
    for (const name of ["background", "resolution", "blur", "refraction", "tint", "highlight", "time"]) {
      uniforms[name] = gl.getUniformLocation(program, `u_${name}`);
      if (uniforms[name] === null) throw new Error("Missing shader uniform");
    }
    const texture = own(gl.createTexture(), (value) => gl.deleteTexture(value));
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const background = document.createElement("canvas");
    const ctx = background.getContext("2d");
    if (!ctx) throw new Error("Background texture context unavailable");

    return {
      dispose,
      upload(width, height, color) {
        background.width = width;
        background.height = height;
        // Synthetic theme material: no DOM screenshots, image/video or text capture.
        ctx.fillStyle = "#f9f8f6";
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        const glow = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.6);
        glow.addColorStop(0, "rgba(129, 109, 112, 0.08)");
        glow.addColorStop(0.7, "rgba(129, 109, 112, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, background);
      },
      draw(width, height, time, { blurAmount, refractionStrength, tint, highlight }) {
        gl.viewport(0, 0, width, height);
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(uniforms.background, 0);
        gl.uniform2f(uniforms.resolution, width, height);
        gl.uniform1f(uniforms.blur, blurAmount);
        gl.uniform1f(uniforms.refraction, refractionStrength);
        gl.uniform4f(uniforms.tint, ...tint);
        gl.uniform4f(uniforms.highlight, ...highlight);
        gl.uniform1f(uniforms.time, time);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

const decorationStyle = {
  position: "absolute", inset: 0, width: "100%", height: "100%",
  pointerEvents: "none", borderRadius: "inherit", zIndex: 0,
};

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
  const [status, setStatus] = useState("initializing");
  const [pauseReason, setPauseReason] = useState(null);
  const isHero = variant === "hero";
  const webglOk = status === "ready";

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const hasIntersectionObserver = typeof IntersectionObserver !== "undefined";
    let disposed = false;
    let contextLost = false;
    let failed = false;
    let gl = null;
    let surface = null;
    let animationId = null;
    let intersecting = !hasIntersectionObserver;
    let width = 0;
    let height = 0;
    let cssVisible = true;
    let textureDirty = true;
    let firstFrame = true;
    let elapsed = 0;
    let lastTime = null;
    let currentStatus = "initializing";

    function publish(next) {
      if (!disposed && currentStatus !== next) {
        currentStatus = next;
        setStatus(next);
      }
    }
    function stop() {
      if (animationId !== null) cancelAnimationFrame(animationId);
      animationId = null;
      lastTime = null;
    }
    function release() {
      surface?.dispose();
      surface = null;
      firstFrame = true;
      textureDirty = true;
    }
    function canRun() {
      return !disposed && !contextLost && !failed && !motion?.matches &&
        !document.hidden && intersecting && cssVisible && width > 0 && height > 0;
    }
    function fail() {
      stop();
      release();
      failed = true;
      publish("unavailable");
    }
    function markLost() {
      stop();
      contextLost = true;
      // Do not delete or reuse pre-loss objects. Restoration recreates everything.
      surface = null;
      firstFrame = true;
      textureDirty = true;
      publish("context-lost");
    }
    function render(time) {
      animationId = null;
      if (!canRun()) { reconcile(); return; }
      if (gl.isContextLost()) { markLost(); return; }
      try {
        // DPR and allocation are bounded. No full-page capture or per-frame uploads.
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const scale = Math.min(dpr, 2048 / Math.max(width, height));
        const w = Math.max(2, Math.round(width * scale));
        const h = Math.max(2, Math.round(height * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          textureDirty = true;
        }
        const validate = firstFrame || textureDirty;
        if (textureDirty) {
          const color = getComputedStyle(container).getPropertyValue("--winery-bg").trim() ||
            getComputedStyle(document.documentElement).getPropertyValue("--winery-bg").trim() || "#f9f8f6";
          surface.upload(w, h, color);
          textureDirty = false;
        }
        // Pauses do not cause the sheen to jump forward on return.
        if (lastTime !== null) elapsed += Math.min(time - lastTime, 100) * 0.001;
        lastTime = time;
        surface.draw(w, h, elapsed, propsRef.current);
        if (gl.isContextLost()) { markLost(); return; }
        // Validate only at initialization/upload boundaries, not every hot frame.
        if (validate && gl.getError() !== gl.NO_ERROR) throw new Error("WebGL rendering failed");
        firstFrame = false;
        publish("ready");
        animationId = requestAnimationFrame(render);
      } catch {
        if (gl.isContextLost()) markLost(); else fail();
      }
    }
    function reconcile() {
      if (disposed) return;
      if (motion?.matches) {
        stop();
        release();
        publish("reduced-motion");
        return;
      }
      if (contextLost) { stop(); publish("context-lost"); return; }
      if (failed) { stop(); publish("unavailable"); return; }
      if (!canRun()) {
        stop();
        setPauseReason(document.hidden ? "document-hidden" : !intersecting ? "offscreen" :
          !cssVisible ? "css-hidden" : "zero-size");
        publish("paused");
        return;
      }
      if (!surface) {
        try {
          gl = gl || canvas.getContext("webgl2", { antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
          if (!gl) { fail(); return; }
          if (gl.isContextLost()) { markLost(); return; }
          surface = createSurface(gl);
          firstFrame = true;
          textureDirty = true;
          publish("initializing");
        } catch {
          if (gl?.isContextLost()) markLost(); else fail();
          return;
        }
      }
      if (animationId === null) animationId = requestAnimationFrame(render);
    }
    function measure() {
      if (disposed) return;
      width = container.offsetWidth;
      height = container.offsetHeight;
      cssVisible = true;
      // Also catch style/class/hidden changes on ancestors (including opacity:0).
      for (let node = container; node; node = node.parentElement) {
        const css = getComputedStyle(node);
        if (node.hidden || css.display === "none" || css.visibility === "hidden" ||
          css.visibility === "collapse" || css.contentVisibility === "hidden" || css.opacity === "0") {
          cssVisible = false;
          break;
        }
      }
      if (!hasIntersectionObserver) {
        const rect = container.getBoundingClientRect();
        intersecting = rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
      }
      reconcile();
    }
    function onLost(event) {
      event.preventDefault(); // Allow the browser to restore this context.
      if (!disposed) markLost();
    }
    function onRestored() {
      if (disposed) return;
      contextLost = false;
      failed = false;
      textureDirty = true;
      firstFrame = true;
      measure();
    }
    function onMutation() {
      if (disposed) return;
      textureDirty = true;
      measure(); // Upload is coalesced/deferred until a visible frame.
    }
    // A class change may initially compute opacity:0 while a CSS fade is starting.
    // Wake on its completion instead of polling an invisible surface forever.
    function onVisibilityAnimation(event) {
      if (event.target instanceof Element && event.target.contains(container)) measure();
    }
    const visibilityEvents = ["transitionend", "transitioncancel", "animationend", "animationcancel", "animationiteration"];
    for (const name of visibilityEvents) document.addEventListener(name, onVisibilityAnimation, true);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", measure);
    window.addEventListener("resize", measure);
    if (!hasIntersectionObserver) window.addEventListener("scroll", measure, true);
    if (motion?.addEventListener) motion.addEventListener("change", measure);
    else motion?.addListener?.(measure);
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resizeObserver?.observe(container);
    const intersectionObserver = hasIntersectionObserver ? new IntersectionObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) if (entry.target === container) intersecting = entry.isIntersecting;
      measure();
    }) : null;
    intersectionObserver?.observe(container);
    const themeObserver = typeof MutationObserver === "undefined" ? null : new MutationObserver(onMutation);
    for (let node = container; node; node = node.parentElement) {
      themeObserver?.observe(node, { attributes: true, attributeFilter: ["data-winery-theme", "style", "class", "hidden"] });
    }
    measure();
    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver?.disconnect();
      for (const name of visibilityEvents) document.removeEventListener(name, onVisibilityAnimation, true);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", measure);
      window.removeEventListener("resize", measure);
      if (!hasIntersectionObserver) window.removeEventListener("scroll", measure, true);
      if (motion?.removeEventListener) motion.removeEventListener("change", measure);
      else motion?.removeListener?.(measure);
      release();
      // No forced loseContext(): StrictMode can immediately reuse the same canvas.
    };
  }, []);

  const fallbackStyle = {
    ...decorationStyle,
    backdropFilter: isHero ? "blur(16px) saturate(1.1)" : "blur(12px)",
    WebkitBackdropFilter: isHero ? "blur(16px) saturate(1.1)" : "blur(12px)",
    // An opaque theme surface stays readable even without backdrop-filter support.
    backgroundColor: "var(--winery-bg, #f9f8f6)",
    background: "color-mix(in srgb, var(--winery-bg, #f9f8f6) 85%, transparent)",
    border: isHero ? undefined : "1px solid var(--winery-border, rgba(129, 109, 112, 0.2))",
  };
  return (
    <div
      ref={containerRef}
      className={`glass-webgl2-container ${isHero ? "glass-webgl2--hero" : ""} ${className}`}
      style={{ position: "relative", isolation: "isolate", ...(isHero ? { inset: "auto" } : {}), ...style }}
      data-glass-renderer={webglOk ? "webgl" : "css"}
      data-glass-status={status}
      data-glass-pause={status === "paused" ? pauseReason : undefined}
      data-glass-texture="theme-synthetic"
    >
      <canvas ref={canvasRef} className="glass-webgl2-canvas" aria-hidden="true"
        style={{ ...decorationStyle, visibility: webglOk ? "visible" : "hidden" }} />
      {!webglOk && <div className="glass-fallback" aria-hidden="true" style={fallbackStyle} />}
      <div className={`glass-content ${isHero ? "glass-content--hero" : ""}`}
        style={{ position: "relative", zIndex: 1, color: "var(--winery-text, inherit)" }}>{children}</div>
    </div>
  );
}
