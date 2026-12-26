import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlassWebGL2 } from '../showcase/src/GlassWebGL2.jsx';

// Resource/scheduling contract tests in jsdom, NOT real WebGL or visual tests.
// Number | input trace | unique faulty implementation
// 1 | mount -> visible -> first frame | conditional canvas/ref initialization deadlock
// 2 | fail each resource stage -> unmount | premature success, partial-resource leaks
// 3 | context lost -> restored -> unmount | reuse of invalid handles / duplicate loop
// 4 | motion preference toggles | one-time preference check / unwanted initialization
// 5 | hidden/offscreen/zero-size -> visible | frames/uploads continue or never resume
// 6 | theme/resize/props -> frame | redundant uploads or stale texture/uniforms
// 7 | StrictMode / late callbacks / unmount | stale work revives released resources
// Public component, DOM children, resource boundaries and frame counts are the oracle.

let gl, ctx2d, media, frames, frameId, observers, dimensions, hidden, rect;
let contextUnavailable, contextThrows, no2d, failure, lost;
let getContext;

function createGL() {
  let id = 0;
  const api = {};
  ['VERTEX_SHADER', 'FRAGMENT_SHADER', 'COMPILE_STATUS', 'LINK_STATUS', 'ARRAY_BUFFER',
    'STATIC_DRAW', 'FLOAT', 'TEXTURE_2D', 'RGBA', 'UNSIGNED_BYTE', 'TEXTURE_WRAP_S',
    'TEXTURE_WRAP_T', 'CLAMP_TO_EDGE', 'TEXTURE_MIN_FILTER', 'TEXTURE_MAG_FILTER',
    'LINEAR', 'TEXTURE0', 'TRIANGLE_STRIP'].forEach((name, index) => { api[name] = index + 1; });
  api.NO_ERROR = 0;
  for (const kind of ['Shader', 'Program', 'Buffer', 'Texture']) {
    api[`create${kind}`] = vi.fn((type) => failure === `create${kind}` ? null : { kind, type, id: ++id });
    api[`delete${kind}`] = vi.fn();
  }
  for (const name of ['shaderSource', 'compileShader', 'attachShader', 'linkProgram', 'bindBuffer',
    'bufferData', 'enableVertexAttribArray', 'vertexAttribPointer', 'bindTexture', 'texParameteri',
    'viewport', 'useProgram', 'activeTexture', 'uniform1i', 'uniform2f', 'uniform1f', 'uniform4f']) {
    api[name] = vi.fn();
  }
  api.getShaderParameter = vi.fn((shader) => failure !== (shader.type === api.VERTEX_SHADER ? 'vertex' : 'fragment'));
  api.getShaderInfoLog = vi.fn(() => 'fixture shader failure');
  api.getProgramParameter = vi.fn(() => failure !== 'link');
  api.getProgramInfoLog = vi.fn(() => 'fixture link failure');
  api.getAttribLocation = vi.fn(() => failure === 'attribute' ? -1 : 0);
  api.getUniformLocation = vi.fn((_, name) => failure === 'uniform' ? null : { name });
  api.texImage2D = vi.fn(() => { if (failure === 'upload') throw new Error('fixture upload failure'); });
  api.drawArrays = vi.fn(() => { if (failure === 'draw') throw new Error('fixture draw failure'); });
  api.getError = vi.fn(() => failure === 'gl-error' ? 1285 : 0);
  api.isContextLost = vi.fn(() => lost);
  return api;
}

