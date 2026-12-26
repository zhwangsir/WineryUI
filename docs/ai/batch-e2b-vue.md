# WineryUI batch-e2b-vue AI契约

从 contracts/batch-e2b-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-skeleton"></a>
## Skeleton

稳定ID：`component.skeleton`

源码：[components/vue/skeleton.vue](./source/components/vue/skeleton.vue.txt)、[components/css/skeleton.css](./source/components/css/skeleton.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 数据加载期间需要按最终版面轮廓展示文本行、标题或头像占位。
- 需要通过 width / height 覆盖尺寸，同时需要透传 id、class 或 data-* 做样式扩展与测试定位。

### 何时不用

- 需要自定义骨架内部结构（多行/头像组合插槽）时，应在外部组合多个 Skeleton。

### 所需上下文

- 应用入口加载一次 tokens/dist/wineryui.css；SFC 自身引入 ../css/skeleton.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false }) 且根 span 首部 v-bind="$attrs"。
- class 与组件类数组合并，id/data-* 透传；role / aria-busy / aria-label 绑定写在 v-bind="$attrs" 之后，不可被 $attrs 覆盖。

### 真实导入与路径基准

- {"syntax":"import WuiSkeleton from '../components/vue/skeleton.vue';","relativeTo":"tests","path":"components/vue/skeleton.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/skeleton.css","moduleSpecifier":"../css/skeleton.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Skeleton 输出相同 ARIA 与变体类；数字 width/height 自动补 px，带单位字符串原样保留","minimal":true,"scenario":"最小可用：<WuiSkeleton variant=\"title\" :width=\"120\" :height=\"32\" /> 或 width=\"120px\""}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"Vue Skeleton 演示（showcase/src/vue/LegacyExamples.vue:104-105）","minimal":false,"scenario":"<WuiSkeleton variant=\"title\" /> 与默认 <WuiSkeleton />"}
- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Skeleton 通过 v-bind=\"$attrs\" 透传 id / class / data-*","minimal":false,"scenario":"<WuiSkeleton id=\"s\" class=\"extra\" data-testid=\"sk\" />"}

### 属性与默认值

- {"name":"variant","type":"String","default":"\"text\"","notes":"直接拼接为 wui-skeleton--<variant>。JSDoc/常规用法为 text / title / circle；CSS 另含 --large / --small 规则。"}
- {"name":"width","type":"String | Number","default":"undefined","notes":"写入 :style=\"sizeStyle\"：数字自动补 px（如 :width=\"48\" → 48px），字符串原样使用（如 \"50%\"、\"2rem\"）。"}
- {"name":"height","type":"String | Number","default":"undefined","notes":"同 width：数字自动补 px，字符串原样使用。"}
- {"name":"$attrs","type":"原生 span 属性、class、style、事件监听器","default":"未提供","notes":"inheritAttrs: false + 根节点首部 v-bind=\"$attrs\"；class 与组件类数组合并，id/data-* 透传；role/aria-busy/aria-label 写在后面，不可覆盖同名内置属性。"}

### 事件签名

- {"name":"（无自定义 emit）","signature":"—","notes":"未声明 defineEmits；可通过 $attrs 透传原生事件（如 onClick）。注意透传的原生事件是 DOM Event。"}

### 插槽

- {"name":"（无插槽）","notes":"模板未声明 <slot />，默认插槽内容不会被渲染。"}

### 状态契约

- 无内部响应式状态（仅 sizeStyle computed）；输出 <span class="wui-skeleton wui-skeleton--<variant>" role="status" aria-busy="true" aria-label="加载中">。
- CSS 动画：基础类为 1.6s opacity 脉动；skeleton.css 已移除渐变扫光覆盖块，与文件头「零渐变」注释一致。
- @media (prefers-reduced-motion: reduce) 下 animation: none。

### 组合约束

- 根节点 inline-block，可在外层容器中并列组合多个 Skeleton 模拟复杂版面。
- 默认 aria-label="加载中"，$attrs 写在 role/aria-* 之前，不能覆盖可访问名称；需要不同可访问名称时请在外层封装。

### 设计令牌

- {"name":"--winery-surface-alt","usage":"基础底色及 text 变体渐变中段色"}
- {"name":"--winery-layout-base-unit","usage":"text 高度（×3.5）、title 高度（×7）、circle 宽高（×10）、large 高度（×4）、small 高度（×2）"}

### 允许定制

- 通过 variant、width、height 与 $attrs（class/id/data-*/style）定制；无 --wui-* 局部变量。

### 禁止做法

