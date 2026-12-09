import { useState } from "react";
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
import Sidebar from "./Sidebar.jsx";

const noop = (e) => e.preventDefault();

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

const demos = {
  button: (
    <div className="showcase__row">
      <Button>Read Story</Button>
      <Button variant="outline">Subscribe</Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
  link: (
    <div className="showcase__row">
      <TextLink href="#" onClick={noop}>View All Stories</TextLink>
      <TextLink accent href="#" onClick={noop}>Archive 2026</TextLink>
    </div>
  ),
  "section-label": <SectionLabel>Editorial / Issue 01</SectionLabel>,
  divider: (
    <>
      <p className="docs__desc">上方内容</p>
      <Divider />
      <p className="docs__desc">下方内容</p>
    </>
  ),
  "hairline-card": (
    <HairlineCard image="https://picsum.photos/seed/wineryui-doc/640/420" imageAlt="示意图片" title="文档示例" meta="Docs / Demo">
      <p className="showcase__card-text">顶部 1px 发丝线，hover 从 /10 加深到 /40；图片 1.02 倍慢速放大。</p>
    </HairlineCard>
  ),
  badge: (
    <div className="showcase__row">
      <Badge>New Issue</Badge>
      <Badge accent>Archive</Badge>
    </div>
  ),
  "pull-quote": <PullQuote cite="WineryUI Philosophy">风格不是画出来的，是约束出来的。</PullQuote>,
  "text-field": (
    <div className="showcase__form">
      <TextField label="Email" placeholder="you@example.com" hint="底部 1px 发丝线，聚焦加深 200ms" />
      <TextField label="Password" type="password" error="必填" />
    </div>
  ),
  textarea: <Textarea label="Message" placeholder="写点什么…" rows={3} />,
  checkbox: <Checkbox label="订阅周刊" defaultChecked />,
  switch: <Switch label="深色模式预告" />,
  radio: (
    <RadioGroup name="doc-tier">
      <Radio value="daily" label="每日" />
      <Radio value="weekly" label="每周" defaultChecked />
      <Radio value="monthly" label="每月" disabled />
    </RadioGroup>
  ),
  select: (
    <Select
      label="栏目"
      placeholder="选择栏目"
      defaultValue="design"
      options={[
        { value: "design", label: "设计" },
        { value: "code", label: "工程" },
        { value: "ops", label: "运营" },
      ]}
    />
  ),
  alert: (
    <div className="showcase__form">
      <Alert title="Heads Up">发丝边框 + 左 2px 语义色条。</Alert>
      <Alert variant="success" title="Success">成功色条取 tokens 的 success 色。</Alert>
    </div>
  ),
  progress: <Progress value={72} label="施工进度" showValue />,
  skeleton: (
    <div className="docs__skel">
      <Skeleton variant="title" />
      <Skeleton variant="text" />
      <Skeleton variant="circle" />
    </div>
  ),
  tooltip: (
    <Tooltip content="发丝描边浮层，hover 浮现">
      <Button variant="outline">悬停看 Tooltip</Button>
    </Tooltip>
  ),
  modal: <DocsModalDemo />,
  message: <Message type="success" autoClose={0}>已发布 · progress=72 落 db.json</Message>,
  tabs: (
    <Tabs
      defaultValue="design"
      tabs={[
        { value: "design", label: "设计", panel: "编辑纪律：四色板、零圆角、零阴影。" },
        { value: "code", label: "工程", panel: "令牌单一真源；组件零字面值。" },
      ]}
    />
  ),
  empty: (
    <Empty description="暂无数据">
      <Button>新建条目</Button>
    </Empty>
  ),
  icon: (
    <div className="docs__icons">
      {ICON_NAMES.map((n) => (
        <span key={n} className="docs__icon-cell">
          <Icon name={n} size={20} />
          <span className="docs__icon-name">{n}</span>
        </span>
      ))}
    </div>
  ),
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
      <Sidebar active="docs" showCategories={true} />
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
          <div className="docs__demo">{demos[c.name]}</div>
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
          <pre className="docs__usage"><code dangerouslySetInnerHTML={{__html: highlightJSX(c.usage)}} /></pre>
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
