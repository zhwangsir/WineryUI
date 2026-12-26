# WineryUI batch-charts-a-react AI契约

从 contracts/batch-charts-a-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-sparkline"></a>
## Sparkline

稳定ID：`component.sparkline`

源码：[components/react/sparkline.jsx](./source/components/react/sparkline.jsx.txt)、[components/css/sparkline.css](./source/components/css/sparkline.css.txt)、[components/chart-utils.js](./source/components/chart-utils.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 在卡片、表格单元格或指标旁展示单系列小型趋势（默认 120×32，可传 width/height）。
- 需要零依赖 SVG 展示折线，可选 area 面积（基线 h-pad、透明度 0.14）与 smooth 三次曲线。
- 需要以 color 或 style.color 覆盖默认 --winery-accent，或用 ariaLabel 自定义无障碍标签。
- 需要空数据与全部非有限值的占位展示：根 role="img"、aria-label="迷你趋势图：暂无数据" 与 — 占位。

### 何时不用

- 需要坐标轴、刻度、网格、图例、多系列或提示框时不要使用：请改用 LineChart。
- 需要点击/悬浮交互回调时不要使用：组件无任何 on* 回调与内部 hover 状态。
- 需要单点显示线段或面积时不要期待：buildLinePath/buildAreaPath 只闭合或绘制长度 >=2 的连续段，单点仅渲染 wui-sparkline__dot 圆点。
- 需要同时用 color 与 style.color 且期望 color 胜出时不要依赖：mergedStyle 先放 color 再放 style，style.color 覆盖 color。
- 不要把 width/height/strokeWidth 传 0 或负数期望零尺寸：toSize 会回退为 120/32/2。

### 所需上下文

- 使用命名导出 import { Sparkline } from '../components/react/sparkline.jsx' 或默认导出 import Sparkline；组件自动引入 ../css/sparkline.css。
- 应用入口必须加载 tokens/dist/wineryui.css，以保证 --winery-* 与 .wui-sparkline 局部变量可用。
- props.data 为数字数组；非数组按 [] 处理，typeof number 且 Number.isFinite 才视为有效值，其余（NaN/Infinity/字符串/null/undefined）变为 null 断线占位。
- 未解构属性通过 ...rest 落在根 div（有效与空态均透传）；className 追加到 wui-sparkline 类列表，style 与 color 合并到根内联样式。

### 真实导入与路径基准

- {"syntax":"import { Sparkline } from '../components/react/sparkline.jsx';","relativeTo":"tests","path":"components/react/sparkline.jsx","exportName":"Sparkline","kind":"named"}
- {"syntax":"import Sparkline from '../components/react/sparkline.jsx';","relativeTo":"tests","path":"components/react/sparkline.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/sparkline.css';","relativeTo":"components/react","path":"components/css/sparkline.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 JSX 渲染（无 Hook / 无内部状态），根 div 属性转发"}
- {"path":"components/chart-utils.js","moduleSpecifier":"../chart-utils.js","relativeTo":"components/react","role":"共享纯函数：isFiniteNumber / computeDomain / linearScale / buildLinePath / buildAreaPath / formatDefault 与 CHART_PALETTE"}
- {"path":"components/css/sparkline.css","moduleSpecifier":"../css/sparkline.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-charts-a.test.jsx","exportName":"React Sparkline exports default === named and renders default SVG structure","minimal":true,"scenario":"最小可用：<Sparkline data={[1, 3, 2, 4]} />"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React Sparkline renders empty state for empty and non-finite data","minimal":false,"scenario":"空数组、全非有限值与非数组 data 的空态 role=img 与 — 占位"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React Sparkline renders smooth cubic paths and optional area path","minimal":false,"scenario":"smooth 产生 C 命令，area 生成闭合到基线 h-pad 的面积路径"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React Sparkline breaks line and area paths at non-finite values","minimal":false,"scenario":"data 中 NaN 断线：折线与面积路径各产生两段 M...Z"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React Sparkline renders a single point as a centered dot without paths","minimal":false,"scenario":"单点居中 (w/2, h/2) 圆点，无折线/面积路径"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React Sparkline applies color, style, className, and rest attributes to root","minimal":false,"scenario":"color/style 合并与 style.color 覆盖、className 与 id/data-* 透传"}

### 属性与默认值

- {"name":"data","type":"number[]","default":"[]","notes":"趋势数据；Array.isArray 为假时按 []；仅 typeof number 且有限的值有效，其余映射为 null 占位并断开路径；占位仍计入 x 等分与 aria-label 的 count。"}
- {"name":"width","type":"number | string","default":"120","notes":"Number(value) 为有限正数时采用，否则回退 120；用于 viewBox、svg width 与 x 坐标。"}
- {"name":"height","type":"number | string","default":"32","notes":"Number(value) 为有限正数时采用，否则回退 32；也决定 pad 与面积基线 h-pad。"}
- {"name":"strokeWidth","type":"number | string","default":"2","notes":"Number(value) 为有限正数时采用，否则回退 2；同时作为 pad=Math.max(stroke,1) 与圆点 r/strokeWidth。"}
- {"name":"area","type":"boolean","default":"false","notes":"为 true 时在折线前渲染 path.wui-sparkline__area；无有效连续段（含单点）时为空不渲染。"}
- {"name":"smooth","type":"boolean","default":"false","notes":"为 true 时 buildLinePath 使用 M + C 三次曲线，否则 M + L；面积路径复用同一线段生成方式。"}
- {"name":"color","type":"string","default":"undefined","notes":"真值时写入根 style.color；随后与 style 对象 Object.assign，style.color 优先级更高。"}
- {"name":"ariaLabel","type":"string","default":"undefined","notes":"真值覆盖根 div 的 aria-label；空字符串或省略时使用默认「迷你趋势图：N 个数据点，min 至 max」或空态「迷你趋势图：暂无数据」。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 div 的 wui-sparkline 类列表；空态同时含 wui-sparkline--empty。"}
- {"name":"style","type":"object","default":"undefined","notes":"与 color 合并后传给根 div；style 中同名属性覆盖 color。"}
- {"name":"...rest","type":"div 原生属性","default":"—","notes":"通过 {...rest} 透传到根 div（id / data-* / aria-* / 事件等），空态与有效态都透传。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"纯展示组件，未声明 on* 回调；React 版无 useState/useRef，也不含内部 hover 状态。父级如需监听事件只能通过 ...rest 把原生事件挂到根 div，组件内部不消费。"}

### 插槽

- {"name":"（无插槽）","notes":"内容完全由 data 驱动，不接收 children 渲染自定义内容。"}

### 状态契约

- 纯推导无状态：每次渲染从 props 计算 values/finite/valid/points/linePath/areaPath/lastPoint；React 版没有 useState/useRef。
- finite = values.map(v => isFiniteNumber(v) ? v : null)；valid = finite 中非 null 项；count = finite.length（包含断线占位）。
- valid.length === 0 时提前返回空态：根保持 role="img"，aria-label 为 ariaLabel 真值或「迷你趋势图：暂无数据」，内部仅渲染 span.wui-sparkline__empty[aria-hidden] 文本 —，不渲染 svg。
- xFor(index)：count === 1 时返回 w/2，否则 pad + index/(count-1) * (w - pad*2)，其中 pad = Math.max(stroke, 1)；yFor 在 min===max 时返回 h/2，否则用 computeDomain(valid,{paddingRatio:0.08}) 经 linearScale(domain, h-pad, pad) 映射。
- 路径生成：buildLinePath 仅对长度 >=2 的连续非空段输出；smooth=false 输出 M/L，smooth=true 输出 M/C；buildAreaPath 在每段折线后追加 L(last.x, h-pad) L(first.x, h-pad) Z；单点或孤立有效点不产生路径。
- lastPoint 取 points 中最后一个非 null 点，始终渲染 circle.wui-sparkline__dot（cx/cy 为坐标，r 与 stroke-width 均为 stroke）；因此单点也有圆点。
- 默认标签：ariaLabel || 「迷你趋势图：」+ count +「 个数据点，」+ formatDefault(min) +「 至 」+ formatDefault(max)；min/max 仅取自有效值，count 含断线占位。
- 样式合并：mergedStyle = Object.assign({}, color ? { color } : null, style)，随后 { ...rest } 与 className 落在根 div；svg 固定 aria-hidden="true" focusable="false"。

### 组合约束

- 可作为 Card、Table 单元格或指标块内联元素使用：根 display:inline-flex、vertical-align:middle，内部 svg display:block、max-width:100%、height:auto、overflow:visible。
- 无坐标轴、网格、图例、提示框；需要这些能力时升级到 LineChart，不要在外层伪造 SVG 叠加。
- 嵌套圆角不涉及：组件本身无卡片/浮层表面，圆点填充使用 --winery-surface 与 stroke currentColor。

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
- 通过 color prop 或 style.color 覆盖当前色（currentColor），通过 className 追加根类；CSS 局部变量 --wui-sparkline-color 与 --wui-sparkline-area-opacity 可在根元素覆盖。
- 尺寸与线宽通过 width/height/strokeWidth 控制；无效值回退 120/32/2。
- 无事件、无插槽、无渲染函数扩展点；如需自定义标记或提示需在父级实现或改用 LineChart。

### 禁止做法

- 不要用 Sparkline 替代 LineChart 展示多系列、坐标轴、刻度、图例或可交互提示框。
- 不要依赖非有限值参与数值范围：它们只作断线占位并使默认 aria-label 的 count 增加，不参与 min/max 与 domain。
- 不要传非数组 data 并期望抛错：按 [] 渲染空态；不要传 width/height/strokeWidth<=0 期望 0 尺寸。
- 不要在需要 color 胜出时同时传 style.color：style 在 color 之后合并会覆盖 color。
- 不要把单点数据当作可产生折线/面积：只有 wui-sparkline__dot 圆点。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖、无第三方图表库、无 CSS 框架。
- 默认导出与命名导出指向同一函数；React 版通过 ...rest 透传根 div，不合并 class 属性，仅 className prop。
- Vue 对应 components/vue/sparkline.vue（default SFC）：核心数学与 DOM 类名对齐，但 props 类型声明、style/className prop 默认值以及 $attrs 合并行为不同。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/sparkline.jsx:1-91",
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
    "默认 aria-label 的「N 个数据点」使用 finite.length，包含 NaN/Infinity/null 占位；有效点数少于 N，属于源码现状未修改。",
    "area 与 smooth 的面积基线固定为 h-pad（而非 0 或绘图区底边），与 LineChart 的 plotBottom 基线不同，已按实现记录。",
    "未验证真实浏览器渲染清晰度、读屏实际朗读、触屏、GPU 或 Flutter；仅在 jsdom 中验证 DOM/SVG 属性与事件行为。",
    "未覆盖极小尺寸下描边/圆点溢出视觉效果，仅验证属性计算。"
  ]
}
```

<a id="component-line-chart"></a>
## LineChart

稳定ID：`component.line-chart`

源码：[components/react/line-chart.jsx](./source/components/react/line-chart.jsx.txt)、[components/css/line-chart.css](./source/components/css/line-chart.css.txt)、[components/chart-utils.js](./source/components/chart-utils.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要多系列折线或面积图（series 数组含 name/color/data），默认 480×240、内边距 left 44 / right 16 / top 16 / bottom 28。
- 需要自动 Y 域（paddingRatio 0.1）、yMin/yMax 覆盖、yTicks 分段、formatValue 格式化刻度与提示框数值。
- 需要图例、网格、数据点与提示框开关（showLegend/showGrid/showPoints/showTooltip），以及 area/smooth 图形变体。
- 需要键盘与指针提示框：svg 可聚焦（showTooltip=true 时 tabIndex=0），方向键/Home/End 切换、Escape 清除，pointermove 按 SVG 宽度换算最近索引。
- 需要空数据/全非有限值展示 role=status 空态文案，或自定义 ariaLabel。

### 何时不用

- 需要点击事件、选点回调、缩放/刷选、堆叠/柱状/饼图时不要使用：组件无 on* 回调，仅支持折线/面积与内部 hover。
- 需要图表库级动画、渐变填充或坐标轴标题时不要使用：当前仅基础 SVG 折线与语义属性。
- 需要严格 X 轴线性时间比例时不要使用：X 仅按索引等分 pointCount-1，不支持时间戳/不规则间距。
- 不要用 labels 长度短于数据点并期待 React 自动补数字标签：缺失项 labelList[i] 为 undefined，React 版 text 仍渲染为空字符串（Vue 版才回退为序号）。
- 不要依赖 area+includeZero 把 0 固定在底轴：自动域包含 0 后仍叠加 10% padding，正数数据下界可能为负。

### 所需上下文

- 使用命名导出 import { LineChart } from '../components/react/line-chart.jsx' 或默认导出 import LineChart；组件自动引入 ../css/line-chart.css。
- 应用入口必须加载 tokens/dist/wineryui.css；根 div.wui-line-chart 自身无 role/aria-label，role="img" 与 aria-label 位于内部 svg。
- series 数组元素为 { name?, color?, data }；data 中非有限值变 null 断线；未传 name 时回退「系列 N」，未传 color 时按 CHART_PALETTE[index % 5] 取色。
- 未解构属性通过 ...rest 落在根 div；className 追加到根类列表，style 直接传给根 div；空态同样透传 rest/className/style。
- 提示框交互依赖 svgRef 的 getBoundingClientRect；jsdom 或未布局环境需提供矩形尺寸（width>0）才能通过指针定位，键盘操作不依赖布局。

### 真实导入与路径基准

- {"syntax":"import { LineChart } from '../components/react/line-chart.jsx';","relativeTo":"tests","path":"components/react/line-chart.jsx","exportName":"LineChart","kind":"named"}
- {"syntax":"import LineChart from '../components/react/line-chart.jsx';","relativeTo":"tests","path":"components/react/line-chart.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/line-chart.css';","relativeTo":"components/react","path":"components/css/line-chart.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useRef（svg 引用）与 useState（hoverIndex 内部提示框状态）、键盘/指针事件与 JSX 渲染"}
- {"path":"components/chart-utils.js","moduleSpecifier":"../chart-utils.js","relativeTo":"components/react","role":"共享纯函数：CHART_PALETTE / isFiniteNumber / clamp / computeDomain / formatDefault / linearScale / buildLinePath / buildAreaPath"}
- {"path":"components/css/line-chart.css","moduleSpecifier":"../css/line-chart.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart exports default === named and renders plot, grid, axis, legend, and default aria-label","minimal":true,"scenario":"最小可用：<LineChart series={[{ name: \"访问\", data: [10, 20, 30] }]} labels={[\"一\", \"二\", \"三\"]} />"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart renders empty status for empty series, empty points, and non-finite data","minimal":false,"scenario":"空系列/空 data/全非有限值渲染 role=status 空态与 emptyText"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart honors yMin, yMax, yTicks, and area includeZero domain","minimal":false,"scenario":"自动域、yMin/yMax/yTicks 覆盖、yMin===yMax 保护与 area includeZero 域"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart keyboard navigation shows, moves, clamps, and clears tooltip","minimal":false,"scenario":"ArrowLeft/ArrowRight/Home/End/Escape 控制提示框与十字线"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart pointer movement computes tooltip index and percentage coordinates","minimal":false,"scenario":"mock getBoundingClientRect 后 pointermove 定位索引、tooltip 百分比坐标并 clamp"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart overlays area paths when area is true and smooth switches to cubic curves","minimal":false,"scenario":"area 面积基线 plotBottom 与 smooth 三次曲线对比"}
- {"path":"tests/batch-charts-a.test.jsx","exportName":"React LineChart renders X labels only when labels exist and thins dense labels","minimal":false,"scenario":"labels 为空不渲染 X 标签；20 点按 labelStep=3 稀疏为 8 个标签"}

### 属性与默认值

- {"name":"series","type":"Array<{ name?, color?, data: number[] }>","default":"[]","notes":"多系列数据；元素非对象或 data 非数组时按空数据；name 为空/空白/null 时回退「系列 i+1」；color 真值优先否则 CHART_PALETTE[i % 5]；非有限 data 值变 null。"}
- {"name":"labels","type":"Array","default":"[]","notes":"X 轴标签；null/undefined 映射为 \"\" 再 String；labels.length>0 才渲染 X 标签；pointCount 取 labels 与各系列 data 最大长度。"}
- {"name":"width","type":"number | string","default":"480","notes":"Number(value) 有限且 >0 否则回退 480；作为基础 viewBox 宽度与容器宽度阈值：根容器实测宽度窄于该值时 w=实测宽度，否则 w=480；用于 viewBox、svg width、plotRight 与提示框百分比换算。"}
- {"name":"height","type":"number | string","default":"240","notes":"Number(value) 有限且 >0 否则回退 240；窄容器下 h=基础高度*实测宽度/基础宽度，否则 h=基础高度；决定 plotBottom=h-28 与 tooltip top 百分比。"}
- {"name":"showGrid","type":"boolean","default":"true","notes":"为 false 时不渲染 Y 网格线与 Y 刻度文字；X 轴基线始终渲染。"}
- {"name":"showLegend","type":"boolean","default":"true","notes":"为 true 且 hasData 时渲染 ul.wui-line-chart__legend[aria-label=\"图例\"]；空态提前返回不渲染图例。"}
- {"name":"showTooltip","type":"boolean","default":"true","notes":"为 false 时 svg 不设置 tabIndex，handlePointerMove/handleKeyDown/clearHover 均短路，不渲染提示框与十字线。"}
- {"name":"showPoints","type":"boolean","default":"false","notes":"为 true 时每个非空数据点渲染 circle.wui-line-chart__point r=3；pointCount===1 时即使 false 也渲染单点。"}
- {"name":"area","type":"boolean","default":"false","notes":"为 true 时渲染面积路径（基线 plotBottom），并把 computeDomain 的 includeZero 设为 true。"}
- {"name":"smooth","type":"boolean","default":"false","notes":"为 true 时折线与面积使用 M + C 三次曲线，否则 M + L。"}
- {"name":"yMin","type":"number","default":"undefined","notes":"isFiniteNumber(yMin) 时覆盖自动域下界；否则用 computeDomain(auto) 的下界。"}
- {"name":"yMax","type":"number","default":"undefined","notes":"isFiniteNumber(yMax) 时覆盖自动域上界；若最终 domainMax <= domainMin 则强制 domainMin + 1。"}
- {"name":"yTicks","type":"number","default":"4","notes":"ticks = Math.max(1, Math.floor(Number(yTicks) > 0 ? Number(yTicks) : 4))；生成 ticks+1 条网格与刻度（默认 5 条）；0/负值/NaN 回退 4。"}
- {"name":"formatValue","type":"(value: number) => string | number","default":"undefined","notes":"为 function 时用于 Y 轴刻度与 tooltip 数值文本；否则使用 formatDefault（保留两位小数、非有限值返回 —）。"}
- {"name":"emptyText","type":"string","default":"\"暂无数据\"","notes":"无数据时内部 div.wui-line-chart__empty[role=status] 的文本。"}
- {"name":"ariaLabel","type":"string","default":"undefined","notes":"真值覆盖 svg 的 aria-label；否则「折线图：N 个系列，M 个数据点」（M=pointCount，含断线占位）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 div 的 wui-line-chart 类列表；空态同样应用。"}
- {"name":"style","type":"object","default":"undefined","notes":"直接传给根 div 的 style；空态同样应用。"}
- {"name":"...rest","type":"div 原生属性","default":"—","notes":"通过 {...rest} 透传到根 div（id/data-*/aria-* 等）；空态与有效态均透传。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"组件未声明 onHover/onPointClick 等回调，也不 emit 事件；提示框显隐由内部 useState hoverIndex 维护，响应 svg 原生 onPointerMove/onPointerLeave/onKeyDown/onBlur。父级监听器只能通过 ...rest 挂到根 div，组件不消费。"}

### 插槽

- {"name":"（无插槽）","notes":"内容完全由 series/labels/props 驱动，无 children/render 插槽。"}

### 状态契约

- 内部使用 useRef(null) 保存 rootRef 与 svgRef、useState(null) 保存 hoverIndex、useState(0) 保存 measuredWidth；useLayoutEffect 在挂载时用 getBoundingClientRect 测量根节点宽度并订阅 ResizeObserver（无 ResizeObserver 时回退 window resize），宽度变化超过 0.5px 才更新；hoverIndex 为 null 或无数据时不渲染 tooltip/crosshair。
- 响应式尺寸：baseW=toSize(width,480)、baseH=toSize(height,240)；当根节点实测宽度 measuredWidth>0 且 <baseW 时，w=measuredWidth、h=baseH*measuredWidth/baseW，否则保持 baseW/baseH；svg viewBox 与 width/height 属性同步使用 w/h，窄视口下轴标签仍为 12px 实际字号，容器不窄于 baseW 时保持原比例缩放。
- 数据规整：list 映射 series，name 空/空白/null 回退「系列 i+1」，color 为空回退 CHART_PALETTE[i % 5]，data 非有限值变 null；labelList 将 null/undefined 变 "" 后 String。
- pointCount = max(labelList.length, 每个 series data.length)；allValues 为全部非 null 值；hasData = list.length>0 && pointCount>0 && allValues.length>0；否则提前渲染空态 div.wui-line-chart__empty[role=status]{emptyText}，无 svg/legend/aria-label。
- 域计算：autoDomain = computeDomain(allValues, { includeZero: area, paddingRatio: 0.1 })；domainMin = isFiniteNumber(yMin) ? yMin : autoMin；domainMax = isFiniteNumber(yMax) ? yMax : autoMax；若 domainMax <= domainMin 则 domainMax = domainMin + 1。
- 已知 includeZero 行为：area=true 时 computeDomain 先将 min 拉低到 0，再对 [0,max] 施加 10% padding，因此正数数据下界会变负（[10,20] 的域为 [-2,22]），而不是 [0,22]。
- 坐标映射：PAD left44/right16/top16/bottom28；plotRight=w-16，plotBottom=h-28；xFor 单点返回 (44+plotRight)/2，否则 plotLeft + index/(pointCount-1)*(plotRight-plotLeft)；yFor=linearScale(domainMin,domainMax,plotBottom,plotTop)。
- 刻度：ticks = max(1, floor(Number(yTicks)>0 ? Number(yTicks) : 4))；tickValues 含 i=0..ticks 共 ticks+1 项；showGrid 控制网格线与 Y 刻度文字，X 轴基线 line.wui-line-chart__axis 始终渲染。
- X 标签：仅 labelList.length>0 时渲染；labelStep = max(1, ceil(pointCount/8))；渲染 i%labelStep===0 或 i===pointCount-1 的项；文本 = labelList[i] !== "" ? labelList[i] : String(i+1)，因缺失索引为 undefined 且 undefined !== "" 为 true，React 版 labels 短于 pointCount 时缺失标签渲染为空字符串；anchor 单点 middle、首 start、尾 end、其余 middle，但 fitToContainer 为真（窄容器）时所有 X 标签统一使用 middle 锚点以避免首尾与相邻标签挤压；y=plotBottom+18。
- 键盘：showTooltip 为假直接 return；Escape 置 null；仅 ArrowLeft/ArrowRight/Home/End 调用 preventDefault 后 setHoverIndex(prev => ...)；start = prev===null ? 0 : prev，Home→0，End→pointCount-1，ArrowLeft→clamp(start-1)，ArrowRight→clamp(start+1)；因此从无 hover 开始 ArrowLeft/Home→0，ArrowRight→1（若 pointCount>1），End→末项。
- 指针：handlePointerMove 在 !showTooltip、无 svgRef、event.clientX 非 number、无 getBoundingClientRect、rect.width 为 0 时直接 return；x=((clientX-rect.left)/rect.width)*w，ratio=(x-plotLeft)/(plotRight-plotLeft || 1)，index=clamp(round(ratio*(pointCount-1)),0,pointCount-1)；pointerleave 与 blur 调用 clearHover（仅 showTooltip 为真时置 null）。
- 提示框：showTooltip && hoverIndex!==null 时渲染 crosshair（x=hoverX，y=plotTop..plotBottom）、各系列 hover 点 r=4，以及 div.wui-line-chart__tooltip[role=status]，position 由 left=(hoverX/w)*100%、top=(min(hoverPoints.y)/h)*100%（无点用 plotTop）决定；pointCount>1 且 hoverIndex===pointCount-1 时追加 wui-line-chart__tooltip--end、left 改为 100% 并以 translate(-100%, calc(-100% - base-unit)) 将右缘贴齐绘图区，避免右端提示框探出卡片；标题取 labelList[hoverIndex] 非空否则「第 N 项」；仅跳过 null/undefined 数值行。
- ARIA：svg role="img" aria-label=ariaLabel || 「折线图：N 个系列，M 个数据点」，tabIndex = showTooltip ? 0 : undefined；根 div 无 role/aria-label。

### 组合约束

- 根 .wui-line-chart 为 flex 列布局、width:100%、gap 基于 --winery-layout-base-unit；plot 为相对定位容器，svg display:block width:100% height:auto overflow:visible；SVG 同时带 viewBox 与 width/height 属性，容器窄于内建宽度时 viewBox/宽高按实测容器宽度重算，轴标签保持 12px 实际字号。
- tooltip 绝对定位于 plot（z-index:1、transform: translate(-50%, calc(-100% - base-unit))、pointer-events:none、surface 背景、border、radius-nested、shadow-overlay），末端提示框附加 .wui-line-chart__tooltip--end 使用 translate(-100%, calc(-100% - base-unit)) 贴齐绘图区右缘，不参与布局。
- 图例为 flex wrap 列表；空态为虚线边框 radius-card 的居中提示块；svg:focus-visible 使用 2px --winery-focus、offset 2。
- 可与 Card、仪表盘栅格、筛选条组合；内部交互仅限提示框，不提供外部受控 hover props。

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
- CSS 局部变量 --wui-line-chart-grid / --wui-line-chart-axis / --wui-line-chart-axis-text / --wui-line-chart-crosshair 定义在根并可在根覆盖。
- 系列颜色通过 series[i].color 或默认 CHART_PALETTE 决定，输出为 SVG stroke/fill 属性；图例与 tooltip swatch 使用同色 background。
- 通过 yMin/yMax/yTicks/formatValue/emptyText/ariaLabel/width/height 以及 area/smooth/show* 开关调整内容；无事件或插槽扩展点。
- tooltip 坐标由内部百分比 inline style 控制，外层可覆盖 .wui-line-chart__tooltip 样式但需注意 pointer-events:none 与 transform。

### 禁止做法

- 不要期待 onHover / onClick / onSelect 回调或受控 hoverIndex：组件未暴露任何回调或受控提示框接口。
- 不要在 labels=[] 时期待 X 轴显示序号：labelList.length===0 时不渲染任何 X 轴标签；labels 有项但该项为 "" 时才回退序号；React 版 labels 短于 pointCount 时缺失项为空文本。
- 不要把首次 ArrowRight 当作定位第一项：实现从 prev===null 的 start=0 再加 1，会落到索引 1；定位首项请用 Home 或 ArrowLeft。
- 不要依赖 area 的 includeZero 让 Y 轴从 0 开始：自动域仍加 10% padding，正数据下界可能为负；需要 0 基线请显式传 yMin={0}。
- 不要传 yMin >= yMax 期望翻转或空域：domainMax 会被改为 domainMin+1。
- 不要在 showTooltip=false 时依赖键盘聚焦或提示框：svg 不设置 tabIndex，所有提示框处理器短路。
- 不要在单系列单点时期待折线路径：buildLinePath 对长度 1 的段返回空字符串，仅渲染圆点与 X 标签。

### 跨平台及环境适配

- 仅 React Web；使用 useRef/useState 与原生 SVG，无 motion、无第三方图表库、无 CSS 框架。
- 默认导出与命名导出指向同一函数；React 版通过 ...rest 透传根 div，仅 className/style 受控于 props，无 class 属性合并。
- Vue 对应 components/vue/line-chart.vue：DOM 类名、ARIA、路径算法与键盘/指针规则基本一致，但内部用 ref/computed，根 $attrs 合并 class/style，且 labels 短于 pointCount 时的 X 文本回退逻辑与 React 不同。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/line-chart.jsx:1-279",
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
    "React 版 labels 短于 pointCount 时，缺失项 labelList[i] 为 undefined 且条件为 labelList[i] !== \"\"，会渲染空字符串而非序号；测试已按真实行为记录，源码未修改。",
    "从无 hover 状态首次按 ArrowRight 会落到索引 1（start 0 再 +1），而不是索引 0；测试已记录该行为，源码未修改。",
    "area=true 时 includeZero 先扩展后 padding，正数数据域下界可为负（[10,20] -> [-2,22]）；测试按实现断言，源码未修改。"
  ]
}
```