- 不要传 :width="48" 并期待输出无单位值：组件会自动补 px；需要百分比或 rem 时请传带单位字符串。
- 不要传默认插槽期待自定义骨架内容，模板没有 <slot />。
- 不要通过 $attrs 传 aria-label / role / aria-busy 期待覆盖组件内置值，显式绑定写在 v-bind="$attrs" 之后。
- 不要认为 React 版仍不透传属性：当前 React 也支持 className/style/rest 透传，两端差异仅在实现方式。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径；当前仓库无 motion-v 依赖，本组件也不依赖 JS 动画库。
- React 对应 components/react/skeleton.jsx 同样对数字 width/height 自动补 px，并透传 className/style/rest。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/skeleton.vue:1-28",
      "components/css/skeleton.css:1-40"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Skeleton 共 5 条用例通过（React 3 + Vue 2）：Vue 默认 ARIA 与变体、数字 width/height 自动补 px、带单位字符串原样保留、$attrs 透传与类名合并。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证脉动动画与 reduced-motion 媒体查询。",
    "未验证屏幕阅读器对多个并列 role=status 占位块的播报。"
  ]
}
```

<a id="component-spin"></a>
## Spin

稳定ID：`component.spin`

源码：[components/vue/spin.vue](./source/components/vue/spin.vue.txt)、[components/css/spin.css](./source/components/css/spin.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 局部区域或按钮正在异步加载，需要旋转指示器或带遮罩的内容加载态。
- 需要 delay 延迟显示以避免短时请求闪烁，或用 #tip 插槽定制加载提示。

### 何时不用

- 需要全屏模态加载并锁定焦点/滚动时不要直接用 Spin（遮罩仅 absolute 覆盖，无焦点管理或滚动锁定）。
- 仅用 #tip 插槽而不传 tip prop 时，根节点仍保留 aria-label="加载中"，会覆盖插槽文本成为可访问名称；需要精确名称时请同时传 tip 字符串。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；SFC 引入 ../css/spin.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false })。
- delay 依赖 setTimeout；onBeforeUnmount 与 updateVisibility 会 clearTimeout。

### 真实导入与路径基准

- {"syntax":"import WuiSpin from '../components/vue/spin.vue';","relativeTo":"tests","path":"components/vue/spin.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/spin.css","moduleSpecifier":"../css/spin.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Spin 支持独立/包裹插槽、#tip 插槽与 $attrs 透传","minimal":true,"scenario":"最小可用：<WuiSpin size=\"small\" tip=\"加载中…\"><List /></WuiSpin> 或独立 <WuiSpin />"}

### 属性与默认值

- {"name":"spinning","type":"Boolean","default":"true","notes":"是否显示；false 时独立模式不渲染（v-else-if 为假），包裹模式隐藏遮罩并移除容器 aria-busy。"}
- {"name":"delay","type":"Number","default":"0","notes":"延迟显示毫秒数；>0 时先隐藏，setTimeout 到期后才显示；0 立即显示。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 时追加 wui-spin--<size>（CSS 定义 small 14px、large 32px 圆点）。"}
- {"name":"tip","type":"String | Object","default":"undefined","notes":"String 插值渲染，Object 经 isVNode 判断后用 <component :is=\"tip\"> 渲染；truthy 时移除根节点 aria-label=\"加载中\"。"}
- {"name":"wrapperClassName","type":"String","default":"\"\"","notes":"仅存在默认插槽时生效，绑定到 .wui-spin__container 的 :class。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到 .wui-spin 的类名末尾。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定到 .wui-spin 的 :style。"}
- {"name":"$attrs","type":"原生 div 属性、class、事件监听器","default":"未提供","notes":"inheritAttrs: false + v-bind=\"$attrs\" 位于 :class / :style / role / aria-live / aria-label 之前；class/style 合并，role/aria-live/aria-label 不可被覆盖。"}

### 事件签名

- {"name":"（无自定义 emit）","signature":"—","notes":"未声明 defineEmits；可通过 $attrs 监听根 div 原生事件（DOM Event）。"}

### 插槽

- {"name":"default","notes":"存在默认插槽（$slots.default 为真）即启用包裹模式，内容渲染在遮罩下方；不受空文本/0 等 falsy 值影响。"}
- {"name":"tip","notes":"自定义提示内容，优先于 tip prop；仅提供该插槽时 :aria-label 仍取 tip prop（undefined → \"加载中\"）。"}

### 状态契约

- visible = ref(Boolean(props.spinning) && !props.delay)；onMounted(updateVisibility) + watch(() => [props.spinning, props.delay], updateVisibility)。
- updateVisibility 先 clearTimeout 旧定时器；spinning=false 置 visible=false；delay>0 时置 false 并启动新定时器。
- 包裹模式容器 :aria-busy="spinning && visible ? true : undefined"。
- @media (prefers-reduced-motion: reduce) 下 .wui-spin__dot { animation: none; }。

### 组合约束

- 遮罩 .wui-spin__overlay 为 position:absolute; inset:0; z-index:10; opacity:0.85，依赖容器 position:relative。
- 未设置 pointer-events 或焦点陷阱，键盘仍可能聚焦遮罩下方控件。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"圆点与 tip 的纵向间距（×1）"}
- {"name":"--winery-surface","usage":"包裹模式遮罩背景色（配合 opacity: 0.85）"}
- {"name":"--winery-border","usage":"旋转圆点边框色"}
- {"name":"--winery-accent","usage":"旋转圆点 border-top-color"}
- {"name":"--winery-text-secondary","usage":"tip 文字颜色"}
- {"name":"--winery-text-body-size","usage":"tip 字号"}
- {"name":"--winery-text-body-line-height","usage":"tip 行高"}

### 允许定制

- 通过 size、tip、#tip 插槽、className、wrapperClassName、style 与 $attrs 定制；无 --wui-* 局部变量。
- 源码问题：spin.css 中圆点尺寸（20px / 14px / 32px）与 2px 边框为硬编码像素，未走 --winery-layout-base-unit。

### 禁止做法

- 不要只提供 #tip 插槽而忽略可访问名称：此时根节点仍有 aria-label="加载中"，会覆盖插槽文本。
- 不要把 Spin 遮罩当作模态对话框使用，它没有焦点陷阱、Esc 关闭或滚动锁定。
- 不要通过 $attrs 传 role / aria-label 期待覆盖组件计算值，v-bind="$attrs" 写在这些属性之前。
- 不要在模板中套用 React 的 children 真值规则或引入不存在的 motion-v。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径。
- React 对应 components/react/spin.jsx 以 children !== undefined && children !== null && children !== false 判断是否包裹（0 与 "" 也包裹），className/style/...rest 落在 .wui-spin。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/spin.vue:1-89",
      "components/css/spin.css:1-50"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Spin 共 6 条用例通过（React 4 + Vue 2）：Vue 包裹插槽/wrapperClassName/$attrs、#tip 插槽保留默认 aria-label 现状、spinning=false 不渲染、delay 假定时器与切换重置及卸载清理。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证旋转动画与 reduced-motion 系统设置。",
    "未验证遮罩下键盘焦点可达性与读屏对 aria-busy 的播报。"
  ]
}
```

