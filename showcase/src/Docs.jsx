import { useState, useRef } from "react";
import manifest from "../../docs/manifest.json";
import Button from "../../components/react/button.jsx";
import { TextLink } from "../../components/react/link.jsx";
import SectionLabel from "../../components/react/section-label.jsx";
import Divider from "../../components/react/divider.jsx";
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
import { Tabs } from "../../components/react/tabs.jsx";
import { Empty } from "../../components/react/empty.jsx";
import { Icon } from "../../components/react/icon.jsx";
import { Table } from "../../components/react/table.jsx";
import { Form, FormItem } from "../../components/react/form.jsx";
import { Input } from "../../components/react/input.jsx";
import Sidebar from "./Sidebar.jsx";

const noop = (e) => e.preventDefault();

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showFormatted, setShowFormatted] = useState(false);
  
  const formatCode = (code) => {
    // 简易格式化：缩进 + 换行
    const lines = code.split('\n');
    let indent = 0;
    return lines.map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('</')) indent = Math.max(0, indent - 1);
      const result = '  '.repeat(indent) + trimmed;
      if (trimmed.endsWith('>') && !trimmed.endsWith('/>') && !trimmed.startsWith('</')) indent++;
      return result;
    }).join('\n');
  };
  
  const addLineNumbers = (code) => {
    const lines = code.split('\n');
    return lines.map((line, i) => `${String(i + 1).padStart(3, ' ')} | ${line}`).join('\n');
  };
  
  const handleCopy = async (format) => {
    try {
      let content = text;
      if (format === "html") {
        content = text
          .replace(/className=/g, "class=")
          .replace(/<([A-Z][a-zA-Z]*)/g, "<$1".toLowerCase())
          .replace(/\/>/g, ">");
      } else if (format === "formatted") {
        content = formatCode(text);
      } else if (format === "numbered") {
        content = addLineNumbers(text);
      }
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setShowMenu(false);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };
  
  return (
    <div className="docs__copy-wrap">
      <button className="docs__copy-btn" onClick={() => setShowMenu(!showMenu)} aria-label="复制代码" aria-expanded={showMenu}>
        {copied ? "已复制" : "复制 ▾"}
      </button>
      {showMenu && (
        <div className="docs__copy-menu" role="menu">
          <button role="menuitem" onClick={() => handleCopy("jsx")}>复制 JSX</button>
          <button role="menuitem" onClick={() => handleCopy("html")}>复制 HTML</button>
          <button role="menuitem" onClick={() => handleCopy("formatted")}>复制（格式化）</button>
          <button role="menuitem" onClick={() => handleCopy("numbered")}>复制（带行号）</button>
        </div>
      )}
    </div>
  );
}

const ICON_NAMES = [
  "arrow-right", "arrow-left", "arrow-up", "arrow-down",
  "chevron-down", "chevron-up", "close", "check",
  "plus", "minus", "search", "menu",
  "info", "warning", "calendar", "user",
];

function DocsModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>打开 Modal</Button>
      <Modal
        open={open}
        title="确认发布"
        onDismiss={() => setOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={() => setOpen(false)}>确认</Button>
          </>
        }
      >
        发布后，风格包写入 db.json，Showcase 同步刷新。
      </Modal>
    </>
  );
}

function DocsModalNoFooter() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>无 Footer Modal</Button>
      <Modal
        open={open}
        title="提示"
        onDismiss={() => setOpen(false)}
      >
        这个 Modal 没有 footer，只有标题和关闭按钮。
      </Modal>
    </>
  );
}

function DocsModalLong() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>长内容 Modal</Button>
      <Modal
        open={open}
        title="使用说明"
        onDismiss={() => setOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>关闭</Button>
          </>
        }
      >
        <p>WineryUI 是一个编辑风格的 UI 组件库，遵循以下原则：</p>
        <ul>
          <li>四色板：墨黑、纸色、陈玫、石墨</li>
          <li>零圆角：所有组件直角</li>
          <li>零阴影：用发丝线代替阴影</li>
          <li>单一真源：所有颜色来自 tokens</li>
        </ul>
        <p>组件四生态交付：React / Vue / Flutter / vanilla。</p>
      </Modal>
    </>
  );
}

