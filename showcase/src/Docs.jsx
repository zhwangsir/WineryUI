import { useState, useEffect, useRef } from "react";
import CoreExamples, { CORE_COMPONENTS } from "./CoreExamples.jsx";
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
import Sparkline from "../../components/react/sparkline.jsx";
import LineChart from "../../components/react/line-chart.jsx";
import BarChart from "../../components/react/bar-chart.jsx";
import DonutChart from "../../components/react/donut-chart.jsx";
import { Form, FormItem } from "../../components/react/form.jsx";
import { Input } from "../../components/react/input.jsx";
import Sidebar from "./Sidebar.jsx";
import './docs-refresh.css';

const noop = (e) => e.preventDefault();

function CopyButton({ text }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('已复制原始 JSX');
    } catch { setMessage('未能复制，请手动选择下方代码。'); }
  }
  return <div className="docs__copy-wrap"><Button variant="outline" onClick={copy}>复制 JSX</Button><span role="status">{message}</span></div>;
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
        此例仅关闭本地对话框，不会发布或写入任何数据。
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
        <p>WineryUI 当前采用 Product Studio，遵循以下原则：</p>
        <ul>
          <li>自研语义色：操作、文字、表面与功能状态分层</li>
          <li>圆角与几何：由共享控件和面板令牌驱动</li>
          <li>层次：明确边界与轻表面阴影</li>
          <li>单一真源：所有颜色来自 tokens</li>
        </ul>
        <p>React / Vue 核心示例使用共享配方；其他平台以各自验证记录为准。</p>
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
    { title: "带提示", demo: <TextField label="Email" placeholder="you@example.com" hint="完整边框、独立焦点轮廓与即时错误反馈" /> },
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
    { title: "Danger", demo: <Alert variant="danger" title="Danger">危险色条取 tokens 的 danger 色。</Alert> },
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
    { title: "Danger Message", demo: <Message type="danger" autoClose={0}>发布失败 · 请重试</Message> },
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
  sparkline: [
    { title: "基础趋势", demo: <Sparkline data={[12, 18, 14, 22, 26, 21, 30]} /> },
    { title: "面积与平滑", demo: <Sparkline data={[12, 18, 14, 22, 26, 21, 30]} width={160} height={40} area smooth color="var(--winery-success)" /> },
    { title: "空数据", demo: <Sparkline data={[]} /> },
  ],
  "line-chart": [
    { title: "多系列折线", demo: <LineChart labels={["周一", "周二", "周三", "周四", "周五", "周六", "周日"]} series={[{ name: "访问", data: [120, 180, 150, 220, 260, 210, 290] }, { name: "注册", data: [40, 60, 55, 80, 95, 88, 120] }]} /> },
    { title: "面积与平滑", demo: <LineChart area smooth labels={["一月", "二月", "三月", "四月", "五月", "六月"]} series={[{ name: "活跃会话", data: [320, 410, 380, 520, 610, 580] }]} /> },
    { title: "空数据", demo: <LineChart series={[]} /> },
  ],
  "bar-chart": [
    { title: "纵向柱状", demo: <BarChart data={[{ label: "一月", value: 32 }, { label: "二月", value: 48 }, { label: "三月", value: 27 }, { label: "四月", value: 61 }]} /> },
    { title: "横向柱状", demo: <BarChart orientation="horizontal" data={[{ label: "华东", value: 86 }, { label: "华南", value: 64 }, { label: "华北", value: 52 }, { label: "西南", value: 39 }]} /> },
    { title: "含负值", demo: <BarChart data={[{ label: "一季度", value: 18 }, { label: "二季度", value: -9 }, { label: "三季度", value: 24 }]} /> },
  ],
  "donut-chart": [
    { title: "占比环图", demo: <DonutChart centerLabel="总计" data={[{ label: "桌面端", value: 48 }, { label: "移动端", value: 36 }, { label: "平板", value: 16 }]} /> },
    { title: "自定义中心文本", demo: <DonutChart centerValue="82%" centerLabel="完成率" data={[{ label: "已完成", value: 82 }, { label: "剩余", value: 18 }]} /> },
    { title: "空数据", demo: <DonutChart data={[]} /> },
  ],
};

