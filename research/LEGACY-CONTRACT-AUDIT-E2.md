# 老组件契约复核记录 · E2 批（14 个组件）

> 2026-12-19 · 范围：badge、tag、avatar、card、divider、icon、empty（E2a）；skeleton、spin、progress、result、message、toast、notification（E2b）。
> 纪律：复核时只记录与补测试；2026-12-26 已修复 Progress 边界/ARIA 与 React 根属性透传中的 Progress 条目（见文末），其余仍未改源码。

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
