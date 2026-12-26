# WineryUI batch-e1b-vue AI契约

从 contracts/batch-e1b-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-slider"></a>
## Slider

稳定ID：`component.slider`

源码：[components/vue/slider.vue](./source/components/vue/slider.vue.txt)、[components/css/slider.css](./source/components/css/slider.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在连续或离散步长范围内选择单个数值（如音量、透明度、阈值）。
- 需要 v-model 双向绑定，同时监听 update:modelValue 与 change。

### 何时不用

- 需要双滑块区间选择（range）或多滑块时不要用；当前仅支持单 thumb。
- 需要触摸指针（touch/pointer events）优化时需注意：当前拖拽仅监听 mouse 事件。

### 所需上下文

- Vue 3 SFC 编译环境（当前 vue 3.5.47 + @vitejs/plugin-vue 5.2.4）。
- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/slider.css。
- 使用 defineOptions({ inheritAttrs: false })：aria-label 从 $attrs 取出传给 thumb（默认 "滑块"），其余 $attrs 绑定根 div。

### 真实导入与路径基准

- {"syntax":"import WuiSlider from '../components/vue/slider.vue';","relativeTo":"tests","path":"components/vue/slider.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup / defineProps / defineEmits；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/slider.css","moduleSpecifier":"../css/slider.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider，当前仓库不存在 motion-v 依赖"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"Vue Slider 键盘与指针拖拽同时派发 update:modelValue 与 change","minimal":true,"scenario":"最小可用：defaultValue=7、step=5，键盘与拖拽均触发双事件"}

### 属性与默认值

- {"name":"modelValue","type":"Number | undefined","default":"undefined","notes":"受控值（modelValue !== undefined 即受控）；受控时不更新内部 ref，仅派发事件。渲染时不 clamp。"}
- {"name":"defaultValue","type":"Number","default":"0","notes":"非受控初始值，仅初始化 internal ref 时读取。"}
- {"name":"min","type":"Number","default":"0","notes":"最小值与 step 对齐基准。"}
- {"name":"max","type":"Number","default":"100","notes":"最大值；max === min 时百分比为 0。"}
- {"name":"step","type":"Number","default":"1","notes":"步长；<= 0 时 safeStep 回退为 1。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"根节点加 wui-slider--disabled，thumb 设 tabindex=-1 与 aria-disabled=true，忽略指针和键盘。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div 类名数组。"}
- {"name":"$attrs（含 aria-label）","type":"原生 div 属性","default":"aria-label 默认 \"滑块\"","notes":"aria-label 仅传给 thumb[role=slider]，其余 $attrs（class/style/data-* 等）经 v-bind=\"rootAttrs\" 落到根 div。"}

### 事件签名

- {"name":"update:modelValue","signature":"(next: number) => void","notes":"键盘或指针每次 commit 均派发 number（不是原生 Event），供 v-model 使用。"}
- {"name":"change","signature":"(next: number) => void","notes":"每次 commit 均与 update:modelValue 一同派发，即使夹取后数值未变化（与 Vue Rate 的 change 去重不同）。"}

### 插槽

- {"name":"（无插槽）","notes":"轨道、thumb 与右侧数值均固定渲染，不使用插槽。"}

### 状态契约

- controlled = computed(() => props.modelValue !== undefined)；非受控时 internal 由 defaultValue 初始化。
- dragging 为 true 时通过 watch 在 document 挂载 mousemove/mouseup，置 false 时移除；onBeforeUnmount 兜底清理。
- 轨道宽度为 0 时 valueFromClientX 返回当前值。
- 键盘支持 ArrowRight/Up（+step）、ArrowLeft/Down（-step）、Home（min）、End（max）、PageUp/Down（±10×step），均 preventDefault 后走 clamp。

### 组合约束

- 根 div 无 role，role=slider 在内部 thumb；外部 <label for> 不会自动关联 div，需传 aria-label。
- 右侧 .wui-slider__value 带 aria-hidden="true"。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"轨道高度（×0.75）、thumb 尺寸（×2.5）与根间距（×2）"}
- {"name":"--winery-border","usage":"轨道底色"}
- {"name":"--winery-radius-control","usage":"轨道与填充圆角"}
- {"name":"--winery-accent","usage":"填充色与 thumb 2px 边框"}
- {"name":"--winery-surface","usage":"thumb 底色"}
- {"name":"--winery-focus","usage":"thumb :focus-visible 2px 轮廓"}
- {"name":"--winery-text-label-size","usage":"右侧数值文字字号"}
- {"name":"--winery-text-secondary","usage":"右侧数值文字颜色"}

### 允许定制

- 用 className 或 $attrs.class 追加类，用 aria-label 提供可访问名称；不要删除 wui-slider 基础类。
- 无 --wui-* 局部变量，尺寸由 --winery-layout-base-unit 派生。

### 禁止做法

- 不要用 React 的 value / onChange 写法期待 v-model 生效；Vue 端受控 prop 是 modelValue。
- 不要把 change 回调参数当原生 Event（拿不到 event.target.value，参数是 number）。
- 不要在 change 里做「值变化才去重」的假设，滑块每次 commit 都会派发 change。
- 不要传默认插槽期待自定义 thumb，组件没有插槽出口。

### 跨平台及环境适配

- Vue 3 SFC；与 React components/react/slider.jsx 共享 slider.css 与键盘/拖拽算法。
- 当前仓库没有 motion-v 依赖，本组件也未使用任何 JS 动画库。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/slider.vue:1-132",
      "components/css/slider.css:1-44"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Slider 共 5 条用例通过（React 3 + Vue 2）：Vue 键盘与指针拖拽双事件、aria-label 仅落 thumb、禁用态忽略交互且不派发事件。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证拖拽与触摸输入（无 pointer/touch 监听）。",
    "未验证读屏播报与 SSR 挂载。"
  ]
}
```

<a id="component-rate"></a>
## Rate

稳定ID：`component.rate`

源码：[components/vue/rate.vue](./source/components/vue/rate.vue.txt)、[components/css/rate.css](./source/components/css/rate.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要 1–N 星（可含 0.5 半星）的评分录入并用 v-model 绑定。
- 需要区分「每次值同步」（update:modelValue）与「值实际变化后的提交」（change）。

### 何时不用

- 需要点击当前星再次清零时不要用：再次点击同一星仍提交该星分值，不归零。
- 需要自定义图标插槽时不要用：星形固定为文本 ★。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/rate.css。
- defineOptions({ inheritAttrs: false }) + 根节点 v-bind="$attrs"；aria-label 默认 "评分"。
- 半星判定依赖 getBoundingClientRect().width；无布局宽度时点击回退为整星。

### 真实导入与路径基准

- {"syntax":"import WuiRate from '../components/vue/rate.vue';","relativeTo":"tests","path":"components/vue/rate.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup / defineProps / defineEmits；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/rate.css","moduleSpecifier":"../css/rate.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider，当前仓库不存在 motion-v 依赖"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"Vue Rate 受控模式下 update:modelValue 每次都派发，change 仅在值变化时派发","minimal":true,"scenario":"最小可用：受控 modelValue=2，重复点第 2 星只发 update:modelValue"}

### 属性与默认值

- {"name":"modelValue","type":"Number | undefined","default":"undefined","notes":"受控分值；modelValue !== undefined 时不更新内部 ref。"}
- {"name":"defaultValue","type":"Number","default":"0","notes":"非受控初始分值；0 时所有星 aria-checked=false，第 1 星保留 tabindex=0。"}
- {"name":"count","type":"Number","default":"5","notes":"渲染的星星数量。"}
- {"name":"allowHalf","type":"Boolean","default":"false","notes":"允许半星；键盘步长 0.5，Home 跳到 0.5（非半星模式 Home 跳到 1）。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"button 设 disabled，模板事件用 !disabled 守卫，忽略悬停/点击/键盘。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div 类名数组。"}
- {"name":"$attrs（含 aria-label）","type":"原生 div 属性","default":"aria-label 默认 \"评分\"","notes":"v-bind=\"$attrs\" 与 :aria-label 绑定到根 div[role=radiogroup]。"}

### 事件签名

- {"name":"update:modelValue","signature":"(next: number) => void","notes":"每次点击或键盘提交都派发（即使 next 与当前值相同），供 v-model 同步；与 React onChange 的去重不同，change 才与 React onChange 一样仅在值变化时派发。"}
- {"name":"change","signature":"(next: number) => void","notes":"仅当 next !== previous 时派发（源码注释对标 Element Plus 提交语义）。"}

### 插槽

- {"name":"（无插槽）","notes":"星星固定渲染 ★，无自定义图标插槽。"}

### 状态契约

- activeStar = min(count, max(1, ceil(current || 0))) 控制 roving tabindex；checkedStar = current > 0 ? activeStar : 0。
- hoverValue 在 mouseenter/mousemove/focus 时预览，mouseleave/blur 时清空，不派发事件。
- 键盘调节后调用对应星 node.focus() 移动焦点。
- 模板内 ref="starRefs" 位于 v-for 中，键盘导航依赖 Vue 3.5 收集的数组顺序。

### 组合约束

- 与 React 端关键差异：Vue 的 change 做了 next !== previous 去重，React 的 onChange 未去重；迁移逻辑时不要混用。
- 原生 button 同时指定 role=radio，读屏兼容性未实测。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"星间距（×0.25）、内边距（×0.25）与半星伪元素左偏移"}
- {"name":"--winery-text-muted","usage":"未选星与半星底层颜色"}
- {"name":"--winery-font-body","usage":"星形字体族"}
- {"name":"--winery-text-body-lg-size","usage":"星形字号"}
- {"name":"--winery-motion-feedback-duration","usage":"颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"颜色过渡曲线"}
- {"name":"--winery-warning","usage":"选中/悬停/半星高亮色"}
- {"name":"--winery-focus","usage":":focus-visible 轮廓色"}
- {"name":"--winery-radius-control","usage":"焦点轮廓圆角"}

### 允许定制

- 通过 className 或 $attrs 追加类；无 --wui-* 局部变量。
- prefers-reduced-motion: reduce 下关闭颜色 transition。

### 禁止做法

- 不要用 value / onChange 替代 modelValue / update:modelValue（Vue 中 onChange 监听的是 change emit，且值不变时不触发）。
- 不要依赖 change 在重复点击同一星时触发；需要每次同步请监听 update:modelValue。
- 不要传默认插槽期待替换 ★ 图标，组件不渲染插槽。
- 不要在无布局环境（jsdom 默认 width=0）断言按 clientX 判定的半星点击。

### 跨平台及环境适配

- Vue 3 SFC；与 React components/react/rate.jsx 共享 rate.css 与视觉配方。
- 事件模型：update:modelValue 每次提交都派发，change 与 React onChange 均为去重后的提交事件。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/rate.vue:1-114",
      "components/css/rate.css:1-42"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Rate 共 5 条用例通过（React 3 + Vue 2）：Vue 受控下 update:modelValue 每次都派发、change 去重、半星键盘步进（Home=0.5、End=count）与焦点移动、禁用态。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证半星 ::before 视觉裁剪与 v-for ref 数组在动态增删 count 时的顺序。",
    "未验证读屏朗读。"
  ]
}
```