function observerClass(kind) {
  return class {
    constructor(callback) {
      this.callback = callback;
      this.observe = vi.fn();
      this.disconnect = vi.fn();
      observers[kind].push(this);
    }
  };
}
function intersect(value = true) {
  act(() => observers.intersection.forEach((observer) => observer.callback([
    { target: document.querySelector('.glass-webgl2-container'), isIntersecting: value, intersectionRatio: value ? 1 : 0 },
  ])));
}
function frame(time = 16) {
  act(() => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(time));
  });
}
function motion(value) {
  act(() => {
    media.matches = value;
    media.dispatchEvent(new Event('change'));
  });
}
function visibility(value) {
  act(() => {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
  });
}
function resize(width, height) {
  dimensions = { width, height };
  act(() => observers.resize.forEach((observer) => observer.callback([])));
}
function ready() { intersect(); frame(); }
function expectAllDeleted() {
  for (const kind of ['Shader', 'Program', 'Buffer', 'Texture']) {
    const created = gl[`create${kind}`].mock.results.filter((r) => r.type === 'return' && r.value).map((r) => r.value);
    expect(gl[`delete${kind}`].mock.calls.map(([object]) => object)).toEqual(expect.arrayContaining(created));
    expect(gl[`delete${kind}`]).toHaveBeenCalledTimes(created.length);
  }
}

beforeEach(() => {
  frames = new Map(); frameId = 0;
  observers = { resize: [], intersection: [], mutation: [] };
  dimensions = { width: 320, height: 180 }; hidden = false;
  rect = { top: 0, bottom: 180, left: 0, right: 320, width: 320, height: 180 };
  contextUnavailable = false; contextThrows = false; no2d = false; failure = null; lost = false;
  gl = createGL();
  ctx2d = { fillStyle: '', fillRect: vi.fn(), createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })) };
  media = new EventTarget(); media.matches = false;
  vi.stubGlobal('matchMedia', vi.fn(() => media));
  vi.stubGlobal('requestAnimationFrame', vi.fn((callback) => { frames.set(++frameId, callback); return frameId; }));
  vi.stubGlobal('cancelAnimationFrame', vi.fn((id) => frames.delete(id)));
  vi.stubGlobal('ResizeObserver', observerClass('resize'));
  vi.stubGlobal('IntersectionObserver', observerClass('intersection'));
  vi.stubGlobal('MutationObserver', observerClass('mutation'));
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => dimensions.width);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => dimensions.height);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => rect);
  getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (kind) {
    if (kind === '2d') return no2d ? null : ctx2d;
    if (contextThrows) throw new Error('fixture disabled WebGL');
    return contextUnavailable ? null : gl;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('data-winery-theme');
  document.documentElement.removeAttribute('style');
});