<a id="component-progress"></a>
## Progress

稳定ID：`component.progress`

源码：[components/vue/progress.vue](./source/components/vue/progress.vue.txt)、[components/css/progress.css](./source/components/css/progress.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 展示上传、同步、构建等可量化任务的完成进度（0–max）。
- 需要文本标签、整数百分比，或通过 $attrs 补充 aria-label / id / data-*。

### 何时不用

- 需要不确定进度（indeterminate）、环形进度、分段进度或自定义填充色时不要使用。
- 需要通过 $attrs 覆盖 role、aria-valuenow、aria-valuemin 或 aria-valuemax 时不要使用：显式绑定写在 v-bind="$attrs" 之后。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；SFC 引入 ../css/progress.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false })，根节点先 v-bind="$attrs" 再绑定显式 ARIA 属性。
- 不传 label 且未提供 aria-label 时默认 aria-label="进度"；$attrs 中的 aria-label 优先于 label。
- value/max 经 Number 转换，非有限数回退；max 仅保留 >0 的有效值，aria-valuenow 与 pct 均夹取到 [0, effectiveMax]。

### 真实导入与路径基准

- {"syntax":"import WuiProgress from '../components/vue/progress.vue';","relativeTo":"tests","path":"components/vue/progress.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/progress.css","moduleSpecifier":"../css/progress.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Progress 输出 progressbar ARIA 与按 pct 计算的填充宽度，透传 $attrs","minimal":true,"scenario":"最小可用：<WuiProgress :value=\"1\" :max=\"3\" label=\"同步进度\" show-value />"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"Vue Progress 演示（showcase/src/vue/LegacyExamples.vue:103）","minimal":false,"scenario":"<WuiProgress label=\"Vue 进度\" :value=\"6\" :max=\"10\" showValue />"}

### 属性与默认值

- {"name":"value","type":"Number","default":"0","notes":"经 Number() 转有限数（非有限回退 0），再夹取到 [0, effectiveMax] 用于 aria-valuenow 与填充比例。"}
- {"name":"max","type":"Number","default":"100","notes":"经 Number() 转有限数；仅保留 >0 的有效值作为 effectiveMax，否则为 0（此时 pct=0、aria-valuenow=0、aria-valuemax=0）。"}
- {"name":"label","type":"String","default":"undefined","notes":"truthy 时渲染 .wui-progress__label（CSS text-transform: uppercase）；未传非空 aria-label 时作为根节点 aria-label 的回退名称。"}
- {"name":"showValue","type":"Boolean","default":"false","notes":"true 时渲染 Math.round(pct) + \"%\"；label 或 showValue 任一为真即渲染 .wui-progress__meta。模板中可用 kebab-case show-value。"}
- {"name":"$attrs","type":"原生 div 属性、class、style","default":"未提供","notes":"inheritAttrs: false + 根节点 v-bind=\"$attrs\"；class/id/style/data-* 透传；aria-label 会参与 resolvedLabel（优先于 label）。显式 :role/:aria-valuenow/:aria-valuemin/:aria-valuemax/:aria-label 位于 v-bind 之后，因此 $attrs 不能覆盖这些绑定。"}

### 事件签名

- {"name":"（无自定义 emit）","signature":"—","notes":"只读进度展示，未声明 defineEmits。"}

### 插槽

- {"name":"（无插槽）","notes":"模板未声明 <slot />。"}

### 状态契约

- effectiveMax = computed(() => Number(props.max) 有限且 >0 ? 该值 : 0)；ariaNow 对 Number(props.value)（非有限回退 0）夹取到 [0, effectiveMax]，effectiveMax<=0 时为 0。
- pct = effectiveMax > 0 ? ariaNow / effectiveMax * 100 : 0。
- ARIA：role="progressbar"，aria-valuemin=0，aria-valuemax=effectiveMax，aria-valuenow=ariaNow，aria-label=resolvedLabel（$attrs["aria-label"] 非空优先，其次 label，否则 "进度"）。
- 填充层 :style="{ width: pct + "%" }"，走 CSS transition: width var(--winery-motion-surface-duration) var(--winery-motion-surface-easing)；pct 始终为有限数（无 NaN%）。
- @media (prefers-reduced-motion: reduce) 下 .wui-progress__fill { transition: none; }。

### 组合约束

