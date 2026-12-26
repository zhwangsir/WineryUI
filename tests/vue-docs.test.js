import { createApp, nextTick } from 'vue';
import { fireEvent, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../showcase/src/vue/App.vue';
import { CORE_GROUPS } from '../showcase/src/vue/core-catalog.js';
import vueContract from '../docs/ai/contracts/vue-core.json';

// All previews are real compiled SFCs; only the clipboard browser boundary is doubled.
let app;
let host;
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
const flush = async () => { await nextTick(); await nextTick(); await Promise.resolve(); await nextTick(); };
async function mount() {
  host = document.createElement('div');
  document.body.append(host);
  app = createApp(App);
  app.mount(host);
  await flush();
}
function unmount() { app?.unmount(); host?.remove(); app = undefined; host = undefined; }
function clipboard(value) { Object.defineProperty(navigator, 'clipboard', { configurable: true, value }); }
function specimen(id) { return within(document.getElementById(`example-${id}`)); }
function deferred() {
  let resolve, reject;
  const promise = new Promise((a, b) => { resolve = a; reject = b; });
  return { promise, resolve, reject };
}
beforeEach(() => {
  history.replaceState(null, '', '/vue.html');
  document.documentElement.setAttribute('data-winery-theme', 'editorial');
  localStorage.clear();
});
afterEach(() => {
  unmount();
  if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
  else delete navigator.clipboard;
  history.replaceState(null, '', '/');
  document.documentElement.removeAttribute('data-winery-theme');
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Vue core documentation', () => {
  // 14 | published Vue contract -> rendered API tables | summary-only page drops defaults/events/slots.
  it('renders actual Vue props, defaults, events and slots from the public contract after each preview group', async () => {
    await mount();
    for (const group of CORE_GROUPS) {
      const entry = vueContract.entries.find(item => item.id === `component.${group.name}`);
      const table = screen.getByRole('table', { name: `${group.title} 属性` });
      expect(within(table).getAllByRole('rowheader')).toHaveLength(entry.props.length);
      for (const prop of entry.props) {
        const row = within(table).getByRole('rowheader', { name: prop.name }).closest('tr');
        expect(row).toHaveTextContent(prop.type);
        expect(row).toHaveTextContent(prop.default === undefined ? '—' : typeof prop.default === 'string' ? prop.default : JSON.stringify(prop.default));
      }
      const events = screen.getByRole('table', { name: `${group.title} 事件` });
      for (const event of entry.events) expect(events).toHaveTextContent(event.signature);
      if (entry.slots?.length) {
        const slots = screen.getByRole('table', { name: `${group.title} 插槽` });
        for (const slot of entry.slots) expect(slots).toHaveTextContent(slot.name);
      }
    }
    expect(within(screen.getByRole('table', { name: 'TextField 属性' })).queryByRole('rowheader', { name: 'modelValue' })).not.toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Switch 事件' })).toHaveTextContent('boolean');
  });

  it('organizes Product Studio around a named main, framework context and a dismissible component directory', async () => {
    // CSS folds this directory only at <=820px. This models the media boundary, not pixels.
    let viewportWidth = 820;
    vi.stubGlobal('matchMedia', vi.fn((query) => {
      const maxWidth = Number(query.match(/max-width:\s*(\d+)px/)?.[1]);
      return { media: query, matches: Number.isFinite(maxWidth) && viewportWidth <= maxWidth,
        addEventListener: vi.fn(), removeEventListener: vi.fn() };
    }));
    const escapeFrom = (element) => {
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      element.dispatchEvent(event);
      return event;
    };
    try {
      await mount();
      const main = screen.getByRole('main', { name: 'Vue 组件文档' });
      expect(within(main).getByRole('search', { name: '筛选 Vue 核心示例' })).toBeInTheDocument();
      const frameworks = within(screen.getByRole('navigation', { name: '框架切换' }));
      expect(frameworks.getByRole('link', { name: 'Vue 组件文档' })).toHaveAttribute('aria-current', 'page');
      expect(frameworks.getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html');
      const toggle = screen.getByRole('button', { name: '切换组件目录' });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      const directory = document.getElementById(toggle.getAttribute('aria-controls'));
      expect(directory).toHaveAttribute('data-expanded', 'false');
      toggle.click();
      await flush();
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(directory).toHaveAttribute('data-expanded', 'true');
      const modalLink = within(screen.getByRole('navigation', { name: 'Vue 核心组件' })).getByRole('link', { name: /^Modal/ });
      modalLink.focus();
      expect(modalLink).toHaveFocus();
      const narrowEscape = escapeFrom(modalLink);
      await flush();
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(directory).toHaveAttribute('data-expanded', 'false');
      expect(toggle).toHaveFocus();
      expect(narrowEscape.defaultPrevented).toBe(true);
      expect(window.location.hash).toBe('');
      expect(escapeFrom(toggle).defaultPrevented).toBe(false);
      await flush();
      expect(toggle).toHaveAttribute('aria-expanded', 'false');

      // Opening narrow then widening must not steal focus to the now-hidden toggle.
      toggle.click();
      await flush();
      viewportWidth = 821;
      modalLink.focus();
      const wideEscape = escapeFrom(modalLink);
      await flush();
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(directory).toHaveAttribute('data-expanded', 'true');
      expect(modalLink).toHaveFocus();
      expect(wideEscape.defaultPrevented).toBe(false);

      // The existing search Escape is outside the directory and remains independent.
      viewportWidth = 820;
      const search = within(main).getByRole('searchbox', { name: '筛选核心示例' });
      fireEvent.input(search, { target: { value: 'tabs' } });
      search.focus();
      escapeFrom(search);
      await flush();
      expect(search).toHaveValue('');
      expect(search).toHaveFocus();
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      // Finish native hash navigation before afterEach resets history; no late navigation escapes this test.
      const navigated = new Promise((resolve) => window.addEventListener('hashchange', resolve, { once: true }));
      modalLink.click();
      await navigated;
      await flush();
      expect(window.location.hash).toBe('#doc-modal');
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(document.getElementById('doc-modal')).toHaveFocus();
      expect(modalLink).toHaveAttribute('aria-current', 'location');
      expect(frameworks.getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html#doc-modal');
    } finally { vi.unstubAllGlobals(); }
  });

  it('keeps Product Studio preview, event contract and complete source in a continuous reading order', async () => {
    await mount();
    const local = specimen('button-action');
    const preview = local.getByRole('group', { name: '真实操作反馈交互预览' });
    const contract = local.getByRole('note', { name: '真实操作反馈事件契约' });
    const tools = local.getByRole('group', { name: '真实操作反馈源码操作' });
    expect(preview.compareDocumentPosition(contract) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(contract.compareDocumentPosition(tools) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(tools).getByText('ButtonAction.vue')).toBeInTheDocument();
    within(preview).getByRole('button', { name: '记录一次操作' }).click();
    local.getByRole('button', { name: '查看代码' }).click();
    await flush();
    const source = local.getByRole('region', { name: '真实操作反馈完整源码' });
    expect(tools.compareDocumentPosition(source) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(source).getByRole('textbox', { name: '真实操作反馈完整SFC源代码' })).toHaveValue(CORE_GROUPS[0].examples[0].source);
    expect(within(source).getByRole('textbox')).toHaveAttribute('wrap', 'off');
    expect(within(preview).getByRole('status')).toHaveTextContent('已记录 1 次操作');
    local.getByRole('button', { name: '收起代码' }).click();
    await flush();
    expect(local.queryByRole('region', { name: '真实操作反馈完整源码' })).not.toBeInTheDocument();
    expect(within(preview).getByRole('status')).toHaveTextContent('已记录 1 次操作');
  });

  it('preserves the single inherited theme and lazy legacy entry after the document shell changes', async () => {
    document.documentElement.setAttribute('data-winery-theme', 'dark-console');
    await mount();
    expect(screen.getAllByRole('group', { name: '主题切换' })).toHaveLength(1);
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
    screen.getByRole('button', { name: '浅色主题' }).click();
    await flush();
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'editorial');
    expect(localStorage.getItem('winery-theme')).toBe('editorial');
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'false');
    const legacy = document.getElementById('vue-legacy');
    expect(within(legacy).queryByRole('textbox', { name: 'Email' })).not.toBeInTheDocument();
    legacy.open = true;
    fireEvent(legacy, new Event('toggle'));
    await flush();
    expect(within(legacy).getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(host.querySelector('.wui-message')).toBeNull();
    legacy.open = false;
    fireEvent(legacy, new Event('toggle'));
    await flush();
    expect(legacy.querySelector('input')).toBeNull();
  });

  it('exposes all fifteen real source-copy actions alongside five core component groups', async () => {
    await mount();
    expect(screen.queryAllByRole('button', { name: /^复制.+代码$/ })).toHaveLength(15);
    for (const name of ['Button', 'TextField', 'Switch', 'Modal', 'Tabs']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: '返回 React 首页' })).toHaveAttribute('href', '/index.html');
    expect(screen.getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html');
    for (const group of CORE_GROUPS) {
      expect(screen.getByRole('link', { name: `对照 React ${group.title} →` })).toHaveAttribute('href', `/docs.html#doc-${group.name}`);
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(host.querySelector('.wui-message')).toBeNull();
  });

  it('copies and displays the exact complete file compiled for each of the fifteen previews', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    clipboard({ writeText });
    await mount();
    for (const example of CORE_GROUPS.flatMap((group) => group.examples)) {
      const local = specimen(example.id);
      const actualFile = readFileSync(`${process.cwd()}/showcase/src/vue/examples/${example.file}`, 'utf8');
      expect(example.source).toBe(actualFile);
      expect(actualFile).toContain('<script setup>');
      expect(actualFile).toContain('<template>');
      expect(actualFile).toMatch(/import .+ from '.+components\/vue\/.+\.vue';/);
      expect(local.getByText(example.events, { exact: false })).toBeInTheDocument();
      local.getByRole('button', { name: `复制${example.title}代码` }).click();
      await flush();
      expect(writeText).toHaveBeenLastCalledWith(actualFile);
      expect(local.getByRole('textbox', { name: `${example.title}完整SFC源代码` })).toHaveValue(actualFile);
      expect(local.getByRole('status', { name: /复制状态$/ })).toHaveTextContent('已复制当前示例的完整 SFC 源代码');
    }
    expect(writeText).toHaveBeenCalledTimes(15);
  });

  it('guards pending writes and recovers from rejection or unavailable clipboard with selectable source and retry', async () => {
    const first = deferred();
    const writeText = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(undefined);
    clipboard({ writeText });
    await mount();
    const local = specimen('button-action');
    const copy = local.getByRole('button', { name: '复制真实操作反馈代码' });
    copy.click();
    copy.click();
    expect(writeText).toHaveBeenCalledTimes(1);
    await flush();
    expect(copy).toBeDisabled();
    expect(copy).toHaveAttribute('aria-busy', 'true');
    expect(local.getByRole('status', { name: /复制状态$/ })).toHaveTextContent('正在复制');
    local.getByRole('button', { name: '收起代码' }).click();
    await flush();
    expect(local.queryByRole('textbox', { name: '真实操作反馈完整SFC源代码' })).not.toBeInTheDocument();
    first.reject(new Error('permission denied'));
    await flush();
    expect(copy).toBeEnabled();
    expect(local.getByRole('status', { name: /复制状态$/ })).toHaveTextContent('未能复制');
    const code = local.getByRole('textbox', { name: '真实操作反馈完整SFC源代码' });
    local.getByRole('button', { name: '选择真实操作反馈全部源码' }).click();
    await flush();
    expect(code).toHaveFocus();
    expect([code.selectionStart, code.selectionEnd]).toEqual([0, code.value.length]);
    copy.click();
    await flush();
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(local.getByRole('status', { name: /复制状态$/ })).toHaveTextContent('已复制');
    clipboard(undefined);
    copy.click();
    await flush();
    expect(copy).toBeEnabled();
    expect(local.getByRole('status', { name: /复制状态$/ })).toHaveTextContent('手动复制');
    expect(code).toHaveValue(CORE_GROUPS[0].examples[0].source);
  });

  it('does not publish an old copy result into a remounted page', async () => {
    const pending = deferred();
    clipboard({ writeText: vi.fn(() => pending.promise) });
    await mount();
    specimen('button-action').getByRole('button', { name: '复制真实操作反馈代码' }).click();
    await flush();
    unmount();
    await mount();
    pending.resolve();
    await flush();
    expect(specimen('button-action').getByRole('status', { name: /复制状态$/ })).toBeEmptyDOMElement();
    expect(specimen('button-action').getByRole('button', { name: '复制真实操作反馈代码' })).toBeEnabled();
  });

  it('matches Button feedback, variants and native form behavior without changing disabled semantics', async () => {
    await mount();
    const action = specimen('button-action');
    action.getByRole('button', { name: '记录一次操作' }).click();
    await flush();
    expect(action.getByRole('status', { name: '' })).toHaveTextContent('已记录 1 次操作');
    const variants = specimen('button-variants');
    variants.getByRole('button', { name: '次要操作' }).click();
    await flush();
    expect(variants.getByRole('status', { name: '' })).toHaveTextContent('次要操作');
    const disabled = variants.getByRole('button', { name: '不可用' });
    expect(disabled).toBeDisabled();
    disabled.click();
    await flush();
    expect(variants.getByRole('status', { name: '' })).toHaveTextContent('次要操作');
    const form = specimen('button-form');
    const normal = form.getByRole('button', { name: '普通按钮' });
    expect(normal).toHaveAttribute('type', 'button');
    normal.click();
    await flush();
    expect(form.getByRole('status', { name: '' })).toHaveTextContent('普通按钮：未提交表单');
    form.getByRole('button', { name: '提交表单' }).click();
    await flush();
    expect(form.getByRole('status', { name: '' })).toHaveTextContent('本地表单已提交；未发送网络请求');
  });

  it('matches controlled text editing, required/error recovery and readonly versus disabled states', async () => {
    await mount();
    const edit = specimen('text-field-edit');
    fireEvent.input(edit.getByRole('textbox', { name: '文章标题' }), { target: { value: '新的标题' } });
    await flush();
    expect(edit.getByRole('status', { name: '' })).toHaveTextContent('预览：新的标题');
    const validation = specimen('text-field-validation');
    const name = validation.getByRole('textbox', { name: '署名' });
    expect(name).toBeRequired();
    expect(name).toHaveAccessibleDescription('请填写公开署名');
    validation.getByRole('button', { name: '检查署名' }).click();
    await flush();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('署名不能为空');
    fireEvent.input(name, { target: { value: '编辑' } });
    await flush();
    expect(name).not.toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('请填写公开署名');
    expect(validation.getByRole('status', { name: '' })).toHaveTextContent('署名检查通过');
    const states = specimen('text-field-states');
    const readonly = states.getByRole('textbox', { name: '只读编号' });
    readonly.focus();
    expect(readonly).toHaveFocus();
    expect(readonly).toHaveAttribute('readonly');
    expect(readonly).toHaveValue('ISSUE-01');
    const disabled = states.getByRole('textbox', { name: '停用字段' });
    expect(disabled).toBeDisabled();
    expect(disabled).toHaveValue('暂不可编辑');
  });

  it('demonstrates controlled, uncontrolled and disabled Switch values through the real event contracts', async () => {
    await mount();
    const controlled = specimen('switch-controlled');
    const model = controlled.getByRole('switch', { name: '接收编辑周报' });
    expect(model).not.toBeChecked();
    model.click();
    await flush();
    expect(model).toBeChecked();
    expect(controlled.getByRole('status', { name: '' })).toHaveTextContent('周报：已开启');
    const uncontrolled = specimen('switch-uncontrolled');
    const native = uncontrolled.getByRole('switch', { name: '自动保存草稿' });
    expect(native).toBeChecked();
    native.click();
    await flush();
    expect(native).not.toBeChecked();
    expect(uncontrolled.getByRole('status', { name: '' })).toHaveTextContent('当前：关闭');
    const disabled = specimen('switch-disabled').getAllByRole('switch');
    expect(disabled.map((input) => input.checked)).toEqual([true, false]);
    for (const input of disabled) { expect(input).toBeDisabled(); input.click(); }
    await flush();
    expect(disabled.map((input) => input.checked)).toEqual([true, false]);
  });

  it('keeps Modal focus boundaries, confirmation feedback and editor state comparable to React', async () => {
    await mount();
    const confirm = specimen('modal-confirm');
    const opener = confirm.getByRole('button', { name: '打开确认对话框' });
    opener.focus(); opener.click();
    await flush();
    const dialog = within(screen.getByRole('dialog', { name: '保存当前草稿？' }));
    const close = dialog.getByRole('button', { name: '关闭' });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
    expect(dialog.getByRole('button', { name: '确认保存' })).toHaveFocus();
    dialog.getByRole('button', { name: '确认保存' }).click();
    await flush();
    expect(opener).toHaveFocus();
    expect(confirm.getByRole('status', { name: '' })).toHaveTextContent('已确认此演示；未写入外部数据');
    const editor = specimen('modal-form');
    const editOpener = editor.getByRole('button', { name: '打开编辑对话框' });
    editOpener.focus(); editOpener.click();
    await flush();
    fireEvent.input(screen.getByRole('textbox', { name: '对话框内的署名' }), { target: { value: '作者' } });
    await flush();
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    await flush();
    expect(editOpener).toHaveFocus();
    expect(editor.getByRole('status', { name: '' })).toHaveTextContent('当前署名：作者');
    const info = specimen('modal-info').getByRole('button', { name: '打开说明对话框' });
    info.focus(); info.click();
    await flush();
    expect(screen.getByRole('dialog', { name: '键盘操作' }).querySelector('.wui-modal__foot')).toBeNull();
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    await flush();
    expect(info).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('demonstrates Tabs selection values, external control and disabled keyboard traversal', async () => {
    await mount();
    const basic = specimen('tabs-basic');
    basic.getByRole('tab', { name: '撰写' }).focus();
    fireEvent.keyDown(document.activeElement, { key: 'ArrowRight' });
    await flush();
    expect(basic.getByRole('tab', { name: '校对' })).toHaveFocus();
    expect(basic.getByRole('tabpanel')).toHaveTextContent('检查结构、事实与措辞');
    const controlled = specimen('tabs-controlled');
    controlled.getByRole('button', { name: '从外部切换' }).click();
    await flush();
    expect(controlled.getByRole('tab', { name: '归档' })).toHaveAttribute('aria-selected', 'true');
    controlled.getByRole('tab', { name: '草稿' }).click();
    await flush();
    expect(controlled.getByRole('status', { name: '' })).toHaveTextContent('当前：draft');
    const disabled = specimen('tabs-disabled');
    const first = disabled.getByRole('tab', { name: '可用' });
    const last = disabled.getByRole('tab', { name: '下一项' });
    first.focus();
    for (const [key, target] of [['ArrowRight', last], ['Home', first], ['End', last]]) {
      fireEvent.keyDown(document.activeElement, { key });
      await flush();
      expect(target).toHaveFocus();
      expect(target).toHaveAttribute('aria-selected', 'true');
    }
    const locked = disabled.getByRole('tab', { name: '不可用' });
    expect(locked).toBeDisabled(); locked.click();
    await flush();
    expect(last).toHaveAttribute('aria-selected', 'true');
    const ids = [...host.querySelectorAll('[id]')].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('supports component and example hashes, filter recovery, and retained state while filtered out', async () => {
    const frameworks = () => within(screen.getByRole('navigation', { name: '框架切换' }));
    const directory = () => within(screen.getByRole('navigation', { name: 'Vue 核心组件' }));
    history.replaceState(null, '', '/vue.html#%64oc-tabs');
    await mount();
    expect(document.getElementById('doc-tabs')).toHaveFocus();
    expect(frameworks().getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html#doc-tabs');
    expect(frameworks().getByRole('link', { name: 'Vue 组件文档' })).toHaveAttribute('href', '/vue.html#doc-tabs');
    expect(directory().getByRole('link', { name: /^Tabs/ })).toHaveAttribute('aria-current', 'location');
    expect(window.location.hash).toBe('#%64oc-tabs');
    unmount();

    history.replaceState(null, '', '/vue.html#doc-modal');
    await mount();
    expect(document.getElementById('doc-modal')).toHaveFocus();
    specimen('button-action').getByRole('button', { name: '记录一次操作' }).click();
    await flush();
    const search = screen.getByRole('searchbox', { name: '筛选核心示例' });
    fireEvent.input(search, { target: { value: '  TABS  ' } });
    await flush();
    expect(search).toHaveAccessibleDescription('显示 1 / 5 个核心组件，3 组示例。');
    expect(screen.queryByRole('heading', { level: 2, name: 'Button' })).not.toBeInTheDocument();
    fireEvent.input(search, { target: { value: 'not-a-component' } });
    await flush();
    expect(screen.getByText(/没有匹配的核心示例/)).toBeInTheDocument();
    screen.getByRole('button', { name: '恢复全部示例' }).click();
    await flush();
    expect(search).toHaveFocus();
    expect(specimen('button-action').getByRole('status', { name: '' })).toHaveTextContent('已记录 1 次操作');
    fireEvent.input(search, { target: { value: 'tabs' } });
    await flush();
    history.replaceState(null, '', '/vue.html#doc-switch');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await flush();
    expect(search).toHaveValue('');
    expect(document.getElementById('doc-switch')).toHaveFocus();
    history.replaceState(null, '', '/vue.html#example-modal-info');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await flush();
    expect(document.getElementById('example-modal-info')).toHaveFocus();
    fireEvent.input(search, { target: { value: 'tabs' } });
    await flush();
    search.focus();
    const currentHash = window.location.hash;
    const keyDown = (init = {}, consumed = false) => {
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...init });
      if (consumed) event.preventDefault();
      search.dispatchEvent(event);
      return event;
    };
    // Native event flags only: this does not emulate an IME or browser search defaults.
    for (const init of [{ isComposing: true }, { keyCode: 229 }, { key: 'Enter' }]) {
      const event = keyDown(init);
      await flush();
      expect(search).toHaveValue('tabs');
      expect(search).toHaveFocus();
      expect(search).toHaveAccessibleDescription('显示 1 / 5 个核心组件，3 组示例。');
      expect(event.defaultPrevented).toBe(false);
      expect(window.location.hash).toBe(currentHash);
    }
    const consumedEscape = keyDown({}, true);
    await flush();
    expect(consumedEscape.defaultPrevented).toBe(true);
    expect(search).toHaveValue('tabs');
    expect(search).toHaveFocus();
    const normalEscape = keyDown();
    await flush();
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    expect(normalEscape.defaultPrevented).toBe(false);
    expect(search).toHaveAccessibleDescription('显示 5 / 5 个核心组件，15 组示例。');
    expect(specimen('button-action').getByRole('status', { name: '' })).toHaveTextContent('已记录 1 次操作');
    fireEvent.input(search, { target: { value: 'tabs' } });
    await flush();
    const clearButton = screen.getByRole('button', { name: '清空筛选' });
    clearButton.focus();
    clearButton.click();
    await flush();
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    expect(window.location.hash).toBe(currentHash);

    fireEvent.input(search, { target: { value: 'tabs' } });
    await flush();
    history.replaceState(null, '', '/vue.html#%65xample-modal-info');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await flush();
    expect(document.getElementById('example-modal-info')).toHaveFocus();
    expect(search).toHaveValue('');
    expect(frameworks().getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html#doc-modal');
    expect(directory().getByRole('link', { name: /^Modal/ })).toHaveAttribute('aria-current', 'location');
    expect(window.location.hash).toBe('#%65xample-modal-info');

    fireEvent.input(search, { target: { value: 'tabs' } });
    const toggle = screen.getByRole('button', { name: '切换组件目录' });
    toggle.click();
    await flush();
    search.focus();
    for (const hash of ['#%E0%A4%A', '#%6Eot-a-core-anchor', '']) {
      history.replaceState(null, '', `/vue.html${hash}`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      await flush();
      expect(search).toHaveValue('tabs');
      expect(search).toHaveFocus();
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(frameworks().getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html');
      expect(screen.getByRole('navigation', { name: 'Vue 核心组件' }).querySelector('[aria-current]')).toBeNull();
      expect(window.location.hash).toBe(hash);
    }
    history.replaceState(null, '', '/vue.html#doc-button');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await flush();
    expect(document.getElementById('doc-button')).toHaveFocus();
    expect(search).toHaveValue('');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(frameworks().getByRole('link', { name: 'React 组件文档' })).toHaveAttribute('href', '/docs.html#doc-button');
    expect(specimen('button-action').getByRole('status', { name: '' })).toHaveTextContent('已记录 1 次操作');
  });
});
