# 老组件契约复核记录 · E4 批（17 个组件）

> 2026-12-21 · 范围：tree、form、table、carousel、collapse、drawer、pagination、breadcrumb、menu（E4a）；steps、timeline、upload、date-picker、anchor、cascader、affix、color-picker（E4b）。
> 纪律：只复核契约与补测试，**未修改任何组件源码或样式**。
> 2026-12-26 第三阶段补充：修复本记录中的部分高优先级缺陷并同步契约、指纹与测试，清单见第 5 节；仍未改动任何 CSS。

## 1. 状态变化

- 选型索引 `contract-reviewed`：67 → **84**；`legacy-awaiting-contract`：17 → **0**。
- 新增契约：`batch-e4a-react/vue.json`、`batch-e4b-react/vue.json`（共 34 条平台 entry）。
- 新增测试：`tests/batch-e4a-navigation-data.test.jsx`（50 项）、`tests/batch-e4b-interaction.test.jsx`（46 项），主会话独立复测 96/96 全绿。
- evals 190 条契约 0 error / 0 warning；离线审计 12 条规则 0 项未通过；DESIGN.md、组件令牌、AI 索引与选型索引校验通过。

## 2. 关键事实（防止 AI 误用）

- **DatePicker 双端回调签名不同**：React `onChange(date, formatted)` / `onChange(dates, formatted[])`，Vue `update:modelValue`/`change` 只传单参数；`format` 只支持 `YYYY`/`MM`/`DD`。
- **Affix 仅输出实际固定侧类**：组件用 `fixedSide` 只加 `--top` 或 `--bottom`（2026-12-26 修复）；默认 `offsetTop=0` 仍参与顶部判断，纯底部固定仍建议 `offsetTop={null}`。
- **Tree 级联勾选跳过 disabled 后代及其子树**（2026-12-26 修复）；受控键传 `null` 与 `undefined` 统一按非受控处理。
- **Carousel 切换存在 DOM 延迟**：React `AnimatePresence mode="wait"` / Vue `Transition mode="out-in"`，指示器与回调先于新幻灯片 DOM 更新。
- **Menu 子菜单 ul 始终渲染**：仅靠 CSS `display:none` 隐藏；无 outside-click 或 hover 关闭。
- **ColorPicker `parseColor` 的 hex 正则要求 `#`**（2026-12-26 修复）：`"bad"`、`"ff0000"` 均无效，`"#f00"` 有效；错误提示 id 由 `useId` 生成（`wui-color-picker-input-error-<id>`）。
- **Drawer 不是 Portal**：直接渲染在当前位置；面板 rest 位于 `role/aria-*/tabIndex` 之前，不可覆盖这些属性（2026-12-26 修复）。

## 3. 发现的真实源码问题（2026-12-21 复核记录；已修复项见第 5 节）