- label 文本强制 text-transform: uppercase，英文会大写显示。
- 与 React 端差异：Vue 端直接过渡 width，而 React 端用 motion scaleX 并内联 transition: none。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根纵向间距、meta 横向间距（×2）、轨道高度（×1）及 CSS 预留尺寸类"}
- {"name":"--winery-font-body","usage":"根字体族"}
- {"name":"--winery-text-label-size","usage":"label 与百分比字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 文字颜色"}
- {"name":"--winery-text","usage":"百分比文字颜色与填充条背景色"}
- {"name":"--winery-border","usage":"轨道背景色"}
- {"name":"--winery-motion-surface-duration","usage":"填充条 width 过渡时长"}
- {"name":"--winery-motion-surface-easing","usage":"填充条 width 过渡曲线"}

### 允许定制

- 支持 value / max / label / showValue 与 $attrs（class/id/style/data-*/aria-label）；无 --wui-* 局部变量。
- CSS 末尾的 .wui-progress--large / --small / --striped / --animated 无对应 prop；--striped / --animated 已修正为作用于真实的 .wui-progress__fill 类名，需要时可经 class/$attrs 手动启用（组件不提供 prop）。

### 禁止做法

- 不要依赖 $attrs 覆盖 role、aria-valuenow、aria-valuemin、aria-valuemax；aria-label 仅通过组件内部 resolvedLabel 生效。
- 不要传 NaN、Infinity 或负数 max 期待特殊效果：组件会回退为 0 并显示 0%。
- 不要传 status、strokeColor、type="circle" 或 indeterminate 等未实现属性。
- 不要期待 Vue 端有 motion 动画参数或默认插槽。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径；使用 CSS width transition。
- React 对应 components/react/progress.jsx 同样做有限数与夹取处理、默认「进度」并通过 rest 透传 id/style/data-*，但使用 motion scaleX 动画；React 的 aria-label 经顶层 prop 传入，Vue 经 $attrs。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/progress.vue:1-55",
      "components/css/progress.css:1-66"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 36 条用例全部通过；Progress 5 条（Vue 2 + React 3）：Vue progressbar ARIA、label/showValue 四舍五入、填充宽度与 $attrs 透传、越界与零 max 安全夹取。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器测量 width 过渡性能与视觉表现。",
    "未验证屏幕阅读器对进度变化的实时播报。"
  ]
}
```

<a id="component-result"></a>
## Result

稳定ID：`component.result`

源码：[components/vue/result.vue](./source/components/vue/result.vue.txt)、[components/css/result.css](./source/components/css/result.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 操作完成、失败或异常页（404/403/500）需要居中的状态图标、标题、说明与后续操作按钮。
- 需要通过 #icon / #title / #sub-title / #extra 插槽定制富文本或交互内容。

### 何时不用

- 需要轻量行内提示或自动消失的反馈时改用 Alert / Toast，Result 无自动关闭。
- 需要语义标题级别（h1–h6）时，当前标题固定为 div.wui-result__title，需外层补充文档结构。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；SFC 引入 ../css/result.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false })，根节点首部 v-bind="$attrs"。
- 根节点固定 role="status" 与 aria-live="polite"（写在 $attrs 之后，不可覆盖）；图标容器 aria-hidden="true"。

### 真实导入与路径基准

- {"syntax":"import WuiResult from '../components/vue/result.vue';","relativeTo":"tests","path":"components/vue/result.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/result.css","moduleSpecifier":"../css/result.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Result 的 title / sub-title / extra 插槽优先于同名 prop","minimal":true,"scenario":"最小可用：<WuiResult status=\"success\" title=\"支付成功\"><template #extra><WuiButton>返回首页</WuiButton></template></WuiResult>"}

### 属性与默认值

- {"name":"status","type":"String","default":"\"info\"","notes":"拼接 wui-result__icon--<status> 并索引内置字形（success ✓ / error ✗ / info ℹ / warning ⚠ / 404 / 403 / 500）；未知值字形回退 ℹ。"}
- {"name":"title","type":"String | Object","default":"undefined","notes":"title 或 $slots.title 存在时渲染 .wui-result__title；Object 经 isVNode 判断后用 <component :is> 渲染。"}
- {"name":"subTitle","type":"String | Object","default":"undefined","notes":"prop 为 camelCase subTitle（模板可用 sub-title），对应插槽名为 kebab-case #sub-title；容器类名为 .wui-result__subtitle。"}
- {"name":"extra","type":"String | Object","default":"undefined","notes":"extra 或 $slots.extra 存在时渲染 .wui-result__extra。"}
- {"name":"icon","type":"String | Object","default":"undefined","notes":"无 #icon 插槽时按 icon ?? STATUS_ICONS[status] ?? STATUS_ICONS.info 渲染；VNode 用 <component :is> 输出。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 $attrs.class 一同合并到根节点类数组。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定到根节点 :style。"}
- {"name":"$attrs","type":"原生 div 属性、class、事件监听器","default":"未提供","notes":"inheritAttrs: false + 根节点首部 v-bind=\"$attrs\"；id/data-*/onClick 等透传，role 与 aria-live 不可覆盖。"}

### 事件签名

- {"name":"（无自定义 emit）","signature":"—","notes":"未声明 defineEmits；可通过 $attrs 绑定根节点原生事件，操作按钮事件由 extra 插槽内子组件处理。"}

### 插槽

- {"name":"icon","notes":"优先于 icon prop 与内置字形。"}
- {"name":"title","notes":"优先于 title prop。"}
- {"name":"sub-title","notes":"注意 kebab-case 插槽名（不是 #subTitle），优先于 subTitle prop。"}
- {"name":"extra","notes":"优先于 extra prop，通常放操作按钮组；未使用的默认插槽不会渲染。"}

### 状态契约

- 无内部状态；各区域按 prop truthy 或对应插槽存在性条件渲染。
- 图标区固定 aria-hidden="true"，状态语义依赖标题与副标题文本。

### 组合约束

- 根节点 role="status" + aria-live="polite"；用于整页结果时建议外层补充页面标题。
- #extra 中可组合 WuiButton / WuiSpace。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根内边距（×6 / ×4）、图标下间距（×3）、标题下间距（×1）、副标题下间距与 extra 上间距（×3）"}
- {"name":"--winery-success","usage":"success 图标颜色"}
- {"name":"--winery-danger","usage":"error 图标颜色"}
- {"name":"--winery-warning","usage":"warning 图标颜色"}
- {"name":"--winery-accent","usage":"info 图标颜色"}
- {"name":"--winery-text-muted","usage":"404 / 403 / 500 图标颜色"}
- {"name":"--winery-text-subheading-size","usage":"标题字号"}
- {"name":"--winery-text-heading-weight","usage":"标题字重"}
- {"name":"--winery-text","usage":"标题颜色"}
- {"name":"--winery-text-body-size","usage":"副标题字号"}
- {"name":"--winery-text-body-line-height","usage":"副标题行高"}
- {"name":"--winery-text-secondary","usage":"副标题颜色"}

### 允许定制

- 支持 4 个命名插槽、VNode props、className、style 与 $attrs；无 --wui-* 局部变量。
- 源码问题：result.css 中图标字号 72px 与 404/403/500 的 48px 为硬编码像素，未使用排版令牌。

### 禁止做法

- 不要把正文写入默认插槽（<WuiResult>内容</WuiResult>），模板没有默认 <slot />，请使用 #title / #sub-title / #extra。
- 不要把副标题插槽写成 #subTitle，真实插槽名为 #sub-title。
- 不要传 status="404" 时期待数字图标被读屏朗读，图标区固定 aria-hidden="true"。
- 不要通过 $attrs 传 role 期待覆盖固定的 role="status"。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径。
- React 对应 components/react/result.jsx 使用 subTitle prop 与 children 不渲染规则，无命名插槽。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/result.vue:1-54",
      "components/css/result.css:1-40"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Result 共 5 条用例通过（React 3 + Vue 2）：Vue 默认与 404 状态、$attrs/class 合并、VNode icon 与 #icon 插槽优先、#title/#sub-title/#extra 插槽覆盖同名 prop。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器核对 72px/48px 图标的视觉对齐。",
    "未验证路由切换后读屏对 role=status 的播报时机。"
  ]
}
```