function readDocLocation() {
  const anchor = window.location.hash.slice(1);
  const component = manifest.components.find(({ name }) =>
    anchor === `doc-${name}` || anchor.startsWith(`doc-${name}--`) || anchor === `title-${name}`
  );
  const exampleOwner = Object.entries(CORE_COMPONENTS).find(([, spec]) =>
    spec.examples.some(([key]) => anchor === `example-${key}` || anchor === `code-${key}`)
  );
  return { name: component?.name || exampleOwner?.[0] || 'button', anchor };
}

function ComponentDirectory({ selected, search, setSearch, matches }) {
  const [open, setOpen] = useState(() => window.innerWidth > 900);
  const searchInput = useRef(null);
  const clearSearch = () => {
    setSearch('');
    searchInput.current?.focus();
  };
  const onSearchKeyDown = (event) => {
    if (event.key !== 'Escape' || !search || event.defaultPrevented ||
        event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    event.preventDefault();
    clearSearch();
  };
  const groups = [
    ['核心组件', matches.filter(component => CORE_COMPONENTS[component.name])],
    ['其他组件', matches.filter(component => !CORE_COMPONENTS[component.name])],
  ];
  return (
    <details className="docs-refresh__catalog" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>组件目录 <span>{manifest.components.length}</span></summary>
      <div className="docs-refresh__catalog-body">
        <TextField ref={searchInput} label="查找组件" placeholder="名称、分类或关键词" value={search} onChange={event => setSearch(event.target.value)} onKeyDown={onSearchKeyDown} />
        {search && <div className="docs-refresh__search-feedback">
          <p role="status">找到 {matches.length} 个条目</p>
          <Button variant="outline" onClick={clearSearch}>清空搜索</Button>
        </div>}
        <nav aria-label="组件目录">
          {groups.map(([title, components]) => components.length > 0 && <div className="docs-refresh__catalog-group" key={title}>
            <h2>{title}</h2>
            {components.map(component => <a
              key={component.name}
              href={`#doc-${component.name}`}
              aria-current={selected.name === component.name ? 'page' : undefined}
            >{component.title}</a>)}
          </div>)}
          {matches.length === 0 && <p className="docs-refresh__empty">没有匹配项。尝试组件名称，或清空搜索查看完整目录。</p>}
        </nav>
      </div>
    </details>
  );
}

export default function Docs() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState(readDocLocation);
  useEffect(() => {
    const change = () => { setLocation(readDocLocation()); setSearch(''); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    if (!location.anchor) return;
    const target = document.getElementById(location.anchor) || document.getElementById(`doc-${location.name}`);
    target?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
    target?.focus({ preventScroll: true });
  }, [location]);
  const matches = manifest.components.filter(component =>
    `${component.title} ${component.category} ${component.description}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const c = manifest.components.find(component => component.name === location.name) || manifest.components[0];
  const spec = CORE_COMPONENTS[c.name];
  const api = spec?.api.map(([name, type, initial, description]) => ({ name, type, default: initial, description })) || c.props;
  const events = spec?.events || c.events || [];
  const sectionId = suffix => `doc-${c.name}--${suffix}`;
  // 没有示例的条目（源码派生）不渲染空的「预览与源码」区块，也不进本页大纲。
  const hasExamples = Boolean(spec) || (examples[c.name] || []).length > 0;
  const pageSections = [
    ...(hasExamples ? [['预览与源码', 'examples']] : []), ...(spec ? [['状态与键盘', 'behavior']] : []),
    ['API 契约', 'api'], ...(events.length ? [['事件', 'events']] : []),
    ...(!spec && c.slots?.length ? [['Slots', 'slots']] : []),
    ...(c.cssVariables?.length ? [['设计变量', 'tokens']] : []),
    ...(!spec && c.usage ? [['JSX 用法', 'usage']] : []), ['接入项目', 'source'],
  ];
  const adoptionSource = `// 相对目录：本仓库 showcase/src\nimport '../../tokens/dist/wineryui.css';\nimport ${spec ? c.title : 'Button'} from '../../components/react/${spec ? c.name : 'button'}.jsx';`;
  return (
    <div className="wui-layout core-docs react-docs">
      <Sidebar active="docs" showComponents={false} />
      <main className="wui-main docs-refresh__main" id="main" tabIndex={-1}>
        <nav className="showcase__breadcrumbs" aria-label="面包屑导航">
          <a href="/index.html">首页</a><span aria-hidden="true">/</span><span>组件文档</span>
        </nav>
        <header className="docs-refresh__header">
          <div>
            <p className="docs-refresh__eyebrow">React · 源码交付</p>
            <h1 className="core-docs__title">组件文档</h1>
            <p className="core-docs__intro">先操作预览，再查看源码与接口。把组件接入真实产品，而不是停留在静态展示。</p>
          </div>
          <div className="docs-refresh__scope" aria-label="文档范围">
            <span>{Object.keys(CORE_COMPONENTS).length} 个核心组件</span>
            <span>{Object.values(CORE_COMPONENTS).reduce((total, component) => total + component.examples.length, 0)} 份同源 JSX</span>
            <a href="/ai.html">AI 契约与复现 →</a>
          </div>
        </header>
        <div className="docs-refresh__layout">
          <ComponentDirectory selected={c} search={search} setSearch={setSearch} matches={matches} />
          <aside className="docs-refresh__outline">
            <h2>本页内容</h2>
            <nav aria-label="本页导航">
              {pageSections.map(([label, suffix]) => <a key={suffix} href={`#${sectionId(suffix)}`}
                aria-current={location.anchor === sectionId(suffix) ? 'location' : undefined}>{label}</a>)}
            </nav>
          </aside>
          <div className="docs-refresh__content">
            <section className="showcase__section docs-refresh__component" key={c.name} id={`doc-${c.name}`} tabIndex={-1} aria-labelledby={`title-${c.name}`}>
              <header className="docs-refresh__component-header">
                <div><p className="docs-refresh__eyebrow">{c.category} / React</p><h2 className="docs__title" id={`title-${c.name}`}>{c.title}</h2></div>
                <span className="docs-refresh__badge">{spec ? '核心组件' : c.reviewStatus === 'contract-reviewed' ? '契约已复核' : c.entrySource === 'generated-from-source' ? '源码派生' : '旧版参考'}</span>
              </header>
              {spec ? <CoreExamples key={c.name} name={c.name} /> : <>
                <p className="docs__desc">{c.description}</p>
                <p className="docs-refresh__notice">{c.reviewStatus === 'contract-reviewed'
                  ? (c.entrySource === 'generated-from-source'
                    ? '契约已复核（源码派生条目）：API、事件与设计变量读取当前 React 契约；Vue 契约单独核对。本页不提供交互预览。'
                    : '契约已复核（旧版示例条目）：API、事件与设计变量读取当前 React 契约；JSX 用法为旧版片段，仅供迁移参考。')
                  : c.reviewStatus === 'generated-from-source'
                    ? '源码派生条目：属性、事件与设计变量由组件源码自动提取，未经逐项人工复核；类型列为按默认值推断。'
                    : '旧版参考条目：以下示例与 API 尚未完成本轮交互和跨端复核。'}</p>
                {hasExamples && <section id={sectionId('examples')} tabIndex={-1} aria-labelledby={`examples-title-${c.name}`}>
                  <h3 className="docs__subtitle" id={`examples-title-${c.name}`}>预览与源码</h3>
                  {(examples[c.name] || []).map((example, index) => <div key={index} className="docs__example">
                    <h4 className="docs__example-title">{example.title}</h4><div className="docs__demo">{example.demo}</div>
                  </div>)}
                </section>}
              </>}
              <section className="docs-refresh__reference" id={sectionId('api')} tabIndex={-1} aria-label={`${c.title} API`}>
                <h3 className="docs__subtitle">API 契约</h3>
                <p className="docs-refresh__section-note">{spec ? '以下仅为 React 接口，属性与默认值读取本仓库 React 契约。原生透传范围以各属性说明为准。'
                  : c.reviewStatus === 'contract-reviewed' ? '属性、事件与设计变量读取本仓库 React 契约；Vue 接口需单独核对。'
                  : c.reviewStatus === 'generated-from-source' ? '属性与默认值读取组件源码签名；类型为推断值，未逐项复核。'
                  : '保留原有参考接口；不代表本轮已逐项复核。'}</p>
                <div className="docs-refresh__table-scroll" tabIndex={0} role="region" aria-label={`${c.title} 属性表`}>
                  <table className="docs__table"><thead><tr><th scope="col">属性</th><th scope="col">类型</th><th scope="col">默认值</th><th scope="col">说明</th></tr></thead>
                    <tbody>{api.map(prop => <tr key={prop.name}>
                      <td><code>{prop.name}</code></td><td><code>{prop.type}</code></td><td><code>{prop.default}</code></td><td>{prop.description}</td>
                    </tr>)}</tbody>
                  </table>
                </div>
              </section>
              {events.length > 0 && <section className="docs-refresh__reference" id={sectionId('events')} tabIndex={-1} aria-labelledby={`events-title-${c.name}`}>
                <h3 className="docs__subtitle" id={`events-title-${c.name}`}>事件</h3>
                <div className="docs-refresh__table-scroll" tabIndex={0} role="region" aria-label={`${c.title} 事件表`}>
                  <table className="docs__table"><thead><tr><th scope="col">事件</th><th scope="col">签名 / 参数</th><th scope="col">说明</th></tr></thead>
                    <tbody>{events.map(event => <tr key={event.name}><td><code>{event.name}</code></td><td><code>{event.signature || event.params}</code></td><td>{event.notes || event.description}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>}
              {!spec && c.slots?.length > 0 && <section className="docs-refresh__reference" id={sectionId('slots')} tabIndex={-1} aria-labelledby={`slots-title-${c.name}`}>
                <h3 className="docs__subtitle" id={`slots-title-${c.name}`}>Slots</h3>
                <div className="docs-refresh__table-scroll" tabIndex={0} role="region" aria-label={`${c.title} Slots 表`}>
                  <table className="docs__table"><thead><tr><th scope="col">插槽</th><th scope="col">说明</th></tr></thead>
                    <tbody>{c.slots.map(slot => <tr key={slot.name}><td><code>{slot.name}</code></td><td>{slot.description}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>}
              {c.cssVariables?.length > 0 && <section className="docs-refresh__reference" id={sectionId('tokens')} tabIndex={-1} aria-labelledby={`tokens-title-${c.name}`}>
                <h3 className="docs__subtitle" id={`tokens-title-${c.name}`}>设计变量</h3>
                <p className="docs-refresh__section-note">通过 WineryUI tokens 定制，不改写组件的交互语义。</p>
                <div className="docs-refresh__table-scroll" tabIndex={0} role="region" aria-label={`${c.title} 设计变量表`}>
                  <table className="docs__table"><thead><tr><th scope="col">CSS Variable</th><th scope="col">说明</th></tr></thead>
                    <tbody>{c.cssVariables.map(variable => <tr key={variable.name}><td><code>{variable.name}</code></td><td>{variable.description}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>}
              {!spec && c.usage && <section className="docs-refresh__reference" id={sectionId('usage')} tabIndex={-1} aria-labelledby={`usage-title-${c.name}`}>
                <h3 className="docs__subtitle" id={`usage-title-${c.name}`}>JSX 用法</h3>
                <p className="docs-refresh__section-note">旧版 JSX 用法片段仅供迁移参考；完整接口以当前契约为准。</p>
                <div className="docs__usage-wrapper"><CopyButton text={c.usage} /><pre className="docs__usage" tabIndex={0}><code>{c.usage}</code></pre></div>
              </section>}
            </section>
            <section className="docs-refresh__adoption" id={sectionId('source')} tabIndex={-1} aria-labelledby="docs-source-title">
              <div className="docs-refresh__section-heading"><h2 className="docs__subtitle" id="docs-source-title">接入项目</h2><span>当前仓库</span></div>
              <p>按源码交付。复制组件时同时保留其引用的共享 CSS，并在应用入口引入 tokens。以下导入相对于 <code>showcase/src</code>。</p>
              <pre className="docs__usage" tabIndex={0} aria-label="源码接入导入"><code>{adoptionSource}</code></pre>
              <p className="docs-refresh__section-note">React / Vue 接口需分别核对；共享 CSS 不代表已完成所有平台的视觉与运行验收。</p>
            </section>
          </div>
        </div>
        <footer className="docs-refresh__footer"><span>WineryUI / React 文档</span><span>{manifest.components.length} 个目录条目 · 其中 {manifest.components.filter(component => component.reviewStatus === 'contract-reviewed').length} 项契约已复核</span></footer>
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