describe('GlassWebGL2 lifecycle (mock boundaries)', () => {
  it('mounts a stable canvas before initialization and exposes WebGL only after a frame', () => {
    const { container, rerender, unmount } = render(<GlassWebGL2 variant="hero"><button>Readable content</button></GlassWebGL2>);
    const canvas = container.querySelector('canvas');
    expect(canvas).not.toBeNull();
    expect(container.querySelector('.glass-fallback')).not.toBeNull();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstChild).toHaveStyle({ position: 'relative' });
    expect(screen.getByRole('button')).toBeVisible();
    intersect();
    expect(container.querySelector('.glass-fallback')).not.toBeNull();
    frame();
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    expect(container.firstChild).toHaveAttribute('data-glass-renderer', 'webgl');
    expect(container.firstChild).toHaveAttribute('data-glass-texture', 'theme-synthetic');
    expect(container.querySelector('.glass-fallback')).toBeNull();
    expect(frames.size).toBe(1);
    rerender(<GlassWebGL2 variant="hero"><button>Updated content</button></GlassWebGL2>);
    expect(container.querySelector('canvas')).toBe(canvas);
    expect(screen.getByRole('button', { name: 'Updated content' })).toBeVisible();
    unmount();
    expect(frames.size).toBe(0);
    expectAllDeleted();
  });

  it.each([
    ['unavailable', 0, 0], ['context-throws', 0, 0], ['createShader', 0, 0],
    ['vertex', 0, 0], ['fragment', 0, 0], ['createProgram', 0, 0], ['link', 0, 0],
    ['createBuffer', 0, 0], ['attribute', 0, 0], ['uniform', 0, 0], ['createTexture', 0, 0],
    ['2d', 0, 0], ['upload', 1, 0], ['draw', 1, 1], ['gl-error', 1, 1],
  ])('falls back and frees partial resources at %s', (stage, uploads, draws) => {
    failure = stage;
    contextUnavailable = stage === 'unavailable';
    contextThrows = stage === 'context-throws';
    no2d = stage === '2d';
    const { container, unmount } = render(<GlassWebGL2><a href="#test">Still usable</a></GlassWebGL2>);
    ready();
    expect(container.firstChild).toHaveAttribute('data-glass-renderer', 'css');
    expect(container.firstChild).toHaveAttribute('data-glass-status', 'unavailable');
    expect(container.querySelector('.glass-fallback')).not.toBeNull();
    expect(screen.getByRole('link')).toBeVisible();
    expect(container.querySelector('canvas')).toHaveStyle({ visibility: 'hidden', pointerEvents: 'none' });
    expect(gl.texImage2D).toHaveBeenCalledTimes(uploads);
    expect(gl.drawArrays).toHaveBeenCalledTimes(draws);
    if (stage === 'vertex') {
      expect(gl.createShader).toHaveBeenCalledTimes(1);
      expect(gl.createProgram).not.toHaveBeenCalled();
    }
    if (stage === 'fragment') expect(gl.createProgram).not.toHaveBeenCalled();
    if (stage === 'link') expect(gl.createBuffer).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
    expectAllDeleted();
    const attempts = getContext.mock.calls.length;
    intersect(); resize(400, 240); frame();
    expect(getContext).toHaveBeenCalledTimes(attempts); // Do not retry a broken GPU on every observer.
    unmount();
    expectAllDeleted();
  });

  it('cancels on context loss, rebuilds every resource on restore and keeps the same canvas', () => {
    const { container, unmount } = render(<GlassWebGL2><button>Recoverable</button></GlassWebGL2>);
    ready();
    const canvas = container.querySelector('canvas');
    const oldProgram = gl.createProgram.mock.results[0].value;
    const oldTexture = gl.createTexture.mock.results[0].value;
    lost = true;
    const loss = new Event('webglcontextlost', { cancelable: true });
    fireEvent(canvas, loss);
    expect(loss.defaultPrevented).toBe(true);
    expect(frames.size).toBe(0);
    expect(container.firstChild).toHaveAttribute('data-glass-status', 'context-lost');
    expect(screen.getByRole('button')).toBeVisible();
    expect(gl.deleteProgram).not.toHaveBeenCalled();
    resize(420, 240); frame();
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    lost = false;
    fireEvent(canvas, new Event('webglcontextrestored'));
    expect(container.querySelector('.glass-fallback')).not.toBeNull();
    frame();
    expect(container.querySelector('canvas')).toBe(canvas);
    expect(container.firstChild).toHaveAttribute('data-glass-renderer', 'webgl');
    expect(gl.createProgram).toHaveBeenCalledTimes(2);
    expect(gl.createTexture).toHaveBeenCalledTimes(2);
    expect(gl.useProgram).toHaveBeenLastCalledWith(gl.createProgram.mock.results[1].value);
    expect(gl.bindTexture).toHaveBeenLastCalledWith(gl.TEXTURE_2D, gl.createTexture.mock.results[1].value);
    expect(frames.size).toBe(1);
    unmount();
    expect(gl.deleteProgram).toHaveBeenCalledTimes(1);
    expect(gl.deleteProgram).not.toHaveBeenCalledWith(oldProgram);
    expect(gl.deleteTexture).not.toHaveBeenCalledWith(oldTexture);
    expect(frames.size).toBe(0);
  });

  it('defers initial reduced-motion allocation and handles live toggles without replacing children', () => {
    media.matches = true;
    const { container, unmount } = render(<GlassWebGL2><button>Keyboard target</button></GlassWebGL2>);
    const canvas = container.querySelector('canvas');
    const child = screen.getByRole('button');
    child.focus();
    ready();
    expect(getContext).not.toHaveBeenCalled();
    expect(container.firstChild).toHaveAttribute('data-glass-status', 'reduced-motion');
    motion(false); frame();
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    motion(true);
    expect(frames.size).toBe(0);
    expectAllDeleted();
    expect(child).toHaveFocus();
    expect(container.querySelector('canvas')).toBe(canvas);
    motion(false); frame();
    expect(gl.createProgram).toHaveBeenCalledTimes(2);
    expect(frames.size).toBe(1);
    unmount(); expectAllDeleted();
  });

  it('does not restore the GPU until context, motion and visibility gates all permit it', () => {
    const { container } = render(<GlassWebGL2>Context and preference race</GlassWebGL2>);
    ready();
    const canvas = container.querySelector('canvas');
    lost = true;
    fireEvent(canvas, new Event('webglcontextlost', { cancelable: true }));
    motion(true);
    lost = false;
    fireEvent(canvas, new Event('webglcontextrestored'));
    expect(gl.createProgram).toHaveBeenCalledTimes(1);
    visibility(true);
    motion(false);
    expect(frames.size).toBe(0);
    expect(gl.createProgram).toHaveBeenCalledTimes(1);
    visibility(false); frame();
    expect(gl.createProgram).toHaveBeenCalledTimes(2);
    expect(frames.size).toBe(1);
  });

  it('pauses on page hidden, offscreen and zero size, deferring uploads until one resumed frame', () => {
    hidden = true;
    const { container } = render(<GlassWebGL2>Always mounted</GlassWebGL2>);
    ready();
    expect(getContext).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
    visibility(false); frame();
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    for (const [pause, resume, reason] of [
      [() => visibility(true), () => visibility(false), 'document-hidden'],
      [() => intersect(false), () => intersect(true), 'offscreen'],
      [() => resize(0, 180), () => resize(320, 180), 'zero-size'],
    ]) {
      const draws = gl.drawArrays.mock.calls.length;
      const uploads = gl.texImage2D.mock.calls.length;
      pause();
      expect(frames.size).toBe(0);
      expect(container.querySelector('.glass-fallback')).not.toBeNull();
      expect(container.firstChild).toHaveAttribute('data-glass-pause', reason);
      act(() => observers.mutation.forEach((o) => o.callback([])));
      frame();
      expect(gl.drawArrays).toHaveBeenCalledTimes(draws);
      expect(gl.texImage2D).toHaveBeenCalledTimes(uploads);
      resume(); resume();
      expect(frames.size).toBe(1);
      frame();
      expect(gl.drawArrays).toHaveBeenCalledTimes(draws + 1);
      expect(container.firstChild).not.toHaveAttribute('data-glass-pause');
      expect(gl.texImage2D).toHaveBeenCalledTimes(uploads + 1);
      expect(frames.size).toBe(1);
    }
    expect(gl.createProgram).toHaveBeenCalledTimes(1);
  });

  it('observes ancestor visibility and restores after the class/style changes', () => {
    const { container } = render(<section><GlassWebGL2>CSS visibility</GlassWebGL2></section>);
    ready();
    const ancestor = container.firstChild;
    for (const [property, value] of [['visibility', 'hidden'], ['display', 'none'], ['opacity', '0']]) {
      ancestor.style[property] = value;
      act(() => observers.mutation.forEach((o) => o.callback([])));
      expect(frames.size).toBe(0);
      ancestor.style[property] = '';
      // A real CSS transition can finish without another attribute mutation.
      if (property === 'opacity') fireEvent.transitionEnd(ancestor);
      else act(() => observers.mutation.forEach((o) => o.callback([])));
      expect(frames.size).toBe(1);
      frame();
    }
    expect(observers.mutation[0].observe).toHaveBeenCalledWith(ancestor, expect.objectContaining({ attributes: true }));
  });

  it('uploads once at canvas default size, coalesces theme changes and reads new uniforms without reallocating', () => {
    dimensions = { width: 300, height: 150 };
    vi.stubGlobal('devicePixelRatio', 1);
    const { container, rerender } = render(<GlassWebGL2 blurAmount={10}>Theme texture</GlassWebGL2>);
    ready(); frame(32);
    expect(gl.texImage2D).toHaveBeenCalledTimes(1); // Initial canvas dimensions can already match.
    expect(gl.getError).toHaveBeenCalledTimes(1);
    document.documentElement.style.setProperty('--winery-bg', '#101010');
    act(() => observers.mutation.forEach((o) => { o.callback([]); o.callback([]); }));
    expect(gl.texImage2D).toHaveBeenCalledTimes(1);
    frame(48);
    expect(gl.texImage2D).toHaveBeenCalledTimes(2);
    resize(300, 150); frame(64);
    expect(gl.texImage2D).toHaveBeenCalledTimes(2);
    rerender(<GlassWebGL2 blurAmount={22} refractionStrength={0.3} tint={[0.1, 0.2, 0.3, 0.4]}>Theme texture</GlassWebGL2>);
    frame(80);
    expect(gl.uniform1f).toHaveBeenCalledWith({ name: 'u_blur' }, 22);
    expect(gl.uniform1f).toHaveBeenCalledWith({ name: 'u_refraction' }, 0.3);
    expect(gl.uniform4f).toHaveBeenCalledWith({ name: 'u_tint' }, 0.1, 0.2, 0.3, 0.4);
    expect(gl.createProgram).toHaveBeenCalledTimes(1);
    vi.stubGlobal('devicePixelRatio', 4);
    resize(8000, 4000); frame(96);
    const canvas = container.querySelector('canvas');
    expect(canvas.width).toBe(2048);
    expect(canvas.height).toBe(1024);
    expect(gl.texImage2D).toHaveBeenCalledTimes(3);
  });

  it('supports missing observers and legacy media listeners without continuous hidden work', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    vi.stubGlobal('ResizeObserver', undefined);
    vi.stubGlobal('MutationObserver', undefined);
    media.addListener = vi.fn((listener) => EventTarget.prototype.addEventListener.call(media, 'change', listener));
    media.removeListener = vi.fn((listener) => EventTarget.prototype.removeEventListener.call(media, 'change', listener));
    media.addEventListener = undefined;
    media.removeEventListener = undefined;
    rect = { ...rect, top: 2000, bottom: 2180 };
    const { unmount } = render(<GlassWebGL2>Legacy support</GlassWebGL2>);
    expect(frames.size).toBe(0);
    rect = { ...rect, top: 0, bottom: 180 };
    fireEvent.scroll(window); frame();
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    motion(true);
    expect(frames.size).toBe(0);
    unmount();
    expect(media.removeListener).toHaveBeenCalledWith(media.addListener.mock.calls[0][0]);
    expectAllDeleted();
  });

  it('cleans StrictMode subscriptions/resources and ignores queued callbacks after unmount', () => {
    vi.stubGlobal('IntersectionObserver', undefined); // Ensure StrictMode setup actually allocates twice.
    const { container, unmount } = render(<StrictMode><GlassWebGL2>Strict cleanup</GlassWebGL2></StrictMode>);
    frame();
    expect(gl.createProgram).toHaveBeenCalledTimes(2);
    expect(gl.deleteProgram).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(1);
    const canvas = container.querySelector('canvas');
    const pending = [...frames.values()];
    unmount();
    expect(frames.size).toBe(0);
    expectAllDeleted();
    for (const list of Object.values(observers)) for (const observer of list) expect(observer.disconnect).toHaveBeenCalledTimes(1);
    const attempts = getContext.mock.calls.length;
    act(() => {
      pending.forEach((callback) => callback(1000));
      for (const list of Object.values(observers)) for (const observer of list) observer.callback([]);
      canvas.dispatchEvent(new Event('webglcontextrestored'));
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('resize'));
    });
    motion(true); motion(false);
    expect(frames.size).toBe(0);
    expect(getContext).toHaveBeenCalledTimes(attempts);
    expectAllDeleted();
  });
});