<a id="component-message"></a>
## Message

稳定ID：`component.message`

源码：[components/vue/message.vue](./source/components/vue/message.vue.txt)、[components/css/message.css](./source/components/css/message.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 保存、复制、发布等操作后需要在顶部居中显示一条简短成功/警告/危险反馈。
- 需要受控轻提示：<WuiMessage v-if="open" @done="open = false">…</WuiMessage>。

### 何时不用

- 需要命令式 API（如 ElMessage / message.success()）、全局队列管理或多条消息自动错层时不要使用：当前无命令式导出，多条并列会重叠在相同 fixed 坐标。
- 需要手动关闭按钮或标题+描述结构时改用 Notification。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；SFC 引入 ../css/message.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false })，根节点末尾 v-bind="$attrs"。
- 根节点为 position: fixed; top: 4×base-unit; left: 50%; z-index: 60。

### 真实导入与路径基准

- {"syntax":"import WuiMessage from '../components/vue/message.vue';","relativeTo":"tests","path":"components/vue/message.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/message.css","moduleSpecifier":"../css/message.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Message 到期 emit done 且不自行卸载；autoClose=0 不触发；autoClose 变化重新计时；卸载清理","minimal":true,"scenario":"最小可用：<WuiMessage v-if=\"open\" type=\"success\" :auto-close=\"3000\" @done=\"open = false\">操作成功</WuiMessage>"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"Vue Message 受控关闭（showcase/src/vue/LegacyExamples.vue:134）","minimal":false,"scenario":"<WuiMessage v-if=\"messageOpen\" type=\"success\" :auto-close=\"3000\" @done=\"messageOpen = false\">操作成功示例 · 未执行数据写入</WuiMessage>"}

### 属性与默认值

- {"name":"type","type":"String","default":"undefined","notes":"truthy 时追加 wui-message--<type>；CSS 同时定义 --danger 与 --error（均映射 --winery-danger），error 与 danger 都能显示危险色。"}
- {"name":"autoClose","type":"Number","default":"3000","notes":"自动派发 done 的毫秒数；0（或 falsy）表示常显不启动定时器；watch props.autoClose 重新计时（模板可用 :auto-close）。"}
- {"name":"$attrs","type":"原生 div 属性、class、style、事件监听器","default":"未提供","notes":"inheritAttrs: false + 根节点末尾 v-bind=\"$attrs\"；class 合并，id/data-*/aria-* 透传并可覆盖同名内置属性。"}

### 事件签名

- {"name":"done","signature":"() => void","notes":"autoClose 毫秒到期后 emit('done') 一次（不是原生 Event）；组件不会自行隐藏，父级需在 @done 中更新 v-if 条件。"}

