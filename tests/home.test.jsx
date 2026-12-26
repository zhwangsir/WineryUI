import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import manifest from '../docs/manifest.json';
import App from '../showcase/src/App.jsx';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

// Real App, Sidebar, design-system components and Motion: only browser APIs are controlled.
let media;
beforeEach(() => {
  const listeners = new Set();
  media = {
    matches: false,
    media: '(prefers-reduced-motion: reduce)',
    addListener: (listener) => listeners.add(listener),
    removeListener: (listener) => listeners.delete(listener),
    addEventListener: (_event, listener) => listeners.add(listener),
    removeEventListener: (_event, listener) => listeners.delete(listener),
    emit(matches) {
      this.matches = matches;
      for (const listener of listeners) listener({ matches, media: this.media });
    },
    listeners,
  };
  localStorage.clear();
  document.documentElement.setAttribute('data-winery-theme', 'editorial');
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal('matchMedia', vi.fn(() => media));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute('data-winery-theme');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function directory() {
  return screen.getByRole('region', { name: /^组件总览/ });
}
function directoryLinks() {
  return within(directory()).queryAllByRole('link');
}

// Visual refresh regressions (jsdom is not browser/pixel evidence):
// 1. Product hero -> five actual specimens: catches a decorative-only hero / lost playground.
// 2. Five core + React/Vue/AI paths: catches dead or omitted product entry routes.
// Existing cases retain search/recovery, theme, component feedback and reduced-motion contracts.
describe('homepage', () => {
  it('composes a product hero with the live five-component workbench and truthful local scope', () => {
    const { container } = render(<App />);
    const hero = container.querySelector('.home-product-hero');
    expect(hero).not.toBeNull();
    expect(within(hero).getByRole('heading', { level: 1 })).toHaveTextContent('从组件，到你的产品界面。');
    expect(hero.querySelector('#home-playground')).not.toBeNull();
    expect(within(hero).getAllByRole('article')).toHaveLength(5);
    expect(within(hero).getByRole('textbox', { name: '项目名称' })).toBeInTheDocument();
    expect(within(hero).getByRole('switch', { name: '紧凑预览' })).toBeInTheDocument();
    expect(within(hero).getByText('仅本页演示 · 不连接后台')).toBeInTheDocument();
    expect(container.querySelector('.wui-layout.showcase-home')).not.toBeNull();
    expect(within(screen.getByRole('main')).queryByText(/以纸、墨与发丝线|以纸色、墨色/)).not.toBeInTheDocument();
  });

  it('connects five core documentation entries and React Vue AI usage paths', () => {
    render(<App />);
    const core = within(screen.getByRole('region', { name: '从五个核心组件开始' }));
    expect(core.getAllByRole('link').map((link) => link.getAttribute('href')))
      .toEqual(['button', 'text-field', 'switch', 'modal', 'tabs'].map((name) => `/docs.html#doc-${name}`));
    const paths = within(screen.getByRole('region', { name: '选择你的使用路径' }));
    expect(paths.getByRole('link', { name: /React 组件文档/ })).toHaveAttribute('href', '/docs.html');
    expect(paths.getByRole('link', { name: /Vue 组件文档/ })).toHaveAttribute('href', '/vue.html');
    expect(paths.getByRole('link', { name: /AI 使用入口/ })).toHaveAttribute('href', '/ai.html');
  });

  it('scopes every refresh selector to home and leaves fixed-Modal ancestors untransformed', () => {
    const css = postcss.parse(readFileSync('showcase/src/home-refresh.css', 'utf8'));
    let rules = 0;
    const ancestors = new Set(['.showcase-home', '.showcase-home .wui-main', '.showcase-home .home-product-hero', '.showcase-home .home-workbench', '.showcase-home .home-preview-grid', '.showcase-home .home-preview']);
    css.walkRules((rule) => {
      rules += 1;
      rule.selectors.forEach((selector) => expect(selector.startsWith('.showcase-home'), selector).toBe(true));
      if (rule.selectors.some((selector) => ancestors.has(selector))) {
        rule.walkDecls((declaration) => expect(['transform', 'contain', 'filter', 'perspective', 'will-change', 'overflow'], declaration.prop).not.toContain(declaration.prop));
      }
    });
    expect(rules).toBeGreaterThan(0);
    expect(css.nodes.some((node) => node.type === 'atrule' && node.name === 'keyframes')).toBe(false);
  });

  it('uses the complete manifest order and a distinct documentation anchor for every card', () => {
    const { container } = render(<App />);
    const cards = [...container.querySelectorAll('.showcase__bento-grid a')];
    expect(cards.map((card) => ({
      title: card.querySelector('.showcase__bento-name').textContent,
      href: card.getAttribute('href'),
    }))).toEqual(manifest.components.map((component) => ({
      title: component.title,
      href: `/docs.html#doc-${component.name}`,
    })));
    const categories = new Set(manifest.components.map((component) => component.category)).size;
    expect(screen.getByRole('heading', { name: /^组件总览/, level: 2 })).toHaveTextContent(
      `组件总览 · ${manifest.components.length} 个组件 · ${categories} 个分类`,
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
  });

  it('presents a focused handbook and five live specimens without a glass hero or unsolicited overlays', () => {
    const { container } = render(<App />);
    expect(screen.getByRole('link', { name: '打开组件手册' })).toHaveAttribute('href', '/docs.html');
    expect(screen.getByRole('link', { name: '试用核心组件' })).toHaveAttribute('href', '#home-playground');
    expect(screen.getAllByRole('article').map((article) => within(article).getByRole('heading').textContent))
      .toEqual(['Button', 'TextField', 'Switch', 'Modal', 'Tabs']);
    expect(container.querySelector('canvas')).toBeNull();
    expect(container.querySelector('.showcase__hero-glass')).toBeNull();
    expect(container.querySelector('.wui-message')).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText(/db.json|progress=72/)).not.toBeInTheDocument();
    expect(within(screen.getByRole('main')).queryByRole('group', { name: '主题切换' })).not.toBeInTheDocument();
  });

  // 期望结果从 manifest 派生：目录扩充后，「导航」「吐司」这类分类/描述词会命中多个组件，
  // 写死「只命中 1 个」会把正确的搜索行为判成失败。
  it.each([
    ['  TEXT-FIELD  ', 'text-field'],
    ['TeXtLiNk', 'link'],
    ['导航', 'tabs'],
    ['吐司', 'message'],
  ])('searches the manifest for %s without case or whitespace sensitivity', (query, name) => {
    render(<App />);
    fireEvent.change(screen.getByRole('searchbox', { name: '搜索组件' }), { target: { value: query } });
    const normalized = query.trim().toLowerCase();
    const expected = manifest.components
      .filter((component) => [component.name, component.title, component.category, component.description]
        .some((value) => value.toLowerCase().includes(normalized)))
      .map((component) => `/docs.html#doc-${component.name}`);
    expect(expected).toContain(`/docs.html#doc-${name}`);
    expect(directoryLinks().map((link) => link.getAttribute('href'))).toEqual(expected);
    expect(within(directory()).getByRole('status')).toHaveTextContent(`找到 ${expected.length} 个组件，共 ${manifest.components.length} 个。`);
  });

  it('announces no results and restores the directory and search focus with clear or Escape', () => {
    render(<App />);
    const input = screen.getByRole('searchbox', { name: '搜索组件' });
    const clear = screen.getByRole('button', { name: '清空搜索' });
    expect(clear).toBeDisabled();
    expect(input).toHaveAttribute('aria-describedby', 'home-search-status');
    expect(input).toHaveAttribute('aria-controls', 'home-component-results');
    fireEvent.change(input, { target: { value: 'nothing-matches-this' } });
    expect(directoryLinks()).toHaveLength(0);
    expect(input).toHaveAccessibleDescription(`找到 0 个组件，共 ${manifest.components.length} 个。`);
    expect(screen.getByText(/没有与“nothing-matches-this”匹配的组件/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '查看全部组件' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(directoryLinks()).toHaveLength(manifest.components.length);
    fireEvent.change(input, { target: { value: 'button' } });
    fireEvent.click(clear);
    expect(input).toHaveFocus();
    expect(directoryLinks()).toHaveLength(manifest.components.length);
    fireEvent.change(input, { target: { value: 'button' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input).toHaveValue('');
    expect(directoryLinks()).toHaveLength(manifest.components.length);
    fireEvent.change(input, { target: { value: '   ' } });
    expect(within(directory()).getByRole('status')).toHaveTextContent('显示全部');
    expect(directoryLinks()).toHaveLength(manifest.components.length);
  });

  it('gives local Button feedback and updates the TextField preview without sending data', () => {
    render(<App />);
    const buttons = within(screen.getByRole('article', { name: 'Button' }));
    fireEvent.click(buttons.getByRole('button', { name: '试一下' }));
    expect(buttons.getByRole('status')).toHaveTextContent('没有发送请求');
    fireEvent.click(buttons.getByRole('button', { name: '重置' }));
    expect(buttons.getByRole('status')).toHaveTextContent('已重置演示状态');
    expect(buttons.getByRole('button', { name: '不可用' })).toBeDisabled();
    const input = screen.getByRole('textbox', { name: '项目名称' });
    fireEvent.change(input, { target: { value: '  编辑手册  ' } });
    expect(screen.getByText('预览名称：编辑手册')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '' } });
    expect(screen.getByText('预览名称：未命名项目')).toBeInTheDocument();
  });

  it('makes Switch and Tabs state changes visible in their specimen', () => {
    render(<App />);
    const toggle = screen.getByRole('switch', { name: '紧凑预览' });
    expect(toggle).not.toBeChecked();
    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(within(screen.getByRole('article', { name: 'Switch' })).getByRole('status')).toHaveTextContent('紧凑间距');
    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    fireEvent.click(screen.getByRole('tab', { name: '用法' }));
    expect(screen.getByRole('tab', { name: '用法' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('在组件手册中查看接口和示例');
  });

  it('opens Modal only on request and returns focus with truthful outcome feedback', async () => {
    render(<App />);
    const specimen = within(screen.getByRole('article', { name: 'Modal' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: '打开 Modal' });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: '保存演示设置' });
    expect(dialog).toHaveTextContent('不会发布或写入数据');
    fireEvent.click(within(dialog).getByRole('button', { name: '取消' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    expect(specimen.getByRole('status')).toHaveTextContent('已取消演示操作');
    fireEvent.click(trigger);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '确认' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(specimen.getByRole('status')).toHaveTextContent('未写入任何数据');
  });

  it('has one sidebar theme entry and restores its persisted choice', () => {
    const page = render(<App />);
    expect(screen.getAllByRole('group', { name: '主题切换' })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: '暗色主题' }));
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
    expect(localStorage.getItem('winery-theme')).toBe('dark-console');
    fireEvent.click(screen.getByRole('button', { name: '浅色主题' }));
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'editorial');
    fireEvent.click(screen.getByRole('button', { name: '暗色主题' }));
    page.unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
  });

  it('normalizes stale stored themes rather than applying an unsupported theme', () => {
    localStorage.setItem('winery-theme', 'removed-theme');
    render(<App />);
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'editorial');
  });

  it('keeps the homepage and theme switch usable when storage is blocked', () => {
    document.documentElement.setAttribute('data-winery-theme', 'dark-console');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('storage denied'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('storage denied'); });
    render(<App />);
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '浅色主题' }));
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'editorial');
  });

  it.each([[false, 'smooth'], [true, 'auto']])('keeps content visible and respects initial reduced motion=%s', (reduced, behavior) => {
    media.matches = reduced;
    const { container } = render(<App />);
    const header = container.querySelector('.showcase__header');
    expect(header).toBeVisible();
    expect(directory()).toBeVisible();
    expect(header.style.opacity).not.toBe('0');
    expect(container.querySelector('.showcase__fade-in')).toBeNull();
    if (reduced) expect(header.style.transform).not.toMatch(/translate/);
    expect(screen.queryByRole('button', { name: '回到顶部' })).not.toBeInTheDocument();
    vi.stubGlobal('scrollY', 500);
    fireEvent.scroll(window);
    const backToTop = screen.getByRole('button', { name: '回到顶部' });
    expect(backToTop).toHaveAttribute('tabindex', '0');
    fireEvent.click(backToTop);
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior });
    expect(screen.getByRole('main')).toHaveFocus();
    vi.stubGlobal('scrollY', 0);
    fireEvent.scroll(window);
    expect(backToTop).toHaveAttribute('tabindex', '-1');
    expect(backToTop).toHaveAttribute('aria-hidden', 'true');
  });

  it('responds to live reduced-motion changes, resets an active hover and keeps links operable', async () => {
    const page = render(<App />);
    const card = within(directory()).getByRole('link', { name: 'Button 组件文档' });
    const enter = new MouseEvent('pointerenter', { bubbles: false });
    Object.defineProperty(enter, 'pointerType', { value: 'mouse' });
    fireEvent(card, enter);
    await waitFor(() => expect(card.style.transform).toContain('translateY(-2px)'));
    vi.stubGlobal('scrollY', 500);
    fireEvent.scroll(window);
    fireEvent.click(screen.getByRole('button', { name: '回到顶部' }));
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' });
    act(() => media.emit(true));
    fireEvent.click(screen.getByRole('button', { name: '回到顶部' }));
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' });
    await waitFor(() => expect(card.style.transform).not.toMatch(/translate/));
    expect(card).toBeVisible();
    expect(card).toHaveAttribute('href', '/docs.html#doc-button');
    card.focus();
    expect(card).toHaveFocus();
    expect(directoryLinks()).toHaveLength(manifest.components.length);
    const listenersBeforeUnmount = media.listeners.size;
    page.unmount();
    expect(media.listeners.size).toBeLessThan(listenersBeforeUnmount);
  });
});
