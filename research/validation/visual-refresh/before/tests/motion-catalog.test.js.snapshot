import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Motion, * as MotionExamples from '../showcase/src/Motion.jsx';
import App from '../showcase/src/App.jsx';
import { MOTION_CATALOG, MOTION_BY_ID, MOTION_TIERS, MICRO_DEMOS, GLASS_DEMOS } from '../showcase/src/motion-catalog.js';

vi.mock('../showcase/src/Sidebar.jsx', () => ({ default: () => null }));

// # | Input trace | Independent faulty implementation
// 1 | render real Motion | stale Button/Switch timings and universal GPU claims
// 2 | catalog -> render/search/replay | duplicated metadata, dropped demos or wrong id wiring
// 3 | change theme tokens -> replay/unmount | fixed editorial values or observer leak
// 4 | full contracts -> real example imports | fabricated API, missing lifecycle/fallback bounds
// 5 | reviewed source -> SHA256 | contracts silently stale after implementation changes
// jsdom/source/schema checks are NOT CSS pixels, GPU execution or AI reproduction.
const root = process.cwd(); // Project-native command runs from the repository root.
const source = (path) => readFileSync(resolve(root, path), 'utf8');
const bundle = JSON.parse(source('docs/ai/contracts/effects.json'));
const schema = JSON.parse(source('docs/ai/contract-schema.json'));
const exampleModules = { 'showcase/src/Motion.jsx': MotionExamples, 'showcase/src/App.jsx': { default: App } };
let originalStyle, originalTheme;

beforeEach(() => {
  originalStyle = document.documentElement.getAttribute('style');
  originalTheme = document.documentElement.getAttribute('data-winery-theme');
  // Conservative reduced-motion fixture prevents jsdom from pretending to be a GPU.
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() })));
  vi.stubGlobal('scrollTo', vi.fn());
});
afterEach(() => {
  cleanup();
  if (originalStyle === null) document.documentElement.removeAttribute('style'); else document.documentElement.setAttribute('style', originalStyle);
  if (originalTheme === null) document.documentElement.removeAttribute('data-winery-theme'); else document.documentElement.setAttribute('data-winery-theme', originalTheme);
  vi.restoreAllMocks(); vi.unstubAllGlobals();
});

// Covers every validation keyword used by the current checked-in schema.
// This is deliberately not marketed as a general JSON Schema engine or AI test.
function assertSchema(value, rule, at = '$') {
  const keywords = ['$schema', 'title', 'description', 'type', 'required', 'properties', 'items', 'const', 'enum', 'additionalProperties', 'pattern'];
  expect(Object.keys(rule).filter((key) => !keywords.includes(key)), `${at}: unsupported schema keyword`).toEqual([]);
  if ('const' in rule) expect(value, at).toEqual(rule.const);
  if (rule.enum) expect(rule.enum, at).toContain(value);
  if (rule.type) expect(Array.isArray(value) ? 'array' : typeof value, at).toBe(rule.type);
  if (rule.pattern) expect(value, at).toMatch(new RegExp(rule.pattern));
  if (rule.type === 'object') {
    expect(value, at).not.toBeNull();
    for (const key of rule.required || []) expect(value, at).toHaveProperty(key);
    for (const [key, child] of Object.entries(value)) {
      if (rule.properties?.[key]) assertSchema(child, rule.properties[key], `${at}.${key}`);
      else if (rule.additionalProperties && typeof rule.additionalProperties === 'object') assertSchema(child, rule.additionalProperties, `${at}.${key}`);
    }
  }
  if (rule.type === 'array' && rule.items) value.forEach((item, index) => assertSchema(item, rule.items, `${at}[${index}]`));
}

