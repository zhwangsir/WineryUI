# 老组件契约复核记录 · E3 批（16 个组件）

> 2026-12-21 · 范围：link、section-label、hairline-card、pull-quote、descriptions、image、list、layout（E3a）；autocomplete、mentions、qr-code、watermark、typography、statistic、segmented、transfer（E3b）。
> 纪律：只复核契约与补测试，**未修改任何组件源码或样式**。
> 2026-12-26 第三阶段补充：修复本记录中的部分高优先级缺陷并同步契约、指纹与测试，清单见第 5 节；仍未改动任何 CSS。

## 1. 状态变化

- 选型索引 `contract-reviewed`：51 → **67**；`legacy-awaiting-contract`：33 → **17**。
- 新增契约：`batch-e3a-react/vue.json`、`batch-e3b-react/vue.json`（共 32 条平台 entry）。
- 新增测试：`tests/batch-e3a-navigation.test.jsx`（35 项）、`tests/batch-e3b-data-display.test.jsx`（39 项），主会话独立复测 74/74 全绿。
- evals 156 条契约 0 error / 0 warning；离线审计 12 条规则 0 项未通过（5 处登记命中）；DESIGN.md、组件令牌、AI 索引与选型索引校验通过。

## 2. 关键事实（防止 AI 误用）

- **List React 与 Vue 能力不同**：Vue 没有 `renderItem` / `rowKey`，非空 `dataSource` 必须配 `#item` 插槽；React `defaultRenderItem` 对普通对象返回 `null`。
- **Layout 的 Sider 识别很窄**：React 只识别直接子级且 `displayName === "LayoutSider"`，Vue 只识别默认插槽直接 vnode，Fragment/div 包裹或自定义 Sider 都不会产生 `has-sider`。
- **Typography Vue 是 5 个独立 SFC**：子组件不自动引入 `typography.css`，宿主需自行加载共享样式；React 额外提供 `Typography` 命名空间对象。
- **QRCode 生成器独立导出**：`components/qr-code-generator.js` 的 `generateQRCode` 可单独导入；组件未暴露 `version` prop。
- **Image 预览为内联 fixed 层**：无 Portal、无滚动锁，遮罩与 z-index 为硬编码。

## 3. 发现的真实源码问题（2026-12-21 复核记录；已修复项见第 5 节）

1. **TextLink**：`...rest` 展开在 `className` 之后，传 `className` 会替换 `wui-link` 基础类；CSS 预留的 `--large/--small/--underline/--disabled` 未接线，`--disabled` opacity 硬编码。
2. **SectionLabel**：只解构 `{ children }`，`className` / `data-*` / `onClick` 全部丢弃；CSS 的 `--large/--small/--primary/--secondary` 未接线。
3. **HairlineCard**：React `...rest` 可覆盖基础类与 motion 参数；transition 写死 `0.24s`；CSS 的 `--large/--small/--elevated/--bordered` 未接线，`--elevated` 阴影硬编码 rgba；Vue 无悬停上浮 motion。
4. **PullQuote**：React 未展开 `...rest`，额外属性与事件被丢弃；CSS 的 `--large/--small/--bordered/--centered` 未接线。
5. **Descriptions**：React horizontal 下 `className`/rest 只落在 `th`、Item `span` 不产生 `colSpan`，`useResponsiveColumn` 依赖 `[column]` 对字面量对象每次重订阅；Vue 只要渲染 header 就总是输出空 `__extra`，无 title 插槽，非 VNode children 会被字符串化，`descriptions-item.vue` 自身不引入 CSS。
6. **Image**：React `...rest` 被显式属性覆盖（`onKeyDown`/`style`/`className` 等会丢），`className` 落在包裹 div；预览层无 Portal/滚动锁，aria-label 固定、颜色与 z-index 硬编码。Vue `inheritAttrs:false` 后普通 class/data-* 落在 `<img>`、仅 `className` 作用外层 div。
7. **List**：React 非空 `dataSource` 无 `renderItem` 时渲染空 `<ul>` 且无空态；`renderItem` 结果不会自动包 `<li>`；`ListItem.Meta` 不收 rest。Vue 无 `renderItem`/`rowKey`，缺 `#item` 时忽略默认插槽；`list-item.vue` 不引入 CSS，`meta` 需为对象或 `#meta` 插槽。
8. **Layout**：React 仅识别直接子级 `type.displayName === "LayoutSider"`，`style` 可覆盖 collapsed 宽度；无内置折叠触发。Vue 仅识别默认插槽直接 vnode，5 个 SFC 需分别导入，`layout.css` 仅由 `layout.vue` 引入；Sider `style` 同样可覆盖计算宽度。
9. **AutoComplete**：受控 `open` 没有 `onOpenChange` / `update:open` 回调；`loading` 优先渲染固定「加载中…」普通 `li`（无 `role=option`）；React 的 `...rest` 落 input 且被显式属性覆盖，Vue 的 `class` 落 input、`className`/`style` 落根 div。
10. **Mentions**：无 `open`/`defaultOpen`，仅在触发字符位于开头或非 `[A-Za-z0-9_]` 之后打开；无 Home/End；无高亮时 Enter 保留换行；插入提及依赖 rAF 恢复光标，未处理 composition。
11. **QRCode**：`level` 未知值静默回退 M；非字符串 `value` 编码抛错却显示固定「内容过长，无法生成二维码」；无 `version` prop，`margin`/`size` 无校验。
12. **Watermark**：未判空 `canvas.getContext("2d")`，无 canvas 环境直接抛错；文本与图片同时传只走图片分支，图片 onerror 静默清空；`gap` 非二元数组产生 NaN；React 仅传 `onRemove` 才装 MutationObserver，Vue 始终安装且无 `onRemove` prop；`fontColor` 默认硬编码 rgba。
13. **Typography**：Vue 四个子 SFC 均未引入 `typography.css`；Text 与 Paragraph 多布尔修饰优先级不同，`underline/delete/strong` 不产生 CSS 修饰类；React `TypographyLink` 的 rel 覆盖调用方传入值；Title `level` 无范围校验。
14. **Statistic**：`formatter` 完全绕过 `precision/groupSeparator`；`loading` 仅降透明度并设 `aria-busy`，无骨架/spinner；title/prefix/suffix 按真值渲染，0/空串不渲染；非 number 直接 `String(value)` 不分组，大数可能呈指数记法。
15. **Segmented**：`handleKeyDown` 未检查全局 `disabled`；受控模式下键盘移动焦点但选中/tabindex/aria-checked 不随 value 更新；thumb 依赖 `offsetLeft/offsetWidth`（无布局环境为 0），Vue `optionsSignature` 只含 value+label；CSS 仅 small/large 尺寸类。
16. **Transfer**：无 `renderItem`/插槽/全选/虚拟滚动；`titles` 缺项无兜底，重复 key 未校验；搜索只过滤显示列表但已选项跨搜索保留，头部计数用全量条目；全局 `disabled` 不给行加 `--disabled` 类；Vue 受控解析 `targetKeys` 优先于 `modelValue`，模板中 `className` 静态属性 SSR 行为未验证。

