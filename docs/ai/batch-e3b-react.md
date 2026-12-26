# WineryUI batch-e3b-react AI契约

从 contracts/batch-e3b-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-autocomplete"></a>
## AutoComplete

稳定ID：`component.autocomplete`

源码：[components/react/autocomplete.jsx](./source/components/react/autocomplete.jsx.txt)、[components/css/autocomplete.css](./source/components/css/autocomplete.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要输入建议或远程搜索联想（输入中文/英文片段后过滤 options）。
- 需要 value 受控（父级提交）或 defaultValue 起步的非受控输入，并取得 onChange(next) 与 onSelect(value, option)。
- 需要 combobox/listbox + aria-activedescendant 的可访问键盘交互（↑↓、Home/End、Enter、Esc）。
- 需要把 name、data-*、aria-label 等原生属性透传到 input（除显式解构的 id/onFocus/onBlur 等）。
- 需要监听展开/收起状态变化时使用 onOpenChange(next)：仅状态值实际变化时回调，受控 open 下作为父级更新请求。

### 何时不用

- 需要固定选项单选/多选时改用 Select；AutoComplete 只提供文本输入 + 联想。
- 需要受控 open 自动切换时不要依赖：open 受控时组件只调用 onOpenChange 通知请求值，不会改写 props.open，需父级回写；与当前状态相同的重复请求会被去重不再回调。
- 希望把 className/style 应用到 input 时不要使用：React 端 className/style 只作用于根 div，input 固定为 wui-autocomplete__input；如需样式请外层覆盖或用 style 在根节点。
- 需要自定义选项渲染节点并在两端通用时不要依赖 label 为对象：Vue 模板以文本插值渲染 option.label ?? option.value。
- 需要虚拟滚动或大量选项时不要使用：组件全量渲染 filteredOptions，无虚拟化。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件内部自动 import ../css/autocomplete.css。
- React 端命名导出 AutoComplete 与默认导出一致；依赖 react 19.3.1（useId/useMemo/useEffect）。
- 根节点 div.wui-autocomplete 收集 className/style；...rest 展开到 <input> 且在显式属性之前，因此 value/type/placeholder/disabled/role/aria-*/onChange/onFocus/onBlur/onKeyDown/id/className 由组件覆盖，其余原生属性落到 input。
- listbox id 由 useId 生成（wui-autocomplete-<id>-listbox）；input 固定 role=combobox、aria-haspopup=listbox、aria-autocomplete=list，listbox 固定 role=listbox、aria-label=placeholder（placeholder 为空时不输出 label）。
- options 元素为 string 时归一化为 {value, label}；对象需包含 value（作 key 与选中值）与可选 label/disabled。
- 展开状态变化统一经 setOpen(next)：先与 isOpenRef.current 比较，同值直接返回；否则非受控写 innerOpen、关闭时重置 activeIndex，并调用 onOpenChange?.(next)（受控时同样通知但不改 props.open）。

### 真实导入与路径基准

- {"syntax":"import { AutoComplete } from '../components/react/autocomplete.jsx';","relativeTo":"tests","path":"components/react/autocomplete.jsx","exportName":"AutoComplete","kind":"named"}
- {"syntax":"import AutoComplete from '../components/react/autocomplete.jsx';","relativeTo":"tests","path":"components/react/autocomplete.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useId/useState/useMemo/useEffect/useRef"}
- {"path":"components/css/autocomplete.css","moduleSpecifier":"../css/autocomplete.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React AutoComplete exports default === named and filters options in a combobox listbox","minimal":true,"scenario":"最小可用：<AutoComplete options={['Apple', { value: 'banana', label: 'Banana' }]} />"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React AutoComplete keyboard skips disabled options and selects on Enter, closes on Escape and outside mousedown","minimal":false,"scenario":"禁用项跳过、Home/End/Enter 选择、Esc 与外点 mousedown 关闭"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React AutoComplete respects controlled value/open, loading and empty states, filterOption and rest on input","minimal":false,"scenario":"受控 value/open、loading/无匹配、filterOption 布尔与函数、rest 落 input"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"AutoComplete reports open changes on both platforms","minimal":false,"scenario":"React onOpenChange 在 focus 打开与 Escape 关闭时分别收到 true/false 且只回调 2 次；同用例覆盖 Vue update:open/openChange 的同值去重与 value 派发"}

### 属性与默认值

- {"name":"options","type":"Array<string | { value: string, label?: ReactNode, disabled?: boolean }>","default":"[]","notes":"字符串项归一化为 {value, label}；option.value 同时用作 key、值比较与 aria 选项 id 序号。"}
- {"name":"value","type":"string | undefined","default":"undefined","notes":"受控值：value !== undefined 时输入值只读自 props.value，输入/选中仅调用 onChange/onSelect，不更新内部值。"}
- {"name":"defaultValue","type":"string","default":"\"\"","notes":"非受控初始值；仅在 value 未传时生效。"}
- {"name":"onChange","type":"(nextValue: string) => void","default":"undefined","notes":"每次输入与每次选中都会调用，参数是字符串值（不是事件对象）。"}
- {"name":"onSelect","type":"(value: string, option: Option) => void","default":"undefined","notes":"选中可选项时调用，第二参数为归一化后的 option 对象。"}
- {"name":"onOpenChange","type":"(open: boolean) => void","default":"undefined","notes":"setOpen(next) 在 next !== 当前 isOpen 时调用；通过 isOpenRef 读取最新 isOpen 去重，重复请求同一状态不触发；受控与非受控均回调。"}
- {"name":"placeholder","type":"string","default":"undefined","notes":"传给 input.placeholder，同时作为 listbox 的 aria-label。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"传给 input.disabled；不阻断外部脚本派发的键盘/输入事件。"}
- {"name":"loading","type":"boolean","default":"false","notes":"为 true 时 listbox 内渲染单个 li.wui-autocomplete__empty「加载中…」，优先于 options 渲染。"}
- {"name":"filterOption","type":"boolean | ((inputValue: string, option: Option) => boolean)","default":"true","notes":"true 按 label/value 小写包含匹配输入；false 保留全部；函数版本入参顺序为 (inputValue, option)。"}
- {"name":"open","type":"boolean | undefined","default":"undefined","notes":"受控展开态：open !== undefined 时内部 focus/input/ArrowDown/select/Esc 不会直接改写 props.open，而是通过 onOpenChange(next) 通知请求值；需要父级回写 open。"}
- {"name":"defaultOpen","type":"boolean","default":"false","notes":"非受控初始展开态。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-autocomplete 拼接后应用到根 div，不落在 input。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"应用到根 div，不落在 input。"}
- {"name":"id","type":"string","default":"undefined","notes":"传给 input.id。"}
- {"name":"onFocus","type":"(event: React.FocusEvent<HTMLInputElement>) => void","default":"undefined","notes":"内部先 clearBlurTimer、setOpen(true) 再调用；显式解构后写在 input 上会覆盖 rest 中同名监听。"}
- {"name":"onBlur","type":"(event: React.FocusEvent<HTMLInputElement>) => void","default":"undefined","notes":"内部调用后启动 150ms setTimeout 关闭下拉并清空 activeIndex；若关闭前为展开态会经 setOpen 触发 onOpenChange(false)。"}
- {"name":"...rest","type":"原生 input 属性与事件","default":"—","notes":"展开在 input 最前面；name、data-*、aria-label、onMouseDown 等可透传，但被组件显式写出的属性覆盖。"}

### 事件签名

- {"name":"onChange","signature":"(nextValue: string) => void","notes":"输入与选中均触发；不传事件对象。"}
- {"name":"onSelect","signature":"(value: string, option: Option) => void","notes":"仅点击/回车选中启用项时触发。"}
- {"name":"onFocus","signature":"(event: React.FocusEvent<HTMLInputElement>) => void","notes":"聚焦时触发并展开下拉。"}
- {"name":"onBlur","signature":"(event: React.FocusEvent<HTMLInputElement>) => void","notes":"失焦时触发，150ms 后关闭下拉（若此前展开会触发 onOpenChange(false)；内部定时器在卸载时清理）。"}
- {"name":"onOpenChange","signature":"(open: boolean) => void","notes":"setOpen(next) 仅在 next !== 当前 isOpen 时调用；focus/input/ArrowDown/Escape/选中/失焦关闭触发打开或关闭请求，同值去重。"}

### 插槽

- {"name":"（无插槽）","notes":"React 端不接收 children；下拉项完全由 options 数据渲染，label 支持 ReactNode 但无自定义项渲染函数。"}

### 状态契约

- value 受控判定为 value !== undefined；未受控使用 innerValue（初值 defaultValue），setValue 先写 innerValue 再调用 onChange。
- open 受控判定为 controlledOpen !== undefined；未受控使用 innerOpen（初值 defaultOpen）。setOpen(next) 先与 isOpenRef.current 比较，同值直接 return 去重；不同值则非受控写 innerOpen、关闭时重置 activeIndex=-1，并调用 onOpenChange?.(next)（受控时同样通知但不改写 props.open）。
- filteredOptions 由 normalizedOptions + matchesFilter(currentValue) 实时计算；activeIndex 超出 filteredOptions 长度时在 effect 中重置 -1。
- 键盘：ArrowDown/ArrowUp 在关闭时先展开，展开后在 enabledIndexes（跳过 disabled）中循环；Home/End 跳首尾启用项；Enter 选中 activeIndex 项，否则关闭；Escape 关闭；event.defaultPrevented 时忽略。
- 聚焦经 setOpen(true) 打开；失焦启动 150ms 定时器延迟关闭（若此前展开会通知 onOpenChange(false)）；展开时监听 document mousedown，点击组件外部关闭；选中项时阻止 mousedown 默认行为以保持焦点。
- loading=true 时优先渲染「加载中…」占位；过滤结果为空渲染「无匹配项」；两者都是普通 li 而非 role=option。
- 选中启用项后依次 setValue(option.value)、onSelect(option.value, option)、清除定时器、setOpen(false)（展开态时通知 onOpenChange(false)）、重置 activeIndex 并调用 inputRef.focus()。

### 组合约束

- 可放在表单字段容器内与 Label/Field 搭配；也常与外部远程 fetch 结合更新 options 与 loading。
- 与 Select 的边界：需要固定候选集合与单选/多选值时用 Select；AutoComplete 值域允许任意输入文本。
- 与 Mentions 的边界：Mentions 面向 textarea 与触发字符；AutoComplete 面向单行 input 的全量过滤联想。
- CSS 下拉入场动画使用 wui-autocomplete-enter keyframes，在 prefers-reduced-motion: reduce 下 animation: none。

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

- 通过 filterOption 函数完全接管匹配逻辑（入参 (inputValue, option)）。
- React 端可通过根节点的 className/style 定制容器布局；input 样式依赖共享 CSS 类，未提供 inputClassName/inputStyle prop。
- 组件未定义 --wui-autocomplete-* 局部变量；仅消费 tokens/dist/wineryui.css 中已存在令牌。

### 禁止做法

- 不要依赖受控 open 被组件内部改写；组件只通过 onOpenChange(next) 发出变化请求，需父级回写 open，重复相同状态值会被去重不再回调。
- 不要在受控 value 模式下假设输入或选中后显示值会立即变化；必须由父级回写 value。
- 不要把 className/style 当作 input 的类名或内联样式；React 端它们落在根 div，Vue 端 className/style 落根 div 而普通 class 属性会落到 input。
- 不要在 loading 时期待仍可选择 options 或显示自定义加载节点；源码固定渲染「加载中…」li。
- 不要给 options 传重复 value：li key、option id 与选中比较都会冲突。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖与第三方 CSS 框架；主机需 React 19.3.1。
- Vue 对应 components/vue/autocomplete.vue：默认导出 SFC，defineOptions({ inheritAttrs: false })，v-bind="$attrs" 落在 input 上（class 属性与 input 类合并，data-* 等也落 input）；style 为声明 prop 落根 div，className prop 落根 div。
- React onChange(next) 对应 Vue 的 update:modelValue 与 change 事件；React onSelect(value, option) 对应 Vue select 事件；React onOpenChange(next) 对应 Vue 的 update:open 与 openChange 事件（Vue 仅在 val 与当前 isOpen 不同时派发）；Vue 无 onFocus/onBlur prop（原生监听可由 attrs 传入并与内部 @focus/@blur 合并）。
- Vue open 声明为 { type: Boolean, default: undefined } 以保持未传时的非受控三态；React 用 undefined 判断。受控 open 下两端都只通知请求值、不自行改写。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/autocomplete.jsx:1-273",
      "components/css/autocomplete.css:1-101"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3b 批 39 条用例；AutoComplete 覆盖 5 条（React 3 + Vue 2）：导出形态、combobox/listbox ARIA、过滤、键盘/外点关闭、受控 value/open、loading/空状态、filterOption 函数、rest 落 input 与 Vue 事件/attrs；回归文件 18 条跨批用例中 1 条本条回归（双端）覆盖 onOpenChange 与 update:open/openChange 的打开/关闭派发与去重。"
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
    "失焦 150ms 延迟关闭未用真实计时等待验证；jsdom 中未验证 focus 后鼠标选中与滚动 scrollIntoView 的真实时序。",
    "Vue 端 class 属性落 input 而非根 div，已按源码记录但未在真实浏览器验证视觉影响。",
    "受控 open 下 onOpenChange/update:open 只验证了事件值与次数，父级回写 open 后 listbox hidden 切换的真实浏览器时序未验证。"
  ]
}
```

<a id="component-mentions"></a>
## Mentions

稳定ID：`component.mentions`

源码：[components/react/mentions.jsx](./source/components/react/mentions.jsx.txt)、[components/css/mentions.css](./source/components/css/mentions.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在多行文本中用 @（或自定义 prefix）提及人、知识库条目或标签。
- 需要 value 受控或 defaultValue 非受控，并接收 onChange(next) 与 onSelect(value, option)。
- 需要触发字符仅在文本开头或空白后生效，避免 user@example.com 打开下拉。

### 何时不用

- 需要普通单行文本输入或固定选项选择时不要使用：改用 Input 或 Select。
- 需要程序化控制下拉展开/收起（open/defaultOpen）时不要使用：源码没有 open prop，展开完全由是否检测到触发字符决定。
- 需要 Home/End 键盘跳转时不要依赖：Mentions 只处理 ArrowUp/ArrowDown/Enter/Escape。
- 希望 Enter 在无高亮时关闭下拉时不要使用：无高亮项时直接 return，保留 textarea 默认换行。
- 希望 className/style 作用在 textarea 时不要使用：React 端落根 div；Vue 端普通 class 属性落 textarea。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件自动 import ../css/mentions.css。
- React 端命名导出 Mentions 与默认导出一致；依赖 react 19.3.1。
- rest 展开到 <textarea> 最前面；id/className(固定 wui-mentions__textarea)/value/placeholder/disabled/rows/role/aria-*/onChange/onKeyDown 由组件覆盖，其余原生属性（name、data-* 等）可透传；根 div 收集 className/style。
- listbox id 由 useId 生成（wui-mentions-<id>-listbox）；textarea 固定 role=combobox、aria-haspopup=listbox、aria-autocomplete=list、aria-expanded=open；列表固定 role=listbox、aria-label=placeholder。
- 插入提及后通过 requestAnimationFrame 恢复焦点与选区，运行环境需提供 requestAnimationFrame（或测试中打桩）。

### 真实导入与路径基准

- {"syntax":"import { Mentions } from '../components/react/mentions.jsx';","relativeTo":"tests","path":"components/react/mentions.jsx","exportName":"Mentions","kind":"named"}
- {"syntax":"import Mentions from '../components/react/mentions.jsx';","relativeTo":"tests","path":"components/react/mentions.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useId/useState/useMemo/useEffect/useRef"}
- {"path":"components/css/mentions.css","moduleSpecifier":"../css/mentions.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Mentions exports default === named, opens on prefix, respects word boundary and inserts mention","minimal":true,"scenario":"最小可用：<Mentions options={['alice', { value: 'bob', label: 'Bob' }]} /> 输入 @ 并选中"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Mentions supports keyboard insert, preserves Enter without active option, and forwards rest to textarea","minimal":false,"scenario":"跳过禁用项、Enter 插入、无高亮保留换行、loading/空状态与 rest 透传"}

### 属性与默认值

- {"name":"options","type":"Array<string | { value: string, label?: ReactNode, disabled?: boolean }>","default":"[]","notes":"字符串归一化为 {value, label}；value 作 key/选中值；选项过滤后可被禁用。"}
- {"name":"value","type":"string | undefined","default":"undefined","notes":"受控值；未传时使用内部 innerValue。"}
- {"name":"defaultValue","type":"string","default":"\"\"","notes":"非受控初始文本。"}
- {"name":"prefix","type":"string","default":"\"@\"","notes":"触发字符；必须位于文本开头或非 [A-Za-z0-9_] 字符之后，否则不展开。"}
- {"name":"filterOption","type":"boolean | ((query: string, option: Option) => boolean)","default":"true","notes":"true 按 label/value 小写包含查询词；false 保留全部；函数入参顺序 (query, option)。"}
- {"name":"onChange","type":"(nextValue: string) => void","default":"undefined","notes":"输入与插入提及均触发，参数为完整文本字符串。"}
- {"name":"onSelect","type":"(value: string, option: Option) => void","default":"undefined","notes":"插入提及后触发；option 为归一化对象。"}
- {"name":"placeholder","type":"string","default":"undefined","notes":"传给 textarea.placeholder，同时作为 listbox aria-label。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"传给 textarea.disabled。"}
- {"name":"loading","type":"boolean","default":"false","notes":"展开时优先渲染 li.wui-mentions__empty「加载中…」。"}
- {"name":"rows","type":"number","default":"4","notes":"传给 textarea.rows。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-mentions 拼接后落根 div。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"落根 div。"}
- {"name":"id","type":"string","default":"undefined","notes":"落 textarea.id。"}
- {"name":"...rest","type":"原生 textarea 属性与事件","default":"—","notes":"展开在 textarea 最前；可传 name、data-*、onFocus/onBlur（组件未声明为命名 props）；被显式属性覆盖。"}

### 事件签名

- {"name":"onChange","signature":"(nextValue: string) => void","notes":"输入和插入提及都触发；不传事件对象。"}
- {"name":"onSelect","signature":"(value: string, option: Option) => void","notes":"仅插入启用项时触发。"}
- {"name":"（无展开回调）","signature":"—","notes":"无 onOpenChange；展开状态由触发字符检测推导。"}

### 插槽

- {"name":"（无插槽）","notes":"不接收 children；选项由 options 渲染。"}

### 状态契约

- value 受控判定 value !== undefined；未受控写 innerValue 后调用 onChange。
- mention 状态为 { start, end, query } 或 null；open = mention !== null。handleInput 读取 textarea.selectionStart 与 value，用 lastIndexOf(prefix, cursor - 1) 检测；若触发字符前一个字符匹配 /[A-Za-z0-9_]/ 则返回 null。
- 键盘仅在 open 时生效：ArrowUp/ArrowDown 在 enabledIndexes 中循环（跳过 disabled）；Enter 仅在 activeIndex >= 0 且存在对应项时 preventDefault 并插入，否则直接 return 让 textarea 处理换行；Escape 关闭。
- insertMention 以 前缀+option.value+空格 替换 [start, end) 区间并保留 end 之后文本，调用 setValue、onSelect、close，并在 requestAnimationFrame 中 setSelectionRange(caret, caret) + focus()。
- 展开时监听 document mousedown，外部点击关闭；卸载时移除监听并 cancelAnimationFrame。
- loading 优先渲染「加载中…」；无匹配渲染「无匹配项」；两者为普通 li。

### 组合约束

- 常用于评论框、协作备注或知识库引用输入；可与发送按钮、字符计数等外层表单组合。
- 与 AutoComplete 的边界：Mentions 仅多行 textarea + 触发字符；AutoComplete 为单行输入全量联想。
- 下拉动画 wui-mentions-enter 在 prefers-reduced-motion: reduce 下关闭。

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

- 通过 prefix 自定义触发字符；通过 filterOption 函数接管过滤（入参 (query, option)）。
- React 端只能通过根 div 的 className/style 定制容器，textarea 固定类 wui-mentions__textarea。
- 未定义 --wui-mentions-* 局部变量。

### 禁止做法

- 不要传 open/defaultOpen 或期待 onOpenChange/update:open；源码未实现。
- 不要依赖 Enter 在无高亮时关闭下拉；它会保留换行且不 preventDefault。
- 不要在 prefix 后直接跟邮箱类文本并期待不展开：组件只检查触发字符前一个字符是否为字母/数字/下划线；如前一个字符是 . 仍会触发。
- 不要传 options 中含重复 value；li key 与过滤后的选择会冲突。
- 不要在受控 value 模式下预期输入后显示立即更新；必须由父级回写。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖；需要 requestAnimationFrame。
- Vue 对应 components/vue/mentions.vue：默认导出 SFC，inheritAttrs:false，v-bind="$attrs" 落 textarea（class 属性合并到 textarea 类）；className/style 为 props 作用根 div。
- Vue 事件为 update:modelValue、change（仅文本）与 select(value, option)；Vue 没有 onChange 事件对象，与 React 一样均传字符串。
- React 端 value 受控判定与 Vue modelValue 对齐；Vue defaultValue 默认 ""、rows 默认 4、prefix 默认 "@"。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/mentions.jsx:1-251",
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
    "scope": "E3b 全批 39 条用例；Mentions 覆盖 4 条（React 2 + Vue 2）：导出形态、@ 触发与词边界（邮箱不触发）、鼠标/键盘插入、无高亮 Enter 保留、loading/空状态、自定义 prefix、attrs/rest 落 textarea。"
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
    "requestAnimationFrame 在测试中被同步打桩，未验证真实浏览器里选区恢复与焦点时序。",
    "未在真实浏览器验证中文输入法 composition 期间触发字符检测行为（源码未处理 composition 事件）。"
  ]
}
```

<a id="component-qr-code"></a>
## QRCode

稳定ID：`component.qr-code`

源码：[components/react/qr-code.jsx](./source/components/react/qr-code.jsx.txt)、[components/qr-code-generator.js](./source/components/qr-code-generator.js.txt)、[components/css/qr-code.css](./source/components/css/qr-code.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把短到中等长度文本（受版本 1–10 容量限制）编码为二维码并作为 SVG 展示。
- 需要自定义 size、静区 margin、前景/背景颜色与纠错等级 level（L/M/Q/H）。
- 需要控制编码失败时的降级 UI（组件自动显示错误占位）。

### 何时不用

- 需要编码超出版本 10 容量限制的长文本时不要使用：会降级为「内容过长，无法生成二维码」占位。
- 需要指定具体 QR 版本时不要使用：组件未暴露 version prop（仅底部生成器函数支持 version 选项）。
- 需要非字符串 value（如数字）时不要使用：生成器要求 string，非字符串会进入 catch 并显示「内容过长…」这一误导性错误文案。
- 需要验证/扫描级打印质量或自定义 logo 时不要使用：组件仅输出矩阵矩形，无内嵌图标或纠错叠加 API。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件自动 import ../css/qr-code.css。
- React 端命名导出 QRCode 与默认导出一致；依赖 react 19.3.1 的 useMemo。
- 内部通过 components/qr-code-generator.js 的 generateQRCode(value, { level }) 获取二维 0/1 矩阵；组件将 L/M/Q/H 映射为 0/1/2/3。
- 组件把生成过程包在 try/catch 中：任何异常（包括非字符串、超容量）都返回 failed 错误占位，不在渲染期抛出。
- 根 div 接收 className/style 与 ...rest（React）；SVG viewBox 尺寸 total = matrix.length + margin * 2；单元格 rect 坐标为 c+margin / r+margin。

### 真实导入与路径基准

- {"syntax":"import { QRCode } from '../components/react/qr-code.jsx';","relativeTo":"tests","path":"components/react/qr-code.jsx","exportName":"QRCode","kind":"named"}
- {"syntax":"import QRCode from '../components/react/qr-code.jsx';","relativeTo":"tests","path":"components/react/qr-code.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import { generateQRCode } from '../components/qr-code-generator.js';","relativeTo":"tests","path":"components/qr-code-generator.js","exportName":"generateQRCode","kind":"named-helper"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 useMemo 缓存矩阵"}
- {"path":"components/qr-code-generator.js","role":"纯 JS 字节模式 QR 编码器，无外部依赖；导出 generateQRCode(text, { level, version })"}
- {"path":"components/css/qr-code.css","moduleSpecifier":"../css/qr-code.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React QRCode exports default === named and renders an SVG with default geometry and colors","minimal":true,"scenario":"最小可用：<QRCode value=\"hello\" />（默认 128px、margin 4、level M、viewBox 29×29）"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React QRCode falls back to an error placeholder and generator rejects invalid inputs","minimal":false,"scenario":"超容量 400 字符在 H 级别显示错误占位；非字符串值、非法 level/version 与生成器边界"}

### 属性与默认值

- {"name":"value","type":"string","default":"\"\"","notes":"待编码文本；生成器仅接受 string，非字符串会抛错并被组件捕获为错误占位。"}
- {"name":"size","type":"number","default":"128","notes":"同时写入 SVG width 与 height 属性（px 数值）。"}
- {"name":"level","type":"string","default":"\"M\"","notes":"纠错等级，映射 { L:0, M:1, Q:2, H:3 }；未知值通过 ?? 1 回退到 M，不报错。"}
- {"name":"margin","type":"number","default":"4","notes":"静区模块数；total = matrix.length + margin * 2。未做非负校验。"}
- {"name":"bgColor","type":"string","default":"\"#ffffff\"","notes":"背景 rect fill。"}
- {"name":"fgColor","type":"string","default":"\"#000000\"","notes":"数据模块 rect fill。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-qr-code 拼接，失败时再追加 wui-qr-code--error。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"作用于根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"—","notes":"展开到根 div（成功与失败分支都展开）；data-testid/id 等可透传。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"组件无自定义事件；可透传原生事件到根 div（rest）。"}

### 插槽

- {"name":"（无插槽）","notes":"不支持 children 或错误占位插槽；错误文案固定。"}

### 状态契约

- 矩阵由 useMemo([value, level, margin]) 计算：调用 generateQRCode(value, { level: LEVEL_MAP[level] ?? 1 }) 后把 1 单元收集为 {r,c} 数组，total = matrix.length + margin*2。
- 生成失败（catch）时 failed=true：根 div 追加 wui-qr-code--error、固定 role=img、aria-label="二维码生成失败"，内部 span.wui-qr-code__error 文案固定为「内容过长，无法生成二维码」，不渲染 SVG。
- 成功时根 div 内渲染 SVG：width/height=size、viewBox="0 0 total total"、role=img、aria-label="QR code: value"；先绘制 total×total 背景 rect，再按 cell 绘制 1×1 前景 rect。
- level 仅影响纠错等级；组件不暴露 version、mask 等参数，版本由生成器按容量自动选择 1–10。

### 组合约束

- 常与分享卡片、弹窗或支付入口组合；外层容器负责尺寸/留白，组件保持 inline-block 与 1px 发丝边框。
- 底部生成器 generateQRCode 是纯函数，可单独导入用于预校验或自定义渲染：level 为 0–3 数字，可选 version 1–10；非法参数直接抛 Error。
- 生成器内部实现采用 GF(256) Reed-Solomon、8 种掩码惩罚评分与格式信息放置，不依赖 canvas 或外部包。

### 设计令牌

- {"name":"--winery-border","usage":".wui-qr-code 1px 发丝边框色"}
- {"name":"--winery-radius-control","usage":".wui-qr-code 容器圆角"}
- {"name":"--winery-layout-base-unit","usage":"容器与错误占位内边距基数"}
- {"name":"--winery-surface","usage":"容器背景色"}
- {"name":"--winery-text-body-line-height","usage":".wui-qr-code--error 行高"}
- {"name":"--winery-text-muted","usage":"错误状态文字色"}
- {"name":"--winery-text-caption-size","usage":"错误状态字号"}

### 允许定制

- 通过 bgColor/fgColor 定制二维码配色，size 定制 SVG 尺寸，margin 定制静区。
- className/style 与 ...rest 可定制根容器；组件未定义 --wui-qr-code-* 局部变量。
- 若需预编码或安装级校验，直接导入 generateQRCode 并处理其 Error。

### 禁止做法

- 不要传非字符串 value 并期待正常编码或明确报错文案；组件会显示针对「内容过长」的固定文案。
- 不要传负数 margin 或非数字 size 并期待校验提示；源码未校验，可能生成无效 viewBox/尺寸。
- 不要传 level 为小写如 q 并期待识别；映射仅匹配大写 L/M/Q/H，其他值静默回退 M。
- 不要把生成器 generateQRCode 的 level 当作字符串 L/M/Q/H 传入；底层函数要求整数 0–3。
- 不要依赖错误占位文案区分具体失败原因；源码只有一条固定文案。

### 跨平台及环境适配

- 仅 React Web；无第三方依赖（二维码算法完整内置 components/qr-code-generator.js）；依赖 TextEncoder（Node 18+/现代浏览器）。
- Vue 对应 components/vue/qr-code.vue：默认导出 SFC，level 增加 validator 限制 L/M/Q/H（仅开发警告，运行时仍以 LEVEL_MAP ?? 1 回退）；inheritAttrs:false 且 v-bind="$attrs" 落成功/失败两个根 div 分支；style 为 prop、className 与 class 合并。
- React 与 Vue 均调用同一 generateQRCode；Vue 用 computed 重算矩阵，React 用 useMemo。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/qr-code.jsx:1-60",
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
    "scope": "E3b 全批 39 条用例；QRCode 覆盖 4 条（React 2 + Vue 2）：SVG 尺寸/viewBox/颜色/aria、默认与自定义 props、400 字符 H 级别错误占位、非字符串与非法 level 回退、生成器矩阵尺寸与三类 Error。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实扫码设备/相机扫描验证、真实浏览器打印质量或 GPU 验收；仅在 jsdom 中验证 SVG DOM 与生成器输出形状。"
  },
  "gaps": [
    "未用外部扫码器验证生成矩阵的纠错/掩码可扫性（仅验证矩阵尺寸、0/1 值与组件错误/渲染路径）。",
    "非字符串 value 错误文案误导，保持源码原样记录。",
    "Vue level validator 仅开发期告警，未在测试中触发告警分支。"
  ]
}
```

<a id="component-watermark"></a>
## Watermark

稳定ID：`component.watermark`

源码：[components/react/watermark.jsx](./source/components/react/watermark.jsx.txt)、[components/css/watermark.css](./source/components/css/watermark.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要给内容区域叠加文字或图片水印（溯源、防泄漏标记），支持旋转与重复平铺。
- 需要控制水印宽度/高度/间距/字号/颜色/字体/zIndex，并在覆盖层被外部移除时得到 onRemove 通知。
- 需要水印不拦截鼠标交互（覆盖层 pointer-events: none）并带 aria-hidden。

### 何时不用

- 没有 Canvas 2D 上下文（SSR 或缺 canvas 的 jsdom）时不要期待水印渲染：getContext("2d") 为空会直接清空 dataUrl 并跳过绘制，不抛错但也不会生成 overlay。
- 需要水印作为主要视觉元素或需要参与布局时不要使用：覆盖层 absolute inset 0 且 pointer-events none。
- 需要 content 与 image 同时生效时不要假定二者叠加：源码优先处理 image，存在 image 时忽略文本 content。
- 需要防止高权限用户从 DOM 删除水印时不要依赖：仅提供 onRemove 通知（React 且传入回调时启用观察），不会自动恢复。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件自动 import ../css/watermark.css。
- React 端命名导出 Watermark 与默认导出一致；依赖 react 19.3.1。
- 生成纹理依赖 document.createElement('canvas').getContext('2d')、window.Image（图片模式）与 canvas.toDataURL()；测试/非浏览器环境需提供 Canvas 2D 桩。
- 根 div.wui-watermark 接收 ...rest/className/style 并作为定位容器；内部渲染 children 与可选 div.wui-watermark__overlay（aria-hidden=true、absolute inset 0、pointer-events none、repeat 背景）。
- React 端 onRemove 存在时才注册 MutationObserver 监听容器子树 removedNodes；unmount 时 disconnect。Vue 端始终在 onMounted 注册并在卸载 disconnect，通过 remove 事件通知。
- gap 经 normalizeGap(gap) 逐项归一：缺项或非有限数回退默认 [120, 100]；canvas getContext("2d") 为 null 时 setDataUrl("") 并提前返回，不抛错。

### 真实导入与路径基准

- {"syntax":"import { Watermark } from '../components/react/watermark.jsx';","relativeTo":"tests","path":"components/react/watermark.jsx","exportName":"Watermark","kind":"named"}
- {"syntax":"import Watermark from '../components/react/watermark.jsx';","relativeTo":"tests","path":"components/react/watermark.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useEffect/useMemo/useRef/useState"}
- {"path":"components/css/watermark.css","moduleSpecifier":"../css/watermark.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义（JS 运行期读取 --winery-font-body 作为缺省字体）"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Watermark exports default === named and renders no overlay when content and image are empty","minimal":true,"scenario":"最小边界：content 为空且无 image 时不创建 canvas、不渲染 overlay，children 与 rest 落根节点"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Watermark paints text lines on canvas, renders overlay and calls onRemove when overlay is removed","minimal":false,"scenario":"多行文字 Canvas 绘制参数、overlay 样式与 MutationObserver 触发 onRemove"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Watermark guards a missing 2d context and normalizes malformed gap on both platforms","minimal":false,"scenario":"getContext(\"2d\") 返回 null 时 React/Vue 均不抛错且不渲染 overlay；gap=[40] 时两端归一为 [40, 100]，canvas 尺寸为 width+40 / height+100"}

### 属性与默认值

- {"name":"content","type":"string | string[]","default":"\"\"","notes":"字符串数组以换行符 join 后逐行 fillText；contentKey 为空且无 image 时不生成纹理。"}
- {"name":"image","type":"string","default":"undefined","notes":"图片 URL/dataURL；存在时优先于文本，使用 window.Image 加载，onload 后 drawImage 并 toDataURL，onerror 清空水印。"}
- {"name":"width","type":"number","default":"120","notes":"水印内容绘制宽度；Canvas 总宽 = width + gap[0]。"}
- {"name":"height","type":"number","default":"60","notes":"水印内容绘制高度；Canvas 总高 = height + gap[1]。"}
- {"name":"rotate","type":"number","default":"-22","notes":"旋转角度（度），绘制前 ctx.rotate(rotate * Math.PI / 180)。"}
- {"name":"fontSize","type":"number","default":"16","notes":"文本模式字号；行高固定 fontSize * 1.5。"}
- {"name":"fontColor","type":"string","default":"\"rgba(0,0,0,0.15)\"","notes":"文本模式填充色（硬编码默认值，不来自 token）。"}
- {"name":"fontFamily","type":"string","default":"undefined","notes":"为空时读取容器 getComputedStyle 的 --winery-font-body，再回退 sans-serif。"}
- {"name":"zIndex","type":"number","default":"10","notes":"覆盖层内联 zIndex。"}
- {"name":"gap","type":"[number, number]","default":"[120, 100]","notes":"Canvas 宽高附加量与重复间距；normalizeGap 对非数组或缺项/非有限数逐项回退默认 [120, 100]（gap=[40] → [40, 100]）。"}
- {"name":"onRemove","type":"() => void","default":"undefined","notes":"覆盖层节点被从容器移除时由 MutationObserver 调用；通过 ref 保持最新回调；未传时不注册观察器。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在覆盖层之前的内容节点。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-watermark 拼接后落根 div。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"落根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"—","notes":"展开到根 div；data-testid/id 等可透传。"}

### 事件签名

- {"name":"onRemove","signature":"() => void","notes":"仅 React；容器子树中移除节点 === overlayRef.current 时调用一次。未传则不安装观察器。"}
- {"name":"（无其他回调）","signature":"—","notes":"图片加载成功/失败无回调；通过 overlay 是否出现体现。"}

### 插槽

- {"name":"children","notes":"水印覆盖的内容；渲染在根 div 内、overlay 之前。"}

### 状态契约

- gap 经 normalizeGap(gap) 归一：x = 数组且 Number.isFinite(gap[0]) ? gap[0] : 120；y 同理回退 100；dataUrl 初始为空字符串，useEffect 依赖 [contentKey, image, width, height, rotate, fontSize, fontColor, fontFamily, gapX, gapY]。
- 若 contentKey 与 image 均为空：setDataUrl("") 并直接返回，不创建 canvas。
- 文本模式：创建 canvas（width=width+gap[0]，height=height+gap[1]），translate 到中心、按 rotate 旋转；读取容器 --winery-font-body 计算字体；逐行 fillText 居中绘制（lineHeight=fontSize*1.5，startY=-(lines-1)*lineHeight/2），随后 canvas.toDataURL() 写入 dataUrl。
- 图片模式：new window.Image()，onload 时 active 检查后 drawImage(img, -width/2, -height/2, width, height) 并 toDataURL；onerror 置空 dataUrl；effect cleanup 将 active=false 忽略过期的异步回调。
- overlay 仅在 dataUrl 非空时渲染；zIndex 与 backgroundImage url(dataUrl) 写入内联 style；MutationObserver 监听 childList+subtree，移除节点匹配 overlayRef.current 时调用最新 onRemove。
- React 端 MutationObserver 的 effect 依赖 [onRemove] 且回调经 onRemoveRef 更新；卸载时 disconnect。
- 创建 canvas 后若 canvas.getContext("2d") 返回 null：setDataUrl("") 并 return，不调用 translate/rotate，不抛错。

### 组合约束

- 通常包裹敏感内容区域（表格、详情、预览面板），根容器需有可定位尺寸（.wui-watermark position: relative）。
- 覆盖层 aria-hidden="true" 且 pointer-events: none，不干扰子内容交互与读屏。
- Vue 端通过 remove 事件对齐 React onRemove；若需要图片水印，注意图片加载异步，overlay 稍后出现。

### 设计令牌

- {"name":"--winery-font-body","usage":"fontFamily 未传时由 JS getComputedStyle 读取作为 Canvas 字体缺省值；watermark.css 本身不直接引用任何 --winery-* 令牌"}

### 允许定制

- 通过 props 定制内容、尺寸、旋转、字号/颜色/字体、间距与 zIndex；图片水印用 image 替换文字。
- 通过根节点 ...rest/className/style 定制容器；覆盖层样式固定依赖内联 zIndex/backgroundImage 与共享 CSS。
- 组件未定义 --wui-watermark-* 局部变量；默认 fontColor 为硬编码 rgba。

### 禁止做法

- 不要在缺失 Canvas 2D 上下文时期待水印渲染：getContext("2d") 为空会静默清空 dataUrl，无 overlay。
- 不要依赖非二元数组或非有限数 gap 原样生效：normalizeGap 会逐项回退默认 [120, 100]；0 或负有限数仍按传入值使用。
- 不要同时传 content 与 image 并期待两者叠加；源码只走图片分支。
- 不要依赖 onRemove 自动重建水印；它只是通知，恢复需调用方自行处理。
- 不要在 React 端未传 onRemove 时期待移除检测；观察器不会安装。
- 不要假定图片加载失败会显示占位；失败后 dataUrl 为空且无 overlay。

### 跨平台及环境适配

- 仅 React Web；无 motion/第三方运行时依赖；需要 DOM Canvas 2D 与 MutationObserver。
- Vue 对应 components/vue/watermark.vue：默认导出 SFC，props 基本一致但无 onRemove prop，改为声明 emits ["remove"] 且与 React 对齐触发；默认 slot 替代 children；inheritAttrs:false 且 v-bind="$attrs" 落根 div；style/className props 与 class attrs 合并根节点。
- Vue 在 onMounted 生成水印并始终安装 observer（不依赖监听器是否存在），watch 相关 props 重算；React 用 effect 实现，onRemove 存在才安装 observer；Vue 端 normalizedGap 为 computed，React 每次渲染调用 normalizeGap。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/watermark.jsx:1-133",
      "components/css/watermark.css:1-11"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3b 批 39 条用例；Watermark 覆盖 4 条（React 2 + Vue 2）：空内容不创建 canvas、多行文本/Canvas 参数与覆盖层、MutationObserver onRemove/remove、Vue slot/attrs、图片成功与失败降级；回归文件 18 条跨批用例中 1 条本条回归（双端）覆盖 getContext(\"2d\") 为 null 的守卫与 gap=[40] 归一为 [40,100]。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器 Canvas 像素输出、图片跨域/加载耗时、屏幕阅读器、触屏、GPU 或 Flutter 验收；仅在 jsdom 中用假 Canvas/Image 验证参数与 DOM 行为。"
  },
  "gaps": [
    "未验证真实 Canvas 渲染像素与字体加载后的视觉效果；测试使用 getContext/toDataURL/Image 桩。",
    "Vue 端 dispose 与重复生成时的 MutationObserver 防抖/竞态未在真实浏览器验证。",
    "fontFamily 读取 --winery-font-body 在 jsdom 中得到空串，仅间接验证回退逻辑。"
  ]
}
```

<a id="component-typography"></a>
## Typography

稳定ID：`component.typography`

源码：[components/react/typography.jsx](./source/components/react/typography.jsx.txt)、[components/css/typography.css](./source/components/css/typography.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要语义化标题（h1–h5 样式，按 level 切换字号令牌）与 title 的 secondary/success/warning/danger 类型。
- 需要正文 Text/Paragraph 的语义标签切换（span/code/mark/u/del/strong）与 type/disabled/mark/code 修饰。
- 需要 Link 在 target="_blank" 时自动补充 rel="noopener noreferrer"，并与调用方 rel 合并去重。

### 何时不用

- 需要 strong/underline/delete 专属 CSS 类时不要依赖：源码只加语义标签，不生成对应修饰类。
- 需要同时启用多个语义修饰并精确控制优先级时注意：Text 与 Paragraph 的优先级不同（Text: code > mark > underline > delete > strong；Paragraph 内层: strong > underline > delete > code > mark）。
- 需要 Link 的 rel 只包含调用方原值时注意：target="_blank" 会追加 noopener noreferrer 并按空白切分去重（保留先出现的 token 顺序）；非 _blank 时保留调用方 rel，未传 rel 且非 _blank 时不输出 rel。
- 不要向 Title 传非数字 level 并期待可预测标签：Number(level) 后截断并 clamp 到 1–5，非有限数回退 1（如 9→h5、0→h1、NaN→h1）。
- 需要表单标签样式时不要用 Typography 充当 Label。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件模块顶部自动 import ../css/typography.css。
- React 导出：TypographyTitle、TypographyText、TypographyParagraph、TypographyLink 四个命名函数；Typography 命名对象（Title/Text/Paragraph/Link）与默认导出同一对象；没有单独默认导出的子组件。
- 每个子组件都把 ...rest 展开到语义根元素，因此 id、data-*、aria-*、onClick 等原生属性可透传（className/style 由组件合并，或被显式覆盖）。
- Text/Paragraph 的 delete prop 在源码中解构别名 del；JSX 需写 delete（React prop）且不产生 delete 修饰类。
- Paragraph 根为 p，内部按优先级只包裹一层语义标签；Title 根为 h${safeLevel}（Number 转换、截断并 clamp 1–5，非有限数回退 1）。
- TypographyLink 对 rel 合并：tokens = [rel, target === "_blank" ? "noopener noreferrer" : ""] 按空白切分去重后 join；无 token 时为 undefined，rel 写在 ...rest 之后并使用合并结果。

### 真实导入与路径基准

- {"syntax":"import { TypographyTitle, TypographyText, TypographyParagraph, TypographyLink, Typography } from '../components/react/typography.jsx';","relativeTo":"tests","path":"components/react/typography.jsx","exportName":"named","kind":"named"}
- {"syntax":"import Typography from '../components/react/typography.jsx';","relativeTo":"tests","path":"components/react/typography.jsx","exportName":"default","kind":"default-namespace-object"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"无状态函数组件"}
- {"path":"components/css/typography.css","moduleSpecifier":"../css/typography.css","relativeTo":"components/react","role":"模块级自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Typography exports namespace object and TypographyTitle renders heading with level/type/rest","minimal":true,"scenario":"最小可用：<TypographyTitle level={2} type=\"danger\">标题</TypographyTitle> 与命名导出身份检查"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React TypographyText resolves semantic tags by priority and adds type/disabled/mark/code classes","minimal":false,"scenario":"Text 语义标签优先级与 type/disabled/mark/code 类名"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React TypographyParagraph wraps inner semantic tags and TypographyLink adds rel for _blank","minimal":false,"scenario":"Paragraph 内层包裹、props 透传与 Link _blank rel 强制覆盖"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Typography clamps Title level and merges Link rel on both platforms","minimal":false,"scenario":"React/Vue Title level=9 钳制为 h5、level=0 钳制为 h1；Link target=_blank 时 React rel=\"noopener\" 去重为 \"noopener noreferrer\"、Vue rel=\"nofollow\" 合并为 \"nofollow noopener noreferrer\"，非 _blank 保留 rel=\"nofollow\""}

### 属性与默认值

- {"name":"TypographyTitle.level","type":"number","default":"1","notes":"Number(level) 后截断并 clamp 到 1–5（非有限数回退 1），根标签为 h${safeLevel}；CSS 定义 1–5 的字号/行高。"}
- {"name":"TypographyTitle.type","type":"string","default":"undefined","notes":"真值时追加 wui-typography-title--${type}；CSS 支持 secondary/success/warning/danger。"}
- {"name":"TypographyTitle.children","type":"ReactNode","default":"undefined","notes":"标题内容。"}
- {"name":"TypographyText.type","type":"string","default":"undefined","notes":"追加 wui-typography-text--${type}；CSS 支持 secondary/success/warning/danger。"}
- {"name":"TypographyText.disabled","type":"boolean","default":"false","notes":"追加 wui-typography-text--disabled（opacity 0.5、cursor not-allowed）。"}
- {"name":"TypographyText.mark","type":"boolean","default":"false","notes":"参与标签优先级（code > mark > underline > delete > strong），并且为真时追加 --mark 类。"}
- {"name":"TypographyText.code","type":"boolean","default":"false","notes":"最高优先级标签 code；追加 --code 类。"}
- {"name":"TypographyText.underline","type":"boolean","default":"false","notes":"生成 <u> 标签，无对应 CSS 修饰类。"}
- {"name":"TypographyText.delete","type":"boolean","default":"false","notes":"源码解构为 delete: del，生成 <del> 标签，无修饰类。"}
- {"name":"TypographyText.strong","type":"boolean","default":"false","notes":"最低优先级语义标签 <strong>，无修饰类。"}
- {"name":"TypographyParagraph.type / disabled / mark / code / underline / delete / strong","type":"与 TypographyText 同名同语义","default":"false / undefined","notes":"根为 p；内层按 strong > underline > delete > code > mark 选择唯一语义包裹标签；类仅含 type/disabled/mark/code。"}
- {"name":"TypographyLink.href","type":"string","default":"undefined","notes":"写入 a.href。"}
- {"name":"TypographyLink.target","type":"string","default":"undefined","notes":"写入 a.target；等于 \"_blank\" 时 rel 合并追加 \"noopener noreferrer\"，否则只保留调用方 rel。"}
- {"name":"TypographyLink.rel","type":"string","default":"undefined","notes":"调用方 rel；与 target=\"_blank\" 追加的 \"noopener noreferrer\" 按空白切分合并去重（保留先出现顺序），全部为空时输出 undefined。"}
- {"name":"（四个子组件通用）className / style","type":"string / CSSProperties","default":"undefined","notes":"className 与基础类拼接；style 原样传到根元素。"}
- {"name":"...rest","type":"原生语义元素属性","default":"—","notes":"展开到各自根元素（Title hN、Text 语义标签、Paragraph p、Link a）；Link 的 href/target/rel 由显式 prop 渲染并覆盖 rest 中同名键（rel 与 target 合并）。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"不声明业务事件；四个子组件都把原生事件随 ...rest 透传到根元素（如 Link 的 onClick、Text 的 onCopy）。"}

### 插槽

- {"name":"children","notes":"四个子组件均渲染 children 到语义根元素或 Paragraph 内层语义包裹标签中。"}

### 状态契约

- 全部为纯展示无内部状态；className 由基础类 + 修饰类 + 调用方 className 拼接过滤空值。
- TypographyTitle 动态标签 h${safeLevel}；level 经 Number 转换，非有限数回退 1，Math.trunc 后 clamp 1–5。
- resolveTextTag 优先级：code > mark > underline > delete > strong > span。
- TypographyParagraph 内层包裹优先级：strong > underline > delete > code > mark > 直出文本；根类只追加 type/disabled/mark/code，与 Text 类规则一致；此优先级与 Text 不同。
- TypographyLink rel 计算：tokens = [rel, target === "_blank" ? "noopener noreferrer" : ""] 按空白切分去重后 join；空结果输出 undefined；渲染在 ...rest 之后，不丢弃调用方自定义 token。
- 所有组件依赖 typography.css 提供字体/层级/颜色/间距；.wui-typography 包装类在 React 端未被任何子组件使用。

### 组合约束

- 常组合使用：Title 作为区块标题、Paragraph 作为正文、Text 强调行内片段、Link 提供跳转。
- 与 CSS 类边界：type 取值只有 secondary/success/warning/danger 在 typography.css 有样式，其他值只产生无效类名。
- Paragraph 的默认下边距为 2×base-unit，标题 margin 为 0；需要垂直节奏时在父容器控制。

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

- 通过 type 选择语义颜色；通过 mark/code 切换语义标签与修饰类；className/style/...rest 扩展根元素。
- 标题层级通过 level 选择 h1–h5 与对应令牌字号；组件未定义 --wui-typography-* 局部变量。
- React 端可用 Typography.Title 等命名空间对象或直接命名导入；不支持 contentEditable/省略号展开（CSS 无相关类）。

### 禁止做法

- 不要同时依赖 Text 与 Paragraph 对同一组布尔修饰给出相同标签：两者优先级不同。
- 不要期望 underline/delete/strong 产生样式类；源码仅切换语义标签。
- 不要依赖 TypographyLink 原样输出调用方 rel 字符串：target="_blank" 时会追加 "noopener noreferrer" 并去重空白 token，非 _blank 才保留原 token 集合。
- 不要依赖 TypographyTitle level 原样拼成 hN：源码会截断并 clamp 到 1–5，非有限数回退 1。
- 不要在 Vue 中从 typography.vue 导入 TypographyTitle 等子组件：Vue 拆分为独立 SFC 文件且 typography.vue 仅导出包装容器。
- 不要期望 React 组件根节点带 .wui-typography 包装类；该类只被 Vue typography.vue 使用。

### 跨平台及环境适配

- 仅 React Web；无运行时第三方依赖；CSS 由模块自动加载。
- Vue 对应 components/vue/typography.vue（包装 div.wui-typography + 默认插槽 + className prop；import typography.css）以及独立 SFC：typography-title.vue（level 默认 1、type、className/style，safeLevel clamp 1–5 后 component :is=h${safeLevel}）、typography-text.vue（type/disabled/mark/code/underline/delete/strong）、typography-paragraph.vue（同名布尔、内层 strong>underline>delete>code>mark）、typography-link.vue（href/target/rel/className/style，mergedRel 合并去重）。
- Vue 的 typography.vue 与 4 个子组件 SFC（typography-title/text/paragraph/link.vue）均自动 import ../css/typography.css；子组件可独立使用。
- Vue 子组件均 defineOptions({ inheritAttrs: false }) 并 v-bind="$attrs" 到语义根元素；className 与 class attrs 合并，style 为声明 prop。Vue Typography 无命名空间对象导出，需分别导入 5 个 SFC。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/typography.jsx:1-134",
      "components/css/typography.css:1-71"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3b 批 39 条用例；Typography 覆盖 6 条（React 3 + Vue 3）：导出/命名空间身份、Title level/type/rest、Text 标签优先级与类、Paragraph 内层包裹与 Link rel 合并、Vue 包装/标题/文本/段落/链接 attrs 与类合并；回归文件 18 条跨批用例中 1 条本条回归（双端）覆盖 Title level clamp（9→h5、0→h1）与 Link rel 合并去重。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器排印/行高/换行/读屏语义验收；仅在 jsdom 中验证标签、类与属性。"
  },
  "gaps": [
    "未验证段落内同时多个布尔修饰的视觉与语义组合，仅验证优先级所产生标签。",
    "未在真实浏览器验证 Link 合并 rel（含重复 token 去重）在真实导航/安全策略下的行为。"
  ]
}
```

<a id="component-statistic"></a>
## Statistic

稳定ID：`component.statistic`

源码：[components/react/statistic.jsx](./source/components/react/statistic.jsx.txt)、[components/css/statistic.css](./source/components/css/statistic.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要展示关键指标/概览数字，搭配标题、前后缀（货币符号、单位）。
- 需要控制小数位 precision 或千分位分隔符 groupSeparator，或用 formatter 完全自定义显示。
- 需要在加载中通过 loading 降低数值不透明度并标记 aria-busy。

### 何时不用

- 需要趋势图/迷你图表时不要使用：Statistic 仅文本数值，无图表能力。
- 需要加载骨架/占位图形时不要依赖 loading：源码仅加 wui-statistic--loading（数值 opacity 0.5）与 aria-busy=true，不渲染 spinner/骨架。
- 希望 formatter 仍自动应用 precision/groupSeparator 时不要使用：源码中 formatter 直接接收原始 value，跳过格式化管线。
- 需要 children 或自定义标题/前后缀插槽时 React 端不要使用：仅支持 title/prefix/suffix props（Vue 端支持 title/prefix/suffix 命名插槽）。
- 需要 NaN/Infinity 格式化保护时不要使用：非 number 直接 String(value)，数字精度与分隔处理未覆盖特殊值。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件自动 import ../css/statistic.css。
- React 端命名导出 Statistic 与默认导出一致；无状态，仅根据 props 计算 display 字符串。
- formatNumber 规则：null/undefined/空串 -> 空串；typeof value !== number -> String(value)；precision 为 undefined/null 时用 String(value)（保留原始小数，不四舍五入）；否则 digits = Number.isFinite(Number(precision)) ? Math.min(20, Math.max(0, Math.trunc(Number(precision)))) : 0 后 value.toFixed(digits)。
- groupSeparator 为真值时按 split('.') 对整数部分用 /\B(?=(\d{3})+(?!\d))/g 插入分隔符，小数部分保留；groupSeparator 为空串时不分隔。
- 根 div 接收 ...rest/className/style 与 aria-busy={loading || undefined}；title/prefix/suffix 经 hasContent 判断渲染（0 渲染；undefined/null/false/空串不渲染），value 始终渲染在 .wui-statistic__value（应用 valueStyle）。

### 真实导入与路径基准

- {"syntax":"import { Statistic } from '../components/react/statistic.jsx';","relativeTo":"tests","path":"components/react/statistic.jsx","exportName":"Statistic","kind":"named"}
- {"syntax":"import Statistic from '../components/react/statistic.jsx';","relativeTo":"tests","path":"components/react/statistic.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"无状态函数组件"}
- {"path":"components/css/statistic.css","moduleSpecifier":"../css/statistic.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Statistic exports default === named and formats numbers with grouping and precision","minimal":true,"scenario":"最小可用：<Statistic title=\"总销售额\" value={1234567.891} prefix=\"¥\" suffix=\"元\" />"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Statistic uses formatter raw value, keeps strings/zero, and exposes loading/rest","minimal":false,"scenario":"formatter 原始值、字符串/null/0 边界、loading/aria-busy 与 rest"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Statistic renders zero title/prefix/suffix and clamps precision on both platforms","minimal":false,"scenario":"title/prefix/suffix=0 在 React/Vue 均渲染为 0；value=1.6 precision=-2 经 clamp 到 0 位输出 2"}

### 属性与默认值

- {"name":"title","type":"ReactNode","default":"undefined","notes":"经 hasContent 判断：undefined/null/false/空串不渲染，0 会渲染为 div.wui-statistic__title。"}
- {"name":"value","type":"number | string | null | undefined","default":"undefined","notes":"待展示值；null/undefined/空串显示为空串，0 正常显示 0，非 number 直接 String(value)。"}
- {"name":"precision","type":"number","default":"undefined","notes":"为 undefined/null 时保留原始小数；否则 Number(precision) 截断并 clamp 0–20（非有限数取 0）后对 number 使用 toFixed(digits)。对非 number 无影响。"}
- {"name":"prefix","type":"ReactNode","default":"undefined","notes":"经 hasContent 判断：0 会渲染，undefined/null/false/空串不渲染；渲染为 span.wui-statistic__prefix。"}
- {"name":"suffix","type":"ReactNode","default":"undefined","notes":"经 hasContent 判断：0 会渲染，undefined/null/false/空串不渲染；渲染为 span.wui-statistic__suffix。"}
- {"name":"valueStyle","type":"CSSProperties","default":"undefined","notes":"仅应用到 span.wui-statistic__value。"}
- {"name":"loading","type":"boolean","default":"false","notes":"追加 wui-statistic--loading 并设置 aria-busy={true}；不改变显示值。"}
- {"name":"formatter","type":"(value: any) => ReactNode","default":"undefined","notes":"提供时直接以原始 value 调用，不再做 precision/groupSeparator 格式化；返回值直接渲染到 value span。"}
- {"name":"groupSeparator","type":"string","default":"\",\"","notes":"真值时对整数部分插入千分位；传空串关闭分组。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-statistic 及 loading 类拼接后落根 div。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"落根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"—","notes":"展开到根 div；data-testid/id/onClick 等可透传，aria-busy 由组件计算覆盖。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"无自定义事件；原生事件可通过 ...rest 绑定到根 div。"}

### 插槽

- {"name":"（无插槽）","notes":"React 端仅通过 title/prefix/suffix props 渲染，不接收 children；Vue 端有 title/prefix/suffix 命名插槽。"}

### 状态契约

- 无内部状态。display = formatter ? formatter(value) : formatNumber(value, precision, groupSeparator)。
- formatNumber：空值（null/undefined/空串）返回空串；非 number 返回 String(value)；number 且 precision 有值（非 undefined/null）时 digits = Number.isFinite(Number(precision)) ? Math.min(20, Math.max(0, Math.trunc(Number(precision)))) : 0 并 toFixed(digits)，否则 String(value) 保留原始小数。
- groupSeparator 为 truthy 时仅对整数部分插入分隔符，保留小数部分；为空串时不分隔。
- 根节点 aria-busy 仅在 loading 为真时输出 true，否则不输出属性；loading 类只影响 value 的 opacity。
- title/prefix/suffix 经 hasContent 判断：undefined/null/false/空串不渲染；0 视为有内容并渲染对应节点。

### 组合约束

- 常以 grid/flex 卡片组排列多个指标；配合 Surface/Card 呈现概览数据。
- 与 Typography 的边界：Statistic 自己以 display 字体和展示字号呈现数值，不需要再嵌 Typography。
- formatter 可返回任意 ReactNode（如带单位的组合节点），但 Vue 端插值会字符串化，跨端复用应返回字符串。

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

- formatter 完全接管数值显示；valueStyle 仅定制数值 span；根 className/style 定制容器布局（未定义 --wui-statistic-* 局部变量）。
- type 等文本颜色不在组件内实现；需要颜色时包 Typography 或通过 className 覆盖。

### 禁止做法

- 不要期待 loading 显示骨架/占位符或阻止数值渲染；源码仍渲染 value 并只降透明度。
- 不要在 formatter 存在时假设 precision/groupSeparator 仍生效；格式化管线被完全绕过。
- 不要用空字符串/false/null/undefined 作为 title/prefix/suffix 并期待节点存在；hasContent 为真时渲染（0 会正常渲染）。
- 不要给 React Statistic 传 children 期待插槽内容；组件不读取 children（未声明且被其余属性处理忽略）。
- 不要把 Vue 的 formatter 返回值当作 VNode 渲染；插值会转为字符串。

### 跨平台及环境适配

- 仅 React Web；无第三方运行时依赖。
- Vue 对应 components/vue/statistic.vue：默认导出 SFC，inheritAttrs:false 且 v-bind="$attrs" 落根 div；title/prefix/suffix 类型为 [String, Number, Object]，支持 VNode 并以 component :is 渲染，也支持同名命名插槽；valueStyle/className/style props 与 class attrs 合并且 style 落根。
- Vue 无默认插槽/children；formatter 结果经模板插值显示（通常为字符串）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/statistic.jsx:1-64",
      "components/css/statistic.css:1-34"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3b 批 39 条用例；Statistic 覆盖 4 条（React 2 + Vue 2）：默认/精度/分隔符格式化、formatter 原始值、字符串/null/0、loading/aria-busy、rest、Vue valueStyle/attrs、title/prefix/suffix 命名插槽与 VNode title；回归文件 18 条跨批用例中 1 条本条回归（双端）覆盖零值 title/prefix/suffix 渲染与 precision=-2 clamp 到 0 位。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证文本与 DOM 属性。"
  },
  "gaps": [
    "未在真实浏览器验证大字号数值溢出/截断策略（CSS 无 overflow 处理）。",
    "Vue 端 formatter 返回 VNode/对象的渲染方式未覆盖，测试仅用字符串。",
    "极大/极小数字的 String(value) 指数记法未纳入契约断言。"
  ]
}
```

<a id="component-segmented"></a>
## Segmented

稳定ID：`component.segmented`

源码：[components/react/segmented.jsx](./source/components/react/segmented.jsx.txt)、[components/css/segmented.css](./source/components/css/segmented.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 2–5 个互斥选项间切换（视图模式、时间范围、排序方式），特别是需要 radiogroup 语义与键盘导航。
- 需要滑动高亮指示器随选中项移动，支持 block 占满宽度与 small/large 尺寸。
- 需要受控 value 或 defaultValue 非受控，并在 onChange 中获取选中值。

### 何时不用

- 需要内容区大面积切换/带面板懒加载时不要使用：改用 Tabs；Segmented 只返回值。
- options 传字符串数组时不要使用：源码按 option.value/option.label/option.disabled 访问对象字段，不做字符串归一化。
- 全局 disabled 时组件不处理键盘导航：handleKeyDown 在 disabled 为真时直接 return（不 preventDefault、不移动焦点、不触发 onChange），pick 同样拒绝选择。
- 需要受控模式下焦点与选中同步时注意：键盘处理会 pick(next) 后聚焦下一项，但受控 value 未更新时 tabindex/aria-checked 仍指向旧值。
- 需要确保指示器不依赖布局测量时的 SSR/jsdom 精确像素：thumb 依赖 offsetLeft/offsetWidth（非布局环境为 0）。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件自动 import ../css/segmented.css。
- React 端命名导出 Segmented 与默认导出一致；依赖 react 19.3.1（useLayoutEffect/useEffect/ResizeObserver 可选）。
- options 项结构应为 { label: ReactNode|string, value: string|number, icon?: ReactNode, disabled?: boolean }；字符串选项不会被归一化。
- 根 div.wui-segmented 带 role=radiogroup，接收 ...rest/className/style；内部始终渲染 div.wui-segmented__thumb（aria-hidden=true）。
- thumb 通过 item.offsetLeft/offsetWidth 设置内联 width/transform/opacity；window resize 与 ResizeObserver（存在时）重算；卸载清理监听与 observer。
- 键盘处理 handleKeyDown 在全局 disabled、event.defaultPrevented 或修饰键（alt/ctrl/meta）时直接忽略，无启用项也直接返回。

### 真实导入与路径基准

- {"syntax":"import { Segmented } from '../components/react/segmented.jsx';","relativeTo":"tests","path":"components/react/segmented.jsx","exportName":"Segmented","kind":"named"}
- {"syntax":"import Segmented from '../components/react/segmented.jsx';","relativeTo":"tests","path":"components/react/segmented.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useCallback/useEffect/useLayoutEffect/useRef/useState"}
- {"path":"components/css/segmented.css","moduleSpecifier":"../css/segmented.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Segmented exports default === named and selects the first enabled option by default","minimal":true,"scenario":"最小可用：<Segmented options={[{ label: '列表', value: 'list' }, ...]} />"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Segmented supports block/size/disabled props and uncontrolled/controlled click behavior","minimal":false,"scenario":"block/size/disabled、受控与非受控点击与禁用值回退"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Segmented navigates enabled options with arrow/Home/End keys and ignores modifier keys","minimal":false,"scenario":"方向键跳过禁用项、Home/End、修饰键忽略与焦点移动"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Segmented ignores keyboard navigation when globally disabled on both platforms","minimal":false,"scenario":"React/Vue 全局 disabled 下对按钮派发 ArrowRight 与 End 不触发 onChange/update:modelValue/change；方向键/Home/End 正常启用项导航仍由 E3b 用例覆盖"}

### 属性与默认值

- {"name":"options","type":"Array<{ label?: ReactNode|string, value: string|number, icon?: ReactNode, disabled?: boolean }>","default":"[]","notes":"必须传对象数组；字符串选项不会归一化，字段缺失会导致 key/比较异常。"}
- {"name":"value","type":"string | number | undefined","default":"undefined","notes":"受控值；若指向禁用项或不存在，currentValue 回退到首个启用项；无启用项则 undefined。"}
- {"name":"defaultValue","type":"string | number | undefined","default":"undefined","notes":"非受控初始值；同样受禁用/不存在回退约束。"}
- {"name":"onChange","type":"(value: string | number) => void","default":"undefined","notes":"点击/键盘选择启用项时触发，仅传 value。"}
- {"name":"size","type":"\"default\" | \"small\" | \"large\" | string","default":"\"default\"","notes":"非 default 时追加 wui-segmented--${size}；CSS 仅定义 small/large。"}
- {"name":"block","type":"boolean","default":"false","notes":"追加 wui-segmented--block 并让选项 flex 等分。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"所有按钮 disabled；pick 与 handleKeyDown 在全局 disabled 时直接 return（不 preventDefault、不聚焦、不触发 onChange）。"}
- {"name":"className","type":"string","default":"undefined","notes":"与基础类/block/size 类拼接后落根 div。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"落根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"—","notes":"展开到根 div；role 固定 radiogroup（后写覆盖）。data-testid/id 等透传。"}

### 事件签名

- {"name":"onChange","signature":"(value: string | number) => void","notes":"仅选中启用项时调用；受控模式下仍需父级回写 value 才能更新高亮/tabindex。"}
- {"name":"（无其他回调）","signature":"—","notes":"原生事件可随 ...rest 落根 div；按钮 click/键盘事件为内部处理。"}

### 插槽

- {"name":"（无插槽）","notes":"选项内容由 options 的 label/icon 渲染；不支持自定义 item 插槽/渲染函数。"}

### 状态契约

- 选择值归一化：isControlled = value !== undefined；requestedValue = (isControlled ? value : innerValue) ?? fallbackValue；currentValue 仅在启用项命中时保留，否则回退 enabledIndexes[0] 的值；无启用项时为 undefined。
- activeIndex = options.findIndex(value === currentValue && !disabled)；entryIndex = activeIndex >= 0 ? activeIndex : enabledIndexes[0] ?? -1，用于 roving tabindex（仅一个 tabIndex=0）。
- pick(option)：option 不存在/禁用或全局 disabled 时直接 return；非受控先写 innerValue 再调用 onChange(option.value)。
- handleKeyDown：全局 disabled、defaultPrevented 或 alt/ctrl/meta 时直接 return；无启用项也 return；ArrowRight/ArrowDown 向后循环、ArrowLeft/ArrowUp 向前循环、Home/End 到首尾（全部在 enabledIndexes 内，跳过禁用项）；随后 preventDefault、pick(options[next])、focus(itemRefs[next])。
- thumb 样式由 updateThumb 设置：无对应项时 width=0px、transform=translateX(0)、opacity=0；存在时 opacity=1、width=item.offsetWidth px、transform=translateX(item.offsetLeft px)。useLayoutEffect 在依赖 currentValue/options 变化时更新；window resize 与 ResizeObserver（若存在）监听容器。
- 点击与键盘在受控模式下都不改写 value；父级不回写时高亮与 aria-checked 保持在旧选中项。

### 组合约束

- 用于表格/卡片列表的视图模式切换、仪表盘时间粒度切换等少量互斥选项场景。
- 与 Tabs 的边界：Tabs 适合内容面板切换；Segmented 只返回选中值，由父级驱动内容。
- CSS thumb 过渡使用 --winery-motion-navigation-*，在 prefers-reduced-motion: reduce 下取消过渡。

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

- 通过 size（small/large）、block、className/style 定制外观；options.label/icon 定制按钮内容（组件无插槽）。
- 组件未定义 --wui-segmented-* 局部变量；指示器位置由 JS 内联样式驱动而非纯 CSS。

### 禁止做法

- 不要传字符串数组作为 options；源码未做字符串归一化。
- 不要在全局 disabled 下期待键盘导航选中或 preventDefault/聚焦副作用；handleKeyDown 与 pick 在 disabled 时直接 return。
- 不要在受控模式下依赖键盘操作后 DOM 立即切换选中；必须父级更新 value。
- 不要传 size 任意字符串期待样式支持；CSS 仅有 small/large 修饰类。
- 不要在严格 SSR 首屏依赖指示器精确位置/尺寸；thumb 初始基于 offset 测量（无布局时为 0）。

### 跨平台及环境适配

- 仅 React Web；依赖 ResizeObserver 可选（存在时使用）；无 motion 库依赖。
- Vue 对应 components/vue/segmented.vue：默认导出 SFC，props 含 modelValue（String|Number，default undefined）与 defaultValue；emits ["update:modelValue", "change"]，值回传与 React onChange 对齐。
- Vue inheritAttrs:false 且 v-bind="$attrs" 落根 div（class attrs 与 rootClass 合并）；className/style props 作用根节点。
- Vue updateThumb 在 onMounted 与 watch([currentValue, optionsSignature]) 的 nextTick 后执行，optionsSignature 仅包含 value+label，disabled/icon 单独变化不会触发 thumb 重算；键盘后续聚焦在 nextTick 中执行。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/segmented.jsx:1-158",
      "components/css/segmented.css:1-81"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3b 批 39 条用例；Segmented 覆盖 6 条（React 4 + Vue 2）：默认首个启用项、thumb/ARIA、block/size/disabled、受控与非受控点击、禁用值回退、方向键/Home/End/修饰键、空选项与全禁用、Vue 事件/attrs/键盘；回归文件 18 条跨批用例中 1 条本条回归（双端）覆盖全局 disabled 时键盘不触发 onChange/update:modelValue。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器指示器滑动动画/像素测量、屏幕阅读器、触屏、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM、样式内联值与键盘事件。"
  },
  "gaps": [
    "thumb 几何依赖 offsetLeft/offsetWidth，jsdom 中恒为 0，未验证真实布局与动画过渡。",
    "Vue optionsSignature 对 disabled/icon 变更不重算 thumb 的边界未单测覆盖。",
    "未在真实浏览器验证全局 disabled 下键盘/指针交互的焦点与 pointer 副作用（键盘不触发回调已在 jsdom 验证）。"
  ]
}
```

<a id="component-transfer"></a>
## Transfer

稳定ID：`component.transfer`

源码：[components/react/transfer.jsx](./source/components/react/transfer.jsx.txt)、[components/css/transfer.css](./source/components/css/transfer.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在来源列表与目标列表之间批量分配条目（双列表穿梭）并回传新 targetKeys。
- 需要两侧独立搜索（按 title 小写包含过滤）、选中计数、全禁用/单项禁用控制。
- 需要受控 targetKeys 或非受控 defaultTargetKeys，并与 Vue 端共享 change 载荷结构。

### 何时不用

- 选项很少时不要使用：少量二选/多选改用 checkbox 组更轻量。
- 需要自定义行渲染、selectAll/跨页勾选或大规模虚拟滚动时不要使用：组件无 renderItem prop/slot、无全选按钮与虚拟化。
- 需要搜索时选中项自动清理或移动按钮只移动可见项时注意：选中状态跨搜索保留，移动时包含被搜索隐藏的已选项。
- 需要 titles 长度校验时不要依赖：titles[0]/titles[1] 缺项（undefined/null）会回退到 "Source"/"Target"，非数组按 [] 处理；dataSource 重复 key 未做去重校验。
- 需要 onChange 在无移动时也触发时不要依赖：选中为空或 moved 为空时直接 return。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件自动 import ../css/transfer.css。
- React 端命名导出 Transfer 与默认导出一致；依赖 react 19.3.1（useMemo/useState）。
- dataSource 项结构为 { key: string|number, title: ReactNode|string, disabled?: boolean }；key 用于 includes 判断与渲染 key，必须唯一。
- 根 div.wui-transfer 接收 ...rest/className/style；结构固定为左列表、操作按钮区、右列表三段。
- 搜索过滤仅匹配 String(item.title ?? '').toLowerCase().includes(search.toLowerCase())；计数显示 selected.length / 该侧全部条目数（非过滤后数量）。
- 移动载荷：onChange(nextTargetKeys, direction, movedKeys)，direction 为 "right" 或 "left"，movedKeys 为本次移动的 key 数组；React 与 Vue change 载荷一致。
- titles 默认 ["Source", "Target"]；safeTitles = Array.isArray(titles) ? titles : []，leftTitle = safeTitles[0] ?? "Source"，rightTitle = safeTitles[1] ?? "Target"。

### 真实导入与路径基准

- {"syntax":"import { Transfer } from '../components/react/transfer.jsx';","relativeTo":"tests","path":"components/react/transfer.jsx","exportName":"Transfer","kind":"named"}
- {"syntax":"import Transfer from '../components/react/transfer.jsx';","relativeTo":"tests","path":"components/react/transfer.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useMemo/useState"}
- {"path":"components/css/transfer.css","moduleSpecifier":"../css/transfer.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Transfer exports default === named and moves selected items right then left with payloads","minimal":true,"scenario":"最小可用：<Transfer dataSource={...} defaultTargetKeys={['2']} titles={['源','目标']} /> 并点击选中/向右/向左"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Transfer filters by search, keeps controlled targetKeys unchanged and ignores disabled rows","minimal":false,"scenario":"双侧搜索过滤、受控 targetKeys 不回写 DOM、移动载荷"}
- {"path":"tests/batch-e3b-data-display.test.jsx","exportName":"React Transfer renders empty lists and disables all interactions under disabled","minimal":false,"scenario":"空数据「暂无数据」占位与全局 disabled 禁用交互"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Transfer falls back missing titles and marks all rows disabled under root disabled","minimal":false,"scenario":"React/Vue 传 titles=[\"左侧\"] 时左侧保留 \"左侧\"、右侧回退 \"Target\"；根 disabled 时行追加 wui-transfer__item--disabled"}

### 属性与默认值

- {"name":"dataSource","type":"Array<{ key: string|number, title?: ReactNode, disabled?: boolean }>","default":"[]","notes":"去向由 targetKeys 是否包含 key 决定；按 dataSource 原始顺序渲染各侧列表；重复 key 未校验。"}
- {"name":"targetKeys","type":"Array<string | number> | undefined","default":"undefined","notes":"受控目标侧 key 列表；传入时组件不写内部状态，移动仅调用 onChange，等待父级回写。"}
- {"name":"defaultTargetKeys","type":"Array<string | number>","default":"[]","notes":"非受控初始目标侧 key 列表。"}
- {"name":"onChange","type":"(nextTargetKeys, direction: \"right\"|\"left\", movedKeys) => void","default":"undefined","notes":"有效移动后触发；右移把 moved 追加到现有 targetKeys 末尾，左移从现有 targetKeys 过滤掉 moved。"}
- {"name":"titles","type":"[ReactNode, ReactNode]","default":"[\"Source\", \"Target\"]","notes":"左/右列表标题；缺项（undefined/null）回退 \"Source\"/\"Target\"，非数组按空数组处理；同时用于搜索框 aria-label（搜索+title）和 ul aria-label。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用搜索输入、checkbox、移动按钮，阻止行点击切换选择，并为行追加 wui-transfer__item--disabled（与 item.disabled 合并为 item.disabled || disabled）。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-transfer 拼接后落根 div。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"落根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"—","notes":"展开到根 div；data-testid/id/aria-* 等可透传。"}

### 事件签名

- {"name":"onChange","signature":"(nextTargetKeys: Array<string|number>, direction: \"right\" | \"left\", movedKeys: Array<string|number>) => void","notes":"仅当本次移动的 moved 非空时触发；移动后清空对应侧选中。"}
- {"name":"（无其他回调）","signature":"—","notes":"搜索/勾选/行点击为内部状态；无 onSearch、onSelectChange 回调。"}

### 插槽

- {"name":"（无插槽）","notes":"React 端不支持 children/renderItem；行内容固定为 checkbox + span(item.title)。"}

### 状态契约

- targetKeys 受控判定 targetKeys !== undefined；curTargetKeys = targetKeys ?? innerTargetKeys。sourceItems = dataSource.filter(!curTargetKeys.includes(key))，targetItems = filter(includes)。
- titles 归一：safeTitles = Array.isArray(titles) ? titles : []；leftTitle = safeTitles[0] ?? "Source"；rightTitle = safeTitles[1] ?? "Target"（空字符串保留，仅 undefined/null 回退）。
- 行类与交互禁用：行在 item.disabled || disabled 时追加 wui-transfer__item--disabled；checkbox disabled 为 item.disabled || disabled；搜索框与移动按钮在根 disabled 时禁用；行点击在 item.disabled || disabled 时 return。
- 左右选中集合 leftSelected/rightSelected 为内部 state；点击行或 checkbox change 切换对应 key；点击事件 target 为 HTMLInputElement 时行处理器直接 return，避免双触发；禁用项/全局 disabled 阻止切换。
- handleMoveRight：moved = leftSelected.filter(!curTargetKeys.includes(key))；空则 return；commit([...curTargetKeys, ...moved], "right", moved)；清空 leftSelected。handleMoveLeft：moved = rightSelected.filter(includes)；commit(curTargetKeys.filter(!moved.includes), "left", moved)；清空 rightSelected。
- commit：非受控先写 innerTargetKeys；然后调用 onChange(next, direction, moved)。
- 搜索状态 leftSearch/rightSearch 分别过滤两侧显示列表；计数使用 selected.length/total 侧条目数（sourceItems.length / targetItems.length），不随搜索过滤变化；搜索变化不清空已选项。
- 移动按钮禁用条件：对应侧 selected 为空或全局 disabled；列表空渲染 li.wui-transfer__empty「暂无数据」。

### 组合约束

- 适合权限分配、分组归属、批量选人/选标签等双列表穿梭；外层通常配提交按钮与表单容器。
- 与 Checkbox 组的边界：少量选项直接 checkbox；Transfer 适合中等规模、需要搜索与左右归属的场景。
- Vue 端模板给部分容器使用 className 静态属性（而非 class）；在客户端 DOM patch 下 Vue 会将其作为 DOM property className 写入 class，实测 CSS 类正常生效；SSR 字符串渲染未验证。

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

- 通过 titles、className/style、...rest 与 dataSource 内容定制；无 renderItem/插槽/全选控件。
- 组件未定义 --wui-transfer-* 局部变量；样式全部由共享 CSS 与 token 驱动。
- 需要排除搜索隐藏的已选项时，调用方应在 onChange 中根据本次 movedKeys 自行裁剪 nextTargetKeys。

### 禁止做法

- 不要在少量选项场景硬套 Transfer；改用 checkbox 组。
- 不要期待搜索结果变化清空选中，或移动按钮只处理当前可见项；已选集合跨过滤保留。
- 不要传重复 key 的 dataSource 并期待可区分；两侧列表与 includes 判断会重复/错乱。
- 不要期望根 disabled 只禁用按钮：源码在 disabled 为真时为行追加 wui-transfer__item--disabled，并禁用搜索、checkbox 与移动按钮。
- 不要在 React 端期待 onChange 在无选中/无移动时触发；源码提前 return。
- 不要在 Vue 端依赖默认插槽/行插槽；组件无插槽，titles 缺项在两端都回退 "Source"/"Target"。

### 跨平台及环境适配

- 仅 React Web；无第三方依赖。
- Vue 对应 components/vue/transfer.vue：默认导出 SFC；props 含 dataSource、targetKeys、modelValue（v-model 兼容别名）、defaultTargetKeys、titles、disabled、className、style；emits update:targetKeys、update:modelValue、change（载荷与 React onChange 一致）。
- Vue 受控选择：targetKeys !== undefined ? targetKeys : modelValue，优先级 targetKeys 高于 modelValue；二者都未传时用 innerTargetKeys（defaultTargetKeys 初值）。
- Vue inheritAttrs:false 且 v-bind="$attrs" 落根 div（class attrs 与根类合并）；模板内部部分元素写 className 静态属性，客户端渲染实际落为 class；checkbox 使用 @click.stop + @change，行点击判断 event.target instanceof HTMLInputElement。
- Vue leftTitle/rightTitle 为 computed，缺项回退与 React 一致；Vue 行类同样由 item.disabled || disabled 决定。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/transfer.jsx:1-159",
      "components/css/transfer.css:1-132"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e3b-data-display.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e3b-data-display.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E3b 批 39 条用例；Transfer 覆盖 6 条（React 3 + Vue 3）：导出形态、双列表默认切分与计数、选中/右移/左移载荷、双侧搜索与受控不回写、空数据/disabled、Vue 事件（update:targetKeys/update:modelValue/change）、modelValue 别名、checkbox 切换与 className 模板属性实际类名；回归文件 18 条跨批用例中 1 条本条回归（双端）覆盖 titles 缺项回退 \"Target\" 与根 disabled 行禁用类。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或执行 AI 复现。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器视觉回归、屏幕阅读器、触屏拖拽、GPU 或 Flutter 验收；仅在 jsdom 中验证 DOM 与事件行为。"
  },
  "gaps": [
    "Vue 模板使用 className 静态属性；客户端实测落为 class，SSR 渲染字符串未验证。",
    "无 renderItem/插槽/全选/虚拟滚动等扩展能力，保持源码原样记录。",
    "大列表性能与搜索时隐藏已选项的移动行为未在真实浏览器验证。"
  ]
}
```
