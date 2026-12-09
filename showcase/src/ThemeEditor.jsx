import { useEffect, useMemo, useState } from "react";
import { Button } from "../../components/react/button.jsx";
import { TextLink } from "../../components/react/link.jsx";
import { SectionLabel } from "../../components/react/section-label.jsx";
import { TextField } from "../../components/react/text-field.jsx";
import { Badge } from "../../components/react/badge.jsx";
import { Alert } from "../../components/react/alert.jsx";
import { Progress } from "../../components/react/progress.jsx";
import { Icon } from "../../components/react/icon.jsx";
import Sidebar from "./Sidebar.jsx";

const BASE_THEMES = [
  { slug: "editorial", name: "编辑杂志风" },
  { slug: "dark-console", name: "暗色控制台" },
];

const COLOR_CONTROLS = [
  { v: "--winery-bg", label: "背景" },
  { v: "--winery-surface", label: "表面" },
  { v: "--winery-text", label: "正文色" },
  { v: "--winery-text-muted", label: "弱化文字" },
  { v: "--winery-accent", label: "强调色" },
];

const TEXT_CONTROLS = [
  { v: "--winery-border", label: "边框（任意 CSS 颜色）" },
];

const NUM_CONTROLS = [
  { v: "--winery-radius-card", label: "卡片圆角", min: 0, max: 24, step: 1, unit: "px" },
  { v: "--winery-radius-control", label: "控件圆角", min: 0, max: 16, step: 1, unit: "px" },
  { v: "--winery-layout-base-unit", label: "间距基准单位", min: 4, max: 16, step: 1, unit: "px" },
  { v: "--winery-layout-section-gap", label: "区块间距", min: 24, max: 160, step: 8, unit: "px" },
  { v: "--winery-layout-card-padding", label: "卡片内距", min: 8, max: 48, step: 4, unit: "px" },
];

/* rgba()/rgb() -> #rrggbb[aa]，供 <input type="color"> 使用 */
const toHexInput = (s) => {
  if (!s) return "#000000";
  const t = s.trim();
  if (/^#[0-9a-f]{6}$/i.test(t)) return t;
  if (/^#[0-9a-f]{3}$/i.test(t)) return "#" + t.slice(1).split("").map((c) => c + c).join("");
  const m = t.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\s*\)/);
  if (m) {
    const h = (n) => Number(n).toString(16).padStart(2, "0");
    const a = m[4] !== undefined ? h(Math.round(Number(m[4]) * 255)) : "";
    return "#" + h(m[1]) + h(m[2]) + h(m[3]) + a;
  }
  return "#000000";
};

