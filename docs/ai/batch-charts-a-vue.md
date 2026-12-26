# WineryUI batch-charts-a-vue AI契约

从 contracts/batch-charts-a-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-sparkline"></a>
## Sparkline

稳定ID：`component.sparkline`

源码：[components/vue/sparkline.vue](./source/components/vue/sparkline.vue.txt)、[components/css/sparkline.css](./source/components/css/sparkline.css.txt)、[components/chart-utils.js](./source/components/chart-utils.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 在 Vue 3 页面、卡片或表格单元格内展示单系列小型趋势（默认 120×32）。
- 需要零依赖 SVG 展示折线，可选 area 面积（基线 h-pad）与 smooth 三次曲线。
- 需要通过 color 或 style.color 覆盖默认 --winery-accent，或用 ariaLabel 自定义无障碍标签。
- 允许通过 class 属性与 className prop 同时追加根类名，并通过 $attrs 透传 id/data-* 等属性。

### 何时不用

- 需要坐标轴、刻度、网格、图例、多系列或提示框时不要使用：请改用 LineChart。
- 需要 emit 或事件回调时不要使用：组件未声明任何 emits，也没有内部 hover 状态；监听器只能随 $attrs 落到根 div。
- 需要单点显示线段或面积时不要期待：只有连续段长度 >=2 才生成路径，单点仅渲染圆点。
- 需要同时传 color 与 style.color 且期望 color 胜出时不要依赖：mergedStyle 中 style.color 覆盖 color。
- 不要传 width/height/strokeWidth<=0 期望零尺寸：toSize 回退 120/32/2。

### 所需上下文

- 使用默认导出 import Sparkline from '../components/vue/sparkline.vue'；组件自动引入 ../css/sparkline.css。
- 应用入口必须加载 tokens/dist/wineryui.css，以保证 --winery-* 与 .wui-sparkline 局部变量可用。
- defineOptions({ inheritAttrs: false }) 后根 div 通过 v-bind="$attrs" 接收未声明属性；class/style 属性会与 :class/:style 合并。
- props.data 声明为 Array、默认 () => []；非数组在计算中按 [] 处理；仅 typeof number 且 Number.isFinite 视为有效值，其余变 null 断线占位。

### 真实导入与路径基准

- {"syntax":"import Sparkline from '../components/vue/sparkline.vue';","relativeTo":"tests","path":"components/vue/sparkline.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/sparkline.css';","relativeTo":"components/vue","path":"components/css/sparkline.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed、defineProps/defineOptions 与 SFC 模板渲染"}
- {"path":"components/chart-utils.js","moduleSpecifier":"../chart-utils.js","relativeTo":"components/vue","role":"共享纯函数：isFiniteNumber / computeDomain / linearScale / buildLinePath / buildAreaPath / formatDefault 与 CHART_PALETTE"}
- {"path":"components/css/sparkline.css","moduleSpecifier":"../css/sparkline.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue Sparkline renders default SVG structure and merges className, style, and attrs","minimal":true,"scenario":"最小可用：h(VueSparkline, { data: [1, 3, 2, 4] }) 或 <Sparkline :data=\"[1,3,2,4]\" />"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue Sparkline renders empty state for empty and non-finite data","minimal":false,"scenario":"空数组与全非有限值空态 role=img 与 — 占位"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue Sparkline breaks paths at non-finite values and supports smooth area paths","minimal":false,"scenario":"NaN 断线与 smooth+area 多段闭合路径"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue Sparkline renders a single point as a centered dot without paths","minimal":false,"scenario":"单点居中圆点，无折线/面积路径"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue Sparkline applies color override, custom ariaLabel, and dimension fallbacks","minimal":false,"scenario":"color 覆盖、自定义 ariaLabel 与无效尺寸回退"}

### 属性与默认值

- {"name":"data","type":"Array","default":"() => []","notes":"趋势数据；Array.isArray 为假时按 []；仅有限 number 有效，其余变 null 占位并断线；占位计入 x 等分与默认 aria-label 的 count。"}
- {"name":"width","type":"Number","default":"120","notes":"toSize：Number(value) 有限且 >0 否则回退 120；用于 viewBox、svg width 与 x 坐标。"}
- {"name":"height","type":"Number","default":"32","notes":"toSize 回退 32；决定 y 范围与面积基线 h-pad。"}
- {"name":"strokeWidth","type":"Number","default":"2","notes":"toSize 回退 2；同时为 pad=Math.max(stroke,1)、折线 stroke-width 与圆点 r/stroke-width。"}
- {"name":"area","type":"Boolean","default":"false","notes":"为 true 时渲染 path.wui-sparkline__area；无长度 >=2 的连续段时不渲染。"}
- {"name":"smooth","type":"Boolean","default":"false","notes":"为 true 时使用 M + C 三次曲线，否则 M + L；面积路径复用同一线段方式。"}
- {"name":"color","type":"String","default":"\"\"","notes":"真值时写入根 style.color；随后与 style prop 合并，style.color 优先。"}
- {"name":"ariaLabel","type":"String","default":"\"\"","notes":"真值覆盖 aria-label；空串或省略时使用默认「迷你趋势图：N 个数据点，min 至 max」或空态「迷你趋势图：暂无数据」。"}
- {"name":"className","type":"String","default":"\"\"","notes":"显式 className prop，与 $attrs 中的 class 属性一起合并进根类列表（wui-sparkline [wui-sparkline--empty] className class）。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"与 color 合并为根 :style；注意 style 作为已声明 prop 由组件消费，不像普通 attrs 逐项透传。"}
- {"name":"$attrs（非 prop）","type":"Vue attrs","default":"—","notes":"inheritAttrs:false 后通过 v-bind=\"$attrs\" 绑定根 div；id/data-* 等透传，class/style 与 :class/:style 合并。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"未声明 emits，也没有 emit() 调用；组件内无 ref/内部 hover 状态，全部为 computed 推导。父级监听器只会随 $attrs 落到根 div，组件不消费。"}

### 插槽

- {"name":"（无插槽）","notes":"模板没有 <slot>，内容完全由 data 驱动。"}

### 状态契约

- 无内部可变状态：script setup 仅声明 computed（w/h/stroke/viewBox/finite/valid/classes/mergedStyle/points/linePath/areaPath/lastPoint/label），无 ref/reactive。
- finite = (Array.isArray(data) ? data : []).map(v => isFiniteNumber(v) ? v : null)；valid 过滤非 null；count 使用 finite.length（含断线占位）。
- valid 为空时 v-if 渲染 span.wui-sparkline__empty[aria-hidden] 文本 — 且不渲染 svg；根 role="img"，aria-label 由 label computed 给出：ariaLabel ||「迷你趋势图：暂无数据」。
- xFor：count===1 返回 w/2，否则 pad + index/(count-1)*(w-pad*2)，pad=Math.max(stroke,1)；yFor：min===max 返回 h/2，否则 computeDomain(valid,{paddingRatio:0.08}) 经 linearScale(domain, h-pad, pad) 映射。
- linePath/areaPath 与 React 共享 buildLinePath/buildAreaPath：连续段长度 >=2 才产生路径；smooth 使用 C；area 基线为 h-pad 且每段 Z 闭合；单点仅有 lastPoint 圆点。
- label 默认文本使用 formatDefault(min)/formatDefault(max) 四舍五入到两位小数，count 含断线占位；ariaLabel 非空优先。
- 根 div 由 v-bind="$attrs" + :class="classes" + :style="mergedStyle" 构成；classes 拼接 wui-sparkline、空态 wui-sparkline--empty 与 props.className，再与 attrs class 合并；mergedStyle = Object.assign({}, color ? { color } : null, props.style)。

### 组合约束

- 可作为卡片、表格单元格或指标块内联元素使用：根 display:inline-flex、vertical-align:middle；svg display:block、max-width:100%、height:auto、overflow:visible。
- 无坐标轴、网格、图例、提示框；需要这些能力时使用 Vue LineChart。
- 组件不涉及嵌套圆角外框；圆点填充使用 --winery-surface。

### 设计令牌

- {"name":"--winery-accent","usage":"CHART_PALETTE[0]（共享调色板）；.wui-sparkline 默认 --wui-sparkline-color 回退色"}
- {"name":"--winery-success","usage":"CHART_PALETTE[1]（chart-utils.js 共享调色板）"}
- {"name":"--winery-warning","usage":"CHART_PALETTE[2]（chart-utils.js 共享调色板）"}
- {"name":"--winery-danger","usage":"CHART_PALETTE[3]（chart-utils.js 共享调色板）"}
- {"name":"--winery-text-secondary","usage":"CHART_PALETTE[4]（chart-utils.js 共享调色板）"}
- {"name":"--winery-font-body","usage":".wui-sparkline 字体族"}
- {"name":"--winery-surface","usage":".wui-sparkline__dot 圆点填充色"}
- {"name":"--winery-text-muted","usage":".wui-sparkline__empty 空态文字色"}
- {"name":"--winery-text-caption-size","usage":".wui-sparkline__empty 字号"}
- {"name":"--winery-text-caption-line-height","usage":".wui-sparkline__empty 行高"}

### 允许定制

- 根类名固定 wui-sparkline，空态追加 wui-sparkline--empty；内部固定类名 wui-sparkline__svg / __line / __area / __dot / __empty。
- 可用 color prop 或 style.color 覆盖 currentColor；可用 className prop 或 class 属性追加根类（两者会合并）。
- CSS 局部变量 --wui-sparkline-color、--wui-sparkline-area-opacity 可在根元素覆盖。
- 无 emits、无插槽、无 scoped 扩展点；template 中 props 使用 kebab-case（:stroke-width / :aria-label / :class-name）。

### 禁止做法

- 不要用 Sparkline 替代 LineChart 展示多系列、坐标轴、刻度、图例或提示框。
- 不要期待 @pointermove/@click 等组件 emit 或内部状态：组件无 emits，也无 hover 状态。
- 不要传 data=null 期望无警告：prop 类型为 Array（默认工厂返回 []），显式 null 会触发 Vue prop 校验警告（渲染仍按非数组空态处理）。
- 不要依赖非有限值参与 min/max 或 y 域：它们只作断线占位并计入数量。
- 不要传 width/height/strokeWidth<=0 期望零尺寸；不要同时传 style.color 期望 color prop 胜出。

### 跨平台及环境适配

- 仅 Vue 3.5 SFC Web；无 motion、无第三方图表库、无 CSS 框架。
- 与 React Sparkline 的 DOM 类名、路径算法、空态与默认标签一致；差异在于 props 声明、$attrs 合并与 className/style 的显式 prop 形态。
- 模板中使用 kebab-case 属性（:stroke-width、:aria-label、:class-name），普通 HTML class 属性与 className prop 会同时生效。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/sparkline.vue:1-104",
      "components/css/sparkline.css:1-42",
      "components/chart-utils.js:1-139"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-charts-a.test.jsx"
    ],
    "command": "npx vitest run tests/batch-charts-a.test.jsx",
    "scope": "charts-a 图表层 40 条用例（React + Vue：Sparkline 13 条、LineChart 27 条）；本轮运行 npx vitest run tests/batch-charts-a.test.jsx 全部通过。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器朗读、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM、SVG 属性与事件行为。"
  },
  "gaps": [
    "默认 aria-label 的「N 个数据点」使用 finite.length，包含断线占位；与 React 版一致，属于源码现状未修改。",
    "area 基线固定为 h-pad，与 LineChart 的 plotBottom 基线不同。",
    "未验证真实浏览器视觉、读屏朗读、触屏、GPU 或 Flutter；仅在 jsdom 中验证 DOM/SVG 属性与 class/style/attrs 合并。",
    "未覆盖显式 data=null 时的 Vue 控制台警告文本，仅未在测试中触发该用法。"
  ]
}
```

<a id="component-line-chart"></a>
## LineChart

稳定ID：`component.line-chart`

源码：[components/vue/line-chart.vue](./source/components/vue/line-chart.vue.txt)、[components/css/line-chart.css](./source/components/css/line-chart.css.txt)、[components/chart-utils.js](./source/components/chart-utils.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要 Vue 3 多系列折线或面积图（series 数组含 name/color/data），默认 480×240，内边距 left 44 / right 16 / top 16 / bottom 28。
- 需要自动 Y 域、yMin/yMax 覆盖、yTicks 分段与 formatValue 格式化 Y 刻度及 tooltip 数值。
- 需要图例、网格、数据点与提示框开关（showLegend/showGrid/showPoints/showTooltip），以及 area/smooth 图形变体。
- 需要键盘与指针提示框：showTooltip=true 时 svg 可聚焦（tabindex=0），方向键/Home/End 切换、Escape 清除，pointermove 基于 getBoundingClientRect 换算索引。
- 需要空态 role=status、自定义 emptyText/ariaLabel，以及通过 $attrs/class 透传根属性。

### 何时不用

- 需要 emit/回调（如 @hover、@point-click）时不要使用：组件未声明 emits，提示框仅内部状态。
- 需要点击选点、缩放、堆叠、时间轴比例或动画编排时不要使用：X 仅按索引等分。
- 不要依赖 React/Vue 行为完全一致地处理短 labels：Vue 版缺失项会回退为 String(i+1)，与 React 版空字符串不同。
- 不要依赖 area+includeZero 让 Y 轴从 0 开始：自动域仍叠加 10% padding。
- 需要完全受控 tooltip 状态时不要使用：hoverIndex 是内部 ref，无 v-model 或 props 控制。

### 所需上下文

- 使用默认导出 import LineChart from '../components/vue/line-chart.vue'；组件自动引入 ../css/line-chart.css。
- 应用入口必须加载 tokens/dist/wineryui.css；根 div.wui-line-chart 无 role/aria-label，role="img" 与 aria-label 在内部 svg。
- defineOptions({ inheritAttrs: false }) 后根 div 通过 v-bind="$attrs" 绑定；class 属性与 className prop 合并，style 作为已声明 Object prop 与 $attrs 中的 style 由 Vue 合并处理。
- series 元素 { name?, color?, data }；data 非有限值变 null；name 空/null/空白回退「系列 i+1」；color 真值优先否则 CHART_PALETTE[i % 5]。
- 提示框指针定位依赖 svgRef 的 getBoundingClientRect 返回 width>0；键盘提示框不依赖布局。

### 真实导入与路径基准

- {"syntax":"import LineChart from '../components/vue/line-chart.vue';","relativeTo":"tests","path":"components/vue/line-chart.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/line-chart.css';","relativeTo":"components/vue","path":"components/css/line-chart.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref、defineProps/defineOptions 与 SFC 模板事件绑定"}
- {"path":"components/chart-utils.js","moduleSpecifier":"../chart-utils.js","relativeTo":"components/vue","role":"共享纯函数：CHART_PALETTE / isFiniteNumber / clamp / computeDomain / formatDefault / linearScale / buildLinePath / buildAreaPath"}
- {"path":"components/css/line-chart.css","moduleSpecifier":"../css/line-chart.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue LineChart renders plot, grid, axis, legend, default aria-label, and merges attrs","minimal":true,"scenario":"最小可用：h(VueLineChart, { series, labels }) 或 <LineChart :series=\"series\" :labels=\"labels\" />"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue LineChart renders empty status for empty series and all non-finite data","minimal":false,"scenario":"空系列/全非有限值渲染 role=status 空态与 emptyText"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue LineChart honors yMin, yMax, yTicks, and area includeZero domain","minimal":false,"scenario":"自动域、yMin/yMax/yTicks 覆盖、退化域保护与 area includeZero 域"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue LineChart keyboard navigation shows, moves, clamps, and clears tooltip","minimal":false,"scenario":"ArrowLeft/ArrowRight/Home/End/Escape 控制提示框与十字线"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue LineChart pointer movement shows tooltip with percentage coordinates and hides on leave and blur","minimal":false,"scenario":"mock getBoundingClientRect 后 pointermove 定位、tooltip 百分比坐标、pointerleave/blur 清除"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"Vue LineChart renders X labels only when labels exist and falls back numeric labels","minimal":false,"scenario":"labels 为空不渲染 X 标签；短 labels 缺失项回退数字序号"}

### 属性与默认值

- {"name":"series","type":"Array","default":"() => []","notes":"元素 { name?, color?, data }；非对象或 data 非数组按空数据；name 为空/null/空白回退「系列 i+1」；color 空回退 CHART_PALETTE[i % 5]；非有限 data 值变 null。"}
- {"name":"labels","type":"Array","default":"() => []","notes":"X 轴标签；null/undefined 映射为 \"\" 再 String；length>0 才渲染 X 标签；pointCount 取 labels 与各系列 data 最大长度。"}
- {"name":"width","type":"Number","default":"480","notes":"toSize：Number(value) 有限且 >0 否则 480；作为基础 viewBox 宽度与容器宽度阈值：根容器实测宽度窄于该值时 w=实测宽度，否则 w=480；用于 viewBox、svg width、plotRight 与 tooltip 百分比换算。"}
- {"name":"height","type":"Number","default":"240","notes":"toSize 回退 240；窄容器下 h=基础高度*实测宽度/基础宽度，否则 h=基础高度；决定 plotBottom=h-28 与 tooltip top 百分比。"}
- {"name":"showGrid","type":"Boolean","default":"true","notes":"为 false 时不渲染网格线与 Y 刻度文字；X 轴基线始终渲染。"}
- {"name":"showLegend","type":"Boolean","default":"true","notes":"hasData 且为 true 时渲染 ul.wui-line-chart__legend[aria-label=\"图例\"]。"}
- {"name":"showTooltip","type":"Boolean","default":"true","notes":"为 false 时 svg 不绑定 tabindex，所有键盘/指针处理器短路，不渲染提示框/十字线。"}
- {"name":"showPoints","type":"Boolean","default":"false","notes":"为 true 时渲染非空数据点 r=3；pointCount===1 时始终渲染单点。"}
- {"name":"area","type":"Boolean","default":"false","notes":"为 true 时渲染面积路径（基线 plotBottom）并令 computeDomain includeZero=true。"}
- {"name":"smooth","type":"Boolean","default":"false","notes":"为 true 时折线与面积使用 M + C，否则 M + L。"}
- {"name":"yMin","type":"Number","default":"undefined","notes":"isFiniteNumber(yMin) 时覆盖自动域下界。"}
- {"name":"yMax","type":"Number","default":"undefined","notes":"isFiniteNumber(yMax) 时覆盖自动域上界；最终 domainMax <= domainMin 时改为 domainMin+1。"}
- {"name":"yTicks","type":"Number","default":"4","notes":"ticks = max(1, floor(Number(yTicks)>0 ? Number(yTicks) : 4))；生成 ticks+1 条网格/刻度；0/负值/NaN 回退 4。"}
- {"name":"formatValue","type":"Function","default":"undefined","notes":"为 function 时用于 Y 刻度与 tooltip 数值；否则 formatDefault（两位小数、非有限值 —）。"}
- {"name":"emptyText","type":"String","default":"\"暂无数据\"","notes":"无数据时 div.wui-line-chart__empty[role=status] 文本。"}
- {"name":"ariaLabel","type":"String","default":"\"\"","notes":"真值覆盖 svg aria-label；否则「折线图：N 个系列，M 个数据点」。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根类列表；与 $attrs 中的 class 属性合并。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"作为根 :style 绑定；空态同样应用。"}
- {"name":"$attrs（非 prop）","type":"Vue attrs","default":"—","notes":"inheritAttrs:false 后通过 v-bind=\"$attrs\" 落到根 div；id/data-* 透传，class/style 与 :class/:style 合并。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"未声明 defineEmits/emits，也无 emit 调用；提示框显隐由内部 ref hoverIndex 维护，监听 svg 原生 @pointermove/@pointerleave/@keydown/@blur。父级监听器只能随 $attrs 落到根 div，组件不消费。"}

### 插槽

- {"name":"（无插槽）","notes":"模板未定义 <slot>，内容完全由 props 驱动。"}

### 状态契约

- 内部状态：svgRef = ref(null)、rootRef = ref(null)、hoverIndex = ref(null)、fitWidth = ref(0)；onMounted 用 getBoundingClientRect 测量根节点宽度并订阅 ResizeObserver（无 ResizeObserver 时回退 window resize），onBeforeUnmount 清理；其余数据、几何、域、刻度、标签、提示框均由 computed 推导。
- 响应式尺寸：baseW=toSize(props.width,480)、baseH=toSize(props.height,240)；fitWidth>0 且 <baseW 时 w=fitWidth、h=baseH*fitWidth/baseW，否则保持 baseW/baseH；viewBox 与 width/height 属性同步使用 w/h，窄视口下轴标签仍为 12px 实际字号。
- 数据规整：list 计算 series 的 name/color/data（name 回退「系列 i+1」、color 回退 CHART_PALETTE[i%5]、data 非有限值变 null）；labelList 将 null/undefined 转 "" 后 String。
- pointCount = max(labelList.length, 各 series data.length)；allValues 为所有非 null 值；hasData = list.length>0 && pointCount>0 && allValues.length>0；否则模板 v-if 仅渲染 div.wui-line-chart__empty[role=status]{emptyText}，无 svg/legend。
- 域计算与 React 一致：autoDomain = computeDomain(allValues, { includeZero: area, paddingRatio: 0.1 })；yMin/yMax 有限时覆盖；domainMax<=domainMin 时 domainMax=domainMin+1。
- 已知 includeZero 行为：area=true 时正数数据经 [0,max] 后再加 10% padding，下界为负（[10,20] 的域 [-2,22]），与 React 版相同。
- 坐标：PAD_LEFT=44、PAD_RIGHT=16、PAD_TOP=16、PAD_BOTTOM=28；xFor 单点返回 (44+plotRight)/2，否则按 index/(pointCount-1) 等分；yFor=linearScale(domain.min,domain.max,plotBottom,plotTop)。
- 刻度：ticks = max(1, floor(Number(yTicks)>0 ? Number(yTicks) : 4))；tickItems 为 ticks+1 项，text 使用 format(value)；showGrid 控制网格与 Y 标签，X 轴基线始终渲染。
- X 标签：xLabels 在 labelList 为空时返回 []；labelStep=max(1, ceil(pointCount/8))；包含 i%labelStep===0 与最后一项；text = raw !== undefined && raw !== "" ? raw : String(i+1)，因此 Vue 版缺失项（undefined）与空串都回退数字序号，与 React 版缺失项空文本不同；anchor 单点 middle、首 start、尾 end、其余 middle，但 fitted 为真（窄容器）时所有 X 标签统一使用 middle 锚点以避免首尾与相邻标签挤压；y=plotBottom+18。
- 键盘：showTooltip 为假直接 return；Escape 置 null；ArrowLeft/ArrowRight/Home/End 调用 preventDefault 后按当前 hoverIndex 更新：start = hoverIndex===null ? 0 : hoverIndex；Home→0，End→pointCount-1，ArrowLeft→clamp(start-1)，ArrowRight→clamp(start+1)；从无 hover 首次 ArrowRight 同样落到索引 1。
- 指针：handlePointerMove 在 !props.showTooltip、无 svgRef.value、event.clientX 非 number、无 getBoundingClientRect、rect.width 为 0 时 return；x=((clientX-rect.left)/rect.width)*w；ratio=(x-plotLeft)/(plotRight-plotLeft || 1)；hoverIndex = clamp(round(ratio*(pointCount-1)),0,pointCount-1)；clearHover 在 pointerleave/blur 时于 showTooltip 为真时置 null。
- hover computed：index 为 null、<0 或 >=pointCount 时返回 null；否则计算 x、top=非空点最小 y（无点用 plotTop）、title=labelList[index] 非空否则「第 N 项」、points（保持系列索引对齐）、rows（跳过 null/undefined 值）；tooltipAtEnd = hover && pointCount>1 && index===pointCount-1；tooltipStyle 为 left=(tooltipAtEnd ? 100% : (x/w)*100%)、top=(top/h)*100%，tooltipAtEnd 时模板追加 wui-line-chart__tooltip--end。
- 模板渲染提示框条件为 showTooltip && hover；svg role="img"、aria-label=resolvedAria、:tabindex=showTooltip ? 0 : undefined；根 div 通过 $attrs 合并属性。

### 组合约束

- 根 .wui-line-chart 为 flex 列、width:100%、gap 基于 --winery-layout-base-unit；.wui-line-chart__plot 相对定位；svg display:block width:100% height:auto overflow:visible，并绑定 viewBox 与 width/height 属性；容器窄于内建宽度时 viewBox/宽高按实测容器宽度重算，轴标签保持 12px 实际字号。
- tooltip 绝对定位于 plot（z-index:1、translate(-50%, calc(-100% - base-unit))、pointer-events:none、surface/border/radius-nested/shadow-overlay）；末端提示框附加 .wui-line-chart__tooltip--end 使用 translate(-100%, calc(-100% - base-unit)) 贴齐绘图区右缘。
- 图例 flex wrap；空态为虚线边框 radius-card 居中块；svg:focus-visible 使用 2px --winery-focus。
- 可与 Card、仪表盘栅格等组合；不提供外部受控 hover props 或插槽。

### 设计令牌

- {"name":"--winery-accent","usage":"CHART_PALETTE[0] 默认第一系列色"}
- {"name":"--winery-success","usage":"CHART_PALETTE[1] 默认第二系列色"}
- {"name":"--winery-warning","usage":"CHART_PALETTE[2] 默认第三系列色"}
- {"name":"--winery-danger","usage":"CHART_PALETTE[3] 默认第四系列色"}
- {"name":"--winery-text-secondary","usage":"CHART_PALETTE[4] 默认第五系列色；.wui-line-chart__tooltip-name/.wui-line-chart__legend 文字色"}
- {"name":"--winery-border","usage":".wui-line-chart__grid 网格线色；--wui-line-chart-grid 默认值；tooltip 边框；空态虚线边框"}
- {"name":"--winery-border-strong","usage":"轴基线、--wui-line-chart-axis 与 --wui-line-chart-crosshair 默认值"}
- {"name":"--winery-text-muted","usage":"--wui-line-chart-axis-text 默认值；空态文字色"}
- {"name":"--winery-layout-base-unit","usage":"组件 gap、tooltip padding/间距/位移、图例 gap、swatch 尺寸与空态 padding 基数"}
- {"name":"--winery-text","usage":".wui-line-chart 文字色与 tooltip 文字色"}
- {"name":"--winery-font-body","usage":".wui-line-chart 字体族"}
- {"name":"--winery-focus","usage":".wui-line-chart__svg:focus-visible 2px 焦点轮廓色"}
- {"name":"--winery-text-caption-size","usage":"轴标签、图例、tooltip 与空态字号"}
- {"name":"--winery-text-caption-family","usage":".wui-line-chart__axis-label 字体族"}
- {"name":"--winery-surface","usage":"圆点描边色与 tooltip 背景"}
- {"name":"--winery-radius-nested","usage":"tooltip 与 swatch 圆角"}
- {"name":"--winery-shadow-overlay","usage":"tooltip 阴影"}
- {"name":"--winery-text-label-weight","usage":"tooltip 标题与数值字重"}
- {"name":"--winery-radius-card","usage":"空态边框圆角"}

### 允许定制

- 根类名固定 wui-line-chart；内部固定类名 wui-line-chart__plot / __svg / __grid / __axis / __axis-label / __line / __area / __point / __crosshair / __tooltip / __tooltip-title / __tooltip-list / __tooltip-name / __tooltip-value / __swatch / __legend / __legend-item / __empty。
- CSS 局部变量 --wui-line-chart-grid / axis / axis-text / crosshair 可在根覆盖。
- 系列颜色由 series[i].color 或默认 CHART_PALETTE 决定，写入 SVG stroke/fill 属性与 swatch background。
- 通过 yMin/yMax/yTicks/formatValue/emptyText/ariaLabel/width/height 及 show*/area/smooth 调整；模板 props 使用 kebab-case（:show-legend、:show-grid、:y-min、:format-value、:aria-label、:empty-text 等）。
- 无 emits、无插槽；提示框结构与位置由内部 computed/tooltipStyle 控制。

### 禁止做法

- 不要期待 @hover/@point-click 等 emit 或受控 hoverIndex：组件无 emits 且 hoverIndex 为内部 ref。
- 不要把 Vue 版与 React 版在短 labels 上视为一致：Vue 缺失项回退序号，React 缺失项渲染空文本。
- 不要把首次 ArrowRight 当作定位第一项：从 null 开始会落到索引 1；请用 Home/ArrowLeft 定位首项。
- 不要依赖 area 自动 includeZero 固定 0 基线：padding 仍会把正数下界拉到负值，需要 0 基线时显式传 :y-min="0"。
- 不要传 yMin>=yMax 期望反转轴：domainMax 会被重置为 domainMin+1；也不要在 showTooltip=false 时期待 tabindex/提示框。
- 不要在 labels=[] 时期待 X 标签回退序号：整个 X 标签层不渲染。

### 跨平台及环境适配

- 仅 Vue 3.5 SFC Web；无 motion、无第三方图表库、无 CSS 框架。
- 与 React LineChart 共享 chart-utils、DOM 类名与大部分交互规则；差异为 ref/computed 实现、根 $attrs 合并、labels 缺失项回退数字、prompt 状态由 computed hover 派生。
- 模板属性采用 kebab-case；className/style 作为显式 props 声明，同时普通 class/style 属性会随 $attrs 合并。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/line-chart.vue:1-297",
      "components/css/line-chart.css:1-153",
      "components/chart-utils.js:1-139"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-charts-a.test.jsx"
    ],
    "command": "npx vitest run tests/batch-charts-a.test.jsx",
    "scope": "charts-a 图表层 40 条用例（React + Vue：Sparkline 13 条、LineChart 27 条）；本轮运行 npx vitest run tests/batch-charts-a.test.jsx 全部通过。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "run-passing",
    "notes": "2026-12-24 真实 Chromium（1280×720、390×844、320×844）复验：390/320 视口轴标签实测 12px；LineChart 右端提示框在 1280、390、320 均不再超出卡片/绘图区。仅覆盖默认浅色主题与正常动态偏好；未覆盖读屏、触屏、独立 Firefox/Safari 与 GPU。"
  },
  "gaps": [
    "Vue 版短 labels 缺失项回退数字序号，与 React 版空文本不同；测试分别按真实行为记录，源码未修改。",
    "从无 hover 状态首次按 ArrowRight 落到索引 1（start 0 再 +1），与 React 版相同；测试已记录，源码未修改。",
    "area=true 时 includeZero 叠加 padding 导致正数域下界为负；测试按实现断言，源码未修改。"
  ]
}
```
