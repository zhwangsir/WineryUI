# 老组件契约复核记录 · E2 批（14 个组件）

> 2026-12-19 · 范围：badge、tag、avatar、card、divider、icon、empty（E2a）；skeleton、spin、progress、result、message、toast、notification（E2b）。
> 纪律：复核时只记录与补测试；2026-12-26 已修复 Progress 边界/ARIA、React 根属性透传与第二阶段 E2 高优先级缺陷（见文末），其余仍按记录追踪。

## 1. 状态变化

- 选型索引 `contract-reviewed`：37 → **51**；`legacy-awaiting-contract`：47 → **33**。
- 新增契约：`batch-e2a-react/vue.json`、`batch-e2b-react/vue.json`（共 28 条平台 entry）。
- 新增测试：`tests/batch-e2a-display.test.jsx`（33 项）、`tests/batch-e2b-feedback.test.jsx`（35 项），独立复测全绿。
- evals 124 条契约 0 error；离线审计 12 条规则 0 error。

## 2. 关键事实（防止 AI 误用）

- **无命令式反馈 API**：`message` / `toast` / `notification` 全部是纯声明式组件，**不存在** `message.success()` / `toast.open()` / 全局 Provider。`Message` 与 `Toast` 定时到期只发回调、**不自行卸载**；只有 `Notification` 到期或点关闭后自行隐藏。
- **仅命名导出（无 default）**：React `Tag`、`Avatar`、`Card`（含 `CardMeta`）、`Notification`。
- **Icon**：React 额外导出 `ICON_PATHS` / `ICON_NAMES`，Vue 仅默认导出 SFC；独立表意图标必须同时传 `aria-hidden={false}` + `role="img"` + `aria-label`，只传 `aria-label` 会被默认 `aria-hidden="true"` 忽略。
- **数值宽高单位**：`Skeleton` 传裸数字时 React 自动补 `px`，Vue 3 `:style="{ width: 48 }"` 不补 `px` 会被 CSSOM 丢弃，必须传带单位字符串。

## 3. 发现的真实源码问题（仅记录，未改源码）

1. **Progress 边界与 ARIA**：`max=0` 且 `value=0` 时输出 `NaN%`（Vue 端从合法值变为 `NaN%` 时残留旧内联宽度）；`aria-valuenow` 不夹取越界值；无 `label` 时无可访问名称。
2. **反馈类型命名不统一**：`Message` 仅支持 `danger`（无 `--error` 样式），`Toast` / `Notification` 用 `error`；`showcase/src/Docs.jsx` 误用 `<Message type="error">`。
3. **Avatar 无破图回退**：未绑定 `onError`，`src` 加载失败后不会回退到首字母/插槽；有 `src` 时完全忽略 children。
4. **Tag 禁用态无效**：双端均不支持 `disabled`，传入后落在根 `span` 上，内部关闭按钮仍可点击；点击关闭不会自动移除，需父级更新。
5. **Card meta 层级双端不一致**：React `<CardMeta>` 在 `.wui-card__body` 内部（叠加 padding），Vue `#meta` 在 body 之后作兄弟节点。
6. **Divider `spacing="large"` 无效**：字符串为真值仅追加 `--spaced`，与默认间距相同，且 Vue 端触发 Boolean prop 警告。
7. **Notification 可访问性与触点**：所有类型（含 success/info）统一 `role="alert"`；关闭按钮 24×24px，低于 44px 设计触点目标；多条 Message/Toast/Notification 同时挂载会重叠，无队列管理。
8. **React 根属性不透传**：`Badge`、`Divider`、`Empty`、`Skeleton`、`Progress`、`Message` 未解构 `...rest`，外部 `className`/`id`/`style` 静默丢失。
9. **Spin 包裹判断**：React 用 `if (children)`，`children={0}` 或空串不进入包裹模式；Vue 用 `$slots.default` 判断。
10. **React Message 闭包**：`useEffect` 仅依赖 `[autoClose]`，计时中更换 `onDone` 仍调用旧闭包（Toast 已用 ref 修正）。
11. **CSS 死样式/重复/硬编码**：Badge/Tag/Avatar/Card/Divider/Icon/Empty/Progress 多个尺寸或变体修饰类未接线；`progress.css` 的 `--striped` 选择不存在的 `__bar`（实为 `__fill`）；`skeleton.css` 注释称零渐变但后部覆盖为渐变扫光；`spin.css` / `result.css` 含硬编码像素。

