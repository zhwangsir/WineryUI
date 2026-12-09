import { useState, useEffect, useRef } from "react";

const NAV_ITEMS = [
  { href: "/index.html", label: "首页", key: "home" },
  { href: "/docs.html", label: "组件文档", key: "docs" },
  { href: "/motion.html", label: "动效库", key: "motion" },
  { href: "/ecosystem.html", label: "多生态", key: "ecosystem" },
  { href: "/theme.html", label: "主题定制", key: "theme" },
  { href: "/vanilla.html", label: "Vanilla", key: "vanilla" },
  { href: "/playground.html", label: "Playground", key: "playground" },
];

const CATEGORIES = ["通用", "布局", "数据展示", "数据录入", "反馈", "导航"];

const THEMES = [
  { slug: "editorial", name: "编辑杂志风" },
  { slug: "dark-console", name: "暗色控制台" },
];

export default function Sidebar({ active = "", showCategories = false }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("winery-theme") || document.documentElement.getAttribute("data-winery-theme") || "editorial"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-winery-theme", theme);
    localStorage.setItem("winery-theme", theme);
  }, [theme]);

  return (
    <aside className="wui-sidebar">
      <a href="/index.html" className="wui-sidebar__logo">WineryUI</a>
      <nav className="wui-sidebar__nav" role="navigation" aria-label="主导航">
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
      <div className="wui-sidebar__section">
        <div className="wui-sidebar__section-title">主题</div>
        <div className="wui-sidebar__theme-row">
          {THEMES.map((t) => (
            <button
              key={t.slug}
              type="button"
              className={"wui-sidebar__theme-btn" + (t.slug === theme ? " wui-sidebar__theme-btn--active" : "")}
              onClick={() => setTheme(t.slug)}
              aria-pressed={t.slug === theme}
              tabIndex={0}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
