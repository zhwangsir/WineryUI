# WineryUI batch-e4b-vue AI契约

从 contracts/batch-e4b-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-steps"></a>
## Steps

稳定ID：`component.steps`

源码：[components/vue/steps.vue](./source/components/vue/steps.vue.txt)、[components/vue/step.vue](./source/components/vue/step.vue.txt)、[components/css/steps.css](./source/components/css/steps.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中展示水平/垂直步骤条并随 current prop 响应式更新状态。
- 需要 Step 自动推导已完成/进行中/等待状态，或通过 status 显式覆盖为 error 等。
- 需要通过 className prop 或 attrs（class/style/id/data-*/原生监听）扩展 Steps/Step 根节点。

### 何时不用

- 需要默认组件名为 WuiSteps 之类包导出时不要依赖：仓库是源码分发，必须按相对路径导入 steps.vue / step.vue。
- 需要点击步骤切换、禁用步骤或键盘导航时不要使用：组件没有这些交互能力。
- 需要把空字符串 status 当作显式状态时不要使用：两端 resolved 都在 status 为空字符串时回退自动推导（React 已由 ?? 改为 ||）；显式等待请传 "wait"。

### 所需上下文

- Vue 默认导出 SFC：import VueSteps from '../components/vue/steps.vue'; import VueStep from '../components/vue/step.vue'；steps.vue 自动引入 ../css/steps.css，step.vue 不重复引入。
- 两个组件均设置 defineOptions({ inheritAttrs: false }) 并在根节点 v-bind="$attrs"，attrs 与 :class 合并。
- Steps props：current Number 默认 0、direction String 默认 "horizontal"、size String 默认 "default"、className String 默认 ""；Step props：title String 默认 ""、description String 默认 ""、status String 默认 undefined、className String 默认 ""。
- Step 注入键 "wui-steps-current"（函数 getter）；未位于 Steps 内时回退 () => 0，仍可按 DOM 位置推导。
- 根节点：Steps role="list"；Step role="listitem"，resolved() === "process" 时 aria-current="step"，indicator 固定 aria-hidden="true"。

### 真实导入与路径基准

- {"syntax":"import VueSteps from '../components/vue/steps.vue';","relativeTo":"tests","path":"components/vue/steps.vue","exportName":"default","kind":"default"}
- {"syntax":"import VueStep from '../components/vue/step.vue';","relativeTo":"tests","path":"components/vue/step.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、provide/inject、onMounted/onBeforeUnmount 与响应式 getter"}
- {"path":"components/css/steps.css","moduleSpecifier":"../css/steps.css","relativeTo":"components/vue","role":"Steps SFC 自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Steps and Step render roles, classes, attrs, and derived statuses","minimal":true,"scenario":"最小可用：h(VueSteps, { current: 1 }, { default: () => [h(VueStep, { title: '第一步' }), h(VueStep, { title: '第二步' })] })"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Step reacts to current changes, explicit status, and default slot content","minimal":false,"scenario":"current 响应式更新、显式 status=\"error\"、默认插槽附加内容"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Steps falls back to derived status when status is empty on both platforms","minimal":false,"scenario":"回归（跨端）：status=\"\" 时 Vue 与 React 均回退按 current 推导的 finish/process/wait，不输出空类名 wui-step--"}

### 属性与默认值

- {"name":"Steps: current","type":"Number","default":"0","notes":"通过 provide getter 暴露给 Step；变化时 Step 的 resolved() 重新求值。"}
- {"name":"Steps: direction","type":"String","default":"\"horizontal\"","notes":"拼接 wui-steps--<direction>；CSS 定义 horizontal / vertical。"}
- {"name":"Steps: size","type":"String","default":"\"default\"","notes":"仅 size === \"small\" 时追加 wui-steps--small。"}
- {"name":"Steps: className","type":"String","default":"\"\"","notes":"与 attrs class 一起合并到根类名数组。"}
- {"name":"Steps: $attrs","type":"原生 div 属性与监听","default":"未提供","notes":"inheritAttrs:false 后通过 v-bind=\"$attrs\" 显式落到根 div，并与 :class 合并。"}
- {"name":"Steps: default slot","type":"slot","default":"undefined","notes":"渲染 Step 列表。"}
- {"name":"Step: title","type":"String","default":"\"\"","notes":"真值时渲染 .wui-step__title；仅接受字符串（React 可为 ReactNode）。"}
- {"name":"Step: description","type":"String","default":"\"\"","notes":"真值时渲染 .wui-step__description。"}
- {"name":"Step: status","type":"String","default":"undefined","notes":"真值时直接作为 resolved；空字符串/undefined 回退自动推导（与 React 修复后的 status || derived 行为一致）。"}
- {"name":"Step: className","type":"String","default":"\"\"","notes":"追加到 wui-step 根类名数组。"}
- {"name":"Step: $attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落到根 div，可与 className 并存。"}
- {"name":"Step: default slot","type":"slot","default":"undefined","notes":"渲染在 .wui-step__content 内 title/description 之后。"}

### 事件签名

- {"name":"原生 click 等（经 $attrs）","signature":"(event: MouseEvent) => void","notes":"组件未声明 defineEmits；父级监听器随 $attrs 落根 div。"}

### 插槽

- {"name":"Steps default","notes":"步骤列表。"}
- {"name":"Step default","notes":"附加内容，位于 .wui-step__content 内。"}

### 状态契约

- Steps 无内部响应式状态；provide 的是 getter 函数 () => props.current，Step 在 resolved() 中调用 current() 保持响应式。
- Step 响应式 ref：rootRef、index 初始 -1；onMounted 中 measure() 统计 previousElementSibling 中 class 含 wui-step 的节点数，并创建 MutationObserver 观察父节点 childList；onBeforeUnmount disconnect。
- resolved()：props.status 为真直接返回；index < 0 → wait；index < current() → finish；index === current() → process；否则 wait。
- indicator()：finish → "✓"；error → "×"；否则 index >= 0 时 String(index + 1)，否则空字符串。
- 根节点 :aria-current="resolved() === 'process' ? 'step' : undefined"；indicator 固定 aria-hidden="true"。
- 无 MutationObserver 时只在 onMounted 测量一次，兄弟节点变化不会重算序号。

### 组合约束

- 与 Card、Modal、Tabs 等组合；父级通过 :current 驱动状态。
- Step 的 title/description 仅支持字符串，复杂内容放入默认插槽。
- CSS 通过父级 .wui-steps--vertical / --small 影响子项，Step 本身不接收方向/尺寸。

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

- 通过 direction、size、className 或 class/style attrs 定制；无图标、步骤点击或禁用 props。
- 组件未定义 --wui-*-* 局部变量；指示器尺寸/圆形为固定 CSS。
- Vue 端 Steps 与 Step 是独立 SFC，不能从单个步骤文件同时导入两者。

### 禁止做法

- 不要从 steps.vue 导入 Step 或从 step.vue 导入 Steps；两者分文件且均仅默认导出。
- 不要把 title/description 传对象或 VNode 并期望渲染：Vue 声明为 String，仅适合字符串。
- 不要依赖 status="" 覆盖推导：Vue 端空字符串按假值回退自动推导。
- 不要依赖组件提供步骤点击切换或键盘方向键导航；源码无这些行为。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方依赖。
- React 对应 components/react/steps.jsx：命名导出 Steps/Step 无默认导出，status 已改为 || 与 Vue 一致对空字符串回退自动推导，title/description 支持 ReactNode。
- Vue 端 onMounted 与 onBeforeUnmount 管理 MutationObserver；React 用 useLayoutEffect 同步测量。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/steps.vue:1-31",
      "components/vue/step.vue:1-77",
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
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Vue Steps/Step 覆盖 E4b 2 条及回归「Steps falls back to derived status when status is empty on both platforms」1 条（两端同时验证）：角色/类名/attrs 与 current 推导、current 响应式更新、status 覆盖与默认插槽、status 空字符串回退自动推导。"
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
    "未在真实浏览器验证流程条视觉与窄屏溢出。",
    "无 MutationObserver 时序号陈旧等保持源码原样；两端 status 空字符串均回退自动推导已由回归测试覆盖。"
  ]
}
```

<a id="component-timeline"></a>
## Timeline

稳定ID：`component.timeline`

源码：[components/vue/timeline.vue](./source/components/vue/timeline.vue.txt)、[components/vue/timeline-item.vue](./source/components/vue/timeline-item.vue.txt)、[components/css/timeline.css](./source/components/css/timeline.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中按时间顺序展示事件轨迹、审批记录或版本历史。
- 需要圆点颜色变体 blue/green/red/gray、可选 label 字符串与任意默认插槽正文。
- 需要把 class/style/id/data-* 透传到 Timeline/TimelineItem 根节点。

### 何时不用

- 需要默认导入同时拿到 TimelineItem 时不要使用：Vue 端 Timeline 与 TimelineItem 是两个独立 SFC。
- 需要非字符串 label（节点/图标）时不要使用：Vue label prop 类型为 String（React 支持 ReactNode）。
- 需要横向时间线、图标圆点、连接线自定义或折叠交互时不要使用：只有垂直布局与 color/label。

### 所需上下文

- 默认导出 SFC：import VueTimeline from '../components/vue/timeline.vue'; import VueTimelineItem from '../components/vue/timeline-item.vue'。
- 两个 SFC 都自动引入 ../css/timeline.css（重复引入为幂等样式副作用）。
- 两者均 defineOptions({ inheritAttrs: false }) 并用 v-bind="$attrs"；Timeline props：className String 默认 ""；TimelineItem props：color String 默认 "blue"、label String 默认 ""、className String 默认 ""。
- Timeline 根 div role="list"；TimelineItem 根 div role="listitem"，内含 .wui-timeline__dot（aria-hidden）、.wui-timeline__content，label 非空时 v-if 渲染 .wui-timeline__label，正文始终在 .wui-timeline__body 的默认插槽内。
- color 直接拼成 wui-timeline__item--<color>；CSS 定义 blue/green/red/gray。

### 真实导入与路径基准

- {"syntax":"import VueTimeline from '../components/vue/timeline.vue';","relativeTo":"tests","path":"components/vue/timeline.vue","exportName":"default","kind":"default"}
- {"syntax":"import VueTimelineItem from '../components/vue/timeline-item.vue';","relativeTo":"tests","path":"components/vue/timeline-item.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup SFC 与 default slot"}
- {"path":"components/css/timeline.css","moduleSpecifier":"../css/timeline.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Timeline and TimelineItem render list roles, classes, slot, and attrs","minimal":true,"scenario":"最小可用：h(VueTimeline, null, { default: () => h(VueTimelineItem, { color: 'green', label: '5 月' }, { default: () => '内容' }) })"}

### 属性与默认值

- {"name":"Timeline: className","type":"String","default":"\"\"","notes":"与 attrs class 合并到根类名数组。"}
- {"name":"Timeline: $attrs","type":"原生 div 属性与监听","default":"未提供","notes":"inheritAttrs:false 后 v-bind=\"$attrs\" 落根 div。"}
- {"name":"Timeline: default slot","type":"slot","default":"undefined","notes":"TimelineItem 列表。"}
- {"name":"TimelineItem: color","type":"String","default":"\"blue\"","notes":"拼接 wui-timeline__item--<color>；仅 blue/green/red/gray 有 CSS 规则。"}
- {"name":"TimelineItem: label","type":"String","default":"\"\"","notes":"v-if=\"label\" 真值时渲染 .wui-timeline__label，否则不渲染。"}
- {"name":"TimelineItem: className","type":"String","default":"\"\"","notes":"与 attrs class 合并。"}
- {"name":"TimelineItem: $attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落根 div。"}
- {"name":"TimelineItem: default slot","type":"slot","default":"undefined","notes":"渲染在 .wui-timeline__body 内，body 节点始终存在。"}

### 事件签名

- {"name":"原生 click 等（经 $attrs）","signature":"(event: MouseEvent) => void","notes":"未声明 defineEmits；父级监听器随 $attrs 透传到根 div。"}

### 插槽

- {"name":"Timeline default","notes":"时间线条目列表。"}
- {"name":"TimelineItem default","notes":"时间线正文，包裹在 .wui-timeline__body 中。"}

### 状态契约

- 无内部响应式状态；color/label/className 与 attrs 直接渲染。
- 圆点固定 aria-hidden="true"；连接线由 .wui-timeline__item::before 绘制，:last-child 隐藏尾部 padding 与连接线。
- 无插槽内容时 .wui-timeline__body 仍渲染为空 div；label 为空字符串时不渲染 label 节点。

### 组合约束

- 与 Card、Tabs 等组合展示日志/版本记录；正文通过默认插槽可放任意 VNode。
- 若需自定义圆点/时间样式，需在插槽内或外层 CSS 覆盖，组件不暴露 dot 插槽。
- 两个 SFC 均引入 timeline.css，不会重复影响样式结果。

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

- 通过 color/className 与 class/style attrs 扩展；无自定义 dot 插槽或时间字段。
- 组件未定义 --wui-* 局部变量；颜色修饰类只有 blue/green/red/gray。
- TimelineItem 的 label 仅字符串，复杂头部可放入默认插槽自行排版。

### 禁止做法

- 不要从未知包名或 timeline.vue 默认导出中取 TimelineItem；必须分别导入 timeline-item.vue。
- 不要传非字符串 label（如 VNode/对象）期望渲染；Vue prop 声明为 String。
- 不要传自定义 color 期望回退到指定颜色；无匹配 CSS 时使用基础 --winery-accent 圆点。
- 不要依赖 Timeline/TimelineItem 有选中、展开或点击回调。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方依赖。
- React 对应 components/react/timeline.jsx：命名导出 Timeline/TimelineItem 无默认导出，label 接受 ReactNode。
- Vue 端继承 attrs 显式 v-bind="$attrs"；React 直接展开 ...rest。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/timeline.vue:1-16",
      "components/vue/timeline-item.vue:1-26",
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
    "scope": "E4b 全批 46 条用例；Vue Timeline 覆盖 1 条：list/listitem 角色、dot aria-hidden、label 条件渲染、默认插槽正文、className 与 attrs 合并。"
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
    "未在真实浏览器验证连接线对齐与多行正文换行。",
    "Vue label 仅 String 与 React 支持 ReactNode 的差异保持源码原样记录。"
  ]
}
```

