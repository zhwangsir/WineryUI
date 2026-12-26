# WineryUI batch-charts-b-vue AI契约

从 contracts/batch-charts-b-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-bar-chart"></a>
## BarChart

稳定ID：`component.bar-chart`

源码：[components/vue/bar-chart.vue](./source/components/vue/bar-chart.vue.txt)、[components/css/bar-chart.css](./source/components/css/bar-chart.css.txt)、[components/chart-utils.js](./source/components/chart-utils.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 模板或 h() 中需要分类数值对比（纵向或横向柱状图），支持负值与零轴。
- 需要用 min/max 显式控制数值域，或用 yTicks 调整刻度数量（含 0 共 yTicks+1 条网格）。
- 需要通过 color 或 data[i].color 覆盖柱色，并用 formatValue 定制刻度、aria 与 tooltip 数值格式。
- 需要通过 className/style 与 $attrs 透传 id、data-* 等属性到根 div。

### 何时不用

- 需要命名导入 { BarChart } 时不要使用：bar-chart.vue 仅默认导出 SFC。
- 需要堆叠柱、分组多系列、折线/面积组合或图例时未实现：仅单序列柱。
- 需要点击选柱、@click 选中态或组件 emit 回调时不要使用：组件未 defineEmits，外部监听器只作为根 div 原生事件透传。
- 不要把 value 写成字符串 "12"：isFiniteNumber 只接受 number，非数值项会被静默过滤，全部无效时显示空态。
- 不要把 width/height 当容器 CSS 尺寸：仅作为基础 viewBox 与内建坐标；容器窄于 width 时会按实测宽度重算 w/h 以保持轴标签可读，否则 svg 由 CSS width:100%/height:auto 伸缩。

### 所需上下文

- 默认导入 SFC：import BarChart from '../components/vue/bar-chart.vue'; '<script setup>' 仅默认导出，无命名导出；组件自动引入 ../css/bar-chart.css。
- 应用入口必须加载 tokens/dist/wineryui.css；组件只引用现有 --winery-* 令牌，并在 .wui-bar-chart 上定义 --wui-bar-chart-grid / --wui-bar-chart-axis / --wui-bar-chart-axis-text 局部变量。
- defineOptions({ inheritAttrs: false })；根 div 使用 v-bind="$attrs" :class="classes" :style="style"，className prop 与 $attrs.class 合并，style prop 传给根 :style，其它 attrs 透传到根 div。
- 数值域与刻度来自 components/chart-utils.js：computeDomain(values,{ includeZero:true, paddingRatio:0.1 })；min/max 经 isFiniteNumber 判断，非数值不生效。
- 内部 ref hoverIndex 与 rootRef/fitWidth，computed 派生 domain/tickItems/geometry/active/tooltipStyle；无 slot，柱/网格/轴/刻度/tooltip 全由 data 驱动；svg role=group，柱 rect role=img、:tabindex="0"。

### 真实导入与路径基准

- {"syntax":"import BarChart from '../components/vue/bar-chart.vue';","relativeTo":"tests","path":"components/vue/bar-chart.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/bar-chart.css';","relativeTo":"components/vue","path":"components/css/bar-chart.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、defineProps、defineOptions({ inheritAttrs: false })、computed/ref 与 SFC 模板"}
- {"path":"components/chart-utils.js","moduleSpecifier":"../chart-utils.js","relativeTo":"components/vue","role":"共享纯函数：CHART_PALETTE / isFiniteNumber / clamp / formatDefault / computeDomain / linearScale"}
- {"path":"components/css/bar-chart.css","moduleSpecifier":"../css/bar-chart.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue BarChart SFC default export renders scaffolding and merges className, class attr, style, and attrs","minimal":true,"scenario":"最小可用：h(VueBarChart, { data: [{ label: \"A\", value: 25 }, { label: \"B\", value: 75 }] }) 或 <BarChart :data=\"data\" />"}
- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue BarChart computes vertical geometry with zero baseline and negative values","minimal":false,"scenario":"显式 min=0 max=100 与 min=-100 max=100 下的纵向 x/y/width/height、零轴与负值柱"}
- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue BarChart shows tooltip and dims bars on pointerenter and focus, then hides on leave/blur","minimal":false,"scenario":"@pointerenter/@pointerleave 与 @focus/@blur 触发 tooltip、百分比定位与 --dim 类"}
- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue BarChart renders empty status for empty and all-invalid data and forwards attrs","minimal":false,"scenario":"空数组与全部无效值（NaN、Infinity、字符串数值）进入 role=status 空态并透传 attrs"}

### 属性与默认值

- {"name":"data","type":"Array","default":"() => []","notes":"非数组按 [] 处理；仅保留 item && isFiniteNumber(item.value)（typeof number 且有限）；label 为 null/空字符串时回退 String(过滤后 index + 1)；value 为字符串会被过滤。"}
- {"name":"orientation","type":"String","default":"\"vertical\"","notes":"仅 orientation === \"horizontal\" 切换横向，其余值按纵向；影响留白、坐标轴方向、标签位置与默认 aria-label 文案。"}
- {"name":"width","type":"Number","default":"480","notes":"computed baseW = toSize(props.width, 480)，w 取实测容器宽度（若 >0 且 <baseW）否则 baseW；用于 svg viewBox/width 与 x 坐标。"}
- {"name":"height","type":"Number","default":"240","notes":"computed baseH = toSize(props.height, 240)；窄容器下 h=baseH*实测宽度/baseW，否则 baseH；用于 viewBox/height 与 y 坐标。"}
- {"name":"showGrid","type":"Boolean","default":"true","notes":"为 true 时渲染 yTicks+1 条 .wui-bar-chart__grid 与刻度文本；false 时仍渲染轴线与分类标签。"}
- {"name":"showTooltip","type":"Boolean","default":"true","notes":"false 时 active 仍计算、--dim 仍生效，但 v-if=\"showTooltip && active\" 不渲染 tooltip。"}
- {"name":"min","type":"Number","default":"undefined","notes":"isFiniteNumber(props.min) 时覆盖自动域下界；否则使用 computeDomain(values,{ includeZero:true, paddingRatio:0.1 })。"}
- {"name":"max","type":"Number","default":"undefined","notes":"isFiniteNumber(props.max) 时覆盖自动域上界；若最终 domainMax <= domainMin，则强制 domainMax = domainMin + 1。"}
- {"name":"yTicks","type":"Number","default":"4","notes":"ticks = Math.max(1, Math.floor(Number(yTicks) > 0 ? Number(yTicks) : 4))；非正/NaN 回退 4，刻度共 ticks+1 个。"}
- {"name":"color","type":"String","default":"\"\"","notes":"颜色优先级 item.color || props.color || CHART_PALETTE[0]；默认空字符串与项上的空字符串都会回退下一级。"}
- {"name":"formatValue","type":"Function","default":"undefined","notes":"仅 typeof formatValue === \"function\" 生效，否则使用 formatDefault；用于刻度文本、柱 aria-label 与 tooltip 数值。"}
- {"name":"emptyText","type":"String","default":"\"暂无数据\"","notes":"geometry 为空时渲染在 .wui-bar-chart__empty（role=status）内。"}
- {"name":"ariaLabel","type":"String","default":"\"\"","notes":"非空时作为 svg aria-label；默认「横向柱状图：N 个数据项」或「柱状图：N 个数据项」。空态不渲染 svg。"}
- {"name":"className","type":"String","default":"\"\"","notes":"经 [\"wui-bar-chart\", props.className].filter(Boolean).join(\" \") 拼接；$attrs.class 也会合并。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"传给根 div 的 :style=\"style\"；外部通过 style 属性传入时映射到此 prop。"}
- {"name":"$attrs","type":"div 原生属性/监听器","default":"—","notes":"defineOptions({ inheritAttrs: false }) + v-bind=\"$attrs\" 落在根 div；class 与 className 合并，id/data-testid/onClick 等透传为根 div 原生属性或监听器。"}

### 事件签名

- {"name":"（无组件回调 / 无 emits）","signature":"—","notes":"组件未 defineEmits/emit；仅内部 ref hoverIndex 响应模板 @pointerenter/@pointerleave/@focus/@blur 切换 --dim 与 tooltip。外部监听器随 $attrs 落在根 div，作为原生 DOM 事件生效。"}

### 插槽

- {"name":"（无插槽）","notes":"柱、网格、轴、刻度、提示框全部由 data 驱动渲染；组件未定义 slot。"}

### 状态契约

- hoverIndex = ref(null)、rootRef = ref(null)、fitWidth = ref(0)；onMounted 测量根节点宽度并订阅 ResizeObserver（无则回退 window resize），onBeforeUnmount 清理；@pointerenter/@focus 设 index，@pointerleave/@blur 置 null；baseW/baseH、w、h、horizontal、plotLeft/Right/Top/Bottom、viewBox、format、items、classes、resolvedAria、domain、zeroValue、ticks、valueScale、tickItems、geometry、active、tooltipStyle 均为 computed。
- 响应式尺寸：baseW=toSize(props.width,480)、baseH=toSize(props.height,240)；fitWidth>0 且 <baseW 时 w=fitWidth、h=baseH*fitWidth/baseW，否则维持 baseW/baseH；窄视口下轴标签保持 12px 实际字号。
- items 过滤：只保留 item && typeof item.value === "number" && Number.isFinite(item.value)；label 空/缺失回退 String(过滤后 index + 1)；color = item.color || props.color || CHART_PALETTE[0]。
- 域：autoDomain = computeDomain(values,{ includeZero:true, paddingRatio:0.1 })（含 0 后仍附加 10% padding，如 [10,20] → [-2,22]）；显式 min/max 直接覆盖对应端点；domainMax <= domainMin 时 domainMax = domainMin + 1；zeroValue = clamp(0, domainMin, domainMax)。
- 留白与几何：纵向 left=44/right=16/top=16/bottom=28；横向 left=88/right=24/top=16/bottom=28；bandSize=(plotRight-plotLeft)/n 或 (plotBottom-plotTop)/n，barSize=bandSize*0.62；纵向柱宽=barSize、x=plotLeft+bandSize*index+(bandSize-barSize)/2，横向柱高=barSize、y=plotTop+bandSize*index+(bandSize-barSize)/2；柱从 zeroPos 延伸：纵向 y=min(valuePos,zeroPos)、height=abs(zeroPos-valuePos)，横向 x=min(valuePos,zeroPos)、width=abs(zeroPos-valuePos)。
- 空态：geometry.length === 0（items 为空时 geometry 直接返回 []）时 v-if="!geometry.length" 渲染根 div + .wui-bar-chart__empty（role=status，文本 emptyText），不渲染 plot/svg/grid/tooltip。
- 刻度：ticks = max(1, floor(Number(yTicks) > 0 ? Number(yTicks) : 4))；tickItems 预计算 { value, pos, text }，i=0..ticks；纵向网格横线 y=pos，横向网格竖线 x=pos。
- dim 与 tooltip：hoverIndex !== null && hoverIndex !== index 时 :class 数组追加 wui-bar-chart__bar--dim（空字符串项被 Vue 忽略）；tooltip v-if="showTooltip && active"、role=status，:style=tooltipStyle（left=(tipLeft/w)*100%、top=(tipTop/h)*100%）；纵向 tipLeft=中心 x、tipTop=y（柱顶上方 8px 留白），横向 tipLeft=max(x+width,zeroPos)、tipTop=y（柱顶）并追加 wui-bar-chart__tooltip--horizontal 使用 translate(-50%,-100%) 使底边贴齐柱顶、不遮挡柱端。
- 无障碍：svg role=group :aria-label=resolvedAria；rect role=img :aria-label="label + '：' + format(value)"、:tabindex="0"；无方向键/Enter 处理，聚焦仅触发 tooltip。

### 组合约束

- 常与 Card、数据概览面板组合展示分类对比；与 DonutChart 区分：BarChart 比较大小，DonutChart 展示占比。
- 样式与 React 共享 components/css/bar-chart.css，仅使用 --winery-*；局部变量 --wui-bar-chart-grid / --wui-bar-chart-axis / --wui-bar-chart-axis-text 定义在 .wui-bar-chart；柱透明度过场使用 --winery-motion-feedback-duration/easing，无 motion 依赖。
- 根节点与 .wui-bar-chart__plot 宽度 100%，svg CSS width:100%/height:auto；width/height（默认 480×240）作为基础 viewBox 与内建坐标，容器窄于 width 时 viewBox/宽高按实测容器宽度重算以保持 12px 轴标签。
- 与 React 共用 components/chart-utils.js 和调色板；BarChart 默认只取 CHART_PALETTE[0]，其余颜色需通过 color 或 data[i].color 指定。

### 设计令牌

- {"name":"--winery-border","usage":"网格线（--wui-bar-chart-grid）、tooltip 边框与空态虚线边框"}
- {"name":"--winery-border-strong","usage":"坐标轴线（--wui-bar-chart-axis）"}
- {"name":"--winery-text-muted","usage":"刻度/分类文字（--wui-bar-chart-axis-text）与空态文字色"}
- {"name":"--winery-text","usage":"根节点与 tooltip 文字色"}
- {"name":"--winery-text-secondary","usage":"tooltip 标签文字色；同时是 CHART_PALETTE[4]"}
- {"name":"--winery-font-body","usage":"根节点字体族"}
- {"name":"--winery-text-caption-size","usage":"刻度/分类文字、tooltip 与空态字号"}
- {"name":"--winery-text-caption-family","usage":"刻度/分类文字字体族"}
- {"name":"--winery-text-caption-line-height","usage":"tooltip 与空态行高"}
- {"name":"--winery-text-label-weight","usage":"tooltip 数值字重"}
- {"name":"--winery-layout-base-unit","usage":"根节点 gap、tooltip 间距/位移与空态 padding 基数"}
- {"name":"--winery-radius-nested","usage":"tooltip 圆角"}
- {"name":"--winery-radius-card","usage":"空态圆角"}
- {"name":"--winery-shadow-overlay","usage":"tooltip 阴影"}
- {"name":"--winery-motion-feedback-duration","usage":"柱透明度过场时长"}
- {"name":"--winery-motion-feedback-easing","usage":"柱透明度过场缓动"}
- {"name":"--winery-focus","usage":"柱 :focus-visible 焦点轮廓色"}
- {"name":"--winery-surface","usage":"tooltip 背景"}
- {"name":"--winery-accent","usage":"CHART_PALETTE[0]：未指定 color/item.color 时的默认柱色"}
- {"name":"--winery-success","usage":"CHART_PALETTE[1]：共享调色板项（BarChart 当前只索引 [0]）"}
- {"name":"--winery-warning","usage":"CHART_PALETTE[2]：共享调色板项（BarChart 当前只索引 [0]）"}
- {"name":"--winery-danger","usage":"CHART_PALETTE[3]：共享调色板项（BarChart 当前只索引 [0]）"}

### 允许定制

- 通过 color / data[i].color 覆盖柱色；item.color 优先于 color，空字符串回退下一级，最终回退 CHART_PALETTE[0]（--winery-accent）。
- 通过 formatValue 定制刻度、柱 aria-label 与 tooltip 数值格式。
- 通过 className/style/$attrs 定制根 div；类名固定：wui-bar-chart__plot / __svg / __grid / __axis / __axis-label / __bar / __bar--dim / __tooltip / __tooltip-label / __tooltip-value / __empty。
- 局部 CSS 变量 --wui-bar-chart-grid / --wui-bar-chart-axis / --wui-bar-chart-axis-text 可在 .wui-bar-chart 上覆写；无标题/图例/插槽等深度自定义入口。

### 禁止做法

- 不要命名导入 { BarChart }：bar-chart.vue 仅默认导出 SFC。
- 不要期望组件 emit 或点击选中回调：未 defineEmits，@click 等只随 $attrs 落根 div 作为原生事件。
- 不要把数值写成字符串 "12"：isFiniteNumber 只接受 number，会被过滤；全部被过滤后只显示空态。
- 不要依赖 width/height 控制容器 CSS 尺寸：svg 由 CSS width:100%/height:auto 拉伸，仅 viewBox 与坐标使用该值。
- 不要从空态根节点读取 svg aria-label：空态只渲染 role=status 文本 div，没有 svg。
- 不要假设省略 min/max 时域严格从 0 开始：computeDomain 在含 0 后仍附加 paddingRatio 0.1（例如 [10,20] → [-2,22]）。

### 跨平台及环境适配

- Vue 3.5 SFC（<script setup>）；零第三方依赖，SVG 手工生成，无 motion。
- React 对应 components/react/bar-chart.jsx：同名 props、相同 DOM 类名/几何/aria 文本；React 用 useState + ...rest，Vue 用 ref + computed + $attrs（inheritAttrs:false）。
- 模板用法示例：<BarChart :data="[{ label: 'A', value: 25 }, { label: 'B', value: 75 }]" :min="0" :max="100" />；事件可用 @pointerenter 等原生监听或随 $attrs 透传到根 div。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/bar-chart.vue:1-225",
      "components/css/bar-chart.css:1-92",
      "components/chart-utils.js:1-139"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-charts-b.test.jsx"
    ],
    "command": "npx vitest run tests/batch-charts-b.test.jsx",
    "scope": "图表层 charts-b 批 46 条用例（React + Vue 的 BarChart 与 DonutChart）；本轮运行 npx vitest run tests/batch-charts-b.test.jsx：46 passed (46)。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "run-passing",
    "notes": "2026-12-24 真实 Chromium（1280×720、390×844、320×844）复验：390/320 轴标签实测 12px；横向柱提示框在 1280 不再压住柱端且仍在卡片内。仅覆盖默认浅色主题与正常动态偏好；未覆盖读屏、触屏、独立 Firefox/Safari 与 GPU。"
  },
  "gaps": [
    "真实浏览器只复核了本轮 4 项修复相关视口与交互，未覆盖极端宽高比、超大数值、0 高度容器、读屏、触屏与独立 Firefox/Safari。",
    "显式 min/max、自动 padding 与负值轴由有限组合覆盖，未测试超大数值、极端宽高比或 0 高度容器。",
    "BarChart 无键盘方向键或点击选择交互，仅 tabindex=0 聚焦触发 tooltip；未验证真实 focus-visible 视觉。"
  ]
}
```

<a id="component-donut-chart"></a>
## DonutChart

稳定ID：`component.donut-chart`

源码：[components/vue/donut-chart.vue](./source/components/vue/donut-chart.vue.txt)、[components/css/donut-chart.css](./source/components/css/donut-chart.css.txt)、[components/chart-utils.js](./source/components/chart-utils.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 模板或 h() 中需要展示分类占比（环形图），非正数自动忽略，仅保留有限正数项。
- 需要中心总量或自定义摘要（centerValue / centerLabel）与图例（showLegend）。
- 需要调整环厚 thickness、段间隙 gap（0..45 度 clamp，单段忽略间隙）。
- 需要通过 className/style 与 $attrs 透传 id、data-* 等属性到根 div，并用 formatValue 定制所有显示数值。

### 何时不用

- 需要命名导入 { DonutChart } 时不要使用：donut-chart.vue 仅默认导出 SFC。
- 需要零值或负值扇区时不要使用：value <= 0、非有限与字符串数值都会被过滤。
- 需要为单段扇形显示 gap 时不要依赖：items.length === 1 时 gapAngle=0，sweep 被 clamp 为近似完整环。
- 不要期望百分比严格合计 100：percentOf 各自四舍五入到一位小数（三等分各 33.3%）。
- 需要点击扇区/图例回调、组件 emit 或自定义 tooltip/图例渲染时未实现：未 defineEmits、无插槽。
- 需要统一 color prop 改色时未实现：仅支持 data[i].color 或固定 CHART_PALETTE 轮换。

### 所需上下文

- 默认导入 SFC：import DonutChart from '../components/vue/donut-chart.vue'; '<script setup>' 仅默认导出，无命名导出；组件自动引入 ../css/donut-chart.css。
- 应用入口必须加载 tokens/dist/wineryui.css；组件只引用现有 --winery-* 令牌，并在 .wui-donut-chart 上定义 --wui-donut-chart-center-value / --wui-donut-chart-center-label 局部变量。
- defineOptions({ inheritAttrs: false })；根 div 使用 v-bind="$attrs" :class="classes" :style="style"，className prop 与 $attrs.class 合并，style prop 传给根 :style，其它 attrs 透传到根 div。
- 几何与格式化来自 components/chart-utils.js：CHART_PALETTE / arcPath / clamp / formatDefault / isFiniteNumber / percentOf / polarPoint。
- 非空时根 div 包含 .wui-donut-chart__plot 与可选 .wui-donut-chart__legend 两个兄弟块；svg role=group :aria-label=resolvedAria；段 path role=img :tabindex="0"；图例 ul aria-label="图例"；无 slot。

### 真实导入与路径基准

- {"syntax":"import DonutChart from '../components/vue/donut-chart.vue';","relativeTo":"tests","path":"components/vue/donut-chart.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/donut-chart.css';","relativeTo":"components/vue","path":"components/css/donut-chart.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、defineProps、defineOptions({ inheritAttrs: false })、computed/ref 与 SFC 模板"}
- {"path":"components/chart-utils.js","moduleSpecifier":"../chart-utils.js","relativeTo":"components/vue","role":"共享纯函数：CHART_PALETTE / arcPath / clamp / formatDefault / isFiniteNumber / percentOf / polarPoint"}
- {"path":"components/css/donut-chart.css","moduleSpecifier":"../css/donut-chart.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue DonutChart SFC default export renders scaffolding and merges className, class attr, style, and attrs","minimal":true,"scenario":"最小可用：h(VueDonutChart, { data: [{ label: \"A\", value: 30 }, { label: \"B\", value: 70 }] }) 或 <DonutChart :data=\"data\" />"}
- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue DonutChart filters non-positive entries, falls back labels, and cycles palette by filtered index","minimal":false,"scenario":"过滤 0/负数/NaN/字符串值、label 回退过滤后序号与 5 色轮换"}
- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue DonutChart computes gap geometry and clamps gap to 0..45 degrees","minimal":false,"scenario":"gap=0 精确弧路径、gap=2 段间角度与 gap 90/-5/NaN clamp 回退"}
- {"path":"tests/batch-charts-b.test.jsx","exportName":"Vue DonutChart shows tooltip and dims sibling segments on pointerenter and focus, then hides on leave/blur","minimal":false,"scenario":"@pointerenter/@pointerleave 与 @focus/@blur 触发 tooltip、百分比定位与 --dim 类"}

### 属性与默认值

- {"name":"data","type":"Array","default":"() => []","notes":"非数组按 [] 处理；仅保留 item && isFiniteNumber(item.value) && item.value > 0；label 空/缺失回退 String(过滤后 index + 1)；color = item.color || CHART_PALETTE[过滤后 index % 5]。"}
- {"name":"size","type":"Number","default":"180","notes":"computed s = toSize(props.size, 180)：Number 有限且 > 0 否则回退 180；决定 cx=cy=s/2、outerRadius=s/2-1 与 svg viewBox/width/height。"}
- {"name":"thickness","type":"Number","default":"24","notes":"computed th = toSize(props.thickness, 24)；innerRadius = Math.max(outerRadius * 0.2, outerRadius - th)，内径下限为外半径 20%。"}
- {"name":"gap","type":"Number","default":"2","notes":"Number(props.gap) 非有限回退 2，再 clamp 到 0..45（度）；仅 items.length > 1 生效，单段时 gapAngle=0。"}
- {"name":"showLegend","type":"Boolean","default":"true","notes":"非空时 v-if=\"showLegend\" 渲染 ul.wui-donut-chart__legend aria-label=\"图例\"，每段一个 li（色块 aria-hidden + label + value）。"}
- {"name":"showTooltip","type":"Boolean","default":"true","notes":"false 时 active 仍计算、--dim 仍生效，但 v-if=\"showTooltip && active\" 不渲染 tooltip。"}
- {"name":"centerValue","type":"[String, Number]","default":"undefined","notes":"仅 props.centerValue === undefined 时回退 format(total)；null/undefined/\"\" 隐藏 center-value；数字 0 仍渲染为 \"0\"。传 null 时 hasCenterValue 为 false。"}
- {"name":"centerLabel","type":"String","default":"\"\"","notes":"非 null 且非空字符串时渲染 center-label；同时把 center-value 的 y 从 cy 改为 cy - s*0.02；center-label y = cy + s*0.12。"}
- {"name":"formatValue","type":"Function","default":"undefined","notes":"仅 typeof formatValue === \"function\" 生效，否则使用 formatDefault；用于 svg aria 总计、默认 centerValue、段 aria-label、tooltip 与图例数值。"}
- {"name":"emptyText","type":"String","default":"\"暂无数据\"","notes":"segments 为空时渲染在 .wui-donut-chart__empty（role=status）内。"}
- {"name":"ariaLabel","type":"String","default":"\"\"","notes":"非空时作为 svg aria-label；默认「环形图：N 个分类，总计 format(total)」（N 为过滤后 items.length）。空态无 svg。"}
- {"name":"className","type":"String","default":"\"\"","notes":"经 [\"wui-donut-chart\", props.className].filter(Boolean).join(\" \") 拼接；$attrs.class 也会合并。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"传给根 div 的 :style=\"style\"；外部通过 style 属性传入时映射到此 prop。"}
- {"name":"$attrs","type":"div 原生属性/监听器","default":"—","notes":"defineOptions({ inheritAttrs: false }) + v-bind=\"$attrs\" 落在根 div；class 与 className 合并，id/data-testid/onClick 等透传为根 div 原生属性或监听器。"}

### 事件签名

- {"name":"（无组件回调 / 无 emits）","signature":"—","notes":"组件未 defineEmits/emit；仅内部 ref hoverIndex 响应段 path 的模板 @pointerenter/@pointerleave/@focus/@blur 切换 --dim 与 tooltip。外部监听器随 $attrs 落根 div，作为原生 DOM 事件生效。"}

### 插槽

- {"name":"（无插槽）","notes":"中心摘要、扇区与图例全部由 data 与 props 驱动；组件未定义 slot。"}

### 状态契约

- hoverIndex = ref(null)；@pointerenter/@focus 设 index，@pointerleave/@blur 置 null；s、th、gapDeg、cx、cy、outerRadius、innerRadius、viewBox、format、items、total、classes、resolvedAria、segments、resolvedCenterValue、hasCenterValue、hasCenterLabel、active、keepout、tooltipAbove、tooltipSide、tooltipStyle 均为 computed。
- items 过滤：只保留 item && typeof item.value === "number" && Number.isFinite(item.value) && item.value > 0；label 空/缺失回退 String(过滤后 index + 1)；color = item.color || CHART_PALETTE[过滤后 index % 5]；total = items 求和。
- 空态：segments.length === 0（!items.length || total <= 0 时 segments 返回 []）→ v-if="!segments.length" 渲染根 div + .wui-donut-chart__empty（role=status，文本 emptyText），不渲染 plot/svg/图例/tooltip。
- 几何：s=toSize(props.size,180)、th=toSize(props.thickness,24)、gapDeg=clamp(finite?Number(props.gap):2, 0, 45)；cx=cy=s/2、outerRadius=s/2-1、innerRadius=max(outerRadius*0.2, outerRadius-th)；gapAngle=(items.length>1?gapDeg*PI/180:0)；available=2*PI-gapAngle*items.length。
- 分段：cursor=0；每段 sweep=(value/total)*available，start=cursor+gapAngle/2，end=start+sweep，cursor=end+gapAngle/2，mid=start+sweep/2，d=arcPath(cx,cy,outerRadius,innerRadius,start,end)；arcPath 将 sweep clamp 到 0..2*PI-0.0001，因此单段 100% 为 largeArc=1 的近完整环。
- 百分比：percentOf(value,total)=Math.round((value/total)*1000)/10（一位小数，按项独立四舍五入，合计可能为 99.9/100.1）。每段计算 tipX/tipY=polarPoint(cx,cy,outerRadius*0.72,mid) 作为方位依据；tooltip 不再以 tip 点居中：keepout=innerRadius*0.5、tooltipAbove = tipY<=cy、tooltipSide = tipX>=cx ? "right" : "left"，tooltipStyle 的 top = (tooltipAbove ? cy-keepout : cy+keepout)/s*100%、left = tooltipSide==="right" ? 100% : 0%，模板追加 wui-donut-chart__tooltip--left/--right 与 --above/--below 控制 translate，使提示框留在 SVG 内且不遮挡中心数值/标签。
- 中心摘要：resolvedCenterValue = props.centerValue === undefined ? format(total) : props.centerValue；hasCenterValue = resolvedCenterValue !== null && !== undefined && !== ""；hasCenterLabel = props.centerLabel != null && props.centerLabel !== ""；无 centerLabel 时 center-value y=cy，有则 y=cy-s*0.02；center-label y=cy+s*0.12；提示框以 cy±innerRadius*0.5 为中心文本避让带，不覆盖该区域。
- dim 与无障碍：hoverIndex !== null && hoverIndex !== index 时 :class 数组追加 wui-donut-chart__segment--dim（空字符串项忽略）；tooltip v-if="showTooltip && active" role=status；svg role=group :aria-label=resolvedAria；段 path role=img :aria-label="label + '：' + format(value) + '，' + percent + '%'" :tabindex="0"；图例 ul aria-label="图例"，色块 aria-hidden="true"；无键盘方向键/Enter 逻辑，聚焦仅触发 tooltip。

### 组合约束

- 常与 Card 或指标面板组合展示占比；与 BarChart 区分：DonutChart 不做零/负扇区、不比较绝对长度。
- 样式与 React 共享 components/css/donut-chart.css，仅使用 --winery-*；局部变量 --wui-donut-chart-center-value / --wui-donut-chart-center-label 定义在 .wui-donut-chart；tooltip 通过 --left/--right 与 --above/--below 修饰类组合 translate 贴合 SVG 边缘并避让中心文本；段透明度过场使用 --winery-motion-feedback-duration/easing，无 motion 依赖。
- 根节点 display:flex、flex-wrap:wrap、align-items:center；.wui-donut-chart__plot 为 flex:0 0 auto，图例在其后并排/换行；svg max-width:100%、height:auto。
- 相邻段由 .wui-donut-chart__segment 的 1px --winery-surface 描边分隔；图例色块颜色与段 fill 一致，来自 data[i].color 或 CHART_PALETTE。

### 设计令牌

- {"name":"--winery-text","usage":"根节点与 tooltip 文字色；--wui-donut-chart-center-value 默认来源"}
- {"name":"--winery-text-secondary","usage":"tooltip 标签、图例标签、CHART_PALETTE[4]；--wui-donut-chart-center-label 默认来源"}
- {"name":"--winery-text-muted","usage":"空态文字色"}
- {"name":"--winery-font-body","usage":"根节点字体族"}
- {"name":"--winery-font-display","usage":"中心数值字体族"}
- {"name":"--winery-text-heading-size","usage":"中心数值字号"}
- {"name":"--winery-text-heading-weight","usage":"中心数值字重"}
- {"name":"--winery-text-caption-family","usage":"中心标签字体族"}
- {"name":"--winery-text-caption-size","usage":"中心标签、tooltip 与图例字号"}
- {"name":"--winery-text-caption-line-height","usage":"tooltip 与图例行高"}
- {"name":"--winery-text-label-weight","usage":"tooltip 数值与图例数值字重"}
- {"name":"--winery-layout-base-unit","usage":"根节点 gap、tooltip 间距、图例 gap 与色块尺寸基数"}
- {"name":"--winery-surface","usage":"segment 描边与 tooltip 背景"}
- {"name":"--winery-border","usage":"tooltip 边框与空态虚线边框"}
- {"name":"--winery-radius-nested","usage":"tooltip 与图例色块圆角"}
- {"name":"--winery-radius-card","usage":"空态圆角"}
- {"name":"--winery-shadow-overlay","usage":"tooltip 阴影"}
- {"name":"--winery-motion-feedback-duration","usage":"segment 透明度过场时长"}
- {"name":"--winery-motion-feedback-easing","usage":"segment 透明度过场缓动"}
- {"name":"--winery-focus","usage":"segment :focus-visible 焦点轮廓色"}
- {"name":"--winery-accent","usage":"CHART_PALETTE[0]：第 1、6... 过滤后段默认色"}
- {"name":"--winery-success","usage":"CHART_PALETTE[1]：第 2、7... 过滤后段默认色"}
- {"name":"--winery-warning","usage":"CHART_PALETTE[2]：第 3、8... 过滤后段默认色"}
- {"name":"--winery-danger","usage":"CHART_PALETTE[3]：第 4、9... 过滤后段默认色"}

### 允许定制

- 通过 data[i].color 覆盖单段颜色；否则按过滤后索引轮换 CHART_PALETTE（5 色：--winery-accent / --winery-success / --winery-warning / --winery-danger / --winery-text-secondary）。
- 通过 formatValue 定制所有数值文本；centerValue/centerLabel 控制中心摘要；showLegend/showTooltip 控制附属区域。
- 通过 className/style/$attrs 定制根 div；类名固定：wui-donut-chart__plot / __svg / __segment / __segment--dim / __center-value / __center-label / __tooltip / __tooltip-label / __tooltip-value / __legend / __legend-item / __swatch / __legend-label / __legend-value / __empty。
- 局部 CSS 变量 --wui-donut-chart-center-value / --wui-donut-chart-center-label 可在 .wui-donut-chart 上覆写；无中心插槽或自定义图例渲染。

### 禁止做法

- 不要命名导入 { DonutChart }：donut-chart.vue 仅默认导出 SFC。
- 不要传 color prop 期望统一改色：DonutChart 没有 color prop，只认 data[i].color 或 CHART_PALETTE。
- 不要期望 value=0 或负值渲染扇区/图例：非正数会被过滤；空数组或全部非正显示 role=status 空态。
- 不要把 centerValue="" 当作占位期望显示：空字符串会隐藏 center-value；传 null 同样隐藏。
- 不要依赖百分比合计精确等于 100：percentOf 每项独立四舍五入到一位小数（如三等分各 33.3%）。
- 不要期望单段 gap 生效或 thickness 无限增大：单段 gapAngle=0，innerRadius 下限为 outerRadius*0.2。
- 不要期望组件 emit 或点击/键盘方向键切换选中：未 defineEmits、无键盘导航，只有 focus/blur/pointer 内部 hoverIndex。

### 跨平台及环境适配

- Vue 3.5 SFC（<script setup>）；零第三方依赖，SVG 手工生成，无 motion。
- React 对应 components/react/donut-chart.jsx：同名 props、相同 DOM 类名/路径/aria 文本；React 用 useState + ...rest，Vue 用 ref + computed + $attrs（inheritAttrs:false），centerValue 声明为 [String, Number]。
- 模板用法示例：<DonutChart :data="[{ label: 'A', value: 30 }, { label: 'B', value: 70 }]" :gap="2" center-label="总计" />；事件可用 @pointerenter 等原生监听或随 $attrs 透传到根 div。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/donut-chart.vue:1-168",
      "components/css/donut-chart.css:1-135",
      "components/chart-utils.js:1-139"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-charts-b.test.jsx"
    ],
    "command": "npx vitest run tests/batch-charts-b.test.jsx",
    "scope": "图表层 charts-b 批 46 条用例（React + Vue 的 BarChart 与 DonutChart）；本轮运行 npx vitest run tests/batch-charts-b.test.jsx：46 passed (46)。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "run-passing",
    "notes": "2026-12-24 真实 Chromium（1280×720、390×844、320×844）复验：DonutChart 提示框不再超出 180px SVG，且不遮挡中心文本（320 与桌面均验证）。仅覆盖默认浅色主题与正常动态偏好；未覆盖读屏、触屏、独立 Firefox/Safari 与 GPU。"
  },
  "gaps": [
    "真实浏览器只复核了本轮 4 项修复相关视口与交互，未覆盖多段大数量、读屏、触屏与独立 Firefox/Safari。",
    "gap/thickness/单段完整环通过路径字符串与数值断言覆盖，未穷举多段大数量（颜色循环与性能）场景。",
    "DonutChart 无键盘方向键或点击选择交互，仅 tabindex=0 聚焦触发 tooltip；未验证真实 focus-visible 视觉。"
  ]
}
```
