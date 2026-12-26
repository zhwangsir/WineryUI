# WineryUI batch-e4b-react AI契约

从 contracts/batch-e4b-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-steps"></a>
## Steps

稳定ID：`component.steps`

源码：[components/react/steps.jsx](./source/components/react/steps.jsx.txt)、[components/css/steps.css](./source/components/css/steps.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要展示多步骤流程的当前进度（如注册、向导、订单阶段）。
- 需要按 current 自动推导已完成/进行中/等待状态，或通过 Step 的 status 显式覆盖为 error 等。
- 需要把 data-*、id、onClick 等原生属性透传到 Steps 或 Step 根节点。

### 何时不用

- 需要默认导入 Steps/Step 时不要使用：steps.jsx 无 export default。
- 需要点击步骤跳转或可点击步骤头时不要依赖本组件：没有 onClick 步骤切换或键盘交互实现。
- 需要动态在 Step 中显示复杂标题/描述节点时要注意：title/description 只是按真值渲染进 div，React 支持 ReactNode，但空字符串/false 时不渲染节点。
- 需要把空字符串 status 当作显式状态时不要使用：resolved = status || derived，status="" 会回退自动推导（与 Vue 端一致）；显式等待请传 "wait"。

### 所需上下文

- 使用命名导出 import { Steps, Step } from '../components/react/steps.jsx'；无默认导出。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/steps.css。
- Steps 渲染 <div className="wui-steps wui-steps--<direction> [wui-steps--small]" role="list">；Step 渲染 role="listitem"，process 时 aria-current="step"。
- Step 用 useLayoutEffect 读取 previousElementSibling 中 .wui-step 数量计算 index，并用 MutationObserver 观察父节点 childList 重算；仅统计 class 含 wui-step 的兄弟节点。
- Steps 只透传 current 给 Step（通过 Context），不向 Step 注入方向/尺寸 class；CSS 通过父级 .wui-steps--vertical / .wui-steps--small 影响子项。

### 真实导入与路径基准

- {"syntax":"import { Steps, Step } from '../components/react/steps.jsx';","relativeTo":"tests","path":"components/react/steps.jsx","exportName":"Steps","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"Context、useLayoutEffect/useRef/useState 与 MutationObserver 序号测量"}
- {"path":"components/css/steps.css","moduleSpecifier":"../css/steps.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Steps and Step export named only and derive statuses from current","minimal":true,"scenario":"最小可用：<Steps current={1}><Step title=\"第一步\" /><Step title=\"第二步\" /></Steps>"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Step honors explicit status, optional title/description, and rest props","minimal":false,"scenario":"status=\"error\" 覆盖推导、children 附加内容与 ...rest 落点"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Step recomputes index when a step is inserted before it","minimal":false,"scenario":"在 DOM 中向前插入 .wui-step 节点后由 MutationObserver 重新测量序号"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Steps falls back to derived status when status is empty on both platforms","minimal":false,"scenario":"回归：status=\"\" 在 React 与 Vue 均回退为按 current 推导的 finish/process/wait，不生成空类名 wui-step--"}

### 属性与默认值

- {"name":"Steps: current","type":"number","default":"0","notes":"传给 Step 的当前步骤索引；由 Context 提供。"}
- {"name":"Steps: direction","type":"string","default":"\"horizontal\"","notes":"拼接为 wui-steps--<direction>；CSS 定义 horizontal / vertical，其他值只生成无样式类。"}
- {"name":"Steps: size","type":"string","default":"\"default\"","notes":"仅 size === \"small\" 时追加 wui-steps--small；其他值不产生尺寸类。"}
- {"name":"Steps: className","type":"string","default":"\"\"","notes":"追加到根类名末尾。"}
- {"name":"Steps: children","type":"ReactNode","default":"undefined","notes":"渲染在 StepsContext.Provider 内，通常为多个 Step。"}
- {"name":"Steps: ...rest","type":"原生 div 属性与事件","default":"未提供","notes":"先展开在根 div，再应用 ref/className/role=\"list\"；显式 className 与 role 覆盖 rest 中的同名项。"}
- {"name":"Step: title","type":"ReactNode","default":"undefined","notes":"真值时渲染 .wui-step__title；空字符串/false 不渲染该节点。"}
- {"name":"Step: description","type":"ReactNode","default":"undefined","notes":"真值时渲染 .wui-step__description。"}
- {"name":"Step: status","type":"string","default":"undefined","notes":"真值为显式状态；空字符串/undefined/null 按假值回退 derived（status || derived），与 Vue 端一致。CSS 定义 finish / process / wait / error。"}
- {"name":"Step: className","type":"string","default":"\"\"","notes":"追加到 wui-step 根类名末尾。"}
- {"name":"Step: children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-step__content 内 title/description 之后。"}
- {"name":"Step: ...rest","type":"原生 div 属性与事件","default":"未提供","notes":"先展开在根 div，再应用 ref/className/role=\"listitem\"/aria-current；rest 中同名项会被覆盖。"}

### 事件签名

- {"name":"onClick 等原生事件（经 ...rest）","signature":"(event: React.MouseEvent<HTMLDivElement>) => void","notes":"Steps 与 Step 均把 rest 展开到根 div；组件本身没有步骤切换回调、onChange 或键盘导航。"}

### 插槽

- {"name":"Steps children","notes":"步骤列表，通常为 Step 节点。"}
- {"name":"Step children","notes":"附加内容，渲染在 .wui-step__content 内 title/description 之后。"}

### 状态契约

- Steps 无内部 state；current/direction/size 直接决定类名并把 current 放入 Context。
- Step 内部 index 初始 -1，useLayoutEffect 中同步测量一次；若父节点支持 MutationObserver，则监听 childList 变化重新测量（不监听 current 变化，因为 index 只取决于 DOM 位置）。
- 推导公式：index < 0 → wait；index < current → finish；index === current → process；其余 wait；resolved = status || derived（空字符串回退自动推导）。
- indicator 文本：resolved === finish → "✓"；error → "×"；否则 index >= 0 时显示 index + 1，未测量前为空字符串；indicator 固定 aria-hidden="true"。
- 根节点 aria-current 仅在 resolved === "process" 时为 "step"，其余不输出该属性。
- MutationObserver 在 Step 卸载时 disconnect；若运行环境没有 MutationObserver，则插入/删除兄弟节点后序号保持旧值。

### 组合约束

- 与 Card、Modal、Tabs 内容区组合展示多步骤流程状态；父级只需更新 current。
- Step 可包含表单片段或操作按钮作为 children，但组件不管理步骤可见性。
- CSS 的 .wui-step--wait 会把标题文字降为 --winery-text-muted，finish/process/error 只改圆形指示器配色。
- 非 .wui-step 的其他兄弟元素不会计入序号，但必须位于同一父级下。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":".wui-steps gap、.wui-step gap、指示器尺寸与描述上边距基数"}
- {"name":"--winery-border","usage":"指示器默认边框与 wait 态边框"}
- {"name":"--winery-text-caption-size","usage":".wui-step__indicator 字号"}
- {"name":"--winery-text-body-weight","usage":"指示器与标题字重"}
- {"name":"--winery-text-muted","usage":"指示器默认文字、wait 标题与描述文字色"}
- {"name":"--winery-success","usage":"finish 指示器边框与背景色"}
- {"name":"--winery-accent-contrast","usage":"finish/process/error 指示器内文字色"}
- {"name":"--winery-accent","usage":"process 指示器边框与背景色"}
- {"name":"--winery-danger","usage":"error 指示器边框与背景色"}
- {"name":"--winery-text","usage":".wui-step__title 默认文字色"}
- {"name":"--winery-text-body-size","usage":".wui-step__title 字号"}
- {"name":"--winery-text-label-size","usage":".wui-step__description 字号"}

### 允许定制

- 只能通过 direction="vertical"、size="small" 与 className 调整布局；未提供 icon、description 插槽或步骤点击事件。
- 组件未定义 --wui-steps-* 局部变量；CSS 中指示器固定 50% 圆形、2px 边框与 4× base-unit 尺寸。
- Steps 根元素只识别 .wui-steps--horizontal / --vertical 两个方向类。

### 禁止做法

- 不要使用默认导入 import Steps from '../components/react/steps.jsx'；没有默认导出。
- 不要给 Step 传 status="" 期望显式空状态；空字符串按假值回退自动推导，需要显式等待请传 "wait"。
- 不要依赖 Steps/Step 提供步骤跳转、禁用步骤或键盘切换能力；源码没有这些交互。
- 不要把 index 当作 React key 之外的数据源持久读取；序号来自 DOM 顺序而非 props，重新排序/条件渲染会改变状态推导。

### 跨平台及环境适配

- 仅 React Web；无 motion 或第三方 UI 依赖。
- Vue 端拆为 components/vue/steps.vue 与 components/vue/step.vue 两个 SFC，默认导出，provide/inject 传递 getter current；两端 status 空字符串均回退自动推导（React 本轮由 ?? 改为 ||）。
- Vue 端仅 onMounted 测量一次并监听 MutationObserver，onBeforeUnmount 断开；React 端在 useLayoutEffect 中测量并清理。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/steps.jsx:1-78",
      "components/css/steps.css:1-58"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Steps 覆盖 E4b 5 条（React 3 + Vue 2）及回归「Steps falls back to derived status when status is empty on both platforms」1 条（两端同时验证）：仅命名导出、序号推导与角色/ARIA、status 覆盖与 rest、MutationObserver 插入重测、Vue 响应式 current 与插槽、status 空串回退。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未在真实浏览器验证流程步骤的视觉间距、长标题换行与窄屏溢出。",
    "MutationObserver 缺失环境下序号不更新，属于源码现状。"
  ]
}
```

<a id="component-timeline"></a>
## Timeline

稳定ID：`component.timeline`

源码：[components/react/timeline.jsx](./source/components/react/timeline.jsx.txt)、[components/css/timeline.css](./source/components/css/timeline.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要按时间顺序展示事件列表（发布记录、活动轨迹、审批流程）。
- 需要 dot 颜色变体 blue / green / red / gray，或自定义 label 文本。
- 需要将 data-*、id、onClick 等原生属性透传到 Timeline 或 TimelineItem 根节点。

### 何时不用

- 需要默认导入 Timeline/TimelineItem 时不要使用：timeline.jsx 只有命名导出。
- 需要横向时间线、时间戳字段、图标节点、连接线样式或可折叠项时不要使用：组件只有垂直布局和 color/label。
- 不要传入 CSS 未定义的颜色名并期望回退：wui-timeline__item--<color> 无匹配样式时圆点保留基础 --winery-accent 背景。

### 所需上下文

- 使用命名导出 import { Timeline, TimelineItem } from '../components/react/timeline.jsx'；无默认导出。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/timeline.css。
- Timeline 根 div role="list"；TimelineItem 根 div role="listitem"，内含 .wui-timeline__dot（aria-hidden="true"）、.wui-timeline__content；label 真值时渲染 .wui-timeline__label，.wui-timeline__body 始终包裹 children。
- TimelineItem 默认 color="blue"；CSS 定义 --blue / --green / --red / --gray 四个圆点颜色。

### 真实导入与路径基准

- {"syntax":"import { Timeline, TimelineItem } from '../components/react/timeline.jsx';","relativeTo":"tests","path":"components/react/timeline.jsx","exportName":"Timeline","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件 Timeline 与 TimelineItem"}
- {"path":"components/css/timeline.css","moduleSpecifier":"../css/timeline.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Timeline exports named only and renders list/listitem with color and label","minimal":true,"scenario":"最小可用：<Timeline><TimelineItem color=\"green\" label=\"5 月\">内容</TimelineItem></Timeline>"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React TimelineItem forwards rest props and omits label when empty","minimal":false,"scenario":"空 label 不渲染 label 节点、children 支持 ReactNode、rest 落根节点"}

### 属性与默认值

- {"name":"Timeline: className","type":"string","default":"\"\"","notes":"追加到根类名末尾。"}
- {"name":"Timeline: children","type":"ReactNode","default":"undefined","notes":"通常为 TimelineItem 列表。"}
- {"name":"Timeline: ...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在根 div，随后应用 className 与 role=\"list\"。"}
- {"name":"TimelineItem: color","type":"string","default":"\"blue\"","notes":"拼接 wui-timeline__item--<color>；CSS 已定义 blue/green/red/gray，其他字符串无对应样式。"}
- {"name":"TimelineItem: label","type":"ReactNode","default":"undefined","notes":"真值时渲染 .wui-timeline__label；空字符串/false 不渲染。"}
- {"name":"TimelineItem: className","type":"string","default":"\"\"","notes":"追加到根类名末尾。"}
- {"name":"TimelineItem: children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-timeline__body 内，body 节点始终存在。"}
- {"name":"TimelineItem: ...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在 item 根 div 上，随后应用 className 与 role=\"listitem\"。"}

### 事件签名

- {"name":"onClick 等原生事件（经 ...rest）","signature":"(event: React.MouseEvent<HTMLDivElement>) => void","notes":"透传到 Timeline 或 TimelineItem 根 div；组件不声明自定义事件。"}

### 插槽

- {"name":"Timeline children","notes":"时间线条目列表。"}
- {"name":"TimelineItem children","notes":"时间线正文，渲染在 .wui-timeline__body 中（无 children 时 body 仍渲染为空 div）。"}

### 状态契约

- 两个组件均无内部状态；color/label 仅决定类名与条件渲染。
- dot 固定 aria-hidden="true"，其背景由 --winery-accent（默认及 blue）、--winery-success（green）、--winery-danger（red）、--winery-text-muted（gray）控制。
- .wui-timeline__item 通过 ::before 绘制竖线，:last-child 隐藏 padding-bottom 与 ::before；组件未提供隐藏连接线与自定义线色 API。

### 组合约束

- 与 Card、Tabs、Descriptions 组合展示操作记录或版本历史。
- TimelineItem 内可放置任意 ReactNode；若需自定义时间戳样式可放在 children 中。
- 因连接线来自 ::before 且依赖 item 的 padding-bottom，自定义 item 间距需通过外层 CSS 覆盖。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"item gap/padding-bottom、连接线与圆点尺寸、label 下边距基数"}
- {"name":"--winery-border","usage":"时间线连接线背景色"}
- {"name":"--winery-accent","usage":"圆点默认与 blue 背景色"}
- {"name":"--winery-success","usage":"green 圆点背景色"}
- {"name":"--winery-danger","usage":"red 圆点背景色"}
- {"name":"--winery-text-muted","usage":"gray 圆点背景色"}
- {"name":"--winery-text-body-weight","usage":"label 字重"}
- {"name":"--winery-text","usage":"label 文字色"}
- {"name":"--winery-text-body-size","usage":"label 字号"}
- {"name":"--winery-text-secondary","usage":"body 文字色"}
- {"name":"--winery-text-label-size","usage":"body 字号"}

### 允许定制

- 通过 color 字符串追加修饰类，通过 className / ...rest 扩展；没有自定义 dot 插槽或图标 prop。
- 组件未定义 --wui-timeline-* 局部变量。
- CSS 中只有 blue/green/red/gray 四个颜色修饰类，其他 color 会落回 .wui-timeline__dot 的 --winery-accent 基础背景。

### 禁止做法

- 不要使用默认导入 import Timeline from '../components/react/timeline.jsx'；没有默认导出。
- 不要传未定义的颜色名期望自动配色；只会生成无样式的修饰类并显示默认蓝色。
- 不要依赖 TimelineItem 在无 children 时省略 body：源码始终渲染 .wui-timeline__body。
- 不要把 Timeline 用作可交互列表（源码没有选中、展开或键盘事件）。

### 跨平台及环境适配

- 仅 React Web；无 motion 或其他运行时依赖。
- Vue 端拆为 components/vue/timeline.vue 与 components/vue/timeline-item.vue 两个 SFC，默认导出，均通过 v-bind="$attrs" 透传属性且各自引入 timeline.css（重复引入为无害副作用）。
- Vue TimelineItem 的 label prop 声明为 String；React label 可传 ReactNode。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/timeline.jsx:1-30",
      "components/css/timeline.css:1-47"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx",
    "scope": "E4b 全批 46 条用例；Timeline 覆盖 3 条（React 2 + Vue 1）：仅命名导出、list/listitem 角色、color/label/children/...rest 与 Vue 插槽/attrs 合并。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未验证真实浏览器中的连接线对齐与多行正文换行。",
    "Vue 与 React 对 label 的节点类型支持不同（Vue 仅 String），保持源码原样记录。"
  ]
}
```

