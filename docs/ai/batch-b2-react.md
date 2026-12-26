# WineryUI batch-b2-react AI契约

从 contracts/batch-b2-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-thinking-block"></a>
## ThinkingBlock

稳定ID：`component.thinking-block`

源码：[components/react/thinking-block.jsx](./source/components/react/thinking-block.jsx.txt)、[components/css/thinking-block.css](./source/components/css/thinking-block.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 把 Agent 的中间推理折叠起来，只在用户需要时展开原文。
- 需要展示本轮思考耗时（毫秒）并在标题上给出可读时间。

### 何时不用

- 最终回答或流式正文应放在消息正文，不应折叠隐藏。
- 需要用户确认的操作应使用 ApprovalCard，折叠块不承载审批语义。

### 所需上下文

- 按源码路径引入；根 package 为 private，没有可安装的公共包入口。
- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 thinking-block.css。

### 真实导入与路径基准

- {"syntax":"import { ThinkingBlock } from '../../components/react/thinking-block.jsx';","relativeTo":"showcase/src","path":"components/react/thinking-block.jsx","exportName":"ThinkingBlock","kind":"named"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json"}
- {"path":"components/css/thinking-block.css","moduleSpecifier":"../css/thinking-block.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"components/react/thinking-block.jsx","exportName":"ThinkingBlock","minimal":true,"scenario":"最小用法：按 props 表组合即可，无需额外依赖"}
- {"path":"tests/batch-b2-agent.test.jsx","exportName":"ThinkingBlock 相关 describe 块","minimal":true,"scenario":"可执行示例：React 与 Vue 的展开、回调参数与 DOM 结构断言"}

### 属性与默认值

- {"name":"content","type":"ReactNode","default":"undefined","notes":"思考正文；折叠时仍在 DOM 中（hidden），由宿主决定是否渲染为纯文本。"}
- {"name":"defaultExpanded","type":"boolean","default":"false","notes":"非受控初始展开状态；受控时忽略。"}
- {"name":"expanded","type":"boolean | undefined","default":"undefined","notes":"传入即受控；组件本身不修改该值。"}
- {"name":"onExpandedChange","type":"(expanded: boolean) => void","default":"undefined","notes":"用户点击标题按钮时以目标展开状态回调；不伪造 DOM change 事件。"}
- {"name":"duration","type":"number | undefined","default":"undefined","notes":"毫秒耗时；<1000 显示整数毫秒，否则一位小数秒；非有限数或负数不显示。"}
- {"name":"title","type":"string","default":"\"思考过程\"","notes":"标题按钮可见文案。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-thinking-block，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"落到外层 div；不含 size/loading/icon 等未实现能力。"}

### 事件签名

- {"name":"onExpandedChange","signature":"(expanded: boolean) => void","notes":"仅在用户点击标题按钮时调用一次，参数为展开后的目标状态。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 传入 expanded 即受控：组件只用它渲染，自身不修改，点击只通过 onExpandedChange 上报目标状态。
- 不传 expanded 时为非受控：defaultExpanded 决定初始值，内部状态随点击切换。
- 正文区域始终渲染在 DOM 中，折叠时使用 hidden 属性，不做条件卸载。
- duration 只做展示格式化：小于 1000 显示整数毫秒，否则显示一位小数秒；非法值不渲染耗时元素。

### 组合约束

- 可与 ToolCallCard、AgentTimeline 组合成一条 Agent 执行消息。
- 可放在消息正文之前，作为“先思考后回答”的分段标题。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"在 .wui-thinking-block 中用于 --wui-thinking-block-pad"}
- {"name":"--wui-thinking-block-pad","usage":"组件局部变量，定义在 .wui-thinking-block，供本组件内选择器覆盖"}
- {"name":"--wui-thinking-block-gap","usage":"组件局部变量，定义在 .wui-thinking-block，供本组件内选择器覆盖"}
- {"name":"--winery-radius-control","usage":"在 .wui-thinking-block 中用于 --wui-thinking-block-radius"}
- {"name":"--wui-thinking-block-radius","usage":"组件局部变量，定义在 .wui-thinking-block，供本组件内选择器覆盖"}
- {"name":"--winery-font-body","usage":"在 .wui-thinking-block 中用于 font-family"}
- {"name":"--winery-text-secondary","usage":"在 .wui-thinking-block 中用于 color"}
- {"name":"--winery-surface-alt","usage":"在 .wui-thinking-block__toggle 中用于 background"}
- {"name":"--winery-border","usage":"在 .wui-thinking-block__toggle 中用于 border"}
- {"name":"--winery-text-label-size","usage":"在 .wui-thinking-block__toggle 中用于 font-size"}
- {"name":"--winery-text-label-weight","usage":"在 .wui-thinking-block__toggle 中用于 font-weight"}
- {"name":"--winery-text-label-line-height","usage":"在 .wui-thinking-block__toggle 中用于 line-height"}
- {"name":"--winery-text-label-tracking","usage":"在 .wui-thinking-block__toggle 中用于 letter-spacing"}
- {"name":"--winery-motion-feedback-duration","usage":"在 .wui-thinking-block__toggle 中用于 transition"}
- {"name":"--winery-motion-feedback-easing","usage":"在 .wui-thinking-block__toggle 中用于 transition"}
- {"name":"--winery-surface","usage":"在  中用于 background"}
- {"name":"--winery-border-strong","usage":"在  中用于 border-color"}
- {"name":"--winery-focus","usage":"在  中用于 outline"}
- {"name":"--winery-text-caption-size","usage":"在 .wui-thinking-block__duration 中用于 font-size"}
- {"name":"--winery-text-caption-line-height","usage":"在 .wui-thinking-block__duration 中用于 line-height"}
- {"name":"--winery-text-caption-tracking","usage":"在 .wui-thinking-block__duration 中用于 letter-spacing"}
- {"name":"--winery-text-muted","usage":"在 .wui-thinking-block__duration 中用于 color"}
- {"name":"--winery-text-body-size","usage":"在 .wui-thinking-block__content 中用于 font-size"}
- {"name":"--winery-text-body-line-height","usage":"在 .wui-thinking-block__content 中用于 line-height"}

### 允许定制

- 可在 .wui-thinking-block 作用域覆盖 --wui-thinking-block-pad / --wui-thinking-block-gap / --wui-thinking-block-radius。
- 允许 className / style 追加，不能擦掉基础配方。

### 禁止做法

- 不要传未定义的 props（如 streaming、autoCollapse）；当前组件没有这些能力。
- 不要在折叠状态下用 dangerouslySetInnerHTML 注入思考内容。

### 跨平台及环境适配

- 仅限本契约的 React/Vue Web 路径；不依赖 motion、浏览器存储或网络。
- 真实屏幕阅读器、移动浏览器与 SSR 集成仍需宿主验证。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/thinking-block.jsx:1-68",
      "components/css/thinking-block.css:1-94"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b2-agent.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b2-agent.test.jsx",
    "scope": "本批 33 条断言全部通过：折叠块受控/非受控与 aria-expanded、工具卡 JSON 文本转义、引用面板截断与高亮、模型下拉的键盘选择/受控 value/禁用跳过/外部点击关闭、时间线折叠与 aria-current、审批卡拒绝必须填原因。本轮实际执行，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未验证折叠状态在服务端渲染下的表现（正文始终在 DOM 中）。",
    "未验证真实屏幕阅读器对 aria-controls 指向 hidden 区域的播报。"
  ],
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "本轮未执行浏览器、真实设备尺寸、辅助技术或主题验收；jsdom 单测不等于真机验证。"
  }
}
```

<a id="component-tool-call-card"></a>
## ToolCallCard

稳定ID：`component.tool-call-card`

源码：[components/react/tool-call-card.jsx](./source/components/react/tool-call-card.jsx.txt)、[components/css/tool-call-card.css](./source/components/css/tool-call-card.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 展示 Agent 一次工具调用的名称、参数、结果或错误。
- 需要按状态区分待执行、执行中、成功与失败，并允许折叠长参数。

### 何时不用

- 纯文本回答或引用来源应分别使用消息正文与 CitationList。
- 需要用户批准的交互应使用 ApprovalCard。

### 所需上下文

- 按源码路径引入；根 package 为 private，没有可安装的公共包入口。
- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 tool-call-card.css。

### 真实导入与路径基准

- {"syntax":"import { ToolCallCard } from '../../components/react/tool-call-card.jsx';","relativeTo":"showcase/src","path":"components/react/tool-call-card.jsx","exportName":"ToolCallCard","kind":"named"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json"}
- {"path":"components/css/tool-call-card.css","moduleSpecifier":"../css/tool-call-card.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"components/react/tool-call-card.jsx","exportName":"ToolCallCard","minimal":true,"scenario":"最小用法：按 props 表组合即可，无需额外依赖"}
- {"path":"tests/batch-b2-agent.test.jsx","exportName":"ToolCallCard 相关 describe 块","minimal":true,"scenario":"可执行示例：React 与 Vue 的展开、回调参数与 DOM 结构断言"}

### 属性与默认值

- {"name":"name","type":"string | undefined","default":"undefined","notes":"工具名，等宽字体显示。"}
- {"name":"args","type":"object | string | undefined","default":"undefined","notes":"调用参数；对象按 JSON.stringify(value, null, 2) 序列化，字符串原样显示。"}
- {"name":"status","type":"'pending' | 'running' | 'success' | 'error'","default":"\"pending\"","notes":"调用状态；未知取值回退 pending。"}
- {"name":"result","type":"unknown","default":"undefined","notes":"调用结果；序列化规则同 args。"}
- {"name":"error","type":"string | undefined","default":"undefined","notes":"错误文案，按错误区展示；为空则不渲染错误区。"}
- {"name":"defaultExpanded","type":"boolean","default":"false","notes":"非受控初始展开状态。"}
- {"name":"expanded","type":"boolean | undefined","default":"undefined","notes":"传入即受控；组件本身不修改该值。"}
- {"name":"onToggle","type":"(expanded: boolean) => void","default":"undefined","notes":"用户点击头部按钮时以目标展开状态回调。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-tool-call-card，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"落到外层 div。"}

### 事件签名

- {"name":"onToggle","signature":"(expanded: boolean) => void","notes":"仅在用户点击头部按钮时调用一次。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 传入 expanded 即受控，组件只用它渲染；不传时由 defaultExpanded 初始化并由内部状态切换。
- onToggle 只在用户点击头部按钮时回调一次，参数为目标展开状态。
- status 出现未知取值时回退为 pending，同时用于状态类名与状态文案。
- args/result 为字符串时按原样显示；为对象或数组时用 JSON.stringify(value, null, 2) 序列化。

### 组合约束

- 可放在 AgentTimeline 的步骤详情内，形成步骤-工具两级结构。
- 可与 CitationList 相邻展示，工具结果与来源引用分别归位。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"在 .wui-tool-call-card 中用于 --wui-tool-call-card-gap"}
- {"name":"--wui-tool-call-card-gap","usage":"组件局部变量，定义在 .wui-tool-call-card，供本组件内选择器覆盖"}
- {"name":"--wui-tool-call-card-pad","usage":"组件局部变量，定义在 .wui-tool-call-card，供本组件内选择器覆盖"}
- {"name":"--winery-radius-card","usage":"在 .wui-tool-call-card 中用于 --wui-tool-call-card-radius"}
- {"name":"--wui-tool-call-card-radius","usage":"组件局部变量，定义在 .wui-tool-call-card，供本组件内选择器覆盖"}
- {"name":"--wui-tool-call-card-mono-family","usage":"组件局部变量，定义在 .wui-tool-call-card，供本组件内选择器覆盖"}
- {"name":"--winery-surface","usage":"在 .wui-tool-call-card 中用于 background"}
- {"name":"--winery-border","usage":"在 .wui-tool-call-card 中用于 border"}
- {"name":"--winery-font-body","usage":"在 .wui-tool-call-card 中用于 font-family"}
- {"name":"--winery-text-secondary","usage":"在 .wui-tool-call-card 中用于 color"}
- {"name":"--winery-text-body-size","usage":"在 .wui-tool-call-card__toggle 中用于 font-size"}
- {"name":"--winery-text-body-line-height","usage":"在 .wui-tool-call-card__toggle 中用于 line-height"}
- {"name":"--winery-text","usage":"在 .wui-tool-call-card__toggle 中用于 color"}
- {"name":"--winery-focus","usage":"在  中用于 outline"}
- {"name":"--winery-text-label-weight","usage":"在 .wui-tool-call-card__name 中用于 font-weight"}
- {"name":"--winery-text-caption-size","usage":"在 .wui-tool-call-card__status 中用于 font-size"}
- {"name":"--winery-text-caption-line-height","usage":"在 .wui-tool-call-card__status 中用于 line-height"}
- {"name":"--winery-text-caption-tracking","usage":"在 .wui-tool-call-card__status 中用于 letter-spacing"}
- {"name":"--winery-text-muted","usage":"在 .wui-tool-call-card__status 中用于 color"}
- {"name":"--winery-radius-control","usage":"在 .wui-tool-call-card__dot 中用于 border-radius"}
- {"name":"--winery-motion-feedback-duration","usage":"在 .wui-tool-call-card__caret 中用于 transition"}
- {"name":"--winery-motion-feedback-easing","usage":"在 .wui-tool-call-card__caret 中用于 transition"}
- {"name":"--winery-surface-alt","usage":"在 .wui-tool-call-card__code 中用于 background"}
- {"name":"--winery-danger","usage":"在 .wui-tool-call-card__error 中用于 border"}

### 允许定制

- 可在 .wui-tool-call-card 作用域覆盖 --wui-tool-call-card-pad / --wui-tool-call-card-gap / --wui-tool-call-card-radius。
- 等宽字体通过 --wui-tool-call-card-mono-family 提供，缺省回退到 --winery-font-body。

### 禁止做法

- 不要使用 dangerouslySetInnerHTML 或 v-html 渲染 args/result；组件已按文本节点输出。
- 不要传未实现的 props（如 retry、toolIcon、streaming）；当前组件没有这些能力。

### 跨平台及环境适配

- 参数与结果由宿主提供；组件不执行工具、不轮询状态、不做重试。
- JSON 序列化失败时回退到 String(value)，不会抛出。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/tool-call-card.jsx:1-111",
      "components/css/tool-call-card.css:1-145"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b2-agent.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b2-agent.test.jsx",
    "scope": "本批 33 条断言全部通过：折叠块受控/非受控与 aria-expanded、工具卡 JSON 文本转义、引用面板截断与高亮、模型下拉的键盘选择/受控 value/禁用跳过/外部点击关闭、时间线折叠与 aria-current、审批卡拒绝必须填原因。本轮实际执行，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未验证超长参数下的滚动与换行在窄屏的真实表现。",
    "未验证工具名含控制字符时的排版表现。"
  ],
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "本轮未执行浏览器、真实设备尺寸、辅助技术或主题验收；jsdom 单测不等于真机验证。"
  }
}
```

<a id="component-citation-list"></a>
## CitationList

稳定ID：`component.citation-list`

源码：[components/react/citation-list.jsx](./source/components/react/citation-list.jsx.txt)、[components/css/citation-list.css](./source/components/css/citation-list.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 展示回答所引用的来源条目，并允许用户点击定位到具体来源。
- 需要在来源标题与摘要中标出命中词。

### 何时不用

- 工具调用过程应使用 ToolCallCard，引用面板不承载调用状态。
- 只需要纯文本链接列表时无需本组件。

### 所需上下文

- 按源码路径引入；根 package 为 private，没有可安装的公共包入口。
- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 citation-list.css。

### 真实导入与路径基准

- {"syntax":"import { CitationList } from '../../components/react/citation-list.jsx';","relativeTo":"showcase/src","path":"components/react/citation-list.jsx","exportName":"CitationList","kind":"named"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json"}
- {"path":"components/css/citation-list.css","moduleSpecifier":"../css/citation-list.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"components/react/citation-list.jsx","exportName":"CitationList","minimal":true,"scenario":"最小用法：按 props 表组合即可，无需额外依赖"}
- {"path":"tests/batch-b2-agent.test.jsx","exportName":"CitationList 相关 describe 块","minimal":true,"scenario":"可执行示例：React 与 Vue 的展开、回调参数与 DOM 结构断言"}

### 属性与默认值

- {"name":"citations","type":"Array<{ index?: number, title?: string, url?: string, snippet?: string, source?: string }>","default":"[]","notes":"来源列表；index 缺省时按 1 起的序号显示，key 退化为数组下标。"}
- {"name":"activeIndex","type":"number | undefined","default":"undefined","notes":"受控高亮下标，取自原数组位置；未提供时不高亮任何条目。"}
- {"name":"onSelect","type":"(citation: object, index: number) => void","default":"undefined","notes":"点击来源条目时回调，index 为原数组下标。"}
- {"name":"highlightText","type":"string","default":"\"\"","notes":"命中词；大小写不敏感，为空时不拆分文本。"}
- {"name":"maxVisible","type":"number","default":"3","notes":"默认展示条数；小于等于 0 或非有限值时展示全部。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-citation-list，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"落到外层 div。"}

### 事件签名

- {"name":"onSelect","signature":"(citation: object, index: number) => void","notes":"仅在用户点击来源条目时调用；不伪造 DOM 事件。"}

### 插槽

无；不暗示额外API。

### 状态契约

- activeIndex 是受控高亮下标，组件不维护高亮状态；index 取自原数组位置。
- maxVisible 限制默认展示条数；超出的条目由内部“显示更多”按钮一次性展开，展开状态不对外暴露。
- highlightText 大小写不敏感，命中片段拆成独立文本节点并包在 mark.wui-citation-list__highlight 中，不产生原始 HTML。
- citations 为空时渲染 .wui-citation-list__empty 空状态。

### 组合约束

- 可放在消息正文下方作为来源区，配合 activeIndex 与宿主滚动定位。
- 可与 ToolCallCard 的结果区并列，分别说明“做了什么”和“依据什么”。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"在 .wui-citation-list 中用于 --wui-citation-list-gap"}
- {"name":"--wui-citation-list-gap","usage":"组件局部变量，定义在 .wui-citation-list，供本组件内选择器覆盖"}
- {"name":"--wui-citation-list-pad","usage":"组件局部变量，定义在 .wui-citation-list，供本组件内选择器覆盖"}
- {"name":"--winery-font-body","usage":"在 .wui-citation-list 中用于 font-family"}
- {"name":"--winery-text-secondary","usage":"在 .wui-citation-list 中用于 color"}
- {"name":"--winery-surface","usage":"在 .wui-citation-list__item 中用于 background"}
- {"name":"--winery-border","usage":"在 .wui-citation-list__item 中用于 border"}
- {"name":"--winery-radius-control","usage":"在 .wui-citation-list__item 中用于 border-radius"}
- {"name":"--winery-accent","usage":"在 .wui-citation-list__item--active 中用于 border-color"}
- {"name":"--winery-text-body-size","usage":"在 .wui-citation-list__button 中用于 font-size"}
- {"name":"--winery-focus","usage":"在  中用于 outline"}
- {"name":"--winery-border-strong","usage":"在 .wui-citation-list__index 中用于 border"}
- {"name":"--winery-text-caption-size","usage":"在 .wui-citation-list__index 中用于 font-size"}
- {"name":"--winery-text-caption-line-height","usage":"在 .wui-citation-list__index 中用于 line-height"}
- {"name":"--winery-text-muted","usage":"在 .wui-citation-list__index 中用于 color"}
- {"name":"--winery-text-label-weight","usage":"在 .wui-citation-list__title 中用于 font-weight"}
- {"name":"--winery-text-body-line-height","usage":"在 .wui-citation-list__title 中用于 line-height"}
- {"name":"--winery-text","usage":"在 .wui-citation-list__title 中用于 color"}
- {"name":"--winery-surface-alt","usage":"在 .wui-citation-list__highlight 中用于 background"}
- {"name":"--winery-text-caption-tracking","usage":"在 .wui-citation-list__more 中用于 letter-spacing"}
- {"name":"--winery-layout-card-padding","usage":"在 .wui-citation-list__empty 中用于 padding"}

### 允许定制

- 可在 .wui-citation-list 作用域覆盖 --wui-citation-list-pad / --wui-citation-list-gap。
- 允许 className / style 追加，不能擦掉基础配方。

### 禁止做法

- 不要用 v-html / dangerouslySetInnerHTML 渲染命中片段。
- 不要传未实现的 props（如 onOpen、groupBy）；当前组件没有这些能力。

### 跨平台及环境适配

- url 与 source 只作为文本展示：整条来源是一个 button，避免嵌套可交互元素。
- 打开外部链接由宿主处理，组件不提供导航行为。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/citation-list.jsx:1-117",
      "components/css/citation-list.css:1-157"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b2-agent.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b2-agent.test.jsx",
    "scope": "本批 33 条断言全部通过：折叠块受控/非受控与 aria-expanded、工具卡 JSON 文本转义、引用面板截断与高亮、模型下拉的键盘选择/受控 value/禁用跳过/外部点击关闭、时间线折叠与 aria-current、审批卡拒绝必须填原因。本轮实际执行，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未验证真实来源在窄屏下的换行与 URL 溢出表现。",
    "未验证命中词包含正则元字符时的实际渲染（本组件已转义后按字面量匹配）。"
  ],
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "本轮未执行浏览器、真实设备尺寸、辅助技术或主题验收；jsdom 单测不等于真机验证。"
  }
}
```

<a id="component-model-selector"></a>
## ModelSelector

稳定ID：`component.model-selector`

源码：[components/react/model-selector.jsx](./source/components/react/model-selector.jsx.txt)、[components/css/model-selector.css](./source/components/css/model-selector.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 让用户在多个模型之间切换，且需要键盘可用的下拉。
- 模型数量多、需要按名称或描述过滤时开启 searchable。

### 何时不用

- 单选固定值用原生 select 或 Radio 组更简单。
- 需要多选模型时应另选组件，本组件只支持单选。

### 所需上下文

- 按源码路径引入；根 package 为 private，没有可安装的公共包入口。
- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 model-selector.css。

### 真实导入与路径基准

- {"syntax":"import { ModelSelector } from '../../components/react/model-selector.jsx';","relativeTo":"showcase/src","path":"components/react/model-selector.jsx","exportName":"ModelSelector","kind":"named"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json"}
- {"path":"components/css/model-selector.css","moduleSpecifier":"../css/model-selector.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"components/react/model-selector.jsx","exportName":"ModelSelector","minimal":true,"scenario":"最小用法：按 props 表组合即可，无需额外依赖"}
- {"path":"tests/batch-b2-agent.test.jsx","exportName":"ModelSelector 相关 describe 块","minimal":true,"scenario":"可执行示例：React 与 Vue 的展开、回调参数与 DOM 结构断言"}

### 属性与默认值

- {"name":"models","type":"Array<{ id: string, name: string, description?: string, disabled?: boolean, badge?: string }>","default":"[]","notes":"候选项；id 用于选中判定与过滤，name 为显示名。"}
- {"name":"value","type":"string | undefined","default":"undefined","notes":"受控选中值（model.id）；传入即受控。"}
- {"name":"defaultValue","type":"string | undefined","default":"undefined","notes":"非受控初始选中值。"}
- {"name":"onChange","type":"(model: object, index: number) => void","default":"undefined","notes":"选中时调用一次，index 为原始 models 下标。"}
- {"name":"placeholder","type":"string","default":"\"选择模型\"","notes":"未选中时触发按钮显示的占位文案。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用触发按钮；下拉不会打开。"}
- {"name":"searchable","type":"boolean","default":"false","notes":"为真时打开后在列表上方显示过滤输入。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-model-selector，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"落到外层 div。"}

### 事件签名

- {"name":"onChange","signature":"(model: object, index: number) => void","notes":"选中模型时调用一次；不伪造 DOM change 事件。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 传入 value 即受控，组件只回读它；不传时用 defaultValue 初始化并由内部状态维护。
- onChange(model, index) 在选中模型时调用一次，index 是原始 models 数组下标（过滤后仍指向原数组）。
- 下拉开合状态与过滤词是组件内部状态，不对外暴露。
- disabled 为 true 时触发按钮禁用，下拉不会打开；模型条目 disabled 时不可选中也不可被键盘激活。
- 键盘移动会跳过被禁用的条目并在列表末尾回绕到开头。

### 组合约束

- 可放在对话输入区的工具条，用于切换本轮使用的模型。
- 可与 AgentTimeline 组合，切换模型后清空当前执行步骤。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"在 .wui-model-selector 中用于 --wui-model-selector-gap"}
- {"name":"--wui-model-selector-gap","usage":"组件局部变量，定义在 .wui-model-selector，供本组件内选择器覆盖"}
- {"name":"--wui-model-selector-pad","usage":"组件局部变量，定义在 .wui-model-selector，供本组件内选择器覆盖"}
- {"name":"--winery-font-body","usage":"在 .wui-model-selector 中用于 font-family"}
- {"name":"--winery-surface","usage":"在 .wui-model-selector__trigger 中用于 background"}
- {"name":"--winery-border-strong","usage":"在 .wui-model-selector__trigger 中用于 border"}
- {"name":"--winery-radius-control","usage":"在 .wui-model-selector__trigger 中用于 border-radius"}
- {"name":"--winery-text-body-size","usage":"在 .wui-model-selector__trigger 中用于 font-size"}
- {"name":"--winery-text-body-line-height","usage":"在 .wui-model-selector__trigger 中用于 line-height"}
- {"name":"--winery-text","usage":"在 .wui-model-selector__trigger 中用于 color"}
- {"name":"--winery-accent","usage":"在  中用于 border-color"}
- {"name":"--winery-focus","usage":"在  中用于 outline"}
- {"name":"--winery-text-muted","usage":"在  中用于 color"}
- {"name":"--winery-surface-alt","usage":"在  中用于 background"}
- {"name":"--winery-motion-feedback-duration","usage":"在 .wui-model-selector__caret 中用于 transition"}
- {"name":"--winery-motion-feedback-easing","usage":"在 .wui-model-selector__caret 中用于 transition"}
- {"name":"--winery-radius-input","usage":"在 .wui-model-selector__search 中用于 border-radius"}
- {"name":"--winery-radius-card","usage":"在 .wui-model-selector__menu 中用于 border-radius"}
- {"name":"--winery-shadow-overlay","usage":"在 .wui-model-selector__menu 中用于 box-shadow"}
- {"name":"--winery-text-label-weight","usage":"在 .wui-model-selector__option-name 中用于 font-weight"}
- {"name":"--winery-text-caption-size","usage":"在 .wui-model-selector__option-badge 中用于 font-size"}
- {"name":"--winery-text-caption-line-height","usage":"在 .wui-model-selector__option-badge 中用于 line-height"}
- {"name":"--winery-text-caption-tracking","usage":"在 .wui-model-selector__option-badge 中用于 letter-spacing"}

### 允许定制

- 可在 .wui-model-selector 作用域覆盖 --wui-model-selector-pad / --wui-model-selector-gap。
- 允许 className / style 追加，不能擦掉基础配方。

### 禁止做法

- 不要使用已有的 components/react/select.jsx 或 components/vue/select.vue 代替本组件：两者 API 不同（options/value 与 models/value）。
- 不要引入第三方下拉库；本组件自带列表实现。

### 跨平台及环境适配

- 下拉为绝对定位浮层，父容器需要可用的定位上下文与足够层级。
- searchable 时过滤输入在打开后获得焦点；宿主可改用 $attrs 覆盖其它原生属性。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/model-selector.jsx:1-265",
      "components/css/model-selector.css:1-175"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b2-agent.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b2-agent.test.jsx",
    "scope": "本批 33 条断言全部通过：折叠块受控/非受控与 aria-expanded、工具卡 JSON 文本转义、引用面板截断与高亮、模型下拉的键盘选择/受控 value/禁用跳过/外部点击关闭、时间线折叠与 aria-current、审批卡拒绝必须填原因。本轮实际执行，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未验证浮层在容器裁剪（overflow:hidden）场景下的定位表现。",
    "未验证真实浏览器的 aria-activedescendant 播报顺序。"
  ],
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "本轮未执行浏览器、真实设备尺寸、辅助技术或主题验收；jsdom 单测不等于真机验证。"
  }
}
```

<a id="component-agent-timeline"></a>
## AgentTimeline

稳定ID：`component.agent-timeline`

源码：[components/react/agent-timeline.jsx](./source/components/react/agent-timeline.jsx.txt)、[components/css/agent-timeline.css](./source/components/css/agent-timeline.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 按顺序展示 Agent 的执行步骤、状态与耗时。
- 步骤有补充说明时，希望默认折叠以保持信息密度。

### 何时不用

- 单次工具调用的细节应使用 ToolCallCard。
- 纯步骤导航（可点击跳转）应使用既有 Steps/Timeline 组件。

### 所需上下文

- 按源码路径引入；根 package 为 private，没有可安装的公共包入口。
- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 agent-timeline.css。

### 真实导入与路径基准

- {"syntax":"import { AgentTimeline } from '../../components/react/agent-timeline.jsx';","relativeTo":"showcase/src","path":"components/react/agent-timeline.jsx","exportName":"AgentTimeline","kind":"named"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json"}
- {"path":"components/css/agent-timeline.css","moduleSpecifier":"../css/agent-timeline.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"components/react/agent-timeline.jsx","exportName":"AgentTimeline","minimal":true,"scenario":"最小用法：按 props 表组合即可，无需额外依赖"}
- {"path":"tests/batch-b2-agent.test.jsx","exportName":"AgentTimeline 相关 describe 块","minimal":true,"scenario":"可执行示例：React 与 Vue 的展开、回调参数与 DOM 结构断言"}

### 属性与默认值

- {"name":"steps","type":"Array<{ id: string | number, title: string, status?: 'pending' | 'running' | 'done' | 'failed' | 'skipped', duration?: number, detail?: string }>","default":"[]","notes":"步骤数据；id 用作 React key 与展开状态标识。"}
- {"name":"activeId","type":"string | number | undefined","default":"undefined","notes":"受控高亮步骤，与 step.id 做字符串比较。"}
- {"name":"onStepClick","type":"(step: object, index: number) => void","default":"undefined","notes":"提供时标题渲染为 button 并在点击时回调；未提供时标题为静态文本。"}
- {"name":"collapsible","type":"boolean","default":"false","notes":"为真时详情可折叠，展开状态由组件内部维护。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-agent-timeline，不替换基础类。"}
- {"name":"...rest","type":"其余原生 ol 属性与 React DOM 事件","default":"未提供","notes":"落到外层 ol。"}

### 事件签名

- {"name":"onStepClick","signature":"(step: object, index: number) => void","notes":"仅在用户点击步骤标题时调用一次。"}

### 插槽

无；不暗示额外API。

### 状态契约

- activeId 是受控高亮（与 step.id 做字符串比较），组件不维护高亮状态。
- collapsible 为真时每个步骤的详情展开状态由组件内部维护，可同时展开多个步骤；为假时详情始终显示。
- 未传 onStepClick 时标题渲染为静态文本，不绑定点击行为。
- status 出现未知取值时回退为 pending；duration 的格式化规则与 ThinkingBlock 一致。

### 组合约束

- 可作为一次 Agent 运行的骨架，步骤详情内嵌 ToolCallCard。
- 可与 ApprovalCard 组合，把待审批步骤落到时间线末端。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"在 .wui-agent-timeline 中用于 --wui-agent-timeline-gap"}
- {"name":"--wui-agent-timeline-gap","usage":"组件局部变量，定义在 .wui-agent-timeline，供本组件内选择器覆盖"}
- {"name":"--wui-agent-timeline-pad","usage":"组件局部变量，定义在 .wui-agent-timeline，供本组件内选择器覆盖"}
- {"name":"--winery-font-body","usage":"在 .wui-agent-timeline 中用于 font-family"}
- {"name":"--winery-text-secondary","usage":"在 .wui-agent-timeline 中用于 color"}
- {"name":"--winery-radius-control","usage":"在 .wui-agent-timeline__marker 中用于 border-radius"}
- {"name":"--winery-border-strong","usage":"在 .wui-agent-timeline__marker 中用于 border"}
- {"name":"--winery-surface","usage":"在 .wui-agent-timeline__marker 中用于 background"}
- {"name":"--winery-border","usage":"在  中用于 background"}
- {"name":"--winery-accent","usage":"在 .wui-agent-timeline__marker--running 中用于 border-color"}
- {"name":"--winery-success","usage":"在 .wui-agent-timeline__marker--done 中用于 border-color"}
- {"name":"--winery-danger","usage":"在 .wui-agent-timeline__marker--failed 中用于 border-color"}
- {"name":"--winery-surface-alt","usage":"在 .wui-agent-timeline__marker--skipped 中用于 background"}
- {"name":"--winery-text-body-size","usage":"在 .wui-agent-timeline__title 中用于 font-size"}
- {"name":"--winery-text-label-weight","usage":"在 .wui-agent-timeline__title 中用于 font-weight"}
- {"name":"--winery-text-body-line-height","usage":"在 .wui-agent-timeline__title 中用于 line-height"}
- {"name":"--winery-text","usage":"在 .wui-agent-timeline__title 中用于 color"}
- {"name":"--winery-focus","usage":"在  中用于 outline"}
- {"name":"--winery-text-caption-size","usage":"在 .wui-agent-timeline__duration 中用于 font-size"}
- {"name":"--winery-text-caption-line-height","usage":"在 .wui-agent-timeline__duration 中用于 line-height"}
- {"name":"--winery-text-muted","usage":"在 .wui-agent-timeline__duration 中用于 color"}
- {"name":"--winery-text-caption-tracking","usage":"在 .wui-agent-timeline__status 中用于 letter-spacing"}

### 允许定制

- 可在 .wui-agent-timeline 作用域覆盖 --wui-agent-timeline-pad / --wui-agent-timeline-gap。
- 允许 className / style 追加，不能擦掉基础配方。

### 禁止做法

- 不要把步骤的完成状态写死在组件里；状态由 steps 数据决定。
- 不要传未实现的 props（如 orientation、realtime）；当前组件只有纵向布局。

### 跨平台及环境适配

- 时间线为纵向列表；步骤数量很多时由宿主决定是否分页或截断。
- 连接线用 ::after 绘制，最后一个步骤没有连接线。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/agent-timeline.jsx:1-128",
      "components/css/agent-timeline.css:1-162"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b2-agent.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b2-agent.test.jsx",
    "scope": "本批 33 条断言全部通过：折叠块受控/非受控与 aria-expanded、工具卡 JSON 文本转义、引用面板截断与高亮、模型下拉的键盘选择/受控 value/禁用跳过/外部点击关闭、时间线折叠与 aria-current、审批卡拒绝必须填原因。本轮实际执行，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未验证大量步骤下的滚动性能与连接线对齐。",
    "未验证屏幕阅读器对 aria-current=step 的播报。"
  ],
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "本轮未执行浏览器、真实设备尺寸、辅助技术或主题验收；jsdom 单测不等于真机验证。"
  }
}
```

<a id="component-approval-card"></a>
## ApprovalCard

稳定ID：`component.approval-card`

源码：[components/react/approval-card.jsx](./source/components/react/approval-card.jsx.txt)、[components/css/approval-card.css](./source/components/css/approval-card.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Agent 需要用户批准或拒绝一次操作时。
- 拒绝必须附带原因，便于宿主记录与审计。

### 何时不用

- 仅展示信息不需要动作时用普通卡片或 Alert。
- 工具调用过程与参数应使用 ToolCallCard。

### 所需上下文

- 按源码路径引入；根 package 为 private，没有可安装的公共包入口。
- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 approval-card.css。

### 真实导入与路径基准

- {"syntax":"import { ApprovalCard } from '../../components/react/approval-card.jsx';","relativeTo":"showcase/src","path":"components/react/approval-card.jsx","exportName":"ApprovalCard","kind":"named"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json"}
- {"path":"components/css/approval-card.css","moduleSpecifier":"../css/approval-card.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"components/react/approval-card.jsx","exportName":"ApprovalCard","minimal":true,"scenario":"最小用法：按 props 表组合即可，无需额外依赖"}
- {"path":"tests/batch-b2-agent.test.jsx","exportName":"ApprovalCard 相关 describe 块","minimal":true,"scenario":"可执行示例：React 与 Vue 的展开、回调参数与 DOM 结构断言"}

### 属性与默认值

- {"name":"title","type":"string","default":"\"需要你的确认\"","notes":"卡片标题。"}
- {"name":"description","type":"string","default":"\"\"","notes":"补充说明；为空时不渲染说明段。"}
- {"name":"onApprove","type":"(reason: string) => void","default":"undefined","notes":"点击批准时回调，参数是去除首尾空白后的原因文本。"}
- {"name":"onReject","type":"(reason: string) => void","default":"undefined","notes":"点击拒绝时回调；requireReason 为真且原因为空时不会调用。"}
- {"name":"requireReason","type":"boolean","default":"false","notes":"为真时拒绝必须填写原因，否则拒绝按钮禁用。"}
- {"name":"onReasonChange","type":"(reason: string) => void","default":"undefined","notes":"输入时回调原始文本。"}
- {"name":"status","type":"'pending' | 'approved' | 'rejected'","default":"\"pending\"","notes":"受控终态；未知取值回退 pending。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用输入与全部动作按钮。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-approval-card，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"落到外层 div。"}

### 事件签名

- {"name":"onApprove","signature":"(reason: string) => void","notes":"仅在点击批准时调用一次。"}
- {"name":"onReject","signature":"(reason: string) => void","notes":"仅在点击拒绝且满足 requireReason 约束时调用一次。"}
- {"name":"onReasonChange","signature":"(reason: string) => void","notes":"输入时调用。"}

### 插槽

无；不暗示额外API。

### 状态契约

- status 为受控终态：pending 显示输入与动作，approved/rejected 只显示终态文案且不再渲染动作区。
- requireReason 为真时，原因为空则拒绝按钮禁用，点击也不会触发 onReject。
- onApprove(reason) / onReject(reason) 收到去除首尾空白后的原因文本。
- onReasonChange(reason) 跟随输入回调原始文本（含首尾空白）。
- disabled 为 true 时输入框与两个动作按钮全部禁用；原因文本由组件内部维护，不对外暴露初值。

### 组合约束

- 可放在 AgentTimeline 末端，表示等待人工接管的最后一步。
- 可与 ToolCallCard 组合，先展示将要执行的工具调用，再请求批准。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"在 .wui-approval-card 中用于 --wui-approval-card-gap"}
- {"name":"--wui-approval-card-gap","usage":"组件局部变量，定义在 .wui-approval-card，供本组件内选择器覆盖"}
- {"name":"--wui-approval-card-pad","usage":"组件局部变量，定义在 .wui-approval-card，供本组件内选择器覆盖"}
- {"name":"--winery-surface","usage":"在 .wui-approval-card 中用于 background"}
- {"name":"--winery-border-strong","usage":"在 .wui-approval-card 中用于 border"}
- {"name":"--winery-radius-card","usage":"在 .wui-approval-card 中用于 border-radius"}
- {"name":"--winery-font-body","usage":"在 .wui-approval-card 中用于 font-family"}
- {"name":"--winery-text-secondary","usage":"在 .wui-approval-card 中用于 color"}
- {"name":"--winery-success","usage":"在 .wui-approval-card--approved 中用于 border-color"}
- {"name":"--winery-danger","usage":"在 .wui-approval-card--rejected 中用于 border-color"}
- {"name":"--winery-text-heading-size","usage":"在 .wui-approval-card__title 中用于 font-size"}
- {"name":"--winery-text-heading-weight","usage":"在 .wui-approval-card__title 中用于 font-weight"}
- {"name":"--winery-text-heading-line-height","usage":"在 .wui-approval-card__title 中用于 line-height"}
- {"name":"--winery-text-heading-tracking","usage":"在 .wui-approval-card__title 中用于 letter-spacing"}
- {"name":"--winery-text","usage":"在 .wui-approval-card__title 中用于 color"}
- {"name":"--winery-text-body-size","usage":"在 .wui-approval-card__description 中用于 font-size"}
- {"name":"--winery-text-body-line-height","usage":"在 .wui-approval-card__description 中用于 line-height"}
- {"name":"--winery-text-caption-size","usage":"在 .wui-approval-card__reason-label 中用于 font-size"}
- {"name":"--winery-text-caption-line-height","usage":"在 .wui-approval-card__reason-label 中用于 line-height"}
- {"name":"--winery-text-caption-tracking","usage":"在 .wui-approval-card__reason-label 中用于 letter-spacing"}
- {"name":"--winery-text-muted","usage":"在 .wui-approval-card__reason-label 中用于 color"}
- {"name":"--winery-bg","usage":"在 .wui-approval-card__textarea 中用于 background"}
- {"name":"--winery-radius-input","usage":"在 .wui-approval-card__textarea 中用于 border-radius"}
- {"name":"--winery-focus","usage":"在  中用于 outline"}
- {"name":"--winery-surface-alt","usage":"在  中用于 background"}
- {"name":"--winery-radius-control","usage":"在 .wui-approval-card__button 中用于 border-radius"}
- {"name":"--winery-text-body-lg-size","usage":"在 .wui-approval-card__button 中用于 font-size"}
- {"name":"--winery-text-label-weight","usage":"在 .wui-approval-card__button 中用于 font-weight"}
- {"name":"--winery-text-body-lg-line-height","usage":"在 .wui-approval-card__button 中用于 line-height"}
- {"name":"--winery-text-body-lg-tracking","usage":"在 .wui-approval-card__button 中用于 letter-spacing"}
- {"name":"--winery-accent","usage":"在 .wui-approval-card__button--approve 中用于 background"}
- {"name":"--winery-accent-contrast","usage":"在 .wui-approval-card__button--approve 中用于 color"}

### 允许定制

- 可在 .wui-approval-card 作用域覆盖 --wui-approval-card-pad / --wui-approval-card-gap。
- 允许 className / style 追加，不能擦掉基础配方。

### 禁止做法

- 不要在组件外伪造 approve/reject 事件；组件只在真实点击时回调。
- 不要传未实现的 props（如 timeout、autoReject）；当前组件没有这些能力。

### 跨平台及环境适配

- 组件不执行任何被审批的动作，只上报决定；宿主负责真正执行或取消。
- 终态下原因以纯文本回显，便于审批留痕。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/approval-card.jsx:1-116",
      "components/css/approval-card.css:1-139"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b2-agent.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b2-agent.test.jsx",
    "scope": "本批 33 条断言全部通过：折叠块受控/非受控与 aria-expanded、工具卡 JSON 文本转义、引用面板截断与高亮、模型下拉的键盘选择/受控 value/禁用跳过/外部点击关闭、时间线折叠与 aria-current、审批卡拒绝必须填原因。本轮实际执行，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未验证终态切换时未受控原因文本的持久化（终态会回显原因，但组件不会把终态写回内部状态）。",
    "未验证多行原因输入在真实浏览器中的自适应高度表现。"
  ],
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "本轮未执行浏览器、真实设备尺寸、辅助技术或主题验收；jsdom 单测不等于真机验证。"
  }
}
```