### 插槽

- {"name":"default","notes":"提示正文内容。"}

### 状态契约

- 内部无 visible 状态，挂载即显示；arm() 在 onMounted 与 watch(autoClose) 时执行。
- arm() 先 clearTimeout 旧定时器；若 autoClose 为 falsy 则直接返回，否则 setTimeout(() => emit('done'), autoClose)。
- onBeforeUnmount 清理未到期定时器。
- CSS 入场动画 wui-message-in 使用 --winery-motion-surface-duration / easing；prefers-reduced-motion: reduce 下 animation: none。

### 组合约束

- showcase/src/vue/LegacyExamples.vue:134 采用 v-if + @done 关闭的标准受控组合。
- 连续触发多条消息时若直接并列渲染，多个 fixed 元素会完全重叠，需调用方做队列或 key 替换。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"顶部偏移（×4）、内容间距（×1.5）、内边距（×1.5 / ×3）及预留尺寸类"}
- {"name":"--winery-surface","usage":"消息背景色"}
- {"name":"--winery-border-strong","usage":"四周 1px 边框色"}
- {"name":"--winery-text","usage":"默认左侧 2px 色条与正文颜色"}
- {"name":"--winery-text-body-size","usage":"正文字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-motion-surface-duration","usage":"入场动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"入场动画曲线"}
- {"name":"--winery-success","usage":"success 左侧色条"}
- {"name":"--winery-warning","usage":"warning 左侧色条"}
- {"name":"--winery-danger","usage":"danger 左侧色条"}
- {"name":"--winery-text-caption-size","usage":"CSS 预留 --small 修饰类字号（无对应 size prop）"}

### 允许定制

- 支持 type / autoClose / 默认插槽与 $attrs；无 --wui-* 局部变量。
- CSS 末尾的 --large / --small / --centered / --inline 无正式 size/layout prop。

### 禁止做法

- 不要调用 WuiMessage.success() 或期待全局命令式服务，SFC 没有命令式导出。
- 不要在 @done 中不更新 v-if 而期待组件自行消失。
- 不要假设 error 与 danger 会生成不同颜色：二者均映射 --winery-danger，仅类名不同。
- 不要在同一位置同时挂载多条 Message 而期待自动堆叠。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径。
- React 对应 components/react/message.jsx 回调为 onDone prop（通过 ref 调用最新回调且不重置计时，支持 className/style/rest 透传）；Vue 端每次 emit 均调用最新监听器且透传 $attrs。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/message.vue:1-31",
      "components/css/message.css:1-54"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Message 共 5 条用例通过（React 3 + Vue 2）：Vue role=status/aria-live、type 修饰类、默认插槽与 $attrs 透传、3000ms 到期 emit done 不自行卸载、autoClose=0 与重计时及卸载清理。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证多条消息重叠与 fixed 定位层级。",
    "未验证屏幕阅读器对连续挂载 role=status 的播报。"
  ]
}
```

<a id="component-toast"></a>
## Toast

稳定ID：`component.toast`

源码：[components/vue/toast.vue](./source/components/vue/toast.vue.txt)、[components/css/toast.css](./source/components/css/toast.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在顶部/底部、居中或左右角落显示简短操作反馈（成功、错误、警告、信息）。
- 需要透传 id / class / data-* 并在 duration 变化时重新计时。

### 何时不用

- 需要命令式调用、自动堆叠队列或组件自行消失时不要使用：当前为纯声明式组件，close 事件仅通知父级，不会自行卸载。
- 需要标题+描述+手动关闭按钮的富通知时改用 Notification。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；SFC 引入 ../css/toast.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false })，根节点首部 v-bind="$attrs"。
- 根节点为 position: fixed; z-index: 100。

### 真实导入与路径基准

- {"syntax":"import WuiToast from '../components/vue/toast.vue';","relativeTo":"tests","path":"components/vue/toast.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/toast.css","moduleSpecifier":"../css/toast.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Toast 输出位置/尺寸/语义类与 error 的 alert 角色，透传 $attrs，并在 duration 到期时 emit close（不自行卸载）","minimal":true,"scenario":"最小可用：<WuiToast v-if=\"open\" type=\"success\" position=\"bottom-right\" @close=\"open = false\">已保存</WuiToast>"}

### 属性与默认值

- {"name":"type","type":"String","default":"undefined","notes":"追加 wui-toast--<type>（左侧 2px 语义色条）。type === \"error\" 或 \"danger\" 时 role=\"alert\"、aria-live=\"assertive\"，CSS 也为二者定义危险色；其余均为 role=\"status\"、aria-live=\"polite\"。"}
- {"name":"duration","type":"Number","default":"3000","notes":"自动派发 close 的毫秒数；0（或 falsy）表示常显；watch props.duration 重新计时。"}
- {"name":"position","type":"String","default":"\"top-center\"","notes":"始终拼接 wui-toast--<position>，支持 top/bottom × center/right/left 共 6 种；未知值无定位 CSS。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 时追加 wui-toast--<size>（small / large）。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到 toastClass 计算类名末尾。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定到根节点 :style。"}
- {"name":"$attrs","type":"原生 div 属性、class、事件监听器","default":"未提供","notes":"inheritAttrs: false + 根节点首部 v-bind=\"$attrs\"；class 与 toastClass 合并，role 与 aria-live 写在 $attrs 之后不可覆盖。"}

### 事件签名

- {"name":"close","signature":"() => void","notes":"duration 到期时 emit('close') 一次（模板 @close；不是原生 Event）；父级需在此更新状态以卸载 Toast。"}

### 插槽

- {"name":"default","notes":"吐司正文内容。"}

### 状态契约

- 内部无 visible 状态；let timer 保存定时器句柄。
- startTimer() 先 clearTimeout 旧定时器；若 props.duration 为真则 setTimeout(() => { timer = null; emit('close'); }, duration)。
- onMounted(startTimer) + watch(() => props.duration, startTimer) + onBeforeUnmount 清理。
- CSS 仅做 opacity 淡入（--winery-motion-surface-duration）；prefers-reduced-motion: reduce 下 animation: none。

### 组合约束

- 多个 Toast 并列挂载在同一 position 会相互重叠，需调用方管理队列或偏移。
- 错误反馈使用 type="error" 或 "danger" 均获得 role="alert" 与危险色左边线。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"内边距、内容间距、四向偏移（×2）与尺寸变体内边距"}
- {"name":"--winery-surface","usage":"背景色"}
- {"name":"--winery-border","usage":"1px 边框色"}
- {"name":"--winery-radius-control","usage":"圆角"}
- {"name":"--winery-shadow-overlay","usage":"浮层阴影"}
- {"name":"--winery-font-body","usage":"字体族"}
- {"name":"--winery-text-body-size","usage":"默认字号"}
- {"name":"--winery-text-body-line-height","usage":"行高"}
- {"name":"--winery-text","usage":"正文颜色"}
- {"name":"--winery-motion-surface-duration","usage":"淡入动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"淡入动画曲线"}
- {"name":"--winery-success","usage":"success 左侧色条"}
- {"name":"--winery-danger","usage":"error 左侧色条"}
- {"name":"--winery-warning","usage":"warning 左侧色条"}
- {"name":"--winery-accent","usage":"info 左侧色条"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸字号"}
- {"name":"--winery-text-body-lg-size","usage":"large 尺寸字号"}

### 允许定制

- 支持 type / duration / position / size / className / style / 默认插槽 / $attrs；无 --wui-* 局部变量。
- max-width: 400px 与 z-index: 100 为 CSS 固定值。

### 禁止做法

- 不要调用 WuiToast.success() 或期待全局命令式单例，SFC 仅提供声明式组件。
- 不要在 @close 里不更新父级状态而期待 Toast 自动消失，组件没有内部 visible 状态。
- 不要通过 $attrs 传 role 期待覆盖非 error/danger 类型的 status 角色，:role 写在 v-bind="$attrs" 之后；error 与 danger 都会自动切到 alert。
- 不要在同一位置同时挂载多个 Toast 而期待自动错层。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径。
- React 对应 components/react/toast.jsx 回调为 onClose prop（通过 ref 保持最新引用且不重置计时）；Vue 端 emit('close') 始终调用当前监听器。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/toast.vue:1-64",
      "components/css/toast.css:1-52"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Toast 共 5 条用例通过（React 4 + Vue 1）：Vue error/danger 的 alert/assertive 语义、position/size/className/$attrs 透传、duration 变化重置计时、到期 emit close 不自行卸载、duration=0 常显。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证四角落定位在窄屏下的溢出表现。",
    "未验证屏幕阅读器对 assertive / polite 切换的播报。"
  ]
}
```

