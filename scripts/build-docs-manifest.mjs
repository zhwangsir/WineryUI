#!/usr/bin/env node
// WineryUI docs manifest: 21 组件元数据（props 签名自 components/react/*.jsx 源码核对）-> docs/manifest.json
// docs 页（showcase/src/docs.jsx）消费：分类/描述/设计说明/props 表/用法片段。
import { writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "docs");
mkdirSync(outDir, { recursive: true });

const P = (name, type, def, description) => ({ name, type, default: def, description });
const E = (name, params, description) => ({ name, params, description });
const S = (name, description) => ({ name, description });
const V = (name, description) => ({ name, description });

const components = [
  {
    name: "button", title: "Button", category: "通用",
    description: "主操作按钮。solid / outline 两变体，标签令牌（12px 大写 0.2em 字距）。",
    designNotes: "Contrast Lockup：墨黑填充纸色文字，1px 描边直角；hover 反色 200ms（motion-navigation）；focus-visible 2px outline offset 2px。",
    props: [P("variant", "'solid' | 'outline'", "'solid'", "视觉变体"), P("disabled", "boolean", "false", "禁用态（text-muted）"), P("...rest", "button 原生属性", "—", "透传 onClick/type 等")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-text", "主文字色"), V("--winery-accent-contrast", "对比色"), V("--winery-radius-control", "控件圆角"), V("--winery-motion-feedback-duration", "反馈动效时长")],
    usage: '<Button>Read Story</Button>\n<Button variant="outline">Subscribe</Button>\n<Button disabled>Disabled</Button>',
  },
  {
    name: "link", title: "TextLink", category: "通用",
    description: "文本链接：下划线 hover 展开。accent 变体用陈玫色。",
    designNotes: "下划线 scale-x 0→1，500ms emphasized（motion-underline）；陈玫是全站仅有的两处暖色之一。",
    props: [P("accent", "boolean", "false", "陈玫色变体"), P("...rest", "a 原生属性", "—", "透传 href/onClick 等")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-accent", "陈玫色"), V("--winery-motion-emphasized-duration", "强调动效时长")],
    usage: '<TextLink href="/stories">View All Stories</TextLink>\n<TextLink accent href="/archive">Archive 2026</TextLink>',
  },
  {
    name: "section-label", title: "SectionLabel", category: "通用",
    description: "分区标签：12px 大写 + 前置墨黑线，仅用于编辑式章节标记，不代表表单或页签控制文字。",
    designNotes: "label 令牌：12px / 500 / 大写 / 0.2em；前置 24px 墨黑线，距 12px。",
    props: [P("children", "ReactNode", "—", "标签文字")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-text-label-size", "标签字号"), V("--winery-text-label-weight", "标签字重"), V("--winery-text-label-tracking", "标签字距")],
    usage: '<SectionLabel>Editorial / Issue 01</SectionLabel>',
  },
  {
    name: "divider", title: "Divider", category: "布局",
    description: "分隔线：1px 发丝线（/10），可带区块距。",
    designNotes: "spacing=true 时上下留 section-gap 令牌间距；线色 --winery-border。",
    props: [P("spacing", "boolean", "true", "是否附加区块距")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-layout-section-gap", "区块间距")],
    usage: '<Divider />\n<Divider spacing={false} />',
  },
  {
    name: "hairline-card", title: "HairlineCard", category: "数据展示",
    description: "发丝卡片：图片 + 标题 + meta + 正文插槽。无阴影无圆角。",
    designNotes: "顶部 1px /10 线，hover 加深 /40（500ms）；图片 1→1.02 慢速放大（600ms motion-media）。",
    props: [P("image", "string", "—", "图片地址"), P("imageAlt", "string", "''", "图片替代文本"), P("title", "string", "—", "标题（heading 令牌）"), P("meta", "string", "—", "元信息行"), P("children", "ReactNode", "—", "正文插槽")],
    events: [],
    slots: [S("children", "正文内容")],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-motion-media-duration", "媒体动效时长")],
    usage: '<HairlineCard image="cover.jpg" imageAlt="示意图片" title="第一期 · 米与墨" meta="Editorial / Issue 01">\n  <p>正文…</p>\n</HairlineCard>',
  },
  {
    name: "badge", title: "Badge", category: "数据展示",
    description: "标签徽章：1px 描边直角大写标签。",
    designNotes: "border-strong 描边；accent 变体陈玫色。",
    props: [P("accent", "boolean", "false", "陈玫色变体"), P("children", "ReactNode", "—", "标签文字")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-border-strong", "强边框色"), V("--winery-accent", "陈玫色")],
    usage: '<Badge>New Issue</Badge>\n<Badge accent>Archive</Badge>',
  },
  {
    name: "pull-quote", title: "PullQuote", category: "数据展示",
    description: "拉引：编辑风格的核心排印组件。",
    designNotes: "heading 字号衬线斜体；左 24px 缩进 + 2px 墨黑竖线；引号陈玫 1.5 倍（quoteScale）。",
    props: [P("cite", "string", "—", "出处"), P("children", "ReactNode", "—", "引文")],
    events: [],
    slots: [S("children", "引文内容")],
    cssVariables: [V("--winery-accent", "陈玫色"), V("--winery-font-heading", "标题字体")],
    usage: '<PullQuote cite="WineryUI Philosophy">风格不是画出来的，是约束出来的。</PullQuote>',
  },
  {
    name: "text-field", title: "TextField", category: "数据录入",
    description: "文本输入：无框仅底部 1px 发丝线，聚焦加深 200ms。",
    designNotes: "label = label 令牌（大写石墨色）；hint / error 态；error 色 danger。",
    props: [P("label", "string", "—", "字段标签"), P("hint", "string", "—", "提示文本"), P("error", "string", "—", "错误文本（danger 色）"), P("id", "string", "—", "关联 label"), P("...rest", "input 原生属性", "—", "placeholder/type/defaultValue 等")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-danger", "危险色")],
    usage: '<TextField label="Email" placeholder="you@example.com" hint="底部 1px 发丝线" />\n<TextField label="Password" type="password" error="必填" />',
  },
  {
    name: "textarea", title: "Textarea", category: "数据录入",
    description: "多行文本输入：与 TextField 同配方。",
    designNotes: "resize vertical；min-height = base-unit×10；hint/error 态同 TextField。",
    props: [P("label", "string", "—", "字段标签"), P("hint", "string", "—", "提示文本"), P("error", "string", "—", "错误文本"), P("rows", "number", "4", "行数"), P("id", "string", "—", "关联 label"), P("...rest", "textarea 原生属性", "—", "placeholder 等")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-danger", "危险色")],
    usage: '<Textarea label="Message" placeholder="写点什么…" rows={3} />',
  },
  {
    name: "checkbox", title: "Checkbox", category: "数据录入",
    description: "复选框：16px 直角方框，原生 :checked 驱动。",
    designNotes: "勾选 = 墨黑填充 + 纸色对勾（::after rotate45 双 border）；focus-visible outline 2px；input 视觉隐藏保留可访问性。",
    props: [P("checked", "boolean", "—", "受控值"), P("defaultChecked", "boolean", "—", "非受控初值"), P("label", "string", "—", "标签文字"), P("id", "string", "—", "关联 label"), P("...rest", "input 原生属性", "—", "disabled 等")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-text", "主文字色"), V("--winery-accent-contrast", "对比色")],
    usage: '<Checkbox label="订阅周刊" defaultChecked />',
  },
  {
    name: "switch", title: "Switch", category: "数据录入",
    description: "开关：40×20 直角轨道 + 14px 方钮。",
    designNotes: "开 = 墨黑轨道 + 钮 translateX(20px)，160ms（motion-feedback）；原生 :checked 驱动。",
    props: [P("checked", "boolean", "—", "受控值"), P("defaultChecked", "boolean", "—", "非受控初值"), P("label", "string", "—", "标签文字"), P("id", "string", "—", "关联 label"), P("...rest", "input 原生属性", "—", "disabled 等")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-text", "主文字色"), V("--winery-accent-contrast", "对比色"), V("--winery-motion-feedback-duration", "反馈动效时长")],
    usage: '<Switch label="深色模式预告" />',
  },
  {
    name: "radio", title: "Radio / RadioGroup", category: "数据录入",
    description: "单选框与单选组：16px 圆形，RadioGroup 经 context 下发 name。",
    designNotes: "选中 = 墨黑填充 + 6px 纸色圆点；RadioGroup vertical 变体；disabled → text-muted。",
    props: [P("Radio.value", "string", "—", "选项值"), P("Radio.label", "string", "—", "选项文字"), P("Radio.checked / defaultChecked", "boolean", "—", "受控 / 非受控"), P("Radio.disabled", "boolean", "—", "禁用"), P("RadioGroup.name", "string", "—", "组名（context 下发）"), P("RadioGroup.vertical", "boolean", "—", "纵排")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-text", "主文字色"), V("--winery-accent-contrast", "对比色")],
    usage: '<RadioGroup name="tier">\n  <Radio value="daily" label="每日" />\n  <Radio value="weekly" label="每周" defaultChecked />\n</RadioGroup>',
  },
  {
    name: "select", title: "Select", category: "数据录入",
    description: "下拉选择：触发器底部发丝线，菜单发丝描边直角。",
    designNotes: "hover 触发器线加深；option hover = surface-alt、选中 = weight 500；外点 / Escape 关闭；role=listbox/option。",
    props: [P("options", "{ value, label }[]", "[]", "选项列表"), P("value / defaultValue", "string", "—", "受控 / 非受控"), P("onChange", "(value) => void", "—", "变更回调"), P("placeholder", "string", "'请选择'", "占位文本"), P("label", "string", "—", "字段标签")],
    events: [E("onChange", "(value: string) => void", "选项变更时触发")],
    slots: [],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-surface-alt", "替代表面色")],
    usage: '<Select label="栏目" placeholder="选择栏目" defaultValue="design"\n  options={[{ value: "design", label: "设计" }, { value: "code", label: "工程" }]} />',
  },
  {
    name: "alert", title: "Alert", category: "反馈",
    description: "内联告警：发丝边框 + 左 2px 语义色条。",
    designNotes: "标题 = label 令牌大写；正文 text-secondary；背景 surface-alt；danger 变体 role=\"alert\"。",
    props: [P("variant", "'info' | 'success' | 'warning' | 'danger'", "'info'", "语义变体"), P("title", "string", "—", "标题"), P("children", "ReactNode", "—", "正文")],
    events: [],
    slots: [S("children", "正文内容")],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-surface-alt", "替代表面色"), V("--winery-danger", "危险色"), V("--winery-success", "成功色"), V("--winery-warning", "警告色")],
    usage: '<Alert title="Heads Up">发丝边框 + 2px 色条。</Alert>\n<Alert variant="success" title="Success">成功色条。</Alert>',
  },
  {
    name: "progress", title: "Progress", category: "反馈",
    description: "进度条：发丝轨道 + 墨黑填充。",
    designNotes: "轨道 1×base-unit 高、--winery-border 色；填充 width 过渡 motion-surface；role=progressbar + aria-*；meta 行 label + 百分比。",
    props: [P("value", "number", "0", "当前值"), P("max", "number", "100", "最大值"), P("label", "string", "—", "标签"), P("showValue", "boolean", "false", "显示百分比")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-text", "主文字色"), V("--winery-motion-surface-duration", "表面动效时长")],
    usage: '<Progress value={72} label="施工进度" showValue />',
  },
  {
    name: "skeleton", title: "Skeleton", category: "反馈",
    description: "骨架屏占位：surface-alt 块 + 脉冲。",
    designNotes: "opacity 1→0.55 脉冲 1.6s ease-in-out；text / title / circle 三变体；prefers-reduced-motion 降级为静态。",
    props: [P("variant", "'text' | 'title' | 'circle'", "'text'", "形态变体"), P("width", "string|number", "—", "自定义宽"), P("height", "string|number", "—", "自定义高")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-surface-alt", "替代表面色")],
    usage: '<Skeleton variant="title" />\n<Skeleton variant="text" />\n<Skeleton variant="circle" />',
  },
  {
    name: "tooltip", title: "Tooltip", category: "反馈",
    description: "文字提示：触发器上方发丝描边浮层。",
    designNotes: "opacity 0→1，160ms（motion-status）；hover / focus-within 触发；8px rotate45 方块箭头；reduced-motion 降级。",
    props: [P("content", "string", "—", "提示文字"), P("children", "ReactNode", "—", "触发器"), P("...rest", "span 原生属性", "—", "透传")],
    events: [],
    slots: [S("children", "触发器内容")],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-motion-status-duration", "状态动效时长")],
    usage: '<Tooltip content="发丝描边浮层，hover 浮现">\n  <Button variant="outline">悬停</Button>\n</Tooltip>',
  },
  {
    name: "modal", title: "Modal", category: "反馈",
    description: "对话框：墨色 40% 遮罩 + 发丝描边直角对话框。",
    designNotes: "fade + rise 8px（motion-surface）；标题 = heading 令牌；点遮罩 / × 关闭，dialog stopPropagation；footer 插槽右对齐。",
    props: [P("open", "boolean", "—", "受控开关"), P("title", "string", "—", "标题"), P("onDismiss", "() => void", "—", "关闭回调"), P("footer", "ReactNode", "—", "底部操作区"), P("children", "ReactNode", "—", "正文")],
    events: [E("onDismiss", "() => void", "关闭时触发")],
    slots: [S("children", "正文内容"), S("footer", "底部操作区")],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-motion-surface-duration", "表面动效时长")],
    usage: '<Modal open={open} title="确认发布" onDismiss={() => setOpen(false)}\n  footer={<Button onClick={() => setOpen(false)}>确认</Button>}>\n  正文…\n</Modal>',
  },
  {
    name: "message", title: "Message", category: "反馈",
    description: "吐司消息：顶部居中，左 2px 语义色。",
    designNotes: "slide-in（translate(-50%,-8px)→0）；type = success/warning/danger；autoClose 定时器 + onDone 回调（0 = 常显）。",
    props: [P("type", "'success' | 'warning' | 'danger'", "—", "语义色（缺省墨黑）"), P("autoClose", "number", "3000", "自动关闭毫秒（0 = 常显）"), P("onDone", "() => void", "—", "关闭回调"), P("children", "ReactNode", "—", "消息文字")],
    events: [E("onDone", "() => void", "自动关闭时触发")],
    slots: [S("children", "消息文字")],
    cssVariables: [V("--winery-success", "成功色"), V("--winery-warning", "警告色"), V("--winery-danger", "危险色")],
    usage: '<Message type="success" autoClose={3000} onDone={() => setMsg(null)}>已发布</Message>',
  },
  {
    name: "tabs", title: "Tabs", category: "导航",
    description: "页签：label 令牌按钮 + 激活态墨黑下划线 2px。",
    designNotes: "list 底部 1px 发丝线；tab 大写；受控 value/onChange 与非受控 defaultValue 双轨。",
    props: [P("tabs", "{ value, label, panel }[]", "[]", "页签与面板"), P("value / defaultValue", "string", "—", "受控 / 非受控"), P("onChange", "(value) => void", "—", "切换回调")],
    events: [E("onChange", "(value: string) => void", "页签切换时触发")],
    slots: [S("tabs[].panel", "每个页签的面板内容")],
    cssVariables: [V("--winery-border", "边框色"), V("--winery-text", "主文字色")],
    usage: '<Tabs defaultValue="design" tabs={[{ value: "design", label: "设计", panel: "…" }]} />',
  },
  {
    name: "empty", title: "Empty", category: "反馈",
    description: "空状态：发丝圆环 + 说明 + 可选动作。",
    designNotes: "圆环 10u 直径 border-strong + ::after 4u×1px 墨线；desc = text-secondary；children 为动作插槽。",
    props: [P("description", "string", "—", "说明文字"), P("children", "ReactNode", "—", "动作插槽")],
    events: [],
    slots: [S("children", "动作插槽")],
    cssVariables: [V("--winery-border-strong", "强边框色"), V("--winery-text-secondary", "次要文字色")],
    usage: '<Empty description="暂无数据">\n  <Button>新建条目</Button>\n</Empty>',
  },
  {
    name: "icon", title: "Icon", category: "通用",
    description: "细线图标集：16 个描边图标，方端点直角接合，继承文字色。",
    designNotes: "stroke = currentColor；strokeWidth 1.5；strokeLinecap square + linejoin miter——无圆角；viewBox 24；size 属性单位 px。",
    props: [P("name", "图标名（16 种）", "—", "必填；见 docs 画廊"), P("size", "number", "20", "尺寸（px）"), P("strokeWidth", "number", "1.5", "描边宽度"), P("...rest", "svg 原生属性", "—", "透传")],
    events: [],
    slots: [],
    cssVariables: [V("--winery-text", "主文字色（继承）")],
    usage: '<Icon name="arrow-right" size={20} />',
  },
];

// The array above is the legacy catalog, not a fresh all-component API audit.
// Build a contract index for every reviewed platform bundle; manifest API tables
// read from the React contract and status reflects both React + Vue coverage.
const contractDir = join(outDir, "ai/contracts");
const contractEntries = readdirSync(contractDir)
  .filter((file) => file.endsWith(".json"))
  .sort()
  .flatMap((file) => {
    const bundle = JSON.parse(readFileSync(join(contractDir, file), "utf8"));
    return (bundle.entries ?? []).map((entry) => ({
      ...entry,
      platform: entry.framework || entry.platform || bundle.platform,
      bundleFile: file,
    }));
  })
  .filter((entry) => entry.platform === "react" || entry.platform === "vue");
const contractsById = new Map();
for (const entry of contractEntries) {
  const pair = contractsById.get(entry.id) ?? {};
  if (!pair[entry.platform]) pair[entry.platform] = entry;
  contractsById.set(entry.id, pair);
}
const descriptions = {
  button: ["原生操作按钮：solid/outline、明确type、禁用语义与可见焦点。", "Product Studio主次操作：16px正常字距、8px控件圆角与44px最小目标；accent主操作与surface次操作即时反馈。"],
  "text-field": ["原生文本输入：可见标签、提示/错误关联与稳定实例ID。", "完整strong边框与8px圆角输入面；16px文字、44px最小目标；错误优先并同步aria-describedby。"],
  switch: ["原生二态设置：受控父级值与非受控挂载初值明确分开。", "原生表单默认重置后同步DOM/ARIA；尊重取消及动态form关联，不伪造change。44×26px胶囊轨道、18px圆形滑块按反馈token位移；颜色即时切换。"],
  modal: ["受控对话框：明确标题、关闭请求、键盘闭环和焦点恢复。", "12px圆角表面与overlay层次阴影，即时可见；没有启用透明入场。React footer可用ReactNode；Vue交互底部使用#footer。"],
  tabs: ["同上下文页签：键盘选择、禁用跳过、关联面板与单一roving tabindex。", "分段表面与16px操作文字；选中项surface与accent下划线即时出现。React panel可用ReactNode；Vue panel为文本，无#panel插槽。"],
};
for (const [name, [description, designNotes]] of Object.entries(descriptions)) {
  const item = components.find(c => c.name === name);
  if (!contractsById.get(`component.${name}`)?.react) throw new Error(`Missing current core contract: ${name}`);
  Object.assign(item, { description, designNotes });
}
// —— 目录补齐条目 ——
// registry 已登记、但旧版手写目录未覆盖的组件先补齐分类/标题/占位，
// API、事件、插槽与设计变量统一在下方从来源绑定的 React 契约读取；
// entrySource 保留 generated-from-source 以区分旧版手写示例来源。
const CATEGORY = {
  button: '通用', link: '通用', 'section-label': '通用', icon: '通用',
  divider: '布局', layout: '布局', affix: '布局',
  'hairline-card': '数据展示', card: '数据展示', table: '数据展示', list: '数据展示',
  descriptions: '数据展示', statistic: '数据展示', timeline: '数据展示', tree: '数据展示',
  avatar: '数据展示', image: '数据展示', tag: '数据展示', 'pull-quote': '数据展示',
  badge: '数据展示', 'qr-code': '数据展示', watermark: '数据展示', typography: '数据展示',
  'text-field': '数据录入', textarea: '数据录入', input: '数据录入', 'input-number': '数据录入',
  checkbox: '数据录入', radio: '数据录入', switch: '数据录入', select: '数据录入',
  cascader: '数据录入', 'date-picker': '数据录入', autocomplete: '数据录入', mentions: '数据录入',
  rate: '数据录入', slider: '数据录入', upload: '数据录入', form: '数据录入',
  'color-picker': '数据录入', transfer: '数据录入',
  alert: '反馈', message: '反馈', notification: '反馈', modal: '反馈', drawer: '反馈',
  tooltip: '反馈', popover: '反馈', progress: '反馈', skeleton: '反馈', spin: '反馈',
  empty: '反馈', result: '反馈', toast: '反馈',
  tabs: '导航', menu: '导航', breadcrumb: '导航', steps: '导航', pagination: '导航',
  anchor: '导航', dropdown: '导航', collapse: '导航', carousel: '导航', segmented: '导航',
  space: '布局', grid: '布局', row: '布局', column: '布局',
  'time-picker': '数据录入', calendar: '数据录入', 'tree-select': '数据录入',
  popconfirm: '反馈',
  'code-block': '数据展示',
  conversation: 'AI 对话', 'chat-message': 'AI 对话', composer: 'AI 对话',
  'streaming-text': 'AI 对话', 'message-actions': 'AI 对话',
  'thinking-block': 'AI 对话', 'tool-call-card': 'AI 对话', 'citation-list': 'AI 对话',
  'model-selector': 'AI 对话', 'agent-timeline': 'AI 对话', 'approval-card': 'AI 对话',
  sparkline: '数据可视化', 'line-chart': '数据可视化', 'bar-chart': '数据可视化', 'donut-chart': '数据可视化',
};
const PROP_NOTES = {
  className: '追加到组件根类，不替换默认类。',
  style: '透传到组件根节点的内联样式。',
  children: '组件内容。',
  disabled: '禁用态。',
  size: '尺寸变体。',
  value: '受控值；与 defaultValue 互斥。',
  defaultValue: '非受控初始值。',
  onChange: '值变化回调。',
  placeholder: '占位提示。',
  title: '标题。',
  open: '受控展开/打开状态。',
  data: '数据：数值数组或 { label, value, color? } 对象数组，见组件说明。',
  series: '多系列数据：{ name, data: number[], color? } 数组。',
  labels: 'X 轴标签数组；缺省时不绘制 X 轴文字。',
  orientation: '柱状朝向：vertical 或 horizontal。',
  width: 'SVG viewBox 宽度（无单位数值，显示随容器缩放）。',
  height: 'SVG viewBox 高度（无单位数值，显示随容器缩放）。',
  size: '环形图 SVG 边长（无单位数值）。',
  thickness: '环形图环宽（无单位数值）。',
  gap: '环形图分段间隙（角度，0–45）。',
  strokeWidth: '迷你折线线宽（无单位数值）。',
  area: '是否填充折线下方面积。',
  smooth: '是否使用平滑曲线。',
  showGrid: '是否显示网格与数值刻度。',
  showLegend: '是否显示图例。',
  showTooltip: '是否启用提示框。',
  showPoints: '是否显示数据点标记。',
  yMin: '数值轴下界；缺省按数据自动计算。',
  yMax: '数值轴上界；缺省按数据自动计算。',
  min: '数值轴下界；缺省自动包含 0。',
  max: '数值轴上界；缺省自动包含 0。',
  yTicks: '数值轴刻度间隔数。',
  formatValue: '数值格式化函数 (value) => string。',
  emptyText: '无数据时的空态文案。',
  ariaLabel: '可访问名称；缺省自动概述数据。',
  centerValue: '环形图中心主文本；缺省显示总量，传 null 隐藏。',
  centerLabel: '环形图中心副文本。',
  color: '主色覆盖（CSS 颜色或令牌 var(--winery-*)）。',
};
const inferType = (raw) => {
  if (raw === undefined) return '—';
  const v = raw.trim();
  if (/^(['"`])/.test(v)) return 'string';
  if (/^-?\d+(\.\d+)?$/.test(v)) return 'number';
  if (v === 'true' || v === 'false') return 'boolean';
  if (v.startsWith('[')) return 'array';
  if (v.startsWith('{')) return 'object';
  if (v.startsWith('(') || v.startsWith('function') || v.startsWith('async')) return 'function';
  if (v === 'null' || v === 'undefined') return '—';
  return '—';
};
// 读取 React 导出签名里的解构参数；签名不是解构对象时返回 null（文档标注见源码）。
const readReactProps = (source) => {
  const match = source.match(/export function \w+\(\s*\{([\s\S]*?)\}\s*\)/);
  if (!match) return null;
  const body = match[1];
  const props = [];
  let depth = 0, current = '';
  const parts = [];
  for (const ch of body) {
    if (ch === '{' || ch === '[' || ch === '(') depth += 1;
    if (ch === '}' || ch === ']' || ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) { parts.push(current); current = ''; continue; }
    current += ch;
  }
  if (current.trim()) parts.push(current);
  for (const part of parts) {
    const text = part.trim();
    if (!text) continue;
    if (text.startsWith('...')) { props.push({ name: text.replace('^...', '').trim(), type: 'rest', default: '—', description: '透传原生属性。' }); continue; }
    const eq = text.indexOf('=');
    const name = (eq === -1 ? text : text.slice(0, eq)).trim();
    if (!/^[A-Za-z_$][\w$]*$/.test(name)) continue;
    const raw = eq === -1 ? undefined : text.slice(eq + 1).trim();
    props.push({
      name,
      type: inferType(raw),
      default: raw === undefined ? '—' : raw,
      description: PROP_NOTES[name] || '见源码。',
    });
  }
  return props;
};
const readCssVariables = (cssPath) => {
  if (!existsSync(cssPath)) return [];
  const css = readFileSync(cssPath, 'utf8');
  const names = [...new Set([...css.matchAll(/var\((--winery-[\w-]+)/g)].map(m => m[1]))];
  return names.map(name => V(name, '组件实际引用的语义令牌。'));
};
const registryForDocs = JSON.parse(readFileSync(join(root, 'components', 'registry.json'), 'utf8'));
const covered = new Set(components.map(c => c.name));
for (const item of registryForDocs.items) {
  const reactFile = item.files.find(f => /^components\/react\/.*\.jsx$/.test(f.path))?.path;
  if (!reactFile) continue;
  const name = reactFile.split('/').pop().replace(/\.jsx$/, '');
  if (covered.has(name)) continue;
  components.push({
    name,
    title: item.title || name,
    category: CATEGORY[name] || '其他',
    description: item.description || '',
    designNotes: 'API、事件与设计变量读取已复核的 React 契约；Vue 契约单独核对；本页不提供交互预览。',
    props: [], events: [], slots: [], cssVariables: [],
    entrySource: 'generated-from-source',
  });
  covered.add(name);
}
for (const item of components) {
  if (!item.entrySource) item.entrySource = descriptions[item.name] ? "core" : "legacy";
  const id = `component.${item.name}`;
  const pair = contractsById.get(id) ?? {};
  const react = pair.react;
  const vue = pair.vue;
  if (react) {
    if (!descriptions[item.name]) {
      if (react.description) item.description = react.description;
      item.designNotes = "API、事件与设计变量读取已复核的 React 契约；Vue 契约单独核对；本页不提供交互预览。";
    }
    Object.assign(item, {
      props: (react.props ?? []).map(p => P(p.name, p.type ?? "—", p.default ?? "—", p.notes ?? p.description ?? "")),
      events: (react.events ?? []).map(e => E(e.name, e.signature ?? "—", e.notes ?? e.description ?? "")),
      slots: (react.slots ?? []).map(s => typeof s === "string" ? S(s, "See platform contract") : S(s.name, s.notes ?? s.description ?? "")),
      cssVariables: (react.tokens ?? []).map(token => V(token.name, token.usage ?? token.notes ?? "")),
      apiPlatform: "react",
      aiContracts: {
        ...(react ? { react: `ai/contracts/${react.bundleFile}#${id}` } : {}),
        ...(vue ? { vue: `ai/contracts/${vue.bundleFile}#${id}` } : {}),
      },
    });
  }
  item.reviewStatus = react && vue ? "contract-reviewed" : react || vue ? "partial-contract" : "legacy-awaiting-contract";
}
const doc = {
  generator: "scripts/build-docs-manifest.mjs；五核心描述为人工复核，全部组件 API/事件/设计变量来自来源绑定的 React 契约，Vue 契约单独读取并用于双端覆盖状态；旧版 JSX 用法仅作迁移参考。",
  count: components.length,
  components,
};
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(doc, null, 2) + "\n", "utf8");

// Keep existing registration, normalize real Vue presence, and attach explicit AI metadata.
const registryPath = join(root, "components/registry.json");
const registry = JSON.parse(readFileSync(registryPath, "utf8"));
for (const item of registry.items) {
  const reactFile = item.files.find(f => /^components\/react\/.*\.jsx$/.test(f.path))?.path;
  const name = reactFile?.split("/").pop().replace(/\.jsx$/, "") || item.name;
  const vuePath = `components/vue/${name}.vue`;
  if (existsSync(join(root, vuePath)) && !item.files.some(f => f.path === vuePath)) item.files.push({ path: vuePath, type: "registry:ui" });
  const pair = contractsById.get(`component.${name}`) ?? {};
  if (descriptions[name]) item.description = descriptions[name].join(" ");
  else if (pair.react?.description) item.description = pair.react.description;
  const aiStatus = pair.react && pair.vue ? "contract-reviewed" : pair.react || pair.vue ? "partial-contract" : "legacy-awaiting-contract";
  item.meta = { ...item.meta, ai: { id: `component.${name}`, status: aiStatus,
    platforms: { react: reactFile ? "source-present" : "unsupported", vue: existsSync(join(root, vuePath)) ? "source-present" : "unsupported" },
    entrypoint: "docs/ai/index.json", distribution: "repository-source; framework and tokens required; no AI execution inferred" } };
}
writeFileSync(registryPath, JSON.stringify(registry, null, 2) + "\n", "utf8");
console.log("docs/manifest.json: " + components.length + " components");
const cats = {};
for (const c of components) cats[c.category] = (cats[c.category] || 0) + 1;
console.log(JSON.stringify(cats));