## 4. 验证边界

jsdom 行为测试 + 静态契约/指纹/审计校验；未做真实浏览器视觉、读屏、触屏、Canvas 像素/二维码可扫性、`prefers-reduced-motion` 或 SSR 实测。


## 5. 2026-12-26 第三阶段修复

> 范围：E3 批高优先级行为缺陷与双端一致性；React/Vue 源码、契约与测试同步，CSS 未改动。

已修复并补回归：
- **TextLink（React/Vue）**：className 与基础类 `wui-link` 合并；新增 size/underline/disabled/href 等 props 接线（对应 link.css 原有修饰类）；disabled 移除 href、输出 aria-disabled 与 tabIndex=-1 并阻止点击；Vue 增加 click emit。
- **SectionLabel（React/Vue）**：size/tone/className 接线，未声明属性经 rest/attrs 透传。
- **HairlineCard（React/Vue）**：size/elevated/bordered/className 接线；React rest 移至 className/whileHover/transition 之前，不再覆盖基础类与动效参数。
- **PullQuote（React/Vue）**：size/bordered/centered/className 接线，React 经 rest 透传额外属性与事件。
- **Vue Descriptions**：header 条件包含 `$slots.title` 并新增 title 插槽；extra 容器仅在有 extra 或对应插槽时输出；`descriptions-item.vue` 自身引入 `../css/descriptions.css`。（React Descriptions 本轮未改。）
- **AutoComplete（React/Vue）**：React 新增 `onOpenChange` 并去重派发；Vue 新增 `update:open` 与 `openChange`（值变化时派发）。
- **Typography（React/Vue）**：Vue 四个子 SFC 均引入 `../css/typography.css`；Title level 夹取到 1–5；React/Vue TypographyLink 的 rel 与调用方值合并去重。
- **Statistic（React/Vue）**：title/prefix/suffix 的 `0` 正确渲染（hasContent 判空不再按真值）；precision 夹取到 0–20；Vue title/prefix/suffix prop 类型扩展为 String/Number/Object。
- **Segmented（React/Vue）**：`handleKeyDown` 增加全局 disabled 守卫。
- **Watermark（React/Vue）**：`normalizeGap` 默认值 `[120, 100]` 且非二元数组不再产生 NaN；`getContext('2d')` 为 null 时守卫；Vue `normalizedGap` 改为 computed。
- **Transfer（React/Vue）**：`titles` 缺项回退为 Source/Target；根 disabled 时行追加 `--disabled` 类；Vue leftTitle/rightTitle 改为 computed。

验证与边界：
- 新增 `tests/batch-phase3-e3-e4-regression.test.jsx`（18 项跨批回归），并更新 `tests/batch-e3a-navigation.test.jsx`（35 项）与 `tests/batch-e3b-data-display.test.jsx`（39 项）的断言/标题；5 个测试文件合计 188 项通过。
- E3a/E3b 契约内容、locators、examples 与 `reviewedSourceHashes` 已随源码更新；未做真实浏览器视觉、读屏、触屏、Canvas 像素、二维码可扫性或 reduced-motion 实测。

未在第三阶段处理（仍按第 3 节记录追踪）：
- Descriptions 的 React 部分（horizontal 下 rest 位置、Item span 生成 colSpan、响应式订阅）；Image、List、Layout 全部条目；Mentions、QRCode 全部条目；Watermark 的 MutationObserver/onRemove 策略与图片 onerror/字体默认色；Typography 的 underline/delete/strong 修饰与 Text/Paragraph 优先级；Statistic 的 formatter 绕过格式化、大数/非 number 表现；Segmented 的 thumb 布局依赖与 optionsSignature；Transfer 的 renderItem/插槽/全选/搜索保留选项等。
