import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useReducedMotion } from "motion/react";
import Sidebar from "./Sidebar.jsx";
import { createEvaluator } from "./jsx-eval.js";
import React from "react";

// WineryUI 组件导入
import { Button } from "../../components/react/button.jsx";
import { TextLink } from "../../components/react/link.jsx";
import { SectionLabel } from "../../components/react/section-label.jsx";
import { Divider } from "../../components/react/divider.jsx";
import { HairlineCard } from "../../components/react/hairline-card.jsx";
import { Badge } from "../../components/react/badge.jsx";
import { PullQuote } from "../../components/react/pull-quote.jsx";
import { TextField } from "../../components/react/text-field.jsx";
import { Textarea } from "../../components/react/textarea.jsx";
import { Checkbox } from "../../components/react/checkbox.jsx";
import { Switch } from "../../components/react/switch.jsx";
import { Radio, RadioGroup } from "../../components/react/radio.jsx";
import { Select } from "../../components/react/select.jsx";
import { Alert } from "../../components/react/alert.jsx";
import { Progress } from "../../components/react/progress.jsx";
import { Skeleton } from "../../components/react/skeleton.jsx";
import { Tooltip } from "../../components/react/tooltip.jsx";
import { Modal } from "../../components/react/modal.jsx";
import { Message } from "../../components/react/message.jsx";
import { Empty } from "../../components/react/empty.jsx";
import { Tabs } from "../../components/react/tabs.jsx";

const COMPONENTS = [
  { name: "button", title: "Button", category: "通用" },
  { name: "link", title: "TextLink", category: "通用" },
  { name: "section-label", title: "SectionLabel", category: "通用" },
  { name: "divider", title: "Divider", category: "布局" },
  { name: "hairline-card", title: "HairlineCard", category: "数据展示" },
  { name: "badge", title: "Badge", category: "数据展示" },
  { name: "pull-quote", title: "PullQuote", category: "数据展示" },
  { name: "text-field", title: "TextField", category: "数据录入" },
  { name: "textarea", title: "Textarea", category: "数据录入" },
  { name: "checkbox", title: "Checkbox", category: "数据录入" },
  { name: "switch", title: "Switch", category: "数据录入" },
  { name: "radio", title: "Radio / RadioGroup", category: "数据录入" },
  { name: "select", title: "Select", category: "数据录入" },
  { name: "alert", title: "Alert", category: "反馈" },
  { name: "progress", title: "Progress", category: "反馈" },
  { name: "skeleton", title: "Skeleton", category: "反馈" },
  { name: "tooltip", title: "Tooltip", category: "反馈" },
  { name: "modal", title: "Modal", category: "反馈" },
  { name: "message", title: "Message", category: "反馈" },
  { name: "empty", title: "Empty", category: "反馈" },
  { name: "tabs", title: "Tabs", category: "导航" },
];

const CODE_MAP = {
  button: '<Button>Read Story</Button>',
  link: '<TextLink href="#">Subscribe</TextLink>',
  "section-label": '<SectionLabel>01 · 通用</SectionLabel>',
  divider: '<Divider />',
  "hairline-card": '<HairlineCard title="Card Title">Card content goes here.</HairlineCard>',
  badge: '<Badge>NEW</Badge>',
  "pull-quote": '<PullQuote>"Design is not just what it looks like. Design is how it works."</PullQuote>',
  "text-field": '<TextField label="Email" placeholder="you@example.com" />',
  textarea: '<Textarea label="Message" placeholder="Your message..." />',
  checkbox: '<Checkbox label="Accept terms" />',
  switch: '<Switch label="Enable notifications" />',
  radio: '<RadioGroup name="demo"><Radio value="a" label="Option A" /><Radio value="b" label="Option B" defaultChecked /></RadioGroup>',
  select: '<Select options={[{ value: "1", label: "Option 1" }, { value: "2", label: "Option 2" }]} />',
  alert: '<Alert title="Heads Up">This is an info alert.</Alert>',
  progress: '<Progress value={5} max={10} />',
  skeleton: '<Skeleton />',
  tooltip: '<Tooltip content="Tooltip text"><Button>Hover me</Button></Tooltip>',
  modal: '<Modal open={true} title="Modal Title" onDismiss={() => {}}>Modal content</Modal>',
  message: '<Message type="success">Operation completed successfully.</Message>',
  empty: '<Empty />',
  tabs: '<Tabs defaultValue="tab1" tabs={[{ value: "tab1", label: "Tab 1", panel: "Panel 1" }]} />',
};

const COMPONENT_MAP = {
  Button, TextLink, SectionLabel, Divider, HairlineCard, Badge, PullQuote,
  TextField, Textarea, Checkbox, Switch, Radio, RadioGroup, Select,
  Alert, Progress, Skeleton, Tooltip, Modal, Message, Empty, Tabs,
};

