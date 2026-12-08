#!/usr/bin/env node
// WineryUI docs manifest: 21 组件元数据（props 签名自 components/react/*.jsx 源码核对）-> docs/manifest.json
// docs 页（showcase/src/docs.jsx）消费：分类/描述/设计说明/props 表/用法片段。
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "docs");
mkdirSync(outDir, { recursive: true });

const P = (name, type, def, description) => ({ name, type, default: def, description });

const components = [
  {
    name: "button", title: "Button", category: "通用",
    description: "主操作按钮。solid / outline 两变体，标签令牌（12px 大写 0.2em 字距）。",
    designNotes: "Contrast Lockup：墨黑填充纸色文字，1px 描边直角；hover 反色 200ms（motion-navigation）；focus-visible 2px outline offset 2px。",
    props: [P("variant", "'solid' | 'outline'", "'solid'", "视觉变体"), P("disabled", "boolean", "false", "禁用态（text-muted）"), P("...rest", "button 原生属性", "—", "透传 onClick/type 等")],
    usage: '<Button>Read Story</Button>\n<Button variant="outline">Subscribe</Button>\n<Button disabled>Disabled</Button>',
  },
  {
    name: "link", title: "TextLink", category: "通用",
    description: "文本链接：下划线 hover 展开。accent 变体用陈玫色。",
    designNotes: "下划线 scale-x 0→1，500ms emphasized（motion-underline）；陈玫是全站仅有的两处暖色之一。",
    props: [P("accent", "boolean", "false", "陈玫色变体"), P("...rest", "a 原生属性", "—", "透传 href/onClick 等")],
    usage: '<TextLink href="/stories">View All Stories</TextLink>\n<TextLink accent href="/archive">Archive 2026</TextLink>',
  },
  {
    name: "section-label", title: "SectionLabel", category: "通用",
    description: "分区标签：12px 大写 + 前置墨黑线。分区、表单 label、页签共用同一令牌。",
    designNotes: "label 令牌：12px / 500 / 大写 / 0.2em；前置 24px 墨黑线，距 12px。",
    props: [P("children", "ReactNode", "—", "标签文字")],
    usage: '<SectionLabel>Editorial / Issue 01</SectionLabel>',
  },
  {
    name: "divider", title: "Divider", category: "布局",
    description: "分隔线：1px 发丝线（/10），可带区块距。",
    designNotes: "spacing=true 时上下留 section-gap 令牌间距；线色 --winery-border。",
    props: [P("spacing", "boolean", "true", "是否附加区块距")],
    usage: '<Divider />\n<Divider spacing={false} />',
  },
  {
    name: "hairline-card", title: "HairlineCard", category: "数据展示",
    description: "发丝卡片：图片 + 标题 + meta + 正文插槽。无阴影无圆角。",
    designNotes: "顶部 1px /10 线，hover 加深 /40（500ms）；图片 1→1.02 慢速放大（600ms motion-media）。",
    props: [P("image", "string", "—", "图片地址"), P("imageAlt", "string", "''", "图片替代文本"), P("title", "string", "—", "标题（heading 令牌）"), P("meta", "string", "—", "元信息行"), P("children", "ReactNode", "—", "正文插槽")],
    usage: '<HairlineCard image="cover.jpg" imageAlt="示意图片" title="第一期 · 米与墨" meta="Editorial / Issue 01">\n  <p>正文…</p>\n</HairlineCard>',
  },
  {
    name: "badge", title: "Badge", category: "数据展示",
    description: "标签徽章：1px 描边直角大写标签。",
    designNotes: "border-strong 描边；accent 变体陈玫色。",
    props: [P("accent", "boolean", "false", "陈玫色变体"), P("children", "ReactNode", "—", "标签文字")],
    usage: '<Badge>New Issue</Badge>\n<Badge accent>Archive</Badge>',
  },
  {
    name: "pull-quote", title: "PullQuote", category: "数据展示",
    description: "拉引：编辑风格的核心排印组件。",
    designNotes: "heading 字号衬线斜体；左 24px 缩进 + 2px 墨黑竖线；引号陈玫 1.5 倍（quoteScale）。",
    props: [P("cite", "string", "—", "出处"), P("children", "ReactNode", "—", "引文")],
    usage: '<PullQuote cite="WineryUI Philosophy">风格不是画出来的，是约束出来的。</PullQuote>',
  },
  {
    name: "text-field", title: "TextField", category: "数据录入",
    description: "文本输入：无框仅底部 1px 发丝线，聚焦加深 200ms。",
    designNotes: "label = label 令牌（大写石墨色）；hint / error 态；error 色 danger。",
    props: [P("label", "string", "—", "字段标签"), P("hint", "string", "—", "提示文本"), P("error", "string", "—", "错误文本（danger 色）"), P("id", "string", "—", "关联 label"), P("...rest", "input 原生属性", "—", "placeholder/type/defaultValue 等")],
    usage: '<TextField label="Email" placeholder="you@example.com" hint="底部 1px 发丝线" />\n<TextField label="Password" type="password" error="必填" />',
  },
  {
    name: "textarea", title: "Textarea", category: "数据录入",
    description: "多行文本输入：与 TextField 同配方。",
    designNotes: "resize vertical；min-height = base-unit×10；hint/error 态同 TextField。",
    props: [P("label", "string", "—", "字段标签"), P("hint", "string", "—", "提示文本"), P("error", "string", "—", "错误文本"), P("rows", "number", "4", "行数"), P("id", "string", "—", "关联 label"), P("...rest", "textarea 原生属性", "—", "placeholder 等")],
    usage: '<Textarea label="Message" placeholder="写点什么…" rows={3} />',
  },
  {
    name: "checkbox", title: "Checkbox", category: "数据录入",
    description: "复选框：16px 直角方框，原生 :checked 驱动。",
    designNotes: "勾选 = 墨黑填充 + 纸色对勾（::after rotate45 双 border）；focus-visible outline 2px；input 视觉隐藏保留可访问性。",
    props: [P("checked", "boolean", "—", "受控值"), P("defaultChecked", "boolean", "—", "非受控初值"), P("label", "string", "—", "标签文字"), P("id", "string", "—", "关联 label"), P("...rest", "input 原生属性", "—", "disabled 等")],
    usage: '<Checkbox label="订阅周刊" defaultChecked />',
  },
  {
    name: "switch", title: "Switch", category: "数据录入",
    description: "开关：40×20 直角轨道 + 14px 方钮。",
    designNotes: "开 = 墨黑轨道 + 钮 translateX(20px)，160ms（motion-feedback）；原生 :checked 驱动。",
    props: [P("checked", "boolean", "—", "受控值"), P("defaultChecked", "boolean", "—", "非受控初值"), P("label", "string", "—", "标签文字"), P("id", "string", "—", "关联 label"), P("...rest", "input 原生属性", "—", "disabled 等")],
    usage: '<Switch label="深色模式预告" />',
  },
  {
    name: "radio", title: "Radio / RadioGroup", category: "数据录入",
    description: "单选框与单选组：16px 圆形，RadioGroup 经 context 下发 name。",
    designNotes: "选中 = 墨黑填充 + 6px 纸色圆点；RadioGroup vertical 变体；disabled → text-muted。",
    props: [P("Radio.value", "string", "—", "选项值"), P("Radio.label", "string", "—", "选项文字"), P("Radio.checked / defaultChecked", "boolean", "—", "受控 / 非受控"), P("Radio.disabled", "boolean", "—", "禁用"), P("RadioGroup.name", "string", "—", "组名（context 下发）"), P("RadioGroup.vertical", "boolean", "—", "纵排")],
    usage: '<RadioGroup name="tier">\n  <Radio value="daily" label="每日" />\n  <Radio value="weekly" label="每周" defaultChecked />\n</RadioGroup>',
  },
  {
    name: "select", title: "Select", category: "数据录入",
    description: "下拉选择：触发器底部发丝线，菜单发丝描边直角。",
    designNotes: "hover 触发器线加深；option hover = surface-alt、选中 = weight 500；外点 / Escape 关闭；role=listbox/option。",
    props: [P("options", "{ value, label }[]", "[]", "选项列表"), P("value / defaultValue", "string", "—", "受控 / 非受控"), P("onChange", "(value) => void", "—", "变更回调"), P("placeholder", "string", "'请选择'", "占位文本"), P("label", "string", "—", "字段标签")],
    usage: '<Select label="栏目" placeholder="选择栏目" defaultValue="design"\n  options={[{ value: "design", label: "设计" }, { value: "code", label: "工程" }]} />',
  },
  {
    name: "alert", title: "Alert", category: "反馈",
    description: "内联告警：发丝边框 + 左 2px 语义色条。",
    designNotes: "标题 = label 令牌大写；正文 text-secondary；背景 surface-alt；danger 变体 role=\"alert\"。",
    props: [P("variant", "'info' | 'success' | 'warning' | 'danger'", "'info'", "语义变体"), P("title", "string", "—", "标题"), P("children", "ReactNode", "—", "正文")],
    usage: '<Alert title="Heads Up">发丝边框 + 2px 色条。</Alert>\n<Alert variant="success" title="Success">成功色条。</Alert>',
  },
  {
    name: "progress", title: "Progress", category: "反馈",
    description: "进度条：发丝轨道 + 墨黑填充。",
    designNotes: "轨道 1×base-unit 高、--winery-border 色；填充 width 过渡 motion-surface；role=progressbar + aria-*；meta 行 label + 百分比。",
    props: [P("value", "number", "0", "当前值"), P("max", "number", "100", "最大值"), P("label", "string", "—", "标签"), P("showValue", "boolean", "false", "显示百分比")],
    usage: '<Progress value={72} label="施工进度" showValue />',
  },
  {
    name: "skeleton", title: "Skeleton", category: "反馈",
    description: "骨架屏占位：surface-alt 块 + 脉冲。",
    designNotes: "opacity 1→0.55 脉冲 1.6s ease-in-out；text / title / circle 三变体；prefers-reduced-motion 降级为静态。",
    props: [P("variant", "'text' | 'title' | 'circle'", "'text'", "形态变体"), P("width", "string|number", "—", "自定义宽"), P("height", "string|number", "—", "自定义高")],
    usage: '<Skeleton variant="title" />\n<Skeleton variant="text" />\n<Skeleton variant="circle" />',
  },
  {
    name: "tooltip", title: "Tooltip", category: "反馈",
    description: "文字提示：触发器上方发丝描边浮层。",
    designNotes: "opacity 0→1，160ms（motion-status）；hover / focus-within 触发；8px rotate45 方块箭头；reduced-motion 降级。",
    props: [P("content", "string", "—", "提示文字"), P("children", "ReactNode", "—", "触发器"), P("...rest", "span 原生属性", "—", "透传")],
    usage: '<Tooltip content="发丝描边浮层，hover 浮现">\n  <Button variant="outline">悬停</Button>\n</Tooltip>',
  },
  {
    name: "modal", title: "Modal", category: "反馈",
    description: "对话框：墨色 40% 遮罩 + 发丝描边直角对话框。",
    designNotes: "fade + rise 8px（motion-surface）；标题 = heading 令牌；点遮罩 / × 关闭，dialog stopPropagation；footer 插槽右对齐。",
    props: [P("open", "boolean", "—", "受控开关"), P("title", "string", "—", "标题"), P("onDismiss", "() => void", "—", "关闭回调"), P("footer", "ReactNode", "—", "底部操作区"), P("children", "ReactNode", "—", "正文")],
    usage: '<Modal open={open} title="确认发布" onDismiss={() => setOpen(false)}\n  footer={<Button onClick={() => setOpen(false)}>确认</Button>}>\n  正文…\n</Modal>',
  },
  {
    name: "message", title: "Message", category: "反馈",
    description: "吐司消息：顶部居中，左 2px 语义色。",
    designNotes: "slide-in（translate(-50%,-8px)→0）；type = success/warning/danger；autoClose 定时器 + onDone 回调（0 = 常显）。",
    props: [P("type", "'success' | 'warning' | 'danger'", "—", "语义色（缺省墨黑）"), P("autoClose", "number", "3000", "自动关闭毫秒（0 = 常显）"), P("onDone", "() => void", "—", "关闭回调"), P("children", "ReactNode", "—", "消息文字")],
    usage: '<Message type="success" autoClose={3000} onDone={() => setMsg(null)}>已发布</Message>',
  },
  {
    name: "tabs", title: "Tabs", category: "导航",
    description: "页签：label 令牌按钮 + 激活态墨黑下划线 2px。",
    designNotes: "list 底部 1px 发丝线；tab 大写；受控 value/onChange 与非受控 defaultValue 双轨。",
    props: [P("tabs", "{ value, label, panel }[]", "[]", "页签与面板"), P("value / defaultValue", "string", "—", "受控 / 非受控"), P("onChange", "(value) => void", "—", "切换回调")],
    usage: '<Tabs defaultValue="design" tabs={[{ value: "design", label: "设计", panel: "…" }]} />',
  },
  {
    name: "empty", title: "Empty", category: "反馈",
    description: "空状态：发丝圆环 + 说明 + 可选动作。",
    designNotes: "圆环 10u 直径 border-strong + ::after 4u×1px 墨线；desc = text-secondary；children 为动作插槽。",
    props: [P("description", "string", "—", "说明文字"), P("children", "ReactNode", "—", "动作插槽")],
    usage: '<Empty description="暂无数据">\n  <Button>新建条目</Button>\n</Empty>',
  },
  {
    name: "icon", title: "Icon", category: "通用",
    description: "细线图标集：16 个描边图标，方端点直角接合，继承文字色。",
    designNotes: "stroke = currentColor；strokeWidth 1.5；strokeLinecap square + linejoin miter——无圆角；viewBox 24；size 属性单位 px。",
    props: [P("name", "图标名（16 种）", "—", "必填；见 docs 画廊"), P("size", "number", "20", "尺寸（px）"), P("strokeWidth", "number", "1.5", "描边宽度"), P("...rest", "svg 原生属性", "—", "透传")],
    usage: '<Icon name="arrow-right" size={20} />',
  },
];

const doc = {
  generator: "scripts/build-docs-manifest.mjs（props 签名自 components/react/*.jsx 源码核对，2026-12-09）",
  count: components.length,
  components,
};
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(doc, null, 2) + "\n", "utf8");
console.log("docs/manifest.json: " + components.length + " components");
const cats = {};
for (const c of components) cats[c.category] = (cats[c.category] || 0) + 1;
console.log(JSON.stringify(cats));
