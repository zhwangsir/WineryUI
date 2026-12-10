import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "../../components/react/button.jsx";
import { TextLink } from "../../components/react/link.jsx";
import { SectionLabel } from "../../components/react/section-label.jsx";
import { TextField } from "../../components/react/text-field.jsx";
import { Badge } from "../../components/react/badge.jsx";
import { Alert } from "../../components/react/alert.jsx";
import { Progress } from "../../components/react/progress.jsx";
import { Icon } from "../../components/react/icon.jsx";
import { HairlineCard } from "../../components/react/hairline-card.jsx";
import Sidebar from "./Sidebar.jsx";

const BASE_THEMES = [
  { slug: "editorial", name: "编辑杂志风" },
  { slug: "dark-console", name: "暗色控制台" },
];

const PRESETS = [
  {
    slug: "minimal-mono",
    name: "极简黑白",
    overrides: {
      "--winery-bg": "#ffffff",
      "--winery-surface": "#f5f5f5",
      "--winery-text": "#000000",
      "--winery-text-muted": "rgba(0,0,0,0.55)",
      "--winery-accent": "#000000",
      "--winery-border": "rgba(0,0,0,0.12)",
    },
  },
  {
    slug: "warm-amber",
    name: "暖琥珀",
    overrides: { "--winery-accent": "#d97706" },
  },
  {
    slug: "cool-blue",
    name: "冷蓝",
    overrides: { "--winery-accent": "#2563eb" },
  },
];

/* 暗色预览覆盖层：取自 base.json 原语（paper.950/900/100、wine.400），不引入新色相 */
const DARK_PREVIEW_OVERRIDES = {
  "--winery-bg": "#1c1a17",
  "--winery-surface": "#2e2a25",
  "--winery-text": "#f9f8f6",
  "--winery-text-muted": "rgba(249,248,246,0.55)",
  "--winery-accent": "#b98f99",
  "--winery-border": "rgba(249,248,246,0.12)",
};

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

const CODE_TABS = [
  { id: "css", label: "CSS 变量", ext: "css", mime: "text/css" },
  { id: "tailwind", label: "Tailwind", ext: "js", mime: "text/javascript" },
  { id: "flutter", label: "Flutter", ext: "dart", mime: "text/plain" },
  { id: "json", label: "JSON 令牌", ext: "json", mime: "application/json" },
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

/* 任意 CSS 颜色 -> Flutter Color(0xAARRGGBB) */
const toFlutterColor = (s) => {
  if (!s) return "Color(0xFF000000)";
  const t = s.trim();
  const hex6 = /^#([0-9a-f]{6})$/i.exec(t);
  if (hex6) return "Color(0xFF" + hex6[1].toUpperCase() + ")";
  const hex3 = /^#([0-9a-f]{3})$/i.exec(t);
  if (hex3) {
    const [r, g, b] = hex3[1].split("").map((c) => c + c);
    return "Color(0xFF" + (r + g + b).toUpperCase() + ")";
  }
  const m = t.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\s*\)/);
  if (m) {
    const h = (n) => Math.round(Number(n)).toString(16).padStart(2, "0");
    const a = m[4] !== undefined ? h(Number(m[4]) * 255) : "ff";
    return ("Color(0x" + a + h(m[1]) + h(m[2]) + h(m[3]) + ")").toUpperCase();
  }
  return "Color(0xFF000000)";
};

const stripPx = (s) => String(s || "").replace(/px$/, "");