1. **Tree**：React 子节点 `onFocus` 冒泡到祖先 `treeitem`，`focusedKey` 被重写为父节点，子节点 `tabIndex` 仍为 -1；双端 `handleCheck` 级联勾选未过滤 disabled 后代；`checkedKeys/selectedKeys/expandedKeys` 传 `null` 时显示回退内部值但写入判断用 `=== undefined`，受控语义不一致。
2. **Form**：Vue FormItem 插槽 `slotProps['aria-describedby']` 经 `cloneVNode` 再追加同一 errorId，得到重复 `"id id"`；React 函数子节点自行绑定同一值时同样重复。
3. **Table / Pagination**：Vue `col.render` 走模板插值，返回 VNode/组件会被字符串化；React `data` 变化不重置页码与选中，Vue 会重置且不发事件；双端 `pageSize <= 0` 未夹取；Pagination 点击当前页仍触发 `onChange`/`update:modelValue`/`change`，回调内部无 disabled 守卫。
4. **Carousel**：`mode="wait"` / `mode="out-in"` 导致新幻灯片 DOM 延迟挂载，指示器与回调已同步更新。
5. **Drawer**：CSS 遮罩 `rgba(28,28,28,0.4)` 硬编码；非 Portal；面板 `...rest` 可覆盖 `role/aria-*/tabIndex`。
6. **Breadcrumb**：末项分隔符始终在 DOM 中仅由 CSS `:last-child` 隐藏；所有无 `href` 条目都带 `aria-current="page"`，不判断是否末项。
7. **Menu**：Vue MenuItem 的 `submenu` 分支忽略 `icon` 与 `selected` props；`provide(childLevel)` 仅 setup 时按初始 `props.submenu` 执行；roving tabindex 非响应式，重渲染后需 `onUpdated` 修正；React 子菜单触发器无 `aria-controls/aria-labelledby`；子菜单 ul 始终渲染无 outside-click/hover 关闭。
8. **Steps**：React `status=""` 用 `??` 合并生成无样式 `wui-step--` 与空 indicator，Vue 用真值判断回退自动推导，跨端不一致；排序/序号依赖 DOM 位置与 MutationObserver，缺失时只在挂载/布局测量一次。
9. **Timeline**：`color` 任意字符串直接生成修饰类，无校验/回退；Vue `label` 仅 String，React 支持 ReactNode；Vue 两个 SFC 各自引入同一 CSS。
10. **Upload**：列表仅内部 state，无受控列表/进度/失败重试/大小限制/错误提示，不匹配 accept 的文件静默忽略；React 用 `children || hint`，Vue 插槽直接文本无 hint 包装；React input change 在 disabled 时也重置 value，Vue 不重置；双端 onDrop 直接访问 `event.dataTransfer.files` 无空值保护。
11. **DatePicker / RangePicker**：回调签名双端不同；`format` 仅支持三个 token，固定 42 格且相邻月份补位日期可点击提交；React RangePicker 非 ArrowDown/Enter/Space 的 keydown 也会走切换/打开分支；`today` 不跨日更新；Vue 挂载后修改 `defaultValue` 不生效；Range 新开始日期 ≤ 待定 end 时立即提交且 `activeField` 不重置。
12. **Anchor**：scrollspy 只遍历顶层 items，子链接滚动不会自动激活；`container` 未命中返回 null 后未判空会抛错；`handleClick` 不 `preventDefault`，hash 跳转与 smooth scroll 可能同时发生；重复 key 覆盖 `linkRefs`；Vue `watch(items, { deep: true })` 会把 `activeKey` 重置为首项；Vue `v-bind="$attrs"` 可覆盖默认 role/aria-label。
13. **Cascader**：`options` 异步后到不按已有 value 重新 `findPath`；`showSearch` 的共享 result 数组压平各层、子项排父项前，搜索态固定单列；React 搜索打开后 `setTimeout(0)` 自动聚焦，Vue 无；空列 DOM 双端不同；懒加载父节点且 `changeOnSelect=false` 不触发 change；`onLoad` 非数组忽略、异常未 catch；非字符串 label 开搜索会因 `toLowerCase` 抛错。
14. **Affix**：只传 `offsetBottom` 时默认 `offsetTop=0` 同时加 `--top`/`--bottom` 类，CSS 同时 top/bottom 可能拉伸内容；Vue 仅判 `offsetTop !== null`（React 还判 undefined）；`offsetBottom` 公式混用 `window.innerHeight` 与 `targetRect.bottom`；无 ResizeObserver，内容尺寸变化只在 scroll/resize 重测；target 未判空会抛错；Vue 挂载后更换 target 不重绑监听。
15. **ColorPicker**：`parseColor` 的 hex 正则 `#` 可选（`"bad"` → `#bbaadd`）；预设点击原样回调预设色字符串，不按 `format` 转换；`format` 只初始化 `activeFormat`，后续修改不生效；触发按钮文本取外层 value、色块/滑块取内部 hsv/alpha，父级不更新时可不一致；错误提示固定 `id` 多实例重复；React mousedown 不检查 buttons，Vue 要求 `buttons === 1`；Escape 不恢复焦点；无 touch/pointer capture；CSS thumb epoch transition 无基础声明。

## 4. 验证边界

jsdom 行为测试 + 静态契约/指纹/审计校验；未做真实浏览器视觉、弹层定位、滚动吸顶、触摸、读屏、`prefers-reduced-motion` 或 Flutter 实测。

## 5. 2026-12-26 第三阶段修复