<a id="component-upload"></a>
## Upload

稳定ID：`component.upload`

源码：[components/vue/upload.vue](./source/components/vue/upload.vue.txt)、[components/css/upload.css](./source/components/css/upload.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 表单中接收文件选择或拖拽，并通过 @upload/@remove 接管后续上传。
- 需要按扩展名、image/* 通配或精确 MIME 过滤文件，并展示已选文件与大小。
- 需要通过默认插槽自定义拖拽区内容，或通过 class/style/data-* attrs 扩展根节点。

### 何时不用

- 需要 v-model 受控文件列表、上传进度/失败重试、大小限制提示或目录上传时不要使用：files 仅为内部 ref，无 modelValue prop 或事件。
- 需要默认 hint 有独立包装元素时不要使用：Vue 端 <slot>{{ hint }}</slot> 直接把 hint 文本放在 dropzone 内，没有 React 的 .wui-upload__hint span。
- 需要 disabled 时 input change 仍重置 value 时注意：Vue 的 onChange 在 disabled 时直接 return，不执行 event.target.value=""。
- 需要在 dataTransfer 缺失时得到错误提示时不要使用：drop 读取 event.dataTransfer?.files，缺失时静默忽略且不 emit upload。

### 所需上下文

- 默认导出 SFC：import VueUpload from '../components/vue/upload.vue'；自动引入 ../css/upload.css。
- defineOptions({ inheritAttrs: false })，根 div v-bind="$attrs"，class 与 className 合并。
- props：accept String 默认 ""（模板始终渲染 accept 属性，即使为空串）、multiple Boolean 默认 false、disabled Boolean 默认 false、hint String 默认 "点击或拖拽文件到此处上传"、className String 默认 ""。
- emits：["upload", "remove"]；upload 参数为本次接受的文件数组，remove 参数为被移除文件对象。
- accept 匹配规则与 React 相同：. 开头按文件 name 小写后缀；/* 结尾按 MIME 前缀（rule.slice(0,-1)）；其余精确匹配 file.type；逗号分隔去空白。
- 格式大小：非有限或负数返回空串；<1024 输出 N B；否则按 KB/MB/GB/TB 保留一位小数。
- onDrop 使用 event.dataTransfer?.files，addFiles 对空 list 直接 return；disabled 时 onDrop/onChange 直接 return（不重置 input.value）。

### 真实导入与路径基准

- {"syntax":"import VueUpload from '../components/vue/upload.vue';","relativeTo":"tests","path":"components/vue/upload.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、ref 与 defineEmits"}
- {"path":"components/css/upload.css","moduleSpecifier":"../css/upload.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Upload renders hint fallback, accepts files via change, and emits upload/remove","minimal":true,"scenario":"最小可用：h(VueUpload, { multiple: true, onUpload, onRemove }) 通过 input change 上传并移除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Upload drag/drop toggles dragging, supports custom slot, and forwards attrs","minimal":false,"scenario":"dragover/dragleave/drop、默认插槽替换提示、disabled 阻断点击与 drop"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Upload tolerates missing dataTransfer and keeps disabled input reset consistent","minimal":false,"scenario":"回归：Vue drop 事件 dataTransfer 为 null 不报错且不触发 upload（同时覆盖 React 端 disabled change 不重置 value）。"}

### 属性与默认值

- {"name":"accept","type":"String","default":"\"\"","notes":"匹配规则与 input accept 属性；空字符串时 matchesAccept 放任所有文件，但模板仍渲染 accept=\"\" 属性。"}
- {"name":"multiple","type":"Boolean","default":"false","notes":"true 追加到 files，false 替换；同时绑定 input multiple。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"根加 wui-upload--disabled；dropzone tabindex=-1、aria-disabled=\"true\"；input disabled；点击/键盘/drop/change 均被拦截。"}
- {"name":"hint","type":"String","default":"\"点击或拖拽文件到此处上传\"","notes":"默认插槽未提供内容时显示的文本；直接作为 dropzone 文本节点，无 span 包装。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 attrs class 合并到根类名。"}
- {"name":"default slot","type":"slot","default":"hint 文本","notes":"<slot>{{ hint }}</slot>：提供默认插槽时替换 hint 文本，插槽内容直接在 dropzone 内。"}
- {"name":"$attrs","type":"原生 div 属性与监听","default":"未提供","notes":"inheritAttrs:false 后 v-bind=\"$attrs\" 透传到根 div（含 class/style/data-*/id 等）。"}

### 事件签名

- {"name":"upload","signature":"(accepted: File[]) => void","notes":"input change 或 drop 后，若 accepted 非空则 emit(\"upload\", accepted)；空结果不 emit。"}
- {"name":"remove","signature":"(file: File) => void","notes":"点击列表移除按钮时 emit(\"remove\", file)，并用引用相等过滤 files。"}
- {"name":"原生 click/keydown/dragover/dragleave/drop/change（内部）","signature":"DOM 事件","notes":"由模板 @ 处理；dragover.prevent 与 drop.prevent 修饰符阻止默认；drop 处理函数内不再调用 preventDefault。"}

### 插槽

- {"name":"default","notes":"自定义拖拽区内容；未提供时显示 hint 文本（无 .wui-upload__hint 包装）。"}

### 状态契约

- 响应式状态：files ref([])、dragging ref(false)；inputRef 指向隐藏 input；没有受控 modelValue 或重置 props。
- addFiles(list)：若 !list 直接 return；否则 Array.from(list) 按 props.accept 过滤为 accepted；空数组直接 return；files.value = multiple ? [...files.value, ...accepted] : accepted；emit("upload", accepted)。
- removeFile(file)：files.value = files.value.filter(item => item !== file)；emit("remove", file)。
- openPicker：props.disabled 时 return；否则 inputRef.value.click()。
- onDrop(event)：先 dragging.value=false；disabled 时 return；否则 addFiles(event.dataTransfer?.files)（dataTransfer 缺失为 undefined，addFiles 直接 return）。
- onChange(event)：disabled 时 return（不重置 input.value）；否则 addFiles(event.target.files)，再 event.target.value = ""。
- onKeyDown(event)：仅 Enter 或 " " 时 preventDefault 并 openPicker()；其他键直接返回。
- 拖拽模板：@dragover.prevent="!disabled && (dragging = true)"、@dragleave="dragging = false"、@drop.prevent="onDrop"；disabled 下 dragover 不置 dragging，但 dragleave 仍会把 dragging 置 false。

### 组合约束

- 与表单、Card、Modal 组合；父级在 @upload 中读取 accepted 数组，在 @remove 中同步业务文件列表（组件内部列表独立维护）。
- 根 div 包含隐藏 input 与可选 ul 文件列表；文件项 key 为 file.name + '-' + index。
- CSS 中 prefers-reduced-motion 下 dropzone transition: none。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根 gap、dropzone padding、列表 gap/padding、移除按钮尺寸与间距基数"}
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

- 通过默认插槽替换拖拽区内容；通过 class/style/id/data-* attrs 扩展根节点；无法替换文件列表项结构。
- 组件未定义 --wui-* 局部变量；过滤为前端名称/MIME 匹配，不做文件内容/大小校验。
- accept 默认空串会渲染 accept="" 属性，若需省略该属性需使用 React 实现或外层处理。

### 禁止做法

- 不要传 v-model 或 files prop 并期望控制内部文件列表；Vue 版没有 modelValue。
- 不要假设不匹配 accept 的文件会触发 upload 或显示错误；空 accepted 直接 return。
- 不要期望 Vue 端默认 hint 有 .wui-upload__hint 类；它只是 dropzone 文本节点。
- 不要在 disabled 时依赖 change 事件重置 input.value；Vue onChange 提前 return。
- 不要依赖默认插槽提供空字符串时仍显示 hint：Vue 空文本插槽会渲染空内容（与 React 的 children || hint 判断不同）。
- 不要在 dataTransfer 缺失时期望 upload 触发或抛错；空值被静默忽略（与 React 版一致）。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方依赖。
- React 对应 components/react/upload.jsx：仅命名导出 Upload，class/rest 落根，默认 hint 用 span.wui-upload__hint 包裹，children || hint 回退；React 修复后 disabled 时 onChange 同样直接 return、不重置 value，两端 drop 均对 dataTransfer 缺失做空值保护。
- Vue 端 accepts 默认 "" 与 React undefined 在 DOM 属性上的差异，以及拖动处理使用模板事件修饰符 .prevent 的差异已记录。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/upload.vue:1-131",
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
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Vue Upload 覆盖 E4b 2 条及回归「Upload tolerates missing dataTransfer and keeps disabled input reset consistent」1 条（两端同时验证）：默认 hint 文本与 input change 追加/替换及 upload/remove 事件、drag/drop 切换 --dragging、默认插槽替换、attrs 合并与 disabled 阻断、dataTransfer 缺失保护。"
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
    "未在真实浏览器验证文件选择对话框、拖拽 FileList、触摸与视觉焦点。",
    "Vue 默认 hint 无包装 span、accept 默认空串导致模板渲染 accept=\"\" 等平台差异保持源码原样。"
  ]
}
```

<a id="component-date-picker"></a>
## DatePicker

稳定ID：`component.date-picker`

源码：[components/vue/date-picker.vue](./source/components/vue/date-picker.vue.txt)、[components/vue/range-picker.vue](./source/components/vue/range-picker.vue.txt)、[components/css/date-picker.css](./source/components/css/date-picker.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 表单中用 v-model 绑定单个 Date（date-picker.vue）或 [Date | null, Date | null] 数组（range-picker.vue）。
- 需要禁用日期、快捷预设、YYYY/MM/DD 格式、今天/清除按钮与键盘网格导航。
- 需要日期范围选择自动排序起止并即时 emit 数组。

### 何时不用

- 需要可输入日期文本、时间选择、月份/季度范围、双月面板或自定义面板插槽时不要使用：输入 readOnly，范围只有单月面板。
- 需要 update:modelValue 携带格式化字符串时不要使用：Vue 事件只传 Date/数组单参数（React onChange 才带第二参数格式化文本）。
- 需要受控校验阻止父级未更新时组件保持旧值不要使用：组件在提交后会关闭面板并更新内部 pending，v-model 由父级同步。
- 需要挂载后修改 defaultValue 生效时不要使用：defaultValue 只在初始化时读取，后续仅 modelValue 的 watch 更新视图。

### 所需上下文

- date-picker.vue props：modelValue Date 默认 undefined、defaultValue Date 默认 null、id String 默认 undefined、placeholder String 默认 "选择日期"、disabled Boolean 默认 false、disabledDate Function 默认 null、presets Array 默认 []、format String 默认 "YYYY-MM-DD"、allowClear Boolean 默认 true、className String 默认 ""；emits ["update:modelValue", "change"]。
- range-picker.vue props：modelValue Array 默认 undefined、defaultValue Array 默认 () => [null, null]、id、placeholder Array 默认 () => ["开始日期", "结束日期"]、其余同上；emits ["update:modelValue", "change"]。
- 组件均 defineOptions({ inheritAttrs: false }) 并 v-bind="$attrs"；根 class 含 wui-date-picker（Range 另含 wui-date-picker--range）与 className。
- 内部 id：inputId = props.id ?? `wui-date-picker-${useId()}` / `wui-range-picker-${useId()}`；panelId = `${inputId}-panel`，headerId = `${inputId}-header`；Range 结束输入 id = `${inputId}-end`。
- calendar 固定 42 格（6×7，含前后月份补位日期）；日期计算本地时区。
- emit 协议：date-picker commit(date) 非受控写 inner 并 emit update:modelValue(date)、change(date)；range-picker commit(dates) 非受控写 inner 并 emit update:modelValue(dates)、change(dates)。
- 键盘/关闭：输入框 click 切换面板、ArrowDown/Enter/Space 打开并 preventDefault；Escape 关闭并 inputRef/startRef focus；document mousedown 点击组件外关闭（Vue 在 onMounted 常挂监听并在 onBeforeUnmount 移除）。

### 真实导入与路径基准

- {"syntax":"import VueDatePicker from '../components/vue/date-picker.vue';","relativeTo":"tests","path":"components/vue/date-picker.vue","exportName":"default","kind":"default"}
- {"syntax":"import VueRangePicker from '../components/vue/range-picker.vue';","relativeTo":"tests","path":"components/vue/range-picker.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref/watch/nextTick/useId 与日历计算"}
- {"path":"components/css/date-picker.css","moduleSpecifier":"../css/date-picker.css","relativeTo":"components/vue","role":"两个 SFC 自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue DatePicker mounts defaultValue, selects day emitting update:modelValue/change, and clears","minimal":true,"scenario":"最小可用：h(VueDatePicker, { defaultValue: new Date(2026,4,15), 'onUpdate:modelValue': ..., onChange: ... }) 选日与清除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue DatePicker keyboard grid, view switch, presets, disabledDate, Escape, and attrs","minimal":false,"scenario":"YYYY/MM/DD、禁用 10 日、方向键/PageDown、月视图切换、presets、Escape 聚焦与外部 mousedown 关闭"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue RangePicker selects ordered range, emits arrays, and supports presets/today/clear","minimal":false,"scenario":"最小 RangePicker：两击范围选择、pending 开始、反向规范化、预设/今天/清除与 Escape"}

### 属性与默认值

- {"name":"DatePicker: modelValue","type":"Date | undefined","default":"undefined","notes":"不等于 undefined 时受控；selected = controlled ? modelValue : inner。change/update:modelValue 仅传该 Date（清除为 null）。"}
- {"name":"DatePicker: defaultValue","type":"Date | null","default":"null","notes":"初始 inner 与 viewDate/focusedDate 初值；挂载后修改不生效。"}
- {"name":"DatePicker: id","type":"String","default":"undefined","notes":"覆盖输入框 id 及派生 panel/header id。"}
- {"name":"DatePicker: placeholder","type":"String","default":"\"选择日期\"","notes":"输入框 placeholder。"}
- {"name":"DatePicker: disabled","type":"Boolean","default":"false","notes":"输入框 disabled、点击/keydown 不打开、清除按钮不渲染、panel 不渲染。"}
- {"name":"DatePicker: disabledDate","type":"Function (date) => boolean","default":"null","notes":"日期按钮 disabled 与 --disabled 类；footer 今天按钮也据此禁用。"}
- {"name":"DatePicker: presets","type":"Array<{ label: string; value: () => Date | null }>","default":"[]","notes":"面板左侧预设按钮，点击 selectDate(preset.value())；不检查 disabledDate。"}
- {"name":"DatePicker: format","type":"String","default":"\"YYYY-MM-DD\"","notes":"只替换 YYYY/MM/DD token；用于输入显示与格子 aria-label。"}
- {"name":"DatePicker: allowClear","type":"Boolean","default":"true","notes":"为 true 且 selected 为真且未 disabled 时渲染清除按钮 aria-label=\"清除日期\"。"}
- {"name":"DatePicker: className","type":"String","default":"\"\"","notes":"与 attrs class 合并到根类名。"}
- {"name":"DatePicker: $attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落根 div。"}
- {"name":"RangePicker: modelValue","type":"Array | undefined","default":"undefined","notes":"受控时 current = modelValue；元素可为 null；监听 currentKey 变化同步 pending/viewDate/focusedDate。"}
- {"name":"RangePicker: defaultValue","type":"Array","default":"() => [null, null]","notes":"初始化 inner、pending、viewDate、focusedDate；后续修改不生效。"}
- {"name":"RangePicker: id","type":"String","default":"undefined","notes":"起始输入 id；结束输入为 `${id}-end`。"}
- {"name":"RangePicker: placeholder","type":"Array<string>","default":"() => [\"开始日期\", \"结束日期\"]","notes":"分别赋给起始/结束输入框。"}
- {"name":"RangePicker: disabled","type":"Boolean","default":"false","notes":"两个输入框 disabled，阻断点击/键盘打开、清除与面板。"}
- {"name":"RangePicker: disabledDate","type":"Function","default":"null","notes":"日期按钮与今天按钮禁用判断。"}
- {"name":"RangePicker: presets","type":"Array<{ label: string; value: () => [Date, Date] }>","default":"[]","notes":"点击 applyPreset 立即提交 [start, end] 并关闭。"}
- {"name":"RangePicker: format","type":"String","default":"\"YYYY-MM-DD\"","notes":"格式化两个输入值与格子 aria-label；change 不带格式化文本。"}
- {"name":"RangePicker: allowClear","type":"Boolean","default":"true","notes":"为 true 且 pending[0] 存在且未 disabled 时渲染清除按钮 aria-label=\"清除日期范围\"。"}
- {"name":"RangePicker: className","type":"String","default":"\"\"","notes":"与 attrs class 合并；根固定含 wui-date-picker wui-date-picker--range。"}
- {"name":"RangePicker: $attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落根 div。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: Date | null) => void（DatePicker） / (dates: [Date | null, Date | null]) => void（RangePicker）","notes":"选择、预设、今天、清除时触发；用于 v-model。"}
- {"name":"change","signature":"(value: Date | null) => void / (dates: [Date | null, Date | null]) => void","notes":"与 update:modelValue 同步触发，参数相同且只有单参数（不含格式化字符串）。"}
- {"name":"文档级 mousedown / keydown（内部）","signature":"DOM 事件","notes":"onMounted 绑定 document mousedown 点击外部关闭、document keydown Escape 关闭并 focus 输入框；onBeforeUnmount 移除。"}

### 插槽

- {"name":"（无插槽）","notes":"面板内容固定；presets 仅支持 label 与 value 函数。"}

### 状态契约

- DatePicker：controlled = computed(modelValue !== undefined)；selected = controlled ? modelValue : inner；commit(date) 非受控写 inner，并 emit update:modelValue 与 change（同参 date）。
- DatePicker：open/ view / viewDate / focusedDate / inner 为 ref；viewDate 与 focusedDate 初始化 props.modelValue ?? props.defaultValue ?? new Date()（与 React 初始优先 defaultValue 不同）。
- DatePicker：watch(() => props.modelValue) 非 immediate，仅在新值真值时同步 viewDate/focusedDate；defaultValue 变更不监听；inner 仅非受控写。
- DatePicker：selectDate(date)：commit、open=false、view="day"，date 真值时同步 viewDate/focusedDate；clear()：commit(null)、open=false；shift(delta) 依当前视图移动月/年/12 年。
- DatePicker：键盘网格挂在 .wui-date-picker__days：ArrowLeft/Right ±1 天、ArrowUp/Down ±7 天、Home/End 月首/月末、PageUp/PageDown ±1 月（shiftKey ±12 月），preventDefault 后更新 focusedDate，跨月更新 viewDate，pendingFocus 记录 dayKey 并 nextTick 聚焦对应 [data-focus-key] 按钮。
- DatePicker：changeView(next) 更新 view 并设置 pendingFocus（day/month/year）后 focusPending；pickMonth(index) 更新 viewDate 为当年该月并回到 day；pickYear(item) 更新年份并进入 month；focusPending 在 nextTick 聚焦并清空 pendingFocus。
- DatePicker：today 为 computed(() => startOfDay(new Date()))，无响应式依赖，首次求值后缓存不跨日更新；footer 今天按钮 disabled 由 disabledDate(today) 决定，点击 selectDate(today)。
- DatePicker：格子模板：aria-label=formatDate(cell.date, format)、aria-selected、aria-current="date"（今天）、disabled=disabledDate && !!disabledDate(cell.date)、click 再判断一次 disabledDate 才 selectDate、focus 更新 focusedDate；tabindex 仅当前 focusedDate 为 0。
- RangePicker：controlled = computed(modelValue !== undefined)；current = controlled ? modelValue : inner；currentKey 为两端 dayKey 拼接；watch(currentKey) 同步 pending 两端，并在 current[0] 存在时同步 viewDate/focusedDate。
- RangePicker：pending 初值由 modelValue 或 defaultValue 两端合并；activeField 初始 "start"；focusField(field, event)：keydown 仅 ArrowDown/Enter/Space preventDefault 并 activeField=field、open=true；click 按 wasActive 切换 open 或打开。
- RangePicker：selectDate(date) 开始分支保留已有 end（end >= date 时），否则设置 [date, null] 并把 activeField 切 "end"（保持打开）；结束分支按 min/max 排序 [start, end] 后 commit、关闭并 view="day"；start/end 均通过 commit 同步 pending。
- RangePicker：range 类：--selected 仅 pending[0]（同时有 --range-start），--range-end 为 pending[1]，严格中间日期 --in-range；aria-selected 为 pending[0] 或 pending[1]；monthSelected computed 保护 month 视图对 pending[0].getMonth() 的访问。
- RangePicker：selectToday() 提交 [today, today] 并关闭；applyPreset(preset) 设置 pending [start,end]、focusedDate=start、commit 并关闭；clear() 设置 pending [null,null]、commit 并关闭。
- 两者：Escape 关闭后 focus inputRef/startRef；document mousedown 通过 rootRef.contains 判断外部关闭；监听在 onMounted 绑定、onBeforeUnmount 移除。

### 组合约束

- 可与 Form、Card、Modal 组合；面板 position:absolute z-index:100，容器 overflow:hidden 时可被裁剪。
- 范围选择为单月面板（无左右双月）；起止输入框通过 span.wui-date-picker__separator " ~ " 分隔（aria-hidden）。
- disabledDate 不影响 presets 按钮；今天按钮随 disabledDate(today) 禁用。
- format 仅支持 YYYY/MM/DD token；不可编辑输入框。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"输入框高度/内边距、面板 padding、日历间距与按钮尺寸基数"}
- {"name":"--winery-border","usage":"输入框/面板/按钮边框、footer 分隔线、presets 右边框"}
- {"name":"--winery-radius-input","usage":"输入框圆角"}
- {"name":"--winery-surface","usage":"输入框与面板背景"}
- {"name":"--winery-text","usage":"输入框、标题、日期与月年按钮文字色"}
- {"name":"--winery-font-body","usage":"输入框字体族"}
- {"name":"--winery-text-body-size","usage":"输入框、标题、日期与月年按钮字号"}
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

- 通过 format、disabledDate、presets、allowClear、placeholder、className 与 attrs 定制；没有自定义单元格或面板插槽。
- 组件未定义 --wui-* 局部变量；面板最小宽度、按钮字号等硬编码。
- prefers-reduced-motion 下视图按钮与日期格子 transition: none。

### 禁止做法

- 不要把 RangePicker 从 date-picker.vue 导入；Vue 端是独立文件 range-picker.vue。
- 不要期望 update:modelValue/change 提供格式化文本第二参数；需要格式化文本应使用 formatDate 自行转换或参考 React 契约。
- 不要依赖挂载后修改 defaultValue 触发更新；Vue 只 watch modelValue。
- 不要期望 format 支持 YYYY/MM/DD 以外 token（如 YY、M、D、HH）。
- 不要期望预设受 disabledDate 约束或可编辑输入框。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方日期库依赖。
- React 对应 components/react/date-picker.jsx：单文件同时命名导出 DatePicker/RangePicker 且默认导出 DatePicker；onChange 带格式化字符串第二参数；初始 viewDate 优先 defaultValue 而 Vue 优先 modelValue；React RangePicker 非特殊键 keydown 会切换面板而 Vue 仅处理 ArrowDown/Enter/Space。
- Vue date-picker.vue 与 range-picker.vue 各自引入同一份 date-picker.css 并各自管理 document 级监听（挂载即挂、卸载移除）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/date-picker.vue:1-386",
      "components/vue/range-picker.vue:1-450",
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
    "scope": "E4b 全批 46 条用例；Vue DatePicker/RangePicker 覆盖 3 条：DatePicker 默认值/选日/清除事件参数、键盘网格/视图/预设/禁用日期/Escape/外点与 attrs；RangePicker 两击选择/反向规范化/数组事件/预设/今天/清除/Escape。"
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
    "未在真实浏览器验证弹层定位、裁剪、读屏播报与触控。",
    "Vue 事件仅单参数、today 缓存不跨日、defaultValue 不响应变化等现状仅记录。",
    "未验证跨年 PageUp/PageDown 与不同时区/夏令时日期表现。"
  ]
}
```

