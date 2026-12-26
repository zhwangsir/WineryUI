import { useState } from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Sidebar from '../showcase/src/Sidebar.jsx';

// Contract / trace / unique fault:
// 1. Controlled theme -> click dark -> parent state + document + pressed agree;
//    distinguishes Sidebar's former independent state ownership.
// 2. Storage denied -> render -> click dark still works;
//    distinguishes fatal localStorage reads/writes from optional persistence.
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.removeAttribute('data-winery-theme');
});

describe('Sidebar theme contract', () => {
  it('keeps the parent and both theme semantics synchronized', () => {
    function Page() {
      const [theme, setTheme] = useState('editorial');
      return <><output>{theme}</output><Sidebar active="home" theme={theme} onThemeChange={setTheme} /></>;
    }
    render(<Page />);
    expect(screen.getByRole('button', { name: '浅色主题' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '暗色主题' }));
    expect(screen.getByRole('status')).toHaveTextContent('dark-console');
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '浅色主题' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('link', { name: '首页' })).toHaveAttribute('aria-current', 'page');
  });

  it('expands navigation and returns focus to its trigger on Escape', () => {
    render(<Sidebar />);
    const trigger = screen.getByRole('button', { name: '打开导航' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(trigger.getAttribute('aria-controls'))).toBeInTheDocument();
    const link = screen.getByRole('link', { name: '组件文档' });
    link.focus();
    fireEvent.keyDown(link, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('does not require storage access to render or switch themes', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage denied'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage denied'); });
    render(<Sidebar />);
    fireEvent.click(screen.getByRole('button', { name: '暗色主题' }));
    expect(document.documentElement).toHaveAttribute('data-winery-theme', 'dark-console');
    expect(screen.getByRole('button', { name: '暗色主题' })).toHaveAttribute('aria-pressed', 'true');
  });
});