export default function ThemeEditor({ initial }) {
  const [base, setBase] = useState((initial && initial.base) || "editorial");
  const [overrides, setOverrides] = useState((initial && initial.overrides) || {});
  const [defaults, setDefaults] = useState({});

  useEffect(() => {
    document.documentElement.setAttribute("data-winery-theme", base);
  }, [base]);

  useEffect(() => {
    const root = document.documentElement;
    const all = COLOR_CONTROLS.concat(TEXT_CONTROLS, NUM_CONTROLS).map((c) => c.v);
    for (const v of all) {
      const val = overrides[v];
      if (val) root.style.setProperty(v, val);
      else root.style.removeProperty(v);
    }
  }, [overrides]);

  /* 主题/覆盖生效后再读计算值（effects 按声明顺序执行） */
  useEffect(() => {
    const root = document.documentElement;
    const next = {};
    for (const c of COLOR_CONTROLS.concat(TEXT_CONTROLS, NUM_CONTROLS)) {
      next[c.v] = getComputedStyle(root).getPropertyValue(c.v).trim();
    }
    setDefaults(next);
  }, [base, overrides]);

  useEffect(() => {
    localStorage.setItem("winery-theme-custom", JSON.stringify({ base, overrides }));
  }, [base, overrides]);

  const setValue = (v, val) => setOverrides((o) => ({ ...o, [v]: val }));
  const resetValue = (v) =>
    setOverrides((o) => {
      const n = { ...o };
      delete n[v];
      return n;
    });

  const exported = useMemo(() => JSON.stringify({ theme: base, overrides }, null, 2), [base, overrides]);
  const copy = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(exported);
  };

  const allControls = COLOR_CONTROLS.concat(TEXT_CONTROLS, NUM_CONTROLS);

  return (
    <div className="wui-layout">
      <Sidebar active="theme" />
      <main className="wui-main">
        
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a>
        <span className="showcase__breadcrumbs-sep">/</span>
        <span>主题定制器</span>
      </nav>
      <header className="theme-editor__header">
        <SectionLabel>WineryUI · P2 主题定制器</SectionLabel>
        <h1 className="theme-editor__title">令牌面板实时换肤</h1>
        <p className="showcase__lede">
          改的是 CSS 变量覆盖层（写在 documentElement 的 style 上），不碰 tokens 源文件——
          右侧预览跟着变量走，导出 JSON 即得一份可提交的定制。基础主题与 Showcase 同一套风格包。
        </p>
        <nav className="theme-editor__nav">
          <a href="/index.html">← Showcase</a>
          <a href="/docs.html">组件文档 →</a>
        </nav>
      </header>

      <div className="theme-editor__layout">
        <aside className="theme-editor__panel">
          <div>
            <span className="theme-editor__group-label">基础主题</span>
            <div className="theme-editor__theme-switch">
              {BASE_THEMES.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  className={"theme-editor__theme-btn" + (base === t.slug ? " theme-editor__theme-btn--active" : "")}
                  onClick={() => setBase(t.slug)}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {COLOR_CONTROLS.map((c) => (
            <div key={c.v} className="theme-editor__control">
              <span className="theme-editor__control-name">{c.label}</span>
              <span className="theme-editor__control-row">
                <input
                  type="color"
                  aria-label={c.label}
                  value={toHexInput(defaults[c.v])}
                  onChange={(e) => setValue(c.v, e.target.value)}
                />
                <code className="theme-editor__value">{overrides[c.v] || defaults[c.v] || "—"}</code>
                {overrides[c.v] ? (
                  <button type="button" className="theme-editor__reset" onClick={() => resetValue(c.v)}>复位</button>
                ) : null}
              </span>
            </div>
          ))}

          {TEXT_CONTROLS.map((c) => (
            <div key={c.v} className="theme-editor__control">
              <span className="theme-editor__control-name">{c.label}</span>
              <span className="theme-editor__control-row">
                <input
                  type="text"
                  className="theme-editor__text"
                  aria-label={c.label}
                  placeholder={defaults[c.v] || ""}
                  value={overrides[c.v] || ""}
                  onChange={(e) => (e.target.value ? setValue(c.v, e.target.value) : resetValue(c.v))}
                />
                {overrides[c.v] ? (
                  <button type="button" className="theme-editor__reset" onClick={() => resetValue(c.v)}>复位</button>
                ) : null}
              </span>
            </div>
          ))}

          {NUM_CONTROLS.map((c) => {
            const raw = (defaults[c.v] || "").replace(/px/, "");
            const cur = overrides[c.v] ? String(overrides[c.v]).replace(/px/, "") : raw || String(c.min);
            return (
              <div key={c.v} className="theme-editor__control">
                <span className="theme-editor__control-name">
                  {c.label}
                  <code className="theme-editor__value">{cur}{c.unit}</code>
                </span>
                <input
                  type="range"
                  className="theme-editor__range"
                  aria-label={c.label}
                  min={c.min}
                  max={c.max}
                  step={c.step}
                  value={cur}
                  onChange={(e) => setValue(c.v, e.target.value + c.unit)}
                />
                {overrides[c.v] ? (
                  <button type="button" className="theme-editor__reset" onClick={() => resetValue(c.v)}>复位</button>
                ) : null}
              </div>
            );
          })}

          <div className="theme-editor__actions">
            <button type="button" className="theme-editor__reset-all" onClick={() => setOverrides({})}>全部复位</button>
            <button type="button" className="theme-editor__copy" onClick={copy}>复制 JSON</button>
          </div>

          <pre className="theme-editor__export">{exported}</pre>
        </aside>

        <section className="theme-editor__preview">
          <SectionLabel>实时预览 · 同一套组件</SectionLabel>
          <h2 className="theme-editor__preview-title">预览区跟着变量走</h2>
          <div className="theme-editor__demo-row">
            <Button>主要按钮</Button>
            <Button variant="outline">次要按钮</Button>
            <TextLink>文字链接</TextLink>
          </div>
          <div className="theme-editor__demo-row">
            <Badge>标签</Badge>
            <Badge accent>强调标签</Badge>
            <Icon name="check" size={20} />
            <Icon name="search" size={20} />
            <Icon name="calendar" size={20} />
            <Icon name="user" size={20} />
          </div>
          <TextField label="预览输入框" placeholder="看看圆角与发丝线" />
          <Alert variant="info" title="提示">边框色、圆角、间距全部由左侧面板驱动——组件零改动。</Alert>
          <Progress value={60} max={100} label="预览进度" showValue />
        </section>
      </div>
      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">theme · tokens · export</span>
      </footer>
      </main>
    </div>
  );
}