describe('motion catalog contracts', () => {
  it('replaces stale universal claims with truthful token and rendering copy', () => {
    const { container } = render(createElement(Motion));
    expect(screen.queryByText('反色 · 160ms ease-out')).not.toBeInTheDocument();
    expect(screen.queryByText('滑块 · 160ms ease-out')).not.toBeInTheDocument();
    expect(container.textContent).not.toContain('只动 transform 与 opacity');
    expect(container.textContent).not.toContain('真实折射');
    expect(container.textContent).not.toContain('实时折射背景');
    expect(container.textContent).toContain('主题合成纹理');
    expect(container.textContent).toContain('GPU 现场未验');
  });

  it('exports serializable source-grounded metadata and identity-preserving derived views', () => {
    expect(MOTION_CATALOG).toHaveLength(24);
    expect(new Set(MOTION_CATALOG.map((e) => e.id)).size).toBe(24);
    expect(JSON.parse(JSON.stringify(MOTION_CATALOG))).toEqual(MOTION_CATALOG);
    for (const [kind, list, count] of [['tier', MOTION_TIERS, 6], ['micro', MICRO_DEMOS, 12], ['glass', GLASS_DEMOS, 4]]) {
      expect(list).toHaveLength(count);
      expect(list).toEqual(MOTION_CATALOG.filter((e) => e.kind === kind));
      list.forEach((entry) => expect(entry).toBe(MOTION_BY_ID[entry.id]));
    }
    const tokenCSS = source('tokens/dist/wineryui.css');
    for (const entry of MOTION_CATALOG) {
      expect(entry.id).toMatch(/^[a-z][a-z0-9-]+$/);
      expect(entry.name || entry.label).toBeTruthy();
      expect(entry.sourceFiles.length).toBeGreaterThan(0);
      expect(entry.selectors.length).toBeGreaterThan(0);
      expect(entry.trigger.length).toBeGreaterThan(0);
      entry.sourceFiles.forEach((path) => expect(existsSync(resolve(root, path)), path).toBe(true));
      const reviewedText = entry.sourceFiles.map(source).join('\n');
      entry.selectors.forEach((selector) => expect(reviewedText, `${entry.id}: ${selector}`).toContain(selector));
      entry.tokens.forEach((token) => expect(tokenCSS, `${entry.id}: ${token}`).toContain(`${token}:`));
      expect(entry).not.toHaveProperty('render');
    }
  });

  it('renders all 6/12/4 demos from the shared catalog with exact renderer id coverage', () => {
    expect(Object.keys(MotionExamples.MICRO_RENDERERS).sort()).toEqual(MICRO_DEMOS.map((e) => e.id).sort());
    // A label change at the canonical object must reach the UI, not a duplicate list.
    const entry = MICRO_DEMOS[0];
    const oldLabel = entry.label;
    entry.label = 'Single-source probe';
    try {
      const { container } = render(createElement(Motion));
      expect(container.querySelectorAll('.motion-card')).toHaveLength(6);
      expect(container.querySelectorAll('.motion-micro')).toHaveLength(12);
      expect(container.querySelectorAll('.motion-glass-card')).toHaveLength(4);
      expect(screen.getByText('Single-source probe')).toBeInTheDocument();
      for (const item of [...MOTION_TIERS, ...MICRO_DEMOS, ...GLASS_DEMOS]) {
        expect(container.querySelector(`[data-effect-id="${item.id}"]`)).not.toBeNull();
      }
      expect(container.querySelectorAll('.glass-webgl2-container')).toHaveLength(2);
      const toggles = screen.getAllByRole('checkbox');
      fireEvent.click(toggles[0]); expect(toggles[0]).toBeChecked();
      const switchInput = screen.getByRole('switch');
      fireEvent.click(switchInput); expect(switchInput).toBeChecked();
    } finally { entry.label = oldLabel; }
  });

  it('filters by canonical labels and token names without removing unfiltered demos permanently', () => {
    const { container } = render(createElement(Motion));
    const input = screen.getByRole('searchbox', { name: '搜索动效' });
    fireEvent.change(input, { target: { value: '  UNDERLINE  ' } });
    expect([...container.querySelectorAll('.motion-micro')].map((node) => node.dataset.effectId)).toEqual(['micro-link-underline', 'micro-card-hover']);
    expect(container.querySelectorAll('.motion-card')).toHaveLength(1);
    expect(container.querySelectorAll('.motion-glass-card')).toHaveLength(0);
    fireEvent.change(input, { target: { value: '' } });
    expect(container.querySelectorAll('.motion-card')).toHaveLength(6);
    expect(container.querySelectorAll('.motion-micro')).toHaveLength(12);
    expect(container.querySelectorAll('.motion-glass-card')).toHaveLength(4);
  });

  it('uses current theme/custom tokens for replay, reacts to mutations and disconnects on unmount', async () => {
    const NativeObserver = MutationObserver;
    const records = [];
    vi.stubGlobal('MutationObserver', class {
      constructor(callback) {
        const real = new NativeObserver(callback);
        this.observe = vi.fn((...args) => real.observe(...args));
        this.disconnect = vi.fn(() => real.disconnect());
        records.push(this);
      }
    });
    const rootEl = document.documentElement;
    // Real custom properties in jsdom; timing is not asserted from a fake canvas.
    rootEl.style.setProperty('--winery-motion-feedback-duration', '160ms');
    rootEl.style.setProperty('--winery-motion-feedback-easing', 'ease-out');
    const { container, unmount } = render(createElement(Motion));
    const card = container.querySelector('[data-effect-id="tier-feedback"]');
    expect(within(card).getByText('160ms')).toBeInTheDocument();
    const originalBox = card.querySelector('.motion-card__box');
    expect(originalBox.style.getPropertyValue('--replay-duration')).toBe('var(--winery-motion-feedback-duration)');
    expect(originalBox.style.getPropertyValue('--replay-easing')).toBe('var(--winery-motion-feedback-easing)');
    act(() => {
      rootEl.setAttribute('data-winery-theme', 'dark-console');
      rootEl.style.setProperty('--winery-motion-feedback-duration', '120ms');
      rootEl.style.setProperty('--winery-motion-feedback-easing', 'linear');
    });
    await waitFor(() => expect(within(card).getByText('120ms')).toBeInTheDocument());
    expect(within(card).getByText('linear')).toBeInTheDocument();
    fireEvent.click(within(card).getByRole('button', { name: '重放' }));
    expect(card.querySelector('.motion-card__box')).not.toBe(originalBox);
    expect(card.querySelector('.motion-card__box').style.getPropertyValue('--replay-duration')).toBe('var(--winery-motion-feedback-duration)');
    const themeObserver = records.find((o) => o.observe.mock.calls.some(([node, opts]) => node === rootEl && opts.attributeFilter?.join(',') === 'data-winery-theme,style,class'));
    expect(themeObserver).toBeDefined();
    unmount();
    expect(themeObserver.disconnect).toHaveBeenCalledTimes(1);
  });

  it('does not invent an editorial timing when no CSS token is loaded', () => {
    document.documentElement.removeAttribute('style');
    const { container } = render(createElement(Motion));
    expect(container.querySelectorAll('.motion-card__duration')).toHaveLength(6);
    container.querySelectorAll('.motion-card__duration').forEach((node) => expect(node).toHaveTextContent('未解析（需载入令牌）'));
  });

  it('validates the checked-in schema and complete-versus-metadata coverage without claiming AI acceptance', () => {
    assertSchema(bundle, schema);
    expect(bundle.platform).toBe('effects');
    expect(bundle.entries).toHaveLength(5);
    const ids = new Set(bundle.entries.map((e) => e.id));
    expect(ids.size).toBe(5);
    expect(bundle.catalogSource).toMatchObject({ path: 'showcase/src/motion-catalog.js', exportName: 'MOTION_CATALOG' });
    expect(MOTION_CATALOG.filter((e) => e.contract.status === 'complete')).toHaveLength(8);
    expect(MOTION_CATALOG.filter((e) => e.contract.status === 'metadata-only')).toHaveLength(16);
    for (const item of MOTION_CATALOG) {
      if (item.contract.status === 'complete') expect(ids.has(item.contract.id), item.id).toBe(true);
      else {
        expect(item.contract.status).toBe('metadata-only');
        expect(item.contract.reason).toContain('不表示 AI');
        expect(item.contract).not.toHaveProperty('id');
      }
    }
    for (const entry of bundle.entries) {
      expect(MOTION_CATALOG.some((item) => item.contract.id === entry.id)).toBe(true);
      for (const key of ['trigger', 'target', 'dynamicParameters', 'lifecycleCleanup', 'reducedMotion', 'performance', 'compatibility', 'fallback']) {
        expect(entry.effectContract[key], `${entry.id}.${key}`).toBeTruthy();
      }
      expect(entry.verification.aiGeneratedExecution.status).toBe('not-run');
      expect(entry.verification.deviceEvidence.status).toBe('not-run');
      entry.props.forEach((p) => ['name', 'type', 'default', 'notes'].forEach((key) => expect(p).toHaveProperty(key)));
      entry.events.forEach((e) => ['name', 'signature', 'notes'].forEach((key) => expect(e).toHaveProperty(key)));
      entry.imports.forEach((item) => {
        expect(existsSync(resolve(root, item.path)), item.path).toBe(true);
        expect(item.syntax).toContain('import');
        expect(item.relativeTo).toBeTruthy();
      });
    }
    GLASS_DEMOS.forEach((e) => expect(e.contract.id).toBe('effects-css-glass'));
  });

  it.each(bundle.entries)('imports and mounts the existing handwritten minimum for $id (jsdom only)', (entry) => {
    for (const example of entry.examples) {
      expect(example.minimum).toBe(true);
      const Component = exampleModules[example.path]?.[example.exportName];
      expect(typeof Component, `${example.path}#${example.exportName}`).toBe('function');
      const { container, unmount } = render(createElement(Component, example.props));
      expect(container.querySelector(example.expectedSelector)).not.toBeNull();
      if (entry.id === 'effects-react-glass-webgl2') {
        expect(container.querySelector('.glass-content')).toHaveTextContent('主题背景合成');
        expect(container.querySelector('.glass-webgl2-container')).toHaveAttribute('data-glass-renderer', 'css');
      }
      unmount();
    }
  });

  it('keeps public API and known semantic limits tied to current implementations', () => {
    const byId = Object.fromEntries(bundle.entries.map((e) => [e.id, e]));
    const webgl = byId['effects-react-glass-webgl2'];
    expect(webgl.props.map((p) => p.name)).toEqual(expect.arrayContaining(['children', 'className', 'style', 'variant', 'blurAmount', 'refractionStrength', 'tint', 'highlight', 'native forwarding']));
    const glSource = source('showcase/src/GlassWebGL2.jsx');
    expect(glSource).toContain('blurAmount = 12');
    expect(glSource).toContain('refractionStrength = 0.15');
    expect(glSource).toContain('data-glass-texture="theme-synthetic"');
    expect(JSON.stringify(webgl)).toContain('GPU 现场未验');
    expect(byId['effects-css-glass'].effectContract.reducedMotion).toContain('不被取消');
    expect(byId['effects-home-motion'].effectContract.fallback).toContain('不自动恢复');
    expect(source('components/css/button.css')).toContain('transition: none;');
    expect(source('components/css/switch.css')).toContain('transition: transform var(--winery-motion-feedback-duration)');
    expect(source('showcase/src/App.jsx')).toContain('window.scrollY > 300');
    expect(source('showcase/src/home-motion.js')).toContain('removeEventListener');
    expect(source('components/css/link.css')).toContain('.wui-link:focus-visible::after');
    expect(source('components/css/hairline-card.css')).toContain('transform: scale(1.02)');
    expect(source('showcase/src/motion.css')).toContain('transition: none');
  });

  it('binds every catalog/contract source and example to the reviewed actual SHA256', () => {
    const required = new Set(MOTION_CATALOG.flatMap((e) => e.sourceFiles));
    bundle.entries.forEach((e) => { e.sourceFiles.forEach((p) => required.add(p)); e.examples.forEach((x) => required.add(x.path)); });
    required.add('docs/ai/contract-schema.json');
    for (const path of required) expect(Object.hasOwn(bundle.reviewedSourceHashes, path), path).toBe(true);
    for (const [path, hash] of Object.entries(bundle.reviewedSourceHashes)) {
      const actual = createHash('sha256').update(readFileSync(resolve(root, path))).digest('hex');
      expect(hash, `Source changed; review contract before refreshing: ${path}`).toBe(actual);
    }
  });
});
