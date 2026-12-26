import { useState, useEffect, useId, useRef } from "react";
import Button from "../../components/react/button.jsx";
import manifest from "../../docs/manifest.json";

const NAV_ITEMS = [
  { href: "/index.html", label: "首页", key: "home" },
  { href: "/docs.html", label: "组件文档", key: "docs" },
  { href: "/ai.html", label: "AI 契约与复现", key: "ai" },
  { href: "/motion.html", label: "动效库", key: "motion" },
  { href: "/ecosystem.html", label: "多生态", key: "ecosystem" },
  { href: "/theme.html", label: "主题定制", key: "theme" },
  { href: "/vanilla.html", label: "Vanilla", key: "vanilla" },
  { href: "/playground.html", label: "Playground", key: "playground" },
  { href: "/changelog.html", label: "变更日志", key: "changelog" },
];

const CATEGORIES = ["通用", "布局", "数据展示", "数据录入", "反馈", "导航"];

const THEMES = [
  { slug: "editorial", name: "Studio 浅色" },
  { slug: "dark-console", name: "Studio 深色" },
];

export default function Sidebar({ active = "", showCategories = false, showComponents = false, theme: controlledTheme, onThemeChange }) {
  const [localTheme, setLocalTheme] = useState(() => {
    try {
      return localStorage.getItem("winery-theme") === "dark-console" ? "dark-console" : "editorial";
    } catch {
      return document.documentElement.getAttribute("data-winery-theme") === "dark-console" ? "dark-console" : "editorial";
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuButton = useRef(null);
  const theme = controlledTheme ?? localTheme;
  const setTheme = onThemeChange ?? setLocalTheme;

  useEffect(() => {
    document.documentElement.setAttribute("data-winery-theme", theme);
    try { localStorage.setItem("winery-theme", theme); } catch { /* In-memory theme still works. */ }
  }, [theme]);

  return (
    <aside className="wui-sidebar" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className="wui-sidebar__header">
        <a href="/index.html" className="wui-sidebar__logo" aria-label="WineryUI"><span className="wui-sidebar__mark" aria-hidden="true">W</span>WineryUI</a>
        <Button ref={menuButton} variant="outline" className="wui-sidebar__menu-button" aria-expanded={menuOpen} aria-controls={menuId} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '收起导航' : '打开导航'}
        </Button>
      </div>
      <div id={menuId} className={'wui-sidebar__content' + (menuOpen ? ' wui-sidebar__content--open' : '')}>
      <nav className="wui-sidebar__nav" aria-label="主导航">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.key}
            href={item.href}
            className={"wui-sidebar__link" + (active === item.key ? " wui-sidebar__link--active" : "")}
            aria-current={active === item.key ? "page" : undefined}
            tabIndex={0}
          >
            {item.label}
          </a>
        ))}
      </nav>
      {showCategories && (
        <div className="wui-sidebar__section">
          <div className="wui-sidebar__section-title">组件分类</div>
          {CATEGORIES.map((cat) => (
            <a key={cat} href={"/docs.html#doc-" + cat} className="wui-sidebar__cat-link">{cat}</a>
          ))}
        </div>
      )}
      {showComponents && (
        <div className="wui-sidebar__section">
          <div className="wui-sidebar__section-title">组件列表</div>
          {manifest.components.map((c) => (
            <a key={c.name} href={"/docs.html#doc-" + c.name} className="wui-sidebar__cat-link">{c.title}</a>
          ))}
        </div>
      )}
      </div>
      <div className="wui-sidebar__section wui-sidebar__appearance">
        <div className="wui-sidebar__theme-toggle" role="group" aria-label="主题切换">
          <button
            type="button"
            className={"wui-sidebar__theme-icon" + (theme === "editorial" ? " wui-sidebar__theme-icon--active" : "")}
            onClick={() => setTheme("editorial")}
            aria-label="浅色主题"
            aria-pressed={theme === "editorial"}
            title="浅色主题"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          </button>
          <button
            type="button"
            className={"wui-sidebar__theme-icon" + (theme === "dark-console" ? " wui-sidebar__theme-icon--active" : "")}
            onClick={() => setTheme("dark-console")}
            aria-label="暗色主题"
            aria-pressed={theme === "dark-console"}
            title="暗色主题"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}