import { act, createElement } from 'react';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { createApp, h, nextTick } from 'vue';
import AiGeneratedReact from '../showcase/src/ai-generated-react.jsx';
import AiGeneratedVue from '../showcase/src/AiGeneratedVue.vue';

// Real new generated compositions, not copies of the 15 prior handwritten examples.
// 1: empty/whitespace -> required error/focus -> valid edit + boolean setting + theme.
// 2: open -> both Tab boundaries -> cancel/Escape -> reopen -> one local confirmation.
// 3: keyboard skips disabled -> preview -> return -> draft retained; actual CSS link href.
// JSDOM behavior is not browser pixels, native Tab order, touch, reduced-motion or screen-reader proof.
const unmounts = [];
const flush = async action => { await act(async () => { action?.(); await nextTick(); await nextTick(); }); };
async function mount(framework) {
  if (framework === 'React') return render(createElement(AiGeneratedReact)).container;
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp({ render: () => h(AiGeneratedVue) });
  app.mount(host);
  unmounts.push(() => { app.unmount(); host.remove(); });
  await flush();
  return host;
}
beforeEach(() => { document.documentElement.setAttribute('data-winery-theme', 'editorial'); vi.stubGlobal('fetch', vi.fn()); });
afterEach(() => { cleanup(); unmounts.splice(0).reverse().forEach(fn => fn()); vi.unstubAllGlobals(); document.documentElement.removeAttribute('data-winery-theme'); });
for (const framework of ['React', 'Vue']) describe(`${framework} 公开契约生成组合`, () => {
  const fill = async (input, value) => flush(() => fireEvent[framework === 'React' ? 'change' : 'input'](input, { target: { value } }));
  const click = element => flush(() => element.click());
  it('必填、原生输入/布尔设置和主题产生真实可见状态', async () => {
    const ui = within(await mount(framework));
    const field = ui.getByRole('textbox', { name: '草稿标题' });
    expect(field).toBeRequired();
    await fill(field, '   ');
    await click(ui.getByRole('button', { name: '检查并确认' }));
    expect(ui.queryByRole('dialog')).not.toBeInTheDocument();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveFocus();
    expect(ui.getByText('请填写草稿标题，不能只有空格。').id).toBe(field.getAttribute('aria-describedby'));
    await fill(field, '春季手册');
    expect(field).toHaveValue('春季手册');
    expect(field).not.toHaveAttribute('aria-invalid', 'true');
    const setting = ui.getByRole('switch', { name: '显示校对标记' });
    expect(setting).toBeChecked();
    await click(setting);
    expect(setting).not.toBeChecked();
    expect(setting).toHaveAttribute('aria-checked', 'false');
    expect(ui.getByText('校对标记已关闭，确认时仍会检查必填。')).toBeInTheDocument();
    await click(ui.getByRole('button', { name: '深色' }));
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
    await click(ui.getByRole('button', { name: '浅色' }));
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'editorial');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
  it('确认闭环包含双向焦点边界、取消、Escape和单次本地记录', async () => {
    const ui = within(await mount(framework));
    await fill(ui.getByRole('textbox', { name: '草稿标题' }), '  夜间清单  ');
    const opener = ui.getByRole('button', { name: '检查并确认' });
    await click(opener);
    let dialog = within(ui.getByRole('dialog', { name: '确认这份草稿' }));
    const close = dialog.getByRole('button', { name: '关闭' });
    const confirm = dialog.getByRole('button', { name: '确认本地记录' });
    expect(close).toHaveFocus();
    await flush(() => fireEvent.keyDown(close, { key: 'Tab', shiftKey: true }));
    expect(confirm).toHaveFocus();
    await flush(() => fireEvent.keyDown(confirm, { key: 'Tab' }));
    expect(close).toHaveFocus();
    await click(dialog.getByRole('button', { name: '取消' }));
    expect(opener).toHaveFocus();
    expect(ui.queryByRole('dialog')).not.toBeInTheDocument();
    expect(ui.getByText('本页确认次数：0')).toBeInTheDocument();
    await click(opener);
    await flush(() => fireEvent.keyDown(document.activeElement, { key: 'Escape' }));
    expect(opener).toHaveFocus();
    expect(ui.queryByRole('dialog')).not.toBeInTheDocument();
    await click(opener);
    dialog = within(ui.getByRole('dialog'));
    await click(dialog.getByRole('button', { name: '确认本地记录' }));
    expect(ui.getByRole('status')).toHaveTextContent('本页已记录：夜间清单。刷新后会清除，未发送网络请求。');
    expect(ui.getByText('本页确认次数：1')).toBeInTheDocument();
    expect(opener).toHaveFocus();
    expect(ui.getByRole('textbox', { name: '草稿标题' })).toHaveValue('  夜间清单  ');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
  it('页签跳禁用、返回保留草稿，并使用真实文档链接', async () => {
    const ui = within(await mount(framework));
    await fill(ui.getByRole('textbox', { name: '草稿标题' }), '保留这份草稿');
    const edit = ui.getByRole('tab', { name: '编辑' });
    const future = ui.getByRole('tab', { name: '团队同步（未启用）' });
    const preview = ui.getByRole('tab', { name: '预览' });
    expect(future).toBeDisabled();
    await click(future);
    expect(edit).toHaveAttribute('aria-selected', 'true');
    await flush(() => { edit.focus(); fireEvent.keyDown(edit, { key: 'ArrowRight' }); });
    expect(preview).toHaveFocus();
    expect(preview).toHaveAttribute('aria-selected', 'true');
    expect(ui.getByText('保留这份草稿')).toBeInTheDocument();
    expect(ui.queryByRole('textbox')).not.toBeInTheDocument();
    await flush(() => fireEvent.keyDown(preview, { key: 'Home' }));
    expect(edit).toHaveAttribute('aria-selected', 'true');
    expect(ui.getByRole('textbox', { name: '草稿标题' })).toHaveValue('保留这份草稿');
    expect(ui.getAllByRole('tab').filter(tab => tab.tabIndex === 0)).toHaveLength(1);
    const link = ui.getByRole('link', { name: '返回 AI 契约目录' });
    expect(link).toHaveAttribute('href', '/ai.html');
    expect(link).toHaveClass('wui-link');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
