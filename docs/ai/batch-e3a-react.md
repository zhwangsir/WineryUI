# WineryUI batch-e3a-react AI契约

从 contracts/batch-e3a-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-link"></a>
## TextLink

稳定ID：`component.link`

源码：[components/react/link.jsx](./source/components/react/link.jsx.txt)、[components/css/link.css](./source/components/css/link.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 正文内跳转、辅助导航或文档引用需要低视觉重量的文字链接。
- 需要把 target、rel、id、data-* 等原生属性或原生 onClick 透传到根 <a>，并用 className 追加类名而保留 wui-link。
- 需要以 accent 切换强调色（--winery-accent），或用 size="small"/"large"、underline、disabled 开关修饰类与禁用行为。

### 何时不用

- 需要 small/large 之外的尺寸或自定义颜色时不要依赖 size/accent：组件会生成修饰类，但 CSS 仅定义 .wui-link--small / --large 与 --accent。
- 需要在无 href 时保持可键盘聚焦的交互元素时不要用 TextLink；无 href 的 <a> 不可键盘聚焦，动作按钮改用 Button。
- 提交表单或主操作应使用 Button；链接用于导航语义而非动作按钮。

### 所需上下文

- 命名导出与默认导出均可：import { TextLink } from '../components/react/link.jsx' 或 import TextLink。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/link.css。
- 解构 { accent = false, size = "default", underline = false, disabled = false, href, "aria-label": ariaLabel, className, children, onClick, tabIndex, ...rest }；className 与基础类、修饰类合并成 cls，...rest 展开在 className/href/aria-label/aria-disabled/tabIndex/onClick 之前，不会覆盖这些显式属性。
- disabled 为 true 时 href 置 undefined（不渲染 href）、aria-disabled="true"、tabIndex=-1，onClick 处理器 event.preventDefault() 并提前返回，不调用传入的 onClick；未禁用时传入的 onClick 正常调用。
- 根节点为 <a>，CSS 含 text-transform: uppercase；下划线由 ::after transform 展开，focus-visible 使用 2px 实线轮廓。

### 真实导入与路径基准

- {"syntax":"import { TextLink } from '../components/react/link.jsx';","relativeTo":"tests","path":"components/react/link.jsx","exportName":"TextLink","kind":"named"}
- {"syntax":"import TextLink from '../components/react/link.jsx';","relativeTo":"tests","path":"components/react/link.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 JSX"}
- {"path":"components/css/link.css","moduleSpecifier":"../css/link.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React TextLink exports default === named, forwards attrs, and accent toggles class","minimal":true,"scenario":"最小可用：<TextLink href=\"/docs\">Docs</TextLink>；accent 类、aria-label、className 与基础类合并、data-* 与 onClick 透传"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue TextLink renders slot with ariaLabel, accent class, and merged attrs","minimal":false,"scenario":"同批 Vue 对应实现对比：attrs 合并到根 a 并保留基础类"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"TextLink wires size/underline/disabled and keeps base class on both platforms","minimal":false,"scenario":"跨批回归：React TextLink 的 size/underline/disabled 修饰类、className 合并、disabled 移除 href/aria-disabled/tabindex=-1/阻止点击"}

### 属性与默认值

- {"name":"accent","type":"boolean","default":"false","notes":"为 true 时追加 wui-link--accent，文字改用 --winery-accent。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 \"default\" 时追加 wui-link--<size>；CSS 定义 --small / --large 分别改用 --winery-text-caption-size / --winery-text-body-size。"}
- {"name":"underline","type":"boolean","default":"false","notes":"为 true 时追加 wui-link--underline（CSS text-decoration: underline）。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"为 true 时追加 wui-link--disabled（CSS opacity 0.5 / cursor not-allowed），移除 href、输出 aria-disabled=\"true\"、tabIndex=-1，并在 click 中 event.preventDefault() 且不调用传入 onClick。"}
- {"name":"href","type":"string","default":"undefined","notes":"传给根 <a> 的 href；disabled 为 true 时被置为 undefined，不渲染 href。"}
- {"name":"\"aria-label\"（解构为 ariaLabel）","type":"string","default":"undefined","notes":"显式传到根 <a> 的 aria-label；图标链接必须提供。"}
- {"name":"tabIndex","type":"number","default":"undefined","notes":"未禁用时透传到根 <a>；disabled 为 true 时强制为 -1。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"链接文本；CSS text-transform: uppercase 会将英文大写。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到 wui-link 与修饰类之后，与基础类合并且保留 wui-link。"}
- {"name":"...rest","type":"原生 a 属性与事件","default":"—","notes":"展开在 className/href/aria-label/aria-disabled/tabIndex/onClick 之前：target/rel/id/data-*/其它原生事件透传；因展开顺序在前，rest 中的同名属性不会覆盖这些显式属性（className/href/aria-label/tabIndex/onClick 已从 rest 解构）。"}

### 事件签名

- {"name":"onClick（显式接线）与其它原生事件（经 ...rest）","signature":"(event: React.MouseEvent<HTMLAnchorElement>) => void","notes":"onClick 由组件显式接收并包裹：未禁用时调用传入 onClick(event)；disabled 为 true 时 event.preventDefault() 并提前返回，不调用 onClick。其余原生事件（如 onMouseEnter）随 ...rest 透传到根 <a>。"}

### 插槽

- {"name":"children","notes":"通过 children 传入链接文本或内联节点。"}

### 状态契约

- 无内部状态；className 与 accent/size/underline/disabled 决定类名列表：wui-link + 可选修饰类 + className。
- disabled 为 true 时根 a 不输出 href、输出 aria-disabled="true" 且 tabIndex=-1；click 处理器 event.preventDefault() 并跳过 onClick。
- 无 JS 动画；下划线由 ::after 的 transform: scaleX(0) 到 1 驱动，transition 读取 --winery-motion-underline-duration / --winery-motion-underline-easing。
- prefers-reduced-motion: reduce 时 .wui-link::after 取消 transition；hover 与 focus-visible 都会展开下划线。

### 组合约束

- 可嵌入段落、列表项或页脚导航；与 Button 区分导航语义与动作语义。
- link.css 的 .wui-link--large / --small / --underline / --disabled 已由 size / underline / disabled props 接线；--disabled 使用固定 opacity: 0.5 与 cursor: not-allowed。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-link 字体族"}
- {"name":"--winery-text-label-size","usage":".wui-link 字号"}
- {"name":"--winery-text-label-weight","usage":".wui-link 字重"}
- {"name":"--winery-text-label-line-height","usage":".wui-link 行高"}
- {"name":"--winery-text-label-tracking","usage":".wui-link 字距"}
- {"name":"--winery-text","usage":".wui-link 默认文字色与 focus-visible 轮廓色"}
- {"name":"--winery-accent","usage":".wui-link--accent 文字色"}
- {"name":"--winery-motion-underline-duration","usage":".wui-link::after 下划线过渡时长"}
- {"name":"--winery-motion-underline-easing","usage":".wui-link::after 下划线缓动"}
- {"name":"--winery-text-body-size","usage":".wui-link--large 字号（size=\"large\" 接线）"}
- {"name":"--winery-text-caption-size","usage":".wui-link--small 字号（size=\"small\" 接线）"}

### 允许定制

- 支持 accent / size（small|large）/ underline / disabled / className 配置；其它原生属性通过 ...rest 直接落到根 <a>（同名显式属性除外）。
- link.css 中的 --large / --small / --underline / --disabled 已接线；--disabled 内 opacity: 0.5 为硬编码。
- 组件未定义 --wui-link-* 局部变量。

### 禁止做法

- 不要把 className 当成会覆盖基础类：组件把 className 合并到 wui-link 与修饰类之后。
- 不要依赖 size 传入 small/large 之外的取值获得样式：组件会生成 wui-link--<size>，但 CSS 未定义对应选择器。
- 不要在无 href 的交互控件上套用 TextLink 充当按钮；无 href 时 <a> 不可键盘聚焦。

### 跨平台及环境适配

- 仅 React Web；无第三方 CSS 框架依赖，仅共享 CSS 与 tokens。
- Vue 对应 components/vue/link.vue：同样声明 size/underline/disabled/className props 并 defineEmits(["click"])（disabled 时阻止并跳过 emit）；prop 名为 ariaLabel，class attrs 与组件类合并。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/link.jsx:1-57",
      "components/css/link.css:1-62"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3a 批 35 条用例 + 回归文件 TextLink 1 条（TextLink wires size/underline/disabled and keeps base class on both platforms）；React TextLink 覆盖默认/命名导出一致、accent 类名、aria-label、className 与基础类合并、onClick 透传、size/underline/disabled 类及 disabled 移除 href/aria-disabled/tabindex=-1/阻止点击。"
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
    "未验证真实浏览器中下划线动画、focus-visible 轮廓、读屏朗读与 disabled 键盘/辅助技术行为。"
  ]
}
```

<a id="component-section-label"></a>
## SectionLabel

稳定ID：`component.section-label`

源码：[components/react/section-label.jsx](./source/components/react/section-label.jsx.txt)、[components/css/section-label.css](./source/components/css/section-label.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要标记章节、栏目分组标题，并传入短文本 children。
- 需要以 size="small"/"large" 调整字号、以 tone="primary"/"secondary" 调整文字色，或追加 className/id/data-* 等属性。
- 需要低视觉重量的栏目标签，避免堆叠全大写眉题时谨慎使用。

### 何时不用

- 需要 small/large 或 primary/secondary 之外的变体时不要依赖 size/tone：组件会生成对应类名，但 CSS 未定义相应选择器。
- 表单字段标签改用表单 Label；页签文字改用 Tabs。

### 所需上下文

- 默认导出与命名导出均可：import SectionLabel 或 import { SectionLabel }。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/section-label.css。
- 解构 { size = "default", tone, className, children, ...rest }；cls 合并 wui-section-label、size 修饰类、tone 修饰类与 className；...rest 展开在 className 之前，不覆盖 className，id/style/data-*/原生事件等透传到根 span。
- 源码注释描述为「石墨色」标签，但 CSS 实际文字色为 --winery-text-secondary；tone="primary" 使用 --winery-accent，tone="secondary" 与默认色相同。

### 真实导入与路径基准

- {"syntax":"import { SectionLabel } from '../components/react/section-label.jsx';","relativeTo":"tests","path":"components/react/section-label.jsx","exportName":"SectionLabel","kind":"named"}
- {"syntax":"import SectionLabel from '../components/react/section-label.jsx';","relativeTo":"tests","path":"components/react/section-label.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 JSX"}
- {"path":"components/css/section-label.css","moduleSpecifier":"../css/section-label.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React SectionLabel merges className and forwards rest props","minimal":true,"scenario":"最小可用：<SectionLabel>Section</SectionLabel>；className 与基础类合并、data-testid 透传到根 span"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue SectionLabel renders slot and merges fallthrough attrs onto span","minimal":false,"scenario":"同批 Vue 对应实现：attrs 合并到 span"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms","minimal":false,"scenario":"跨批回归：React SectionLabel 的 size=\"large\"、tone=\"primary\"、className 合并与 data-x 透传"}

### 属性与默认值

- {"name":"size","type":"string","default":"\"default\"","notes":"非 \"default\" 时追加 wui-section-label--<size>；CSS 定义 --small / --large 分别使用 --winery-text-caption-size / --winery-text-body-size。"}
- {"name":"tone","type":"string","default":"undefined","notes":"truthy 时追加 wui-section-label--<tone>；CSS 定义 --primary（--winery-accent）与 --secondary（--winery-text-secondary）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到基础类与修饰类之后，保留 wui-section-label。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"标签文本或内联节点；CSS 将英文转为大写。"}
- {"name":"...rest","type":"原生 span 属性与事件","default":"—","notes":"展开在 className 之前：id/style/data-*/原生事件等透传到根 span；className 已显式解构并合并，不会被 rest 覆盖。"}

### 事件签名

- {"name":"原生事件（经 ...rest）","signature":"(event: React.SyntheticEvent<HTMLSpanElement>) => void","notes":"组件不声明回调；onClick 等原生事件随 ...rest 透传到根 span。"}

### 插槽

- {"name":"children","notes":"通过 children 传入短文本。"}

### 状态契约

- 无内部状态、无 JS 动画；类名由 size/tone/className 计算。
- 根节点是 inline-flex span，::before 伪元素绘制 1px 横线（宽度 calc(var(--winery-layout-base-unit) * 3)）。
- label 默认 font-size/letter-spacing/text-transform 由 CSS 固定，字号与文字色可由 size/tone 修饰类覆盖。

### 组合约束

- 常置于列表、卡片或文章分区上方作为分组标题。
- section-label.css 的 .wui-section-label--large / --small / --primary / --secondary 已由 size / tone props 接线；--secondary 与默认文字色相同。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-section-label 字体族"}
- {"name":"--winery-text-label-size","usage":".wui-section-label 字号"}
- {"name":"--winery-text-label-weight","usage":".wui-section-label 字重"}
- {"name":"--winery-text-label-line-height","usage":".wui-section-label 行高"}
- {"name":"--winery-text-label-tracking","usage":".wui-section-label 字距"}
- {"name":"--winery-text-secondary","usage":".wui-section-label 文字颜色（tone=\"secondary\" 也使用）"}
- {"name":"--winery-layout-base-unit","usage":"gap 与 ::before 横线宽度基数"}
- {"name":"--winery-text","usage":".wui-section-label::before 横线颜色"}
- {"name":"--winery-text-body-size","usage":".wui-section-label--large 字号（size=\"large\" 接线）"}
- {"name":"--winery-text-caption-size","usage":".wui-section-label--small 字号（size=\"small\" 接线）"}
- {"name":"--winery-accent","usage":".wui-section-label--primary 文字色（tone=\"primary\" 接线）"}

### 允许定制

- 通过 size / tone / className 定制字号、颜色与附加类；其它属性经 ...rest 透传。
- section-label.css 的 --large / --small / --primary / --secondary 均已在组件中接线。
- 组件未定义 --wui-section-label-* 局部变量。

### 禁止做法

- 不要传入 small/large 或 primary/secondary 之外的 size/tone 并期望样式生效：类名会生成但 CSS 无对应选择器。
- 不要把表单字段标签或页签文字替换成 SectionLabel。

### 跨平台及环境适配

- 仅 React Web；依赖 tokens 与共享 CSS。
- Vue 对应 components/vue/section-label.vue：同样声明 size/tone/className props，未声明属性作为 attrs 合并到根 span。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/section-label.jsx:1-25",
      "components/css/section-label.css:1-39"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms）；SectionLabel 覆盖默认/命名导出一致、className 与 data-testid 合并/透传，以及 size/tone 修饰类。"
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
    "未验证真实浏览器排版与读屏语义。"
  ]
}
```

<a id="component-hairline-card"></a>
## HairlineCard

稳定ID：`component.hairline-card`

源码：[components/react/hairline-card.jsx](./source/components/react/hairline-card.jsx.txt)、[components/css/hairline-card.css](./source/components/css/hairline-card.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要图文条目、文章列表卡片，展示封面图、标题、正文摘要与上下文字段（meta）。
- 需要 hover 微交互（上浮 2px + 顶边线加深 + 图片缓慢放大）并尊重 prefers-reduced-motion。
- 需要通过 size（small/large）、elevated、bordered、className 调整内边距、阴影、边框或附加类。

### 何时不用

- 需要承载表单或高密度数据时改用 Card 或业务组件；本组件仅为轻量图文条目。
- 需要 small/large 之外的尺寸或自定义 whileHover/transition 时不要依赖 props/rest：CSS 仅定义 small/large/elevated/bordered 修饰类，且 whileHover/transition 由组件固定设置、rest 展开在前无法覆盖。

### 所需上下文

- 默认导出与命名导出均可；组件自动引入 ../css/hairline-card.css，宿主必须加载 tokens/dist/wineryui.css。
- 依赖 motion 15.0.2 的 motion/react：motion.article 与 useReducedMotion；无 AnimatePresence 退场逻辑。
- 解构 { image, imageAlt = "", title, meta, size = "default", elevated = false, bordered = false, className, children, ...rest }；cls 合并基础类、修饰类与 className；...rest 展开在 className、whileHover、transition 之前，不会覆盖这三者。
- image truthy 时渲染 .wui-hairline-card__media 与 loading="lazy" 的 img；标题渲染为 <h3>，meta 渲染为带 text-transform: uppercase 的 <p>。

### 真实导入与路径基准

- {"syntax":"import { HairlineCard } from '../components/react/hairline-card.jsx';","relativeTo":"tests","path":"components/react/hairline-card.jsx","exportName":"HairlineCard","kind":"named"}
- {"syntax":"import HairlineCard from '../components/react/hairline-card.jsx';","relativeTo":"tests","path":"components/react/hairline-card.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 JSX"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 motion.article 与 useReducedMotion"}
- {"path":"components/css/hairline-card.css","moduleSpecifier":"../css/hairline-card.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React HairlineCard renders media/title/meta and merges className with base class","minimal":true,"scenario":"<HairlineCard image=\"/cover.jpg\" imageAlt=\"封面\" title=\"标题\" meta=\"2026-12-21\" className=\"custom-card\" data-testid=\"hc\">正文</HairlineCard>；className 与基础类合并、data-testid 透传"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React HairlineCard omits optional sections and defaults imageAlt to empty string","minimal":false,"scenario":"仅 children 时省略媒体/标题/meta；imageAlt 默认空字符串"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue HairlineCard renders article structure with slot, attrs merge, and no motion style","minimal":false,"scenario":"同批 Vue 对应实现：无 motion，attrs 合并 class"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms","minimal":false,"scenario":"跨批回归：React HairlineCard 的 size=\"small\"、elevated、bordered、className 合并与 data-x 透传"}

### 属性与默认值

- {"name":"image","type":"string","default":"undefined","notes":"为 truthy 时渲染 .wui-hairline-card__media 与 loading=\"lazy\" 的 img。"}
- {"name":"imageAlt","type":"string","default":"\"\"","notes":"img 的 alt；image 为空时不渲染媒体区。"}
- {"name":"title","type":"string","default":"undefined","notes":"truthy 时渲染 <h3 className=\"wui-hairline-card__title\">；源码未做类型检查，可传 ReactNode。"}
- {"name":"meta","type":"string","default":"undefined","notes":"truthy 时渲染 <p className=\"wui-hairline-card__meta\">；源码未做类型检查，可传 ReactNode。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 \"default\" 时追加 wui-hairline-card--<size>；CSS 定义 --small / --large 内边距变体。"}
- {"name":"elevated","type":"boolean","default":"false","notes":"为 true 时追加 wui-hairline-card--elevated（CSS 使用硬编码 rgba(0, 0, 0, 0.1) 阴影）。"}
- {"name":"bordered","type":"boolean","default":"false","notes":"为 true 时追加 wui-hairline-card--bordered（CSS 1px 实线 --winery-border 边框）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到基础类与修饰类之后，与 wui-hairline-card 合并。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在标题与 meta 之间的正文容器 div 内。"}
- {"name":"...rest","type":"motion.article 属性与原生事件","default":"—","notes":"展开在 className/whileHover/transition 之前：data-*/onClick 等透传；同名属性不会覆盖 className、whileHover 与 transition。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"无自定义事件；onClick 等原生事件经 ...rest 透传到根 motion.article。"}

### 插槽

- {"name":"children（React children）","notes":"正文摘要或任意节点，位于标题之后、meta 之前。"}

### 状态契约

- 无内部状态；reduced = useReducedMotion() 决定 whileHover：false 时为 { y: -2 }，true 时为 undefined。
- transition 写死 { duration: 0.24, ease: [0.16, 1, 0.3, 1] }（navigation 档风格），不读取 CSS motion token。
- 类名由 size/elevated/bordered/className 计算：wui-hairline-card + 修饰类 + className。
- CSS 悬停：顶边线 --winery-border-strong；媒体 img transform: scale(1.02) 使用 --winery-motion-media-duration/easing；prefers-reduced-motion 时禁用过渡与放大。
- 退场动画需父级 AnimatePresence，组件自身无退出逻辑。

### 组合约束

- 通常放在网格或列表中使用；可配合 image 作为文章封面。
- hairline-card.css 的 .wui-hairline-card--large / --small / --elevated / --bordered 已由 size / elevated / bordered props 接线。

### 设计令牌

- {"name":"--winery-border","usage":".wui-hairline-card 顶部 1px 发丝线默认色与 --bordered 边框色"}
- {"name":"--winery-layout-card-padding","usage":".wui-hairline-card 顶部内边距"}
- {"name":"--winery-radius-card","usage":".wui-hairline-card 圆角"}
- {"name":"--winery-shadow-none","usage":".wui-hairline-card 默认无阴影"}
- {"name":"--winery-motion-underline-duration","usage":"顶部边线颜色过渡时长"}
- {"name":"--winery-motion-underline-easing","usage":"顶部边线颜色过渡缓动"}
- {"name":"--winery-border-strong","usage":"hover 时顶部边线颜色"}
- {"name":"--winery-layout-base-unit","usage":"媒体下边距、标题/meta 间距与 --small/--large 内边距基数（size 接线）"}
- {"name":"--winery-radius-image","usage":"媒体 img 圆角"}
- {"name":"--winery-motion-media-duration","usage":"媒体 img 放大过渡时长"}
- {"name":"--winery-motion-media-easing","usage":"媒体 img 放大缓动"}
- {"name":"--winery-text-subheading-family","usage":".wui-hairline-card__title 字体族"}
- {"name":"--winery-text-subheading-size","usage":".wui-hairline-card__title 字号"}
- {"name":"--winery-text-subheading-weight","usage":".wui-hairline-card__title 字重"}
- {"name":"--winery-text-subheading-line-height","usage":".wui-hairline-card__title 行高"}
- {"name":"--winery-text","usage":"标题与正文默认文字色"}
- {"name":"--winery-font-body","usage":".wui-hairline-card__meta 字体族"}
- {"name":"--winery-text-label-size","usage":".wui-hairline-card__meta 字号"}
- {"name":"--winery-text-label-weight","usage":".wui-hairline-card__meta 字重"}
- {"name":"--winery-text-label-tracking","usage":".wui-hairline-card__meta 字距"}
- {"name":"--winery-text-secondary","usage":".wui-hairline-card__meta 文字色"}

### 允许定制

- 可通过 size / elevated / bordered / className 与 ...rest 定制；...rest 可传 onClick、data-* 等，但不能覆盖 className、whileHover、transition。
- 若需自定义 hover 行为，需用外层包装或修改源码：rest 展开在 whileHover/transition 之前，传入同名属性不会生效。
- hairline-card.css 的 large/small/elevated/bordered 已接线；其中 --elevated 使用硬编码 rgba(0, 0, 0, 0.1) 阴影。
- 组件未定义 --wui-hairline-card-* 局部变量。

### 禁止做法

- 不要依赖 size 传入 small/large 之外的取值获得样式：组件会生成 wui-hairline-card--<size>，但 CSS 无对应选择器。
- 不要期望通过 ...rest 覆盖 className、whileHover 或 transition：这些 prop 在 rest 之后展开并生效。
- 不要在需要承载表单、表格或高密度数据时使用本组件；改用 Card 或专用组件。
- 不要假设 Vue 版有悬停上浮动画；上浮由 React 端 motion.article 实现。

### 跨平台及环境适配

- 仅 React Web；依赖 motion 15.0.2 的 motion/react，无 motion-v 依赖。
- Vue 对应 components/vue/hairline-card.vue：同样声明 size/elevated/bordered/className props，无 JS 悬停上浮，仅 CSS 悬停；attrs 合并到根 article（class 与基础类合并）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/hairline-card.jsx:1-55",
      "components/css/hairline-card.css:1-73"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms）；HairlineCard 覆盖默认/命名导出一致、媒体/标题/meta/children 结构、可选区省略、imageAlt 默认值、className 与基础类合并、size/elevated/bordered 修饰类与 data-* 透传。"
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
    "未验证真实浏览器中的 motion 悬停动画、reduced-motion 行为、图片加载与 --elevated/--bordered 视觉效果。"
  ]
}
```

<a id="component-pull-quote"></a>
## PullQuote

稳定ID：`component.pull-quote`

源码：[components/react/pull-quote.jsx](./source/components/react/pull-quote.jsx.txt)、[components/css/pull-quote.css](./source/components/css/pull-quote.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 文章或编辑式排版中需要强调一段引文，并可选显示出处（cite）。
- 需要语义化 <blockquote> 结构与装饰性引号（aria-hidden）。
- 需要通过 size="small"/"large"、bordered、centered 调整修饰类，或用 className/data-* 扩展根节点。

### 何时不用

- 普通正文段落不要使用 PullQuote；它使用标题字级、斜体与引文边线。
- 需要 small/large 之外的尺寸或自定义样式变体时不要依赖 size/bordered/centered：组件会生成修饰类，但 CSS 仅定义 small/large/bordered/centered。

### 所需上下文

- 默认导出与命名导出均可；自动引入 ../css/pull-quote.css，宿主加载 tokens/dist/wineryui.css。
- 解构 { cite, size = "default", bordered = false, centered = false, className, children, ...rest }；cls 合并基础类、修饰类与 className；...rest 展开在 className 之前，不会覆盖 className。
- cite 为 truthy 时渲染 footer.wui-pull-quote__cite，前缀 em dash 与空格（— cite）。
- 装饰引号 span.wui-pull-quote__mark 固定 aria-hidden="true"，内容为左双引号 “。
- body 固定渲染为 <p className="wui-pull-quote__body">，children 不应嵌套块级元素。

### 真实导入与路径基准

- {"syntax":"import { PullQuote } from '../components/react/pull-quote.jsx';","relativeTo":"tests","path":"components/react/pull-quote.jsx","exportName":"PullQuote","kind":"named"}
- {"syntax":"import PullQuote from '../components/react/pull-quote.jsx';","relativeTo":"tests","path":"components/react/pull-quote.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 JSX"}
- {"path":"components/css/pull-quote.css","moduleSpecifier":"../css/pull-quote.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React PullQuote renders mark, body and cite footer while forwarding rest props","minimal":true,"scenario":"<PullQuote cite=\"作者\" className=\"custom\">引用正文</PullQuote>；className 与基础类合并、data-testid 透传；无 cite 时不渲染 footer"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue PullQuote renders slot, optional cite, and merged attrs","minimal":false,"scenario":"同批 Vue 对应实现"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms","minimal":false,"scenario":"跨批回归：React PullQuote 的 size=\"large\"、bordered、centered、className 合并与 data-x 透传"}

### 属性与默认值

- {"name":"cite","type":"string","default":"undefined","notes":"truthy 时渲染 footer.wui-pull-quote__cite，文本为 \"— \" + cite。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 \"default\" 时追加 wui-pull-quote--<size>；CSS 定义 --small / --large 字号修饰类。"}
- {"name":"bordered","type":"boolean","default":"false","notes":"为 true 时追加 wui-pull-quote--bordered（CSS 左侧 3px --winery-accent 边线）。"}
- {"name":"centered","type":"boolean","default":"false","notes":"为 true 时追加 wui-pull-quote--centered（CSS text-align: center）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到基础类与修饰类之后，与 wui-pull-quote 合并。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 <p className=\"wui-pull-quote__body\"> 内。"}
- {"name":"...rest","type":"原生 blockquote 属性与事件","default":"—","notes":"展开在 className 之前：id/style/data-*/onClick 等透传到根 blockquote；不会覆盖 className。"}

### 事件签名

- {"name":"原生事件（经 ...rest）","signature":"(event: React.SyntheticEvent<HTMLQuoteElement>) => void","notes":"无组件回调；onClick 等原生事件经 ...rest 透传到根 blockquote。"}

### 插槽

- {"name":"children","notes":"通过 children 传入引文文本或内联节点。"}

### 状态契约

- 无内部状态、无 JS 动画；类名由 size/bordered/centered/className 计算。
- CSS 固定：左侧 2px 实线 border-left（--winery-text）、display 字体族、斜体 body 使用 heading 字级、mark 使用 --winery-accent 与 heading 字号 ×1.5；bordered 改用 3px --winery-accent 左边线，centered 设置 text-align: center，size 覆盖字号。
- cite 文字为 uppercase 标签排版（font-body / label-size / label-tracking / text-secondary）。

### 组合约束

- 适合放在文章、文档或编辑式内容中引用关键句。
- pull-quote.css 的 .wui-pull-quote--large / --small / --bordered / --centered 已由 size / bordered / centered props 接线；--bordered 使用 3px accent 边线。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"外边距、内边距、mark 与 cite 间距基数"}
- {"name":"--winery-text","usage":"左侧竖线颜色（--bordered 时改用 --winery-accent）与 body 文字色"}
- {"name":"--winery-font-display","usage":".wui-pull-quote 展示字体族"}
- {"name":"--winery-accent","usage":".wui-pull-quote__mark 引号颜色与 --bordered 边线色（bordered 接线）"}
- {"name":"--winery-text-heading-size","usage":"mark 字号基数（×1.5）与 body 字号"}
- {"name":"--winery-text-heading-weight","usage":".wui-pull-quote__body 字重"}
- {"name":"--winery-text-heading-line-height","usage":".wui-pull-quote__body 行高"}
- {"name":"--winery-font-body","usage":".wui-pull-quote__cite 字体族"}
- {"name":"--winery-text-label-size","usage":".wui-pull-quote__cite 字号"}
- {"name":"--winery-text-label-tracking","usage":".wui-pull-quote__cite 字距"}
- {"name":"--winery-text-secondary","usage":".wui-pull-quote__cite 文字色"}
- {"name":"--winery-text-body-size","usage":".wui-pull-quote--large 字号（size=\"large\" 接线）"}
- {"name":"--winery-text-caption-size","usage":".wui-pull-quote--small 字号（size=\"small\" 接线）"}

### 允许定制

- 支持 size / bordered / centered / className 与 ...rest 定制；...rest 可传 id/style/data-*/原生事件，但不能覆盖 className。
- pull-quote.css 的 large/small/bordered/centered 已接线。
- 组件未定义 --wui-pull-quote-* 局部变量。

### 禁止做法

- 不要依赖 size 传入 small/large 之外的取值获得样式：组件会生成 wui-pull-quote--<size>，但 CSS 无对应选择器。
- 不要期望通过 ...rest 覆盖 className：className 在 rest 之后显式应用到根 blockquote。
- 不要在 children 中放块级元素（如 <div>、多段 <p>）；body 已是单个 <p>。

### 跨平台及环境适配

- 仅 React Web；共享 CSS 与 tokens。
- Vue 对应 components/vue/pull-quote.vue：同样声明 size/bordered/centered/className props，未声明 attrs 自动透传合并到 blockquote。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/pull-quote.jsx:1-30",
      "components/css/pull-quote.css:1-52"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms）；PullQuote 覆盖默认/命名导出一致、装饰引号 aria-hidden、body/cite 结构、无 cite 分支、className 与基础类合并、size/bordered/centered 修饰类与 data-* 透传。"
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
    "未验证真实浏览器字体回退、排版、修饰类视觉效果与读屏朗读（mark 已 aria-hidden）。"
  ]
}
```

<a id="component-descriptions"></a>
## Descriptions

稳定ID：`component.descriptions`

源码：[components/react/descriptions.jsx](./source/components/react/descriptions.jsx.txt)、[components/css/descriptions.css](./source/components/css/descriptions.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 只读展示键值详情字段（如订单/用户详情面板）。
- 需要 bordered 网格、vertical 上下结构、small/middle/large 密度或随视口断点变化的列数。
- 需要在表头上方显示 title 与 extra 操作区，或通过 items 数组/Descriptions.Item 声明条目。

### 何时不用

- 需要可编辑字段时不要使用；请改用 Form 控件。
- 需要点击排序/筛选/多列数据表时使用 Table；Descriptions 仅用于键值描述且 table-layout: fixed。
- 需要给 DescriptionsItem 传 data-* 等额外属性时不要依赖：DescriptionsItem 未收集 ...rest，仅识别 label/span/children/className。

### 所需上下文

- 默认与命名导出 Descriptions，命名导出 DescriptionsItem；Descriptions.Item === DescriptionsItem。
- 自动引入 ../css/descriptions.css；宿主加载 tokens/dist/wineryui.css。column 支持数字或 { xs, sm, md, lg, xl, xxl } 对象。
- 桌面断点常量：sm=576、md=768、lg=992、xl=1200、xxl=1600；缺 matchMedia 时退回 column.xs ?? 3；结果至少为 1。
- items 用法中 span 会按当前列数封顶并贪心换行；children 用法中仅 isValidElement 子节点参与排版，span 取自 child.props.span。
- 根节点 <div {...rest} className={cls}>：className 被解构后拼接，data-*/id/style/onClick 等 rest 透传；className prop 合并基础类。

### 真实导入与路径基准

- {"syntax":"import { Descriptions, DescriptionsItem } from '../components/react/descriptions.jsx';","relativeTo":"tests","path":"components/react/descriptions.jsx","exportName":"Descriptions","kind":"named"}
- {"syntax":"import Descriptions from '../components/react/descriptions.jsx';","relativeTo":"tests","path":"components/react/descriptions.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import { DescriptionsItem } from '../components/react/descriptions.jsx';","relativeTo":"tests","path":"components/react/descriptions.jsx","exportName":"DescriptionsItem","kind":"named-subcomponent"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、Context、Children、Fragment 与 useEffect 响应式列数"}
- {"path":"components/css/descriptions.css","moduleSpecifier":"../css/descriptions.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Descriptions exports item, renders items in horizontal table with header and row packing","minimal":true,"scenario":"最小可用：<Descriptions items={[{ label: '名称', children: 'Winery' }]} />"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Descriptions applies bordered/vertical/size classes and caps spans with responsive columns","minimal":false,"scenario":"vertical + bordered + size small + column={{ xs: 1, md: 2 }}，span 封顶与断点列数"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Descriptions children mode packs DescriptionsItem rows and applies className","minimal":false,"scenario":"<Descriptions column={2}><DescriptionsItem label=\"A\">1</DescriptionsItem>...</Descriptions>"}

### 属性与默认值

- {"name":"title","type":"ReactNode","default":"undefined","notes":"truthy 时在 .wui-descriptions__header 内渲染 .wui-descriptions__title。"}
- {"name":"extra","type":"ReactNode","default":"undefined","notes":"truthy 时在 header 右侧渲染 .wui-descriptions__extra；与 title 任一存在即渲染 header。"}
- {"name":"bordered","type":"boolean","default":"false","notes":"追加 wui-descriptions--bordered，表格外框、单元格与标签底色由 CSS 处理。"}
- {"name":"column","type":"number | { xs?: number, sm?: number, md?: number, lg?: number, xl?: number, xxl?: number }","default":"3","notes":"每行最大列跨度；数字经 Math.max(1, column)；对象按 matchMedia 断点由小到大覆盖，缺 matchMedia 退回 xs ?? 3。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 default 时追加 wui-descriptions--<size>；CSS 定义 small / middle / large。"}
- {"name":"layout","type":"string","default":"\"horizontal\"","notes":"仅 layout === \"vertical\" 触发 vertical 渲染与 wui-descriptions--vertical；其它值按水平布局处理。"}
- {"name":"items","type":"Array<{ label: ReactNode, children: ReactNode, span?: number }>","default":"undefined","notes":"truthy 时优先于 children；每项按 span（默认 1，封顶为当前列数）贪心装入行。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"无 items 时使用；仅 isValidElement 子节点参与排版，通常为 DescriptionsItem；非元素子节点被忽略。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根节点类列表末尾。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"—","notes":"展开在根 div 上且位于 className 之前：id/data-*/style/onClick 透传；className 已在解构中提取，不参与 rest。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明业务事件；onClick 等原生事件经 ...rest 透传到根 div。"}

### 插槽

- {"name":"children","notes":"React 无命名插槽；通过 children 传入 DescriptionsItem 子元素（span 从 props.span 读取）。"}
- {"name":"DescriptionsItem.children","notes":"单个条目的内容节点。"}

### 状态契约

- 本组件自身无业务状态；useResponsiveColumn 内部维护 cols state。
- useResponsiveColumn：初始值与 effect 均调用 resolveColumn；column 为数字时仅 setCols(max(1,column)) 且不订阅 matchMedia；为对象时订阅 sm..xxl 五个 (min-width: Npx) 查询的 change（addEventListener 优先，退回 addListener），清理时对应移除。
- 注意：effect 依赖 [column]，调用方每次渲染传新对象字面量时会重复订阅/解订阅。
- packRows / packChildren 逐项累计 used + span > column 时换行；items 的 span 封顶为 column；children 的 span 由子元素自身封顶。
- header 仅在 title 或 extra truthy 时渲染；title 与 extra 各自条件渲染对应 div。
- vertical 模式：items 每个条目渲染单 td.wui-descriptions__cell（colSpan=封顶 span），内含 label/content div；horizontal 模式（及 children 中 DescriptionsItem）渲染 th[scope=row] + td。

### 组合约束

- 常放在 Card 或详情页中展示只读字段；与 List 区分（List 面向集合条目）。
- children 用法必须使用 DescriptionsItem（或提供 th/td 的元素）置于 tbody tr 内；items 用法无需 DescriptionsItem。
- DescriptionsItem 在 Descriptions 外使用会读取默认 Context { layout: 'horizontal', cols: 3 }。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-descriptions 字体族"}
- {"name":"--winery-text","usage":".wui-descriptions 与标题文字色"}
- {"name":"--winery-text-body-size","usage":".wui-descriptions 正文字号"}
- {"name":"--winery-text-body-line-height","usage":".wui-descriptions 正文行高"}
- {"name":"--winery-layout-base-unit","usage":"表头/单元格间距与内边距基数"}
- {"name":"--winery-text-subheading-size","usage":".wui-descriptions__title 字号"}
- {"name":"--winery-text-subheading-weight","usage":".wui-descriptions__title 字重"}
- {"name":"--winery-text-secondary","usage":"标签与 extra 文字色"}
- {"name":"--winery-border","usage":"bordered 表格外框与单元格 1px 边线"}
- {"name":"--winery-surface-alt","usage":"bordered 标签单元格背景色"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸单元格字号"}

### 允许定制

- 通过 bordered / size / layout / column 与 className 调整外观；根节点支持原生 attrs。
- CSS 未定义 default 尺寸类；仅 small / middle / large 有对应选择器。
- 组件与 CSS 均未定义 --wui-descriptions-* 局部变量。

### 禁止做法

- 不要给 DescriptionsItem 传 data-testid、id、onClick 等额外属性并期望落到 DOM：组件未解构 ...rest，仅 className 会被使用。
- 不要在 horizontal 模式下期望 DescriptionsItem 的 span 影响布局：span 仅在行打包与 vertical 的 colSpan 中生效，horizontal 不设置 td colSpan。
- 不要把 items 的 span 设为超过当前列数并期望跨行：span 会被封顶为当前列数。
- 不要传 layout=grid 或未定义的 size 期望额外类；layout 仅识别 vertical。

### 跨平台及环境适配

- 仅 React Web；Context + useEffect 订阅 matchMedia。
- Vue 对应 components/vue/descriptions.vue（另含独立 SFC descriptions-item.vue，由调用方注册/引入）；Vue 根节点 inheritAttrs:false 后 v-bind $attrs，且 header 中 extra 容器总是渲染。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/descriptions.jsx:1-184",
      "components/css/descriptions.css:1-85"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx",
    "scope": "E3a 批 35 条用例（React + Vue）；React Descriptions 覆盖默认/命名导出、Descriptions.Item 静态、items 水平表格与表头、行打包、bordered/vertical/size 类、响应式列数与 span 封顶、children 模式与 className 作用范围。"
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
    "未验证真实浏览器中 table-layout: fixed 下的列宽分配与断点切换。",
    "未验证读屏对 th scope=row 与 vertical td 结构的朗读。"
  ]
}
```

<a id="component-image"></a>
## Image

稳定ID：`component.image`

源码：[components/react/image.jsx](./source/components/react/image.jsx.txt)、[components/css/image.css](./source/components/css/image.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要图片加载占位/错误回退，以及点击或键盘（Enter/Space）打开放大预览。
- 需要把 data-*/aria-* 等原生 img 属性透传到 <img>，并通过 onLoad/onError/onClick 感知状态。
- 需要受控宽度/高度、object-fit 与懒加载 loading。

### 何时不用

- 仅作装饰性大图背景时不要使用（selection-index 标注不适用）；请用 CSS 背景。
- 需要自定义预览对话框文案/挂载到 Portal/锁定页面滚动时不要使用：当前对话框硬编码 aria-label 且内联渲染、无滚动锁。
- 需要给 img 传自定义 className 时不要依赖：className 落在包裹 div，img 的 class 固定；自定义 onKeyDown 也会被内部处理器覆盖。

### 所需上下文

- 默认导出与命名导出均可；自动引入 ../css/image.css；宿主加载 tokens/dist/wineryui.css。
- 解构 src/alt/width/height/fit/loading/preview/placeholder/fallback/onLoad/onError/onClick/className/style 与 ...rest；...rest 展开在 <img> 上但会被随后显式属性覆盖（style、className、role、tabIndex、aria-haspopup、onKeyDown 等）。
- 预览仅在 preview 为 truthy 且 status === "loaded" 时可用（previewable）；img 此时才获得 role="button"、tabIndex=0、aria-haspopup="dialog" 与 wui-image__img--previewable。
- 对话框为 wrapper div 的条件同级节点，role="dialog" aria-modal="true" aria-label="图片预览"；打开时把焦点移到关闭按钮并监听 document keydown：Escape 关闭并归还焦点，Tab 在对话框内循环。

### 真实导入与路径基准

- {"syntax":"import { Image } from '../components/react/image.jsx';","relativeTo":"tests","path":"components/react/image.jsx","exportName":"Image","kind":"named"}
- {"syntax":"import Image from '../components/react/image.jsx';","relativeTo":"tests","path":"components/react/image.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、hooks（useState/useEffect/useRef/useCallback）与 Fragment"}
- {"path":"components/css/image.css","moduleSpecifier":"../css/image.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Image starts in loading placeholder, promotes to previewable button after load, and forwards rest to img","minimal":true,"scenario":"最小可用：<Image src=\"/a.png\" alt=\"示例\" />，load 后变为可预览按钮"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Image falls back to fallback src then shows error placeholder with custom or default text","minimal":false,"scenario":"fallback 一次替换，二次错误进入 error 占位"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Image opens dialog preview, handles zoom/rotate/reset, stops content click, and restores focus on Escape/overlay","minimal":false,"scenario":"预览对话框交互、缩放旋转重置、点击遮罩关闭与焦点归还"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Image supports keyboard Enter/Space preview and drops user onKeyDown; preview=false disables role and dialog","minimal":false,"scenario":"键盘预览、onKeyDown 被覆盖的边界、preview=false"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Image resets status to loading when src changes","minimal":false,"scenario":"src 变化后回到 loading 并移除 previewable 语义"}

### 属性与默认值

- {"name":"src","type":"string","default":"undefined","notes":"图片地址；未做必填校验。切换时 effect 重置状态。"}
- {"name":"alt","type":"string","default":"\"\"","notes":"img alt；同时作为可预览 img 的可访问名称来源。"}
- {"name":"width","type":"number | string","default":"undefined","notes":"写入 img 与占位 div 的行内 width（进入 imgStyle/placeholderStyle）；React 会为数字自动加 px。"}
- {"name":"height","type":"number | string","default":"undefined","notes":"写入 img 与占位 div 的行内 height。"}
- {"name":"fit","type":"string","default":"\"fill\"","notes":"img 的 objectFit 值；可被 style.objectFit 覆盖。"}
- {"name":"loading","type":"string","default":"\"lazy\"","notes":"原生 img loading 属性。"}
- {"name":"preview","type":"boolean","default":"true","notes":"为 truthy 且加载完成时允许点击/键盘打开预览；false 时不设置 role/tabIndex/aria-haspopup。"}
- {"name":"placeholder","type":"ReactNode","default":"undefined","notes":"加载中占位内容；错误状态下显示 placeholder 或默认文本 加载失败。"}
- {"name":"fallback","type":"string","default":"undefined","notes":"首次 onError 时替换 img src，status 保持 loading；fallback 也失败后才进入 error 状态。"}
- {"name":"onLoad","type":"function","default":"undefined","notes":"handleLoad 在 setStatus(loaded) 后调用 onLoad?.(e)。"}
- {"name":"onError","type":"function","default":"undefined","notes":"handleError 在 fallback 逻辑之后调用 onError?.(e)，每次 error 都调用。"}
- {"name":"onClick","type":"function","default":"undefined","notes":"img 点击时先调用 onClick?.(e)，若 previewable 再打开预览。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到外层 .wui-image 包裹 div，而非 img；img 类为 wui-image__img（可预览时加 --previewable）。"}
- {"name":"style","type":"object","default":"undefined","notes":"合并到 img 行内样式且排在 width/height/objectFit 之后，可覆盖它们；不作用于占位 div。"}
- {"name":"...rest","type":"原生 img 属性","default":"—","notes":"展开在 <img> 起始处：data-*/aria-label 等透传；className/style/role/tabIndex/aria-haspopup/src/alt/loading 与 onLoad/onError/onClick/onKeyDown 会被随后显式属性覆盖（用户 onKeyDown 被丢弃）。"}

### 事件签名

- {"name":"onLoad","signature":"(event: React.SyntheticEvent<HTMLImageElement>) => void","notes":"图片加载成功，内部 status 变为 loaded 后触发。"}
- {"name":"onError","signature":"(event: React.SyntheticEvent<HTMLImageElement>) => void","notes":"每次加载错误均触发；首次可切换到 fallback，第二次进入 error。"}
- {"name":"onClick","signature":"(event: React.MouseEvent<HTMLImageElement>) => void","notes":"img 点击回调；previewable 时紧接着打开预览。预览遮罩点击只关闭，不触发此回调。"}
- {"name":"内部键盘处理","signature":"(event: React.KeyboardEvent) => void","notes":"可预览时 Enter/Space preventDefault 并打开预览；覆盖外部传入的 onKeyDown。对话框打开期间的 Escape/Tab 由 document keydown 监听处理。"}

### 插槽

- {"name":"placeholder（ReactNode prop）","notes":"React 端无命名插槽，通过 placeholder 属性传入加载中节点；错误态回退文本为 placeholder 或默认文本 加载失败。"}

### 状态契约

- status 取值 loading / loaded / error，初始 loading；useFallback 控制 src 使用 fallback。
- handleError：fallback truthy 且未使用过时 setUseFallback(true)（status 仍为 loading）；否则 setStatus(error)；两种分支都调用 onError。
- src effect：setStatus(loading)、setUseFallback(false)；若 imgRef.current.complete && naturalWidth > 0 则立即 setStatus(loaded) 作为缓存补偿。
- previewable = Boolean(preview) && status === loaded；img 的 role=button、tabIndex=0、aria-haspopup=dialog 仅在 previewable 时设置。
- openPreview 仅在 previewable 时执行：triggerRef = document.activeElement ?? imgRef.current，previewOpen=true，scale=1，rotation=0。
- closePreview：previewOpen=false，若 triggerRef 存在且 document.contains(target) 则 focus 它，否则 imgRef.current?.focus?.()。
- previewOpen effect：添加 document keydown（Escape 关闭；Tab 在对话框 FOCUSABLE 列表首尾循环，列表为空直接返回），把焦点移到 closeBtnRef；cleanup 移除监听。
- zoomIn：scale * 1.2 上限 5；zoomOut：scale / 1.2 下限 0.2；rotate：rotation + 90；reset：scale=1、rotation=0。
- 对话框内容 transform 为 scale(scale) rotate(rotation deg)；点击内容区与工具栏 stopPropagation，点击遮罩关闭。

### 组合约束

- 可放在 Card、List 或文章正文中；预览对话框为 fixed 覆盖层（z-index 50），不使用 Portal。
- CSS 占位动画 wui-image-pulse 1.6s 无限循环，prefers-reduced-motion 时禁用动画与预览 transform 过渡。
- 预览工具栏按钮为原生 button，aria-label 依次为 缩小 / 放大 / 旋转 / 重置 / 关闭；对话框 aria-label 固定「图片预览」。

### 设计令牌

- {"name":"--winery-surface-alt","usage":".wui-image__placeholder 背景色与预览按钮 hover 背景"}
- {"name":"--winery-text-muted","usage":".wui-image__placeholder 文字色"}
- {"name":"--winery-text-body-size","usage":".wui-image__placeholder 字号"}
- {"name":"--winery-text-body-line-height","usage":".wui-image__placeholder 行高"}
- {"name":"--winery-focus","usage":"img 与预览按钮 :focus-visible 轮廓色"}
- {"name":"--winery-motion-media-duration","usage":".wui-image__preview-content transform 过渡时长"}
- {"name":"--winery-motion-media-easing","usage":".wui-image__preview-content transform 过渡缓动"}
- {"name":"--winery-layout-base-unit","usage":"工具栏定位/间距/按钮尺寸与内边距基数"}
- {"name":"--winery-surface","usage":".wui-image__preview-toolbar 背景色"}
- {"name":"--winery-border","usage":".wui-image__preview-toolbar 1px 描边"}
- {"name":"--winery-radius-control","usage":"工具栏与按钮圆角"}
- {"name":"--winery-text","usage":"预览按钮图标文字色"}
- {"name":"--winery-text-body-lg-size","usage":".wui-image__preview-btn 字号"}

### 允许定制

- 可通过 className 定制外层容器、style 定制 img 行内样式；img 自身类名固定。
- placeholder 支持任意 ReactNode；错误态文案由 placeholder 或默认文本 加载失败 决定。
- 预览对话框样式与文案（含 aria-label）未参数化；CSS 中 .wui-image__preview 背景 rgba(28, 28, 28, 0.45) 与 z-index 50 为硬编码。
- 组件未定义 --wui-image-* 局部变量。

### 禁止做法

- 不要传 className 并期望作用在 <img> 上：className 追加到外层 .wui-image 包裹 div。
- 不要传自定义 onKeyDown 并期望与内置 Enter/Space 预览共存：...rest 在显式 onKeyDown 之前展开，用户处理器被覆盖。
- 不要依赖外部 role/tabIndex/aria-haspopup/style 覆盖：这些显式属性写在 ...rest 之后。
- 不要在 status 不是 loaded 时期待打开预览（包括 loading 占位与 error 状态）；previewable 依赖 loaded。
- 不要将本组件用于装饰性大图背景；也不要在没有 Portal/滚动锁/可配置标题的要求下直接当作成熟模态对话框。

### 跨平台及环境适配

- 仅 React Web；无第三方图片库依赖，预览为内联 fixed 覆盖层。
- Vue 对应 components/vue/image.vue：声明 emits [load,error,click]、数值宽高转 px、#placeholder/#error 插槽、$attrs 绑到 img 而 className 留在包裹 div。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/image.jsx:1-212",
      "components/css/image.css:1-115"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx",
    "scope": "E3a 批 35 条用例（React + Vue）；React Image 覆盖 loading 到 loaded 语义提升、rest 透传、fallback 两次错误、预览缩放/旋转/重置、内容点击阻止冒泡、Escape 与遮罩关闭、焦点归还、键盘 Enter/Space、preview=false 与 src 切换重置。"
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
    "预览对话框背景 rgba 与 z-index 为硬编码，未使用设计令牌；无 Portal 与滚动锁。",
    "用户传入的 onKeyDown 被 rest 展开顺序覆盖（已按源码记录，未修改源码）。",
    "未验证真实浏览器中的图片缓存 complete/naturalWidth 判定、预览动画帧率、焦点可见性与读屏。"
  ]
}
```

<a id="component-list"></a>
## List

稳定ID：`component.list`

源码：[components/react/list.jsx](./source/components/react/list.jsx.txt)、[components/css/list.css](./source/components/css/list.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 展示条目列表或简单集合，支持标题头/页脚、空态与加载骨架。
- 需要 ListItem 组合 meta（avatar/title/description）、extra 与 actions 操作区。
- 需要 bordered / split / small / large / vertical / grid 网格布局或透传原生 div 属性。

### 何时不用

- 多列结构化数据需要排序/筛选/表头时使用 Table，不要用 List。
- dataSource 为非空对象数组且未提供 renderItem 时不要期望回退渲染：defaultRenderItem 对普通对象返回 null，ul 为空且不显示空态。
- renderItem 返回值会被直接放进 <ul>；不要返回裸文本或 div 充当列表项，应返回 <li>（如 List.Item）。

### 所需上下文

- 命名导出 List、ListItem；默认导出 List；List.Item === ListItem；ListItem.Meta 为静态组件（非模块顶层命名导出）。
- 自动引入 ../css/list.css；宿主加载 tokens/dist/wineryui.css。
- dataSource 非空数组优先于 children；loading 优先于两者；均无时渲染 .wui-list__empty（role=status，默认 暂无数据）。
- 解构 className 与 ...rest：根 div 上 {...rest} 在 className 之前展开，className 合并基础类；data-*/id/style/onClick 透传。
- grid 仅支持数值 column（默认 3）与 gutter（数字转 px、字符串原样、缺省 16px）。

### 真实导入与路径基准

- {"syntax":"import { List, ListItem } from '../components/react/list.jsx';","relativeTo":"tests","path":"components/react/list.jsx","exportName":"List","kind":"named"}
- {"syntax":"import List from '../components/react/list.jsx';","relativeTo":"tests","path":"components/react/list.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import { ListItem } from '../components/react/list.jsx';","relativeTo":"tests","path":"components/react/list.jsx","exportName":"ListItem","kind":"named-subcomponent"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、Fragment 与 isValidElement"}
- {"path":"components/css/list.css","moduleSpecifier":"../css/list.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React List exports ListItem/Meta, renders header/footer/empty defaults and split class","minimal":true,"scenario":"最小可用：<List /> 显示默认空态；带 header/footer"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React List renders dataSource with renderItem, default-renders primitives, and loading skeletons take precedence","minimal":false,"scenario":"dataSource + renderItem + rowKey，primitive 默认渲染、对象跳过、loading 优先"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React List applies bordered/size/vertical/grid classes, children mode, grid styles, and rest attrs","minimal":false,"scenario":"children 模式、grid 样式、各修饰类与 rest attrs"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React ListItem renders meta object/element, extra, actions, and forwards rest/className to li","minimal":false,"scenario":"ListItem 的 meta/extra/actions 与 rest 透传"}

### 属性与默认值

- {"name":"dataSource","type":"Array","default":"undefined","notes":"非空数组优先渲染 ul.wui-list__items；每项经 renderItem(item,index) 或 defaultRenderItem。"}
- {"name":"renderItem","type":"function","default":"undefined","notes":"(item, index) => ReactNode；返回值直接置于 ul 内（未加 li 包裹），应返回 li/ListItem。未提供时仅渲染 React 元素或字符串/数字，普通对象返回 null。"}
- {"name":"rowKey","type":"string | function","default":"undefined","notes":"函数 (item,index)=>key；字符串时取 item[rowKey] ?? index；否则 index。仅用作内部 Fragment key，不写到 DOM。"}
- {"name":"bordered","type":"boolean","default":"false","notes":"追加 wui-list--bordered（外框、圆角、左右内边距）。"}
- {"name":"loading","type":"boolean","default":"false","notes":"为 true 时优先渲染 3 个骨架项的 .wui-list__loading（role=status aria-live=polite），忽略 dataSource/children/empty。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 default 时追加 wui-list--<size>；CSS 定义 small / large。"}
- {"name":"header","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-list__header。"}
- {"name":"footer","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-list__footer。"}
- {"name":"split","type":"boolean","default":"true","notes":"为 true 时追加 wui-list--split（条目底部分隔线，最后一项无）。"}
- {"name":"grid","type":"{ column?: number, gutter?: number | string }","default":"undefined","notes":"truthy 时追加 wui-list--grid，并为 ul 设置 gridTemplateColumns: repeat(column??3, minmax(0,1fr)) 与 gap（数字转 px，字符串原样，缺省 16px）。"}
- {"name":"empty","type":"ReactNode","default":"\"暂无数据\"","notes":"无 dataSource 内容且无 children 时渲染在 .wui-list__empty 内。"}
- {"name":"itemLayout","type":"string","default":"\"horizontal\"","notes":"仅 vertical 追加 wui-list--vertical（条目纵向排列）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 div 类列表末尾。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"无 dataSource 内容时渲染在 ul.wui-list__items 内，通常为 List.Item。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"—","notes":"展开在根 div 上（位于 className 之前）：id/data-*/style/onClick 透传。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明业务事件；原生事件经根 div ...rest 透传，ListItem 的 onClick 等经 li 上的 ...rest 透传。"}

### 插槽

- {"name":"children","notes":"React 无命名插槽；children 作为 ul 子项使用；header/footer/empty 为 ReactNode props。"}
- {"name":"ListItem.children","notes":"条目正文，渲染在 .wui-list__item-content。"}

### 状态契约

- 无内部状态；所有渲染由 props 决定。
- renderContent 优先级：loading 渲染 3 个骨架；dataSource 为非空数组渲染 ul + rowKey Fragments + renderItem/defaultRenderItem；children truthy 渲染 ul + children；否则 empty div（role=status，无 aria-live）。
- defaultRenderItem：isValidElement(item) 返回 item；string/number 返回原值；其它返回 null。
- resolveRowKey：函数调用 rowKey(item,index)；字符串取 item[rowKey] ?? index；否则 index。
- 类名拼接：wui-list + bordered 加 --bordered + split 加 --split + size!==default 加 --<size> + grid 加 --grid + itemLayout===vertical 加 --vertical + className。
- ListItem：renderMeta(meta) 若 meta 是有效元素直接返回；否则按 { avatar, title, description } 渲染 .wui-list__item-meta；actions 非空数组渲染 ul.wui-list__item-action > li.wui-list__item-action-item；extra truthy 渲染 .wui-list__item-extra。ListItem.Meta 独立渲染相同 meta 结构（仅解构 avatar/title/description）。

### 组合约束

- 常用于卡片内条目集合、搜索结果或消息列表；复杂表格改用 Table。
- items 网格配合 List.Item 使用；List.Item 直接置于 ul 内，无需额外包裹。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-list 字体族"}
- {"name":"--winery-text","usage":".wui-list 与 meta 标题文字色"}
- {"name":"--winery-text-body-size","usage":".wui-list 字号"}
- {"name":"--winery-text-body-line-height","usage":".wui-list 行高"}
- {"name":"--winery-layout-base-unit","usage":"条目间距、内边距、骨架高度与列表头尾间距基数"}
- {"name":"--winery-border","usage":"split 分隔线与 bordered 外框"}
- {"name":"--winery-radius-card","usage":"bordered 圆角"}
- {"name":"--winery-text-label-weight","usage":".wui-list__item-meta-title 字重"}
- {"name":"--winery-text-secondary","usage":"meta 描述、空态、操作项文字色"}
- {"name":"--winery-text-caption-size","usage":".wui-list__item-meta-description 字号"}
- {"name":"--winery-accent","usage":".wui-list__item-action-item:hover 文字色"}
- {"name":"--winery-surface-alt","usage":".wui-list__skeleton 背景色"}
- {"name":"--winery-radius-control","usage":".wui-list__skeleton 圆角"}

### 允许定制

- 通过修饰 props、className 与 rest 原生属性定制；ListItem 通过 actions/extra/meta/children/className 定制。
- ListItem 未定义 --wui-list-item-* 局部变量；CSS 骨架动画 wui-list-pulse 在 reduced-motion 下禁用。
- ListItem.Meta 仅识别 avatar/title/description，不接收 className 或 rest。

### 禁止做法

- 不要把非空对象数组交给 dataSource 却不传 renderItem 并期望显示条目：普通对象会被 defaultRenderItem 返回 null，ul 为空且不显示空态。
- 不要期望 renderItem 自动包一层 li 或自动使用 rowKey：它直接渲染在 ul 中，DOM 上需要返回 li/ListItem。
- 不要传 grid={{ column: "2" }} 期望字符串列数：仅 typeof number 生效，否则回退 3。
- 不要依赖 ListItem.Meta 作为模块顶层命名导出：它仅挂载在 ListItem.Meta。
- 不要在多列可排序/筛选数据场景使用 List；改用 Table。

### 跨平台及环境适配

- 仅 React Web；支持 renderItem/rowKey 与 ReactNode meta。
- Vue 对应 components/vue/list.vue 与独立 SFC list-item.vue：无 renderItem/rowKey，dataSource 依赖 #item 插槽，meta 为对象或 #meta 插槽，无 List.Item 静态挂载。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/list.jsx:1-151",
      "components/css/list.css:1-154"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx",
    "scope": "E3a 批 35 条用例（React + Vue）；React List 覆盖默认/命名导出、List.Item 与 ListItem.Meta 静态、header/footer/empty、dataSource+renderItem+rowKey、primitive 默认渲染与对象跳过、loading 优先、children/grid 样式、各修饰类、ListItem meta/extra/actions 与 rest。"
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
    "未验证真实浏览器中 grid 多列布局与响应式换行。",
    "未验证读屏对空态/加载状态播报时机。"
  ]
}
```

<a id="component-layout"></a>
## Layout

稳定ID：`component.layout`

源码：[components/react/layout.jsx](./source/components/react/layout.jsx.txt)、[components/css/layout.css](./source/components/css/layout.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 搭建页面骨架与多栏结构（Header/Content/Footer，或带 Sider 的侧边栏布局）。
- 需要由父级控制 Sider 的 width / collapsedWidth / collapsed 宽度，并透传 className/style/原生属性。
- 需要在直接子级包含 LayoutSider 时自动添加 wui-layout--has-sider（flex-direction: row）。

### 何时不用

- 不要在 Layout 中承载业务状态；它仅提供结构容器与样式。
- 不要把 LayoutSider 包在 div、Fragment 或自定义组件中并期望自动识别 has-sider：仅检测直接子元素的 displayName === LayoutSider。
- 不要期望内置折叠触发按钮：collapsed 纯受控，需父级自行更新。

### 所需上下文

- 默认导出 Layout；命名导出 Layout、LayoutHeader、LayoutFooter、LayoutContent、LayoutSider；Layout.Header/Footer/Content/Sider 为静态别名；LayoutSider.displayName = LayoutSider（has-sider 检测依赖它）。
- 自动引入 ../css/layout.css；宿主加载 tokens/dist/wineryui.css。
- 所有子组件均解构 { children, className, style, ...rest }；LayoutSider 额外解构 width/collapsedWidth/collapsed。
- Layout 根节点为 <section>，Header 为 <header>，Footer 为 <footer>，Content 为 <main>，Sider 为 <aside class=wui-layout__sider>。
- hasSider 使用 Children.toArray(children).some(child => child?.type?.displayName === LayoutSider)；Fragment 包装不会命中。

### 真实导入与路径基准

- {"syntax":"import { Layout, LayoutHeader, LayoutFooter, LayoutContent, LayoutSider } from '../components/react/layout.jsx';","relativeTo":"tests","path":"components/react/layout.jsx","exportName":"Layout","kind":"named"}
- {"syntax":"import Layout from '../components/react/layout.jsx';","relativeTo":"tests","path":"components/react/layout.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、Children.toArray 与直接子级 displayName 检测"}
- {"path":"components/css/layout.css","moduleSpecifier":"../css/layout.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Layout exports statics, renders semantic elements, and Sider width/collapsed/style","minimal":true,"scenario":"最小可用：<Layout><LayoutHeader/><LayoutContent/><LayoutFooter/></Layout>"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React Layout detects direct LayoutSider children for has-sider and ignores wrapped or fragment children","minimal":false,"scenario":"直接 LayoutSider 触发 wui-layout--has-sider；div/Fragment 包裹不触发"}

### 属性与默认值

- {"name":"Layout.children","type":"ReactNode","default":"undefined","notes":"直接子级中的 LayoutSider 会被检测以设置 wui-layout--has-sider。"}
- {"name":"Layout.className","type":"string","default":"undefined","notes":"追加到 wui-layout 之后。"}
- {"name":"Layout.style","type":"object","default":"undefined","notes":"透传到根 section（解构后显式应用）。"}
- {"name":"Layout...rest","type":"原生 section 属性与事件","default":"—","notes":"展开在根 section 上，className/style 随后显式覆盖。"}
- {"name":"LayoutHeader / LayoutFooter / LayoutContent","type":"—","default":"—","notes":"各自接收 children、className、style 与 ...rest，根元素分别为 header/footer/main；className 追加在基础类之后。"}
- {"name":"LayoutSider.width","type":"number | string","default":"200","notes":"非 collapsed 时的行内 width；React 对数字输出 px。"}
- {"name":"LayoutSider.collapsedWidth","type":"number | string","default":"80","notes":"collapsed 为 true 时的行内 width；React 对数字输出 px。"}
- {"name":"LayoutSider.collapsed","type":"boolean","default":"false","notes":"受控折叠态，仅用于选择 width；不写到 DOM 属性，不触发内部状态或按钮。"}
- {"name":"LayoutSider.className / style / ...rest","type":"—","default":"—","notes":"className 追加到 wui-layout__sider；style 展开在 width 之后，因此 style.width 会覆盖宽度计算；其余 rest 透传到 aside。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明折叠/尺寸事件；collapse 状态由父级控制，原生事件经 ...rest 透传。"}

### 插槽

- {"name":"Layout.children","notes":"页面结构子元素；直接子级 LayoutSider 参与 has-sider 检测。"}
- {"name":"子组件 children","notes":"Header/Footer/Content/Sider 各自渲染 children。"}

### 状态契约

- 无内部状态；Layout 每次渲染同步计算 hasSider（Children.toArray 扁平化数组但不会展开 Fragment）。
- hasSider 判定严格依赖 child.type.displayName === LayoutSider，仅 LayoutSider 组件自身设置 displayName。
- Sider 行内样式 { width: collapsed ? collapsedWidth : width, ...style }，style 可覆盖 width；数值由 React 自动转 px。
- 无内置折叠按钮或动画控制；CSS 对 .wui-layout__sider 的 width/flex-basis 过渡读取 --winery-motion-navigation-duration/easing，reduced-motion 时禁用。

### 组合约束

- 典型结构：<Layout><LayoutHeader/><Layout><LayoutSider/><LayoutContent/></Layout><LayoutFooter/></Layout>；嵌套 Layout 内可直接包含 Sider。
- 选择器仅按直接子级判断，嵌套布局方向由各 Layout 实例独立决定。
- Sider 本身无触发按钮，常与 Button/Icon 组合由父级切换 collapsed。

### 设计令牌

- {"name":"--winery-bg","usage":".wui-layout 背景色"}
- {"name":"--winery-surface-alt","usage":"Header 与 Sider 背景色"}
- {"name":"--winery-text","usage":"Header 文字色"}
- {"name":"--winery-border","usage":"Header 底边、Footer 顶边、Sider 右边线 1px 描边"}
- {"name":"--winery-layout-base-unit","usage":"Header 高度与内边距、Footer 内边距基数"}
- {"name":"--winery-text-secondary","usage":"Footer 文字色"}
- {"name":"--winery-motion-navigation-duration","usage":"Sider width/flex-basis 过渡时长"}
- {"name":"--winery-motion-navigation-easing","usage":"Sider width/flex-basis 过渡缓动"}

### 允许定制

- 通过 className/style/rest 定制各容器；Sider 宽度通过 width/collapsedWidth 控制，style.width 优先级更高。
- 切换 collapsed 时可由父级配合 Sider 的 width 过渡获得动画；组件无内置触发控件。
- 组件与 CSS 未定义 --wui-layout-* 局部变量。

### 禁止做法

- 不要将 Sider 包在 div、Fragment 或自定义包装组件内并期望自动添加 wui-layout--has-sider；仅直接子级且 displayName === LayoutSider 被识别。
- 不要期望 collapsed 会写入 DOM 属性或自动提供切换按钮；它是纯受控宽度开关。
- 不要在 Layout 中承载业务状态；不要用 Layout 替代表单/数据展示容器。
- 不要给 Header/Footer/Content 传自定义根标签；标签固定为 header/footer/main/section/aside。

### 跨平台及环境适配

- 仅 React Web；无第三方布局库依赖。
- Vue 对应 components/vue/layout.vue / layout-header.vue / layout-footer.vue / layout-content.vue / layout-sider.vue：无静态 Layout.Header 挂载，需分别导入；has-sider 通过 slot vnode 的 type.name === LayoutSider 判断；Sider 数值宽度转 px。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/layout.jsx:1-61",
      "components/css/layout.css:1-49"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3a-navigation.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3a-navigation.test.jsx",
    "scope": "E3a 批 35 条用例（React + Vue）；React Layout 覆盖默认/命名导出与静态别名、displayName、语义标签、Sider 默认/折叠/自定义宽度与 style 覆盖、has-sider 直接子级检测及包裹/Fragment 不识别边界。"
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
    "has-sider 仅识别直接子级 LayoutSider（Fragment/包装组件不识别），保持源码行为记录。",
    "未验证真实浏览器中 flex 布局、Sider 宽度过渡与 reduced-motion 行为。"
  ]
}
```
