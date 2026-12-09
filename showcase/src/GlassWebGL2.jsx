import { useEffect, useRef, useState } from "react";

/**
 * WebGL2 Liquid Glass Component
 * Renders a glass surface that refracts the background through it.
 * Falls back to CSS backdrop-filter when WebGL2 is unavailable.
 */
export function GlassWebGL2({ 
  children, 
  className = "", 
  style = {},
  blurAmount = 12,
  refractionStrength = 0.15,
  tint = [1, 1, 1, 0.1],
  highlight = [1, 1, 1, 0.3]
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [hasWebGL2, setHasWebGL2] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext("webgl2");
    if (!gl) {
      setHasWebGL2(false);
      return;
    }
    setHasWebGL2(true);

    // Vertex shader - simple fullscreen quad
    const vertexShaderSource = `#version 300 es
    in vec2 a_position;
    out vec2 v_uv;
    void main() {
      v_uv = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }`;

    // Fragment shader - glass refraction effect
    const fragmentShaderSource = `#version 300 es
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
    
    void main() {
      vec2 uv = v_uv;
      vec2 texel = 1.0 / u_resolution;
      
      // Refraction: distort UV based on distance from center
      vec2 center = vec2(0.5);
      vec2 offset = (uv - center) * u_refraction;
      vec2 refractedUv = uv + offset;
      
      // Blur: sample multiple points around the refracted UV
      vec4 color = vec4(0.0);
      float total = 0.0;
      for (float x = -2.0; x <= 2.0; x += 1.0) {
        for (float y = -2.0; y <= 2.0; y += 1.0) {
          vec2 sampleUv = refractedUv + vec2(x, y) * texel * u_blur;
          color += texture(u_background, sampleUv);
          total += 1.0;
        }
      }
      color /= total;
      
      // Add tint
      color.rgb = mix(color.rgb, u_tint.rgb, u_tint.a);
      
      // Add edge highlight
      float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
      float edgeHighlight = smoothstep(0.0, 0.05, edgeDist);
      color.rgb = mix(u_highlight.rgb, color.rgb, edgeHighlight);
      
      fragColor = color;
    }`;

    // Compile shaders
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

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) return;

    // Create program
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }

    // Create fullscreen quad
    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    // Get uniform locations
    const uBackground = gl.getUniformLocation(program, "u_background");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uBlur = gl.getUniformLocation(program, "u_blur");
    const uRefraction = gl.getUniformLocation(program, "u_refraction");
    const uTint = gl.getUniformLocation(program, "u_tint");
    const uHighlight = gl.getUniformLocation(program, "u_highlight");
    const uTime = gl.getUniformLocation(program, "u_time");

    // Create texture from background
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    
    // Capture background (simplified - using a gradient)
    const canvasWidth = container.offsetWidth;
    const canvasHeight = container.offsetHeight;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    // For demo: create a simple gradient background
    const bgCanvas = document.createElement("canvas");
    bgCanvas.width = canvasWidth;
    bgCanvas.height = canvasHeight;
    const bgCtx = bgCanvas.getContext("2d");
    const gradient = bgCtx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
    gradient.addColorStop(0, "#1a1a2e");
    gradient.addColorStop(0.5, "#16213e");
    gradient.addColorStop(1, "#0f3460");
    bgCtx.fillStyle = gradient;
    bgCtx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bgCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // Render loop
    let animationId;
    function render(time) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uBackground, 0);
      
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uBlur, blurAmount);
      gl.uniform1f(uRefraction, refractionStrength);
      gl.uniform4f(uTint, ...tint);
      gl.uniform4f(uHighlight, ...highlight);
      gl.uniform1f(uTime, time * 0.001);
      
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationId = requestAnimationFrame(render);
    }
    render(0);

    return () => {
      cancelAnimationFrame(animationId);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
    };
  }, [blurAmount, refractionStrength, tint, highlight]);

  return (
    <div ref={containerRef} className={`glass-webgl2-container ${className}`} style={style}>
      {hasWebGL2 ? (
        <canvas ref={canvasRef} className="glass-webgl2-canvas" />
      ) : (
        <div className="glass-fallback" style={{ 
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          background: "rgba(255, 255, 255, 0.1)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          borderRadius: "12px"
        }} />
      )}
      <div className="glass-content">{children}</div>
    </div>
  );
}
