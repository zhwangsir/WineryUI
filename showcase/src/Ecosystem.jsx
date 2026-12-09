import { useState } from "react";
import { SectionLabel } from "../../components/react/section-label.jsx";
import Sidebar from "./Sidebar.jsx";

const REACT_CODE = `import { Button, Checkbox, Switch, Badge } from "wineryui/react";

<Button variant="solid">主要按钮</Button>
<Checkbox label="订阅周报" defaultChecked />
<Switch label="深色模式" />
<Badge accent>NEW</Badge>`;

const VUE_CODE = `<script setup>
import { WuiButton, WuiCheckbox, WuiSwitch, WuiBadge } from "wineryui/vue";
import Sidebar from "./Sidebar.jsx";
<\/script>

<WuiButton variant="solid">主要按钮</WuiButton>
<WuiCheckbox label="订阅周报" defaultChecked />
<WuiSwitch label="深色模式" />
<WuiBadge accent>NEW</WuiBadge>`;

const VANILLA_CODE = `<button class="wui-btn wui-btn--solid">主要按钮</button>

<label class="wui-checkbox">
  <input type="checkbox" class="wui-checkbox__input" checked />
  <span class="wui-checkbox__box" aria-hidden="true"></span>
  <span class="wui-checkbox__label">订阅周报</span>
</label>

<label class="wui-switch">
  <input type="checkbox" role="switch" class="wui-switch__input" />
  <span class="wui-switch__track" aria-hidden="true">
    <span class="wui-switch__knob"></span>
  </span>
  <span class="wui-switch__label">深色模式</span>
</label>

<span class="wui-badge wui-badge--accent">NEW</span>`;

const FLUTTER_CODE = `// WineryColors — 与 CSS 变量同一套值
static Color hairline = const Color(0x1A000000);  // ink @ 10%
static Color accent = const Color(0xFF816D70);    // wine.600

// WineryMotion — 六档动效令牌
static const Duration feedback = Duration(milliseconds: 160);
static const Duration navigation = Duration(milliseconds: 200);
static const Duration surface = Duration(milliseconds: 280);

// WuiButton — 与 React/Vue 同构
WuiButton(
  variant: ButtonVariant.solid,
  onPressed: () {},
  child: Text('主要按钮'),
)`;

export default function Ecosystem() {
  const [copied, setCopied] = useState(null);
  const [search, setSearch] = useState("");
  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };
  
  const copyAll = () => {
    const allCode = [REACT_CODE, VUE_CODE, VANILLA_CODE, FLUTTER_CODE].join("\n\n");
    navigator.clipboard.writeText(allCode).then(() => {
      setCopied("all");
      setTimeout(() => setCopied(null), 2000);
    });
  };
  return (
    <div className="wui-layout">
      <Sidebar active="ecosystem" />
      <main className="wui-main">
        
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a>
        <span className="showcase__breadcrumbs-sep">/</span>
        <span>多生态</span>
      </nav>
      <header className="ecosystem-header">
        <SectionLabel>WineryUI · 多生态</SectionLabel>
        <h1 className="ecosystem-title">同一套组件，四个生态</h1>
        <p className="showcase__lede">CSS 共享层是唯一真源。React/Vue import 同一份样式，Flutter/vanilla 薄映射同一套 CSS 变量。组件零改动，换风格只换 tokens 层。</p>
        <nav className="ecosystem-nav">
          <a href="/index.html">← Showcase</a>
          <a href="/docs.html">组件文档</a>
          <a href="/motion.html">动效库</a>
          <a href="/theme.html">主题定制器</a>
        </nav>
        <div className="ecosystem-search">
          <input
            type="text"
            placeholder="搜索生态…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ecosystem-search-input"
          />
        </div>
        <button className="ecosystem-copy-all" onClick={copyAll}>
          {copied === "all" ? "已复制全部" : "复制全部代码"}
        </button>
      </header>
      <section className="ecosystem-section">
        <SectionLabel>01 · Web 三生态对比</SectionLabel>
        <div className="ecosystem-grid">
          <div className="ecosystem-col">
            <h3 className="ecosystem-col__title">React</h3>
            <button className="ecosystem-copy" onClick={() => copyToClipboard(REACT_CODE, "react")}>
              {copied === "react" ? "已复制" : "复制"}
            </button>
            <pre className="ecosystem-code">{REACT_CODE}</pre>
          </div>
          <div className="ecosystem-col">
            <h3 className="ecosystem-col__title">Vue</h3>
            <button className="ecosystem-copy" onClick={() => copyToClipboard(VUE_CODE, "vue")}>
              {copied === "vue" ? "已复制" : "复制"}
            </button>
            <pre className="ecosystem-code">{VUE_CODE}</pre>
          </div>
          <div className="ecosystem-col">
            <h3 className="ecosystem-col__title">Vanilla</h3>
            <button className="ecosystem-copy" onClick={() => copyToClipboard(VANILLA_CODE, "vanilla")}>
              {copied === "vanilla" ? "已复制" : "复制"}
            </button>
            <pre className="ecosystem-code">{VANILLA_CODE}</pre>
          </div>
        </div>
        <div className="ecosystem-live-section">
          <SectionLabel>活体渲染（共享 CSS，三生态同像素）</SectionLabel>
          <div className="ecosystem-live">
            <button className="wui-btn wui-btn--solid">主要按钮</button>
            <span className="wui-badge wui-badge--accent">NEW</span>
            <a className="wui-link" href="#eco">链接</a>
          </div>
        </div>
      </section>
      <section className="ecosystem-section">
        <SectionLabel>02 · Flutter</SectionLabel>
        <button className="ecosystem-copy" onClick={() => copyToClipboard(FLUTTER_CODE, "flutter")}>
          {copied === "flutter" ? "已复制" : "复制"}
        </button>
        <pre className="ecosystem-code ecosystem-code--wide">{FLUTTER_CODE}</pre>
        <p className="showcase__hint">Flutter 层无法在浏览器运行。代码与 React/Vue 同构，WineryColors/WineryMotion 映射同一套 tokens 变量。</p>
      </section>
      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">react · vue · flutter · vanilla</span>
      </footer>
      </main>
    </div>
  );
}