## 4. 验证边界

jsdom 行为测试 + 静态契约/指纹/审计校验；未做真实浏览器视觉、读屏、触屏或系统级 `prefers-reduced-motion` 实测。

## 5. 2026-12-26 修复记录（部分）

- React/Vue Progress：`value`/`max` 安全转有限数并夹取 `[0, effectiveMax]`，`max<=0` 输出 0% 与 0 ARIA 值；默认可访问名称「进度」，外部 `aria-label` 优先；React 透传 `className` / `id` / `data-*` 等 rest 属性，Vue 明确 `$attrs` 与显式 ARIA 的优先级。
- 对应契约（`batch-e2b-{react,vue}.json`）、测试与共享指纹已同步；其余 E2 问题仍未改源码，未做本轮真实浏览器/读屏复验。

## 6. 2026-12-26 第二阶段修复记录（E2 剩余高优先级与双端一致性）

- **Avatar（React + Vue）**：绑定图片 `error` 事件，加载失败后隐藏 `<img>` 并回退渲染 children / 默认插槽；`src` 变化后重置失败状态重试。
- **Tag（React + Vue）**：新增 `disabled` 受控禁用态（根节点 `wui-tag--disabled` + `aria-disabled="true"`，关闭按钮 `disabled` 且回调/emit 被守卫拦截）；CSS 增加禁用态样式。
- **Card（React + Vue）**：React `Card` 新增 `meta` prop，渲染在 `.wui-card__body` 之后的兄弟节点 `.wui-card__meta`，与 Vue `#meta` 插槽结构对齐；CSS 去除 `.wui-card__body > .wui-card__meta`（children 内使用 CardMeta）时的双层 padding / border-top。
- **Divider（React + Vue）**：`spacing` 支持 `false` / `"none"` / `"small"`（16px，2×base-unit）/ `"large"`（96px，12×base-unit）/ `"medium"`，React 新增 `className` 与 `...rest` 透传，Vue prop 类型改为 `[Boolean, String]`；CSS 增加 `.wui-divider--spaced-small` / `--spaced-large`；Docs 的 `spacing="large"` 现在真实输出 96px 间距。
- **Badge / Empty / Skeleton / Message / Progress（React）**：补齐 `className` / `style` / `id` / `data-*` / 原生事件等 rest 透传（Skeleton 的 `width`/`height` 与外部 `style` 合并，Message 的 `onDone` 改为 ref 读取最新回调且不重置计时、Skeleton 固定 ARIA 不可被 rest 覆盖）。
- **Skeleton（Vue）**：数字 `width` / `height` 自动补 `px`；`skeleton.css` 移除与「零渐变」注释矛盾的渐变扫光覆盖，保留透明度脉动动画。
- **Spin（React）**：`children` 为 `0` 或空字符串时仍进入包裹模式（仅 `undefined`/`null`/`false` 视为无包裹）。
- **Feedback 双端一致性**：`Message` / `Toast` / `Notification` 的 CSS 与逻辑同时接受 `danger` 与 `error`（`toast.css` / `notification.css` 增加 `--danger` 别名，`message.css` 增加 `--error` 别名并统一映射 `--winery-danger`）；`Notification` 仅 `error`/`danger` 输出 `role=alert` / `aria-live=assertive`，其余输出 `role=status` / `aria-live=polite`；关闭按钮最小尺寸提升为 `5.5×base-unit`（默认 44px）；`progress.css` 的 `--striped` / `--animated` 选择器由不存在的 `.wui-progress__bar` 修正为 `.wui-progress__fill`。
- 测试与契约：`tests/batch-e2a-display.test.jsx` 36 项、`tests/batch-e2b-feedback.test.jsx` 36 项；`batch-e2a/e2b-{react,vue}.json`、`other-platforms.json`、`react-core.json` 内容/locator/指纹与 `components/registry.json` 描述已同步更新。
- 仍未处理（保留在记录中）：Badge/Tag/Avatar/Card/Divider/Empty 的部分预留 CSS 修饰类仍未接线；Message/Toast/Notification 无队列与堆叠管理；Spin CSS 硬编码像素仍在 allowlist；真实浏览器/读屏/触屏/reduced-motion 复验未进行。