const THEMES = [
  { slug: "editorial", name: "编辑杂志风" },
  { slug: "dark-console", name: "暗色控制台" },
  { slug: "minimal-mono", name: "极简mono" },
  { slug: "warm-amber", name: "暖琥珀" },
  { slug: "cool-blue", name: "冷蓝" },
];

const VIEWPORTS = [
  { key: "mobile", label: "Mobile", width: 375 },
  { key: "tablet", label: "Tablet", width: 768 },
  { key: "desktop", label: "Desktop", width: "100%" },
];

export default function Playground() {
  const [selected, setSelected] = useState("button");
  const [search, setSearch] = useState("");
  const [code, setCode] = useState(CODE_MAP.button || "");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem("winery-theme") || "editorial");
  const [viewport, setViewport] = useState("desktop");
  const [copied, setCopied] = useState("");
  const reduced = useReducedMotion();

  const evaluate = useMemo(() => createEvaluator(React, COMPONENT_MAP), []);

  const filtered = COMPONENTS.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  // 主题切换
  useEffect(() => {
    document.documentElement.setAttribute("data-winery-theme", theme);
    localStorage.setItem("winery-theme", theme);
  }, [theme]);

  // 实时预览：代码变化时重新求值
  useEffect(() => {
    try {
      const result = evaluate(code);
      setPreview(result);
      setError(null);
    } catch (e) {
      setError(e.message || String(e));
      setPreview(null);
    }
  }, [code, evaluate]);

  const handleInsert = useCallback((compName) => {
    setSelected(compName);
    setCode(CODE_MAP[compName] || "");
  }, []);

  const handleCopy = useCallback((format) => {
    let text = "";
    if (format === "jsx") {
      text = code;
    } else if (format === "css") {
      const root = document.documentElement;
      const vars = ["--winery-bg", "--winery-surface", "--winery-text", "--winery-accent", "--winery-border"];
      text = vars.map(v => `  ${v}: ${getComputedStyle(root).getPropertyValue(v).trim()};`).join("\n");
      text = ":root {\n" + text + "\n}";
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopied(format);
      setTimeout(() => setCopied(""), 2000);
    });
  }, [code]);

  const viewportWidth = VIEWPORTS.find(v => v.key === viewport)?.width || "100%";

  return (
    <div className="wui-layout">
      <Sidebar active="playground" />
      <main className="wui-main">
        <div className="playground-enhanced">
          <h1 className="playground__title">组件 Playground</h1>
          <p className="playground__hint">编写 JSX 代码，实时预览效果</p>

          {/* 工具栏：主题切换 + 视口控制 */}
          <div className="playground__toolbar">
            <div className="playground__toolbar-group">
              <label className="playground__toolbar-label">主题</label>
              <select
                className="playground__select"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                {THEMES.map(t => (
                  <option key={t.slug} value={t.slug}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="playground__toolbar-group">
              <label className="playground__toolbar-label">视口</label>
              <div className="playground__viewport-group">
                {VIEWPORTS.map(v => (
                  <button
                    key={v.key}
                    className={`playground__viewport-btn ${viewport === v.key ? 'playground__viewport-btn--active' : ''}`}
                    onClick={() => setViewport(v.key)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="playground__grid">
            {/* 左侧：组件面板 */}
            <aside className="playground__palette">
              <div className="playground__palette-header">
                <input
                  type="text"
                  className="playground__search"
                  placeholder="搜索组件..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="playground__palette-list">
                {filtered.map(c => (
                  <button
                    key={c.name}
                    className={`playground__palette-item ${selected === c.name ? 'playground__palette-item--active' : ''}`}
                    onClick={() => handleInsert(c.name)}
                  >
                    <span className="playground__palette-item-title">{c.title}</span>
                    <span className="playground__palette-item-category">{c.category}</span>
                  </button>
                ))}
              </div>
            </aside>

            {/* 中间：代码编辑器 */}
            <div className="playground__editor">
              <div className="playground__editor-header">
                <span>代码编辑器</span>
                <div className="playground__editor-actions">
                  <button
                    className="playground__copy-btn"
                    onClick={() => handleCopy("jsx")}
                  >
                    {copied === "jsx" ? '✓ 已复制' : '复制 JSX'}
                  </button>
                  <button
                    className="playground__copy-btn"
                    onClick={() => handleCopy("css")}
                  >
                    {copied === "css" ? '✓ 已复制' : '复制 CSS'}
                  </button>
                </div>
              </div>
              <textarea
                className="playground__textarea"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={12}
              />
            </div>

            {/* 右侧：实时预览 */}
            <div className="playground__preview">
              <div className="playground__preview-header">
                <div className="playground__preview-label">实时预览</div>
              </div>
              <div
                className="playground__preview-content"
                style={{ maxWidth: viewportWidth }}
              >
                {error ? (
                  <div className="playground__error">{error}</div>
                ) : (
                  preview
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