<a id="component-notification"></a>
## Notification

稳定ID：`component.notification`

源码：[components/vue/notification.vue](./source/components/vue/notification.vue.txt)、[components/css/notification.css](./source/components/css/notification.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 系统级或异步任务通知需要标题、描述、附加内容及显式关闭按钮。
- 需要组件内部管理可见性：点击关闭或 duration 到期后自动隐藏并 emit 一次 close。

### 何时不用

- title / description 需要富文本或交互节点时不能传 Object/插槽（props 仅声明 String，且只有默认插槽），需在外部自行组合。
- 需要命令式 API、多条通知堆叠队列或右上角以外的位置时不要使用，当前固定右上角且无队列管理。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；SFC 引入 ../css/notification.css。
- SFC 默认导出；defineOptions({ inheritAttrs: false })，根节点 v-if="visible" 且首部 v-bind="$attrs"。
- 根节点固定 position: fixed; top/right: 3×base-unit; z-index: 1000；type 为 error 或 danger 时输出 role="alert" + aria-live="assertive"，其余输出 role="status" + aria-live="polite"。

### 真实导入与路径基准

- {"syntax":"import WuiNotification from '../components/vue/notification.vue';","relativeTo":"tests","path":"components/vue/notification.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"<script setup>、响应式 props/watch 与运行时插槽；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/notification.css","moduleSpecifier":"../css/notification.css","relativeTo":"components/vue","role":"SFC 自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"Vue Notification 渲染类型类、标题/描述/插槽、关闭按钮与 $attrs（info 为 status，error/danger 为 alert）","minimal":true,"scenario":"最小可用：<WuiNotification v-if=\"open\" type=\"success\" title=\"已同步\" description=\"全部完成\" @close=\"open = false\" />"}

### 属性与默认值

- {"name":"type","type":"String","default":"\"info\"","notes":"拼接 wui-notification--<type>（CSS 为 --error 与 --danger 都定义危险色条）；error/danger 输出 role=alert / aria-live=assertive，其余类型输出 role=status / aria-live=polite。"}
- {"name":"title","type":"String","default":"\"\"","notes":"非空时渲染 .wui-notification__title（纯文本插值，不支持 VNode）。"}
- {"name":"description","type":"String","default":"\"\"","notes":"非空时渲染 .wui-notification__description（纯文本插值）。"}
- {"name":"duration","type":"Number","default":"4500","notes":"仅 duration > 0 且 visible 时启动自动关闭定时器；0 或负数不自动关闭；watch duration（immediate: true）重新计时。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根节点类数组。"}
- {"name":"$attrs","type":"原生 div 属性、class、事件监听器","default":"未提供","notes":"inheritAttrs: false + v-if 之后首部 v-bind=\"$attrs\"；id/data-*/class 透传；role 与 aria-live 按 type 输出并写在 $attrs 之后，不可覆盖。"}

### 事件签名

- {"name":"close","signature":"() => void","notes":"点击内置 button[aria-label=\"关闭\"] 或 duration 到期时 emit('close') 一次（模板 @close）；close() 检查 visible.value，隐藏后再次调用直接返回。"}

### 插槽

- {"name":"default","notes":"渲染在 .wui-notification__content 内、description 之后；没有 title / description 命名插槽。"}

### 状态契约

- visible = ref(true)；close() 在 visible.value 为 false 时直接返回，否则置 false、clearTimeout(timer) 并 emit('close')。
- 模板根节点 v-if="visible"，关闭后立即从 DOM 移除，无需父级额外 v-if（但父级状态若仍为 true，需自行同步以便再次打开）。
- watch(() => props.duration, ..., { immediate: true })：清理旧定时器，若 duration > 0 && visible.value 则重新 setTimeout(close, duration)。
- onUnmounted 清理定时器；无进出场动画。
- isError = computed(() => type === "error" || type === "danger")，决定 role 与 aria-live。

### 组合约束

- 内置关闭按钮 min-width / min-height 为 5.5×base-unit（默认 8px 基准下为 44px），达到 44px 设计触点目标。
- error/danger 使用 role="alert"（assertive），info/success/warning 使用 role="status"（polite），避免普通通知打断读屏。
- 多条通知同时挂载会重叠在右上角同一坐标。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"top/right 偏移（×3）、间距（×1.5）、内边距（×2）、描述上间距（×0.5）、关闭按钮最小宽高（×3）"}
- {"name":"--winery-surface","usage":"卡片背景色"}
- {"name":"--winery-border","usage":"1px 边框色"}
- {"name":"--winery-radius-card","usage":"卡片圆角"}
- {"name":"--winery-shadow-overlay","usage":"卡片阴影"}
- {"name":"--winery-success","usage":"success 左侧 3px 色条"}
- {"name":"--winery-danger","usage":"error 左侧 3px 色条"}
- {"name":"--winery-warning","usage":"warning 左侧 3px 色条"}
- {"name":"--winery-accent","usage":"info 左侧 3px 色条"}
- {"name":"--winery-text-body-weight","usage":"标题字重"}
- {"name":"--winery-text","usage":"标题颜色与关闭按钮 hover 颜色"}
- {"name":"--winery-text-body-size","usage":"标题字号"}
- {"name":"--winery-text-secondary","usage":"描述文字颜色"}
- {"name":"--winery-text-label-size","usage":"描述文字字号"}
- {"name":"--winery-text-muted","usage":"关闭按钮默认颜色"}
- {"name":"--winery-text-body-lg-size","usage":"关闭按钮 × 字号"}
- {"name":"--winery-radius-control","usage":"关闭按钮圆角"}
- {"name":"--winery-surface-alt","usage":"关闭按钮 hover 背景色"}
- {"name":"--winery-focus","usage":"关闭按钮 :focus-visible 2px 轮廓"}