<a id="component-tooltip"></a>
## Tooltip

稳定ID：`component.tooltip`

源码：[components/vue/tooltip.vue](./source/components/vue/tooltip.vue.txt)、[components/css/tooltip.css](./source/components/css/tooltip.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要零 JS 状态、纯 CSS 驱动的悬停/聚焦文字提示。
- 需要屏幕阅读器或测试在页面加载后即可查询到 role=tooltip 文本的场景。

### 何时不用

- 需要点击触发、受控开合（v-model:open）、动态挂载/卸载或退场动画时不要用（可考虑 Popover）。
- 需要富文本/HTML 提示内容或 content 插槽时不要用，content 仅支持 String 纯文本插值。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/tooltip.css。
- defineOptions({ inheritAttrs: false }) + 根 span v-bind="$attrs"。
- 显隐完全依赖 tooltip.css 的 opacity 与 pointer-events: none，组件没有任何 script 状态。

### 真实导入与路径基准

- {"syntax":"import WuiTooltip from '../components/vue/tooltip.vue';","relativeTo":"tests","path":"components/vue/tooltip.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup / defineProps / defineEmits；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/tooltip.css","moduleSpecifier":"../css/tooltip.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider，当前仓库不存在 motion-v 依赖"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"Vue Tooltip 内容节点始终常驻 DOM，由 CSS hover / focus-within 控制显隐","minimal":true,"scenario":"最小可用：<WuiTooltip content=\"提示\"><button>触发</button></WuiTooltip>"}

### 属性与默认值

- {"name":"content","type":"String","default":"undefined","notes":"纯文本插值 {{ content }}，不做 v-html；未传时浮层仅有空文本与箭头。"}
- {"name":"$attrs","type":"原生 span 属性","default":"未提供","notes":"v-bind=\"$attrs\" 落到根 span.wui-tooltip（如 class、style、data-*）。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"无 defineEmits，无 JS 显隐回调；原生事件可经 $attrs（如 onClick）落到根 span。"}

### 插槽

- {"name":"default","usage":"触发器内容，渲染在浮层节点之后。"}
- {"name":"content（不支持，传入会被忽略）","usage":"模板中没有 <slot name=\"content\">，仅插值 props.content。"}

### 状态契约

- 无响应式状态：role=tooltip 节点从首次渲染起就常驻 DOM。
- 默认 opacity: 0 + pointer-events: none；.wui-tooltip:hover 或 :focus-within 时 opacity: 1。
- 过渡时长/曲线取 --winery-motion-status-duration / --winery-motion-status-easing；prefers-reduced-motion: reduce 时 transition: none。
- 无 placement prop：固定默认顶部居中，共享 CSS 的 --bottom/--left/--right 方位类不会被 SFC 自动应用；无 JS 定位、无 Esc 关闭、无 aria-describedby 自动关联。

### 组合约束

- 与 React Tooltip 的关键差异：React 端关闭时节点不挂载（AnimatePresence 卸载），Vue 端始终挂载；写跨端测试或读屏逻辑时不可假设节点不存在。
- CSS 固定 white-space: nowrap，长文本不换行。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"浮层偏移（×2）、内边距（×1 / ×2）"}
- {"name":"--winery-surface","usage":"浮层与箭头底色"}
- {"name":"--winery-border-strong","usage":"浮层 1px 边框与箭头描边"}
- {"name":"--winery-text-body-size","usage":"正文字号及 --large 修饰类字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text","usage":"正文颜色"}
- {"name":"--winery-motion-status-duration","usage":"CSS opacity 过渡时长"}
- {"name":"--winery-motion-status-easing","usage":"CSS opacity 过渡曲线"}
- {"name":"--winery-text-caption-size","usage":"CSS --small 修饰类字号（组件不输出该类）"}
- {"name":"--winery-accent","usage":"CSS --primary 修饰类背景（组件不输出该类）"}
- {"name":"--winery-accent-contrast","usage":"CSS --primary / --secondary 文字色"}
- {"name":"--winery-text-secondary","usage":"CSS --secondary 修饰类背景"}

### 允许定制

- 可通过 $attrs.class 追加类；无 --wui-* 局部变量。
- tooltip.css 中的 --large / --small / --primary / --secondary 需调用方手动加到根类才生效，且作用于根 span 而非浮层气泡。

### 禁止做法

- 不要假设未悬停时 role=tooltip 不在 DOM 中，也不要用 v-if 心智写断言。
- 不要传 #content 插槽或 v-html 富文本，组件不支持且会忽略 content 插槽。
- 不要传 v-model:open、trigger、placement 等 props，当前均未声明（共享 CSS 虽新增方位类，SFC 不会自动应用）。
- 不要依赖自动 aria-describedby 或 Esc 关闭。

### 跨平台及环境适配

- Vue 3 SFC，零依赖（不引入 motion）。
- React 对应 components/react/tooltip.jsx 使用 motion 挂载/卸载节点；共享 CSS 的方位类仅在 React 端接线，两端 DOM 生命周期不同。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/tooltip.vue:1-19",
      "components/css/tooltip.css:1-100"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 30 条用例全部通过；Tooltip 5 条（Vue 2 + React 3）：Vue 内容节点常驻 DOM、$attrs 透传、无 aria-describedby、content 纯文本插值且忽略 content 插槽。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证 :focus-within 与 hover 的视觉效果及窄屏溢出。",
    "未做 WCAG 1.4.13 与读屏关联验收。"
  ]
}
```

<a id="component-popover"></a>
## Popover

稳定ID：`component.popover`

源码：[components/vue/popover.vue](./source/components/vue/popover.vue.txt)、[components/css/popover.css](./source/components/css/popover.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要点击或悬停展开补充说明、富文本或轻量交互内容（#content 插槽）。
- 需要 v-model:open 受控开合或 openChange 事件通知。

### 何时不用

- 需要模态焦点陷阱、遮罩或打开后自动聚焦浮层时改用 Modal/Drawer。
- 只需要纯 CSS hover 文本提示时可用更轻量的 Tooltip。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/popover.css。
- defineOptions({ inheritAttrs: false }) + 根 span v-bind="$attrs"。
- content prop 类型为 String；富文本或组件内容必须使用 #content 插槽。

### 真实导入与路径基准

- {"syntax":"import WuiPopover from '../components/vue/popover.vue';","relativeTo":"tests","path":"components/vue/popover.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup / defineProps / defineEmits；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/popover.css","moduleSpecifier":"../css/popover.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider，当前仓库不存在 motion-v 依赖"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"Vue Popover 点击 / Escape / 外部点击切换开合，content 插槽优先于 content 文本属性","minimal":true,"scenario":"最小可用：默认插槽放触发器，#content 放富内容"}

### 属性与默认值

- {"name":"trigger","type":"String","default":"\"click\"","notes":"'click' | 'hover'；click 模式响应触发器 click 与非原生控件的 Enter/Space，hover 模式在根节点 mouseenter/mouseleave 开合。"}
- {"name":"content","type":"String","default":"\"\"","notes":"纯文本内容；当提供 #content 插槽时作为 <slot name=\"content\"> 的兜底内容被覆盖。"}
- {"name":"placement","type":"String","default":"\"bottom\"","notes":"'top' | 'bottom' | 'left' | 'right'，直接拼接 wui-popover__content--<placement>。"}
- {"name":"open","type":"Boolean | undefined","default":"undefined","notes":"open !== undefined 即受控；组件只派发事件，不自行修改受控状态。"}
- {"name":"defaultOpen","type":"Boolean","default":"false","notes":"非受控初始开合状态。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 span 类名数组。"}
- {"name":"$attrs","type":"原生 span 属性","default":"未提供","notes":"v-bind=\"$attrs\" 落到根 span.wui-popover。"}

### 事件签名

- {"name":"update:open","signature":"(next: boolean) => void","notes":"供 v-model:open 使用；点击、Enter/Space、Escape、外部 mousedown、hover 进出时派发。"}
- {"name":"openChange","signature":"(next: boolean) => void","notes":"与 update:open 同机派发（模板写 @open-change 或 props onOpenChange）。"}

### 插槽

- {"name":"default","usage":"触发器内容，渲染在 span.wui-popover__trigger[role=button][tabindex=0] 内。"}
- {"name":"content","usage":"浮层内容，优先于 content String prop；渲染在 div[role=tooltip] 内。"}

### 状态契约

- controlled = computed(() => props.open !== undefined)；非受控时 innerOpen 由 defaultOpen 初始化。
- watch(isOpen, ..., { immediate: true })：打开时挂载 document mousedown 外部点击关闭，关闭时移除；onBeforeUnmount 清理。
- 内容节点使用 v-if="isOpen"，关闭立即从 DOM 移除（无过渡动画），且关闭时不输出 aria-controls。
- 触发器内嵌原生控件（button, a[href], input, select, textarea）时，Enter/Space 不重复切换。

### 组合约束

- 与 React 端差异：Vue 的 content prop 仅收 String，富内容必须走 #content 插槽（React 的 content 收 ReactNode）。
- 触发器本身有 role=button，children 内再放原生 button 会产生嵌套按钮角色。

### 设计令牌

- {"name":"--winery-radius-control","usage":"触发器圆角"}
- {"name":"--winery-focus","usage":"触发器 :focus-visible 轮廓"}
- {"name":"--winery-surface","usage":"浮层背景"}
- {"name":"--winery-border","usage":"浮层 1px 边框"}
- {"name":"--winery-radius-card","usage":"浮层圆角"}
- {"name":"--winery-shadow-overlay","usage":"浮层阴影"}
- {"name":"--winery-layout-base-unit","usage":"浮层内边距（×1.5）"}
- {"name":"--winery-text","usage":"浮层文字颜色"}
- {"name":"--winery-text-body-size","usage":"浮层字号"}

### 允许定制

- 用 #content 插槽与 className 定制；无 --wui-* 局部变量。
- 浮层 z-index: 100、min-width: 150px、四向偏移 8px 为 CSS 固定值。

### 禁止做法

- 不要用 v-model（默认 modelValue）控制开合，应使用 v-model:open（open + update:open）。
- 不要向 content prop 传 HTML 字符串期待富文本渲染（Vue 会按纯文本转义），富内容请用 #content 插槽。
- 不要在受控 open 模式下期待 Esc/外部点击自动关闭，父级必须更新 open。
- 不要把浮层当模态对话框使用（role 固定为 tooltip，无焦点管理）。

### 跨平台及环境适配

- Vue 3 SFC，不依赖 motion；与 React components/react/popover.jsx 共享 popover.css。
- 事件为 update:open + openChange，对应 React 的 open + onOpenChange。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/popover.vue:1-87",
      "components/css/popover.css:1-31"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Popover 共 5 条用例通过（React 3 + Vue 2）：Vue 点击/Escape/外部 mousedown、update:open 与 openChange 双事件、#content 插槽优先级、hover 模式。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证四向定位与视口溢出翻转。",
    "未验证读屏对嵌套触发器与 #content 交互元素的朗读。"
  ]
}
```

