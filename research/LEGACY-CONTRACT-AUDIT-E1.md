# 老组件契约复核记录 · E1 批（12 个组件）

> 2026-12-19 · 范围：input、textarea、checkbox、radio、select、input-number、slider、rate、tooltip、popover、dropdown、alert。
> 方法：逐文件读取 React / Vue / CSS 真实源码，独立 bundle（`batch-e1a-*` / `batch-e1b-*`）记录契约，新增 66 项 React + Vue 行为测试固化现状。
> 纪律：复核时只记录与补测试；2026-12-26 已修复下列 P0 条目与第二阶段高优先级缺陷（见文末），其余仍按记录追踪。

## 1. 状态变化

- 选型索引 `contract-reviewed`：25 → **37**；`legacy-awaiting-contract`：59 → **47**。
- 新增契约：`docs/ai/contracts/batch-e1a-react.json`、`batch-e1a-vue.json`、`batch-e1b-react.json`、`batch-e1b-vue.json`（共 24 条平台 entry）。
- 新增测试：`tests/batch-e1a-forms.test.jsx`（36 项）、`tests/batch-e1b-controls.test.jsx`（30 项）。

## 2. 发现的真实源码问题（按建议优先级）

### P0：功能缺失或明显行为错误

1. **Select（React + Vue）未实现 `disabled`**：`disabled` 只落在根 `<div>` 上，触发器与选项仍可点击并触发回调；也无 `option.disabled`。
2. **Vue Select 多实例重复 id + 常驻外部点击抢焦点**：`selectIdCounter` 写在 `<script setup>` 内导致所有实例生成 `wui-select-1-listbox`；`document` 的 `mousedown` 监听在挂载后常驻，菜单关闭时点击外部也会 `triggerRef.focus()` 抢夺焦点。
3. **React Input 覆盖外部 `onKeyDown`**：`onKeyDown={handleKeyDown}` 写在 `{...rest}` 之后，调用方传入的 `onKeyDown` 被静默丢弃。
4. **React Checkbox 外部 `onChange` 覆盖内部状态**：`onChange` 在 `{...rest}` 之前展开，传入 `onChange` 会覆盖内部 `motion.svg` 对勾更新；CSS 的 `--disabled` / `--large` / `--small` / `--indeterminate` 未接线。
5. **React Tooltip 覆盖调用方 4 个事件且无 ARIA 关联**：`onMouseEnter/onMouseLeave/onFocus/onBlur` 被内联处理器覆盖；触发器无 `aria-describedby`，不支持 Esc 关闭与 `placement`。

### P1：双端语义不一致 / 边界缺陷

6. **Alert 无内置关闭且不透传根属性**：双端均无 `closable` / `onClose`（CSS 中 `.wui-alert--dismissible` / `__close` 为死样式）；React 不解构 `...rest`，Vue 根节点漏写 `v-bind="$attrs"`，外部 `id`/`class`/`style` 均丢失。`showcase/src/Docs.jsx` 误用 `variant="error"`（源码与 CSS 仅支持 `danger`）。
7. **React Textarea 多处表单/无障碍缺陷**：无 `id` 且无 `label` 时生成字面量 `id="undefined-error"` / `"undefined-hint"` 且与 `aria-describedby` 断连；`required` 只写 `aria-required` 不写原生 `required`；错误提示无 `role="alert"`；`className` 与 `onFocus/onBlur` 会被 `...rest` 覆盖。Vue Textarea 不支持 `v-model`（`modelValue` 退化为普通属性），需用 `:value` + `@input`。
8. **Rate `change` 去重不一致**：Vue 仅在值变化时发 `change`，React 重复点击同一星也会触发 `onChange`。
9. **Tooltip 生命周期双端不同**：React 条件挂载 + `AnimatePresence` 160ms 退场；Vue 的 `[role="tooltip"]` 常驻 DOM，仅靠 CSS `:hover` / `:focus-within` 切 `opacity`。

### P2：受控细节与结构语义

10. **InputNumber 受控键入文本滞留（双端）**：受控手动键入时先写内部 `text`，若父级不更新 `value`/`modelValue`，输入框继续显示键入文本直到 prop 实际变化；Vue 键入非法文本失焦会 `emit("change", null)`。
11. **Vue RadioGroup `provide` 非响应式**：`provide("wui-radio-group-name", props.name)` 为快照，后续改 `name` 不更新；无组级 `disabled`。
12. **Popover 嵌套按钮角色与焦点**：触发器为 `span[role="button"]`，内嵌原生 `<button>` 形成嵌套按钮角色；浮层固定 `role="tooltip"`，无焦点陷阱或打开后焦点转移。
13. **Dropdown 细节**：Vue `toggle()` 未检查 `disabled`（真实浏览器由原生 `<button disabled>` 拦截，程序化 `dispatchEvent` 可绕过）；React 动画参数硬编码在 JSX，未读 `--winery-motion-navigation-*`。

