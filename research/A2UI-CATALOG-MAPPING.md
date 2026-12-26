# A2UI Basic Catalog v1 × WineryUI 映射

> 来源：`a2ui-project/a2ui`（Apache-2.0）· `catalogs/basic/v1/catalog.json` + `specification/v1_0/json/common_types.json`
> catalogId `https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json` · 读取日期 2026-12-12
> 协议：`specification/v1_0/docs/a2ui_protocol.md`（Agent → Renderer：createSurface / updateComponents / updateDataModel / deleteSurface）

**现状**：18 个组件中 16 个已有对应实现（8 个直接映射、8 个部分映射），2 个缺失；14 个函数全部实现。
落地文件：`docs/ai/a2ui/functions.mjs`、`docs/ai/a2ui/adapters.mjs`、`docs/ai/a2ui/catalog.json`、`docs/ai/a2ui/README.md`、`tests/a2ui.test.js`（30 项）。

## 一、组件映射

| A2UI 组件 | catalog props（除 `component` 外） | WineryUI | 状态 |
|---|---|---|---|
| Text | text, variant(caption/body), weight | `typography` | ✅ 直接映射 |
| Image | url, description, fit, variant, weight | `image` | ✅ 直接映射（fit ↔ object-fit） |
| Icon | name, weight | `icon` | ⚠️ 官方 59 枚枚举只映射 15 枚；`svgPath` 形式不支持 |
| List | children, direction, align, weight | `list` | ⚠️ `direction=horizontal` 与 `align` 无对应 |
| Card | child, weight | `card` | ✅ 直接映射（单子元素） |
| Tabs | tabs, weight | `tabs` | ✅ 已适配（`tabs[].child` → `panel`，需 `hydrateTabs`） |
| Modal | trigger, content, weight | `modal` | ✅ 已适配（受控 `open`，需 `createModalState`） |
| Divider | axis, weight | `divider` | ⚠️ `axis=vertical` 无对应 |
| Button | child, variant, action, weight, @checks | `button` | ⚠️ `action` ↔ `onClick` 已适配；`borderless` 降级为 outline |
| TextField | label, value, placeholder, variant, weight, @checks | `text-field` / `textarea` | ✅ 已适配（`longText` → Textarea） |
| CheckBox | label, value, weight, @checks | `checkbox` | ✅ 直接映射 |
| ChoicePicker | label, variant, options, value, displayStyle, filterable, weight, @checks | `radio` / `segmented` / `checkbox` / `autocomplete` | ⚠️ 已按 variant × displayStyle × filterable 分发；多选不支持 filterable 与 chips |
| Slider | label, min, max, value, steps, weight, @checks | `slider` | ✅ 已适配（`steps` 份数 → `step` 步长） |
| DateTimeInput | value, enableDate, enableTime, min, max, label, weight, @checks | `date-picker` / `time-picker` | ⚠️ 日期时间一体无对应，拆成两个控件 |
| **Row** | children, justify, align, weight | `row` | ⚠️ 已映射（`justify` / `align` 一一对应；子组件 `weight` 需 `ctx.childNode`） |
| **Column** | children, justify, align, weight | `column` | ⚠️ 已映射（同 Row） |
| **Video** | url, posterUrl, weight | — | ❌ 缺失 |
| **AudioPlayer** | url, description, weight | — | ❌ 缺失 |

> 所有 A2UI 组件都带 `weight`（布局权重），官方目录规定只有 Row / Column 的直接子组件才能设置。

## 二、函数（14 个，全部已实现）

| 类别 | 函数 | 实现 |
|---|---|---|
| 校验 | required, regex, length, numeric, email | `functions.mjs`，返回 `{ valid }`，message 留给 `CheckRule.message` |
| 格式化 | formatString, formatNumber, formatCurrency, formatDate, pluralize | `functions.mjs`，走 `Intl`；`formatDate` 是 TR35 子集 |
| 动作 | openUrl | `functions.mjs`，需要用户激活，无窗口环境是空操作 |
| 逻辑 | and, or, not | `functions.mjs`，接受 boolean 与 ValidationResult |

`regex` 采用方言守卫：拒绝反向引用、后行断言、命名分组、`\p{}`、嵌套量词与超过 256 码点的模式。

## 三、剩余缺口（按优先级）

1. **图标覆盖** —— 59 枚里映射了 15 枚，其中 `error` / `event` / `help` 只是语义接近。
2. **caption 字号** —— Typography 没有 caption 变体，`Text.variant=caption` 只能降级为正文。
3. **Video / AudioPlayer** —— 媒体组件，与组件库定位关系较弱，可最后做。
4. **Row / Column 的渲染器配合** —— 适配层已映射，但子组件 `weight` 要渲染器传 `ctx.childNode(id)`，`children` 为数据模板时要按 `template` 展开。

## 四、为什么这条路值得走

- A2UI v1.0 已删除 theme / 品牌字段，视觉完全交给宿主框架 —— 正好落在 WineryUI 的 tokens + 5 套主题上，agent 产出的 UI 自动就是你的视觉语言。
- catalog 机制的作用是把 agent 限制在本应用真实存在的组件内，与 WineryUI 现有的 `components/registry.json` + `docs/ai/contracts` + `reviewedSourceHashes` 指纹门禁天然衔接。
- 官方自带 conformance 测试套件（`specification/v1_0/test/`），可以拿来验证 renderer 正确性。
- 传输层可绑 AG-UI / A2A / MCP / SSE / WebSocket。

## 五、更正记录

- 旧版本把 `Text.variant` 写成 h1–h5 / caption / body；官方目录只有 caption 与 body 两个枚举值，默认 body。
- 旧版本把 Tabs / Modal / Button / ChoicePicker 标为待适配；这四个现在都有落地适配器。
- 旧版本引用的「31 recipes」与动效无关，此处不再引用。
- 旧版本把 Row / Column 标为缺失；这两个 flex 基元已补齐（`components/{css,react,vue}/row.*` 与 `column.*`），适配层从 unsupported 改为映射。