export default function ThemeEditor({ initial }) {
  const [base, setBase] = useState((initial && initial.base) || "editorial");
  const [overrides, setOverrides] = useState((initial && initial.overrides) || {});
  const [defaults, setDefaults] = useState({});
  const [darkPreview, setDarkPreview] = useState(false);
  const [codeTab, setCodeTab] = useState("css");
  const fileInputRef = useRef(null);
  const reduced = useReducedMotion();

  /* 暗色预览 = 在现有覆盖层之上叠一层暗色覆盖，不改 base、不写入 localStorage */
  const effectiveOverrides = useMemo(
    () => (darkPreview ? { ...DARK_PREVIEW_OVERRIDES, ...overrides } : overrides),
    [darkPreview, overrides]
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-winery-theme", base);
  }, [base]);

  useEffect(() => {
    const root = document.documentElement;
    const all = COLOR_CONTROLS.concat(TEXT_CONTROLS, NUM_CONTROLS).map((c) => c.v);
    for (const v of all) {
      const val = effectiveOverrides[v];
      if (val) root.style.setProperty(v, val);
      else root.style.removeProperty(v);
    }
  }, [effectiveOverrides]);

  /* 主题/覆盖生效后再读计算值（effects 按声明顺序执行） */
  useEffect(() => {
    const root = document.documentElement;
    const next = {};
    for (const c of COLOR_CONTROLS.concat(TEXT_CONTROLS, NUM_CONTROLS)) {
      next[c.v] = getComputedStyle(root).getPropertyValue(c.v).trim();
    }
    setDefaults(next);
  }, [base, effectiveOverrides]);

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

  const allControls = COLOR_CONTROLS.concat(TEXT_CONTROLS, NUM_CONTROLS);

  /* 导出用的有效值：覆盖层优先，其次主题计算值 */
  const effectiveValues = useMemo(() => {
    const out = {};
    for (const c of allControls) out[c.v] = effectiveOverrides[c.v] || defaults[c.v] || "";
    return out;
  }, [effectiveOverrides, defaults]);

  const genCss = () => {
    const lines = COLOR_CONTROLS.concat(TEXT_CONTROLS).map((c) => "  " + c.v + ": " + effectiveValues[c.v] + ";");
    return ":root {\n" + lines.join("\n") + "\n}";
  };

  const genTailwind = () => {
    const colors = COLOR_CONTROLS.concat(TEXT_CONTROLS)
      .map((c) => '        "' + c.v.replace("--winery-", "winery-") + '": "' + effectiveValues[c.v] + '",')
      .join("\n");
    return (
      "module.exports = {\n" +
      "  theme: {\n" +
      "    extend: {\n" +
      "      colors: {\n" + colors + "\n      },\n" +
      '      borderRadius: {\n        "winery-card": "' + stripPx(effectiveValues["--winery-radius-card"]) + 'px",\n        "winery-control": "' + stripPx(effectiveValues["--winery-radius-control"]) + 'px",\n      },\n' +
      '      spacing: {\n        "winery-base": "' + stripPx(effectiveValues["--winery-layout-base-unit"]) + 'px",\n        "winery-section": "' + stripPx(effectiveValues["--winery-layout-section-gap"]) + 'px",\n        "winery-card": "' + stripPx(effectiveValues["--winery-layout-card-padding"]) + 'px",\n      },\n' +
      "    },\n" +
      "  },\n" +
      "};"
    );
  };

  const genFlutter = () => {
    const v = effectiveValues;
    return (
      "import 'package:flutter/material.dart';\n\n" +
      "ThemeData wineryTheme() {\n" +
      "  return ThemeData(\n" +
      "    colorScheme: ColorScheme(\n" +
      "      brightness: Brightness.light,\n" +
      "      primary: " + toFlutterColor(v["--winery-accent"]) + ",\n" +
      "      onPrimary: " + toFlutterColor(v["--winery-bg"]) + ",\n" +
      "      secondary: " + toFlutterColor(v["--winery-accent"]) + ",\n" +
      "      onSecondary: " + toFlutterColor(v["--winery-bg"]) + ",\n" +
      "      background: " + toFlutterColor(v["--winery-bg"]) + ",\n" +
      "      onBackground: " + toFlutterColor(v["--winery-text"]) + ",\n" +
      "      surface: " + toFlutterColor(v["--winery-surface"]) + ",\n" +
      "      onSurface: " + toFlutterColor(v["--winery-text"]) + ",\n" +
      "      error: const Color(0xFFA03C32),\n" +
      "      onError: " + toFlutterColor(v["--winery-bg"]) + ",\n" +
      "    ),\n" +
      "    inputDecorationTheme: InputDecorationTheme(\n" +
      "      filled: true,\n" +
      "      fillColor: " + toFlutterColor(v["--winery-surface"]) + ",\n" +
      "      border: OutlineInputBorder(\n" +
      "        borderRadius: BorderRadius.circular(" + stripPx(v["--winery-radius-control"]) + "),\n" +
      "        borderSide: BorderSide(color: " + toFlutterColor(v["--winery-border"]) + "),\n" +
      "      ),\n" +
      "      contentPadding: EdgeInsets.symmetric(\n" +
      "        horizontal: " + stripPx(v["--winery-layout-base-unit"]) + ",\n" +
      "        vertical: " + stripPx(v["--winery-layout-base-unit"]) + ",\n" +
      "      ),\n" +
      "    ),\n" +
      "  );\n" +
      "}"
    );
  };

  const genJson = () => {
    const v = effectiveValues;
    return JSON.stringify(
      {
        theme: base,
        semantic: {
          color: {
            bg: v["--winery-bg"],
            surface: v["--winery-surface"],
            text: v["--winery-text"],
            "text-muted": v["--winery-text-muted"],
            accent: v["--winery-accent"],
            border: v["--winery-border"],
          },
          radius: {
            card: v["--winery-radius-card"],
            control: v["--winery-radius-control"],
          },
          spacing: {
            "base-unit": v["--winery-layout-base-unit"],
            "section-gap": v["--winery-layout-section-gap"],
            "card-padding": v["--winery-layout-card-padding"],
          },
        },
      },
      null,
      2
    );
  };

  const codeByTab = { css: genCss, tailwind: genTailwind, flutter: genFlutter, json: genJson };
  const codeContent = codeByTab[codeTab]();
  const currentTab = CODE_TABS.find((t) => t.id === codeTab);

  const exported = useMemo(() => JSON.stringify({ theme: base, overrides }, null, 2), [base, overrides]);
  const copy = (text) => {
    if (navigator.clipboard) navigator.clipboard.writeText(text);
  };
  const download = (filename, content, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.base) setBase(data.base);
        if (data.overrides) setOverrides(data.overrides);
      } catch {
        /* 非法 JSON：静默忽略 */
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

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

            <div>
              <span className="theme-editor__group-label">预设主题</span>
              <div className="theme-editor__presets">
                {PRESETS.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    className="theme-editor__preset-btn"
                    onClick={() => setOverrides((o) => ({ ...o, ...p.overrides }))}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="theme-editor__dark-row">
              <span className="theme-editor__group-label">暗色预览</span>
              <button
                type="button"
                className={"theme-editor__dark-toggle" + (darkPreview ? " theme-editor__dark-toggle--on" : "")}
                onClick={() => setDarkPreview((d) => !d)}
                aria-pressed={darkPreview}
              >
                {darkPreview ? "暗色开" : "暗色关"}
              </button>
            </div>

            {COLOR_CONTROLS.map((c) => (
              <div key={c.v} className="theme-editor__control">
                <span className="theme-editor__control-name">{c.label}</span>
                <span className="theme-editor__control-row">
                  <input
                    type="color"
                    aria-label={c.label}
                    value={toHexInput(effectiveValues[c.v])}
                    onChange={(e) => setValue(c.v, e.target.value)}
                  />
                  <code className="theme-editor__value">{effectiveOverrides[c.v] || defaults[c.v] || "—"}</code>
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
              <button type="button" className="theme-editor__copy" onClick={() => copy(exported)}>复制 JSON</button>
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
            <HairlineCard title="卡片预览" meta="发丝线卡片 · 圆角与边线随令牌">
              <p className="theme-editor__preview-content">卡片内容区——背景、边线、圆角、内距全部由令牌驱动，组件零改动。</p>
            </HairlineCard>
            <TextField label="预览输入框" placeholder="看看圆角与发丝线" />
            <Alert variant="info" title="提示">边框色、圆角、间距全部由左侧面板驱动——组件零改动。</Alert>
            <Progress value={60} max={100} label="预览进度" showValue />
          </section>
        </div>

        <section className="theme-editor__code">
          <SectionLabel>导出代码</SectionLabel>
          <div className="theme-editor__code-tabs" role="tablist">
            {CODE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={codeTab === t.id}
                className={"theme-editor__code-tab" + (codeTab === t.id ? " theme-editor__code-tab--active" : "")}
                onClick={() => setCodeTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <motion.pre
            key={codeTab}
            className="theme-editor__code-pre"
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {codeContent}
          </motion.pre>
          <div className="theme-editor__code-actions">
            <button type="button" className="theme-editor__copy" onClick={() => copy(codeContent)}>复制代码</button>
            <button
              type="button"
              className="theme-editor__copy"
              onClick={() => download("winery-theme." + currentTab.ext, codeContent, currentTab.mime)}
            >
              下载文件
            </button>
            <button type="button" className="theme-editor__copy" onClick={() => fileInputRef.current && fileInputRef.current.click()}>
              导入 JSON
            </button>
            <input ref={fileInputRef} type="file" accept=".json,application/json" className="theme-editor__file-input" onChange={handleImportFile} />
          </div>
        </section>

        <footer className="showcase__footer">
          <SectionLabel>WineryUI</SectionLabel>
          <span className="showcase__footer-text">theme · tokens · export</span>
        </footer>
      </main>
    </div>
  );
}
