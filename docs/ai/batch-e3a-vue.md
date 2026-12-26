# WineryUI batch-e3a-vue AI契约

从 contracts/batch-e3a-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-link"></a>
## TextLink

稳定ID：`component.link`

源码：[components/vue/link.vue](./source/components/vue/link.vue.txt)、[components/css/link.css](./source/components/css/link.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中需要下划线文字链接（正文跳转、辅助导航、文档引用）。
- 需要通过 accent 切换强调色、通过 size/underline/disabled 控制形态，或传 href/class/className/style/id/data-* 等 attrs。

### 何时不用

- 需要 small/large 之外的尺寸时不要依赖 size：组件会生成 wui-link--<size>，但 CSS 仅定义 --small / --large。
- 需要在 disabled 时保留 href 或可聚焦语义时不要使用：disabled 会移除 href、输出 aria-disabled 与 tabindex=-1 并阻止 click emit。
- 提交表单或主操作应使用 Button，而不是导航链接。

### 所需上下文

- 默认导出 SFC：import WuiTextLink from '../components/vue/link.vue'；自动引入 ../css/link.css；宿主加载 tokens/dist/wineryui.css。
- defineProps({ accent: Boolean, size: { type: String, default: "default" }, underline: Boolean, disabled: Boolean, href: String, ariaLabel: String, className: { type: String, default: "" } })；defineEmits(["click"])。
- 未设置 inheritAttrs:false，未声明为 props/emits 的属性（class/style/id/data-* 等）自动落到根 <a> 并与基础类合并；class attr 与 className prop 都追加到类列表。
- disabled 为 true 时 :href 置 undefined（不渲染 href）、:aria-disabled="true"、:tabindex="-1"，handleClick 调用 event.preventDefault() 并提前返回（不 emit click）。
- CSS 含 text-transform: uppercase；下划线为 ::after transform 动画，focus-visible 使用 2px 实线轮廓。

### 真实导入与路径基准

- {"syntax":"import WuiTextLink from '../components/vue/link.vue';","relativeTo":"tests","path":"components/vue/link.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与默认 attrs 透传"}
- {"path":"components/css/link.css","moduleSpecifier":"../css/link.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue TextLink renders slot with ariaLabel, accent class, and merged attrs","minimal":true,"scenario":"最小可用：<WuiTextLink href=\"/vue-docs\">Docs</WuiTextLink>；ariaLabel、accent 类与 attrs（class/href/data-*）合并，click 回调触发一次"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React TextLink exports default === named, forwards attrs, and accent toggles class","minimal":false,"scenario":"同批 React 对比：React className 同样与基础类合并，onClick 经原生属性透传"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"TextLink wires size/underline/disabled and keeps base class on both platforms","minimal":false,"scenario":"跨批回归：Vue TextLink 的 size/underline/disabled 类、className 拼接与基础类保留、disabled 移除 href/aria-disabled/tabindex=-1/阻止 click emit"}

### 属性与默认值

- {"name":"accent","type":"Boolean","default":"false","notes":"为 true 时通过 :class 追加 wui-link--accent。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 \"default\" 时追加 wui-link--<size>；CSS 定义 --small / --large 分别使用 --winery-text-caption-size / --winery-text-body-size。"}
- {"name":"underline","type":"Boolean","default":"false","notes":"为 true 时追加 wui-link--underline（CSS text-decoration: underline）。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"为 true 时追加 wui-link--disabled（opacity 0.5 / cursor not-allowed），移除 href、输出 aria-disabled=\"true\"、tabindex=-1，并在 handleClick 中 preventDefault 且不 emit click。"}
- {"name":"href","type":"String","default":"undefined","notes":"传给根 <a> 的 href；disabled 为 true 时绑定 undefined，不渲染 href。"}
- {"name":"ariaLabel","type":"String","default":"undefined","notes":"绑定到根 <a> 的 aria-label；模板中直接写 aria-label attr 时按 attrs 透传处理。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到基础类与修饰类之后，与 wui-link 合并（class attr 也合并而不覆盖）。"}
- {"name":"$attrs（class / style / id / data-* 等原生属性）","type":"原生 a 属性与监听器","default":"未提供","notes":"inheritAttrs 默认 true，自动合并到根 <a>；class 与基础类合并而非覆盖。"}

### 事件签名

- {"name":"click（defineEmits 声明）","signature":"(event: MouseEvent) => void","notes":"根 a 的 click 由 handleClick 处理：未禁用时 emit(\"click\", event)；disabled 为 true 时 event.preventDefault() 并提前返回，不 emit，父级 @click 监听不触发。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot />，渲染链接文本或内联节点。"}

### 状态契约

- 无内部状态；accent/size/underline/disabled/className 决定类名列表：wui-link + 可选修饰类 + className。
- disabled 为 true 时根 a 不输出 href、输出 aria-disabled="true" 且 tabindex=-1；handleClick preventDefault 并跳过 emit click。
- 无 JS 动画；下划线由 CSS ::after scaleX 过渡驱动，prefers-reduced-motion 时取消 transition。

### 组合约束

- 可嵌入段落、列表项或导航区。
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

- 支持 accent / size（small|large）/ underline / disabled / href / ariaLabel / className props；class/style/id/data-* attrs 自动合并到根 a。
- link.css 的 large/small/underline/disabled 已接线；--disabled 的 opacity: 0.5 为硬编码。
- 组件未定义 --wui-link-* 局部变量。

### 禁止做法

- 不要依赖 size 传入 small/large 之外的取值获得样式：组件会生成 wui-link--<size>，但 CSS 未定义对应选择器。
- 不要在模板中把 TextLink 当无 href 按钮使用；无 href 时 <a> 不可键盘聚焦。
- 不要假设 class/className 会覆盖基础类：组件把 className prop 与 class attrs 合并到 wui-link 与修饰类。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；声明完整 props 与 defineEmits(["click"])，click 经 emit 触发，class/className 与 attrs 合并，prop 名为 ariaLabel。
- 仓库为源码分发，请按真实相对路径导入，不要依赖不存在的 npm 包名。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/link.vue:1-43",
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
    "scope": "E3a 批 35 条用例 + 回归文件 TextLink 1 条（TextLink wires size/underline/disabled and keeps base class on both platforms）；Vue TextLink 覆盖默认插槽、ariaLabel -> aria-label、accent 类、attrs 合并（class/href/data-*）与 click 回调一次触发，以及 size/underline/disabled 类与 disabled 移除 href/aria-disabled/tabindex=-1/阻止 emit。"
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
    "未验证真实浏览器中下划线动画、focus-visible、读屏与 disabled 键盘/辅助技术行为。"
  ]
}
```

<a id="component-section-label"></a>
## SectionLabel

稳定ID：`component.section-label`

源码：[components/vue/section-label.vue](./source/components/vue/section-label.vue.txt)、[components/css/section-label.css](./source/components/css/section-label.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中需要标记章节/栏目分组标题，内容通过默认插槽传入。
- 需要用 size="small"/"large" 调整字号、tone="primary"/"secondary" 调整文字色，或传 class/style/id/data-* 扩展布局样式。

### 何时不用

- 需要 small/large 或 primary/secondary 之外的变体时不要依赖 size/tone：组件会生成对应类名，但 CSS 未定义相应选择器。
- 表单字段标签应使用表单 Label；页签文字使用 Tabs。

### 所需上下文

- 默认导出 SFC：import WuiSectionLabel from '../components/vue/section-label.vue'；自动引入 ../css/section-label.css；宿主加载 tokens/dist/wineryui.css。
- defineProps({ size: { type: String, default: "default" }, tone: { type: String, default: undefined }, className: { type: String, default: "" } })；无 defineEmits。
- 根节点 <span :class="[...]"><slot /></span>，类列表合并 wui-section-label、size 修饰类、tone 修饰类与 className；未设置 inheritAttrs:false，外部 class/style/id/data-*/原生事件自动落到根 span 并与类列表合并。

### 真实导入与路径基准

- {"syntax":"import WuiSectionLabel from '../components/vue/section-label.vue';","relativeTo":"tests","path":"components/vue/section-label.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与默认 attrs 透传"}
- {"path":"components/css/section-label.css","moduleSpecifier":"../css/section-label.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue SectionLabel renders slot and merges fallthrough attrs onto span","minimal":true,"scenario":"最小可用：<WuiSectionLabel>章节</WuiSectionLabel>；class/style/data-* 合并到 span"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React SectionLabel merges className and forwards rest props","minimal":false,"scenario":"同批 React 对比：className 与基础类合并并透传 rest"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms","minimal":false,"scenario":"跨批回归：Vue SectionLabel 的 size=\"small\"、tone=\"secondary\"、className 拼接与 data-x 透传"}

### 属性与默认值

- {"name":"size","type":"String","default":"\"default\"","notes":"非 \"default\" 时追加 wui-section-label--<size>；CSS 定义 --small / --large 分别使用 --winery-text-caption-size / --winery-text-body-size。"}
- {"name":"tone","type":"String","default":"undefined","notes":"truthy 时追加 wui-section-label--<tone>；CSS 定义 --primary（--winery-accent）与 --secondary（--winery-text-secondary）。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到基础类与修饰类之后，与 wui-section-label 合并。"}
- {"name":"$attrs（class / style / id / data-* / onClick 等）","type":"原生 span 属性与监听器","default":"未提供","notes":"inheritAttrs 默认 true，自动合并到根 span；class 与基础类、修饰类、className 合并。"}

### 事件签名

- {"name":"原生事件（经 $attrs）","signature":"原生 span 事件","notes":"未声明组件回调；父级 @click 等作为原生监听器透传到根 span。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot />，渲染栏目文本。"}

### 状态契约

- 无内部状态、无 JS 动画；类名由 size/tone/className 计算。
- ::before 伪元素绘制 1px 横线（宽度 calc(var(--winery-layout-base-unit) * 3)）；默认文字为 12px 大写次要色（--winery-text-secondary），可由 size/tone 修饰类覆盖。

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

- 通过 size / tone / className 与 class/style attrs 扩展样式。
- CSS 的 large/small/primary/secondary 已接线；组件未定义 --wui-section-label-* 局部变量。

### 禁止做法

- 不要传 small/large 或 primary/secondary 之外的 size/tone 并期望样式生效：类名会生成但 CSS 无对应选择器。
- 不要把表单字段标签或页签文字替换成 SectionLabel。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版一样支持 size/tone/className，未声明 attrs 透传并合并到根 span。
- 仓库为源码分发，按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/section-label.vue:1-23",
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
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms）；Vue SectionLabel 覆盖默认插槽、根 span 基础类、class/style/data-testid attrs 合并，以及 size/tone/className 与 data-x 透传。"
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

源码：[components/vue/hairline-card.vue](./source/components/vue/hairline-card.vue.txt)、[components/css/hairline-card.css](./source/components/css/hairline-card.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中需要文章列表/图文条目卡片，展示封面图、标题、正文插槽与 meta 上下文字段。
- 需要 CSS 悬停过渡（顶边线加深 + 图片放大）并尊重 prefers-reduced-motion。
- 需要通过 size（small/large）、elevated、bordered、className 调整内边距、阴影、边框或附加类。

### 何时不用

- 需要 React 版的悬停上浮 2px motion 动画时不要使用 Vue 版：Vue 只保留 CSS 过渡。
- 需要承载表单或高密度数据时改用 Card 或业务组件。
- 需要 small/large 之外的尺寸变体时不要依赖 size：类名会生成但 CSS 只定义 small/large。

### 所需上下文

- 默认导出 SFC：import WuiHairlineCard from '../components/vue/hairline-card.vue'；自动引入 ../css/hairline-card.css；宿主加载 tokens/dist/wineryui.css。
- defineProps({ image: String, imageAlt: { type: String, default: "" }, title: String, meta: String, size: { type: String, default: "default" }, elevated: Boolean, bordered: Boolean, className: { type: String, default: "" } })；未定义 emits。
- 未设置 inheritAttrs:false，外部 class/style/id/data-*/原生事件自动合并到根 <article>；className prop 追加到类列表。
- title/meta 通过插值渲染为文本（h3/p），不能作为 VNode/组件渲染；正文内容使用默认插槽。

### 真实导入与路径基准

- {"syntax":"import WuiHairlineCard from '../components/vue/hairline-card.vue';","relativeTo":"tests","path":"components/vue/hairline-card.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与默认 attrs 透传"}
- {"path":"components/css/hairline-card.css","moduleSpecifier":"../css/hairline-card.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue HairlineCard renders article structure with slot, attrs merge, and no motion style","minimal":true,"scenario":"最小可用：<WuiHairlineCard title=\"标题\">正文</WuiHairlineCard>；带 image/meta 与 attrs 合并"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React HairlineCard renders media/title/meta and merges className with base class","minimal":false,"scenario":"同批 React 对比：motion.article 上浮与 className 与基础类合并"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms","minimal":false,"scenario":"跨批回归：Vue HairlineCard 的 size=\"large\"、elevated、bordered、className 拼接与 data-x 透传"}

### 属性与默认值

- {"name":"image","type":"String","default":"undefined","notes":"truthy 时渲染 .wui-hairline-card__media 与 loading=\"lazy\" 的 img。"}
- {"name":"imageAlt","type":"String","default":"\"\"","notes":"img 的 alt；image 为空时不渲染媒体区。"}
- {"name":"title","type":"String","default":"undefined","notes":"truthy 时渲染 <h3 class=\"wui-hairline-card__title\">{{ title }}</h3>（文本插值）。"}
- {"name":"meta","type":"String","default":"undefined","notes":"truthy 时渲染 <p class=\"wui-hairline-card__meta\">{{ meta }}</p>（文本插值，CSS uppercase）。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 \"default\" 时追加 wui-hairline-card--<size>；CSS 定义 --small / --large 内边距变体。"}
- {"name":"elevated","type":"Boolean","default":"false","notes":"为 true 时追加 wui-hairline-card--elevated（CSS 使用硬编码 rgba(0, 0, 0, 0.1) 阴影）。"}
- {"name":"bordered","type":"Boolean","default":"false","notes":"为 true 时追加 wui-hairline-card--bordered（CSS 1px 实线 --winery-border 边框）。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到基础类与修饰类之后，与 wui-hairline-card 合并。"}
- {"name":"$attrs（class / style / id / data-* / 原生事件）","type":"原生 article 属性与监听器","default":"未提供","notes":"inheritAttrs 默认 true，自动合并到根 article；class 与基础类、修饰类、className 合并。"}

### 事件签名

- {"name":"原生事件（经 $attrs）","signature":"原生 article 事件","notes":"无自定义事件；@click 等作为原生监听器透传到根 article。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot />，渲染在标题之后、meta 之前的内层 div 中。"}

### 状态契约

- 无内部状态、无 JS 动画；根 article 不带 motion 内联样式；类名由 size/elevated/bordered/className 计算。
- CSS 悬停：border-top-color 过渡到 --winery-border-strong；媒体 img transform scale(1.02)；prefers-reduced-motion 时禁用过渡与放大。

### 组合约束

- 通常放在网格或列表中使用；可作为文章条目卡片。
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

- 通过 class/style/className attrs 与 size/elevated/bordered props 调整样式；class 与基础类合并。
- hairline-card.css 的 large/small/elevated/bordered 已接线；--elevated 使用硬编码 rgba(0, 0, 0, 0.1) 阴影。
- 组件未定义 --wui-hairline-card-* 局部变量。

### 禁止做法

- 不要期望 Vue 版有悬停上浮 2px 的 JS motion 动画；Vue 仅 CSS 过渡。
- 不要向 title/meta 传 VNode 并期望渲染为组件；模板通过文本插值输出，复杂内容放默认插槽。
- 不要传 small/large 之外的 size 并期望样式生效：类名会生成但 CSS 无对应选择器。
- 不要在需要承载表单、表格或高密度数据时使用本组件。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版差异：无 motion/react 依赖与 useReducedMotion，无悬停上浮；同样支持 size/elevated/bordered/className，attrs 合并 class。
- 仓库为源码分发，按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/hairline-card.vue:1-36",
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
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms）；Vue HairlineCard 覆盖默认插槽与 props 结构、imageAlt 默认空串、attrs 合并 class、无内联 motion 样式、可选区省略，以及 size/elevated/bordered/className 与 data-x 透传。"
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
    "未验证真实浏览器中的 CSS 悬停过渡、reduced-motion 行为与 --elevated/--bordered 视觉效果。"
  ]
}
```