// Multiple examples per component, like Element Plus
const examples = {
  button: [
    { title: "基础用法", demo: <Button>Read Story</Button> },
    { title: "Outline 变体", demo: <Button variant="outline">Subscribe</Button> },
    { title: "禁用状态", demo: <Button disabled>Disabled</Button> },
  ],
  table: [
    { title: "基础表格", demo: <Table columns={[{ key: "name", title: "姓名" }, { key: "age", title: "年龄" }, { key: "city", title: "城市" }]} data={[{ name: "Alice", age: 28, city: "Beijing" }, { name: "Bob", age: 32, city: "Shanghai" }]} /> },
    { title: "可排序", demo: <Table columns={[{ key: "name", title: "姓名", sortable: true }, { key: "age", title: "年龄", sortable: true }]} data={[{ name: "Alice", age: 28 }, { name: "Bob", age: 32 }]} /> },
    { title: "多选", demo: <Table selectable columns={[{ key: "name", title: "姓名" }]} data={[{ name: "Alice" }, { name: "Bob" }]} /> },
  ],
  form: [
    { title: "基础表单", demo: <Form onSubmit={(v) => console.log(v)}><FormItem label="用户名" name="username" required><TextField placeholder="请输入用户名" /></FormItem><FormItem label="邮箱" name="email" required><TextField placeholder="请输入邮箱" /></FormItem></Form> },
    { title: "带验证", demo: <Form onSubmit={(v) => console.log(v)} onValidate={(v) => v.username && v.email}><FormItem label="用户名" name="username" required error="必填"><TextField placeholder="请输入用户名" /></FormItem></Form> },
  ],
  input: [
    { title: "基础输入", demo: <Input placeholder="请输入内容" /> },
    { title: "密码输入", demo: <Input type="password" placeholder="请输入密码" /> },
    { title: "可清除", demo: <Input placeholder="请输入内容" clearable value="test" onChange={() => {}} /> },
  ],
  link: [
    { title: "基础链接", demo: <TextLink href="#" onClick={noop}>View All Stories</TextLink> },
    { title: "Accent 链接", demo: <TextLink accent href="#" onClick={noop}>Archive 2026</TextLink> },
    { title: "无下划线", demo: <TextLink href="#" onClick={noop} style={{ textDecoration: "none" }}>Read More</TextLink> },
  ],
  "section-label": [
    { title: "基础用法", demo: <SectionLabel>Editorial / Issue 01</SectionLabel> },
    { title: "不同文本", demo: <SectionLabel>Design / System</SectionLabel> },
    { title: "英文大写", demo: <SectionLabel>WineryUI / Components</SectionLabel> },
  ],
  divider: [
    { title: "默认间距", demo: <><p className="docs__desc">上方内容</p><Divider /><p className="docs__desc">下方内容</p></> },
    { title: "大间距", demo: <><p className="docs__desc">上方内容</p><Divider spacing="large" /><p className="docs__desc">下方内容</p></> },
    { title: "无间距", demo: <><p className="docs__desc">上方内容</p><Divider spacing={false} /><p className="docs__desc">下方内容</p></> },
  ],
  "hairline-card": [
    { title: "带图片卡片", demo: <HairlineCard image="https://picsum.photos/seed/wineryui-doc/640/420" imageAlt="示意图片" title="文档示例" meta="Docs / Demo"><p className="showcase__card-text">顶部 1px 发丝线，hover 从 /10 加深到 /40；图片 1.02 倍慢速放大。</p></HairlineCard> },
    { title: "无图片卡片", demo: <HairlineCard title="纯文本卡片" meta="Docs / Demo"><p className="showcase__card-text">无图片时仅显示发丝线和内容。</p></HairlineCard> },
    { title: "无 meta 卡片", demo: <HairlineCard image="https://picsum.photos/seed/wineryui-doc2/640/420" imageAlt="示意图片" title="无元数据"><p className="showcase__card-text">不显示 meta 信息。</p></HairlineCard> },
  ],
  badge: [
    { title: "默认 Badge", demo: <Badge>New Issue</Badge> },
    { title: "Accent Badge", demo: <Badge accent>Archive</Badge> },
    { title: "不同文本", demo: <Badge>Coming Soon</Badge> },
  ],
  "pull-quote": [
    { title: "基础用法", demo: <PullQuote cite="WineryUI Philosophy">风格不是画出来的，是约束出来的。</PullQuote> },
    { title: "无引用来源", demo: <PullQuote>好的设计是尽可能少的设计。</PullQuote> },
    { title: "长引文", demo: <PullQuote cite="Dieter Rams">Good design is as little design as possible. Less, but better — because it concentrates on the essential aspects, and the products are not burdened with non-essentials.</PullQuote> },
  ],
  "text-field": [
    { title: "基础输入框", demo: <TextField label="Email" placeholder="you@example.com" /> },
    { title: "带提示", demo: <TextField label="Email" placeholder="you@example.com" hint="底部 1px 发丝线，聚焦加深 200ms" /> },
    { title: "错误状态", demo: <TextField label="Password" type="password" error="必填" /> },
  ],
  textarea: [
    { title: "基础文本域", demo: <Textarea label="Message" placeholder="写点什么…" rows={3} /> },
    { title: "带提示", demo: <Textarea label="Message" placeholder="写点什么…" rows={4} hint="支持 Markdown" /> },
    { title: "错误状态", demo: <Textarea label="Bio" placeholder="介绍一下自己…" rows={3} error="至少 10 个字符" /> },
  ],
  checkbox: [
    { title: "默认未选", demo: <Checkbox label="订阅周刊" /> },
    { title: "默认选中", demo: <Checkbox label="订阅周刊" defaultChecked /> },
    { title: "禁用状态", demo: <Checkbox label="订阅周刊" disabled /> },
  ],
  switch: [
    { title: "默认关闭", demo: <Switch label="深色模式预告" /> },
    { title: "默认开启", demo: <Switch label="深色模式预告" defaultChecked /> },
    { title: "禁用状态", demo: <Switch label="深色模式预告" disabled /> },
  ],
  radio: [
    { title: "水平排列", demo: <RadioGroup name="doc-tier-h"><Radio value="daily" label="每日" /><Radio value="weekly" label="每周" defaultChecked /><Radio value="monthly" label="每月" disabled /></RadioGroup> },
    { title: "垂直排列", demo: <RadioGroup name="doc-tier-v" vertical><Radio value="daily" label="每日" /><Radio value="weekly" label="每周" defaultChecked /><Radio value="monthly" label="每月" disabled /></RadioGroup> },
    { title: "全部禁用", demo: <RadioGroup name="doc-tier-d" vertical><Radio value="daily" label="每日" disabled /><Radio value="weekly" label="每周" disabled /><Radio value="monthly" label="每月" disabled /></RadioGroup> },
  ],
  select: [
    { title: "带标签", demo: <Select label="栏目" placeholder="选择栏目" defaultValue="design" options={[{ value: "design", label: "设计" }, { value: "code", label: "工程" }, { value: "ops", label: "运营" }]} /> },
    { title: "无标签", demo: <Select placeholder="选择栏目" defaultValue="design" options={[{ value: "design", label: "设计" }, { value: "code", label: "工程" }, { value: "ops", label: "运营" }]} /> },
    { title: "更多选项", demo: <Select label="语言" placeholder="选择语言" options={[{ value: "zh", label: "中文" }, { value: "en", label: "English" }, { value: "ja", label: "日本語" }, { value: "ko", label: "한국어" }]} /> },
  ],
  alert: [
    { title: "默认 Alert", demo: <Alert title="Heads Up">发丝边框 + 左 2px 语义色条。</Alert> },
    { title: "Success", demo: <Alert variant="success" title="Success">成功色条取 tokens 的 success 色。</Alert> },
    { title: "Warning", demo: <Alert variant="warning" title="Warning">警告色条取 tokens 的 warning 色。</Alert> },
    { title: "Error", demo: <Alert variant="error" title="Error">错误色条取 tokens 的 error 色。</Alert> },
  ],
  progress: [
    { title: "基础进度条", demo: <Progress value={72} /> },
    { title: "带标签", demo: <Progress value={72} label="施工进度" /> },
    { title: "显示数值", demo: <Progress value={72} label="施工进度" showValue /> },
  ],
  skeleton: [
    { title: "Title 骨架", demo: <Skeleton variant="title" /> },
    { title: "Text 骨架", demo: <Skeleton variant="text" /> },
    { title: "Circle 骨架", demo: <Skeleton variant="circle" /> },
  ],
  tooltip: [
    { title: "基础 Tooltip", demo: <Tooltip content="发丝描边浮层，hover 浮现"><Button variant="outline">悬停看 Tooltip</Button></Tooltip> },
    { title: "不同内容", demo: <Tooltip content="这是一个更长的提示文字，用于展示 Tooltip 的换行能力"><Button variant="outline">长文本提示</Button></Tooltip> },
    { title: "图标提示", demo: <Tooltip content="帮助"><Button variant="outline">?</Button></Tooltip> },
  ],
  modal: [
    { title: "基础 Modal", demo: <DocsModalDemo /> },
    { title: "无 footer", demo: <DocsModalNoFooter /> },
    { title: "长内容", demo: <DocsModalLong /> },
  ],
  message: [
    { title: "Success Message", demo: <Message type="success" autoClose={0}>已发布 · progress=72 落 db.json</Message> },
    { title: "Error Message", demo: <Message type="error" autoClose={0}>发布失败 · 请重试</Message> },
    { title: "Warning Message", demo: <Message type="warning" autoClose={0}>磁盘空间不足 · 请清理</Message> },
  ],
  tabs: [
    { title: "基础 Tabs", demo: <Tabs defaultValue="design" tabs={[{ value: "design", label: "设计", panel: "编辑纪律：四色板、零圆角、零阴影。" }, { value: "code", label: "工程", panel: "令牌单一真源；组件零字面值。" }]} /> },
    { title: "更多标签", demo: <Tabs defaultValue="a" tabs={[{ value: "a", label: "标签 A", panel: "内容 A" }, { value: "b", label: "标签 B", panel: "内容 B" }, { value: "c", label: "标签 C", panel: "内容 C" }]} /> },
    { title: "无面板", demo: <Tabs defaultValue="a" tabs={[{ value: "a", label: "标签 A" }, { value: "b", label: "标签 B" }]} /> },
  ],
  empty: [
    { title: "基础 Empty", demo: <Empty description="暂无数据" /> },
    { title: "带按钮", demo: <Empty description="暂无数据"><Button>新建条目</Button></Empty> },
    { title: "不同描述", demo: <Empty description="搜索结果为空" /> },
  ],
  icon: [
    { title: "所有图标", demo: <div className="docs__icons">{ICON_NAMES.map((n) => (<span key={n} className="docs__icon-cell"><Icon name={n} size={20} /><span className="docs__icon-name">{n}</span></span>))}</div> },
    { title: "不同尺寸", demo: <div className="showcase__row"><Icon name="check" size={16} /><Icon name="check" size={24} /><Icon name="check" size={32} /></div> },
    { title: "不同线宽", demo: <div className="showcase__row"><Icon name="check" size={24} strokeWidth={1} /><Icon name="check" size={24} strokeWidth={1.5} /><Icon name="check" size={24} strokeWidth={2} /></div> },
  ],
};