<a id="component-dropdown"></a>
## Dropdown

稳定ID：`component.dropdown`

源码：[components/vue/dropdown.vue](./source/components/vue/dropdown.vue.txt)、[components/css/dropdown.css](./source/components/css/dropdown.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要从扁平选项中单选并用 v-model 绑定 string | number。
- 需要键盘 ↑↓/Home/End 跳过禁用项、Enter/Space 选中、Escape/Tab/外部点击关闭。

### 何时不用

- 需要多选、搜索、分组或受控菜单开合（v-model:open）时不要用。
- 需要对禁用触发器做程序化 click 也绝对拦截时已由 toggle() 的 disabled 守卫覆盖；不要绕过组件直接修改内部 open 状态。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/dropdown.css。
- defineOptions({ inheritAttrs: false }) + 根 div v-bind="$attrs"。
- 动画使用 Vue 内置 <Transition name="wui-dropdown">，不依赖 motion。

### 真实导入与路径基准

- {"syntax":"import WuiDropdown from '../components/vue/dropdown.vue';","relativeTo":"tests","path":"components/vue/dropdown.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup / defineProps / defineEmits；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/dropdown.css","moduleSpecifier":"../css/dropdown.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider，当前仓库不存在 motion-v 依赖"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"Vue Dropdown 键盘与点击选项派发 update:modelValue 和 change 并关闭菜单","minimal":true,"scenario":"最小可用：options 含 disabled 项，键盘与点击选中"}

### 属性与默认值

- {"name":"options","type":"Array<{ value: string | number, label: string, disabled?: boolean }>","default":"() => []","notes":"扁平选项；key 为 String(option.value)，选中用 === 比较。"}
- {"name":"modelValue","type":"String | Number | undefined","default":"undefined","notes":"受控选中值；modelValue !== undefined 时不更新内部 inner。"}
- {"name":"defaultValue","type":"String | Number | undefined","default":"undefined","notes":"非受控初始值。"}
- {"name":"placeholder","type":"String","default":"\"请选择\"","notes":"未匹配到选中项时显示。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"按钮设 disabled 并追加 wui-dropdown--disabled；handleKeydown 与 toggle() 均检查 props.disabled，程序化 click 也不会展开。"}
- {"name":"placement","type":"String","default":"\"bottomLeft\"","notes":"'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'，非法值回退 bottomLeft。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 时追加 wui-dropdown--<size>（CSS 支持 large / small）。"}
- {"name":"label","type":"String","default":"\"下拉选择\"","notes":"触发按钮与 listbox 的 aria-label。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div 类名数组。"}
- {"name":"$attrs","type":"原生 div 属性","default":"未提供","notes":"v-bind=\"$attrs\" 落到根 div.wui-dropdown。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string | number) => void","notes":"选中可用选项时派发 option.value，供 v-model 使用。"}
- {"name":"change","signature":"(value: string | number) => void","notes":"与 update:modelValue 同时派发（即使重复选中同一项也不去重）。"}

### 插槽

- {"name":"（无插槽）","notes":"触发器与选项内容由 props 渲染，无自定义选项/触发器插槽。"}

### 状态契约

- open 为内部 ref，不支持外部受控；activeIndex 初始 -1，打开时指向首个或最后一个可用项。
- moveActive 在可用项内移动并夹取边界，不循环。
- close(restoreFocus)：选中与 Escape 传 true 恢复触发器焦点；外部 mousedown 与 Tab 传 false。
- toggle() 与 handleKeydown 均检查 props.disabled，禁用时程序化 click/keydown 也不会展开菜单。
- 关闭时 <Transition> 播放离场过渡，aria-expanded 立即变 false，节点待过渡结束后移除。

### 组合约束

- 触发器为 button[aria-haspopup=listbox]（无 role=combobox），焦点始终留在按钮上，菜单 @mousedown.prevent 阻止焦点转移。
- watch(open) 挂载/移除 document mousedown，onBeforeUnmount 清理。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根间距、触发器内边距、菜单最大高度（×40）、选项内边距与最小宽度"}
- {"name":"--winery-font-body","usage":"触发器与选项字体族"}
- {"name":"--winery-border-strong","usage":"触发器底线与菜单边框"}
- {"name":"--winery-text-body-size","usage":"触发器与选项字号"}
- {"name":"--winery-text-body-line-height","usage":"触发器与选项行高"}
- {"name":"--winery-text","usage":"触发器文字、高亮/选中项与 caret 颜色"}
- {"name":"--winery-motion-feedback-duration","usage":"边线与选项背景/文字过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"反馈过渡曲线"}
- {"name":"--winery-text-muted","usage":"禁用态、占位与禁用选项颜色"}
- {"name":"--winery-focus","usage":"触发器 :focus-visible 轮廓"}
- {"name":"--winery-surface","usage":"菜单背景"}
- {"name":"--winery-shadow-overlay","usage":"菜单阴影"}
- {"name":"--winery-text-secondary","usage":"选项默认文字色"}
- {"name":"--winery-surface-alt","usage":"hover 与高亮背景"}
- {"name":"--winery-text-label-weight","usage":"选中项字重"}
- {"name":"--winery-motion-navigation-duration","usage":"<Transition> 展开/收起过渡时长"}
- {"name":"--winery-motion-navigation-easing","usage":"<Transition> 过渡曲线"}

### 允许定制

- 通过 options、placement、size、label、className 或 $attrs 配置；无 --wui-* 局部变量。
- 与 React 不同，Vue 的展开/收起过渡时长与曲线真实读取 --winery-motion-navigation-*。

### 禁止做法

- 不要用 value / onChange 替代 v-model；change 在 Vue 中是 emit('change', value)，不是原生 change 事件。
- 不要传 v-model:open / onOpenChange，菜单开合不可外部受控。
- 不要用 getByRole('combobox') 定位触发器，实际角色是 button。
- 不要在禁用态期待程序化 click 能展开菜单：toggle() 检查 props.disabled 会直接返回；也不要在离场过渡完成前断言菜单节点已移出 DOM。

### 跨平台及环境适配

- Vue 3 SFC；与 React components/react/dropdown.jsx 共享 dropdown.css（同时兼容驼峰 bottomLeft 与短横线 bottom-left 类名）。
- 动画由 motion（React）换成 Vue <Transition>，并真实消费 navigation 时长/曲线令牌。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/dropdown.vue:1-178",
      "components/css/dropdown.css:1-154"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Dropdown 共 5 条用例通过（React 3 + Vue 2）：Vue 键盘跳过禁用项、点击/Enter 选中双事件、禁用态键盘与程序化 click 守卫、外部 mousedown 关闭、topRight 类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证 Transition 离场时长与菜单滚动。",
    "未验证读屏对 aria-activedescendant 的播报。"
  ]
}
```

<a id="component-alert"></a>
## Alert

稳定ID：`component.alert`

源码：[components/vue/alert.vue](./source/components/vue/alert.vue.txt)、[components/css/alert.css](./source/components/css/alert.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在页面内联展示 info / success / warning / danger 提示。
- 需要用 description 纯文本或默认插槽富文本展示正文，并可选内置关闭按钮。

### 何时不用

- 需要自动消失或全局通知时不要用（可考虑 Message/Notification）。
- 需要关闭后自动卸载时不要只依赖 close 事件：组件的 closable 只反射按钮并 emit close，由父级决定是否移除。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/alert.css。
- defineOptions({ inheritAttrs: false })，根 div v-bind="$attrs"：外部 class/style/id/data-* 会落到根节点并与内置类合并。
- 推荐使用 danger 作为错误变体；variant="error" 会归一为 danger（wui-alert--danger + role=alert）。

### 真实导入与路径基准

- {"syntax":"import WuiAlert from '../components/vue/alert.vue';","relativeTo":"tests","path":"components/vue/alert.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup / defineProps / defineEmits；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/alert.css","moduleSpecifier":"../css/alert.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider，当前仓库不存在 motion-v 依赖"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"Vue Alert 支持 description、默认插槽与 closable 关闭事件，error 归一为 danger 并透传 $attrs","minimal":true,"scenario":"最小可用：<WuiAlert variant=\"warning\" title=\"注意\" description=\"...\" />"}

### 属性与默认值

- {"name":"variant","type":"String","default":"\"info\"","notes":"'info' | 'success' | 'warning' | 'danger' | 'error'；error 归一为 danger；info 不追加修饰类；仅 danger 输出 role=alert，其余一律 role=status。"}
- {"name":"title","type":"String","default":"undefined","notes":"非空时渲染 div.wui-alert__title（CSS text-transform: uppercase）。"}
- {"name":"description","type":"String","default":"undefined","notes":"无默认插槽时作为 div.wui-alert__desc 的兜底文本；有默认插槽时被插槽覆盖。"}
- {"name":"closable","type":"Boolean","default":"false","notes":"为真时追加 wui-alert--dismissible 并渲染 button.wui-alert__close（aria-label=\"关闭\"）；点击时 emit close。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div 类名数组；与 $attrs.class 合并。"}
- {"name":"$attrs","type":"原生 div 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 落到根 div.wui-alert，外部 id/class/style/data-* 均透传。"}

### 事件签名

- {"name":"close","signature":"(event: MouseEvent) => void","notes":"点击内置关闭按钮时 emit 原生 MouseEvent；组件不自动隐藏或卸载。"}

### 插槽

- {"name":"default","usage":"正文内容；v-if=\"description || $slots.default\" 控制 .wui-alert__desc 是否渲染，<slot>{{ description }}</slot> 使插槽优先于 description。"}

### 状态契约

- 无内部状态、无 JS 动画（纯 div，不使用 motion）。
- title 与 description/$slots.default 分别按 truthy 条件渲染。
- closable 只渲染关闭按钮并 emit close，不管理自身移除；由父级 v-if/state 控制。
- 根节点绑定 $attrs 并按归一后的 variant 输出 role。

### 组合约束

- 与 React 端差异：Vue 多一个 description String prop 与默认插槽兜底；React 只有 title + children。
- 两端一致：均支持 closable/onClose 或 close、error 归一为 danger、根属性透传。

### 设计令牌

- {"name":"--winery-border","usage":"四周 1px 边框"}
- {"name":"--winery-accent","usage":"默认（info）左侧 2px 色条"}
- {"name":"--winery-surface-alt","usage":"告警背景色"}
- {"name":"--winery-layout-base-unit","usage":"内边距（×2 / ×3）与标题正文间距（×1）"}
- {"name":"--winery-font-body","usage":"字体族"}
- {"name":"--winery-success","usage":"success 左侧色条"}
- {"name":"--winery-warning","usage":"warning 左侧色条"}
- {"name":"--winery-danger","usage":"danger 左侧色条"}
- {"name":"--winery-text-label-size","usage":"标题字号"}
- {"name":"--winery-text-label-weight","usage":"标题字重"}
- {"name":"--winery-text-label-tracking","usage":"标题字距"}
- {"name":"--winery-text","usage":"标题颜色"}
- {"name":"--winery-text-body-size","usage":"正文字号及 --large 修饰类字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text-secondary","usage":"正文颜色"}
- {"name":"--winery-text-caption-size","usage":"CSS --small 修饰类字号（组件不输出该类）"}
- {"name":"--winery-text-muted","usage":"CSS .wui-alert__close 颜色（组件未实现该节点）"}
- {"name":"--winery-surface","usage":"关闭按钮 hover 背景"}
- {"name":"--winery-radius-control","usage":"关闭按钮圆角"}
- {"name":"--winery-text-body-lg-size","usage":"关闭按钮 × 字号"}
- {"name":"--winery-focus","usage":"关闭按钮 focus-visible 轮廓色"}

### 允许定制

- 通过 variant、title、description、closable、className、默认插槽或 $attrs 定制。
- CSS 中的 --large / --small 修饰类仍未接线；--dismissible / .wui-alert__close 已接线。

### 禁止做法

- 不要期待 closable 自动移除 Alert；请在 close 回调中更新父级状态。
- 不要假设 close 事件会收到自定义 payload；参数是原生 MouseEvent。
- 不要同时传 description 与默认插槽并期待两者拼接显示，插槽会完全覆盖 description。

### 跨平台及环境适配

- Vue 3 SFC，零动画依赖；与 React components/react/alert.jsx 共享 alert.css。
- React 端额外导出 onClose 回调并透传 rest，Vue 端通过 close 事件与 $attrs 达成同等能力。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/alert.vue:1-49",
      "components/css/alert.css:1-80"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Alert 共 5 条用例通过（React 3 + Vue 2）：Vue 语义角色与 error 归一、description 与默认插槽优先级、closable/close 与 $attrs 透传、默认无关闭按钮与插槽组合关闭。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证视觉排印（标题 uppercase）与动态插入播报。",
    "未做 SSR 与读屏验收。"
  ]
}
```