<a id="component-pull-quote"></a>
## PullQuote

稳定ID：`component.pull-quote`

源码：[components/vue/pull-quote.vue](./source/components/vue/pull-quote.vue.txt)、[components/css/pull-quote.css](./source/components/css/pull-quote.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中需要编辑式引文强调，并可选出处（cite）。
- 需要语义化 <blockquote> 与装饰性引号（aria-hidden），且透传 attrs。
- 需要通过 size="small"/"large"、bordered、centered 调整修饰类，或用 className/data-* 扩展根节点。

### 何时不用

- 普通正文段落不要使用 PullQuote。
- 需要 small/large 之外的尺寸或自定义样式变体时不要依赖 size/bordered/centered：组件会生成修饰类，但 CSS 仅定义 small/large/bordered/centered。

### 所需上下文

- 默认导出 SFC：import WuiPullQuote from '../components/vue/pull-quote.vue'；自动引入 ../css/pull-quote.css；宿主加载 tokens/dist/wineryui.css。
- defineProps({ cite: String, size: { type: String, default: "default" }, bordered: Boolean, centered: Boolean, className: { type: String, default: "" } })；未定义 emits；默认插槽渲染在 <p class="wui-pull-quote__body"> 内。
- cite truthy 时渲染 footer.wui-pull-quote__cite，内容为 — 加 cite 文本（插值转义）；装饰引号 span.wui-pull-quote__mark 固定 aria-hidden="true"。
- 未设置 inheritAttrs:false，外部 class/style/id/data-*/原生事件自动合并到根 blockquote；className prop 追加到类列表。

### 真实导入与路径基准

- {"syntax":"import WuiPullQuote from '../components/vue/pull-quote.vue';","relativeTo":"tests","path":"components/vue/pull-quote.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与默认 attrs 透传"}
- {"path":"components/css/pull-quote.css","moduleSpecifier":"../css/pull-quote.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue PullQuote renders slot, optional cite, and merged attrs","minimal":true,"scenario":"最小可用：<WuiPullQuote cite=\"来源\">Vue 引文</WuiPullQuote>"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"React PullQuote renders mark, body and cite footer while forwarding rest props","minimal":false,"scenario":"同批 React 对比：className 与基础类合并并透传 rest"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms","minimal":false,"scenario":"跨批回归：Vue PullQuote 的 size=\"small\"、bordered、centered、className 拼接与 data-x 透传"}

### 属性与默认值

- {"name":"cite","type":"String","default":"undefined","notes":"truthy 时渲染 footer.wui-pull-quote__cite，内容以 — 开头加 cite 文本。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 \"default\" 时追加 wui-pull-quote--<size>；CSS 定义 --small / --large 字号修饰类。"}
- {"name":"bordered","type":"Boolean","default":"false","notes":"为 true 时追加 wui-pull-quote--bordered（CSS 左侧 3px --winery-accent 边线）。"}
- {"name":"centered","type":"Boolean","default":"false","notes":"为 true 时追加 wui-pull-quote--centered（CSS text-align: center）。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到基础类与修饰类之后，与 wui-pull-quote 合并。"}
- {"name":"$attrs（class / style / id / data-* / 原生事件）","type":"原生 blockquote 属性与监听器","default":"未提供","notes":"inheritAttrs 默认 true，自动合并到根 blockquote；class 与基础类、修饰类、className 合并。"}

### 事件签名

- {"name":"原生事件（经 $attrs）","signature":"原生 blockquote 事件","notes":"无自定义事件；父级监听器透传到根 blockquote。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot />，渲染在 <p class=\"wui-pull-quote__body\"> 内。"}

### 状态契约

- 无内部状态、无事件、无 JS 动画；类名由 size/bordered/centered/className 计算。
- CSS 固定：左 2px 竖线、展示字体族、斜体 body 标题字级、accent 引号（heading 字号 ×1.5）、cite 大写标签排版；bordered 改用 3px accent 左边线，centered 设置 text-align: center，size 覆盖字号。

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

- 通过 size / bordered / centered / className 与 class/style attrs 扩展样式。
- CSS 的 large/small/bordered/centered 已接线；组件未定义 --wui-pull-quote-* 局部变量。

### 禁止做法

- 不要传 small/large 之外的 size 并期望样式生效：类名会生成但 CSS 无对应选择器。
- 不要在默认插槽中放块级元素（如 <div>、多段 <p>）；body 已是单个 <p>。
- 不要期望未声明 props 被消费；它们会作为 attrs 落到 blockquote。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版一样支持 size/bordered/centered/className，attrs 透传合并到 blockquote。
- 仓库为源码分发，按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/pull-quote.vue:1-28",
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
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（SectionLabel, HairlineCard and PullQuote pass rest attrs and wire CSS modifiers on both platforms）；Vue PullQuote 覆盖默认插槽、装饰引号 aria-hidden、cite 可选 footer、attrs 合并，以及 size/bordered/centered/className 与 data-x 透传。"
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
    "未验证真实浏览器字体回退、排版、修饰类视觉效果与读屏朗读。"
  ]
}
```

<a id="component-descriptions"></a>
## Descriptions

稳定ID：`component.descriptions`

源码：[components/vue/descriptions.vue](./source/components/vue/descriptions.vue.txt)、[components/vue/descriptions-item.vue](./source/components/vue/descriptions-item.vue.txt)、[components/css/descriptions.css](./source/components/css/descriptions.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中只读展示键值详情字段（订单/用户详情等）。
- 需要 bordered 网格、vertical 上下结构、small/middle/large 密度或按视口断点变化的列数。
- 需要通过 items 数组（含 VNode label/children）或默认插槽 + WuiDescriptionsItem 声明条目，并通过 title/extra props 或 #title/#extra 插槽提供头部内容。

### 何时不用

- 需要可编辑字段时改用表单控件；需要排序/筛选的多列数据表改用 Table。
- 不要在 items 中传普通对象作为 label/children 并期望作为组件渲染：非 VNode 走文本插值。

### 所需上下文

- 默认导出两个独立 SFC：descriptions.vue 与 descriptions-item.vue；descriptions.vue 不会自动注册/导入 DescriptionsItem，调用方需自行导入并在模板/渲染函数中使用。
- descriptions.vue 与 descriptions-item.vue 均自动引入 ../css/descriptions.css；DescriptionsItem 单独使用时样式随组件加载。
- defineOptions({ inheritAttrs: false }) 后根 div v-bind="$attrs"：class/style/id/data-*/原生监听器透传，class 与 rootClass 合并；className prop 追加到 rootClass。
- descriptions-item.vue 同样 inheritAttrs:false：$attrs 绑定到 vertical 的 td 或 horizontal 的 th（不绑定 content td）；通过 inject("wui-descriptions") 获取 { vertical, cols }，无 Provider 时默认 vertical=false、cols=3。
- header 渲染条件为 title || $slots.title || extra || $slots.extra；.wui-descriptions__title 条件为 title || $slots.title 且支持 #title 插槽回退到 VNode/文本 prop；.wui-descriptions__extra 条件为 extra || $slots.extra 且支持 #extra 插槽回退到 VNode/文本 prop；缺失时不输出对应容器。
- 断点常量：sm=576、md=768、lg=992、xl=1200、xxl=1600；缺 matchMedia 时退回 column.xs ?? 3；结果至少为 1。

### 真实导入与路径基准

- {"syntax":"import WuiDescriptions from '../components/vue/descriptions.vue';","relativeTo":"tests","path":"components/vue/descriptions.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiDescriptionsItem from '../components/vue/descriptions-item.vue';","relativeTo":"tests","path":"components/vue/descriptions-item.vue","exportName":"default","kind":"default-subcomponent"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、provide/inject、computed/ref/watch 与插槽渲染"}
- {"path":"components/css/descriptions.css","moduleSpecifier":"../css/descriptions.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Descriptions renders items, VNode label/content, header extra slot, and empty extra block","minimal":true,"scenario":"最小可用：<WuiDescriptions title=\"详情\" :items=\"[{ label: '名称', children: 'Winery' }]\" />；无 extra 时不输出 .wui-descriptions__extra 容器，#extra 插槽提供时渲染内容"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Descriptions applies vertical/bordered/size classes and caps colSpan with responsive column","minimal":false,"scenario":"vertical + bordered + size=\"small\" + column={{ xs: 1, md: 2 }}，span 封顶与断点列数"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Descriptions children mode renders DescriptionsItem with injected layout and attrs on th or td","minimal":false,"scenario":"默认插槽 + WuiDescriptionsItem，含独立挂载默认 inject"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Vue Descriptions renders title slot and omits header/extra when absent","minimal":false,"scenario":"跨批回归：#title 插槽渲染自定义标题且无 extra 容器；title/extra 与插槽均缺失时不输出 header"}

### 属性与默认值

- {"name":"title（descriptions.vue）","type":"[String, Object]","default":"undefined","notes":"truthy 或提供 #title 插槽时渲染 .wui-descriptions__title；#title 插槽优先，回退到 Object 且 isVNode 时的 component :is，否则文本插值。"}
- {"name":"extra（descriptions.vue）","type":"[String, Object]","default":"undefined","notes":"truthy 或提供 #extra 插槽时渲染 .wui-descriptions__extra；#extra 插槽优先，回退到 VNode/文本；prop 与插槽均缺失时不输出 extra 容器。"}
- {"name":"bordered（descriptions.vue）","type":"Boolean","default":"false","notes":"追加 wui-descriptions--bordered。"}
- {"name":"column（descriptions.vue）","type":"[Number, Object]","default":"3","notes":"数字或 { xs, sm, md, lg, xl, xxl } 对象；对象按 matchMedia 断点由小到大覆盖。"}
- {"name":"size（descriptions.vue）","type":"String","default":"\"default\"","notes":"非 default 时追加 wui-descriptions--<size>；CSS 定义 small / middle / large。"}
- {"name":"layout（descriptions.vue）","type":"String","default":"\"horizontal\"","notes":"仅 \"vertical\" 触发垂直渲染与 wui-descriptions--vertical。"}
- {"name":"items（descriptions.vue）","type":"Array","default":"undefined","notes":"truthy 时优先于默认插槽；条目 { label, children, span? }，span 封顶为当前列数并按行贪心打包；label/children 为 VNode 时 component :is 渲染，否则文本插值。"}
- {"name":"className（descriptions.vue）","type":"String","default":"\"\"","notes":"追加到根 div 类列表（与 class attr 合并）。"}
- {"name":"$attrs（descriptions.vue）","type":"原生 div 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后显式 v-bind 到根 div：id/data-*/style/onClick 透传，class 合并。"}
- {"name":"label（descriptions-item.vue）","type":"[String, Object]","default":"undefined","notes":"VNode 时 component :is 渲染，否则文本插值。"}
- {"name":"span（descriptions-item.vue）","type":"Number","default":"1","notes":"仅 vertical 布局用于 td colspan；上限为注入的 cols。"}
- {"name":"$attrs（descriptions-item.vue）","type":"原生 th/td 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后绑定到 vertical 的 td 或 horizontal 的 th（content td 不接收 attrs），class 合并到基础类。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明 emits；原生事件通过 $attrs 透传到根 div（Descriptions）或 th/td（DescriptionsItem）。"}

### 插槽

- {"name":"default（descriptions.vue）","notes":"无 items 时作为 children 模式：slots.default() 过滤 isVNode 后按列数打包，每行用 <component :is=\"child\"> 渲染；通常放 WuiDescriptionsItem。"}
- {"name":"title（descriptions.vue）","notes":"覆盖 header 左侧 .wui-descriptions__title 的 prop 回退内容；与 title prop 任一存在即渲染 title 容器。"}
- {"name":"extra（descriptions.vue）","notes":"覆盖 header 右侧 .wui-descriptions__extra 的 prop 回退内容；无 extra prop 且无此插槽时不输出 extra 容器。"}
- {"name":"default（descriptions-item.vue）","notes":"条目内容，渲染在 .wui-descriptions__content 内。"}

### 状态契约

- cols ref 初始 resolveColumn(props.column)；onMounted 调用 setupColumn 再解析并（对象 column 时）订阅 sm..xxl 的 matchMedia change；watch(() => props.column, setupColumn) 重新订阅；onBeforeUnmount 移除监听。
- provide("wui-descriptions", { vertical, cols })：vertical 为 computed(layout === "vertical")，cols 为 ref；DescriptionsItem inject 后读 .value，缺省 computed(false)/computed(3)。
- rows() 每次渲染重新取 props.items 或 slots.default()（注释说明避免 children 变化后渲染旧 vnode），并贪心按 span 打包：items 模式下 span = min(entry.span ?? 1, cols) 且以副本 { ...entry, span } 存入行；children 模式下 span = min(entry.span ?? entry.props?.span ?? 1, cols) 用于行打包，但行中保留原始 VNode，由 DescriptionsItem 自行封顶。
- header 条件：title || $slots.title || extra || $slots.extra；title 容器条件：title || $slots.title；extra 容器条件：extra || $slots.extra。三者均缺失时 header 不渲染；仅有 title 时只输出 title 容器，不输出空 extra 容器。
- items 模式：vertical 渲染 td.wui-descriptions__cell（:colspan=entry.span）内含 label/content div；horizontal 渲染 th[scope=row] + td。label/children 为 VNode 时 <component :is>，否则文本插值。
- children 模式：每行内直接渲染子 VNode（:key 为行内索引）；DescriptionsItem vertical 输出 td.wui-descriptions__cell（colspan=cappedSpan），horizontal 输出 th[scope=row] + td；th 仅 horizontal 接收 $attrs。
- 类名：wui-descriptions + bordered?--bordered + vertical?--vertical + size!==default?--<size> + className。

### 组合约束

- 常放在 Card 或详情页中展示只读字段；与 List 区分（List 面向集合条目）。
- children 模式必须另行导入 WuiDescriptionsItem 作为默认插槽子项；items 模式无需 Item。
- items 的 VNode label/children 依赖 Vue 动态组件 :is 渲染 VNode；普通字符串最稳妥。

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

- 通过 bordered / size / layout / column / className 与 class attrs 调整外观；DescriptionsItem 通过 class attrs 定制 th/td；title/extra 支持 props 或 #title/#extra 插槽。
- CSS 未定义 default 尺寸类；仅 small / middle / large 有对应选择器。
- 组件与 CSS 均未定义 --wui-descriptions-* 局部变量。

### 禁止做法

- 不要把 items 的 children 写成普通对象或期望 HTML 字符串被解析为 HTML：非 VNode 走文本插值（转义输出）。
- 不要依赖 DescriptionsItem 的 $attrs 落到 content td：horizontal 模式只绑定 th，vertical 绑定 td。
- 不要在 title/extra prop 与对应插槽均缺失时期望 header 或 .wui-descriptions__extra 被渲染：条件不满足时整个 header 与 extra 容器都不输出。
- 不要期望非 VNode 对象作为 title/extra 被渲染为组件：仅 VNode（isVNode）走 component :is，否则文本插值。

### 跨平台及环境适配

- Vue 3.5 两个 SFC 默认导出；与 React 版差异：provide/inject 传递 cols/vertical、rows() 每次渲染重算、支持 #title 与 #extra 命名插槽并按条件输出容器，items 的 VNode 通过 component :is 渲染。
- 仓库为源码分发，按真实相对路径导入并显式引入 descriptions-item.vue。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/descriptions.vue:1-167",
      "components/vue/descriptions-item.vue:1-32",
      "components/css/descriptions.css:1-85"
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
    "scope": "E3a 批 35 条用例 + 回归文件 1 条（Vue Descriptions renders title slot and omits header/extra when absent）；Vue Descriptions 覆盖 items 水平表格与 VNode label/children、无 extra 时不输出 extra 容器、#extra 插槽、#title 插槽与无头部时省略 header、vertical/bordered/size 类、响应式列数与 span 封顶、默认插槽 + DescriptionsItem 的 inject 布局、th/td attrs 与独立默认 inject（DescriptionsItem 自动引入 descriptions.css）。"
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
    "未验证读屏对 th scope=row 与 vertical td 结构的朗读。",
    "未验证真实浏览器中 #title/#extra 插槽头部布局与修饰类视觉效果。"
  ]
}
```

