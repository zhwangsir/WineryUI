# WineryUI batch-e3b-vue AI契约

从 contracts/batch-e3b-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-autocomplete"></a>
## AutoComplete

稳定ID：`component.autocomplete`

源码：[components/vue/autocomplete.vue](./source/components/vue/autocomplete.vue.txt)、[components/css/autocomplete.css](./source/components/css/autocomplete.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中实现输入建议/联想（WuiAutoComplete + v-model）。
- 需要 defaultValue 非受控起步、filterOption 布尔/函数过滤、键盘 ↑↓/Home/End/Enter/Esc 操作。
- 需要把 data-*、aria-label、name 等 attrs 透传到 input，同时用 open 受控展开态。

### 何时不用

- 需要固定选项选择时改用 Select 组件；AutoComplete 允许任意输入文本。
- 希望 open 受控时还能收到用户请求打开的更新事件时不要依赖：源码 defineEmits 仅 update:modelValue/change/select，没有 update:open/onOpenChange。
- 希望把普通 class 属性应用到根 div 时注意：inheritAttrs:false 且 v-bind="$attrs" 在 input 上，class 属性落到 input 并与 wui-autocomplete__input 合并；根 div 只接收 className/style。
- 需要自定义选项渲染或虚拟滚动时不要使用：选项只做文本插值，全量渲染。
- 需要失焦立即关闭时不要依赖：blur 后延迟 150ms 才关闭。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/autocomplete.css。
- 默认导出 SFC：import WuiAutoComplete from '../components/vue/autocomplete.vue'；defineOptions({ inheritAttrs: false })。
- props.options 默认 []；modelValue 默认 undefined（未传即非受控，使用 defaultValue）；open 默认 undefined（三态）；style/className 声明为 props 并作用于根 div。
- v-bind="$attrs" 绑定在 <input> 上：class、data-*、aria-*、原生监听落 input；id 是声明 prop 单独落 input。
- aria：input role=combobox、aria-haspopup=listbox、aria-autocomplete=list、aria-controls=listboxId、aria-activedescendant；listbox id 由 useId 生成；listbox 固定 role=listbox、aria-label=placeholder。

### 真实导入与路径基准

- {"syntax":"import WuiAutoComplete from '../components/vue/autocomplete.vue';","relativeTo":"tests","path":"components/vue/autocomplete.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、computed/watch/useId/onBeforeUnmount"}
- {"path":"components/css/autocomplete.css","moduleSpecifier":"../css/autocomplete.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue AutoComplete renders combobox, emits update:modelValue/change/select and selects via option mousedown","minimal":true,"scenario":"最小可用：WuiAutoComplete options=[\"Apple\", { value: \"banana\", label: \"Banana\" }] 聚焦/输入/点选"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue AutoComplete puts attrs on input, keeps controlled open closed, and renders loading/empty states","minimal":false,"scenario":"attrs/class 落 input、style/className 落根、受控 open 不回写、disabled/loading/空状态"}

### 属性与默认值

- {"name":"options","type":"Array<string | { value: string, label?: string, disabled?: boolean }>","default":"() => []","notes":"字符串归一化为 {value, label}；对象需 value；模板插值显示 label ?? value。"}
- {"name":"modelValue","type":"String","default":"undefined","notes":"v-model 受控值；未传时使用内部 innerValue（defaultValue 起步）。"}
- {"name":"defaultValue","type":"String","default":"\"\"","notes":"非受控初始文本。"}
- {"name":"placeholder","type":"String","default":"undefined","notes":"传 input.placeholder 与 listbox aria-label。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"传 input.disabled。"}
- {"name":"loading","type":"Boolean","default":"false","notes":"为 true 时 listbox 渲染 li.wui-autocomplete__empty「加载中…」，优先于 options。"}
- {"name":"filterOption","type":"[Boolean, Function]","default":"true","notes":"true 按 label/value 小写包含；false 全显；函数入参 (inputValue, option)。"}
- {"name":"open","type":"Boolean","default":"undefined","notes":"受控展开态；source 定义为 { type: Boolean, default: undefined } 以保留未传时的非受控行为；无 update:open 事件。"}
- {"name":"defaultOpen","type":"Boolean","default":"false","notes":"非受控初始展开态。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 wui-autocomplete 拼接后落根 div。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"作为 prop 绑定根 div :style；不落 input。"}
- {"name":"id","type":"String","default":"undefined","notes":"绑定 input.id。"}
- {"name":"$attrs（class / data-* / aria-* / onFocus 等）","type":"原生 input 属性与监听","default":"未提供","notes":"inheritAttrs:false；模板在 input 上 v-bind=\"$attrs\"。class 属性与 input 静态类合并；style 已声明为 prop 不进 $attrs；onFocus 等原生监听与内部 @focus 合并。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string) => void","notes":"输入与选中时触发；用于 v-model。"}
- {"name":"change","signature":"(value: string) => void","notes":"输入与选中均触发，参数为字符串值。"}
- {"name":"select","signature":"(value: string, option: Option) => void","notes":"选中启用项时触发。"}
- {"name":"（无 update:open）","signature":"—","notes":"源码 defineEmits 未包含 open 状态变化事件。"}

### 插槽

- {"name":"（无插槽）","notes":"不使用 slot；选项完全由 options 渲染。"}

### 状态契约

- isControlled = computed(modelValue !== undefined)；currentValue = isControlled ? props.modelValue : innerValue。
- isOpen = computed(open !== undefined ? open : innerOpen)；open 可为 false 受控保持关闭。setOpen 仅在 props.open === undefined 时写 innerOpen，关闭时同时 activeIndex = -1。
- setValue 非受控写 innerValue，并 emit update:modelValue 与 change；selectOption 额外 emit select(value, option)，随后清定时器、关闭、重置 activeIndex 并 inputRef.focus()。
- watch(isOpen, immediate) 控制 document mousedown 监听：打开时监听外部点击关闭，关闭时移除；onBeforeUnmount 移除监听并 clearTimeout。
- 键盘与过滤逻辑与 React 对齐：ArrowUp/Down 展开或在 enabledIndexes 中循环（跳过 disabled）；Home/End；Enter 选中或关闭；Escape 关闭；defaultPrevented 时忽略。
- 失焦启动 150ms 定时器延迟关闭；输入事件读取 event.target.value 并 emit 更新。

### 组合约束

- 适合在 Vue 表单中使用 v-model 绑定搜索词/选中值，配合外部请求更新 options 与 loading。
- 与 Vue Select/Mentions 的边界与 React 相同：Select 固定选项；Mentions 多行触发字符。
- 下拉入场动画由共享 CSS 的 prefers-reduced-motion 控制。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"输入/选项内边距、下拉外边距与空状态内边距基数"}
- {"name":"--winery-font-body","usage":"输入框字体族"}
- {"name":"--winery-text-body-lg-size","usage":"输入框字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"输入框行高"}
- {"name":"--winery-text","usage":"输入文字与选项文字色"}
- {"name":"--winery-surface","usage":"输入框与下拉背景色"}
- {"name":"--winery-border-strong","usage":"输入框 1px 描边色"}
- {"name":"--winery-radius-input","usage":"输入框圆角"}
- {"name":"--winery-focus","usage":"聚焦描边与 focus-visible 轮廓色"}
- {"name":"--winery-border","usage":"下拉容器 1px 描边色"}
- {"name":"--winery-radius-control","usage":"下拉容器圆角"}
- {"name":"--winery-shadow-overlay","usage":"下拉浮层阴影"}
- {"name":"--winery-motion-surface-duration","usage":"下拉入场动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"下拉入场动画缓动"}
- {"name":"--winery-text-body-size","usage":"选项与空状态字号"}
- {"name":"--winery-text-body-line-height","usage":"选项行高"}
- {"name":"--winery-surface-alt","usage":"选项 hover 与 active 背景色"}
- {"name":"--winery-accent","usage":"active 选项左侧 inset 2px 强调线"}
- {"name":"--winery-text-muted","usage":"空状态文字色"}

### 允许定制

- 通过 filterOption 函数定制过滤逻辑（入参 (inputValue, option)）。
- 根容器用 className/style prop；input 额外 attrs（含 class）通过 $attrs 透传。
- 组件未定义 --wui-autocomplete-* 局部变量。

### 禁止做法

- 不要依赖 open 受控被内部改写或期待 update:open 事件；源码不存在。
- 不要把普通 class 属性当作根容器类：class 会落到 input；需要根节点扩展用 className prop 或外层包裹。
- 不要在受控 modelValue 下期待输入显示自动变化；必须父级回写。
- 不要在 loading 时期待自定义加载内容或选项可选择；固定「加载中…」li。
- 不要传重复 option.value；v-for key 与 id 会冲突。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；无 motion 依赖；继承 attrs 关闭并手动绑定到 input。
- 与 React 差异：事件模型改为 emits（update:modelValue/change/select）；无 onFocus/onBlur prop（用 attrs 传原生监听）；class 属性落 input；open 声明 default undefined 保持三态；样式/类名通过 className/style props 与 $attrs 分流。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/autocomplete.vue:1-258",
      "components/css/autocomplete.css:1-102"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue AutoComplete 覆盖 2 条：基础渲染/过滤/带事件选中、attrs 落 input 与受控 open/loading/空状态。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "受控 open 无回调通道，保持源码原样记录。",
    "未用真实浏览器验证 input 上 class 属性合并与失焦 150ms 定时行为。",
    "未验证 composition 输入法事件（源码未处理）。"
  ]
}
```

<a id="component-mentions"></a>
## Mentions

稳定ID：`component.mentions`

源码：[components/vue/mentions.vue](./source/components/vue/mentions.vue.txt)、[components/css/mentions.css](./source/components/css/mentions.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中实现 @ 提及或自定义触发字符提及。
- 需要 modelValue 受控或 defaultValue 非受控，并监听 update:modelValue/change/select。
- 需要 textarea 的多行输入并将原生属性透传到 textarea。

### 何时不用

- 需要 open/defaultOpen 程序化控制下拉时不要使用：源码无 open 状态 prop，展开由触发字符检测决定。
- 需要 Home/End 键盘跳转或 Enter 无高亮时关闭下拉时不要使用（源码不处理前者，后者保留换行）。
- 希望 class 属性落根容器时注意：attrs 落在 textarea 上，根容器只接收 className/style。
- 需要普通文本输入时不要使用：改用 Input/Textarea。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/mentions.css。
- 默认导出 SFC；defineOptions({ inheritAttrs: false })，v-bind="$attrs" 落 textarea。
- props.options 默认 []、modelValue 默认 undefined、defaultValue 默认 ""、prefix 默认 "@"、rows 默认 4、filterOption 默认 true、loading/disabled 默认 false、className/style props。
- textarea role=combobox、aria-haspopup=listbox、aria-autocomplete=list、aria-expanded=open；listbox id 由 useId 生成。
- insertMention 使用 requestAnimationFrame 设置光标并聚焦 textarea；运行环境需提供 rAF（测试中同步打桩）。

### 真实导入与路径基准

- {"syntax":"import WuiMentions from '../components/vue/mentions.vue';","relativeTo":"tests","path":"components/vue/mentions.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、computed/ref/watch/useId/onBeforeUnmount"}
- {"path":"components/css/mentions.css","moduleSpecifier":"../css/mentions.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Mentions emits update:modelValue/change/select, supports keyboard insert and word boundary","minimal":true,"scenario":"最小可用：WuiMentions options=[\"alice\", { value: \"bob\", label: \"Bob\" }] 输入 @ 并键盘选中插入"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Mentions forwards attrs to textarea, supports custom prefix, loading and empty states","minimal":false,"scenario":"attrs/class 落 textarea、自定义 prefix、loading 与空状态"}

### 属性与默认值

- {"name":"options","type":"Array<string | { value: string, label?: string, disabled?: boolean }>","default":"() => []","notes":"字符串归一化为 {value, label}。"}
- {"name":"modelValue","type":"String","default":"undefined","notes":"v-model 受控文本；未传走 innerValue。"}
- {"name":"defaultValue","type":"String","default":"\"\"","notes":"非受控初始文本。"}
- {"name":"prefix","type":"String","default":"\"@\"","notes":"触发字符；需在文本开头或非 [A-Za-z0-9_] 之后。"}
- {"name":"filterOption","type":"[Boolean, Function]","default":"true","notes":"false 全显；函数入参 (query, option)。"}
- {"name":"placeholder","type":"String","default":"undefined","notes":"传 textarea placeholder 与 listbox aria-label。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"传 textarea.disabled。"}
- {"name":"loading","type":"Boolean","default":"false","notes":"展开时优先渲染「加载中…」li。"}
- {"name":"rows","type":"Number","default":"4","notes":"传 textarea.rows。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 wui-mentions 拼接后落根 div。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定根 div :style。"}
- {"name":"id","type":"String","default":"undefined","notes":"绑定 textarea.id。"}
- {"name":"$attrs（class / data-* / aria-* 等）","type":"原生 textarea 属性与监听","default":"未提供","notes":"inheritAttrs:false，模板在 textarea 上 v-bind=\"$attrs\"；class 与静态 textarea 类合并。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string) => void","notes":"输入或插入提及时触发。"}
- {"name":"change","signature":"(value: string) => void","notes":"与 update:modelValue 同时触发，参数为完整文本。"}
- {"name":"select","signature":"(value: string, option: Option) => void","notes":"插入启用项时触发。"}

### 插槽

- {"name":"（无插槽）","notes":"无插槽，选项数据驱动。"}

### 状态契约

- isControlled = modelValue !== undefined；currentValue 取自 modelValue 或 innerValue；open = mention !== null。
- handleInput 读取 textarea.value 与 selectionStart，setValue 后 detectMention(text, cursor)：lastIndexOf(prefix, cursor-1)，若 lastPrefix > 0 且前一字符匹配 /[A-Za-z0-9_]/ 则返回 null。
- insertMention 使用 前缀+option.value+空格 替换 [start,end)，emit update:modelValue/change/select，close 后在 rAF 中 setSelectionRange(caret, caret) 与 focus。
- 键盘仅在 open 时生效：ArrowUp/Down 在 enabledIndexes 循环跳过 disabled；Enter 仅 activeIndex>=0 且存在项时 preventDefault 并插入；Escape 关闭。
- watch(open, immediate) 管理 document mousedown 外部关闭监听；卸载时移除监听与 cancelAnimationFrame。

### 组合约束

- 适合 Vue 评论框、协作备注、知识库引用输入；可与外部发送按钮/字符统计组合。
- 与 AutoComplete 边界：Mentions 多行触发字符；AutoComplete 单行全量联想。
- 下拉入场动画受 prefers-reduced-motion 控制。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"输入/选项内边距、下拉外边距与空状态内边距基数"}
- {"name":"--winery-font-body","usage":"输入框字体族"}
- {"name":"--winery-text-body-lg-size","usage":"输入框字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"输入框行高"}
- {"name":"--winery-text","usage":"输入文字与选项文字色"}
- {"name":"--winery-surface","usage":"输入框与下拉背景色"}
- {"name":"--winery-border-strong","usage":"输入框 1px 描边色"}
- {"name":"--winery-radius-input","usage":"输入框圆角"}
- {"name":"--winery-focus","usage":"聚焦描边与 focus-visible 轮廓色"}
- {"name":"--winery-border","usage":"下拉容器 1px 描边色"}
- {"name":"--winery-radius-control","usage":"下拉容器圆角"}
- {"name":"--winery-shadow-overlay","usage":"下拉浮层阴影"}
- {"name":"--winery-motion-surface-duration","usage":"下拉入场动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"下拉入场动画缓动"}
- {"name":"--winery-text-body-size","usage":"选项与空状态字号"}
- {"name":"--winery-text-body-line-height","usage":"选项行高"}
- {"name":"--winery-surface-alt","usage":"选项 hover 与 active 背景色"}
- {"name":"--winery-accent","usage":"active 选项左侧 inset 2px 强调线"}
- {"name":"--winery-text-muted","usage":"空状态文字色"}

### 允许定制

- prefix 可自定义；filterOption 可传函数 (query, option)。
- 根节点用 className/style props；textarea attrs 通过 $attrs 透传；未定义 --wui-mentions-* 局部变量。

### 禁止做法

- 不要传 open/defaultOpen 或期待 update:open；源码未实现。
- 不要把 class 属性当作根容器类；它落在 textarea 并与 wui-mentions__textarea 合并。
- 不要依赖 Enter 无高亮时关闭下拉；源码保留换行直接 return。
- 不要在受控 modelValue 下期待显示自动更新；需父级回写。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；无 motion 依赖；需要 requestAnimationFrame。
- 与 React 差异：事件改为 emits（update:modelValue/change/select），无 onChange 函数 prop；attrs 落 textarea；prefix/rows/默认值一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/mentions.vue:1-238",
      "components/css/mentions.css:1-103"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue Mentions 覆盖 2 条：基础输入/键盘插入/事件/词边界、attrs 与自定义 prefix/loading/空状态。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "rAF 光标恢复在测试中被同步打桩，未验证真实浏览器时序。",
    "未验证中文输入法 composition 期间触发检测行为。"
  ]
}
```

<a id="component-qr-code"></a>
## QRCode

稳定ID：`component.qr-code`

源码：[components/vue/qr-code.vue](./source/components/vue/qr-code.vue.txt)、[components/qr-code-generator.js](./source/components/qr-code-generator.js.txt)、[components/css/qr-code.css](./source/components/css/qr-code.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中展示文本二维码 SVG（WuiQRCode value）。
- 需要自定义 size、margin、bgColor、fgColor 与纠错等级 level（L/M/Q/H）。
- 需要编码失败时自动降级为固定错误占位而非抛出渲染异常。

### 何时不用

- 需要超出版本 10 容量长文本时不要使用：会降级为「内容过长，无法生成二维码」。
- 需要非字符串 value 时不要使用：编码器抛错被捕获，错误文案仍显示「内容过长…」。
- 需要指定 version 或自定义 SVG 子节点/logo 时不要使用：未暴露 version prop 与插槽。
- 需要依赖 level 非 L/M/Q/H 被严格拒绝时注意：Vue validator 仅开发期告警，运行时 LEVEL_MAP[level] ?? 1 静默回退 M。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/qr-code.css。
- 默认导出 SFC；defineOptions({ inheritAttrs: false })，v-bind="$attrs" 同时绑定成功/失败两个根 div 分支；className/style props 与 class attrs 合并且 style 为 prop。
- props：value 默认 ""、size 128、level 默认 "M"（validator L/M/Q/H）、margin 4、bgColor "#ffffff"、fgColor "#000000"。
- 调用 ../qr-code-generator.js 的 generateQRCode(value, { level: LEVEL_MAP[level] ?? 1 })；异常在 computed 中捕获为 null → failed=true。
- SVG 属性：width/height=size、viewBox="0 0 total total"（total=matrix.length+margin*2）、role=img、aria-label="QR code: value"。

### 真实导入与路径基准

- {"syntax":"import WuiQRCode from '../components/vue/qr-code.vue';","relativeTo":"tests","path":"components/vue/qr-code.vue","exportName":"default","kind":"default"}
- {"syntax":"import { generateQRCode } from '../components/qr-code-generator.js';","relativeTo":"tests","path":"components/qr-code-generator.js","exportName":"generateQRCode","kind":"named-helper"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup> 与 computed"}
- {"path":"components/qr-code-generator.js","role":"共享纯 JS QR 编码器，无外部依赖；导出 generateQRCode(text, { level, version })"}
- {"path":"components/css/qr-code.css","moduleSpecifier":"../css/qr-code.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue QRCode renders SVG with custom props and merges attrs/classes on root","minimal":true,"scenario":"最小可用：WuiQRCode value=\"hello\" size=200 margin=0 及自定义配色/attrs"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue QRCode renders error placeholder with attrs and className for oversized content","minimal":false,"scenario":"400 字符在 H 级别显示错误占位并合并 attrs/className"}

### 属性与默认值

- {"name":"value","type":"String","default":"\"\"","notes":"编码文本；非字符串运行时会触发编码器异常并显示固定错误占位。"}
- {"name":"size","type":"Number","default":"128","notes":"SVG width/height 属性。"}
- {"name":"level","type":"String","default":"\"M\"","notes":"validator 限定 L/M/Q/H（开发期告警）；映射 0..3，未知值 ?? 1 回退 M。"}
- {"name":"margin","type":"Number","default":"4","notes":"静区模块数；total = matrix.length + margin*2，未做非负校验。"}
- {"name":"bgColor","type":"String","default":"\"#ffffff\"","notes":"背景 rect fill。"}
- {"name":"fgColor","type":"String","default":"\"#000000\"","notes":"数据模块 rect fill。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 wui-qr-code 拼接，失败分支追加 wui-qr-code--error。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定根 div :style（失败/成功两分支均使用）。"}
- {"name":"$attrs","type":"原生 div 属性","default":"未提供","notes":"inheritAttrs:false；模板在成功/失败根 div 上 v-bind=\"$attrs\"；class 与 :class 合并。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"无自定义事件；attrs 可传原生监听。"}

### 插槽

- {"name":"（无插槽）","notes":"不支持默认/错误插槽；错误文案固定。"}

### 状态契约

- matrix = computed：try generateQRCode(props.value, { level: LEVEL_MAP[props.level] ?? 1 })，异常返回 null。
- failed = matrix === null；total = matrix ? matrix.length + margin*2 : 0；cells = 所有 1 模块的 {r,c} 列表。
- 失败分支：根 div 类包含 wui-qr-code 与 wui-qr-code--error，role=img、aria-label="二维码生成失败"，内部 span.wui-qr-code__error 固定「内容过长，无法生成二维码」，不渲染 SVG。
- 成功分支：根 div.wui-qr-code 内 SVG 按 total viewBox 绘制背景 rect 与 1×1 前景 rect，位置偏移 margin。

### 组合约束

- 与 Vue 分享卡片、弹窗或支付入口组合；外层控制留白与对齐。
- generateQRCode 可直接导入用于预校验；注意其 level 参数是数字 0–3 而非字符串 L/M/Q/H。
- CSS 使用发丝边框与行高重置（line-height:0）。

### 设计令牌

- {"name":"--winery-border","usage":".wui-qr-code 1px 发丝边框色"}
- {"name":"--winery-radius-control","usage":".wui-qr-code 容器圆角"}
- {"name":"--winery-layout-base-unit","usage":"容器与错误占位内边距基数"}
- {"name":"--winery-surface","usage":"容器背景色"}
- {"name":"--winery-text-body-line-height","usage":".wui-qr-code--error 行高"}
- {"name":"--winery-text-muted","usage":"错误状态文字色"}
- {"name":"--winery-text-caption-size","usage":"错误状态字号"}

### 允许定制

- bgColor/fgColor/size/margin/level props 定制外观；className/style 与 $attrs 扩展根节点。
- 组件未定义 --wui-qr-code-* 局部变量；高级编码控制需直接使用 generateQRCode。

### 禁止做法

- 不要传非字符串 value 并期待准确错误文案；固定显示「内容过长，无法生成二维码」。
- 不要传负数 margin 或非数字 size；源码无校验。
- 不要依赖 validator 阻止非法 level 运行；它只告警，运行时回退 M。
- 不要把生成器 level 当字符串传入；底层要求整数 0–3。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；复用 components/qr-code-generator.js；无外部依赖。
- 与 React 差异：level 增加 validator；inheritAttrs:false + $attrs 绑定两个分支；className/style 为 props 且 class attrs 与根合并；React 使用 useMemo，Vue 使用 computed。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/qr-code.vue:1-59",
      "components/qr-code-generator.js:1-383",
      "components/css/qr-code.css:1-26"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue QRCode 覆盖 2 条：SVG 自定义 props/attrs/类合并、超大内容错误占位与 attrs。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实扫码器可扫性、打印质量、屏幕阅读器或 GPU 验收；仅在 jsdom 中验证 SVG DOM 形状。"
  },
  "gaps": [
    "未用外部扫码器验证矩阵可扫性。",
    "Vue level validator 警告分支未在测试中断言。",
    "非字符串 value 的错误文案误导保持源码原样。"
  ]
}
```

<a id="component-watermark"></a>
## Watermark

稳定ID：`component.watermark`

源码：[components/vue/watermark.vue](./source/components/vue/watermark.vue.txt)、[components/css/watermark.css](./source/components/css/watermark.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中给内容叠加文字/图片水印（WuiWatermark content）。
- 需要自定义尺寸/旋转/字号/颜色/字体/间距/zIndex 并监听 remove 事件。
- 需要水印覆盖层 aria-hidden 且 pointer-events:none。

### 何时不用

- 无 Canvas 2D 上下文环境（SSR/缺 canvas 的 jsdom）不要直接使用：源码未判空 ctx 会直接调用 translate 报错。
- 需要 content 与 image 叠加时不要使用：image 存在时忽略文本。
- 需要移除后自动恢复水印时不要依赖：remove 只是事件通知，不自动重建。
- 需要 gap 非二元数组时不要使用：totalW/totalH 计算会得到 NaN。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/watermark.css。
- 默认导出 SFC；defineOptions({ inheritAttrs: false })，v-bind="$attrs" 落根 div；props 包含 content/image/width/height/rotate/fontSize/fontColor/fontFamily/zIndex/gap/className/style；默认插槽 <slot /> 渲染子内容。
- emits 声明 ["remove"]；没有 onRemove prop。
- 依赖 document.createElement('canvas').getContext('2d')、window.Image（图片模式）、canvas.toDataURL 与 MutationObserver。
- onMounted 同步生成水印并始终安装 MutationObserver（即使无监听器）；onBeforeUnmount 置 active=false 并 disconnect。

### 真实导入与路径基准

- {"syntax":"import WuiWatermark from '../components/vue/watermark.vue';","relativeTo":"tests","path":"components/vue/watermark.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、ref/computed/watch/onMounted/onBeforeUnmount"}
- {"path":"components/css/watermark.css","moduleSpecifier":"../css/watermark.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义（JS 运行期读取 --winery-font-body 作为缺省字体）"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Watermark renders overlay on mount, forwards attrs, renders slot and emits remove","minimal":true,"scenario":"最小可用：WuiWatermark content=\"Vue 水印\" @remove=onRemove 包裹 slot-content"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Watermark handles empty content, image load success and image error fallback","minimal":false,"scenario":"空 content 不创建 canvas、图片加载成功渲染 overlay、失败清空降级"}

### 属性与默认值

- {"name":"content","type":"[String, Array]","default":"\"\"","notes":"数组 join(\"\\n\") 后逐行 fillText；为空且无 image 时生成逻辑直接清空 dataUrl。"}
- {"name":"image","type":"String","default":"undefined","notes":"图片 URL/dataURL；存在时优先于文本，onerror 清空水印。"}
- {"name":"width","type":"Number","default":"120","notes":"内容宽度；Canvas 总宽 = width + gap[0]。"}
- {"name":"height","type":"Number","default":"60","notes":"内容高度；Canvas 总高 = height + gap[1]。"}
- {"name":"rotate","type":"Number","default":"-22","notes":"旋转角度（度）。"}
- {"name":"fontSize","type":"Number","default":"16","notes":"字号；行高 fontSize*1.5。"}
- {"name":"fontColor","type":"String","default":"\"rgba(0,0,0,0.15)\"","notes":"文本填充色（硬编码默认值）。"}
- {"name":"fontFamily","type":"String","default":"undefined","notes":"缺省读取容器计算样式 --winery-font-body，再回退 sans-serif。"}
- {"name":"zIndex","type":"Number","default":"10","notes":"覆盖层内联 z-index。"}
- {"name":"gap","type":"Array","default":"() => [120, 100]","notes":"直接取 gap[0]/gap[1]；缺项产生 NaN。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 wui-watermark 拼接后落根 div。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定根 div :style。"}
- {"name":"$attrs","type":"原生 div 属性与监听","default":"未提供","notes":"inheritAttrs:false；模板 v-bind=\"$attrs\" 落根 div；class 与 :class 合并，onRemove 等事件监听也在 attrs 上。"}

### 事件签名

- {"name":"remove","signature":"() => void","notes":"MutationObserver 检测到 overlay 节点被移除时 emit；模板监听 @remove 或 h props onRemove。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot /> 渲染在根 div 内、overlay 之前，作为被水印覆盖的内容。"}

### 状态契约

- contentKey computed：数组 join("\n")，否则 String(content ?? "")。
- generateWatermark：contentKey 与 image 都为空则 dataUrl=""；文本模式创建 canvas（totalW=width+gap[0]，totalH=height+gap[1]）、translate 到中心、按 rotate 旋转、读取容器 --winery-font-body 组装 ctx.font、逐行 fillText 居中、toDataURL 写入 dataUrl；图片模式 new window.Image()，onload drawImage 后 toDataURL，onerror 置空。
- onMounted 调用 generateWatermark 与 setupObserver；MutationObserver 观察容器 childList+subtree，removedNodes 包含 overlayRef 时 emit("remove")。
- watch 监听 contentKey/image/width/height/rotate/fontSize/fontColor/fontFamily/gap[0]/gap[1] 触发 generateWatermark；active 标志在 onBeforeUnmount 置 false 并 disconnect observer，避免过期图片回调写入。
- overlay 仅在 dataUrl 真值时渲染，内联样式 { zIndex, backgroundImage: url(dataUrl) }，aria-hidden="true"。

### 组合约束

- 包裹需要保护的内容区域；根节点 .wui-watermark position: relative 提供定位上下文。
- 与 React 端差异：使用默认插槽而非 children prop；使用 remove 事件而非 onRemove prop；始终安装篡改观察器。
- 图片水印加载是异步的，overlay 在 onload 之后出现；失败时无占位。

### 设计令牌

- {"name":"--winery-font-body","usage":"fontFamily 未传时由 JS getComputedStyle 读取作为 Canvas 字体缺省值；watermark.css 本身不直接引用任何 --winery-* 令牌"}

### 允许定制

- props 定制内容/尺寸/旋转/字号/颜色/字体/间距/zIndex；className/style 与 attrs 定制根节点。
- 组件未定义 --wui-watermark-* 局部变量；fontColor 默认硬编码。

### 禁止做法

- 不要在无 Canvas 2D 上下文环境直接使用；源码未判空 ctx。
- 不要传非二元/非数字 gap；Canvas 尺寸会 NaN。
- 不要同时传 content 与 image 并期待叠加；image 优先。
- 不要依赖 remove 事件自动恢复水印；需要自行重新挂载或处理。
- 不要在图片加载失败时期待占位；失败即无 overlay。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；需要 DOM Canvas 2D、window.Image、MutationObserver。
- 与 React 差异：onRemove prop → emits remove；children → 默认插槽；inheritAttrs:false + $attrs 根 div；生成时机为 onMounted + watch（React 为 useEffect + ref）；observer 始终安装。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/watermark.vue:1-132",
      "components/css/watermark.css:1-12"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue Watermark 覆盖 2 条：挂载绘制/插槽/attrs/remove 事件、空内容与图片成功/失败降级。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器 Canvas 像素、图片加载性能、屏幕阅读器或 GPU 验收；仅在 jsdom 中用桩验证 DOM/参数。"
  },
  "gaps": [
    "测试使用假 Canvas/Image；真实像素与字体回退未验证。",
    "Vue 在挂载时始终安装 MutationObserver 的资源开销未在真实浏览器评估。",
    "未验证 props 快速变化时旧图片 onload 与 active 标志的竞态。"
  ]
}
```

<a id="component-typography"></a>
## Typography

稳定ID：`component.typography`

源码：[components/vue/typography.vue](./source/components/vue/typography.vue.txt)、[components/vue/typography-title.vue](./source/components/vue/typography-title.vue.txt)、[components/vue/typography-text.vue](./source/components/vue/typography-text.vue.txt)、[components/vue/typography-paragraph.vue](./source/components/vue/typography-paragraph.vue.txt)、[components/vue/typography-link.vue](./source/components/vue/typography-link.vue.txt)、[components/css/typography.css](./source/components/css/typography.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中使用 WuiTypographyTitle/Text/Paragraph/Link 实现语义化排印。
- 需要 type（secondary/success/warning/danger）、disabled、mark、code 等修饰以及 Text/Paragraph 的语义标签切换。
- 需要 Link 在 target="_blank" 时自动获得 rel="noopener noreferrer"。

### 何时不用

- 独立导入 typography-title/text/paragraph/link.vue 时不要依赖自动样式：这 4 个 SFC 均未 import ../css/typography.css，只有 typography.vue 引入；需宿主加载共享 CSS 或同时引入 typography.vue。
- 不要在 Vue 中从 typography.vue 导入子组件：它只导出包装容器 SFC；子组件是独立文件默认导出。
- 需要 strong/underline/delete 专属样式类时不要依赖：源码仅切换语义标签，不生成对应修饰类。
- 同时传多个修饰时注意 Text 与 Paragraph 优先级不同：Text 为 code > mark > underline > delete > strong；Paragraph 内层为 strong > underline > delete > code > mark。
- 需要标题 level 仅 1–5 时不要依赖校验：动态 :is 拼 h${level} 任意值都会生成对应未知标签。
- 需要 form 标签时不要用 Typography 替代 Label。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；typography.vue 自动 import ../css/typography.css，其余 4 个子组件 SFC 不引入 CSS。
- 5 个 SFC 均为默认导出，且都 defineOptions({ inheritAttrs: false }) 并通过 v-bind="$attrs" 把非 prop 属性透传到根/语义元素；className 与 class attrs 合并，style 为声明 prop（typography.vue 未声明 style prop，style 经 $attrs 透传）。
- typography-title.vue：props level Number default 1、type String、className String、style Object；动态标签 h${level}。
- typography-text.vue：props type String、disabled/mark/code/underline/delete/strong Boolean、className、style；tag computed 优先级 code>mark>underline>delete>strong>span。
- typography-paragraph.vue：同名布尔 props；根 p；内层按 strong>underline>delete>code>mark 包裹；类只含 type/disabled/mark/code。
- typography-link.vue：props href/target/className/style；rel computed：target === "_blank" ? "noopener noreferrer" : undefined。

### 真实导入与路径基准

- {"syntax":"import WuiTypography from '../components/vue/typography.vue';","relativeTo":"tests","path":"components/vue/typography.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiTypographyTitle from '../components/vue/typography-title.vue';","relativeTo":"tests","path":"components/vue/typography-title.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiTypographyText from '../components/vue/typography-text.vue';","relativeTo":"tests","path":"components/vue/typography-text.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiTypographyParagraph from '../components/vue/typography-paragraph.vue';","relativeTo":"tests","path":"components/vue/typography-paragraph.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiTypographyLink from '../components/vue/typography-link.vue';","relativeTo":"tests","path":"components/vue/typography-link.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、computed 与动态 component :is"}
- {"path":"components/css/typography.css","moduleSpecifier":"../css/typography.css","relativeTo":"components/vue","role":"仅 typography.vue 自动加载的共享样式；4 个子组件未 import，需宿主加载"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Typography wrapper and TypographyTitle render slots, attrs and heading classes","minimal":true,"scenario":"最小可用：WuiTypography 包裹 WuiTypographyTitle level=3"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue TypographyText resolves semantic tags by priority and merges className/attrs","minimal":false,"scenario":"Text 语义标签优先级、type/disabled/mark/code 类与 className/class 合并"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue TypographyParagraph and TypographyLink render semantic wrappers, rel and attrs","minimal":false,"scenario":"Paragraph 内层包裹、Link _blank rel、attrs/style/class 合并"}

### 属性与默认值

- {"name":"Typography.className","type":"String","default":"\"\"","notes":"包装 div.wui-typography；未声明 style prop，style 通过 $attrs 绑定到根 div。"}
- {"name":"TypographyTitle.level","type":"Number","default":"1","notes":"动态组件 :is 拼 h${level}；无范围校验，CSS 仅 1–5 样式。"}
- {"name":"TypographyTitle.type","type":"String","default":"undefined","notes":"追加 --${type} 修饰类；CSS 支持 secondary/success/warning/danger。"}
- {"name":"TypographyTitle.className / style","type":"String / Object","default":"\"\" / () => ({})","notes":"className 与基础类和 class attrs 合并；style 绑定 :style。"}
- {"name":"TypographyText.type","type":"String","default":"undefined","notes":"追加 --${type} 类。"}
- {"name":"TypographyText.disabled","type":"Boolean","default":"false","notes":"追加 --disabled 类（opacity 0.5）。"}
- {"name":"TypographyText.mark","type":"Boolean","default":"false","notes":"参与标签优先级并追加 --mark 类。"}
- {"name":"TypographyText.code","type":"Boolean","default":"false","notes":"最高优先级 code 标签并追加 --code 类。"}
- {"name":"TypographyText.underline / delete / strong","type":"Boolean","default":"false","notes":"生成 u/del/strong 标签，无对应修饰类；优先级 underline > delete > strong。"}
- {"name":"TypographyParagraph.type / disabled / mark / code / underline / delete / strong","type":"同名 props","default":"false / undefined","notes":"根 p；内层按 strong>underline>delete>code>mark 包裹；类只含 type/disabled/mark/code。"}
- {"name":"TypographyLink.href / target","type":"String","default":"undefined","notes":"绑定 a.href/a.target；target=_blank 时 rel 计算为 noopener noreferrer，否则 undefined。"}
- {"name":"TypographyLink.className / style","type":"String / Object","default":"\"\" / () => ({})","notes":"与 wui-typography-link 拼接；attrs class/style 合并/绑定。"}
- {"name":"$attrs","type":"原生元素属性","default":"未提供","notes":"所有 SFC inheritAttrs:false 且 v-bind=\"$attrs\"；id/data-*/aria-*/class 合并到根元素，style 在声明为 prop 的组件中由 prop 控制。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"无自定义事件；原生事件（如 Link 的 onClick）通过 $attrs 透传到根元素。"}

### 插槽

- {"name":"default (typography.vue)","notes":"包装容器内容插槽；通常放置其他 Typography 子组件或正文。"}
- {"name":"default (Title/Text/Paragraph/Link)","notes":"文本或内联节点；Paragraph 将默认插槽渲染在内层语义包裹标签或直接渲染在 p 中。"}

### 状态契约

- typography.vue 仅渲染 div.wui-typography + 默认插槽，无状态；className prop 与 $attrs class 合并。
- typography-title.vue 使用动态组件 :is 拼 h${level}；类为基础类 + --${level} + type 修饰类 + className + attrs class。
- typography-text.vue 的 tag computed 优先级 code > mark > underline > delete > strong > span；类仅追加 type/disabled/mark/code + className。
- typography-paragraph.vue 根 p 内层使用 v-if/v-else-if 链 strong > underline > delete > code > mark > 默认 slot；类规则与 Text 相同；默认插槽在多个分支中重复渲染同一内容。
- typography-link.vue rel computed 仅 target==="_blank" 时为 noopener noreferrer；属性渲染顺序上 :rel 位于 v-bind="$attrs" 之后。
- 4 个子 SFC 无状态且不自动加载 CSS；样式由宿主或 typography.vue 提供。

### 组合约束

- 用 WuiTypography 包裹 WuiTypographyTitle/Paragraph/Text/Link 以获得 .wui-typography 字体族/文字色上下文并加载共享 CSS。
- 与 React 边界：Vue 端没有 Typography 命名空间对象，也没有 typography.vue 内导出的子组件；子组件分别从独立 .vue 文件导入。
- Paragraph 默认下边距 2×base-unit；标题 margin 0；type 仅 secondary/success/warning/danger 在 CSS 有样式。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-typography/.wui-typography-text/.wui-typography-paragraph 字体族"}
- {"name":"--winery-font-display","usage":".wui-typography-title 字体族"}
- {"name":"--winery-text","usage":"标题/正文默认文字色"}
- {"name":"--winery-text-heading-weight","usage":".wui-typography-title 字重"}
- {"name":"--winery-text-display-size","usage":"Title level 1 字号"}
- {"name":"--winery-text-display-line-height","usage":"Title level 1 行高"}
- {"name":"--winery-text-heading-lg-size","usage":"Title level 2 字号"}
- {"name":"--winery-text-heading-lg-line-height","usage":"Title level 2 行高"}
- {"name":"--winery-text-heading-size","usage":"Title level 3 字号"}
- {"name":"--winery-text-heading-line-height","usage":"Title level 3 行高"}
- {"name":"--winery-text-subheading-size","usage":"Title level 4 字号"}
- {"name":"--winery-text-subheading-line-height","usage":"Title level 4 行高"}
- {"name":"--winery-text-body-lg-size","usage":"Title level 5 字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"Title level 5 行高"}
- {"name":"--winery-text-body-size","usage":"Text/Paragraph 字号"}
- {"name":"--winery-text-body-line-height","usage":"Text/Paragraph 行高"}
- {"name":"--winery-layout-base-unit","usage":"Paragraph 下边距与 code 内边距/圆角基数"}
- {"name":"--winery-text-secondary","usage":"Title/Text/Paragraph type=secondary 颜色"}
- {"name":"--winery-success","usage":"type=success 颜色"}
- {"name":"--winery-warning","usage":"type=warning 颜色"}
- {"name":"--winery-danger","usage":"type=danger 颜色"}
- {"name":"--winery-surface-alt","usage":"mark 背景与 code 背景"}
- {"name":"--winery-text-body-family","usage":"code 字体族"}
- {"name":"--winery-radius-control","usage":"code 圆角"}
- {"name":"--winery-accent","usage":"Link 默认文字色"}
- {"name":"--winery-focus","usage":"Link focus-visible 轮廓色"}

### 允许定制

- 通过 props（type/disabled/mark/code/underline/delete/strong/level）与 className/style/attrs 定制；未定义 --wui-typography-* 局部变量。
- 独立使用子组件时务必由应用入口加载 typography.css（或同时引入 typography.vue）；组件本身不提供样式注入。

### 禁止做法

- 不要在只导入 typography-title/text/paragraph/link.vue 时假设样式已加载：它们不 import typography.css。
- 不要把 className 与 class attrs 混为一谈为重复类：Vue 会合并 class；但样式 prop 在子组件存在时请优先使用 :style。
- 不要同时依赖 Text 与 Paragraph 对同一组布尔修饰的标签一致：优先级不同。
- 不要期望 underline/delete/strong 生成修饰类；源码仅切换标签。
- 不要依赖 level 范围校验或 Link 非 _blank 的 rel 附加；源码未实现。
- 不要期待 typography.vue 导出 Title/Text/Paragraph/Link 子组件；需分别导入。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；每个组件独立文件；无第三方运行时依赖。
- 与 React 差异：拆为 5 个 SFC（无 Typography 命名空间对象）；4 个子组件不自动加载 CSS；全部 inheritAttrs:false + $attrs；className/style props 与 attrs class 合并；Paragraph 使用默认插槽重复渲染语义包裹。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/typography.vue:1-13",
      "components/vue/typography-title.vue:1-21",
      "components/vue/typography-text.vue:1-44",
      "components/vue/typography-paragraph.vue:1-40",
      "components/vue/typography-link.vue:1-20",
      "components/css/typography.css:1-72"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue Typography 覆盖 3 条：包装容器与 Title、Text 标签优先级与类合并、Paragraph 内层包裹与 Link rel/attrs。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器排印/换行/读屏验收；仅在 jsdom 中验证标签、类与属性。"
  },
  "gaps": [
    "4 个子组件未 import typography.css；测试仅验证 DOM 类名，未验证独立导入时的样式缺失表现。",
    "未验证 Link 上通过 $attrs 传 rel 与组件显式 :rel 的合并顺序（测试未传自定义 rel）。",
    "Typography.vue 的 style 通过 $attrs 落根（测试已验证 color 生效），未验证复杂 style 对象合并。"
  ]
}
```

<a id="component-statistic"></a>
## Statistic

稳定ID：`component.statistic`

源码：[components/vue/statistic.vue](./source/components/vue/statistic.vue.txt)、[components/css/statistic.css](./source/components/css/statistic.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中展示关键指标数值，搭配标题、前缀与后缀。
- 需要 title/prefix/suffix 命名插槽或传入 VNode 图标节点。
- 需要 precision/groupSeparator/formatter 数值显示控制与 loading 视觉态。

### 何时不用

- 需要 loading 骨架/占位动画时不要使用：仅数值 opacity + aria-busy。
- 需要 formatter 同时应用 precision/groupSeparator 时不要使用：formatter 直接接收原始 value。
- 需要默认插槽/children 时不要使用：Vue Statistic 只有 title/prefix/suffix 命名插槽，默认插槽未渲染。
- formatter 返回 VNode 时不要依赖正确渲染：模板 mustache 插值会字符串化，跨端复用应返回字符串。
- 需要图表趋势时不要使用：Statistic 仅文本数值。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/statistic.css。
- 默认导出 SFC；defineOptions({ inheritAttrs: false })，v-bind="$attrs" 落根 div。
- props：title [String,Object]、value [Number,String]、precision Number、prefix [String,Object]、suffix [String,Object]、valueStyle Object default {}、loading Boolean default false、formatter Function、groupSeparator String default ","、className String、style Object。
- title/prefix/suffix 容器在 prop 真值或对应 $slots 存在时渲染；prop 为 VNode（isVNode 判断）时以 component :is 渲染，否则文本插值；插槽覆盖 prop。
- 根 div aria-busy="loading || undefined"；value span 应用 :style="valueStyle"。

### 真实导入与路径基准

- {"syntax":"import WuiStatistic from '../components/vue/statistic.vue';","relativeTo":"tests","path":"components/vue/statistic.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、computed 与 isVNode"}
- {"path":"components/css/statistic.css","moduleSpecifier":"../css/statistic.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Statistic renders title/prefix/value/suffix, valueStyle, loading and root attrs","minimal":true,"scenario":"最小可用：WuiStatistic title=\"总额\" value=1234.5 precision=2 prefix=\"¥\" suffix=\"元\""}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Statistic supports title/prefix/suffix slots, VNode title prop, formatter and empty values","minimal":false,"scenario":"命名插槽、VNode title、formatter 原始值与字符串/空值"}

### 属性与默认值

- {"name":"title","type":"[String, Object]","default":"undefined","notes":"字符串或 VNode；真值渲染 title 容器；也可由 title 插槽覆盖。"}
- {"name":"value","type":"[Number, String]","default":"undefined","notes":"待展示值；null/undefined/空串渲染空串，0 正常显示。"}
- {"name":"precision","type":"Number","default":"undefined","notes":"undefined/null 保留原始小数；否则对 number toFixed。"}
- {"name":"prefix","type":"[String, Object]","default":"undefined","notes":"字符串或 VNode；支持 prefix 插槽。"}
- {"name":"suffix","type":"[String, Object]","default":"undefined","notes":"字符串或 VNode；支持 suffix 插槽。"}
- {"name":"valueStyle","type":"Object","default":"() => ({})","notes":"仅绑定 value span 的 style。"}
- {"name":"loading","type":"Boolean","default":"false","notes":"追加 wui-statistic--loading 并 aria-busy=true；仍渲染数值。"}
- {"name":"formatter","type":"Function","default":"undefined","notes":"提供时直接 formatter(value)，绕过格式化计算；结果经模板插值显示。"}
- {"name":"groupSeparator","type":"String","default":"\",\"","notes":"真值时分隔整数部分；传空串关闭分组。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 wui-statistic/加载类拼接后落根 div；与 class attrs 合并。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定根 div :style。"}
- {"name":"$attrs","type":"原生 div 属性","default":"未提供","notes":"inheritAttrs:false，模板根 div v-bind=\"$attrs\"。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"无自定义事件；原生事件可随 $attrs 透传根 div。"}

### 插槽

- {"name":"title","notes":"命名插槽覆盖 title；即使 title prop 为空，只要 $slots.title 存在也渲染 title 容器。"}
- {"name":"prefix","notes":"命名插槽覆盖 prefix；$slots.prefix 存在即渲染前缀 span。"}
- {"name":"suffix","notes":"命名插槽覆盖 suffix；$slots.suffix 存在即渲染后缀 span。"}

### 状态契约

- formattedValue computed：value 为 null/undefined/空串 -> 空串；非 number -> String(value)；number 且 precision 有值 -> toFixed(precision)，否则 String(value)；groupSeparator truthy 时仅对整数部分插入千分位。
- displayValue computed：props.formatter ? props.formatter(props.value) : formattedValue.value。
- 模板渲染：title 容器条件 title || $slots.title；内部优先插槽，其次 isVNode(title) 用 component :is 渲染，否则文本插值；prefix/suffix 同理。
- 根 div 类包含 wui-statistic、loading 时的 wui-statistic--loading、className 与 attrs class；aria-busy 仅在 loading 为真时输出 "true"。

### 组合约束

- 与 Vue 卡片/栅格布局组合展示指标；可与 Typography 搭配标题说明，但数值本身由 Statistic 展示。
- 与 React 差异：Vue 额外支持 title/prefix/suffix 命名插槽与 VNode props，React 只接受 ReactNode props；Vue 没有默认插槽。
- token 映射与 React 一致，value 使用 display 字体与展示字号。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根 gap、内容 gap 与布局基数"}
- {"name":"--winery-text-caption-size","usage":"title 字号"}
- {"name":"--winery-text-secondary","usage":"title 与 prefix/suffix 颜色"}
- {"name":"--winery-text-body-size","usage":"prefix/suffix 字号"}
- {"name":"--winery-text-display-size","usage":"value 展示字号"}
- {"name":"--winery-text-heading-weight","usage":"value 字重"}
- {"name":"--winery-text","usage":"value 文字色"}
- {"name":"--winery-font-display","usage":"value 字体族"}

### 允许定制

- title/prefix/suffix 可用 props（字符串或 VNode）或命名插槽定制；formatter 接管数值显示；valueStyle 定制数值样式。
- 未定义 --wui-statistic-* 局部变量；根 className/style/$attrs 扩展容器。

### 禁止做法

- 不要传默认插槽期待渲染；源码未使用 $slots.default。
- 不要在 loading 时期待骨架/隐藏数值；仅视觉 opacity + aria-busy。
- 不要依赖 formatter 与 precision/groupSeparator 叠加；formatter 绕过格式化。
- 不要把 formatter 返回的 VNode 当作可渲染节点；插值会转为字符串。
- 不要用空串/0 作为 title/prefix/suffix 并期待节点存在（无对应插槽时）。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；无第三方运行时依赖。
- 与 React 差异：命名插槽与 VNode props、isVNode 渲染、$attrs 透传根 div、class attrs 合并根；无 children 支持。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/statistic.vue:1-73",
      "components/css/statistic.css:1-35"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue Statistic 覆盖 2 条：格式化/valueStyle/loading/attrs、命名插槽与 VNode title/formatter/字符串值。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器或 GPU 验收；仅在 jsdom 中验证文本与 DOM 属性。"
  },
  "gaps": [
    "Vue formatter 返回 VNode/对象时的插值行为未单测覆盖。",
    "大数值溢出与响应式换行策略未在真实浏览器验证。",
    "VNode title 分支通过 isVNode 判断，未覆盖数组型多 VNode 情况。"
  ]
}
```

<a id="component-segmented"></a>
## Segmented

稳定ID：`component.segmented`

源码：[components/vue/segmented.vue](./source/components/vue/segmented.vue.txt)、[components/css/segmented.css](./source/components/css/segmented.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中切换 2–5 个互斥选项（视图模式/时间范围）并保持 radiogroup 可访问语义。
- 需要 block 占满宽度、small/large 尺寸、禁用项与滑动指示器。
- 需要受控 modelValue 或非受控 defaultValue，并监听 update:modelValue/change。

### 何时不用

- 需要内容面板切换与懒加载时不要使用：改用 Tabs。
- options 传字符串数组时不要使用：源码按 option.value/label/disabled 字段访问，不做归一化。
- 需要全局 disabled 时键盘完全不 preventDefault/不尝试聚焦时注意：handleKeyDown 未检查 disabled，只由 pick 空转阻止回调。
- 受控模式下不要依赖键盘操作后 DOM 立即切换选中；需父级更新 modelValue。
- 需要精确首屏指示器位置时注意 thumb 依赖 offsetLeft/offsetWidth（无布局环境为 0）。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/segmented.css。
- 默认导出 SFC；defineOptions({ inheritAttrs: false })，v-bind="$attrs" 落根 div；className/style 为 props 并与 class attrs 合并根。
- options 对象数组 [{ label, value, icon?, disabled? }]；modelValue 类型 [String,Number] 默认 undefined；emit update:modelValue 与 change。
- 根 div role=radiogroup；始终渲染 div.wui-segmented__thumb（aria-hidden=true）。
- thumb 位置由 offsetLeft/offsetWidth 计算；onMounted 与 watch([currentValue, optionsSignature]) nextTick 后更新，window resize 与 ResizeObserver（存在时）监听。

### 真实导入与路径基准

- {"syntax":"import WuiSegmented from '../components/vue/segmented.vue';","relativeTo":"tests","path":"components/vue/segmented.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、computed/ref/watch/nextTick/onMounted/onBeforeUnmount"}
- {"path":"components/css/segmented.css","moduleSpecifier":"../css/segmented.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Segmented renders classes/attrs, emits update:modelValue and change, and falls back from disabled values","minimal":true,"scenario":"最小可用：WuiSegmented options + v-model 或 defaultValue"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Segmented keyboard navigation, disabled guard and empty options behave like React","minimal":false,"scenario":"方向键跳过禁用项、Home 键、空选项与全局 disabled"}

### 属性与默认值

- {"name":"options","type":"Array<{ label?: string, value: string|number, icon?: string, disabled?: boolean }>","default":"() => []","notes":"必须对象数组；字符串不会归一化。"}
- {"name":"modelValue","type":"[String, Number]","default":"undefined","notes":"v-model 受控值；指向禁用/不存在项时回退首个启用项。"}
- {"name":"defaultValue","type":"[String, Number]","default":"undefined","notes":"非受控初始值；同样受回退规则约束。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 追加 wui-segmented--${size}；CSS 仅 small/large。"}
- {"name":"block","type":"Boolean","default":"false","notes":"追加 wui-segmented--block。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"全部按钮 disabled 并让 pick 空转；键盘处理器未检查 disabled。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与基础/block/size 类拼接后落根 div。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定根 div :style。"}
- {"name":"$attrs","type":"原生 div 属性","default":"未提供","notes":"inheritAttrs:false，根 div v-bind=\"$attrs\"；class 与 rootClass 合并。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string | number) => void","notes":"点击/键盘选中启用项时触发。"}
- {"name":"change","signature":"(value: string | number) => void","notes":"与 update:modelValue 同步触发，参数为选中值。"}

### 插槽

- {"name":"（无插槽）","notes":"按钮内容由 option.icon 与 option.label 插值渲染，不支持自定义插槽。"}

### 状态契约

- currentValue computed：isControlled = props.modelValue !== undefined；requestedValue = (isControlled ? modelValue : innerValue) ?? fallbackValue；currentValue 仅保留启用项命中的值，否则回落首个启用项；无启用项为 undefined。
- activeIndex / entryIndex 计算与 React 相同：选中的启用项优先，其次首个启用项，否则 -1；按钮 tabindex 仅 entryIndex 为 0。
- pick(option) 忽略不存在/禁用或 props.disabled 的项；非受控写 innerValue；emit update:modelValue 与 change。
- handleKeyDown 忽略 defaultPrevented/alt/ctrl/meta；ArrowRight/Down 循环下一个启用项、ArrowLeft/Up 上一个、Home/End 首尾；preventDefault 后 pick(options[next]) 并在 nextTick 聚焦 itemRefs[next]。
- updateThumb 基于 item.offsetWidth/offsetLeft 设置内联 width/transform/opacity；onMounted 调用，watch([currentValue, optionsSignature]) 在 nextTick 后调用；optionsSignature 仅包含 value+label，disabled/icon 变化本身不触发重算。
- onBeforeUnmount 移除 window resize 监听并 disconnect ResizeObserver（若创建）。

### 组合约束

- 与 Vue 卡片/表格组合切换视图模式或时间粒度；父级通过 v-model 接收选中值。
- 与 Tabs 边界：Segmented 仅返回值；Tabs 负责面板。
- 指示器过渡使用 navigation motion tokens；reduced-motion 取消过渡。

### 设计令牌

- {"name":"--winery-surface-alt","usage":"根容器背景色"}
- {"name":"--winery-radius-control","usage":"根容器、选项与指示器圆角"}
- {"name":"--winery-layout-base-unit","usage":"容器/选项内边距与指示器上下偏移基数"}
- {"name":"--winery-text-secondary","usage":"未选中选项文字色"}
- {"name":"--winery-font-body","usage":"选项字体族"}
- {"name":"--winery-text-body-size","usage":"选项字号"}
- {"name":"--winery-text-body-line-height","usage":"选项行高"}
- {"name":"--winery-text","usage":"选中选项文字色"}
- {"name":"--winery-motion-feedback-duration","usage":"选项颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"选项颜色过渡缓动"}
- {"name":"--winery-focus","usage":"选项 focus-visible 轮廓色"}
- {"name":"--winery-surface","usage":"指示器背景色"}
- {"name":"--winery-shadow-card","usage":"指示器阴影"}
- {"name":"--winery-motion-navigation-duration","usage":"指示器 transform/width 过渡时长"}
- {"name":"--winery-motion-navigation-easing","usage":"指示器 transform/width 过渡缓动"}
- {"name":"--winery-text-caption-size","usage":"size=small 选项字号"}
- {"name":"--winery-text-body-lg-size","usage":"size=large 选项字号"}

### 允许定制

- size/block/className/style/$attrs 定制外观；options.label/icon 定制按钮内容（无插槽）。
- 未定义 --wui-segmented-* 局部变量；指示器位置由 JS 内联样式驱动。

### 禁止做法

- 不要传字符串数组作为 options；字段访问会失效。
- 不要在受控 modelValue 下期待键盘/点击自动切换高亮；需父级回写。
- 不要在全局 disabled 下期待键盘处理完全无 preventDefault/聚焦副作用。
- 不要传任意 size 期待样式：CSS 仅 small/large。
- 不要在 SSR/无布局环境依赖 thumb 精确初始尺寸。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；无 motion 库依赖；ResizeObserver 可选。
- 与 React 差异：onChange → emits update:modelValue + change；value/defaultValue → modelValue/defaultValue；inheritAttrs:false + $attrs 落根；thumb 更新经 nextTick；optionsSignature 仅覆盖 value+label。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/segmented.vue:1-171",
      "components/css/segmented.css:1-82"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue Segmented 覆盖 2 条：类/attrs/事件/禁用值回退、键盘导航/全局禁用/空选项。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器指示器动画/布局测量、读屏或 GPU 验收；仅在 jsdom 验证 DOM 与事件。"
  },
  "gaps": [
    "thumb 在 jsdom 中 offset 恒为 0，真实滑动位置与过渡未验证。",
    "optionsSignature 未包含 disabled/icon 导致 thumb 重算边界的观察未单测覆盖。",
    "全局 disabled 下键盘 preventDefault/聚焦副作用未在真实浏览器验证。"
  ]
}
```

<a id="component-transfer"></a>
## Transfer

稳定ID：`component.transfer`

源码：[components/vue/transfer.vue](./source/components/vue/transfer.vue.txt)、[components/css/transfer.css](./source/components/css/transfer.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中做双列表批量分配（WuiTransfer + v-model 或 target-keys）。
- 需要两侧独立搜索、选中计数、单条禁用与全局禁用。
- 需要与 React 一致的 change(nextTargetKeys, direction, movedKeys) 载荷并同步 update:targetKeys/update:modelValue。

### 何时不用

- 少量选项时不要使用：改用 checkbox 组。
- 需要自定义行渲染、selectAll、全选/反选或虚拟滚动时不要使用：模板固定渲染 checkbox + title，无 slot/renderItem。
- 需要搜索变化自动清理已选项或仅移动可见项时注意：选中集合跨搜索保留，移动包含隐藏已选项。
- 需要 titles 缺项兜底或 dataSource 重复 key 去重时不要依赖：均未校验。
- 同时传 targetKeys 与 modelValue 时注意：源码优先 targetKeys，modelValue 被忽略。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；SFC 自动 import ../css/transfer.css。
- 默认导出 SFC；defineOptions({ inheritAttrs: false })，v-bind="$attrs" 落根 div；class attrs 与根类合并。
- props：dataSource 默认 []；targetKeys Array default undefined；modelValue Array default undefined（v-model 别名）；defaultTargetKeys 默认 []；titles 默认 ["Source", "Target"]；disabled false；className/style。
- defineEmits(["update:targetKeys", "update:modelValue", "change"])；commit 同时触发三者。
- 受控解析：controlledKeys = targetKeys !== undefined ? targetKeys : modelValue；currentTargetKeys = controlledKeys !== undefined ? controlledKeys : innerTargetKeys。
- dataSource 项 { key, title, disabled? }；key 需唯一；搜索按 title 小写包含过滤显示列表。

### 真实导入与路径基准

- {"syntax":"import WuiTransfer from '../components/vue/transfer.vue';","relativeTo":"tests","path":"components/vue/transfer.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC <script setup>、computed/ref"}
- {"path":"components/css/transfer.css","moduleSpecifier":"../css/transfer.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Transfer moves items and emits targetKeys/modelValue/change with resolved layout classes","minimal":true,"scenario":"最小可用：WuiTransfer dataSource + defaultTargetKeys=['2'] + titles=['源','目标'] 选中并右移"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Transfer supports search, controlled targetKeys and modelValue alias without self-updating","minimal":false,"scenario":"搜索过滤、受控 targetKeys 不回写、modelValue 别名与空状态"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"Vue Transfer toggles checkboxes, respects disabled items and renders empty/disabled state","minimal":false,"scenario":"checkbox 切换、单项/全局禁用、默认 titles 与空数据占位"}

### 属性与默认值

- {"name":"dataSource","type":"Array<{ key: string|number, title?: any, disabled?: boolean }>","default":"() => []","notes":"按 key 是否在 targetKeys 决定左右归属；按原始顺序渲染；重复 key 未校验。"}
- {"name":"targetKeys","type":"Array","default":"undefined","notes":"受控目标 key 列表；优先级高于 modelValue；传入时不写 innerTargetKeys。"}
- {"name":"modelValue","type":"Array","default":"undefined","notes":"v-model 兼容别名；未传 targetKeys 时作为受控通道。"}
- {"name":"defaultTargetKeys","type":"Array","default":"() => []","notes":"非受控初始目标 key 列表。"}
- {"name":"titles","type":"Array","default":"() => [\"Source\", \"Target\"]","notes":"两侧标题及搜索 aria-label 前缀；缺项时渲染 undefined/空。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"禁用搜索/checkbox/移动按钮与行点击切换；不给行追加 disabled 修饰类。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与 wui-transfer 拼接后落根 div；与 class attrs 合并。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"绑定根 div :style。"}
- {"name":"$attrs","type":"原生 div 属性","default":"未提供","notes":"inheritAttrs:false，根 div v-bind=\"$attrs\"。"}

### 事件签名

- {"name":"update:targetKeys","signature":"(nextTargetKeys: Array) => void","notes":"每次有效移动都会触发，不论是否绑定监听器。"}
- {"name":"update:modelValue","signature":"(nextTargetKeys: Array) => void","notes":"与 update:targetKeys 同步触发，便于 v-model 使用。"}
- {"name":"change","signature":"(nextTargetKeys, direction: \"right\"|\"left\", movedKeys) => void","notes":"与 React onChange 载荷一致。"}

### 插槽

- {"name":"（无插槽）","notes":"无默认/行插槽；行固定渲染 checkbox + span(title)。"}

### 状态契约

- controlledKeys = targetKeys !== undefined ? targetKeys : modelValue；currentTargetKeys = controlledKeys !== undefined ? controlledKeys : innerTargetKeys。
- sourceItems/targetItems 按 currentTargetKeys.includes(key) 从 dataSource 过滤；filteredSource/filteredTarget 再按 title 小写包含搜索词过滤。
- leftSelected/rightSelected 为内部 ref 数组；行点击 onRowClick 遇到 event.target instanceof HTMLInputElement 返回；item.disabled 或 props.disabled 时返回；checkbox 使用 @click.stop 与 @change toggle。
- handleMoveRight：moved = leftSelected.filter(!includes)；空则 return；commit([...currentTargetKeys,...moved], "right", moved)；清空 leftSelected。handleMoveLeft 同理过滤移除并清空 rightSelected。
- commit：若 controlledKeys 为 undefined 写 innerTargetKeys；随后 emit update:targetKeys、update:modelValue、change(next, direction, moved)。
- 模板部分布局元素使用 className 静态属性（非 class）；客户端 Vue patch 将其作为 DOM property 写入实际 class，测试已验证 wui-transfer__list/__header/__items/__empty 等类生效。

### 组合约束

- 适合 Vue 权限分配、分组归属、批量选择；外层按需绑定 v-model 或 :target-keys + @change。
- 与 React 端共享载荷与视觉结构；Vue 额外提供 update:targetKeys/update:modelValue 与 modelValue 别名。
- 无全选/行自定义/虚拟滚动；大列表需调用方评估性能。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"整体 gap、列表/头部/搜索/行/按钮/空状态内边距与按钮尺寸基数"}
- {"name":"--winery-border","usage":"列表容器、header 分隔、搜索底边与按钮 1px 描边色"}
- {"name":"--winery-radius-control","usage":"列表与按钮圆角"}
- {"name":"--winery-surface","usage":"列表、搜索与按钮背景色"}
- {"name":"--winery-text-body-size","usage":"header/搜索/行/按钮/空状态字号"}
- {"name":"--winery-text-label-weight","usage":"列表 header 字重"}
- {"name":"--winery-text","usage":"header、搜索、行与按钮文字色"}
- {"name":"--winery-text-secondary","usage":"计数文字色"}
- {"name":"--winery-font-body","usage":"搜索与按钮字体族"}
- {"name":"--winery-text-muted","usage":"搜索占位与空状态文字色"}
- {"name":"--winery-focus","usage":"搜索、按钮 focus-visible 轮廓色"}
- {"name":"--winery-surface-alt","usage":"行 hover 与选中背景色"}
- {"name":"--winery-accent","usage":"选中行左侧 inset 2px 强调线"}

### 允许定制

- 通过 titles/className/style/$attrs 与 dataSource 内容定制；无插槽或 renderItem。
- 未定义 --wui-transfer-* 局部变量；样式由共享 CSS 与 token 驱动。
- 调用方需要在 onChange 中按 movedKeys 自行处理跨搜索隐藏项。

### 禁止做法

- 不要传默认插槽/行插槽期待自定义渲染；模板未使用 slot。
- 不要同时传 targetKeys 与 modelValue 并期待 modelValue 生效；targetKeys 优先。
- 不要传字符串数组作为 dataSource 项或重复 key。
- 不要期待全局 disabled 给行添加 wui-transfer__item--disabled 类；并记住搜索/按钮/checkbox 均被禁用。
- 不要在受控模式下期待点击移动立即更新两侧 DOM；需父级回写 targetKeys/modelValue。
- 不要依赖模板 className 静态属性的 SSR 输出；仅客户端 DOM patch 实测生效，SSR 字符串渲染未验证。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；无第三方依赖。
- 与 React 差异：onChange → update:targetKeys + update:modelValue + change；受控通道增加 modelValue 别名且 targetKeys 优先；inheritAttrs:false + $attrs 落根；checkbox 加 @click.stop；模板部分节点写 className 静态属性（客户端映射为 class）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/transfer.vue:1-190",
      "components/css/transfer.css:1-133"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx",
    "scope": "E3b 全批 39 条用例；Vue Transfer 覆盖 3 条：默认切分/移动事件/类名解析、搜索与受控 targetKeys/modelValue 别名、checkbox 切换/禁用/空状态。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器、触屏、SSR 或 GPU 验收；仅在 jsdom 中验证 DOM 与事件。"
  },
  "gaps": [
    "模板 className 静态属性仅在客户端 jsdom 渲染验证为 class，SSR 输出未验证。",
    "大列表性能与搜索隐藏已选项的移动行为未在真实浏览器验证。",
    "无 slot/renderItem/全选能力，保持源码原样记录。"
  ]
}
```