<a id="component-upload"></a>
## Upload

稳定ID：`component.upload`

源码：[components/react/upload.jsx](./source/components/react/upload.jsx.txt)、[components/css/upload.css](./source/components/css/upload.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在表单或页面中接收本地文件（点击选择或拖拽）并展示已选文件列表。
- 需要按扩展名（.png）、MIME 通配（image/*）或精确 MIME 类型过滤文件。
- 需要在 onUpload / onRemove 中由父级接管后续上传逻辑，或需要自定义拖拽区内容。

### 何时不用

- 需要默认导入 Upload 时不要使用：upload.jsx 只有命名导出 export function Upload。
- 需要受控文件列表、进度条、上传失败重试、拖拽目录、大小限制提示或 error 提示时不要使用：组件无这些能力，列表只存在内部 state。
- 不要在 disabled 状态下依赖 input change 重置 value 或触发 onUpload：onChange 直接 return，input.value 保持原样。
- 需要拖拽区完全不是按钮语义时不要使用：源码固定 role="button"、tabIndex 与 aria-disabled。

### 所需上下文

- 使用命名导出 import { Upload } from '../components/react/upload.jsx'；无默认导出。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/upload.css。
- 组件内部维护 files 与 dragging 两个 state；没有 value/defaultValue/onChange 受控协议。
- accept 匹配规则：以 . 开头按文件 name 小写后缀匹配；以 /* 结尾按 MIME 前缀匹配（rule.slice(0, -1)）；其余要求 file.type 小写完全相等；多个规则逗号分隔并去除空白。
- 文件大小显示 formatFileSize：非有限数或负数返回空字符串；<1024 显示 N B；否则逐级 KB/MB/GB/TB 并保留一位小数（Math.round(value * 10) / 10）。
- 拖拽区根节点 role="button"，tabIndex 为 disabled ? -1 : 0，aria-disabled 仅 disabled 时输出；点击或 Enter/Space 触发隐藏 input.click()（disabled 时 openPicker 直接返回）。
- onDrop 使用 event.dataTransfer?.files；addFiles(list) 对空 list 直接 return。hidden input 的 onChange 在 disabled 时直接 return（不重置 value、不触发 onUpload），否则 addFiles(event.target.files) 后重置 event.target.value = ""。

### 真实导入与路径基准

- {"syntax":"import { Upload } from '../components/react/upload.jsx';","relativeTo":"tests","path":"components/react/upload.jsx","exportName":"Upload","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useRef/useState 与拖拽/键盘事件处理"}
- {"path":"components/css/upload.css","moduleSpecifier":"../css/upload.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Upload has no default export and renders dropzone, hint, and hidden input","minimal":true,"scenario":"最小可用：<Upload /> 默认提示与隐藏 file input"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Upload filters accept rules, appends or replaces files, formats sizes, and removes files","minimal":false,"scenario":"accept=\".png,image/*\"、multiple 追加 vs 单文件替换、大小格式化与移除回调"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Upload disabled state blocks picker and drop while drag adds dragging class","minimal":false,"scenario":"disabled 阻断点击/键盘/拖拽，启用态 dragover 加 --dragging、drop 加文件并移除类"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Upload keyboard Enter/Space opens picker and custom children replace hint","minimal":false,"scenario":"Enter/Space preventDefault 并触发 input.click；children 替换默认 hint span"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Upload tolerates missing dataTransfer and keeps disabled input reset consistent","minimal":false,"scenario":"回归：drop 事件 dataTransfer 为 null 不报错且不触发 onUpload；disabled 时 input change 直接 return，不重置 input.value（React 与 Vue）。"}

### 属性与默认值

- {"name":"accept","type":"string","default":"undefined","notes":"传给 input 的 accept 属性，同时用于 matchesAccept 过滤；规则见 requiredContext。"}
- {"name":"multiple","type":"boolean","default":"false","notes":"false 时每次接受的 files 替换内部列表；true 时追加。input 的 multiple 属性同步。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"根加 wui-upload--disabled、dropzone tabIndex=-1 与 aria-disabled=\"true\"、input disabled；点击/键盘/drop/change 不添加文件，disabled 下 onChange 直接 return（不重置 input.value）。"}
- {"name":"onUpload","type":"(accepted: File[]) => void","default":"undefined","notes":"仅在至少有一个文件通过 accept 过滤时调用，参数为本次接受的文件数组。"}
- {"name":"onRemove","type":"(file: File) => void","default":"undefined","notes":"点击列表移除按钮时调用，参数为被移除的原始文件对象；列表用引用相等过滤。"}
- {"name":"hint","type":"string","default":"\"点击或拖拽文件到此处上传\"","notes":"未提供 children 时渲染 <span className=\"wui-upload__hint\">{hint}</span>。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根类名末尾。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"作为 dropzone 内容替换默认 hint span；使用 children || hint 判断，children 为假值时仍回退 hint。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在根 div 上；不会传给内部 dropzone 或 input。"}

### 事件签名

- {"name":"onUpload","signature":"(accepted: File[]) => void","notes":"通过 input change 或 drop 添加文件后调用；若 accepted 为空数组则不调用。"}
- {"name":"onRemove","signature":"(file: File) => void","notes":"点击移除按钮时调用，不传索引或事件；组件只从内部 state 过滤该对象引用。"}
- {"name":"onClick / onKeyDown / onDragOver / onDragLeave / onDrop（内部）","signature":"React 合成事件","notes":"内部 dropzone 自行处理；外部传入的 onClick 等经 ...rest 落根 div，不会覆盖内部 dropzone 处理函数。"}

### 插槽

- {"name":"children","notes":"自定义拖拽区内容；未提供时显示内置 hint span。"}

### 状态契约

- 内部 state：files 初始 []、dragging 初始 false；没有受控 value 或外部重置 API。
- addFiles(list)：list 为空/falsy 直接 return；否则 Array.from(list) 按 accept 过滤为 accepted；accepted 为空直接 return（不清空已有列表、不调用 onUpload）；multiple 为 true 追加到已有列表，否则替换；随后调用 onUpload?.(accepted)。
- removeFile(file)：以引用相等 item !== file 过滤列表并调用 onRemove?.(file)；重复添加同名文件会产生不同对象，移除只影响被点击对象。
- 拖拽：onDragOver 总是 preventDefault，未 disabled 时 setDragging(true)；onDragLeave setDragging(false)；onDrop preventDefault、setDragging(false)，disabled 时直接返回，否则 addFiles(event.dataTransfer?.files)（dataTransfer 缺失为 undefined，addFiles 直接 return）。
- 隐藏 input 的 onChange：disabled 时直接 return（不读取文件、不重置 value）；未 disabled 时 addFiles(event.target.files)，随后把 event.target.value 置为 ""。
- 文件列表仅在 files.length > 0 时渲染 ul.wui-upload__list；列表项 key 为 file.name + "-" + index；file.size 非 undefined/null 时渲染大小 span。

### 组合约束

- 常放在表单中由父级读取 onUpload 的文件数组后执行上传；组件本身不发起网络请求。
- 可与 Button、Card、Modal 组合；在 Modal 中需注意内部固定文件列表与真实表单提交流程由父级同步。
- CSS 的 dropzone 使用 2px 虚线 --winery-border、圆角 --winery-radius-card；disabled 时整体 opacity 0.5。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根 gap、dropzone padding、列表 gap/padding、移除按钮尺寸与文字间距基数"}
- {"name":"--winery-border","usage":"dropzone 虚线边框与 disabled hover 边框"}
- {"name":"--winery-radius-card","usage":"dropzone 圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"dropzone 边框与背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"dropzone 过渡缓动"}
- {"name":"--winery-accent","usage":"dropzone hover/dragging 边框色"}
- {"name":"--winery-surface-alt","usage":"dropzone hover/dragging 背景与文件项背景"}
- {"name":"--winery-focus","usage":"dropzone 与移除按钮 focus-visible 轮廓"}
- {"name":"--winery-text-muted","usage":"hint、文件大小与移除按钮文字色"}
- {"name":"--winery-text-body-size","usage":"hint 与移除按钮字号"}
- {"name":"--winery-radius-control","usage":"文件项与移除按钮圆角"}
- {"name":"--winery-text-label-size","usage":"文件项字号"}
- {"name":"--winery-text","usage":"文件项文字色"}
- {"name":"--winery-danger","usage":"移除按钮 hover 文字色"}

### 允许定制

- 可通过 children 完全替换拖拽区内容，通过 className / ...rest 扩展根节点；不能替换文件列表项结构。
- 组件未定义 --wui-upload-* 局部变量；prefers-reduced-motion 下 dropzone transition: none。
- accept 过滤为纯前端名称/MIME 匹配，不做文件内容检查与大小校验。

### 禁止做法

- 不要使用默认导入 import Upload from '../components/react/upload.jsx'；本文件只有命名导出。
- 不要给 Upload 传 value、defaultValue 或 files 并期望控制内部列表；源码没有这些 props。
- 不要假设上传失败或被拒绝的文件会显示错误信息；不匹配 accept 的文件被静默忽略且不触发 onUpload。
- 不要在 disabled 状态下依赖 input onChange 重置 value 或触发 onUpload：React 版 onChange 在 disabled 时直接 return（与 Vue 版一致）。
- 不要在 children 中传 0/空字符串并期望显示自定义内容；children || hint 会回退到默认 hint。

### 跨平台及环境适配

- 仅 React Web；无 motion 或上传库依赖。
- Vue 端 components/vue/upload.vue 默认导出 SFC，提供 upload/remove emits；accept 默认值为空字符串（模板会渲染 accept="" 属性），React 未传 accept 时不渲染该属性。
- Vue 默认 hint 直接作为 <slot>{{ hint }}</slot> 文本渲染在 dropzone 内，没有 React 的 .wui-upload__hint 包装 span；Vue 的 onChange/onDrop 在 disabled 时直接 return，不重置 input.value（React 修复后一致）；两端 drop 均对 dataTransfer 缺失做空值保护。
- Vue 通过 v-bind="$attrs" 将 class/style/id/data-* 透传到根 div，并额外支持 className prop。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/upload.jsx:1-122",
      "components/css/upload.css:1-87"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Upload 覆盖 E4b 6 条（React 4 + Vue 2）及回归「Upload tolerates missing dataTransfer and keeps disabled input reset consistent」1 条（两端同时验证）：无默认导出、默认结构、accept 规则与追加/替换、大小格式化、移除引用、disabled/拖拽/键盘、children 替换、dataTransfer 缺失保护与 disabled input value 不重置、Vue emits/插槽/attrs。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未验证真实浏览器选择文件对话框、拖拽 FileList 与触摸设备行为。",
    "未验证真实上传网络请求与进度（源码无此功能）。",
    "Vue 默认 hint 无 .wui-upload__hint 包装、accept 默认空串导致模板渲染 accept=\"\" 等平台差异保持源码原样记录。"
  ]
}
```

<a id="component-date-picker"></a>
## DatePicker

稳定ID：`component.date-picker`

源码：[components/react/date-picker.jsx](./source/components/react/date-picker.jsx.txt)、[components/css/date-picker.css](./source/components/css/date-picker.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要选择单个日期（DatePicker）或起止日期区间（RangePicker），并支持只读输入框点击弹出日历。
- 需要禁用某些日期（disabledDate）、快捷预设（presets）、自定义 YYYY/MM/DD 排列格式或 allowClear 清除。
- 需要键盘方向键/PageUp/PageDown/Home/End 在日历网格移动焦点，以及年/月/日视图切换。

### 何时不用

- 需要可编辑文本输入日期、时间选择、月份范围、多选日期或日期禁用的国际化文案时不要使用：输入框固定 readOnly，仅支持 YYYY/MM/DD token 替换。
- 需要点击相邻月份日期不改变当前月份视图时不要使用：other-month 日期按钮可点击并会选中对应日期。
- 需要受控且父级不更新时阻止面板关闭或选区即时回滚时不要使用：单选/范围选择完成后组件自行关闭面板，未受控内部值独立变化。
- 范围选择中需要点击任意顺序都先保持待选不提交时注意：若已有 pending 结束日期且新开始日期早于等于它，会立即提交；未设置结束日期时第一次点击开始只更新 pending 并切换到结束字段。

### 所需上下文

- React 命名导出 { DatePicker, RangePicker } 且默认导出 DatePicker；不存在命名导出默认 RangePicker 的默认导入。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/date-picker.css。
- React DatePicker onChange(date, formattedString)；RangePicker onChange(datesArray, formattedStringsArray)；未传 value 时非受控使用内部 inner（DatePicker 初值 defaultValue=null；RangePicker defaultValue=[null,null]）。
- 日期运算全部使用本地时区 new Date(year, month, day)；日历固定渲染 42 个格子（6 行 × 7 列），含前后月份补位日期。
- 面板为 role="dialog" aria-label="日期选择器"/"日期范围选择器" aria-modal="false"；输入框 readOnly、aria-haspopup="dialog"、aria-expanded、aria-controls 指向面板 id。
- 清除逻辑返回 null（DatePicker）或 [null, null]（RangePicker），格式化文本对应 "" 或 ["", ""]；今天按钮受 disabledDate(today) 禁用。
- React 内部 id：DatePicker 输入 id = id ?? `wui-date-picker-${useId()}`；RangePicker 起始输入 id = id ?? `wui-range-picker-${useId()}`、结束输入 `${inputId}-end`；面板/标题 id 分别为 `${inputId}-panel` / `${inputId}-header`。

### 真实导入与路径基准

- {"syntax":"import { DatePicker, RangePicker } from '../components/react/date-picker.jsx';","relativeTo":"tests","path":"components/react/date-picker.jsx","exportName":"DatePicker","kind":"named"}
- {"syntax":"import DatePicker from '../components/react/date-picker.jsx';","relativeTo":"tests","path":"components/react/date-picker.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useEffect/useId/useMemo/useRef/useCallback 与日历计算"}
- {"path":"components/css/date-picker.css","moduleSpecifier":"../css/date-picker.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React DatePicker exports default and RangePicker, opens panel, selects day, and emits date plus formatted text","minimal":true,"scenario":"最小可用：<DatePicker defaultValue={new Date(2026,4,15)} onChange={...} /> 点击输入框打开面板并选日"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React DatePicker controlled value does not self-update, supports format, disabledDate, and clear","minimal":false,"scenario":"受控 value、YYYY/MM/DD、disabledDate 禁用 10 日、清除返回 null/\",\" 与 value=null 占位态"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React DatePicker keyboard navigation, view switching, presets, Escape, and outside close","minimal":false,"scenario":"presets、年/月/日视图切换、方向键/PageDown 网格移动、Escape 聚焦输入框与外点关闭"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React RangePicker selects range across two clicks, normalizes reversed order, and clears","minimal":false,"scenario":"最小 RangePicker：pending 开始、反向选择自动排序、日期数组与格式化数组回调及清除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React RangePicker presets, today, pending start classes, and Escape close","minimal":false,"scenario":"RangePicker 预设、今天、清除与 Escape 关闭"}

### 属性与默认值

- {"name":"DatePicker: value","type":"Date | null | undefined","default":"undefined","notes":"不等于 undefined 时视为受控；null 表示无选中。受控时自定义选择不会写回显示值，但会调用 onChange。"}
- {"name":"DatePicker: defaultValue","type":"Date | null","default":"null","notes":"非受控初值；同时作为初始 viewDate/focusedDate（未提供 value 时）。"}
- {"name":"DatePicker: onChange","type":"(date: Date | null, formatted: string) => void","default":"undefined","notes":"选择日期/今天/预设/清除时调用；清除时 date=null、formatted=\"\"。"}
- {"name":"DatePicker: placeholder","type":"string","default":"\"选择日期\"","notes":"透传给输入框。"}
- {"name":"DatePicker: disabled","type":"boolean","default":"false","notes":"禁用输入框、阻止点击/键盘打开面板、隐藏清除按钮且不渲染面板。"}
- {"name":"DatePicker: disabledDate","type":"(date: Date) => boolean","default":"undefined","notes":"日期格子 disabled 属性、--disabled 类与 今天按钮 disabled 判断来源；预设按钮不检查。"}
- {"name":"DatePicker: presets","type":"Array<{ label: ReactNode; value: () => Date | null }>","default":"undefined","notes":"面板左侧快捷按钮；点击调用 selectDate(preset.value())，label 原样作为按钮文本。"}
- {"name":"DatePicker: format","type":"string","default":"\"YYYY-MM-DD\"","notes":"仅替换 YYYY/MM/DD 三个 token；输入显示与日期格子 aria-label 使用该格式。"}
- {"name":"DatePicker: allowClear","type":"boolean","default":"true","notes":"为 true 且存在 selected 且未 disabled 时在输入框右侧渲染清除按钮 aria-label=\"清除日期\"。"}
- {"name":"DatePicker: className","type":"string","default":"\"\"","notes":"追加到根 div 类名末尾。"}
- {"name":"DatePicker: id","type":"string","default":"undefined","notes":"覆盖输入框 id 及派生 panel/header id。"}
- {"name":"DatePicker: ...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在根 <div ref={rootRef}> 上。"}
- {"name":"RangePicker: value","type":"[Date | null, Date | null] | undefined","default":"undefined","notes":"不等于 undefined 时受控；数组元素为 null 表示该端未选。"}
- {"name":"RangePicker: defaultValue","type":"[Date | null, Date | null]","default":"[null, null]","notes":"非受控初值；同时初始化 pending、viewDate、focusedDate。"}
- {"name":"RangePicker: onChange","type":"(dates: [Date | null, Date | null], formatted: [string, string]) => void","default":"undefined","notes":"开始/结束都确定、今天、预设或清除时调用。"}
- {"name":"RangePicker: placeholder","type":"[string, string]","default":"[\"开始日期\", \"结束日期\"]","notes":"分别赋给起始/结束输入框。"}
- {"name":"RangePicker: disabled","type":"boolean","default":"false","notes":"同 DatePicker；同时作用于两个输入框。"}
- {"name":"RangePicker: disabledDate","type":"(date: Date) => boolean","default":"undefined","notes":"日期格子与 今天按钮禁用；预设与清除不受限。"}
- {"name":"RangePicker: presets","type":"Array<{ label: ReactNode; value: () => [Date, Date] }>","default":"undefined","notes":"点击 applyPreset 将 pending 设为 [start, end] 并立即提交关闭。"}
- {"name":"RangePicker: format","type":"string","default":"\"YYYY-MM-DD\"","notes":"格式化两个输入框值、格子 aria-label 与 onChange 第二参数。"}
- {"name":"RangePicker: allowClear","type":"boolean","default":"true","notes":"为 true 且 pending[0] 存在且未 disabled 时渲染清除按钮 aria-label=\"清除日期范围\"。"}
- {"name":"RangePicker: className","type":"string","default":"\"\"","notes":"追加到根类名；根固定含 wui-date-picker wui-date-picker--range。"}
- {"name":"RangePicker: id","type":"string","default":"undefined","notes":"起始输入框 id；结束输入框为 `${id}-end`。"}
- {"name":"RangePicker: ...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在根 <div ref={rootRef}> 上。"}

### 事件签名

- {"name":"DatePicker onChange","signature":"(date: Date | null, formatted: string) => void","notes":"React 独有两个参数；选择日/今天/预设/清除触发。"}
- {"name":"RangePicker onChange","signature":"(dates: [Date | null, Date | null], formatted: [string, string]) => void","notes":"React 独有两个参数；范围确定、今天、预设、清除触发。"}
- {"name":"onClick / onKeyDown / onMouseDown 等（内部）","signature":"原生/合成事件","notes":"输入框点击切换/打开面板，ArrowDown/Enter/Space 打开；document mousedown 点击外部关闭、Escape 关闭并把焦点还给输入框/起始输入框。"}

### 插槽

- {"name":"（无插槽）","notes":"面板内容完全由固定结构与 props 生成；presets 仅支持 label 字段，不支持自定义面板插槽。"}

### 状态契约

- DatePicker：controlled = value !== undefined；selected = controlled ? value : inner。内部 inner 初值 defaultValue；commit(date) 在非受控时 setInner(date)，并调用 onChange?.(date, formatDate(date, format))。
- DatePicker：open 由输入框点击切换、键盘 ArrowDown/Enter/Space 打开、选择/清除/预设/外部 mousedown/Escape 关闭；view 初始 "day"，选择后重置 "day"。
- DatePicker：value/selected 变化时 effect 把 viewDate/focusedDate 同步到新值；值变为 null 时 effect 直接 return，不清空 viewDate。初始 viewDate 优先 defaultValue 而非受控 value，受控 value 依赖挂载后 effect 更新。
- DatePicker：Keyboard 网格 onKeyDown 挂在 .wui-date-picker__days：ArrowLeft/Right ±1 天、ArrowUp/Down ±7 天、Home/End 月初/月末、PageUp/PageDown ±1 月（shiftKey 时 ±12 月），跨月时同步 viewDate。
- DatePicker：today 为挂载时 useMemo 计算的 startOfDay(new Date())，组件存活期间不随时间跨日更新；footer 今天按钮 disabled 由 disabledDate(today) 决定。
- DatePicker：视图切换按钮 aria-pressed 标识当前视图；年视图显示当前年 ±5/+6 共 12 个年份，月视图显示 1月..12月；点击年/月仅切换 view 与 viewDate，不提交值。
- RangePicker：controlled = value !== undefined；current = controlled ? value : inner；pending 初始化为 defaultValue 两端或 null，并在 currentKey（两端 dayKey 拼接）变化时重新同步 pending、将 viewDate/focusedDate 指向 current[0]。
- RangePicker：activeField 初始 "start"；点击/键盘聚焦输入框会更新 activeField 并切换/打开面板（React 任意 keydown 进入 focusField 非特殊键分支也会切换开放态；仅 ArrowDown/Enter/Space 走打开分支）。
- RangePicker：选日开始分支若已有 pending[1] 且 pending[1] >= date 则保留该结束并立即 commit，否则仅 setPending([date, null])、把 activeField 切到 "end" 并保持面板打开；选日结束分支按 min/max 规范化为 [start, end] 后 commit、关闭并重置 view="day"。
- RangePicker：range 格子类：pending[0] 同时得到 --selected 与 --range-start，pending[1] 得到 --range-end，严格位于两者之间的日期得到 --in-range；aria-selected 为 isSelected || isRangeStart || isRangeEnd。
- 清除/今天/预设：DatePicker 清除 commit(null)；RangePicker 清除 commit([null,null])、今天 commit([today,today])、预设 commit([start,end])；均关闭面板。disabledDate 为 true 的今天按钮禁用。
- 外部关闭监听仅在 open 时挂 document mousedown/keydown（React useOutsideClose），Escape 关闭并 inputRef.focus()；组件卸载移除监听。

### 组合约束

- 可与 Form、Card、Modal 组合；注意面板为 position:absolute 且 z-index:100，放在 overflow:hidden 容器中可能被裁剪。
- 范围选择固定为单面板（CSS 支持 .wui-date-picker__panel--range 与日历 flex:1，但未实现左右双月面板）。
- 预设按钮渲染在面板内且不检查 disabledDate；若今天被禁用，今天按钮有 disabled 属性但清除/预设仍可用。
- 输入框样式固定 min-height 5.5×base-unit；清除按钮绝对定位在右侧，可能与输入框文字重叠，需要预留空间。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"输入框高度/内边距、面板 padding、日历间距、按钮尺寸与 footer 边距基数"}
- {"name":"--winery-border","usage":"输入框/面板/按钮边框、footer 分隔线、presets 右边框"}
- {"name":"--winery-radius-input","usage":"输入框圆角"}
- {"name":"--winery-surface","usage":"输入框、面板与搜索/颜色等背景色"}
- {"name":"--winery-text","usage":"输入框、标题、日期与月年按钮文字色"}
- {"name":"--winery-font-body","usage":"输入框字体族"}
- {"name":"--winery-text-body-size","usage":"输入框、标题、日期与月份按钮字号"}
- {"name":"--winery-focus","usage":"输入框、按钮、日期格子 focus-visible 轮廓"}
- {"name":"--winery-text-muted","usage":"placeholder、星期、other-month、清除按钮与分隔符颜色"}
- {"name":"--winery-radius-control","usage":"按钮、日期格子、视图按钮与预设按钮圆角"}
- {"name":"--winery-radius-card","usage":"面板圆角"}
- {"name":"--winery-shadow-overlay","usage":"面板阴影"}
- {"name":"--winery-text-secondary","usage":"视图按钮/头部按钮/预设文字色"}
- {"name":"--winery-text-caption-size","usage":"视图按钮字号"}
- {"name":"--winery-motion-feedback-duration","usage":"视图按钮与日期格子过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"过渡缓动"}
- {"name":"--winery-surface-alt","usage":"hover 背景与范围中间日期背景"}
- {"name":"--winery-accent","usage":"选中/范围端点背景、今天边框、视图激活与 footer 按钮文字色"}
- {"name":"--winery-text-label-size","usage":"星期与 footer/预设按钮字号"}
- {"name":"--winery-accent-contrast","usage":"选中/范围端点日期文字色与月年选中文字色"}

### 允许定制

- 通过 format 支持 YYYY/MM/DD 的任意顺序或分隔符拼接；仅这三个 token 会被替换，其他字符原样保留。
- 通过 disabledDate、presets、allowClear、placeholder、className 与 ...rest 定制；没有自定义单元格/面板插槽。
- 组件未定义 --wui-date-picker-* 局部变量；CSS 中清除按钮 font-size:14px、头部按钮 16px、面板 min-width:280px / 范围 320px 为固定值。
- prefers-reduced-motion 下视图按钮与日期格子 transition: none。

### 禁止做法

- 不要使用 import RangePicker from '../components/react/date-picker.jsx'；默认导出是 DatePicker，RangePicker 只能命名导入。
- 不要传可编辑日期字符串并期望输入框可键入：输入框固定 readOnly，值完全来自 Date 对象与 format。
- 不要期望 format 支持 YY、M、D、HH 等 token：源码只替换 YYYY/MM/DD。
- 不要在受控 value 场景中假设选择后面板保持打开或输入框自动更新：组件会关闭面板，显示值需父级更新 value。
- 不要依赖 React RangePicker 在其他按键（如 Tab）不切换面板：其 keydown 处理对非 ArrowDown/Enter/Space 会走 toggle/打开分支；Vue 版本仅处理 ArrowDown/Enter/Space。
- 不要依赖禁用日期在预设中失效：presets 不经过 disabledDate 校验。

### 跨平台及环境适配

- 仅 React Web；无第三方日期库依赖，全部日历逻辑内置。
- Vue 端拆分为 components/vue/date-picker.vue 与 components/vue/range-picker.vue，默认导出；事件为 update:modelValue 与 change，且仅传 Date 或 [Date, Date]（不附加格式化字符串第二参数）。
- Vue DatePicker 初始 viewDate/focusedDate 优先 modelValue；React 初始用 defaultValue 并由 effect 在挂载后同步 value，首帧可能显示今天再跳到受控值。
- Vue `today` 为无依赖 computed，首次求值后缓存，比 React useMemo 同样不会跨日更新（两者都需宿主刷新页面/改 key 重新挂载）。
- Vue RangePicker 结束输入 id 为 `${inputId}-end`，id prop 默认使用 Vue useId（wui-range-picker-<id>）；模板中使用 pending[0] 的月年选中判断由 monthSelected 短路保护。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/date-picker.jsx:1-627",
      "components/css/date-picker.css:1-246"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx",
    "scope": "E4b 全批 46 条用例；DatePicker/RangePicker 覆盖 9 条（React 5 + Vue 3）：默认/命名导出、面板选择回调参数、受控不自动更新、format/disabledDate/clear、键盘网格与视图切换、presets/今天/Escape/外点关闭、Range 两击规范化与反转排序、Vue 事件参数与日期列表/控制台。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未在真实浏览器验证弹层定位、滚动容器裁剪、触屏点选与读屏对 grid/gridcell 的播报。",
    "React RangePicker 非特殊键 keydown 切换面板、today 跨日缓存与 Vue 事件仅单参数等源码行为已记录，未修改源码。",
    "未验证 42 格补位日期在真实时区切换/夏令时下的表现与 PageUp/PageDown 跨年边界。"
  ]
}
```

<a id="component-anchor"></a>
## Anchor

稳定ID：`component.anchor`

源码：[components/react/anchor.jsx](./source/components/react/anchor.jsx.txt)、[components/css/anchor.css](./source/components/css/anchor.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在长页面侧边或顶部生成目录锚点并随滚动高亮当前章节。
- 需要点击锚点平滑滚动到目标元素并设置 scrollMarginTop 偏移（targetOffset）。
- 需要 items 二级子链接、横向目录或 affix 吸顶/offsetTop 定位。

### 何时不用

- 需要超过两级的锚点层级时不要使用：item.children 仅渲染一层，flattenItems 也只展开一层子项。
- 需要浏览器默认 hash 跳转或自定义跳转时注意：handleClick 总是先 event.preventDefault() 再调用 onClick 并使用 scrollIntoView，URL hash 不会变化。
- 不要把 container 选择器未命中当作错误：getScrollContainer 返回 null 时回退 window。
- 需要滚动高亮严格只匹配父项时注意：flattenItems 依次遍历父项与子项，多个条件命中时后遍历的子项会覆盖父项。

### 所需上下文

- React 使用命名导出 { Anchor } 或默认导出（两者为同一组件）；应用入口加载 tokens/dist/wineryui.css，组件自动引入 ../css/anchor.css。
- items 每项结构：{ key, title, href?, children? }；链接地址 = item.href || `#${item.key}`；目标元素 id 由 resolveTargetId 取 href 去掉开头 # 或回退 item.key。
- 根节点 <nav {...rest} className="wui-anchor wui-anchor--<direction> [wui-anchor--affix]" role="navigation" aria-label="页面锚点导航">；rest 展开后再写 role/aria-label/className，因此 rest 中同名项被覆盖（className prop 追加到末尾）。
- affix=true 时根加 wui-anchor--affix，并用内联 style 合并 { ...style, top: offsetTop + "px" }；非 affix 时仅透传 style。
- 指示器 <div className="wui-anchor__indicator" style={indicatorStyle} aria-hidden="true" /> 位于 nav 内；activeKey 初始为 items[0]?.key ?? ""。
- getScrollContainer 在 container 为 function/string/对象时解析，空值或解析未命中（如 querySelector 返回 null）回退 window；computeActiveKey 通过 flattenItems 遍历顶层与一层 children。

### 真实导入与路径基准

- {"syntax":"import { Anchor } from '../components/react/anchor.jsx';","relativeTo":"tests","path":"components/react/anchor.jsx","exportName":"Anchor","kind":"named"}
- {"syntax":"import Anchor from '../components/react/anchor.jsx';","relativeTo":"tests","path":"components/react/anchor.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useRef/useEffect/useCallback 与 requestAnimationFrame 节流"}
- {"path":"components/css/anchor.css","moduleSpecifier":"../css/anchor.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Anchor exports default and named, renders nav entries/sublinks, and forwards rest and className","minimal":true,"scenario":"最小可用：<Anchor items={[{key:'intro',title:'介绍'}]} /> 与经典目录结构"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Anchor click emits item/event, scrolls target with offset margin, and updates active link","minimal":false,"scenario":"点击子链接调用 onClick(item, event)、设置 scrollMarginTop、scrollIntoView 并更新激活链接"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Anchor computes active key from scroll container and getCurrentAnchor with rAF and indicator styles","minimal":false,"scenario":"container 滚动阈值计算、getCurrentAnchor 覆盖、纵向/横向指示器 style 数值测量"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Anchor affix applies top style and horizontal direction uses left/width indicator","minimal":false,"scenario":"affix + offsetTop + 横向 indicator 测量"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Anchor prevents default, falls back when container misses, scans nested items, and keeps role/aria on Vue","minimal":false,"scenario":"回归：点击先 preventDefault、container 选择器未命中回退 window、flattenItems 扫描嵌套子项参与高亮、外部 role/aria-label 不覆盖默认值（两端断言）。"}

### 属性与默认值

- {"name":"items","type":"Array<{ key: string; title: ReactNode; href?: string; children?: Array<{ key: string; title: ReactNode; href?: string }> }>","default":"[]","notes":"顶层与子项 key 用于 ref 映射与 activeKey；重复 key 会相互覆盖 ref；children 仅展开一层参与渲染与 scrollspy。"}
- {"name":"direction","type":"string","default":"\"vertical\"","notes":"拼接 wui-anchor--<direction>；CSS 定义 vertical 行为与 horizontal 布局/指示器方向。"}
- {"name":"affix","type":"boolean","default":"false","notes":"为 true 时加 wui-anchor--affix 并把内联 top 设为 offsetTop px；CSS sticky top 默认 2×base-unit 会被内联 top 覆盖。"}
- {"name":"offsetTop","type":"number","default":"0","notes":"affix 时作为内联 top px；与 targetOffset 不同，不影响滚动目标位置。"}
- {"name":"targetOffset","type":"number","default":"0","notes":"滚动激活判定阈值偏移，并在点击时为目标元素设置 style.scrollMarginTop = `${targetOffset}px`。"}
- {"name":"bounds","type":"number","default":"5","notes":"scrollspy 判定 elementTop - targetOffset <= scrollTop + bounds 的容差。"}
- {"name":"container","type":"string | HTMLElement | (() => Window | HTMLElement) | null","default":"undefined","notes":"自定义滚动容器；function 直接调用、string 走 document.querySelector、对象直接用、空值或未命中回退 window。"}
- {"name":"getCurrentAnchor","type":"() => string | undefined | null","default":"undefined","notes":"返回非 null/undefined 时直接作为 activeKey，否则走滚动计算。"}
- {"name":"onClick","type":"(item, event: React.MouseEvent<HTMLAnchorElement>) => void","default":"undefined","notes":"点击任意链接（含子链接）时先 event.preventDefault()，再调用 onClick(item, event)，随后执行滚动与 activeKey 更新。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 nav 类名末尾。"}
- {"name":"style","type":"React.CSSProperties","default":"undefined","notes":"与 affix top 合并；affix 会插入 top 字段（style 在组件内单独解构而非 ...rest）。"}
- {"name":"...rest","type":"原生 nav 属性与事件","default":"未提供","notes":"展开在 nav 上，随后 role/aria-label/className/style 显式应用覆盖同名项。"}

### 事件签名

- {"name":"onClick","signature":"(item, event: React.MouseEvent<HTMLAnchorElement>) => void","notes":"组件自定义回调，参数为被点击的 item/child 对象与 React 合成事件；组件在调用前已执行 event.preventDefault()，不会发生默认 hash 跳转。"}
- {"name":"scroll / resize（内部）","signature":"原生事件监听","notes":"滚动容器（默认 window，container 解析失败回退 window）上监听 scroll passive，window 上监听 resize，均用 requestAnimationFrame 合并；卸载时移除并取消未执行 rAF。"}

### 插槽

- {"name":"（无插槽）","notes":"导航内容完全由 items 数组渲染，仅支持 title 与一层 children；不支持 children ReactNode 插槽。"}

### 状态契约

- activeKey 初始 items[0]?.key ?? ""；indicatorStyle 初始 {}，首次 rAF sync 后根据当前激活链接测量设置。
- sync 调度：挂载即 scheduleSync，并在滚动容器 scroll、window resize 时通过 requestAnimationFrame 节流；sync 计算 next = computeActiveKey()，仅当值变化时更新 state，并调用 updateIndicator(next)。
- computeActiveKey：若 getCurrentAnchor() 返回非 null/undefined 则直接使用；否则 scrollContainer = getScrollContainer() || window，scrollTop 取 window.scrollY 或 scrollContainer.scrollTop、containerTop 取 0 或 scrollContainer.getBoundingClientRect().top，遍历 flattenItems(itemsRef.current)（顶层及一层 children），对 document.getElementById(resolveTargetId(item)) 存在项比较 elementTop - targetOffset <= scrollTop + bounds，命中则 current = item.key；没有命中时回退 items[0]?.key ?? ""。
- updateIndicator(key)：linkRefs.current[key] 与根 nav 的 getBoundingClientRect 计算；vertical 设 { top, height }（数值，React 渲染为 px），horizontal 设 { left, width }。链接缺失或 ref 不存在时不做变更。
- handleClick(event, item)：先 event.preventDefault()，再 onClick?.(item, event)，再按 resolveTargetId 查找目标；存在目标时设置 target.style.scrollMarginTop = `${targetOffset}px` 并调用 target.scrollIntoView({ behavior: "smooth", block: "start" })；随后 setActiveKey(item.key) 并 updateIndicator(item.key)。
- 渲染链接时 activeKey 匹配的链接追加 wui-anchor__link--active 并输出 aria-current="location"；其余无 aria-current。

### 组合约束

- 典型布局为左侧 sticky 目录（affix=true）加右侧滚动内容区，目标节点需自行提供与 key/href 对应的 id。
- flattenItems 会扫描顶层与一层 children，父项与子项均参与 scrollspy；多个目标命中时后遍历的子项覆盖父项，带 children 的目录建议为每项提供独立目标 id。
- CSS 依赖 .wui-anchor--horizontal 把指示器改为底部 2px 横线并关闭垂直左边框；direction 传其他值不会触发布局切换。
- 指示器使用 transform?否，使用 top/left/height/width + --winery-motion-surface-* 过渡；prefers-reduced-motion 下 transition: none。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根 gap、entry/sub gap、link 最小高度/内边距与子项左缩进基数"}
- {"name":"--winery-text-secondary","usage":"链接默认文字色"}
- {"name":"--winery-text-body-size","usage":"链接字号"}
- {"name":"--winery-motion-feedback-duration","usage":"链接颜色/边框过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"链接过渡缓动"}
- {"name":"--winery-text","usage":"链接 hover 文字色"}
- {"name":"--winery-focus","usage":"链接 focus-visible 轮廓"}
- {"name":"--winery-accent","usage":"激活链接文字/边框色与指示器背景色"}
- {"name":"--winery-motion-surface-duration","usage":"指示器位置与尺寸过渡时长"}
- {"name":"--winery-motion-surface-easing","usage":"指示器过渡缓动"}

### 允许定制

- 通过 className/style/...rest 扩展 nav 样式；items 仅支持 title/href/children 结构，无自定义 dot/icon/渲染函数 prop。
- 组件未定义 --wui-anchor-* 局部变量；指示器粗细固定 2px、链接激活字重固定 600。
- affix 的吸顶位置直接由内联 top 控制，会覆盖 CSS 中 .wui-anchor--affix 的 sticky top 变量值。

### 禁止做法

- 不要在 items 中期望三级以上目录或自定义链接渲染函数；源码只渲染/遍历一层 children。
- 不要把 container 选择器未命中当作错误：解析失败会静默回退 window。
- 不要依赖浏览器默认 hash 跳转：handleClick 总是调用 preventDefault；如需自定义跳转请在 onClick 中自行处理。
- 不要期望 items 变化自动校正 activeKey：React 仅在首次 state 初始化与滚动/点击时更新 activeKey。
- 不要在每项用重复 key；linkRefs 以 key 为字典键，后渲染项会覆盖先前 ref，导致指示器测量到错误链接。

### 跨平台及环境适配

- 仅 React Web；无第三方滚动库，使用 requestAnimationFrame + scroll/resize 监听。
- Vue 端 components/vue/anchor.vue 默认导出，事件为 click（emit(item, event)）；CSS 样式相同但指示器 style 使用带 px 的字符串。
- Vue 模板 v-bind="$attrs" 已移到 role/aria-label 之前，外部传入的 role/aria-label 会被默认值覆盖（与 React rest 先展开、显式 role/aria-label 覆盖一致）；style 仍由 attrs 读取并与 affix top 合并。
- Vue 使用 watch(() => props.items, ..., { deep: true })：仅当当前 activeKey 不在新 items（含一层子项，containsKey）中时才回退新 items[0]?.key ?? "" 并在 nextTick 更新指示器；React 不会因 items prop 变化主动校正 activeKey。
- Vue scroll 计算直接读取 props.items（响应式），React 通过 itemsRef.current 读取最新 items。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/anchor.jsx:1-167",
      "components/css/anchor.css:1-79"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Anchor 覆盖 E4b 6 条（React 4 + Vue 2）及回归「Anchor prevents default, falls back when container misses, scans nested items, and keeps role/aria on Vue」1 条（两端同时验证）：默认/命名导出一致、nav 结构/子链接/rest 与 className、点击 preventDefault/回调/滚动偏移/激活态、container 缺失回退 window、flattenItems 嵌套子项滚动高亮、getCurrentAnchor、横向/纵向指示器与 affix top、Vue emits/attrs 不可覆盖 role/aria-label 与 items watch 保留仍存在的激活项。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未在真实浏览器验证 sticky 吸顶、smooth scroll 与 scroll-margin-top 视觉行为；点击已 preventDefault，URL hash 不更新。",
    "未验证 bounds/targetOffset 在复杂布局与缩放下的实际高亮时机。",
    "flattenItems 只展开一层子项，三层及以上嵌套既不渲染也不参与 scrollspy，属于源码现状。"
  ]
}
```

<a id="component-cascader"></a>
## Cascader

稳定ID：`component.cascader`

源码：[components/react/cascader.jsx](./source/components/react/cascader.jsx.txt)、[components/css/cascader.css](./source/components/css/cascader.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要从多级树形 options 中逐级选择路径（省市区、分类目录）。
- 需要 changeOnSelect 让选中中间层也触发回调，或需要 isLeaf:false + onLoad 异步加载子节点。
- 需要 showSearch 过滤选项、displayRender 自定义路径文本，或 loading 时显示加载占位。

### 何时不用

- 需要异步 options 到达后自动回显初始 value 时不要依赖：初始 selectedValues 只按首次 options 计算，后续 options 变化不会重新 findPath（除非 value 改变）。
- 需要搜索模式只展示叶子节点或层级面包屑时不要使用：filterOptions 借共享 result 数组把各层匹配节点压平到一个列表，children 命中的子项会排在父项之前；选中带 children 的父项在搜索态下不会展开列。
- 需要按回车直接确认当前项、级联多选（多路径）或虚拟滚动时不要使用：键盘只实现列内 Arrow/Home/End 移动与输入框打开；单选路径。
- 需要 onLoad 失败时展示错误文案时不要使用：onLoad 只 await 并忽略非数组返回值，无错误状态 UI。

### 所需上下文

- React 命名导出 { Cascader } 并默认导出同一组件；应用入口加载 tokens/dist/wineryui.css，组件自动引入 ../css/cascader.css。
- options 节点结构：{ value, label, children?, disabled?, isLeaf? }；label 通过 node.label.toLowerCase().includes(keyword) 或原样渲染，非字符串 label 会在筛选时抛错。
- 输入框固定 readOnly role="combobox" aria-haspopup="listbox"、aria-expanded、aria-controls（open 时 dropdownId）、aria-autocomplete（showSearch 时 "list"）、aria-busy（loading 时 true）。
- 下拉面板 role="dialog" aria-label="级联选择器"；非搜索态每列 role="listbox" aria-label="第N级"，选项为 role="option" 按钮，选中项 --selected、禁用项 --disabled 且有 disabled 属性。
- React 内部 id：inputId = `wui-cascader-${useId()}`、dropdownId = `${inputId}-dropdown`。
- displayValue = selectedPath.length ? displayRender(selectedPath.map(n => n.label)) : ""；displayRender 默认 (labels) => labels.join(" / ")。

### 真实导入与路径基准

- {"syntax":"import { Cascader } from '../components/react/cascader.jsx';","relativeTo":"tests","path":"components/react/cascader.jsx","exportName":"Cascader","kind":"named"}
- {"syntax":"import Cascader from '../components/react/cascader.jsx';","relativeTo":"tests","path":"components/react/cascader.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useMemo/useCallback/useEffect/useId 与异步 onLoad"}
- {"path":"components/css/cascader.css","moduleSpecifier":"../css/cascader.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Cascader exports default and named, expands columns, selects leaf path, and renders displayRender","minimal":true,"scenario":"最小可用：<Cascader options={tree} onChange={...} /> 展开列并选叶子，displayRender 自定义"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Cascader supports showSearch filter, loading state, clearable, disabled, and empty column","minimal":false,"scenario":"搜索过滤、loading 占位、clearable 清除、disabled 阻断与空列表提示"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Cascader supports changeOnSelect, lazy onLoad children, and controlled value updates","minimal":false,"scenario":"changeOnSelect 中间层回调、isLeaf:false + onLoad 异步加载与 value 受控更新"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Cascader keyboard navigation in columns, input open keys, Escape, and outside mousedown","minimal":false,"scenario":"输入框打开键、列内方向键/Home/End 焦点移动、Escape 与外点关闭"}

### 属性与默认值

- {"name":"options","type":"Array<CascaderOption>","default":"[]","notes":"树形数据；节点 label 被 filterOptions 调用 toLowerCase，应为字符串。"}
- {"name":"value","type":"string | number | null | undefined","default":"undefined","notes":"当前选中叶子/节点 value；通过 findPath(options, value) 初始化并派生 selectedPath；变更时 effect 重新计算 selectedValues。"}
- {"name":"onChange","type":"(value: string | number | null, selectedPath: CascaderOption[]) => void","default":"undefined","notes":"叶子选择、changeOnSelect 的父节点选择、清除（null, []）时调用；懒加载父节点在非 changeOnSelect 下不调用。"}
- {"name":"placeholder","type":"string","default":"\"请选择\"","notes":"输入框 placeholder；空显示时输入框加 --placeholder 类。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用输入框、阻断点击/键盘打开、不渲染下拉与清除按钮。"}
- {"name":"showSearch","type":"boolean","default":"false","notes":"在下拉顶部渲染搜索输入框（placeholder=\"搜索...\"），输入即过滤；React 端打开后 setTimeout(0) 自动聚焦搜索框，Vue 端不自动聚焦。"}
- {"name":"changeOnSelect","type":"boolean","default":"false","notes":"为 true 时选择任意含 children 的节点或懒加载完成后也调用 onChange 且不关闭面板；false 时只有可选项/叶子提交并关闭。"}
- {"name":"loading","type":"boolean","default":"false","notes":"为 true 时下拉内容显示 role=\"status\" 的「加载中...」，同时输入框 aria-busy=true；不阻止打开下拉。"}
- {"name":"displayRender","type":"(labels: string[]) => ReactNode","default":"(labels) => labels.join(\" / \")","notes":"自定义输入框显示文本；仅接收 label 数组。"}
- {"name":"clearable","type":"boolean","default":"true","notes":"为 true 且 displayValue 非空且未 disabled 时显示清除按钮 aria-label=\"清除选择\"。"}
- {"name":"onLoad","type":"(option) => Promise<CascaderOption[] | void>","default":"null","notes":"当节点无 children 且 isLeaf === false 时点击触发；仅当返回值是数组才写入 loadedChildren；加载中 loadingValues 记录该 value 显示旋转标记与 aria-busy。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 div 类名末尾。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在根 div 上；不会传给输入框或下拉。"}

### 事件签名

- {"name":"onChange","signature":"(value: string | number | null, selectedPath: CascaderOption[]) => void","notes":"选中路径变化或清除时调用；selectedPath 为节点对象数组（含 label/children 等原始字段）。"}
- {"name":"onLoad（prop 回调）","signature":"(option: CascaderOption) => Promise<CascaderOption[] | void>","notes":"懒加载节点点击时调用一次（loadedChildren 已有值则跳过）；返回数组会合并到树，非数组忽略。"}
- {"name":"onClick / onKeyDown（内部）","signature":"原生/合成事件","notes":"输入框 click 切换下拉、ArrowDown/Enter/Space 打开并 preventDefault；列内按钮键盘由列容器处理；Escape 关闭；document mousedown 点击外部关闭。"}

### 插槽

- {"name":"（无插槽）","notes":"全部由 options/label 渲染，不支持自定义选项、空状态或下拉插槽。"}

### 状态契约

- 内部 state：open、searchKeyword、selectedValues（由初始 value 经 findPath(options, value) 转成 value 链）、loadingValues（Set）、loadedChildren（value -> children[] 映射）、activeIndexes（列索引 -> 活动项索引）。
- tree = mergeLoadedChildren(options, loadedChildren)；selectedPath 由 selectedValues 按当前 tree 逐层查找派生，使懒加载子节点加载后可定位；若某层找不到则中断。
- selectedValues 同步：React 使用 effect 比较 previousValue.current === value，仅在 value 变化时重置；Vue watch(() => props.modelValue) 同样仅在受控值变化时重置。options 后到不会自动重选已有 value（除非 value 再次变化）。
- 树/列：searchKeyword 非空时 columns = [displayOptions]；否则首列 displayOptions，再沿 selectedPath 中每个有 children 的节点追加其 children 列。空列：React OptionColumn 直接渲染 .wui-cascader__empty（无 listbox 包裹），Vue 在列容器内渲染 .wui-cascader__empty。
- filterOptions：递归判定 label 包含 keyword（忽略大小写），共享同一个 result 数组收集所有层级命中节点；结果顺序为先子后父（例如搜「南京」得到 [南京, 江苏]）；空关键词返回原 options。
- handleSelect(option, level)：newPath = [...selectedPath.slice(0, level), option]；设置 selectedValues = newPath.map(v)。若无 children 且非懒加载节点：调用 onChange(option.value, newPath)，changeOnSelect=false 时关闭面板。若 needsLoad（无 children、isLeaf===false、存在 onLoad）则标记 loadingValues、await onLoad，仅数组结果写入 loadedChildren，无论结果如何 finally 移除 loadingValues；仅当 changeOnSelect=true 才调用 onChange（否则需用户继续选择加载出的叶子）。
- 点击有 children 的普通父节点仅更新 selectedValues 展开下一列；changeOnSelect=false 时不调用 onChange；changeOnSelect=true 时调用 onChange 且保持打开。
- handleClear：onChange(null, [])、selectedValues 置空、关闭面板（即使受控未更新 value，本地显示也会清空直到 value 变化）。
- 键盘：输入框 ArrowDown/Enter/Space preventDefault 并打开；列容器 ArrowDown/ArrowUp 循环移动、Home/End 跳首尾，setActiveIndex 后聚焦对应 option；Escape 关闭；open 时 document mousedown 点击 root 外部关闭；showSearch 打开时 React setTimeout(0) 聚焦搜索输入框。

### 组合约束

- 适合表单中的层级分类字段；与 Form、Card、Modal 组合时注意下拉 min-width 320px 与 z-index:100 的裁剪。
- 懒加载数据通常通过 onLoad 返回下一层数组；父级仍可通过更新 options 自行合并（loadedChildren 也会缓存，二者合并在 mergeLoadedChildren 中优先使用 loadedChildren）。
- displayRender 返回节点时可直接在输入框位置显示标签/面包屑；CSS 预留 .wui-cascader__breadcrumb* 类但组件未使用。
- 搜索态与普通列展开不同：输入关键词后只渲染单个过滤列；清空搜索关键词后恢复按 selectedPath 展开。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"输入框/选项/搜索/空态内边距、列 gap 与宽度基数"}
- {"name":"--winery-border","usage":"输入框/下拉/列/搜索边框与加载 spinner 边框"}
- {"name":"--winery-radius-input","usage":"输入框圆角"}
- {"name":"--winery-surface","usage":"输入框、下拉与搜索框背景"}
- {"name":"--winery-text","usage":"输入框、选项与搜索框文字色"}
- {"name":"--winery-font-body","usage":"输入框字体族"}
- {"name":"--winery-text-body-size","usage":"输入框、选项与搜索字号"}
- {"name":"--winery-focus","usage":"输入框、搜索框与选项 focus-visible 轮廓"}
- {"name":"--winery-text-muted","usage":"placeholder、箭头、空态与加载文字色"}
- {"name":"--winery-radius-card","usage":"下拉面板圆角"}
- {"name":"--winery-shadow-overlay","usage":"下拉面板阴影"}
- {"name":"--winery-radius-control","usage":"搜索输入框圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"选项背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"选项背景过渡缓动"}
- {"name":"--winery-surface-alt","usage":"选项 hover 背景"}
- {"name":"--winery-accent","usage":"选中项文字色与加载 spinner 顶边色"}
- {"name":"--winery-text-label-size","usage":"加载与空状态文字字号"}

### 允许定制

- 通过 displayRender、showSearch、changeOnSelect、clearable、loading、onLoad、className 与 ...rest 定制；不支持渲染函数选项或自定义列宽。
- 组件未定义 --wui-cascader-* 局部变量；选项箭头字号固定 12px、加载 spinner 14px，列 min-width:120px / max-height:280px 为固定值。
- CSS 预留的 .wui-cascader__breadcrumb / __breadcrumb-item / __breadcrumb-separator 类未被 JSX 使用。
- prefers-reduced-motion 下选项加载 spinner animation: none。

### 禁止做法

- 不要在 options 异步加载后依赖初始 value 自动回显：selectedValues 只在初始化与 value 变化时计算，options 变更不会触发重选。
- 不要在 showSearch 搜索结果中期望只看到叶子或能像普通模式一样继续展开父项：搜索态 columns 固定为单列过滤结果；filterOptions 会把子项排在父项前。
- 不要传非字符串 label 并开启 showSearch：filterOptions 直接调用 node.label.toLowerCase() 会抛 TypeError。
- 不要期望 onLoad 返回非数组能清空或替换子节点：仅 Array.isArray 时缓存；onLoad 抛错未 catch，异常会从点击处理函数冒出且 loading 标记在 finally 移除。
- 不要在懒加载父节点且 changeOnSelect=false 时期望 onChange 被调用：加载完成后只展开子列，不提交父节点。
- 不要依赖 disabled 选项不可聚焦的键盘行为完全一致：选项同时有按钮 disabled 属性与 onClick 判 disabled；键盘聚焦逻辑仅依赖列内 activeIndex。

### 跨平台及环境适配

- 仅 React Web；无第三方树组件依赖。
- Vue 端 components/vue/cascader.vue 默认导出；props 为 modelValue（而非 value），emits ["update:modelValue", "change"]，抛出参数为 (value) 与 (value, path)。
- Vue 端 showSearch 打开后不会自动聚焦搜索输入框（无对应 setTimeout 逻辑）；React 端会在打开时 setTimeout(0) 聚焦。
- 空状态 DOM 略异：React 空列直接输出 .wui-cascader__empty（无 listbox 容器），Vue 始终渲染 .wui-cascader__column[role=listbox] 包裹空提示。
- Vue 端 columns/selectedPath/filterOptions 与 React 同源实现；Vue 的 loadedChildren ref 对象与 loadingValues Set 通过整体替换触发响应式。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/cascader.jsx:1-313",
      "components/css/cascader.css:1-146"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx",
    "scope": "E4b 全批 46 条用例；Cascader 覆盖 7 条（React 4 + Vue 3）：默认/命名导出、列展开与路径回调/displayRender、搜索过滤与压平顺序、loading/clearable/disabled/空态、changeOnSelect、懒加载 loading 标记与子列、受控 value 更新、键盘列导航/Escape/外点关闭、Vue modelValue/emits 与 attrs。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未在真实浏览器验证下拉定位、多列宽度与滚动、触摸与读屏对 listbox/option 的朗读。",
    "异步 options 后到不自动回显 value、搜索压平/子先于父、React showSearch 自动聚焦而 Vue 不聚焦等源码现状仅记录。",
    "未验证 onLoad 慢网络/失败异常路径与超长选项列表性能。"
  ]
}
```

<a id="component-affix"></a>
## Affix

稳定ID：`component.affix`

源码：[components/react/affix.jsx](./source/components/react/affix.jsx.txt)、[components/css/affix.css](./source/components/css/affix.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要让工具栏、目录、操作条在滚动超过顶部/底部阈值时固定并保留原占位空间。
- 需要自定义滚动容器（元素、CSS 选择器或函数）或监听固定状态变化（onChange）。
- 需要在顶部 offsetTop 与底部 offsetBottom 两种固定方向之间选择。

### 何时不用

- 需要纯底部固定时注意显式传 offsetTop={null}：判定先检查 offsetTop，默认 0 时若顶部条件先命中会优先进入顶部固定，不再检查 offsetBottom。
- 不要把 target 选择器未命中当作错误：resolveTarget 在 querySelector 返回 null 等情况下回退 window。
- 需要容器内部滚动且底部固定精度时注意：offsetBottom 固定计算使用 window.innerHeight 与 targetRect.bottom 混合，滚动容器不是视口时 bottom 值可能不符合预期。
- 需要内容尺寸变化时自动重新测量占位宽高时不要使用：没有 ResizeObserver，只在 scroll/resize 触发的 rAF 更新中读取 offsetWidth/offsetHeight。

### 所需上下文

- React 使用命名导出 { Affix } 或默认导出（同一组件）；应用入口加载 tokens/dist/wineryui.css，组件自动引入 ../css/affix.css。
- 结构：外层 div.wui-affix（ref=wrapperRef，...rest）> 可选 div.wui-affix__placeholder[aria-hidden=true]（仅 affixed 时）+ div.wui-affix__content（affixed 时加 wui-affix--fixed，并按 fixedSide 仅追加 --top 或 --bottom 之一，应用 fixedStyle）。
- resolveTarget：function 调用；string 用 document.querySelector；对象直接用；空值或解析结果为 null 时回退 window（return resolved || window）。
- 判定顺序：先检查 offsetTop 非 null/undefined 且 wrapperRect.top - targetRect.top <= offsetTop（顶部固定，nextSide="top"，style top = targetRect.top + offsetTop、left、width）；否则检查 offsetBottom 非 null/undefined 且 wrapperRect.bottom >= targetRect.bottom - offsetBottom（底部固定，nextSide="bottom"，style bottom = window.innerHeight - (targetRect.bottom - offsetBottom)、left、width）。
- targetRect：window 时为 { top: 0, bottom: window.innerHeight }，否则为 targetElement.getBoundingClientRect()。
- affixed 时 placeholder style 宽高取 content.offsetWidth/offsetHeight 拼接 px；unfix 后清空 fixedStyle、fixedSide 与 placeholderStyle 并卸载 placeholder。

### 真实导入与路径基准

- {"syntax":"import { Affix } from '../components/react/affix.jsx';","relativeTo":"tests","path":"components/react/affix.jsx","exportName":"Affix","kind":"named"}
- {"syntax":"import Affix from '../components/react/affix.jsx';","relativeTo":"tests","path":"components/react/affix.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useRef/useCallback/useEffect 与 requestAnimationFrame 节流"}
- {"path":"components/css/affix.css","moduleSpecifier":"../css/affix.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Affix exports default and named, affixes on top with placeholder, and unfixes on scroll","minimal":true,"scenario":"最小可用：<Affix offsetTop={20}>...</Affix> 顶部固定、占位元素与滚动解除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React Affix supports offsetBottom, null offsetTop, custom target, and listener cleanup","minimal":false,"scenario":"offsetTop={null} + offsetBottom + target 元素、底部固定样式与卸载移除监听"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Affix marks only the active side and handles missing or changed target on both platforms","minimal":false,"scenario":"回归：仅添加实际命中的一侧类（--top 或 --bottom 互斥）、缺失选择器回退 window，Vue target 变更后解绑旧监听并绑定新目标重新计算（两端同时验证）。"}

### 属性与默认值

- {"name":"offsetTop","type":"number | null","default":"0","notes":"顶部固定阈值与 fixed top 偏移；默认 0；显式 null 可关闭顶部判定（React 同时检查 null/undefined）；顶部判定优先于底部。"}
- {"name":"offsetBottom","type":"number | null","default":"null","notes":"底部固定阈值；非 null 时参与判定并输出 bottom 样式。"}
- {"name":"target","type":"string | HTMLElement | Window | (() => Window | HTMLElement) | null","default":"null","notes":"滚动监听与矩形参照目标；空值或选择器未命中回退 window。"}
- {"name":"onChange","type":"(affixed: boolean) => void","default":"undefined","notes":"仅在 affixed 布尔值发生变化时调用，挂载立即满足阈值也会调用一次 true。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-affix__content 内；占位元素为兄弟节点，不包裹 children。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到外层 .wui-affix 类名末尾。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在外层 wrapper div 上；不会传给 fixed 的 content div。"}

### 事件签名

- {"name":"onChange","signature":"(affixed: boolean) => void","notes":"组件自定义回调；用 affixedRef 记录上次状态，仅切换时触发，避免每次滚动重复调用。"}
- {"name":"scroll / resize（内部）","signature":"原生事件监听","notes":"在解析出的滚动目标（window 或元素）监听 scroll passive，window 监听 resize；均通过 rAF 合并；React effect 依赖 scheduleUpdate/resolveTarget，props 偏移或 target 变化会重绑；卸载移除监听并取消未执行 rAF。"}

### 插槽

- {"name":"children","notes":"被固钉的内容节点，渲染在 content div 内；没有作用域参数或自定义占位插槽。"}

### 状态契约

- 内部 state：affixed（初始 false）、fixedSide（初始 null）、fixedStyle（初始 {}）、placeholderStyle（初始 {}）；affixedRef 同步记录当前布尔值用于变更比较。
- update：读取 wrapper/content ref 与解析目标；按先 top 后 bottom 顺序判定并记录 nextSide。top 满足时 nextStyle = { top: targetRect.top + offsetTop, left: wrapperRect.left, width: wrapperRect.width }；bottom 满足时 nextStyle = { bottom: window.innerHeight - (targetRect.bottom - offsetBottom), left, width }（React 数值由 React 转 px）。
- 当 nextAffixed !== wasAffixed 时 setAffixed 并调用 onChangeRef.current?.(nextAffixed)；React 用 onChangeRef 持有最新回调，effect 回调不会因 onChange 变化重绑监听。
- nextAffixed 为 true 时更新 fixedStyle 与 fixedSide（nextSide），并按 content.offsetWidth/offsetHeight 生成 placeholderStyle（仅宽高变化时更新）；由 true 变 false 时清空 fixedStyle、fixedSide 与 placeholderStyle。
- fixedStyle 的宽度取 wrapperRect.width 而非 content 宽度；placeholder 宽度取 content.offsetWidth；两者来源不同。
- 类名互斥：affixed 且 fixedSide === "top" 只加 wui-affix--top；affixed 且 fixedSide === "bottom" 只加 wui-affix--bottom；不再按 offset prop 是否非空独立添加。

### 组合约束

- 常见于长页面侧栏目录/操作条；内容 fixed 后占位元素保持文档流高度避免下方内容跳动。
- target 可传滚动容器元素实现容器内固定；底部固定需留意 window.innerHeight 混用。
- CSS 的 .wui-affix--top / --bottom 分别写 top:0 / bottom:0，实际位置由内联 fixedStyle 的 top/bottom 覆盖；源码按 fixedSide 互斥输出一侧类名，不会同时出现 --top 与 --bottom。

### 设计令牌

无；不暗示额外API。

### 允许定制

- affix.css 不使用任何 --winery-* 变量，也未定义局部变量；固定 z-index 固定为 100，占位通过 visibility:hidden + pointer-events:none 实现。
- 通过 offsetTop/offsetBottom/target/className/...rest 定制；无法自定义固定层类名或容器标签。
- 固定方向与位置只能由这两个 offset 控制，没有 offsetTop 与 offsetBottom 之外的方向配置。

### 禁止做法

- 不要只传 offsetBottom 而忽略默认 offsetTop=0：判定先检查 offsetTop，可能优先进入顶部固定；纯底部固定请显式传 offsetTop={null}（Vue 同理）。
- 不要把 target 选择器未命中当作错误：resolveTarget 会回退 window；如需确认目标请自行校验。
- 不要期望内容尺寸变化或字体加载后占位自动更新；只有 scroll/resize 触发更新时才重新读取 offsetWidth/offsetHeight。
- 不要在 target 为非视口滚动容器时依赖 bottom 固定位置的精确性；公式使用 window.innerHeight 而非 targetRect 高度。
- 不要期望 onChange 每次滚动都触发；仅在 affixed 布尔值变化时调用。

### 跨平台及环境适配

- 仅 React Web；无第三方依赖，使用 requestAnimationFrame 节流。
- Vue 端 components/vue/affix.vue 默认导出，事件为 change(affixed)；fixedStyle/placeholderStyle 使用带 px 字符串（React 使用数值由 React 渲染 px）。
- Vue 端 offsetTop 类型为 Number 默认 0，判定只检查 !== null（React 还检查 undefined）；两端均使用 fixedSide 保证 --top/--bottom 互斥输出。
- Vue 端使用 bindListeners/unbindListeners 与 watch(() => props.target) 在 target 变化时解绑旧监听、绑定新监听并 scheduleUpdate；React effect 依赖 resolveTarget/scheduleUpdate，target/offset 变化会重绑监听。
- Vue 端 offsetBottom 判定为 offsetBottom !== null；两端 resolveTarget 空值或选择器未命中均回退 window。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/affix.jsx:1-127",
      "components/css/affix.css:1-29"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Affix 覆盖 E4b 4 条（React 2 + Vue 2）及回归「Affix marks only the active side and handles missing or changed target on both platforms」1 条（两端同时验证）：默认/命名导出、顶部固定与占位、滚动解除与 onChange 切换、offsetTop null + offsetBottom、自定义 target 与监听清理、Vue px 样式/attrs、--top/--bottom 互斥与 target 缺失/变更重绑。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未在真实浏览器验证 position:fixed 视觉、sticky 与滚动性能。",
    "底部固定公式混用 window.innerHeight 与 targetRect.bottom，非视口滚动容器内的实际位置精度未验证。",
    "顶部判定优先于底部，纯底部固定仍需显式关闭 offsetTop；占位宽高无 ResizeObserver，仅随 scroll/resize 更新。"
  ]
}
```

<a id="component-color-picker"></a>
## ColorPicker

稳定ID：`component.color-picker`

源码：[components/react/color-picker.jsx](./source/components/react/color-picker.jsx.txt)、[components/css/color-picker.css](./source/components/css/color-picker.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要选择 hex / rgb / rgba 颜色、透明度，或从预设色板中快速选择颜色。
- 需要在 hex 与 rgb 输出格式之间切换，并支持文本输入严格校验与错误提示。
- 需要键盘调整色相/透明度/饱和度明度，或使用 React 端 parseColor 复用颜色解析。

### 何时不用

- 需要 HSL、颜色名称、4 位 hex、无 # 的十六进制（如 ff0000）、alpha 百分比输入、取色器吸管或拖拽超出滑动条边界时不要使用：parseColor 仅支持带 # 前缀的 3/6/8 位 hex 与 rgb()/rgba()。
- 需要严格受控显示值（选择后由父级回写）时注意：触发按钮文本直接取 value prop/modelValue，而色块与滑块状态来自内部 hsv/alpha；不更新 prop 时文本与色块/滑块可不一致。
- 需要固定错误提示 id 或自定义错误文案时不要使用：错误 id 由 useId 生成（wui-color-picker-input-error-<id>），文案固定「颜色格式无效」。
- 需要触摸拖动或拖拽到元素外持续更新时不要使用：滑块只监听自身 mousedown/mousemove 且无 touch/pointer capture 逻辑。

### 所需上下文

- React 命名导出 { ColorPicker, parseColor } 且默认导出 ColorPicker；Vue 端 components/vue/color-picker.vue 默认导出且不导出 parseColor。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/color-picker.css。
- React onChange(text: string | null)；Vue emits update:modelValue 与 change（均为 text | null）。没有 defaultOpen/onOpenChange 等面板控制回调。
- parseColor(input)：非字符串/空串返回 null；HEX_PATTERN 要求 # 前缀并匹配 3/6/8 位十六进制（"bad"、"ff0000" 均无效，"#f00" 有效）；8 位第 7-8 位作为 alpha / 255；RGB_PATTERN 匹配 rgb/rgba，通道 >255 返回 null，alpha 缺省 1 并 clamp 到 [0,1]。
- format 初始化为 activeFormat（"hex" 或 "rgb"），并通过 useEffect([format]) 在 format prop 变更时同步 activeFormat；"rgb" 时滑块/输入输出 rgb()/rgba() 字符串，否则输出 #rrggbb 或带 alpha 的 #rrggbbaa。
- 触发按钮固定 aria-haspopup="dialog" aria-label="颜色选择器" aria-expanded；面板 role="dialog" aria-label="颜色选择器"；颜色文本输入 aria-label="颜色值"，无效时 aria-invalid="true" 且 aria-errormessage={errorId}，错误 p 的 id 同为 errorId；errorId = `wui-color-picker-input-error-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`，多实例唯一。

### 真实导入与路径基准

- {"syntax":"import { ColorPicker, parseColor } from '../components/react/color-picker.jsx';","relativeTo":"tests","path":"components/react/color-picker.jsx","exportName":"ColorPicker","kind":"named"}
- {"syntax":"import ColorPicker from '../components/react/color-picker.jsx';","relativeTo":"tests","path":"components/react/color-picker.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useRef/useEffect/useMemo/useCallback 与颜色空间转换"}
- {"path":"components/css/color-picker.css","moduleSpecifier":"../css/color-picker.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React ColorPicker exports default, named, and parseColor, opens panel, and triggers presets","minimal":true,"scenario":"最小可用：<ColorPicker value=\"#ff0000\" onChange={...} presets={[...]} /> 与 parseColor 解析边界"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React ColorPicker validates hex/rgb input, toggles format, clears, and respects allowClear/disabled","minimal":false,"scenario":"无效输入校验与错误提示、blur 清理、HEX/RGB 切换、清除及 allowClear/disabled"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React ColorPicker keyboard adjusts hue/alpha/sb and mouse drag emits formatted colors","minimal":false,"scenario":"色相/透明度/饱和度方向键与滑块鼠标拖动、按钮过滤 mousemove 与格式化输出"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"React ColorPicker closes on Escape/outside mousedown and forwards rest props","minimal":false,"scenario":"value 变化同步滑块、Escape 外点关闭与根节点 rest"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"ColorPicker rejects bare hex words, scopes error ids, restores focus on Escape, and watches format on both platforms","minimal":false,"scenario":"回归：parseColor 拒绝 bad/ff0000 且接受 #f00；多实例错误 id 唯一并关联 aria-errormessage；Escape 关闭并恢复触发按钮焦点；format prop 变化同步 activeFormat（React 与 Vue）。"}

### 属性与默认值

- {"name":"value","type":"string","default":"undefined","notes":"触发按钮显示文本与预设选中判断来源；解析成功时同步内部 hsv/alpha；无效/空值不重置内部颜色。"}
- {"name":"onChange","type":"(text: string | null) => void","default":"undefined","notes":"滑块/键盘调整按 activeFormat 输出格式文本；预设点击输出预设原始字符串；清除输出 null。"}
- {"name":"presets","type":"string[]","default":"DEFAULT_PRESETS（13 个颜色）","notes":"色板按钮；点击时 parseColor 成功后更新内部 hsv/alpha 并原样回调该 color 字符串（不按 activeFormat 转格式）。"}
- {"name":"allowClear","type":"boolean","default":"true","notes":"控制面板 footer 是否渲染「清除」按钮。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用触发按钮、加 --disabled 类、阻断打开与不渲染面板。"}
- {"name":"format","type":"string","default":"\"hex\"","notes":"初始化 activeFormat；挂载后 format prop 变化会通过 useEffect 同步 activeFormat；仅 \"rgb\" 走 rgb 格式，其余按 hex 处理。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 .wui-color-picker 类名末尾。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在根 div；不会传给面板或按钮。"}

### 事件签名

- {"name":"onChange","signature":"(text: string | null) => void","notes":"滑块拖动/键盘、颜色输入合法变更、预设点击、格式切换、清除均调用；无事件对象或旧值参数。"}
- {"name":"onClick / onKeyDown / onMouseDown（内部）","signature":"原生/合成事件","notes":"触发按钮点击切换面板；滑块/饱和度区按键调整；document mousedown 点击外部关闭，Escape 关闭并把焦点还给触发按钮（triggerRef.current?.focus()）。"}

### 插槽

- {"name":"（无插槽）","notes":"面板结构固定；预设仅值为颜色字符串，不支持自定义触发按钮或面板插槽。"}

### 状态契约

- 内部 state：open、hsv（初始 [0,1,1] 白色）、alpha（1）、inputValue（""）、invalid（false）、activeFormat（初始 format）；React 用 formatRef 保存 activeFormat 供回调读取最新值，triggerRef 指向触发按钮，errorId 由 useId 生成（wui-color-picker-input-error-<id>）。
- value 同步：React useEffect 依赖 [value]；Vue watch(() => props.modelValue, ..., { immediate: true })；parseColor 成功则更新 hsv 为 rgbToHsv 并设置 alpha，失败/空值直接 return 保留旧内部颜色。
- format 同步：useEffect(() => setActiveFormat(format), [format])，format prop 变更后 currentText 与输入框/占位随之切换。
- currentText 由 hsvToRgb + alpha 按 activeFormat 格式化（hex：alpha<1 追加两位 hex alpha；rgb：alpha<1 输出 rgba 并 alpha.toFixed(2) 数值化）；触发按钮文本却直接取 value/modelValue，色块背景使用 currentText。
- emitColor/applyHsv：更新 hsv 与 alpha 后按 activeFormat 输出文本回调/emit；hsvToRgb 将 h>=360 视同红色；滑块位置：sb thumb left=s*100%、top=(1-v)*100%、背景为 hsvToRgb(h,1,1) 十六进制；hue thumb left=(h/360)*100%；alpha thumb left=alpha*100%，alpha 条通过内联 style 自定义属性 `--wui-color-picker-alpha-color` 传给 CSS。
- ratioFromEvent：使用 event.currentTarget.getBoundingClientRect()；宽或高为 0 时对应 x/y 取 0；坐标 clamp 到 [0,1]。
- 指针交互：React onMouseDown 直接 apply（不检查 buttons），onMouseMove 仅 event.buttons === 1 时 apply；Vue 的 onSbDown/onHueDown/onAlphaDown 调用对应 Move 函数，均要求 event.buttons === 1（mousedown 也要求 buttons=1）。
- 键盘：色相 ArrowRight/Up +step、Left/Down -step（shiftKey 时 10）、Home 0、End 360；透明度步长 0.01（shift 0.1）、Home 0、End 1；饱和度/明度区 ArrowRight/Left 调 s ±step、ArrowUp/Down 调 v ±step（shift 0.1），全部 preventDefault 并 applyHsv。
- 输入框：本地 inputValue 非空时覆盖显示；合法变更 setHsv/setAlpha 并按 activeFormat 输出回调；非法设置 invalid=true、通过同一个 errorId 关联 aria-errormessage 与错误文案「颜色格式无效」，不输出回调；blur 清空 inputValue 与 invalid，不保留非法文本。
- 预设：parseColor(color) 失败静默忽略；成功设置 hsv/alpha 并原样输出 color（不按 activeFormat 转换）；selected 类比较 value === color。
- 格式切换：翻转 activeFormat 并用当前 hsv/alpha 输出新格式文本；清除：重置 hsv=[0,1,1]、alpha=1、inputValue=""、invalid=false，输出 null 并关闭面板。
- 外部关闭：React useEffect 仅在 open 时挂 document mousedown/keydown；Vue onMounted 常挂并在 onBeforeUnmount 移除；Escape 关闭面板并恢复触发按钮焦点（triggerRef.focus），点击外部只关闭不还焦点。

### 组合约束

- 适合主题色/标签色配置表单；与 Form、Card、Popover 类浮层组合时注意面板 position:absolute 且 z-index:100 与裁剪。
- 色板与透明度联动：透明度滑块改变时输出带 alpha 的 hex 或 rgba；hex 输入 8 位可直接表达透明度。
- CSS 的 .wui-color-picker__alpha 使用局部自定义属性 `--wui-color-picker-alpha-color`（由 JSX/模板内联 style 提供，CSS 亦有 #000 回退）；thumb 过渡规则引用 transition 但基础样式未定义 transition，实际无动画。
- 饱和度明度区没有 aria-valuenow，仅提供 role="application" 与 aria-label；色相/透明度滑块提供 aria-valuemin/max/now。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"触发按钮间距/高度/内边距、面板 padding/gap、输入框与色板间距、色块尺寸基数"}
- {"name":"--winery-border","usage":"触发按钮、色块、面板、输入框与预设按钮边框"}
- {"name":"--winery-radius-input","usage":"触发按钮圆角"}
- {"name":"--winery-surface","usage":"触发按钮、面板与输入框背景"}
- {"name":"--winery-focus","usage":"触发按钮、滑块、输入框与预设按钮 focus-visible 轮廓"}
- {"name":"--winery-radius-control","usage":"色块、饱和度区、输入框、预设按钮圆角"}
- {"name":"--winery-text-body-size","usage":"触发按钮文字值字号"}
- {"name":"--winery-text","usage":"触发按钮值文本与输入框文字色"}
- {"name":"--winery-font-body","usage":"触发按钮值文本与输入框字体族"}
- {"name":"--winery-text-muted","usage":"占位文本、清除按钮文字色"}
- {"name":"--winery-radius-card","usage":"面板圆角"}
- {"name":"--winery-shadow-overlay","usage":"面板阴影"}
- {"name":"--winery-text-label-size","usage":"输入框与 footer 按钮字号"}
- {"name":"--winery-danger","usage":"无效输入边框、错误文案文字色"}
- {"name":"--winery-text-caption-size","usage":"错误提示字号"}
- {"name":"--winery-accent","usage":"格式切换按钮文字色与选中预设边框色"}

### 允许定制

- 通过 presets、allowClear、disabled、format（初始及 prop 变更同步）、className 与 ...rest 定制；不能自定义滑块结构或颜色解析器。
- CSS 中饱和度区、色相条、透明度条使用硬编码 px/百分比尺寸（面板 width:280px、sb 高 160px、slider 高 12px 等）与渐变硬编码颜色；局部变量仅 `--wui-color-picker-alpha-color`。
- prefers-reduced-motion 下 thumb transition: none（基础样式本身未声明 transition）。
- 输出 alpha 使用两位十六进制（#rrggbbaa）或 rgba 且 alpha 四舍五入到 2 位小数；不提供可配置输出精度。

### 禁止做法

- 不要期望 4 位 hex、颜色名称或无 # 的十六进制合法；parseColor 仅支持带 # 的 3/6/8 位 hex 与 rgb()/rgba()（"bad"、"ff0000" 均返回 null）。
- 不要期望预设在 rgb 格式下输出 rgb() 字符串：handlePresetClick 原样回调预设颜色字符串。
- 不要依赖固定错误提示 id 或自己拼接 wui-color-picker__input-error：实际 id 为 useId 生成的 wui-color-picker-input-error-<id>，断言语义请读取 aria-errormessage 关联值。
- 不要期望触发按钮文本随内部选择实时更新：文本读取 value/modelValue，色块/滑块读取内部 currentText；未回写受控值时二者可不一致。
- 不要期望 Escape 只关闭面板而不移动焦点：Escape 会把焦点还给触发按钮；点击外部关闭则不改焦点。
- 不要在 Vue 端 mousedown 未带 buttons:1 的合成事件上期望滑块响应：Vue mousedown 处理复用 Move 逻辑并检查 event.buttons === 1。

### 跨平台及环境适配

- 仅 React Web；无第三方颜色库或 motion 依赖。
- Vue 端 components/vue/color-picker.vue 默认导出 SFC；props 为 modelValue（String，默认 null），emits ["update:modelValue", "change"]；不导出 parseColor。
- React onChange 单回调接收文本或 null；Vue 端同时 emit update:modelValue 与 change 两个事件（同参数）。
- Vue 端 watch modelValue 带 immediate:true，挂载即同步内部 hsv/alpha；React 在挂载后 useEffect 同步，但触发文本均读取 prop，不受时序影响。
- Vue 滑块 mousedown 也要求 event.buttons===1（React mousedown 不检查按钮状态）；两者 mousemove 都要求 buttons===1。
- Vue 模板中 alpha 条自定义属性通过内联 style 对象设置同名 `--wui-color-picker-alpha-color`，与 React 一致。
- React 与 Vue 均使用 useId 生成唯一错误 id（wui-color-picker-input-error-<id>）、Escape 关闭后恢复触发按钮焦点、format prop 变更同步 activeFormat；parseColor 在两端均要求 # 前缀。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/color-picker.jsx:1-381",
      "components/css/color-picker.css:1-183"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4b-interaction.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4b-interaction.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；ColorPicker 覆盖 E4b 7 条（React 4 + Vue 3）及回归「ColorPicker rejects bare hex words, scopes error ids, restores focus on Escape, and watches format on both platforms」1 条（两端同时验证）：默认/命名导出与 parseColor 规则、面板与预设、输入校验/唯一错误 id 关联/格式切换/清除/allowClear/disabled、键盘色相/透明度/饱和度与鼠标拖动、value 同步、Escape 还焦点与外点关闭、format prop 同步、Vue emits/attrs/modelValue 监听。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "未在真实浏览器验证弹层定位、触摸/指针拖动、颜色渐变视觉与读屏对 slider/application 的朗读。",
    "预设原样回调、Vue mousedown 需 buttons=1 等源码行为仅记录。",
    "未验证 rgb() 输出与 hex 8 位在真实渲染中的色差与透明度表现。"
  ]
}
```