<a id="component-image"></a>
## Image

稳定ID：`component.image`

源码：[components/vue/image.vue](./source/components/vue/image.vue.txt)、[components/css/image.css](./source/components/css/image.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中需要图片加载占位/错误回退，以及点击或键盘（Enter/Space）打开放大预览。
- 需要 #placeholder / #error 插槽自定义占位内容，并通过 @load/@error/@click 感知事件。
- 需要受控宽度/高度（数字自动转 px）、object-fit 与懒加载 loading。

### 何时不用

- 仅作装饰性大图背景时不要使用；请用 CSS 背景。
- 需要自定义预览对话框标题、Portal 挂载或页面滚动锁时不要使用：对话框 aria-label 固定「图片预览」且内联渲染、无滚动锁。
- 需要把自定义 class/id/data-* 放到外层 .wui-image 包裹 div 时不要使用 class attr：inheritAttrs:false 后 $attrs 全部绑定到 <img>，只有 className prop 作用于包裹 div。

### 所需上下文

- 默认导出 SFC：import WuiImage from '../components/vue/image.vue'；自动引入 ../css/image.css；宿主加载 tokens/dist/wineryui.css。
- defineOptions({ inheritAttrs: false })；$attrs（class/id/data-*/aria-*/未声明原生监听器）绑定到 <img>；className prop 与固定类 wui-image 组成包裹 div 类名。
- defineProps 包含 src（String, required: true）、alt、width、height、fit、loading、preview、placeholder、fallback、className、style；style 合并到 img 行内样式且排在 width/height/objectFit 之后。
- defineEmits(["load", "error", "click"])：click 显式声明以避免在 $attrs 与 emit 之间形成双回调；load/error/click 均 emit 原生事件对象。
- 预览仅在 preview && status === loaded（previewable）时可用；对话框为 wrapper div 的条件同级根节点（多根 SFC），role=dialog aria-modal=true aria-label=图片预览；打开时焦点移至关闭按钮并由 document keydown 处理 Escape 与 Tab 圈定。

### 真实导入与路径基准

- {"syntax":"import WuiImage from '../components/vue/image.vue';","relativeTo":"tests","path":"components/vue/image.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、ref/computed/watch、onMounted/onBeforeUnmount 与多根节点模板"}
- {"path":"components/css/image.css","moduleSpecifier":"../css/image.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Image renders loading placeholder, numeric px styles, attrs on img, and className on wrapper","minimal":true,"scenario":"最小可用：<WuiImage src=\"/v.png\" alt=\"图\" />"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Image emits load/click, opens previewable dialog, zooms/rotates/resets, closes on Escape/overlay and restores focus","minimal":false,"scenario":"load/click 事件、预览交互、Escape/遮罩关闭与焦点归还"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Image swaps to fallback then shows error slot or default text on second error","minimal":false,"scenario":"fallback 替换与二次错误 #error 插槽/默认文本"}

### 属性与默认值

- {"name":"src","type":"String","default":"required（无默认）","notes":"必填图片地址；watch src 重置 status/useFallback 并检查缓存 complete/naturalWidth。"}
- {"name":"alt","type":"String","default":"\"\"","notes":"img alt；同时影响可预览 img 的可访问名称。"}
- {"name":"width","type":"[String, Number]","default":"undefined","notes":"数值自动转为 px 字符串，进入 imgStyle 与 placeholderStyle。"}
- {"name":"height","type":"[String, Number]","default":"undefined","notes":"数值自动转为 px 字符串，进入 imgStyle 与 placeholderStyle。"}
- {"name":"fit","type":"String","default":"\"fill\"","notes":"img 的 objectFit；可被 style.objectFit 覆盖。"}
- {"name":"loading","type":"String","default":"\"lazy\"","notes":"原生 img loading 属性。"}
- {"name":"preview","type":"Boolean","default":"true","notes":"为 true 且加载完成时允许点击/键盘打开预览；false 时不设置 role/tabindex/aria-haspopup。"}
- {"name":"placeholder","type":"[String, Object]","default":"undefined","notes":"作为 #placeholder 与 #error 插槽的默认回退内容，通过模板插值输出（非 VNode 渲染）；错误态回退为 placeholder || \"加载失败\"。"}
- {"name":"fallback","type":"String","default":"undefined","notes":"首次 error 时切换 img src，status 保持 loading；fallback 也失败后才进入 error。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到外层 .wui-image 包裹 div（根节点之一），而非 img。"}
- {"name":"style","type":"Object","default":"{}","notes":"合并到 img 行内样式并排在 width/height/objectFit 之后，可覆盖它们；不作用于占位 div。"}
- {"name":"$attrs（class / id / data-* / aria-* / 未声明监听器）","type":"原生 img 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后显式 v-bind 到 <img>；class 与 wui-image__img 合并；role/tabindex/aria-haspopup/style/src/alt/loading 等显式绑定随后覆盖。"}

### 事件签名

- {"name":"load","signature":"(event: Event) => void","notes":"handleLoad 置 status=loaded 后 emit(\"load\", e)。"}
- {"name":"error","signature":"(event: Event) => void","notes":"handleError 在 fallback 逻辑之后 emit(\"error\", e)，每次错误都触发。"}
- {"name":"click","signature":"(event: MouseEvent) => void","notes":"handleClick 先 emit(\"click\", e)，若 previewable 再打开预览；声明 click 避免 $attrs 与 emit 双回调。"}
- {"name":"内部键盘处理","signature":"(event: KeyboardEvent) => void","notes":"可预览时 Enter/Space preventDefault 并打开预览；对话框打开期间 document keydown 处理 Escape 关闭与 Tab 圈定。"}

### 插槽

- {"name":"placeholder","notes":"加载中占位插槽，渲染在 .wui-image__placeholder 内；回退为 placeholder prop。"}
- {"name":"error","notes":"错误占位插槽，渲染在 .wui-image__placeholder.wui-image__placeholder--error 内；回退为 placeholder prop 或默认文本 加载失败。"}

### 状态契约

- status ref(loading / loaded / error) 初始 loading；useFallback / previewOpen / scale / rotation refs 分别管理回退、预览与缩放旋转。
- imgStyle computed：数字 width/height 转 px、objectFit=fit、最后展开 ...style；placeholderStyle 仅 width/height（同样转 px）；previewTransform computed 为 scale(scale) rotate(rotation deg)；previewable = preview && status === loaded。
- handleError：fallback && !useFallback 时 useFallback=true（status 保持 loading）；否则 status=error；两种分支都 emit error。
- onMounted 与 watch(src)：检查 imgRef.complete && naturalWidth > 0 则置 loaded；src 变化先重置 status=loading、useFallback=false。
- openPreview 仅在 previewable 时执行：triggerRef = document.activeElement ?? imgRef.value，previewOpen=true，scale=1，rotation=0。
- closePreview：previewOpen=false，若 triggerRef 存在且 document.contains(target) 则 focus 它，否则 imgRef.value?.focus?.()。
- watch(previewOpen, { flush: "post" })：打开时 addEventListener("keydown", onKeyDown) 并 closeBtnRef.value?.focus()；关闭时 removeEventListener；onBeforeUnmount 再次移除监听防止泄漏。
- onKeyDown：Escape preventDefault 并 closePreview；Tab 在对话框 FOCUSABLE 列表首尾循环，列表为空直接返回。
- zoomIn：scale * 1.2 上限 5；zoomOut：scale / 1.2 下限 0.2；rotate 每次 +90；reset 归 1 与 0。
- 预览覆盖层为独立根节点 div.wui-image__preview（fixed，z-index 50）：点击遮罩关闭；内容区与工具栏 @click.stop；工具栏按钮为原生 button（缩小/放大/旋转/重置/关闭），关闭按钮被聚焦。

### 组合约束

- 可放在 Card、List 或文章正文中；预览对话框不使用 Teleport，仍渲染在当前组件树位置的 fixed 层。
- 占位动画 wui-image-pulse 1.6s 无限循环，prefers-reduced-motion 时禁用动画与预览 transform 过渡。
- 多根模板（wrapper div + v-if 预览 dialog）要求父级在 Vue 3 中按多根组件使用（透传 attrs 已显式关闭并绑到 img）。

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

- className 定制外层包裹 div、class/style 等 attrs 定制 img；占位内容通过 #placeholder/#error 插槽定制。
- 预览对话框文案与样式未参数化；CSS 中 .wui-image__preview 背景 rgba(28, 28, 28, 0.45) 与 z-index 50 为硬编码。
- 组件未定义 --wui-image-* 局部变量。

### 禁止做法

- 不要用 class/id/data-* 期望命中外层 .wui-image 包裹 div：inheritAttrs:false 后 $attrs 绑在 <img> 上；外层用 className。
- 不要把 VNode 传给 placeholder prop 并期望渲染：模板通过插值输出，复杂节点请用 #placeholder / #error 插槽。
- 不要依赖外部 role/tabindex/aria-haspopup 覆盖：显式绑定写在 v-bind="$attrs" 之后。
- 不要在 status 不是 loaded 时期待打开预览（包括 loading 占位与 error 状态）。
- 不要将本组件用于装饰性大图背景；也不要在需要 Portal/滚动锁/可配置对话框标题时直接当作成熟模态对话框。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版差异：emits [load,error,click]、#placeholder/#error 插槽、数字宽高转 px、$attrs 仅绑定到 img、watch(previewOpen) flush post 管理监听。
- 仓库为源码分发，按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/image.vue:1-235",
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
    "scope": "E3a 批 35 条用例（React + Vue）；Vue Image 覆盖加载占位与 #placeholder 插槽、数字 px 样式、attrs 绑到 img 与 className 包裹、load/click emit、预览缩放/旋转/重置、点击阻止冒泡、Escape/遮罩关闭与焦点归还、Enter 键盘打开、fallback 两次错误与 #error 插槽/默认文本。"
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
    "预览对话框背景 rgba 与 z-index 为硬编码，未使用设计令牌；无 Teleport 与滚动锁。",
    "placeholder prop 类型允许 Object 但模板只做插值（已按源码记录，未修改源码）。",
    "未验证真实浏览器中的图片缓存 complete/naturalWidth 判定、多根节点布局、预览动画帧率与读屏。"
  ]
}
```

<a id="component-list"></a>
## List

稳定ID：`component.list`

源码：[components/vue/list.vue](./source/components/vue/list.vue.txt)、[components/vue/list-item.vue](./source/components/vue/list-item.vue.txt)、[components/css/list.css](./source/components/css/list.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中展示条目列表或简单集合，支持头尾插槽、空态插槽与加载骨架。
- 需要 WuiListItem 的 meta（avatar/title/description）、extra 与 actions（props 或插槽）。
- 需要 bordered / split / small / large / vertical / grid 布局，并透传根 div 原生 attrs。

### 何时不用

- 需要 React 风格的 renderItem / rowKey API 时不要使用 Vue 版：Vue 列表无这两个 props，dataSource 依赖 #item 插槽且 key 固定为 index。
- dataSource 非空但未提供 #item 插槽时不要使用：ul 会渲染为空，且默认插槽分支不会执行。
- 多列可排序/筛选数据改用 Table；不要用 List 替代数据表。

### 所需上下文

- 默认导出两个独立 SFC：list.vue 与 list-item.vue；list.vue 不导入/注册 ListItem，调用方需自行导入。CSS 仅在 list.vue 中引入（../css/list.css），list-item.vue 自身不引入 CSS。
- list.vue 与 list-item.vue 均 defineOptions({ inheritAttrs: false })，通过 v-bind="$attrs" 显式绑定到根 div / li；class 与 :class 合并，className prop 也追加到类列表。
- list.vue 无 renderItem、rowKey；dataSource 非空数组时渲染 ul + 具名 item 插槽（作用域参数 { item, index }），key 为 index。
- 渲染优先级：loading（3 个骨架）→ dataSource 非空数组（#item 插槽）→ 默认插槽存在（渲染 ul + slot）→ empty（#empty 插槽或 empty prop，默认 暂无数据）。

### 真实导入与路径基准

- {"syntax":"import WuiList from '../components/vue/list.vue';","relativeTo":"tests","path":"components/vue/list.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiListItem from '../components/vue/list-item.vue';","relativeTo":"tests","path":"components/vue/list-item.vue","exportName":"default","kind":"default-subcomponent"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、computed、useSlots 与 isVNode 插槽回退"}
- {"path":"components/css/list.css","moduleSpecifier":"../css/list.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue List renders header/footer/empty slots or props with merged attrs","minimal":true,"scenario":"最小可用：<WuiList>...</WuiList>；header/empty props、footer/#empty 插槽与 attrs 合并"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue List renders item slot from dataSource, falls back to default slot, and loading takes precedence with grid style","minimal":false,"scenario":"dataSource + #item 作用域插槽、空数组回退默认插槽、loading 优先与 grid 样式"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue ListItem renders meta/extra/actions props plus named slots and forwards attrs","minimal":false,"scenario":"ListItem 的 props 与 #meta/#extra/#actions 插槽、attrs 透传"}

### 属性与默认值

- {"name":"dataSource（list.vue）","type":"Array","default":"undefined","notes":"非空数组时渲染 ul.wui-list__items，并通过 #item 插槽逐项渲染（slot props: { item, index }）；无内置默认条目渲染。"}
- {"name":"bordered（list.vue）","type":"Boolean","default":"false","notes":"追加 wui-list--bordered。"}
- {"name":"loading（list.vue）","type":"Boolean","default":"false","notes":"为 true 时优先渲染 3 个骨架（.wui-list__loading role=status aria-live=polite），忽略 dataSource/插槽/empty。"}
- {"name":"size（list.vue）","type":"String","default":"\"default\"","notes":"非 default 时追加 wui-list--<size>；CSS 定义 small / large。"}
- {"name":"header（list.vue）","type":"[String, Object]","default":"undefined","notes":"渲染在 .wui-list__header 的 #header 插槽回退中；VNode 时 component :is，否则文本插值。"}
- {"name":"footer（list.vue）","type":"[String, Object]","default":"undefined","notes":"渲染在 .wui-list__footer 的 #footer 插槽回退中；VNode 时 component :is，否则文本插值。"}
- {"name":"split（list.vue）","type":"Boolean","default":"true","notes":"为 true 时追加 wui-list--split。"}
- {"name":"grid（list.vue）","type":"Object","default":"undefined","notes":"truthy 时追加 wui-list--grid，并设置 gridTemplateColumns: repeat(column 或 3, minmax(0,1fr)) 与 gap（数字转 px、字符串原样、缺省 16px）。"}
- {"name":"empty（list.vue）","type":"[String, Object]","default":"\"暂无数据\"","notes":"空态 .wui-list__empty（role=status）中 #empty 插槽的回退内容；VNode 时 component :is，否则文本插值。"}
- {"name":"itemLayout（list.vue）","type":"String","default":"\"horizontal\"","notes":"仅 \"vertical\" 追加 wui-list--vertical。"}
- {"name":"className（list.vue / list-item.vue）","type":"String","default":"\"\"","notes":"追加到根 div / li 类列表，与 class attr 合并。"}
- {"name":"$attrs（list.vue）","type":"原生 div 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后显式 v-bind 到根 div：id/data-*/style/onClick 透传，class 合并。"}
- {"name":"actions（list-item.vue）","type":"Array","default":"undefined","notes":"非空时渲染 ul.wui-list__item-action 及每项 li；每项 VNode 时 component :is，否则文本插值；若提供 #actions 插槽则完全替换回退内容。"}
- {"name":"extra（list-item.vue）","type":"[String, Object]","default":"undefined","notes":"truthy 时渲染 .wui-list__item-extra；#extra 插槽优先；VNode 时 component :is，否则文本插值。"}
- {"name":"meta（list-item.vue）","type":"Object","default":"undefined","notes":"形如 { avatar?, title?, description? }；字段为 VNode 时 component :is，否则文本插值；#meta 插槽完全替换；注意传 VNode 作为 meta prop 不会渲染其内容（无 avatar/title/description 字段）。"}
- {"name":"$attrs（list-item.vue）","type":"原生 li 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后显式 v-bind 到根 li：id/data-*/style/onClick 透传，class 合并。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明 emits；原生事件通过 $attrs 透传到根 div（List）或 li（ListItem）。"}

### 插槽

- {"name":"default（list.vue）","notes":"dataSource 非空数组时不使用；否则若存在则渲染 ul.wui-list__items 包裹默认插槽。"}
- {"name":"item（list.vue）","notes":"dataSource 非空时按 index 循环渲染，作用域参数 { item, index }。"}
- {"name":"header（list.vue）","notes":"覆盖 header prop 回退内容。"}
- {"name":"footer（list.vue）","notes":"覆盖 footer prop 回退内容。"}
- {"name":"empty（list.vue）","notes":"覆盖 empty prop 回退内容。"}
- {"name":"default（list-item.vue）","notes":"条目正文，渲染在 .wui-list__item-content。"}
- {"name":"meta（list-item.vue）","notes":"覆盖 meta prop 渲染，位于 .wui-list__item-meta 内。"}
- {"name":"extra（list-item.vue）","notes":"覆盖 extra prop 渲染，位于 .wui-list__item-extra 内。"}
- {"name":"actions（list-item.vue）","notes":"覆盖 actions prop 渲染，作用域参数 { actions }，位于 ul.wui-list__item-action 内。"}

### 状态契约

- List 无内部状态；rootClass computed 拼接 wui-list + bordered?--bordered + split?--split + size!==default?--<size> + grid?--grid + itemLayout===vertical?--vertical + className。
- gridStyle computed：grid.{ column: typeof number ? column : 3, gutter: typeof number ? px : gutter || "16px" }。
- 模板分支顺序：loading → dataSource 非空且 length（#item 插槽，key=index）→ $slots.default 存在（ul 包裹默认插槽）→ 空态；因此 dataSource=[] 且存在默认插槽时会回退渲染默认插槽。
- header/footer 渲染条件为 prop truthy 或对应插槽存在；empty 插槽总是可作为回退；slot 回退内 `<component :is="header" v-if="isVNode(header)" />` 与文本插值二选一。
- ListItem 无内部状态：meta 条件 v-if="meta || $slots.meta"；#meta 插槽优先，否则读取 meta.avatar/meta.title/meta.description；actions 条件 (actions && actions.length) || $slots.actions；#actions 插槽优先并传入 { actions }。
- ListItem 不定义 meta 的 VNode 直通分支（与 React renderMeta 不同）：meta prop 必须是含字段的对象。

### 组合约束

- dataSource 用法必须配合 #item 插槽返回 li/WuiListItem；静态列表可直接放默认插槽。
- ListItem 为独立 SFC，无 WuiList.Item 静态挂载；需显式导入。
- 样式文件由 list.vue 引入，若仅单独使用 list-item.vue 需自行确保 list.css 已加载。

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

- 通过 props、class/style attrs 与同名插槽定制；ListItem 支持 meta/extra/actions 插槽覆盖。
- CSS 骨架动画 wui-list-pulse 在 reduced-motion 下禁用。
- 组件未定义 --wui-list-* 局部变量。

### 禁止做法

- 不要传 renderItem 或 rowKey：Vue 版未声明这两个 props；dataSource 必须配 #item 插槽，rowKey 会落入 $attrs 成为根 div 属性。
- 不要在 dataSource 非空时只提供默认插槽：模板先命中 dataSource 分支，默认插槽不会渲染。
- 不要把 VNode 传给 meta prop 期望渲染：meta 按对象字段读取，请使用 #meta 插槽。
- 不要使用 WuiList.Item 静态属性：Vue SFC 默认导出无此挂载；请单独导入 list-item.vue。
- 不要单独使用 list-item.vue 并假设样式已加载：它不引入 list.css。

### 跨平台及环境适配

- Vue 3.5 两个 SFC 默认导出；与 React 版差异：无 renderItem/rowKey、dataSource 依赖作用域插槽、meta 为对象或插槽、header/footer/empty/actions 均支持具名插槽。
- 仓库为源码分发，按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/list.vue:1-75",
      "components/vue/list-item.vue:1-53",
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
    "scope": "E3a 批 35 条用例（React + Vue）；Vue List 覆盖 header/footer/empty 的 props 与插槽、attrs/className 合并、dataSource+#item 作用域插槽、空数组回退默认插槽、loading 优先与 grid 样式、ListItem 的 meta/extra/actions props 与 #meta/#extra/#actions 插槽及 attrs。"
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

源码：[components/vue/layout.vue](./source/components/vue/layout.vue.txt)、[components/vue/layout-header.vue](./source/components/vue/layout-header.vue.txt)、[components/vue/layout-footer.vue](./source/components/vue/layout-footer.vue.txt)、[components/vue/layout-content.vue](./source/components/vue/layout-content.vue.txt)、[components/vue/layout-sider.vue](./source/components/vue/layout-sider.vue.txt)、[components/css/layout.css](./source/components/css/layout.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 模板中搭建页面骨架与多栏结构（Header/Content/Footer 或带 Sider 的侧边栏布局）。
- 需要由父级通过 width / collapsedWidth / collapsed 控制 Sider 宽度（数值自动转 px），并透传 class/style/原生 attrs。
- 需要在 Layout 默认插槽直接放入 WuiLayoutSider 时自动添加 wui-layout--has-sider（flex-direction: row）。

### 何时不用

- 需要 Layout.Header / Layout.Sider 静态挂载时不要使用 Vue 版：5 个 SFC 各自默认导出，需分别导入。
- 不要把 LayoutSider 包在 div、子组件或 LayoutContent 中并期望自动识别 has-sider：只检查 Layout 默认插槽的直接 vnode，且其 type.name === "LayoutSider"。
- 不要期望内置折叠触发按钮：collapsed 纯受控布尔 prop，需父级自行更新。

### 所需上下文

- 5 个 SFC 均默认导出：layout.vue / layout-header.vue / layout-footer.vue / layout-content.vue / layout-sider.vue；无静态子组件挂载。
- 仅 layout.vue 引入 ../css/layout.css；header/footer/content/sider 三个 SFC 均未引入 CSS，单独使用或整组使用时需确保 layout.css 被加载（通常由 layout.vue 引入）。
- 所有 SFC 均 defineOptions({ inheritAttrs: false }) 并 v-bind="$attrs" 到根元素；Layout 根 section、Header 为 header、Footer 为 footer、Content 为 main、Sider 为 aside。
- Header/Footer/Content 各自定义 name 为 LayoutHeader/LayoutFooter/LayoutContent，Sider 定义 name 为 LayoutSider；has-sider 检测依赖 LayoutSider 组件对象的 name。
- hasSider() 每次渲染重新读取 slots.default?.()，用 child?.type?.name === "LayoutSider" 判断直接子级。

### 真实导入与路径基准

- {"syntax":"import WuiLayout from '../components/vue/layout.vue';","relativeTo":"tests","path":"components/vue/layout.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiLayoutHeader from '../components/vue/layout-header.vue';","relativeTo":"tests","path":"components/vue/layout-header.vue","exportName":"default","kind":"default-subcomponent"}
- {"syntax":"import WuiLayoutFooter from '../components/vue/layout-footer.vue';","relativeTo":"tests","path":"components/vue/layout-footer.vue","exportName":"default","kind":"default-subcomponent"}
- {"syntax":"import WuiLayoutContent from '../components/vue/layout-content.vue';","relativeTo":"tests","path":"components/vue/layout-content.vue","exportName":"default","kind":"default-subcomponent"}
- {"syntax":"import WuiLayoutSider from '../components/vue/layout-sider.vue';","relativeTo":"tests","path":"components/vue/layout-sider.vue","exportName":"default","kind":"default-subcomponent"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、useSlots 与 computed 宽度样式"}
- {"path":"components/css/layout.css","moduleSpecifier":"../css/layout.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Layout renders semantic subcomponents with attrs/style and detects direct LayoutSider slot child","minimal":true,"scenario":"最小可用：<WuiLayout><WuiLayoutHeader/><WuiLayoutContent/><WuiLayoutFooter/></WuiLayout>"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue Layout does not mark has-sider for wrapped or non-sider slot children","minimal":false,"scenario":"div 包裹 Sider 或 Sider 放在 Content 内不触发 has-sider"}
- {"path":"tests/batch-e3a-navigation.test.jsx","exportName":"Vue LayoutSider renders aside with default/custom/collapsed widths in px and style override","minimal":false,"scenario":"Sider 默认 200/80px、自定义 180px、style.width 覆盖"}

### 属性与默认值

- {"name":"className（layout.vue）","type":"String","default":"\"\"","notes":"追加到根 section 类列表，与 class attr 合并。"}
- {"name":"$attrs（layout.vue）","type":"原生 section 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后显式 v-bind 到根 section；style/id/data-*/onClick 透传，class 与 :class 合并。"}
- {"name":"className（layout-header / layout-footer / layout-content）","type":"String","default":"\"\"","notes":"与基础类 wui-layout__header / __footer / __content 合并。"}
- {"name":"style（layout-header / layout-footer / layout-content）","type":"Object","default":"{}","notes":"绑定到根元素 :style；声明为 prop，因此不会进入 $attrs。"}
- {"name":"$attrs（header/footer/content）","type":"原生 header/footer/main 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后 v-bind 到根元素；class 与类数组、style 与 style prop 合并。"}
- {"name":"width（layout-sider.vue）","type":"[String, Number]","default":"200","notes":"非 collapsed 时的宽度；number 自动转 px 字符串。"}
- {"name":"collapsedWidth（layout-sider.vue）","type":"[String, Number]","default":"80","notes":"collapsed 为 true 时的宽度；number 自动转 px 字符串。"}
- {"name":"collapsed（layout-sider.vue）","type":"Boolean","default":"false","notes":"受控折叠态，仅用于选择宽度；不写入 DOM 属性，不触发内部状态或按钮。"}
- {"name":"className / style（layout-sider.vue）","type":"String / Object","default":"\"\" / {}","notes":"className 合并到 wui-layout__sider；style 展开在 width 之后，style.width 会覆盖折叠/默认宽度。"}
- {"name":"$attrs（layout-sider.vue）","type":"原生 aside 属性与监听器","default":"未提供","notes":"inheritAttrs:false 后 v-bind 到根 aside；class 合并；style 由已声明 prop 经 siderStyle 合并（可覆盖 width）。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明 emits；原生事件通过 $attrs 透传到根元素。折叠状态由父级控制。"}

### 插槽

- {"name":"default（layout.vue）","notes":"页面结构子元素；直接放置的 WuiLayoutSider 参与 has-sider 检测。"}
- {"name":"default（header/footer/content/sider）","notes":"各自渲染默认插槽内容。"}

### 状态契约

- Layout 无内部状态；hasSider() 在每次渲染重新读取 slots.default?.()，检测 child?.type?.name === "LayoutSider"，rootClass() 拼接 wui-layout + has-sider?wui-layout--has-sider + className。
- 检测仅覆盖默认插槽的直接 VNode；被 div/Content 等包裹或非 WuiLayoutSider 组件不会命中（Vue keep-alive/transition 等包装同理不命中）。
- Sider 无内部状态；siderStyle computed = { width: typeof width === number ? `${width}px` : width, ...props.style }，width 取 collapsed ? collapsedWidth : width。
- Header/Footer/Content 无状态；仅应用 className/style 与 $attrs。
- CSS 对 .wui-layout__sider 的 width/flex-basis 过渡读取 --winery-motion-navigation-duration/easing，prefers-reduced-motion 时禁用。

### 组合约束

- 典型结构：<WuiLayout><WuiLayoutHeader/><WuiLayout><WuiLayoutSider/><WuiLayoutContent/></WuiLayout><WuiLayoutFooter/></WuiLayout>；嵌套 Layout 内可直接放 Sider。
- Sider 本身无触发按钮，常与 Button/Icon 组合由父级切换 collapsed。
- 五个 SFC 均需调用方显式导入；样式由 layout.vue 自动引入。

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

- 通过 class/style/id/data-* attrs 与 className/style props 定制各容器；Sider 宽度通过 width/collapsedWidth 控制，style.width 优先级更高。
- 切换 collapsed 时可由父级配合 Sider 的 width 过渡获得动画；组件无内置触发控件。
- 组件与 CSS 未定义 --wui-layout-* 局部变量。

### 禁止做法

- 不要使用 WuiLayout.Header / Footer / Content / Sider 静态属性：Vue 版无静态挂载，需分别导入对应 SFC。
- 不要将 Sider 包在 div、Content 或自定义组件内并期望自动添加 wui-layout--has-sider；只检测默认插槽直接子级且 type.name === "LayoutSider"。
- 不要期望 collapsed 会写入 DOM 属性或自动提供切换按钮；它是纯受控宽度开关。
- 不要在只导入 layout-sider.vue 等单独子组件时假设 layout.css 已加载：CSS 仅由 layout.vue 引入。
- 不要在 Layout 中承载业务状态；不要用 Layout 替代表单/数据展示容器。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出（5 个文件）；与 React 版差异：无 Layout.Header 静态挂载、has-sider 依据 vnode type.name、数值宽度转 px、attrs 显式 v-bind 透传、CSS 仅由 layout.vue 引入。
- 仓库为源码分发，按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/layout.vue:1-25",
      "components/vue/layout-header.vue:1-10",
      "components/vue/layout-footer.vue:1-10",
      "components/vue/layout-content.vue:1-10",
      "components/vue/layout-sider.vue:1-27",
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
    "scope": "E3a 批 35 条用例（React + Vue）；Vue Layout 覆盖 5 个语义容器（section/header/main/footer/aside）渲染、className/style/attrs 合并、直接 LayoutSider 插槽触发 has-sider、div/Content 包裹不触发、Sider 默认/自定义/折叠宽度 px 与 style 覆盖。"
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
    "has-sider 仅识别默认插槽直接子级 LayoutSider（包裹/子容器不识别），保持源码行为记录。",
    "CSS 仅由 layout.vue 引入（子组件单独使用不加载），保持源码原样。",
    "未验证真实浏览器中 flex 布局、Sider 宽度过渡与 reduced-motion 行为。"
  ]
}
```
