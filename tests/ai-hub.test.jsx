import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import AI from '../showcase/src/AI.jsx';
import catalog from '../docs/ai/index.json';

// 数量从真实目录派生：登记组件增减后断言不再失配。
const countOf = (kind, reviewedOnly) => catalog.entries.filter(
  entry => entry.kind === kind && (!reviewedOnly || entry.status === 'contract-reviewed'),
).length;

// Real catalog consumer. These are state/navigation checks, not pixel or device claims.
afterEach(() => cleanup());
it('筛选按同源条目与复核状态工作，空结果可恢复', () => {
  render(<AI />);
  const search = screen.getByRole('textbox', { name: '查找组件、效果或配方' });
  fireEvent.change(search, { target: { value: 'no-such-recipe-xyz' } });
  expect(screen.getByRole('status')).toHaveTextContent('当前显示 0 项');
  expect(screen.getByText(/没有匹配条目/)).toBeInTheDocument();
  fireEvent.change(search, { target: { value: '' } });
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'effect' } });
  expect(screen.getByRole('status')).toHaveTextContent(`当前显示 ${countOf('effect', true)} 项`);
  fireEvent.click(screen.getByRole('switch', { name: '只显示已复核契约' }));
  expect(screen.getByRole('status')).toHaveTextContent(`当前显示 ${countOf('effect', false)} 项`);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'component' } });
  expect(screen.getByRole('status')).toHaveTextContent(`当前显示 ${countOf('component', false)} 项`);
  fireEvent.click(screen.getByRole('switch', { name: '只显示已复核契约' }));
  expect(screen.getByRole('status')).toHaveTextContent(`当前显示 ${countOf('component', true)} 项`);
});
it('入口和真实源码使用公开路径，新生成组合不假借旧演示', () => {
  render(<AI />);
  fireEvent.change(screen.getByRole('textbox', { name: '查找组件、效果或配方' }), { target: { value: 'component.modal' } });
  expect(screen.getByRole('status')).toHaveTextContent('当前显示 1 项');
  expect(screen.getByRole('link', { name: '实际源码' }).getAttribute('href')).toMatch(/^\/ai\/source\/.*\.txt$/);
  expect(screen.getByRole('link', { name: 'React 生成用例 ↗' })).toHaveAttribute('href', '/ai-react.html');
  expect(screen.getByRole('link', { name: 'Vue 生成用例 ↗' })).toHaveAttribute('href', '/ai-vue.html');
  expect(screen.getByRole('link', { name: '机器索引 JSON ↗' })).toHaveAttribute('href', '/ai/index.json');
});