### 允许定制

- 支持 type / title / description / duration / className / 默认插槽 / $attrs；无 --wui-* 局部变量。
- min-width: 320px、max-width: 400px、z-index: 1000 与关闭按钮 × 字符为固定实现。

### 禁止做法

- 不要给 title / description 传 VNode 或富文本对象（prop 类型仅 String），富内容只能放默认插槽。
- 不要调用 notification.open() 等命令式 API，SFC 仅提供声明式组件。
- 不要在父级保持原状态不变的情况下期待关闭后再次显示，组件内部 visible 已置 false，需重新挂载或同步状态。
- 不要在窄于 320px 的容器中直接内嵌使用（根节点 fixed 且 min-width: 320px）。

### 跨平台及环境适配

- 仅限 Vue 3 Web 路径。
- React 对应 components/react/notification.jsx 仅命名导出（无 default），同样仅在 error/danger 输出 role=alert / assertive，其余为 status / polite；title/description/children 支持 ReactNode，回调为 onClose。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/notification.vue:1-52",
      "components/css/notification.css:1-53"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Notification 共 5 条用例通过（React 3 + Vue 2）：Vue 类型类与 info/status、error/danger/alert 角色、title/description/默认插槽/关闭按钮/$attrs、duration 变化重计时、自动与手动关闭各 emit 一次、卸载清理定时器。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证多通知堆叠与 320px 最小宽度在移动端视口的溢出。",
    "未验证 error/danger assertive 与其余 polite 对读屏的播报差异，以及 44px 关闭按钮触点的真机可用性。"
  ]
}
```