<a id="component-anchor"></a>
## Anchor

稳定ID：`component.anchor`

源码：[components/vue/anchor.vue](./source/components/vue/anchor.vue.txt)、[components/css/anchor.css](./source/components/css/anchor.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 长页面中生成纵向/横向目录并随滚动高亮当前顶层章节。
- 需要点击锚点 emit click(item, event) 并平滑滚动到目标元素、设置 scrollMarginTop 偏移。
- 需要 affix 吸顶位置、自定义滚动容器 container 或 getCurrentAnchor 自定义当前项。

### 何时不用

- 需要超过两层目录时不要使用：children 只渲染一层，flattenItems 也只展开一层子项。
- 需要 items 变化后自动跳到新首项时注意：watch(items, { deep: true }) 仅在当前 activeKey 不存在于新 items（含一层子项）时才回退为新首项并更新指示器；仍存在的 activeKey 会保留。
- 需要在 nav 上通过 attrs 覆盖 role/aria-label 时不要使用：v-bind="$attrs" 已移到 role/aria-label 之前，模板默认 role="navigation" 与 aria-label="页面锚点导航" 覆盖同名 attrs。
- 不要把 container 选择器未命中当作错误：getScrollContainer 返回 null 时回退 window。

### 所需上下文

- 默认导出 SFC：import VueAnchor from '../components/vue/anchor.vue'；自动引入 ../css/anchor.css。
- props：items Array 默认 () => []、direction String 默认 "vertical"、affix Boolean 默认 false、offsetTop Number 默认 0、targetOffset Number 默认 0、bounds Number 默认 5、container [String, Object, Function] 默认 null、getCurrentAnchor Function 默认 null、className String 默认 ""；emits ["click"]。
- defineOptions({ inheritAttrs: false })；useAttrs().style 用于 affix 时合并 top；模板 v-bind="$attrs" 位于 role/aria-label 之前，外部 role/aria-label 不覆盖默认值。
- 根导航 <nav role="navigation" aria-label="页面锚点导航">；affix 时根 class 加 wui-anchor--affix，style 为 { ...attrs.style, top: offsetTop + "px" }（非 affix 用 attrs.style）。
- items 节点 { key, title, href?, children? }；href = item.href || `#${item.key}`；目标 id = item.href?.replace(/^#/, "") || item.key。
- 指示器 .wui-anchor__indicator aria-hidden="true" 的 style：纵向 { top, height }、横向 { left, width }，均为带 px 字符串。
- getScrollContainer 在 container 为 function/string/对象时解析，空值或未命中（querySelector 返回 null）回退 window；computeActiveKey 通过 flattenItems 遍历顶层与一层 children；handleClick 总是先 event.preventDefault()。

### 真实导入与路径基准

- {"syntax":"import VueAnchor from '../components/vue/anchor.vue';","relativeTo":"tests","path":"components/vue/anchor.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、ref/computed/watch/nextTick 与 requestAnimationFrame 节流"}
- {"path":"components/css/anchor.css","moduleSpecifier":"../css/anchor.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Anchor renders entries/sublinks, emits click, scrolls target, and merges attrs","minimal":true,"scenario":"最小可用：h(VueAnchor, { items, onClick }) 渲染 nav/子链接、点击 emit(item, event) 并滚动目标"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Anchor computes active key on scroll, supports getCurrentAnchor, affix style, and preserves active item on items watch","minimal":false,"scenario":"container 滚动计算与指示器、getCurrentAnchor、横向 affix top、attrs style 合并与 items watch 保留仍存在的 activeKey"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Anchor prevents default, falls back when container misses, scans nested items, and keeps role/aria on Vue","minimal":false,"scenario":"回归：click 先 preventDefault、container 选择器未命中回退 window、flattenItems 扫描嵌套子项参与高亮、外部 role/aria-label 不覆盖默认值（含 React 断言）。"}

### 属性与默认值

- {"name":"items","type":"Array<{ key: string; title: string; href?: string; children?: Array<{ key: string; title: string; href?: string }> }>","default":"() => []","notes":"顶层与子项 key 用于 linkRefs 映射与 activeKey；重复 key 覆盖 ref。"}
- {"name":"direction","type":"String","default":"\"vertical\"","notes":"拼接 wui-anchor--<direction>；CSS 支持 vertical 行为与 horizontal 布局/指示器。"}
- {"name":"affix","type":"Boolean","default":"false","notes":"为 true 加 wui-anchor--affix 并在 style 中写 top = offsetTop + 'px'。"}
- {"name":"offsetTop","type":"Number","default":"0","notes":"仅 affix 时作为内联 top px；不同于 targetOffset。"}
- {"name":"targetOffset","type":"Number","default":"0","notes":"滚动阈值偏移与点击时目标 scrollMarginTop px。"}
- {"name":"bounds","type":"Number","default":"5","notes":"scrollspy 命中判定 elementTop - targetOffset <= scrollTop + bounds 的容差。"}
- {"name":"container","type":"String | Object | Function","default":"null","notes":"滚动容器；function 调用、string querySelector、对象直接用、空值或未命中回退 window。"}
- {"name":"getCurrentAnchor","type":"Function","default":"null","notes":"返回非 null/undefined 时作为 activeKey，否则滚动计算。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 attrs class 合并。"}
- {"name":"$attrs","type":"原生 nav 属性与监听","default":"未提供","notes":"inheritAttrs:false 后 v-bind=\"$attrs\" 位于 role/aria-label 之前，默认 role/aria-label 覆盖同名 attrs；class/style 自动合并。"}
- {"name":"onClick listener","type":"(item, event: MouseEvent) => void","default":"undefined","notes":"对应组件 emit(\"click\", item, event)，在 h/模板中用 onClick 或 @click 监听；不是 DOM 原生 click 透传。"}

### 事件签名

- {"name":"click","signature":"(item, event: MouseEvent) => void","notes":"点击顶层或子链接时先 event.preventDefault()，再 emit(\"click\", item, event)，随后执行滚动与 activeKey 更新；不产生默认 hash 跳转。"}
- {"name":"scroll / resize（内部）","signature":"DOM 事件监听","notes":"onMounted 获取 scrollContainer = getScrollContainer() || window 并监听 scroll passive、window 监听 resize，rAF 节流；onBeforeUnmount 以同样回退逻辑解析容器后移除监听并 cancelAnimationFrame。"}

### 插槽

- {"name":"（无插槽）","notes":"导航项完全由 items 数组渲染；无自定义项插槽或作用域插槽。"}

### 状态契约

- 响应式状态：activeKey ref 初始 props.items[0]?.key ?? ""；indicatorStyle ref({})；linkRefs 为普通对象字典；frame 为 rAF id。
- sync()：frame=0；next = computeActiveKey()；activeKey 不同则赋值；nextTick(() => updateIndicator(next)) 测量指示器。
- computeActiveKey()：getCurrentAnchor?.() 返回非 null/undefined 直接使用（用 ?. 调用，null 时也可调用不报错）；否则 scrollContainer = getScrollContainer() || window，scrollTop 取 window.scrollY 或元素 scrollTop，containerTop 取 0 或元素 rect.top；遍历 flattenItems(props.items)（顶层及一层 children），对 document.getElementById(resolveTargetId(item)) 存在项比较 elementTop - targetOffset <= scrollTop + bounds，命中则 current = item.key，否则回退 props.items[0]?.key ?? ""。
- updateIndicator(key)：linkRefs[key] 与根 nav 的 getBoundingClientRect；纵向 set { top: (linkRect.top - rootRect.top) + 'px', height: linkRect.height + 'px' }；横向 set { left: (linkRect.left - rootRect.left) + 'px', width: linkRect.width + 'px' }。
- handleClick(event, item)：先 event.preventDefault()，再 emit("click", item, event)；目标存在时设置 element.style.scrollMarginTop = targetOffset + 'px' 并 scrollIntoView({ behavior: 'smooth', block: 'start' })；activeKey.value = item.key；nextTick 更新指示器。
- watch(() => props.items, items => { if (!containsKey(items, activeKey.value)) activeKey.value = items[0]?.key ?? ""; nextTick(() => updateIndicator(activeKey.value)); }, { deep: true })：当前 activeKey 仍存在于新 items（含一层 children）时保持不变；不存在时回退新首项并更新指示器。
- 链接样式：activeKey 匹配追加 wui-anchor__link--active 并输出 aria-current="location"；能力范围只覆盖顶层+一层子项。

### 组合约束

- 与页面目录/章节标题 id 组合；父级需为锚点目标节点提供对应 id。
- flattenItems 会扫描顶层与一层 children，父项与子项均参与 scrollspy；多个目标命中时后遍历的子项覆盖父项。
- CSS 横向使用 .wui-anchor--horizontal 调整布局与底部指示器；其他 direction 值无对应 CSS。
- v-bind="$attrs" 位于 role/aria-label 之前，默认 role/aria-label 不可被外部 attrs 覆盖；可通过 style 与 affix 合并自定义样式。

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

- 通过 className、class/style attrs、direction、affix/offsetTop、targetOffset/bounds、container、getCurrentAnchor 定制；无自定义项渲染。
- 组件未定义 --wui-* 局部变量；指示器 2px、激活字重 600 为固定 CSS。
- affix 内联 top 覆盖 CSS sticky 默认 top。

### 禁止做法

- 不要依赖 items 变化保留已不存在的激活项：当前 activeKey 不在新 items（含 children）中时会回退新首项并更新指示器。
- 不要在 items 中期望三级目录或自定义渲染；只渲染顶层与一层 children。
- 不要把 container 传为不存在的 CSS 选择器并期望抛错：解析失败会静默回退 window。
- 不要依赖浏览器默认 hash 跳转：handleClick 总是先 preventDefault；如需自定义跳转请在 click 监听中自行处理。
- 不要在 attrs 传 role/aria-label 期望覆盖默认值：v-bind="$attrs" 位于显式 role/aria-label 之前，默认值覆盖同名 attrs。
- 不要重复使用 key；linkRefs[key] 会被后渲染项覆盖。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方滚动库，使用 rAF 节流。
- React 对应 components/react/anchor.jsx：命名与默认导出 Anchor；onClick 回调参数 (item, event)；rest 在 role/aria-label 之前展开（React 默认 role/aria-label 覆盖 rest）；items 变化不主动校正 activeKey；指示器 style 为数值（React 转 px）而 Vue 为带 px 字符串。
- Vue 端 style 通过 attrs 合并，affix 时用 computed style 合并 top；React 单独解构 style prop。
- 两端均已实现 flattenItems 扫描一层子项、getScrollContainer 空回退 window、handleClick 先 preventDefault；Vue 额外通过 containsKey 在 items watch 时保留仍存在的 activeKey 并更新指示器。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/anchor.vue:1-168",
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
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Vue Anchor 覆盖 E4b 2 条及回归「Anchor prevents default, falls back when container misses, scans nested items, and keeps role/aria on Vue」1 条（两端同时验证）：nav/子链接/attrs 合并与 click preventDefault/emit/滚动/激活更新、container 缺失回退 window、flattenItems 嵌套子项滚动计算、getCurrentAnchor、横向 affix style、items watch 保留仍存在的 activeKey，以及外部 role/aria-label 不覆盖默认值。"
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
    "未在真实浏览器验证 sticky/smooth scroll、指示器动画与 scroll-margin-top 视觉效果；点击已 preventDefault，URL hash 不更新。",
    "多层嵌套（三层及以上）不渲染也不参与 scrollspy，属于 flattenItems 仅展开一层的源码现状。",
    "未验证 bounds/targetOffset 在复杂布局与缩放下的实际高亮时机。"
  ]
}
```

<a id="component-cascader"></a>
## Cascader

稳定ID：`component.cascader`

源码：[components/vue/cascader.vue](./source/components/vue/cascader.vue.txt)、[components/css/cascader.css](./source/components/css/cascader.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中从多级树选择路径，并用 v-model（modelValue）获取选中值。
- 需要 changeOnSelect 中间层回调、search 过滤、displayRender 自定义路径文本或 loading 占位。
- 需要通过 isLeaf:false + onLoad 异步加载子节点并在加载时显示单项 loading 标记。

### 何时不用

- 需要异步 options 到达后自动回显已有 modelValue 时不要依赖：selectedValues 只在初始化与 modelValue watch 时由 findPath 计算，options 变化不会触发重算。
- 需要 showSearch 只显示叶子、搜索态继续展开父级列或自定义空状态时不要使用：搜索态 columns 固定为单列过滤结果；filterOptions 用共享 result 压平命中节点（子项先于父项出现）。
- 需要 onLoad 错误提示或重试 UI 时不要使用：onLoad 非数组返回值被忽略，异常未 catch（loading 在 finally 清理）。
- 需要在懒加载父节点且 changeOnSelect=false 时监听 change 时不要使用：加载完成后只展开子列不 emit。

### 所需上下文

- 默认导出 SFC：import VueCascader from '../components/vue/cascader.vue'；自动引入 ../css/cascader.css。
- props：options Array 默认 () => []、modelValue [String, Number] 默认 undefined、placeholder String 默认 "请选择"、disabled Boolean 默认 false、showSearch Boolean 默认 false、changeOnSelect Boolean 默认 false、loading Boolean 默认 false、displayRender Function 默认 (labels) => labels.join(" / ")、clearable Boolean 默认 true、onLoad Function 默认 null、className String 默认 ""。
- emits：["update:modelValue", "change"]；叶子选择 emit update:modelValue(option.value) 与 change(option.value, newPath)；changeOnSelect 父节点同样 emit；清除 emit null 与 change(null, [])。
- defineOptions({ inheritAttrs: false }) 并 v-bind="$attrs" 落根 div；inputId = `wui-cascader-${useId()}`，dropdownId = `${inputId}-dropdown`。
- 输入框固定 readOnly role="combobox" aria-haspopup="listbox"、aria-expanded、aria-controls（open 时）、aria-autocomplete（showSearch 时 "list"）、aria-busy（loading 时 true）；下拉 role="dialog" aria-label="级联选择器"。
- 列：.wui-cascader__column role="listbox" aria-label="第N级"；空列时在该列容器内渲染 .wui-cascader__empty「无匹配数据」；选项按钮 role="option"、disabled、aria-selected、aria-busy（loadingValues 含 value 时）、箭头/加载 span。

### 真实导入与路径基准

- {"syntax":"import VueCascader from '../components/vue/cascader.vue';","relativeTo":"tests","path":"components/vue/cascader.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref/watch/nextTick/useId 与异步 onLoad"}
- {"path":"components/css/cascader.css","moduleSpecifier":"../css/cascader.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Cascader opens columns, selects leaf emitting value and path, clears, and merges attrs","minimal":true,"scenario":"最小可用：h(VueCascader, { options, 'onUpdate:modelValue': ..., onChange, displayRender }) 展开选叶与清除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Cascader supports search filter, loading, empty, disabled, and keyboard selection","minimal":false,"scenario":"showSearch 过滤、loading 占位、空列表、disabled 与列内键盘移动/Escape"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Cascader supports lazy onLoad and changeOnSelect, and watches modelValue changes","minimal":false,"scenario":"changeOnSelect 中间层、isLeaf:false + onLoad 加载标记与子列、modelValue 受控更新"}

### 属性与默认值

- {"name":"options","type":"Array<CascaderOption>","default":"() => []","notes":"树形数据；showSearch 过滤时 label 需为字符串（直接调用 toLowerCase）。"}
- {"name":"modelValue","type":"String | Number | null | undefined","default":"undefined","notes":"受控值；初始与 watch 变化时通过 findPath(tree, value) 计算 selectedValues；不因 options 后到自动重算。"}
- {"name":"placeholder","type":"String","default":"\"请选择\"","notes":"输入框 placeholder。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"禁用输入框、阻断点击/键盘、隐藏下拉与清除按钮。"}
- {"name":"showSearch","type":"Boolean","default":"false","notes":"渲染搜索输入框；注意 Vue 端不会在打开后自动聚焦搜索框（React 端会 setTimeout 0 聚焦）。"}
- {"name":"changeOnSelect","type":"Boolean","default":"false","notes":"true 时选择含 children 节点或懒加载完成后 emit 且保持打开；false 时仅叶子提交并关闭。"}
- {"name":"loading","type":"Boolean","default":"false","notes":"下拉显示 role=\"status\"「加载中...」，输入框 aria-busy=true；不阻止打开。"}
- {"name":"displayRender","type":"Function (labels) => string","default":"(labels) => labels.join(\" / \")","notes":"仅接收 selectedPath 的 label 数组。"}
- {"name":"clearable","type":"Boolean","default":"true","notes":"为 true 且 displayValue 非空且未 disabled 时显示清除按钮 aria-label=\"清除选择\"。"}
- {"name":"onLoad","type":"Function","default":"null","notes":"无 children 且 isLeaf===false 的节点点击触发；返回数组才缓存到 loadedChildren；loadingValues 控制单选项 aria-busy 与 spinner。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 attrs class 合并。"}
- {"name":"$attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落根 div。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string | number | null) => void","notes":"叶子选择、changeOnSelect 中间层选择、清除（null）时触发；用于 v-model。"}
- {"name":"change","signature":"(value: string | number | null, selectedPath: CascaderOption[]) => void","notes":"与 update:modelValue 同步触发，附加选中路径节点数组；清除时 (null, [])。"}
- {"name":"onLoad（prop 回调）","signature":"(option) => Promise<CascaderOption[]>","notes":"懒加载节点点击调用；loadedChildren 已有则跳过；返回非数组忽略。"}
- {"name":"原生 click/keydown/document mousedown（内部）","signature":"DOM 事件","notes":"输入框点击 toggle；keydown ArrowDown/Enter/Space preventDefault 打开；列 keydown Arrow/Home/End 移动 activeIndex 并 nextTick focus；Escape 关闭；打开态外点 mousedown 关闭（监听常挂于 onMounted、卸载移除）。"}

### 插槽

- {"name":"（无插槽）","notes":"选项/空态/加载态完全由 options 与 props 渲染。"}

### 状态契约

- 响应式状态：open、searchKeyword、selectedValues（初始由 modelValue + findPath(props.options, modelValue) 计算）、loadingValues ref(new Set())、loadedChildren ref({})、activeIndexes ref({})。
- tree = computed(() => mergeLoadedChildren(props.options, loadedChildren.value))；displayOptions = computed(() => filterOptions(tree.value, searchKeyword.value))；selectedPath computed 沿 selectedValues 在 tree 中逐层查找节点，找不到则中断。
- columns computed：searchKeyword 非空 → [displayOptions.value]；否则 [displayOptions.value] 再沿 selectedPath 中每个有 children 的节点追加 children 列。
- displayValue computed：selectedPath 非空时调用 displayRender(selectedPath.map(n => n.label))，否则 ""。
- filterOptions 与 React 同源：空关键词返回原 options；否则用共享 result 数组递归收集各层匹配节点，子层结果先于父节点推入（如搜「南京」→ [南京, 江苏]），并保留匹配节点的 children/原 children。
- handleSelect(option, level)：newPath = [...selectedPath.value.slice(0, level), option]；selectedValues = newPath.map(v)。无 children 且非懒加载 → emit update:modelValue(option.value) 与 change(option.value, newPath)，changeOnSelect=false 时 open=false 并 return。needsLoad 条件（无 children、isLeaf===false、有 onLoad、loadedChildren 无该 value）→ loadingValues 添加 value、await onLoad(option)、数组结果合并 loadedChildren、finally 从 loadingValues 删除；随后仅当 changeOnSelect=true 才 emit 两个事件（否则不提交，等待用户选子叶）。
- 点击带 children 的普通父节点仅更新 selectedValues 展开下一列；changeOnSelect=true 时 emit 且保持打开；false 不 emit。
- handleClear()：emit update:modelValue(null) 与 change(null, [])；selectedValues=[]；open=false（即使父级未更新 modelValue 本地显示清空，直到 prop 再变化）。
- watch(() => props.modelValue, value => selectedValues = value == null ? [] : findPath(tree.value, value).map(n => n.value))；不是 immediate；不监听 options/loadedChildren。
- 键盘与关闭：输入框 keydown ArrowDown/Enter/Space preventDefault 并 open=true；列容器 handleColumnKeyDown 对 ArrowDown/ArrowUp 循环、Home/End 设 activeIndexes 并 nextTick 聚焦 optionRefs[level][next]；Escape 关闭；onMounted 挂 document mousedown（contains 判断外点关闭）与 keydown，onBeforeUnmount 移除。

### 组合约束

- 适合 Vue 表单的层级分类字段；与 Form/Card/Modal 组合时注意下拉 min-width 320px、z-index:100 与 overflow 裁剪。
- 懒加载可通过 onLoad 返回子数组由组件缓存，也可由父级更新 options；两者合并时 mergeLoadedChildren 优先 loadedChildren。
- 搜索态与普通展开互斥：输入关键词后只显示过滤单列，清空关键词后恢复 selectedPath 列展开。
- CSS 预留面包屑 .wui-cascader__breadcrumb* 未使用；加载 spinner 使用 @keyframes wui-spin，reduced-motion 下 animation:none。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"输入框/选项/搜索/空态内边距、列间距基数"}
- {"name":"--winery-border","usage":"输入框/下拉/列/搜索边框与 spinner 边框"}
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

- 通过 displayRender、showSearch、changeOnSelect、clearable、loading、onLoad、className 与 attrs 定制；不支持选项渲染函数或自定义空状态。
- 组件未定义 --wui-* 局部变量；选项箭头/加载 spinner 尺寸与列宽高为固定 CSS。
- CSS 预留面包屑类未接线；prefers-reduced-motion 关闭 spinner 动画。

### 禁止做法

- 不要期望 options 异步到达后自动按已有 modelValue 回显；selectedValues 只在初始化与 modelValue 变化时重算。
- 不要在搜索态期望继续展开父级列或只看到叶子；columns 在搜索关键词非空时固定单列过滤结果，且 filterOptions 会把子层命中排在父项前。
- 不要对非字符串 label 开启 showSearch；filterOptions 直接调用 toLowerCase 会抛错。
- 不要期望 onLoad 失败提示或错误捕获：异常会从点击处理冒泡，仅 finally 清理 loading 标记。
- 不要在懒加载父节点且 changeOnSelect=false 时依赖 change 事件；加载完成后只展开子列。
- 不要期望 Vue 端 showSearch 打开后自动聚焦搜索框；该自动聚焦只在 React 实现中存在。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方树组件。
- React 对应 components/react/cascader.jsx：默认与命名导出 Cascader，props 为 value/onChange 单回调；Vue 使用 modelValue 与 update:modelValue + change 两个 emits。
- React showSearch 打开时 setTimeout(0) 聚焦搜索框，Vue 无此逻辑；React 空列直接渲染 empty div 无 listbox 容器，Vue 始终渲染列容器 listbox 包裹 empty。
- 两者共享 filterOptions 压平顺序与 options 后到不回显等实现特征，已按源码原样记录。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/cascader.vue:1-272",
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
    "scope": "E4b 全批 46 条用例；Vue Cascader 覆盖 3 条：展开列/叶子 emit/清除/attrs、搜索过滤/loading/空态/disabled/键盘选择、changeOnSelect/懒加载 loading 标记与子列/modelValue 受控更新。"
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
    "未在真实浏览器验证下拉宽度/裁剪、滚动与读屏播报。",
    "options 后到不回显、搜索压平与 Vue 不自动聚焦搜索框等现状仅记录未改源码。",
    "未验证 onLoad 异常路径与长列表性能。"
  ]
}
```

