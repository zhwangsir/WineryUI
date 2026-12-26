import { render, screen, fireEvent, within, cleanup, waitFor, act } from '@testing-library/react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import Docs from '../showcase/src/Docs.jsx';
import { exampleSource, CORE_COMPONENTS } from '../showcase/src/CoreExamples.jsx';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
// Snippet syntax is validated by the final Vite build, outside the jsdom realm.

// Distinct traces: real action+copy; pending/reject/retry without duplicate writes;
// component navigation+matching Vue link; all copied snippets are readable,
// executable JSX from the exact preview body with only its used imports.
const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
beforeEach(() => {
  window.history.replaceState(null, '', '#doc-button');
  localStorage.clear();
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  if (clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', clipboardDescriptor);
  else delete navigator.clipboard;
  window.history.replaceState(null, '', '/');
});
function go(name) {
  window.history.replaceState(null, '', `#doc-${name}`);
  fireEvent(window, new HashChangeEvent('hashchange'));
}
describe('Product Studio documentation structure', () => {
  // Tracer: complete catalog + real in-page destinations, not a palette-only refresh.
  it('provides a complete component directory and linked preview/API/source destinations', () => {
    render(<Docs />);
    const manifest = JSON.parse(readFileSync(resolve(process.cwd(), 'docs/manifest.json'), 'utf8'));
    const directory = screen.getByRole('navigation', { name: '组件目录' });
    expect(within(directory).getAllByRole('link')).toHaveLength(manifest.components.length);
    for (const component of manifest.components) {
      expect(within(directory).getByRole('link', { name: component.title, exact: true })).toHaveAttribute('href', `#doc-${component.name}`);
    }
    expect(within(directory).getByRole('link', { name: 'Button', exact: true })).toHaveAttribute('aria-current', 'page');
    const outline = screen.getByRole('navigation', { name: '本页导航' });
    for (const [label, suffix] of [['预览与源码', 'examples'], ['状态与键盘', 'behavior'], ['API 契约', 'api'], ['事件', 'events'], ['设计变量', 'tokens'], ['接入项目', 'source']]) {
      const id = `doc-button--${suffix}`;
      expect(within(outline).getByRole('link', { name: label, exact: true })).toHaveAttribute('href', `#${id}`);
      expect(document.getElementById(id), label).not.toBeNull();
    }
    expect(screen.getByRole('region', { name: 'Button API' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '组件文档', level: 1 })).toBeInTheDocument();
  });
  it('filters the directory, recovers empty results and preserves all seventeen legacy routes and JSX copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const manifest = JSON.parse(readFileSync(resolve(process.cwd(), 'docs/manifest.json'), 'utf8'));
    const legacy = manifest.components.filter(component => !CORE_COMPONENTS[component.name]);
    // 旧版示例条目与目录补齐条目用 entrySource 区分；契约覆盖状态统一为 contract-reviewed。
    const handwritten = legacy.filter(component => component.entrySource === 'legacy');
    const generated = legacy.filter(component => component.entrySource === 'generated-from-source');
    expect(manifest.components.every(component => component.reviewStatus === 'contract-reviewed')).toBe(true);
    expect(handwritten).toHaveLength(17);
    expect(legacy).toHaveLength(manifest.components.length - Object.keys(CORE_COMPONENTS).length);
    render(<Docs />);
    const search = screen.getByRole('textbox', { name: '查找组件' });
    fireEvent.change(search, { target: { value: 'no-such-component-672' } });
    expect(screen.getByText('找到 0 个条目')).toHaveAttribute('role', 'status');
    expect(within(screen.getByRole('navigation', { name: '组件目录' })).queryAllByRole('link')).toHaveLength(0);
    // Keyboard activation starts with focus on the control that will be removed.
    const clearButton = screen.getByRole('button', { name: '清空搜索' });
    clearButton.focus();
    expect(clearButton).toHaveFocus();
    fireEvent.click(clearButton);
    expect(clearButton).not.toBeInTheDocument();
    expect(search).toHaveFocus();
    expect(search).toHaveValue('');
    expect(within(screen.getByRole('navigation', { name: '组件目录' })).getAllByRole('link')).toHaveLength(manifest.components.length);
    // Native DOM event flags exercise the real React handler; not a native keyboard/IME session.
    const keyDown = (target, init = {}, alreadyConsumed = false) => {
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...init });
      if (alreadyConsumed) event.preventDefault();
      fireEvent(target, event);
      return event;
    };
    const catalog = search.closest('details');
    const catalogOpen = catalog.open;
    fireEvent.change(search, { target: { value: 'no-such-component-escape' } });
    search.focus();
    const escape = keyDown(search);
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    expect(escape.defaultPrevented).toBe(true);
    expect(screen.queryByRole('button', { name: '清空搜索' })).not.toBeInTheDocument();
    expect(within(screen.getByRole('navigation', { name: '组件目录' })).getAllByRole('link')).toHaveLength(manifest.components.length);
    expect(catalog.open).toBe(catalogOpen);
    expect(window.location.hash).toBe('#doc-button');
    expect(keyDown(search).defaultPrevented).toBe(false);
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();

    fireEvent.change(search, { target: { value: 'Tabs' } });
    for (const init of [{ isComposing: true }, { keyCode: 229 }, { key: 'Enter' }]) {
      expect(keyDown(search, init).defaultPrevented).toBe(false);
      expect(search).toHaveValue('Tabs');
      expect(search).toHaveFocus();
    }
    expect(keyDown(search, {}, true).defaultPrevented).toBe(true);
    expect(search).toHaveValue('Tabs');
    expect(search).toHaveFocus();
    const previewButton = within(screen.getByRole('region', { name: '真实操作反馈交互预览' })).getByRole('button');
    act(() => previewButton.focus());
    expect(keyDown(previewButton).defaultPrevented).toBe(false);
    expect(previewButton).toHaveFocus();
    expect(search).toHaveValue('Tabs');
    expect(catalog.open).toBe(catalogOpen);
    expect(window.location.hash).toBe('#doc-button');
    // A later eligible Escape still works after the protected event paths.
    act(() => search.focus());
    expect(keyDown(search).defaultPrevented).toBe(true);
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    fireEvent.change(search, { target: { value: 'Checkbox' } });
    const match = within(screen.getByRole('navigation', { name: '组件目录' })).getByRole('link', { name: 'Checkbox' });
    fireEvent.click(match);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Checkbox', level: 2 })).toBeInTheDocument());
    expect(search).toHaveValue('');
    for (const [index, component] of handwritten.entries()) {
      go(component.name);
      expect(screen.getByRole('heading', { name: component.title, level: 2 })).toBeInTheDocument();
      expect(screen.getByText(/契约已复核（旧版示例条目）/)).toBeInTheDocument();
      const usage = document.getElementById(`doc-${component.name}--usage`);
      expect(usage.querySelector('pre code').textContent).toBe(component.usage);
      fireEvent.click(within(usage).getByRole('button', { name: '复制 JSX' }));
      await waitFor(() => expect(usage).toHaveTextContent('已复制原始 JSX'));
      expect(writeText).toHaveBeenNthCalledWith(index + 1, component.usage);
    }
    expect(writeText).toHaveBeenCalledTimes(handwritten.length);
    // 源码派生条目：如实标注来源，没有手写用法片段，因此不渲染 JSX 用法区块。
    for (const component of generated) {
      go(component.name);
      expect(screen.getByRole('heading', { name: component.title, level: 2 })).toBeInTheDocument();
      expect(screen.getByText(/源码派生条目/)).toBeInTheDocument();
      expect(document.getElementById(`doc-${component.name}--usage`)).toBeNull();
      expect(document.getElementById(`doc-${component.name}--api`)).not.toBeNull();
    }
    go('button');
    expect(screen.getByRole('region', { name: '真实操作反馈' })).toBeInTheDocument();
  });

  it('resolves deep in-page anchors without changing component ownership or remounting live state', async () => {
    window.history.replaceState(null, '', '#doc-tabs--api');
    render(<Docs />);
    const api = screen.getByRole('region', { name: 'Tabs API' });
    expect(api).toHaveFocus();
    const controlled = screen.getByRole('region', { name: '受控与外部切换' });
    const tablist = within(controlled).getByRole('tablist');
    fireEvent.click(within(controlled).getByRole('button', { name: '从外部切换' }));
    expect(controlled).toHaveTextContent('当前：archive');
    fireEvent.click(within(screen.getByRole('navigation', { name: '本页导航' })).getByRole('link', { name: '预览与源码' }));
    await waitFor(() => expect(document.getElementById('doc-tabs--examples')).toHaveFocus());
    expect(window.location.hash).toBe('#doc-tabs--examples');
    expect(within(controlled).getByRole('tablist')).toBe(tablist);
    expect(controlled).toHaveTextContent('当前：archive');
    expect(within(screen.getByRole('navigation', { name: '组件目录' })).getByRole('link', { name: 'Tabs', exact: true })).toHaveAttribute('aria-current', 'page');
    go('text-field--source');
    expect(screen.getByRole('heading', { name: 'TextField', level: 2 })).toBeInTheDocument();
    expect(document.getElementById('doc-text-field--source')).toHaveFocus();
    expect(screen.getByLabelText('源码接入导入').textContent).toContain("import TextField from '../../components/react/text-field.jsx'");
    window.history.replaceState(null, '', '#example-switch-controlled');
    fireEvent(window, new HashChangeEvent('hashchange'));
    expect(screen.getByRole('switch', { name: '接收编辑周报' })).toBeInTheDocument();
    expect(document.getElementById('example-switch-controlled')).not.toBeNull();
    expect(screen.queryByRole('region', { name: '受控与外部切换' })).not.toBeInTheDocument();
  });

  it('renders fifteen described live previews with connected source tools and contract-backed React API events', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const contracts = JSON.parse(readFileSync(resolve(process.cwd(), 'docs/ai/contracts/react-core.json'), 'utf8'));
    render(<Docs />);
    let count = 0;
    for (const [name, spec] of Object.entries(CORE_COMPONENTS)) {
      go(name);
      expect(document.querySelectorAll('.core-example')).toHaveLength(3);
      for (const [key, title] of spec.examples) {
        const example = screen.getByRole('region', { name: title, exact: true });
        const description = document.getElementById(example.getAttribute('aria-describedby'));
        expect(description?.textContent.length, key).toBeGreaterThan(20);
        const preview = within(example).getByRole('region', { name: `${title}交互预览` });
        expect(preview.children.length, key).toBeGreaterThan(0);
        const toggle = within(example).getByRole('button', { name: '查看代码' });
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(toggle).toHaveAttribute('aria-controls', `code-${key}`);
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
        expect(document.getElementById(`code-${key}`).querySelector('code').textContent).toBe(exampleSource(key));
        fireEvent.click(within(example).getByRole('button', { name: `复制${title}代码` }));
        await waitFor(() => expect(example).toHaveTextContent('已复制当前示例源代码'));
        expect(writeText).toHaveBeenNthCalledWith(++count, exampleSource(key));
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(document.getElementById(`code-${key}`)).toBeNull();
      }
      const contract = contracts.entries.find(entry => entry.id === `component.${name}`);
      const apiRows = document.getElementById(`doc-${name}--api`).querySelectorAll('tbody tr');
      for (const prop of contract.props) {
        const row = [...apiRows].find(node => node.cells[0].textContent === prop.name);
        expect(row, `${name}.${prop.name}`).toBeDefined();
        expect(row.cells[1].textContent).toBe(prop.type);
        expect(row.cells[2].textContent).toBe(typeof prop.default === 'string' ? prop.default : JSON.stringify(prop.default));
      }
      const eventRows = document.getElementById(`doc-${name}--events`).querySelectorAll('tbody tr');
      expect(eventRows).toHaveLength(contract.events.length);
      contract.events.forEach((event, index) => {
        expect(eventRows[index].cells[0].textContent).toBe(event.name);
        expect(eventRows[index].cells[1].textContent).toBe(event.signature);
      });
    }
    expect(count).toBe(15);
    expect(writeText).toHaveBeenCalledTimes(15);
  });

  it('keeps real Modal confirmation and Tabs keyboard/external updates inside the redesigned previews', async () => {
    render(<Docs />);
    go('modal');
    const confirm = screen.getByRole('region', { name: '确认与结果反馈' });
    const opener = within(confirm).getByRole('button', { name: '打开确认对话框' });
    opener.focus();
    fireEvent.click(opener);
    const dialog = screen.getByRole('dialog', { name: '保存当前草稿？' });
    fireEvent.click(within(dialog).getByRole('button', { name: '确认保存' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(confirm).toHaveTextContent('已确认此演示；未写入外部数据');
    expect(opener).toHaveFocus();
    go('tabs');
    const disabled = screen.getByRole('region', { name: '跳过禁用项' });
    const first = within(disabled).getByRole('tab', { name: '可用' });
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    const next = within(disabled).getByRole('tab', { name: '下一项' });
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute('aria-selected', 'true');
    expect(within(disabled).getByRole('tab', { name: '不可用' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.keyDown(next, { key: 'Home' });
    expect(first).toHaveAttribute('aria-selected', 'true');
    const controlled = screen.getByRole('region', { name: '受控与外部切换' });
    fireEvent.click(within(controlled).getByRole('button', { name: '从外部切换' }));
    expect(within(controlled).getByRole('tab', { name: '归档' })).toHaveAttribute('aria-selected', 'true');
    expect(within(controlled).getByRole('tabpanel')).toHaveTextContent('当前为归档内容。');
  });

  it('starts with a collapsed compact directory on narrow screens and can reopen every route', async () => {
    const manifest = JSON.parse(readFileSync(resolve(process.cwd(), 'docs/manifest.json'), 'utf8'));
    vi.stubGlobal('innerWidth', 375);
    render(<Docs />);
    const summary = screen.getByText('组件目录', { selector: 'summary' });
    expect(summary.parentElement.open).toBe(false);
    // Native details keeps its children mounted; visibility, not DOM removal, is the contract.
    const directory = screen.getByRole('navigation', { name: '组件目录' });
    expect(directory).not.toBeVisible();
    fireEvent.click(summary);
    await waitFor(() => expect(directory).toBeVisible());
    expect(within(directory).getAllByRole('link')).toHaveLength(manifest.components.length);
    fireEvent.click(summary);
    await waitFor(() => expect(directory).not.toBeVisible());
    expect(summary.parentElement.open).toBe(false);
    expect(screen.getByRole('region', { name: '真实操作反馈' })).toBeInTheDocument();
  });

  it('limits every refresh selector to the React root and declares local code overflow and single-column reflow', () => {
    // Declaration-level check only: jsdom cannot prove pixel layout or native scrolling.
    const css = readFileSync(resolve(process.cwd(), 'showcase/src/docs-refresh.css'), 'utf8');
    const entry = readFileSync(resolve(process.cwd(), 'showcase/src/Docs.jsx'), 'utf8');
    expect(entry).toContain("import './docs-refresh.css'");
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    try {
      const all = [];
      function inspect(rules) {
        for (const rule of rules) {
          if (rule.selectorText) {
            all.push(rule);
            for (const selector of rule.selectorText.split(',')) expect(selector.trim()).toMatch(/^\.react-docs(?:\s|$)/);
          }
          if (rule.cssRules) inspect(rule.cssRules);
        }
      }
      inspect(style.sheet.cssRules);
      expect(all.length).toBeGreaterThan(40);
      const code = all.find(rule => rule.selectorText.includes('.core-example__code') && rule.style.getPropertyValue('white-space'));
      expect(code.style.getPropertyValue('white-space')).toBe('pre');
      expect(code.style.getPropertyValue('overflow')).toBe('auto');
      expect(code.style.getPropertyValue('font-size')).toBe('14px');
      expect(code.style.getPropertyValue('max-width')).toBe('100%');
      const mobile = [...style.sheet.cssRules].find(rule => rule.conditionText === '(max-width: 900px)');
      expect([...mobile.cssRules].find(rule => rule.selectorText.endsWith('.docs-refresh__layout')).style.getPropertyValue('grid-template-columns')).toBe('minmax(0, 1fr)');
      expect(css).toContain('var(--winery-radius-card)');
      expect(css).toContain('var(--winery-radius-control)');
      expect(css).toContain('var(--winery-shadow-card)');
      expect(css).toContain('var(--winery-font-body)');
      expect(css).not.toMatch(/--winery-[\w-]+\s*:/);
    } finally { style.remove(); }
  });
});

describe('core component manual integration', () => {
  it('renders a real button demo and copies its actual source rather than fabricated HTML', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<Docs />);
    expect(screen.getByRole('heading', { name: 'Button', level: 2 })).toBeInTheDocument();
    const example = screen.getByRole('region', { name: '真实操作反馈' });
    fireEvent.click(within(example).getByRole('button', { name: '记录一次操作' }));
    expect(example).toHaveTextContent('已记录 1 次操作');
    fireEvent.click(within(example).getByRole('button', { name: '复制真实操作反馈代码' }));
    await waitFor(() => expect(example).toHaveTextContent('已复制当前示例源代码'));
    expect(writeText).toHaveBeenCalledExactlyOnceWith(exampleSource('button-action'));
    expect(example.querySelector('pre code').textContent).toBe(exampleSource('button-action'));
    expect(screen.queryByText('复制 HTML')).not.toBeInTheDocument();
    expect(screen.queryByText('npm install wineryui-react')).not.toBeInTheDocument();
  });
  it('shows pending copy, rejects duplicate input and recovers after rejection for a successful retry', async () => {
    let reject;
    const pending = new Promise((_, rejectCopy) => { reject = rejectCopy; });
    const writeText = vi.fn().mockReturnValueOnce(pending).mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<Docs />);
    const example = screen.getByRole('region', { name: '真实操作反馈' });
    const button = within(example).getByRole('button', { name: '复制真实操作反馈代码' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(example).toHaveTextContent('正在复制');
    fireEvent.click(within(example).getByRole('button', { name: '收起代码' }));
    expect(example.querySelector('pre')).toBeNull();
    reject(new Error('clipboard denied'));
    await waitFor(() => expect(button).toBeEnabled());
    expect(example).toHaveTextContent('未能复制，请从下方代码中手动选择。');
    expect(example.querySelector('pre')).toHaveAttribute('tabindex', '0');
    expect(example).not.toHaveTextContent('已复制当前示例源代码');
    fireEvent.click(button);
    await waitFor(() => expect(example).toHaveTextContent('已复制当前示例源代码'));
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('aria-busy', 'false');
  });
  it('follows component anchors and links to matching Vue examples while exercising real states', async () => {
    render(<Docs />);
    for (const name of Object.keys(CORE_COMPONENTS)) {
      go(name);
      expect(screen.getByRole('link', { name: '打开 Vue 对照页 →' })).toHaveAttribute('href', `/vue.html#doc-${name}`);
    }
    go('text-field');
    expect(screen.queryByRole('heading', { name: 'Button', level: 2 })).not.toBeInTheDocument();
    const example = screen.getByRole('region', { name: '从提示到错误' });
    fireEvent.click(within(example).getByRole('button', { name: '检查署名' }));
    expect(within(example).getByRole('textbox', { name: /署名/ })).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(example).toHaveTextContent('署名不能为空'));
    fireEvent.change(within(example).getByRole('textbox', { name: /署名/ }), { target: { value: 'Winery' } });
    expect(example).toHaveTextContent('署名检查通过');
    go('switch');
    const control = screen.getByRole('switch', { name: '接收编辑周报' });
    expect(control).not.toBeChecked();
    fireEvent.click(control);
    expect(control).toBeChecked();
    expect(screen.getByRole('region', { name: '受控设置' })).toHaveTextContent('周报：已开启');
  });
  it('copies all fifteen readable executable snippets from their real source, without unrelated imports', async () => {
    const source = readFileSync(resolve(process.cwd(), 'showcase/src/core-examples.jsx'), 'utf8');
    const examples = Object.values(CORE_COMPONENTS).flatMap(spec => spec.examples);
    expect(examples).toHaveLength(15);
    for (const [key] of examples) {
      const body = source.split(`// @demo ${key}\n`)[1].split('// @end')[0].trim();
      const code = exampleSource(key);
      expect(code, key).toContain(body);
      for (const name of ['Button', 'TextField', 'Switch', 'Modal', 'Tabs']) {
        expect(code.includes(`import ${name} from`), `${key}: ${name}`).toBe(new RegExp(`<${name}\\b`).test(body));
      }
      expect(code.includes('import { useState }'), key).toBe(body.includes('useState('));
      expect(Math.max(...code.split('\n').map(line => line.length)), key).toBeLessThanOrEqual(140);
    }
  });
});