## 3. 导出方式备忘（AI 生成时易错）

- **仅命名导出（无 default）**：React `Radio` / `RadioGroup`、`InputNumber`、`Slider`、`Rate`、`Popover`。
- **命名 + 默认导出**：React `Input`、`Textarea`、`Checkbox`、`Select`、`Tooltip`、`Dropdown`、`Alert`。
- **同文件多组件**：React `radio.jsx` 同时导出 `Radio` 与 `RadioGroup`；Vue 拆为 `radio.vue` 与 `radio-group.vue`。
- **Textarea 样式**：复用 `text-field.css` + `text-field-extra.css`，无独立 `textarea.css`。

## 4. 验证边界

本轮验证为 jsdom 行为测试 + 静态契约/指纹/审计校验；未做真实浏览器视觉、触屏（Slider 仅监听 mouse 事件）、屏幕阅读器或 `prefers-reduced-motion` 系统级实测。

## 5. 2026-12-26 修复记录（P0）

- React Input：`onKeyDown` 改为与内部 Escape 清空逻辑组合调用。
- React Checkbox：外部 `onChange` 与内部状态合并；接线 `disabled` / `size` / `indeterminate` 与 `aria-checked="mixed"`；半选隐藏 CSS 对勾只显示横线。
- React/Vue Select：实现 `disabled` 与 `option.disabled`，键盘跳过禁用项，补 `label` → 触发器 `aria-labelledby`；Vue 改用 `useId()` 唯一 id，外部点击处理仅在菜单展开时生效。
- React Tooltip：组合调用外部鼠标/焦点/键盘事件；支持 Escape 关闭与四个 `placement`；单个有效子元素仅在浮层可见时合并 `aria-describedby`。
- 对应契约（`batch-e1a/e1b-{react,vue}.json`）、测试与共享指纹已同步；未做本轮真实浏览器/读屏复验。

## 6. 2026-12-26 第二阶段修复记录（E1 剩余高优先级与双端一致性）

- **Alert（React + Vue）**：新增 `closable` / 关闭回调（React `onClose(event)`、Vue `emit("close", event)`）与关闭按钮样式（`.wui-alert--dismissible` / `.wui-alert__close`，含 hover/focus-visible）；React 支持 `className` 与 `...rest` 透传、Vue 根节点绑定 `$attrs`；`variant="error"` 归一为 `danger`（输出 `wui-alert--danger` 与 `role=alert`）；Docs Alert 示例改用 canonical `danger`。关闭只回调，不自动卸载。
- **Textarea（React + Vue）**：React 使用 `useId()` 生成唯一 id（`wui-area-<id>`），同时输出原生 `required` 与 `aria-required`，错误提示加 `role="alert"`，外部 `className` / `onFocus` / `onBlur` 与内部逻辑组合调用，外部 `aria-describedby` 与内部 hint/error id 合并；Vue 新增 `modelValue` / `update:modelValue`（v-model）、`defaultValue` 非受控与旧 `:value` + `@input` 兼容，`useId()` 生成 id，支持原生 `required` 与 `role="alert"` 错误提示。
- **Rate（React）**：`onChange` 在 `next === current` 时去重不触发，与 Vue `change` 语义对齐；Vue `update:modelValue` 仍每次派发。
- **Radio / RadioGroup（React + Vue）**：React Context 增加 `disabled` 下发并合并子项自身 disabled；React `RadioGroup` 新增 `disabled`（`wui-radio-group--disabled` + `aria-disabled`）；Vue `provide` 改为 `computed` 响应式下发 `name` 与 `disabled`，并新增组级 `disabled`；禁用时外层 label 加 `wui-radio--disabled`。
- **Dropdown（React + Vue）**：`toggle()` 显式检查 `disabled`，禁用时程序化 click 也不会展开菜单。
- 测试与契约：`tests/batch-e1a-forms.test.jsx` 39 项、`tests/batch-e1b-controls.test.jsx` 30 项；`batch-e1a/e1b-{react,vue}.json` 内容、locator 与 `reviewedSourceHashes` 已同步更新。
- 仍未处理（保留在记录中）：InputNumber 受控键入文本滞留（双端）、Popover 嵌套按钮角色与焦点、React Dropdown 动画参数未读 motion token、Slider 仅监听鼠标事件。
