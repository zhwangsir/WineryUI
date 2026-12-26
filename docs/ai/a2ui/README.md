# A2UI × WineryUI

A2UI 是 agent 产出 UI 的协议：agent 只发「用哪个组件、绑哪个数据」，视觉全部交给宿主。
WineryUI 这边提供两样东西——协议里的 14 个函数，以及把 18 个基础组件翻译成 WineryUI 组件的适配层。

协议来源：[a2ui-project/a2ui](https://github.com/a2ui-project/a2ui)（Apache-2.0），读取日期 2026-12-12。
组件名、属性名、函数签名与返回类型照协议来；实现全部自写，没有复制官方代码。

## 文件

| 文件 | 内容 |
|---|---|
| `functions.mjs` | 14 个函数的实现 + `callFunction` / `coerceCheckResult` |
| `adapters.mjs` | 解析器 `createResolver`、18 个组件适配器、`createModalState`、`hydrateTabs` |
| `catalog.json` | 18 组件 × 14 函数的逐项映射、状态与缺口 |
| `../../tests/a2ui.test.js` | 27 项测试 |

## 用法

适配层是框架中立的：它不产生元素，只产生「渲染计划」，React 与 Vue 渲染器共用同一份。

```js
import { createResolver, planComponent } from './adapters.mjs';

const ctx = createResolver({
  dataModel: surface.dataModel,
  locale: 'zh-CN',
  onEvent: (payload) => sendAction(payload),   // Button 的 agent 侧事件
  write: (path, value) => updateDataModel(path, value),
  childNode: (id) => surface.components.find((node) => node.id === id),  // Row / Column 解析子组件 weight 用
});

const plan = planComponent(node, ctx);
// plan.component 是 WineryUI 组件名，plan.props 是它的 props，
// plan.children / plan.slots / plan.template 里是要递归渲染的组件 id。
```

渲染计划里可能出现四种「子内容」：

- `children`：直接作为子节点渲染的组件 id。
- `slots`：具名位置，目前只有 Modal 的 `trigger` 与 `content`。
- `template`：List 的动态模板（`{ componentId, path }`），渲染器要按数据项逐个渲染并把作用域换成当前项。
- `items`：已经展开好的子计划（ChoicePicker 的选项、DateTimeInput 拆出来的两个控件）。

三个组件需要渲染器额外配合：

- **Tabs**：A2UI 给的是 `tabs[].child`（组件 id），WineryUI 的 `Tabs` 要的是已渲染的 `panel`，用 `hydrateTabs(plan, renderChild)` 转换。
- **Modal**：A2UI 是 trigger + content，WineryUI 是受控 `open`。用 `createModalState()` 拿到一个中立状态容器（`get` / `set` / `subscribe`），React 配 `useSyncExternalStore`，Vue 配 `shallowRef`。
- **Row / Column**：子组件在计划里只有 id，要解析 `weight` 就得给 `createResolver` 传 `childNode(id)`；`children` 是数据模板时，渲染器要按 `plan.template` 逐项展开。

## 映射结果

18 个组件里 8 个直接映射、8 个部分映射、2 个没有对应实现；14 个函数全部实现。逐项属性与缺口见 `catalog.json`。

| A2UI | WineryUI | 状态 | 主要缺口 |
|---|---|---|---|
| Text | TypographyText | 映射 | `variant=caption` 无对应字号 |
| Image | Image | 映射 | `variant`（icon / avatar / header…）无对应 |
| Icon | Icon | 部分 | 官方 59 枚枚举只映射 15 枚；`svgPath` 形式不支持 |
| List | List | 部分 | `direction=horizontal`、`align` 无对应 |
| Card | Card | 映射 | — |
| Tabs | Tabs | 映射 | 需要 `hydrateTabs` |
| Modal | Modal | 映射 | 需要 `createModalState` |
| Divider | Divider | 部分 | `axis=vertical` 无对应 |
| Button | Button | 部分 | `variant=borderless` 降级为 outline |
| TextField | TextField / Textarea | 映射 | 命中 `required` 校验时会同时打开原生 `required` |
| CheckBox | Checkbox | 映射 | — |
| ChoicePicker | RadioGroup / Segmented / Checkbox 组 / AutoComplete | 部分 | `filterable` 与 `chips` 各自只支持单选 |
| Slider | Slider | 映射 | `steps`（份数）换算成 `step`（步长） |
| DateTimeInput | DatePicker / TimePicker | 部分 | 日期时间一体无对应，拆成两个控件写回同一字段 |
| Row | Row | 部分 | `children` 为数据模板时要渲染器按 `template` 展开；子组件 `weight` 要 `ctx.childNode(id)` |
| Column | Column | 部分 | 同 Row |
| Video / AudioPlayer | — | 不支持 | 没有媒体组件 |

所有组件都带 `weight`（flex 权重），官方目录规定**只有 Row / Column 的直接子组件才能设置**。渲染器给 `createResolver` 传 `childNode(id)` 时，容器把它解析成 `weights` 数组（对应 `flex-grow`）；没传就如实警告，权重不生效。

## 函数

校验类（返回 `ValidationResult`，不自带 message——A2UI 规定 `CheckRule.message` 才是面向用户的文案）：
`required`、`regex`、`length`、`numeric`、`email`。

格式化类：`formatString`、`formatNumber`、`formatCurrency`、`formatDate`、`pluralize`。

动作与逻辑：`openUrl`（需要用户激活）、`and`、`or`、`not`。

两个实现细节值得记住：

- `formatString` 的插值可以嵌套，参数里的 `${...}` 会先求值再传给函数；`findClosing` 按大括号深度扫描，反斜杠加美元符加大括号是字面量转义。
- `regex` 只接受 A2UI 方言：Unicode 模式、无标志、大小写敏感；反向引用、后行断言、命名分组、`\p{}`、可能灾难性回溯的嵌套量词与超过 256 码点的模式一律拒绝。

## 已知缺口

1. **图标覆盖** —— 59 枚里映射了 15 枚，其中 3 枚（`error`、`event`、`help`）只是语义接近。
2. **caption 字号** —— Typography 没有 caption 变体。
3. **Video / AudioPlayer** —— 与组件库定位关系较弱，可以最后做。
4. **Row / Column 的渲染器配合** —— 适配层已映射，但子组件 `weight` 要渲染器传 `ctx.childNode(id)`，`children` 为数据模板时要按 `template` 展开。

## 许可

协议与目录来自 Apache-2.0 仓库，本目录只保留协议事实（名称、属性、返回类型）与自己的实现，未引入官方代码。
