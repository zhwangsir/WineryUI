import { createApp, nextTick } from 'vue';
import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../showcase/src/vue/App.vue';

// The standalone main-vue entry initializes root tokens. App owns one live theme.
// Legacy demos remain lazy, visibly labelled, and never open overlays on mount.
let app;
let host;
afterEach(() => {
  app?.unmount();
  host?.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.removeAttribute('data-winery-theme');
});
const flush = async () => { await nextTick(); await nextTick(); };
async function mount() {
  host = document.createElement('div');
  document.body.append(host);
  app = createApp(App);
  app.mount(host);
  await flush();
}
describe('Vue showcase integration', () => {
  it('inherits the entry theme and maintains exactly one accessible, persisted theme state', async () => {
    localStorage.setItem('winery-theme', 'editorial');
    document.documentElement.setAttribute('data-winery-theme', 'dark-console');
    await mount();
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
    expect(screen.getAllByRole('group', { name: '主题切换' })).toHaveLength(1);
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
    screen.getByRole('button', { name: '浅色主题' }).click();
    await flush();
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'editorial');
    expect(localStorage.getItem('winery-theme')).toBe('editorial');
    screen.getByRole('button', { name: '暗色主题' }).click();
    await flush();
    expect(localStorage.getItem('winery-theme')).toBe('dark-console');
  });

  it('keeps theme switching usable when persistence is unavailable', async () => {
    document.documentElement.setAttribute('data-winery-theme', 'editorial');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('storage blocked'); });
    await mount();
    screen.getByRole('button', { name: '暗色主题' }).click();
    await flush();
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('retains legacy controls behind an explicit review boundary and shows messages only on request', async () => {
    vi.useFakeTimers();
    await mount();
    expect(host.querySelector('.showcase--vue')).toBeNull();
    expect(host.querySelector('.wui-message')).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const legacy = document.getElementById('vue-legacy');
    expect(legacy.querySelector('summary')).toHaveTextContent('旧版待复核展示');
    legacy.open = true;
    legacy.dispatchEvent(new Event('toggle'));
    await flush();
    expect(host.querySelector('.showcase--vue')).toBeInTheDocument();
    for (const selector of ['.wui-badge', '.wui-text-field__textarea', '.wui-checkbox', '.wui-radio', '.wui-alert', '.wui-select', '.wui-progress', '.wui-skeleton', '.wui-tooltip', '.wui-empty']) {
      expect(host.querySelector(`.showcase--vue ${selector}`)).toBeInTheDocument();
    }
    expect(host.querySelector('.wui-message')).toBeNull();
    screen.getByRole('button', { name: '显示 Vue 提示' }).click();
    await flush();
    expect(host.querySelector('.wui-message')).toHaveTextContent('未执行数据写入');
    vi.advanceTimersByTime(3000);
    await flush();
    expect(host.querySelector('.wui-message')).toBeNull();
    legacy.open = false;
    legacy.dispatchEvent(new Event('toggle'));
    await flush();
    expect(host.querySelector('.showcase--vue')).toBeNull();
  });
});