> 范围：E4 批高优先级行为缺陷与双端一致性；React/Vue 源码、契约与测试同步，CSS 未改动。

已修复并补回归：
- **Tree（React/Vue）**：子节点 focus 仅在 `event.target === event.currentTarget` 时更新焦点，避免冒泡覆盖为父节点；级联勾选通过 `collectEnabledDescendantKeys` 跳过 disabled 节点及整个子树；受控键 `null` 与 `undefined` 统一按非受控处理（读取回退 inner、写入更新 inner）；Vue tree-node 同步。
- **Form（React/Vue）**：`mergeDescribedBy` 去重，避免 `aria-describedby` 重复 token。
- **Pagination（React/Vue）**：回调与内部更新增加 disabled 守卫；`next === current` 不触发回调；`pageSize` 相同且页码相同不触发；事件载荷与受控夹取语义同步。
- **Drawer（React/Vue）**：rest/$attrs 移到 `role/aria-modal/aria-labelledby/aria-label/tabIndex` 之前，这些属性不可被外部覆盖。
- **Breadcrumb（React/Vue）**：React 通过 `Children.cloneElement` 注入 `isLast`（默认 true），仅末项无 href 输出 `aria-current`；Vue 通过 provide 注册队列（`wui-breadcrumb-items`，`registerItem/unregisterItem/isLastItem`）判断末项，仅末项 `aria-current="page"`，standalone 默认 `isLast=true`；保留 separator provide。
- **Steps（React）**：`status || derived` 与 Vue 空串回退对齐，空字符串不再生成无样式状态类。
- **Anchor（React/Vue）**：`flattenItems` 扫描子项参与 scrollspy；`getScrollContainer()` 为空回退 `window`；`handleClick` 先 `preventDefault`；Vue `watch(items, { deep: true })` 仅在当前 `activeKey` 不存在时回退首项并更新指示器；Vue `v-bind="$attrs"` 移到默认 `role/aria-label` 之前。
- **Upload（React/Vue）**：`dataTransfer?.files` 空值保护与 `addFiles` null 守卫；React disabled 时 change 直接返回不再重置 value。
- **Affix（React/Vue）**：`resolveTarget` 空回退 `window`；`fixedSide` 仅追加实际侧的 `--top`/`--bottom`；Vue 抽出 `bind/unbindListeners` 并 watch target 重绑监听。
- **ColorPicker（React/Vue）**：`HEX_PATTERN` 要求 `#`（`bad`/`ff0000` 无效、`#f00` 有效）；`useId` 生成唯一错误 id 绑定 `aria-errormessage` 与错误 `p` 的 id；Escape 关闭并恢复触发按钮焦点；`format` prop 变更同步 `activeFormat`。

验证与边界：
- 新增 `tests/batch-phase3-e3-e4-regression.test.jsx`（18 项跨批回归），并更新 `tests/batch-e4a-navigation-data.test.jsx`（50 项）与 `tests/batch-e4b-interaction.test.jsx`（46 项）的断言/标题；5 个测试文件合计 188 项通过。
- E4a/E4b 契约内容、locators、examples 与 `reviewedSourceHashes` 已随源码更新（Vue Steps 源码未改，仅校正过期的跨端说明、回归示例与 locators）；未做真实浏览器视觉、弹层定位、滚动吸顶、触摸、读屏、reduced-motion 或 Flutter 实测。

未在第三阶段处理（仍按第 3 节记录追踪）：
- Table 的 Vue col.render VNode 字符串化与 React data 变化重置策略、pageSize <= 0 夹取；Carousel DOM 延迟；Menu 的全部条目；Steps 排序/序号测量；Timeline 全部条目；Upload 的受控列表/进度/大小限制；DatePicker/RangePicker 全部条目；Anchor 重复 key 覆盖；Cascader 全部条目；Affix 的 ResizeObserver/offsetBottom 公式；ColorPicker 的预设按 format 转换、触发按钮与内部颜色不一致、React mousedown buttons 检查、无 touch/pointer capture、CSS thumb 基础声明；Drawer 遮罩硬编码与 Portal 问题仍按 CSS/既有设计保留。