<a id="component-affix"></a>
## Affix

稳定ID：`component.affix`

源码：[components/vue/affix.vue](./source/components/vue/affix.vue.txt)、[components/css/affix.css](./source/components/css/affix.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 页面或容器内让工具栏/目录滚动到阈值后固定并保留原占位。
- 需要 offsetTop 或 offsetBottom 或自定义 target（选择器、元素、函数）。
- 需要在固定状态变化时监听 change 事件。

### 何时不用

- 需要纯底部固定时显式传 :offset-top="null"：判定先检查 offsetTop，默认 0 时若顶部条件先命中会优先进入顶部固定，不再检查 offsetBottom。
- 不要把 target 选择器未命中当作错误：resolveTarget 在 querySelector 返回 null 等情况下回退 window。
- 需要 prop target 未变化而外部变量变化时自动重绑监听时不要使用：watch 仅观察 props.target，仅在 target prop 变更时解绑旧监听并绑定新监听。
- 需要内容尺寸变化时自动更新占位宽高时不要使用：无 ResizeObserver，只在 scroll/resize 触发的 update 中读取 offsetWidth/offsetHeight。

### 所需上下文

- 默认导出 SFC：import VueAffix from '../components/vue/affix.vue'；自动引入 ../css/affix.css。
- props：offsetTop Number 默认 0、offsetBottom Number（可 null）默认 null、target [String, Object, Function] 默认 null、className String 默认 ""；emits ["change"]。
- defineOptions({ inheritAttrs: false }) 并 v-bind="$attrs" 落外层 div.wui-affix。
- 结构：外层 div.wui-affix > v-if 可选 .wui-affix__placeholder[aria-hidden] + .wui-affix__content（affixed 时加 --fixed，并按 fixedSide 仅追加 --top 或 --bottom 之一，style 为 fixedStyle 或 undefined）。
- resolveTarget：function 调用；string document.querySelector；对象直接用；空值或结果为 null 时回退 window（return resolved || window）。window 目标矩形为 { top: 0, bottom: window.innerHeight }，否则目标元素 getBoundingClientRect()。
- 判定顺序：先 offsetTop !== null && wrapperRect.top - targetRect.top <= offsetTop（顶部固定，style 字符串 top/left/width）；否则 offsetBottom !== null && wrapperRect.bottom >= targetRect.bottom - offsetBottom（底部固定，style 字符串 bottom = window.innerHeight - (targetRect.bottom - offsetBottom)、left、width）。

### 真实导入与路径基准

- {"syntax":"import VueAffix from '../components/vue/affix.vue';","relativeTo":"tests","path":"components/vue/affix.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、ref/onMounted/onBeforeUnmount 与 requestAnimationFrame 节流"}
- {"path":"components/css/affix.css","moduleSpecifier":"../css/affix.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Affix affixes with px styles, emits change on scroll, and merges attrs","minimal":true,"scenario":"最小可用：h(VueAffix, { offsetTop: 20, onChange, class, className }) 顶部固定、仅带 --top、占位与滚动解除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue Affix supports offsetBottom and custom target element","minimal":false,"scenario":"target 函数返回元素、offsetBottom 底部固定、仅带 --bottom（不叠加 --top）、px 样式及卸载移除监听"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Affix marks only the active side and handles missing or changed target on both platforms","minimal":false,"scenario":"回归：缺失选择器回退 window、仅添加实际命中的一侧类（--top/--bottom 互斥）、Vue target 变更后重绑监听并重新计算（含 React 断言）。"}

### 属性与默认值

- {"name":"offsetTop","type":"Number","default":"0","notes":"顶部固定阈值；判定仅检查 !== null，传入 null 可关闭顶部判定；顶部判定优先于底部。"}
- {"name":"offsetBottom","type":"Number | null","default":"null","notes":"底部固定阈值；非 null 时参与判定并输出 --bottom 类。"}
- {"name":"target","type":"String | Object | Function","default":"null","notes":"滚动监听与矩形参照目标；空值或选择器未命中回退 window；target prop 变更会重绑 scroll 监听。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 attrs class 合并到根类名。"}
- {"name":"$attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落外层 div.wui-affix。"}
- {"name":"default slot","type":"slot","default":"undefined","notes":"被固钉内容，渲染在 .wui-affix__content 内；无作用域参数。"}
- {"name":"onChange listener","type":"(affixed: boolean) => void","default":"undefined","notes":"对应组件 emit(\"change\", nextAffixed)，在 h/模板中用 onChange 或 @change 监听。"}

### 事件签名

- {"name":"change","signature":"(affixed: boolean) => void","notes":"仅在 affixed 布尔值变化时 emit（用 affixed.value 记录上次状态）；初始满足阈值会 emit true。"}
- {"name":"scroll / resize（内部）","signature":"DOM 事件监听","notes":"onMounted 调用 bindListeners（解析 target 并在 window 或目标元素监听 scroll passive、window 监听 resize）并 scheduleUpdate；rAF 合并；watch(() => props.target) 先 unbindListeners 再 bindListeners 并 scheduleUpdate；onBeforeUnmount 调用 unbindListeners 并取消未执行 rAF。"}

### 插槽

- {"name":"default","notes":"固钉内容节点；没有自定义占位插槽。"}

### 状态契约

- 响应式状态：affixed ref(false)、fixedSide ref(null)、fixedStyle ref({})、placeholderStyle ref({})；frame 为 rAF id（非响应式），scrollTarget 为普通变量记录当前监听目标。
- update()：frame=0；读取 wrapperRef/contentRef，缺失则 return；targetElement = resolveTarget()；isWindow = targetElement === window；wrapperRect 与 targetRect 计算。
- 顶部判定：props.offsetTop !== null && wrapperRect.top - targetRect.top <= props.offsetTop → nextSide = "top"、nextAffixed=true；nextStyle = { top: (targetRect.top + props.offsetTop) + 'px', left: wrapperRect.left + 'px', width: wrapperRect.width + 'px' }。
- 底部判定（仅顶部未命中时判断）：props.offsetBottom !== null && wrapperRect.bottom >= targetRect.bottom - props.offsetBottom → nextSide = "bottom"、nextAffixed=true；nextStyle = { bottom: (window.innerHeight - (targetRect.bottom - props.offsetBottom)) + 'px', left, width }。
- affixed 变化时 emit("change", nextAffixed)；nextAffixed 为 true 时更新 fixedStyle 与 fixedSide（nextSide），并在 content.offsetWidth/offsetHeight 拼接 px 与 placeholderStyle 不同时更新；由 true 变 false 时清空 fixedStyle、fixedSide 与 placeholderStyle。
- 类名互斥：affixed && fixedSide === 'top' 只加 wui-affix--top；affixed && fixedSide === 'bottom' 只加 wui-affix--bottom；不再按 offset prop 是否非空独立添加。
- bindListeners/unbindListeners 维护 scrollTarget；watch(() => props.target) 在 target 变更时解绑旧监听、绑定新监听并 scheduleUpdate；update 中 resolveTarget() 读取最新 props.target。

### 组合约束

- 与页面工具栏、目录、操作条组合；占位元素 visibility:hidden 保持原布局空间。
- target 传元素可实现容器内固定，但 offsetBottom 公式混用 window.innerHeight，容器/视口不一致时需评估。
- CSS .wui-affix--top / --bottom 写 top:0 / bottom:0，实际位置由内联样式覆盖；源码按 fixedSide 互斥输出一侧类名，不会同时出现双类。

### 设计令牌

无；不暗示额外API。

### 允许定制

- affix.css 不使用任何 --winery-* 变量，也未定义局部变量；z-index 固定 100，占位用 visibility:hidden + pointer-events:none。
- 可通过 offsetTop/offsetBottom/target/className/attrs 定制；不能自定义固定层类名或标签。
- fixedStyle/placeholderStyle 以带 px 字符串内联输出。

### 禁止做法

- 不要仅传 offsetBottom 而忽略默认 offsetTop=0：判定先检查 offsetTop，可能优先进入顶部固定；需纯底部固定时显式传入 :offset-top="null"。
- 不要把 target 选择器未命中当作错误：解析失败会回退 window。
- 不要在 prop target 未变化时依赖自动重绑监听：只有 watch(() => props.target) 触发时才解绑旧目标并绑定新目标。
- 不要期望内容尺寸变化自动更新占位；仅 scroll/resize 触发时重新读取 offsetWidth/offsetHeight。
- 不要在非视口滚动容器中依赖 offsetBottom 的精确位置；计算公式混用 window.innerHeight 与 targetRect.bottom。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方依赖，rAF 节流。
- React 对应 components/react/affix.jsx：命名与默认导出 Affix，onChange 回调，style 数值由 React 转 px；React 检查 offsetTop !== null && !== undefined，且 effect 依赖 target/offset 会重绑监听。
- Vue 端 offsetTop 判定只检查 !== null；两端均用 fixedSide 互斥输出 --top/--bottom；Vue 用 bindListeners/unbindListeners + watch(target) 重绑监听，事件名为 change。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/affix.vue:1-138",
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
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Vue Affix 覆盖 E4b 2 条及回归「Affix marks only the active side and handles missing or changed target on both platforms」1 条（两端同时验证）：顶部固定/占位/px 样式/attrs/滚动解除 change、offsetBottom + target 函数、仅带命中侧类、target 缺失回退与 target 变更重绑、卸载移除监听。"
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
    "未在真实浏览器验证 position:fixed/sticky 视觉与滚动性能。",
    "底部固定公式混用 window.innerHeight 与 targetRect.bottom，非视口容器内的实际位置精度未验证。",
    "顶部判定优先于底部，纯底部固定仍需显式关闭 offsetTop；占位宽高无 ResizeObserver，仅随 scroll/resize 更新。"
  ]
}
```

<a id="component-color-picker"></a>
## ColorPicker

稳定ID：`component.color-picker`

源码：[components/vue/color-picker.vue](./source/components/vue/color-picker.vue.txt)、[components/css/color-picker.css](./source/components/css/color-picker.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中选择 hex/rgb/rgba 与透明度，并通过 v-model 获取字符串或 null。
- 需要预设色板、颜色文本输入严格校验与错误提示、HEX/RGB 输出格式切换。
- 需要键盘调整色相/透明度/饱和度明度与鼠标拖动滑块。

### 何时不用

- 需要 HSL/颜色名称/4 位 hex、无 # 的十六进制（如 ff0000）、吸管或 alpha 百分比输入时不要使用：parseColor 仅支持带 # 前缀的 3/6/8 位 hex 与 rgb()/rgba()（"bad" 等三字母词无效）。
- 需要触发按钮文本随内部选择即时更新时不要使用：文本读取 modelValue prop，色块与滑块来自内部 hsv/alpha；父级不回写 v-model 时二者可不一致。
- 需要固定错误提示 id 或自定义错误文案时不要使用：错误 id 由 useId 生成（wui-color-picker-input-error-<id>），文案固定「颜色格式无效」。
- 需要在 mousedown 合成事件不带 buttons=1 时触发滑块更新时注意：Vue 的 mousedown 处理复用 move 函数并要求 event.buttons === 1。

### 所需上下文

- 默认导出 SFC：import VueColorPicker from '../components/vue/color-picker.vue'；自动引入 ../css/color-picker.css。
- props：modelValue String 默认 null、presets Array 默认 13 个颜色数组（与 React DEFAULT_PRESETS 相同）、allowClear Boolean 默认 true、disabled Boolean 默认 false、format String 默认 "hex"、className String 默认 ""。
- emits：["update:modelValue", "change"]；滑块/键盘/合法输入/格式切换/预设/清除均同时 emit 两个事件，参数为文本或 null（无事件对象、无旧值）。
- defineOptions({ inheritAttrs: false }) 并 v-bind="$attrs" 落根 div；触发按钮 aria-haspopup="dialog" aria-label="颜色选择器" aria-expanded；面板 role="dialog" aria-label="颜色选择器"。
- parseColor 为内部函数（未导出）：要求 # 前缀的 3/6/8 位 hex（8 位含 alpha/255；"bad"、"ff0000" 无效，"#f00" 有效）、rgb()/rgba()（通道>255 返回 null，alpha 缺省 1 clamp 0..1）；非字符串/空串/非法返回 null。
- format 作为 activeFormat 初始值（ref(props.format)），并通过 watch(() => props.format) 在 prop 变更时同步 activeFormat；"rgb" 走 rgb()/rgba() 输出，其余按 hex 输出 #rrggbb 或 #rrggbbaa。
- 颜色文本输入 aria-label="颜色值"，无效时 aria-invalid="true" 且 aria-errormessage={errorId}，错误 p 的 id 同为 errorId；errorId = `wui-color-picker-input-error-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`，多实例唯一。

### 真实导入与路径基准

- {"syntax":"import VueColorPicker from '../components/vue/color-picker.vue';","relativeTo":"tests","path":"components/vue/color-picker.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、ref/computed/watch/onMounted/onBeforeUnmount 与颜色空间转换"}
- {"path":"components/css/color-picker.css","moduleSpecifier":"../css/color-picker.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue ColorPicker opens panel, emits update:modelValue/change for presets and input, and clears","minimal":true,"scenario":"最小可用：h(VueColorPicker, { modelValue: '#ff0000', 'onUpdate:modelValue': ..., onChange }) 打开面板点预设与清除"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue ColorPicker validates input, toggles format, handles allowClear/disabled, and closes on Escape/outside","minimal":false,"scenario":"无效输入 #12345 校验、blur 清理、HEX/RGB 切换、清除、allowClear/disabled 与 Escape/外点关闭"}
- {"path":"tests/batch-e4b-interaction.test.jsx","exportName":"Vue ColorPicker keyboard and mouse sliders emit formatted colors and watch modelValue","minimal":false,"scenario":"色相/透明度/饱和度键盘与鼠标拖动（buttons=1）、按钮过滤与 modelValue 同步滑块"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"ColorPicker rejects bare hex words, scopes error ids, restores focus on Escape, and watches format on both platforms","minimal":false,"scenario":"回归：parseColor 拒绝 bad/ff0000 且接受 #f00；多实例错误 id 唯一并关联 aria-errormessage；Escape 关闭并恢复触发按钮焦点；format prop 变化同步 activeFormat（React 与 Vue）。"}

### 属性与默认值

- {"name":"modelValue","type":"String | null","default":"null","notes":"触发按钮文本与预设选中判断来源；watch immediate 解析成功时同步内部 hsv/alpha，无效/空值保留旧内部颜色。"}
- {"name":"presets","type":"Array<string>","default":"() => 13 个默认颜色","notes":"色板按钮；点击成功后 emit update:modelValue 与 change，参数为预设原始颜色字符串。"}
- {"name":"allowClear","type":"Boolean","default":"true","notes":"控制面板 footer 是否渲染「清除」按钮。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"触发按钮 disabled、加 --disabled 类、点击不打开、面板不渲染。"}
- {"name":"format","type":"String","default":"\"hex\"","notes":"初始化 activeFormat；挂载后 format prop 变化通过 watch 同步 activeFormat；非 \"rgb\" 按 hex 输出。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 attrs class 合并到根 .wui-color-picker。"}
- {"name":"$attrs","type":"原生 div 属性与监听","default":"未提供","notes":"v-bind=\"$attrs\" 落根 div。"}
- {"name":"onUpdate:modelValue listener","type":"(text: string | null) => void","default":"undefined","notes":"对应 emit(\"update:modelValue\", text)，用于 v-model。"}
- {"name":"onChange listener","type":"(text: string | null) => void","default":"undefined","notes":"对应 emit(\"change\", text)，与 update:modelValue 同步触发。"}

### 事件签名

- {"name":"update:modelValue","signature":"(text: string | null) => void","notes":"滑块/键盘变更、合法输入、预设点击、格式切换、清除（null）时触发。"}
- {"name":"change","signature":"(text: string | null) => void","notes":"与 update:modelValue 同步触发，参数相同。"}
- {"name":"原生 click/keydown/mousedown/mousemove（内部）","signature":"DOM 事件","notes":"触发按钮点击 toggle；滑块/饱和度区响应 mousedown/mousemove/keydown；document mousedown 点击外部关闭，Escape 关闭并把焦点还给触发按钮（triggerRef.focus()）；onMounted 常挂、onBeforeUnmount 移除。"}

### 插槽

- {"name":"（无插槽）","notes":"面板与触发按钮结构固定，无自定义插槽。"}

### 状态契约

- 响应式状态：open、hsv ref([0,1,1])、alpha ref(1)、inputValue ref("")、invalid ref(false)、activeFormat ref(props.format)、rootRef、triggerRef；errorId 由 useId 生成（wui-color-picker-input-error-<id>）。
- rgb = computed(() => hsvToRgb(hsv.value[0], hsv.value[1], hsv.value[2]))；currentText = computed 按 activeFormat 格式化 rgb+alpha；trigger 文本直接使用 modelValue || '选择颜色'，swatch 背景使用 currentText。
- watch(() => props.modelValue, value => { parsed = parseColor(value); if (!parsed) return; hsv = rgbToHsv(...); alpha = parsed.alpha; }, { immediate: true })：挂载即同步，值无效/null 保留内部颜色。
- watch(() => props.format, value => { activeFormat.value = value; })：format prop 变更同步 activeFormat，currentText 与输入框占位随之切换。
- emitColor(nextRgb, nextAlpha)：按 activeFormat 生成文本并 emit update:modelValue、change；applyHsv(nextHsv, nextAlpha=alpha.value) 更新 hsv/alpha 后调用 emitColor。
- ratioFromEvent 使用 event.currentTarget.getBoundingClientRect()；宽高为 0 时对应坐标取 0；坐标 clamp [0,1]。
- 指针：onSbDown→onSbMove、onHueDown→onHueMove、onAlphaDown→onAlphaMove；三个 Move 均首先判断 event.buttons !== 1 则 return（因此 Vue 端 mousedown 也要求 buttons===1）；mousemove 同样要求 buttons===1；无 touch/pointer capture。
- 键盘：色相 ArrowRight/Up +step、Left/Down -step（shift 10）、Home 0、End 360；alpha +-0.01（shift 0.1）、Home 0、End 1；sb ArrowRight/Left 调 s ±step、ArrowUp/Down 调 v ±step（shift 0.1）；均 preventDefault 并 applyHsv。
- 输入框 onInputChange：inputValue=event.target.value；parseColor 失败 invalid=true（aria-errormessage 与错误 p 的 id 同用 errorId）并 return；成功 invalid=false、更新 hsv/alpha、按 activeFormat 生成文本并 emit 两事件。onInputBlur 清空 inputValue 与 invalid，不保留非法文本。
- 预设 handlePresetClick(color)：parseColor 失败 return；成功更新 hsv/alpha 并原样 emit update:modelValue、change(color)（不按 activeFormat 转格式）；selected 类比较 modelValue === color。
- toggleFormat()：activeFormat 在 rgb/hex 间切换，按当前 rgb/alpha 生成文本并 emit 两事件；handleClear()：重置 hsv=[0,1,1]、alpha=1、inputValue=''、invalid=false，emit null 两事件并 open=false。
- 关闭：onMounted 绑定 document mousedown（root 外点击 open=false，不改焦点）与 keydown（Escape open=false 并 triggerRef.focus() 恢复触发按钮焦点）；onBeforeUnmount 移除。

### 组合约束

- 适合 Vue 表单的主题色/标签色配置；面板 position:absolute z-index:100，容器 overflow:hidden 时会被裁剪。
- alpha 条通过内联 style 设置局部自定义属性 --wui-color-picker-alpha-color（CSS 回退 #000）；thumb transition 规则存在但基础未定义 transition。
- 饱和度明度区 role="application" 无 aria-valuenow；色相/透明度 role="slider" 带 aria-valuemin/max/now。
- 与 React 端相同实现逻辑，但事件系统为 update:modelValue/change 双 emit，且 mousedown 也检查 buttons===1。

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

- 通过 presets/allowClear/disabled/format（初始及 prop 变更同步）/className 与 attrs 定制；无法自定义面板结构或解析器。
- 组件未定义 --wui-*-* 局部变量（仅 CSS 内 --wui-color-picker-alpha-color 由内联 style 提供）；面板 280px、sb 160px、滑块 12px 等为硬编码。
- prefers-reduced-motion 下 thumb transition: none。
- 不导出 parseColor；如需要复用解析逻辑请使用 React 端的命名导出 parseColor 或自行实现。

### 禁止做法

- 不要期望 4 位 hex 或颜色名称合法；parseColor 仅支持带 # 的 3/6/8 位 hex 与 rgb()/rgba()，"bad"、"ff0000" 均无效。
- 不要期望预设在 rgb 格式下输出 rgb() 字符串；预设回调/emit 原样返回预设色值。
- 不要依赖固定错误提示 id 或自行拼接 wui-color-picker__input-error：实际 id 为 useId 生成的 wui-color-picker-input-error-<id>。
- 不要期望触发按钮文本随内部选择更新；文本来自 modelValue，色块/滑块来自内部 currentText，需父级回写 v-model。
- 不要期望 Escape 关闭后焦点留在原处：Escape 会把焦点还给触发按钮；点击外部关闭不改焦点。
- 不要在 Vue 滑块 mousedown 合成事件缺少 buttons:1 时期望更新（Vue 处理要求 event.buttons===1）。

### 跨平台及环境适配

- 仅 Vue 3.5 Web（script setup SFC）；无第三方依赖。
- React 对应 components/react/color-picker.jsx：默认与命名导出 ColorPicker 并额外命名导出 parseColor；onChange 单回调；mousedown 不检查 buttons，仅 mousemove 检查 buttons===1；value 同步为 useEffect（非 immediate，挂载后执行），format 同步为 useEffect([format])。
- Vue 端事件为 update:modelValue 与 change 双 emit，均单参数文本或 null；来源相同颜色算法与 DEFAULT_PRESETS 13 色。
- 两端均使用 useId 生成唯一错误 id（wui-color-picker-input-error-<id>）、Escape 关闭恢复触发按钮焦点、parseColor 要求 # 前缀、format prop 变更同步 activeFormat。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/color-picker.vue:1-368",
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
    "scope": "E4b 批 46 条 + 回归文件 18 条跨批用例；Vue ColorPicker 覆盖 E4b 3 条及回归「ColorPicker rejects bare hex words, scopes error ids, restores focus on Escape, and watches format on both platforms」1 条（两端同时验证）：打开面板/预设/输入/清除 emit 与 attrs、无效输入校验/唯一错误 id 关联/格式切换/allowClear/disabled、键盘与鼠标滑块（buttons 检查）、modelValue 同步、Escape 还焦点、format prop 同步。"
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
    "未在真实浏览器验证弹层定位、触摸拖动、读屏对 slider/application 朗读与颜色视觉。",
    "预设原样 emit、Vue mousedown 需 buttons=1 等源码行为仅记录。",
    "未验证 8 位 hex/rgba 输出在真实渲染中的透明度与色差。"
  ]
}
```