export default function Docs() {
  const [search, setSearch] = useState("");
  const filtered = manifest.components.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="wui-layout">
      <Sidebar active="docs" showCategories={true} showComponents={true} />
      <main className="wui-main">
        
      <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
        <a href="/index.html">首页</a>
        <span className="showcase__breadcrumbs-sep">/</span>
        <span>组件文档</span>
      </nav>
      <header className="showcase__header">
        <SectionLabel>{"WineryUI · Component Docs · " + manifest.count + " components"}</SectionLabel>
        <h1 className="showcase__display">组件文档</h1>
        <p className="showcase__lede">
          每组件四生态（React / Vue / Flutter / vanilla）共享同一份 CSS 配方。
          props 签名核对自 components/react/*.jsx 源码；元数据由 scripts/build-docs-manifest.mjs 生成。
        </p>
        <div className="docs__search">
          <input
            type="text"
            placeholder="搜索组件…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="docs__search-input"
          />
        </div>
      </header>

      {filtered.map((c) => (
        <section className="showcase__section" key={c.name} id={"doc-" + c.name}>
          <SectionLabel>{c.category + " · " + c.title}</SectionLabel>
          <h2 className="docs__title">{c.title}</h2>
          <p className="docs__desc">{c.description}</p>
          <p className="showcase__hint">{c.designNotes}</p>
          {(examples[c.name] || []).map((ex, i) => (
            <div key={i} className="docs__example">
              <h4 className="docs__example-title">{ex.title}</h4>
              <div className="docs__demo">{ex.demo}</div>
            </div>
          ))}
          <h3 className="docs__subtitle">Props</h3>
          <table className="docs__table">
            <thead>
              <tr>
                <th>属性</th>
                <th>类型</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              {c.props.map((p) => (
                <tr key={p.name}>
                  <td><code>{p.name}</code></td>
                  <td><code>{p.type}</code></td>
                  <td><code>{p.default}</code></td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {c.events && c.events.length > 0 && (
            <>
              <h3 className="docs__subtitle">Events</h3>
              <table className="docs__table">
                <thead>
                  <tr>
                    <th>事件</th>
                    <th>参数</th>
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {c.events.map((e) => (
                    <tr key={e.name}>
                      <td><code>{e.name}</code></td>
                      <td><code>{e.params}</code></td>
                      <td>{e.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {c.slots && c.slots.length > 0 && (
            <>
              <h3 className="docs__subtitle">Slots</h3>
              <table className="docs__table">
                <thead>
                  <tr>
                    <th>插槽</th>
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {c.slots.map((s) => (
                    <tr key={s.name}>
                      <td><code>{s.name}</code></td>
                      <td>{s.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {c.cssVariables && c.cssVariables.length > 0 && (
            <>
              <h3 className="docs__subtitle">CSS Variables</h3>
              <table className="docs__table">
                <thead>
                  <tr>
                    <th>变量</th>
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {c.cssVariables.map((v) => (
                    <tr key={v.name}>
                      <td><code>{v.name}</code></td>
                      <td>{v.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          <div className="docs__usage-wrapper">
            <CopyButton text={c.usage} />
            <pre className="docs__usage"><code dangerouslySetInnerHTML={{__html: highlightJSX(c.usage)}} /></pre>
          </div>
        </section>
      ))}

      <section className="showcase__section">
        <SectionLabel>安装</SectionLabel>
        <h2 className="docs__title">安装 WineryUI</h2>
        <p className="docs__desc">WineryUI 提供四种生态的组件实现，共享同一份 CSS 令牌配方。</p>
        
        <h3 className="docs__subtitle">React</h3>
        <pre className="docs__usage"><code>npm install wineryui-react</code></pre>
        
        <h3 className="docs__subtitle">Vue</h3>
        <pre className="docs__usage"><code>npm install wineryui-vue</code></pre>
        
        <h3 className="docs__subtitle">Flutter</h3>
        <pre className="docs__usage"><code>flutter pub add wineryui_flutter</code></pre>
        
        <h3 className="docs__subtitle">Vanilla CSS</h3>
        <pre className="docs__usage"><code>npm install wineryui-tokens</code></pre>
        
        <h3 className="docs__subtitle">快速开始</h3>
        <pre className="docs__usage"><code>{`import { Button } from 'wineryui-react';

function App() {
  return <Button>Read Story</Button>;
}`}</code></pre>
      </section>

      <section className="showcase__section">
        <SectionLabel>高级用法</SectionLabel>
        <h2 className="docs__title">高级用法</h2>
        <p className="docs__desc">以下高级实践源自 Radix UI、Material Design 3、Ant Design 5 等生态，已在 WineryUI 中落地。</p>
        
        <h3 className="docs__subtitle">Portal 与浮层模式</h3>
        <p className="docs__desc">Modal、Tooltip、Popover 等浮层组件使用 React Portal 渲染到 document.body，脱离父容器的层叠上下文和溢出裁剪。（源自 Radix UI）</p>
        
        <h3 className="docs__subtitle">动态色彩与色调面板</h3>
        <p className="docs__desc">Material Design 3 使用 HCT 色彩空间从一个种子色生成完整色板，每个色相有 13 个色调，表面变体从中选取色调以保证对比度。（源自 Material Design 3）</p>
        
        <h3 className="docs__subtitle">主题算法管道</h3>
        <p className="docs__desc">Ant Design 5 的令牌管道：Seed → Map → Alias → Component。一个种子色通过算法自动派生完整主题，而非手动覆盖每个变量。（源自 Ant Design 5）</p>
        
        <h3 className="docs__subtitle">组合模式与 asChild</h3>
        <p className="docs__desc">Radix UI 的复杂组件由简单基元组合而成。asChild 让基元将行为合并到任意元素上，避免多余的 wrapper div。（源自 Radix UI）</p>
        
        <h3 className="docs__subtitle">状态层</h3>
        <p className="docs__desc">Material Design 3 的状态层：hover / focus / pressed 在组件上方叠加同色半透明遮罩，而非切换为不同颜色。（源自 Material Design 3）</p>
      </section>

      <footer className="showcase__footer">
        <SectionLabel>WineryUI</SectionLabel>
        <span className="showcase__footer-text">docs · manifest.json · {manifest.count} components</span>
      </footer>
      </main>
    </div>
  );
}

// Simple syntax highlighting for JSX code
function highlightJSX(code) {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/("(?:[^"\\]|\\.)*")/g, '<span class="string">$1</span>')
    .replace(/('(?:[^'\\]|\\.)*')/g, '<span class="string">$1</span>')
    .replace(/\b(const|let|var|function|return|import|export|from|default)\b/g, '<span class="keyword">$1</span>')
    .replace(/\b(true|false|null|undefined)\b/g, '<span class="keyword">$1</span>')
    .replace(/\/\/.*$/gm, '<span class="comment">$&</span>')
    .replace(/\/\*[\s\S]*?\*\//g, '<span class="comment">$&</span>');
}