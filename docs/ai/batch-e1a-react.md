# WineryUI batch-e1a-react AI契约

从 contracts/batch-e1a-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-input"></a>
## Input

稳定ID：`component.input`

源码：[components/react/input.jsx](./source/components/react/input.jsx.txt)、[components/css/input.css](./source/components/css/input.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要单行文本、密码或带前后缀的输入框，并希望 label、hint、error 自动完成 aria 关联。
- 需要清空按钮（clearable）或密码明文切换（type="password"）。
- 需要把原生 input 属性、aria-* 属性、外部键盘监听或 ref 直接透传/合并到内部 <input>。

### 何时不用

- 需要多行文本输入时用 Textarea。
- 需要数值步进、范围夹取或精度控制时用 InputNumber。
- 需要在外部 onKeyDown 中阻止内部 Escape 清空时不要依赖回调顺序：组件先执行内部 handleKeyDown（Escape 清空并 preventDefault），再调用外部 onKeyDown。

### 所需上下文

- 应用入口引入一次 tokens/dist/wineryui.css；组件自身 import "../css/input.css"。
- 受控判定为 value !== undefined；受控时父级必须在 onChange 中更新 value，否则输入与清除都不会改变显示值。
- className 追加到内部 <input class="wui-input__field"> 上，而不是根 div.wui-input。
- 清除按钮与 Escape 清空触发的是普通对象 { target, currentTarget, type: "change" }，不是 React SyntheticEvent。
- 外部 onKeyDown 不会被覆盖：组件先执行内部 handleKeyDown（满足条件时 Escape 清空并 preventDefault），再调用 onKeyDown?.(event)。

### 真实导入与路径基准

- {"syntax":"import { Input } from '../components/react/input.jsx';","relativeTo":"tests","path":"components/react/input.jsx","exportName":"Input","kind":"named"}
- {"syntax":"import Input from '../components/react/input.jsx';","relativeTo":"tests","path":"components/react/input.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"forwardRef / useId / useState 与合成事件；版本来自根 package.json，不是最低版本承诺"}
- {"path":"components/css/input.css","moduleSpecifier":"../css/input.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React Input renders label/hint associations and forwards rest props to the native input","minimal":true,"scenario":"最小可用：<Input label=\"邮箱\" hint=\"用于接收通知\" placeholder=\"name@example.com\" />"}
- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React Input keeps controlled value intact and emits plain-object payload on clear","minimal":false,"scenario":"受控 value + clearable + onChange"}

### 属性与默认值

- {"name":"type","type":"string","default":"\"text\"","notes":"原生 input type；为 \"password\" 时额外渲染明文切换按钮，showPassword 为真时实际 type 变为 \"text\"。"}
- {"name":"label","type":"ReactNode","default":"undefined","notes":"渲染 <label class=\"wui-input__label\" htmlFor={inputId}>。"}
- {"name":"hint","type":"ReactNode","default":"undefined","notes":"无 error 时渲染 <p class=\"wui-input__hint\" id={`${inputId}-hint`}>，并通过 aria-describedby 关联。"}
- {"name":"error","type":"ReactNode","default":"undefined","notes":"优先级高于 hint；根节点加 wui-input--error，<p role=\"alert\" id={`${inputId}-error`}>，input 设 aria-invalid=true 与 aria-errormessage。"}
- {"name":"id","type":"string","default":"undefined","notes":"未提供时使用 React useId() 生成 `wui-input-${generatedId}`。"}
- {"name":"placeholder","type":"string","default":"undefined","notes":"透传到内部 <input>。"}
- {"name":"prefix","type":"ReactNode","default":"undefined","notes":"渲染 <span class=\"wui-input__prefix\">。"}
- {"name":"suffix","type":"ReactNode","default":"undefined","notes":"渲染 <span class=\"wui-input__suffix\">。"}
- {"name":"clearable","type":"boolean","default":"false","notes":"currentValue 非空且未禁用时显示清除按钮；聚焦时按 Escape 也会清空并 preventDefault。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用原生 input 与密码切换按钮、隐藏清除按钮，根节点加 wui-input--disabled（opacity: 0.5）。"}
- {"name":"value","type":"string","default":"undefined","notes":"value !== undefined 时为受控模式，组件不更新 innerValue。"}
- {"name":"defaultValue","type":"string","default":"\"\"","notes":"非受控初始值，仅初始化 innerValue，后续不响应其变化。"}
- {"name":"onChange","type":"(event) => void","default":"undefined","notes":"输入时为 React ChangeEvent（event.target.value）；点击清除或按 Escape 时为普通对象 { target: { value: '' }, currentTarget: { value: '' }, type: 'change' }。"}
- {"name":"onFocus","type":"(event: FocusEvent) => void","default":"undefined","notes":"聚焦时置 focused=true（非禁用根节点加 wui-input--focused）后回调。"}
- {"name":"onBlur","type":"(event: FocusEvent) => void","default":"undefined","notes":"失焦时置 focused=false 后回调。"}
- {"name":"className","type":"string","default":"\"\"","notes":"拼接在内部 <input> 的 wui-input__field 之后，不作用于根 div。"}
- {"name":"ref","type":"Ref<HTMLInputElement>","default":"undefined","notes":"通过 forwardRef 转发到内部 <input>。"}
- {"name":"onKeyDown","type":"(event: React.KeyboardEvent<HTMLInputElement>) => void","default":"undefined","notes":"与内部 handleKeyDown 组合执行：先内部（clearable 且当前值非空、未禁用时 Escape 清空并 preventDefault），后调用外部 onKeyDown。"}
- {"name":"...rest","type":"原生 input 属性与事件","default":"未提供","notes":"展开在内部 <input> 最前；aria-describedby 会与 hint/error id 合并；onKeyDown 已单独解构并与内部逻辑组合执行。"}

### 事件签名

- {"name":"onChange","signature":"(event: React.ChangeEvent<HTMLInputElement>) => void | (payload: { target: { value: string }, currentTarget: { value: string }, type: \"change\" }) => void","notes":"两条路径：原生输入走合成事件；清除按钮 / Escape 走手写普通对象（无 nativeEvent、preventDefault）。React 19 中 event.target 是活动 DOM 节点，受控还原后异步读取 event.target.value 会得到旧值，必须在回调内同步读取。"}
- {"name":"onFocus / onBlur","signature":"(event: React.FocusEvent<HTMLInputElement>) => void","notes":"在内部 focused 状态更新后调用。"}
- {"name":"onKeyDown","signature":"(event: React.KeyboardEvent<HTMLInputElement>) => void","notes":"外部回调在内部 Escape 清空逻辑之后执行，两者都会收到同一事件。"}

### 插槽

- {"name":"label / hint / error / prefix / suffix（ReactNode）","notes":"均通过 props 传入 ReactNode，无 children 插槽；children 留在 rest 中但 <input> 不渲染子节点。"}

### 状态契约

- 受控（value !== undefined）：显示值完全等于 value，输入与清除只回调 onChange，不修改内部值。
- 非受控：innerValue 初始为 defaultValue（默认 ""），输入或清除时更新。
- focused 与 showPassword 为组件内部状态；disabled 时不显示聚焦态 class。
- error 存在时忽略 hint，并设置 aria-invalid / aria-errormessage / role="alert"。
- onKeyDown：内部 Escape 清空（条件满足时 preventDefault）先执行，再调用外部 onKeyDown；外部无法阻止内部清空。

### 组合约束

- 可与原生 <form> 及 FormData 配合：name 通过 ...rest 落到 <input>。
- 外部传入的 aria-describedby 会与 hint/error 的 id 以空格拼接。
- showcase/src/Docs.jsx:135-137 使用 <Input placeholder clearable value onChange />。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"间距、前后缀内边距与按钮 6× 尺寸基数"}
- {"name":"--winery-font-body","usage":"根节点与输入框字体"}
- {"name":"--winery-text-body-size","usage":"根节点、输入框与切换/清除按钮字号"}
- {"name":"--winery-text","usage":"输入文字与按钮 hover 颜色"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-secondary","usage":"label、前后缀与按钮默认颜色"}
- {"name":"--winery-text-caption-size","usage":"前后缀、hint 与 error 字号"}
- {"name":"--winery-text-muted","usage":"placeholder 与 hint 颜色"}
- {"name":"--winery-border","usage":"field-wrap 默认 1px 边框"}
- {"name":"--winery-radius-input","usage":"field-wrap 圆角"}
- {"name":"--winery-surface","usage":"field-wrap 背景"}
- {"name":"--winery-focus","usage":"聚焦边框与按钮 focus-visible 轮廓"}
- {"name":"--winery-danger","usage":"错误边框与错误文本颜色"}
- {"name":"--winery-motion-feedback-duration","usage":"边框与按钮颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"过渡缓动"}

### 允许定制

- 用 className 扩展内部 input 样式；根容器宽度等布局样式可通过外层容器或 rest.style（落在 input 上需注意）处理。
- 组件未定义 --wui-input-* 局部变量，不要虚构该命名空间。

### 禁止做法

- 不要在受控模式下只传 value 而不更新它，却期望清除按钮或键入能改变显示值。
- 不要把清除回调当成完整的 React SyntheticEvent 使用（例如调用 event.preventDefault()）。
- 不要假设外部 onKeyDown 会在内部 Escape 清空之前执行：内部处理先运行，外部仍会收到同一事件。
- 不要把 className 当作根容器 className 使用；它只作用于内部 <input>。

### 跨平台及环境适配

- 仅限 React Web；使用 forwardRef，无第三方运行时依赖。
- Vue 对应 components/vue/input.vue：受控改为 modelValue + update:modelValue，change 事件在输入时为原生 Event；React 通过组合调用外部 onKeyDown 解决覆盖问题，Vue 通过 $attrs 合并监听器。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/input.jsx:1-127",
      "components/css/input.css:1-120"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1a-forms.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1a-forms.test.jsx",
    "scope": "E1a 全批 38 条用例全部通过（本组件 React 3 条 + Vue 3 条；React 侧覆盖默认渲染与透传、受控与普通对象清除载荷、非受控/Escape 清空/外部 onKeyDown 组合/禁用密码切换）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归与屏幕阅读器朗读验证；未覆盖 IME 组合输入期间的 Escape/Enter 行为。"
  ]
}
```

<a id="component-textarea"></a>
## Textarea

稳定ID：`component.textarea`

源码：[components/react/textarea.jsx](./source/components/react/textarea.jsx.txt)、[components/css/text-field.css](./source/components/css/text-field.css.txt)、[components/css/text-field-extra.css](./source/components/css/text-field-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要多行文本录入并保留与 TextField 一致的边框、label 与 hint/error 视觉。
- 需要 rows 控制初始行数、resize: vertical 与聚焦时的 motion 下划线反馈。

### 何时不用

- 需要自动高度、字数统计或 maxLength 计数器时当前实现不提供。
- 不想引入 motion/react 或不需要 label 位移动画时不要默认选用。
- 需要可靠的唯一 id 关联且不方便显式传 id 时需谨慎：默认 id 由 label 文本拼接，同页同 label 会重复。

### 所需上下文

- 依赖 motion/react（package.json 中 motion 15.0.2）；组件自动引入 text-field.css 与 text-field-extra.css（不存在独立的 textarea.css）。
- value / defaultValue / onChange / disabled / placeholder / name / className 均未在签名中解构，全部经 ...rest 展开到 <textarea> 末尾。
- ...rest 在内部属性之后展开：传入 className 会完全覆盖 wui-text-field__input wui-text-field__textarea；传入 onFocus/onBlur 会覆盖内部 setFocused。
- 未提供 id 且未提供 label 时，error/hint 的 <p> id 会变成字面量 "undefined-error" / "undefined-hint"，而 textarea 的 aria-describedby 为 undefined。

### 真实导入与路径基准

- {"syntax":"import { Textarea } from '../components/react/textarea.jsx';","relativeTo":"tests","path":"components/react/textarea.jsx","exportName":"Textarea","kind":"named"}
- {"syntax":"import Textarea from '../components/react/textarea.jsx';","relativeTo":"tests","path":"components/react/textarea.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 useState"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 motion.label、motion.div、motion.p、AnimatePresence 与 useReducedMotion"}
- {"path":"components/css/text-field.css","moduleSpecifier":"../css/text-field.css","relativeTo":"components/react","role":"TextField / Textarea 共享基础样式"}
- {"path":"components/css/text-field-extra.css","moduleSpecifier":"../css/text-field-extra.css","relativeTo":"components/react","role":"wui-text-field__textarea 的 resize 与最小高度"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React Textarea renders rows/required/hint and forwards rest props onto the native textarea","minimal":true,"scenario":"最小可用：<Textarea label=\"简介\" rows={3} hint=\"最多 200 字\" required />"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs Textarea demos (lines 175-177)","minimal":false,"scenario":"showcase 中的基础、带提示与错误态示例"}

### 属性与默认值

- {"name":"label","type":"string","default":"undefined","notes":"渲染 motion.label；未传 id 时用 `wui-area-${label}` 作为 textarea id。"}
- {"name":"hint","type":"ReactNode","default":"undefined","notes":"无 error 时经 AnimatePresence 渲染 motion.p.wui-text-field__hint。"}
- {"name":"error","type":"ReactNode","default":"undefined","notes":"根节点加 wui-text-field--error，textarea 设 aria-invalid=true；错误 <p> 没有 role=\"alert\"。"}
- {"name":"rows","type":"number","default":"4","notes":"原生 textarea rows 属性。"}
- {"name":"id","type":"string","default":"undefined","notes":"显式 id；否则回退为 `wui-area-${label}`，两者皆无时为 undefined。"}
- {"name":"required","type":"boolean","default":"undefined","notes":"仅映射为 aria-required={required || undefined}；required 已被组件解构，不会作为原生 required 属性输出到 <textarea>；当前无法通过 rest 再传原生 required。"}
- {"name":"value / defaultValue / onChange / disabled / placeholder / name / className / ...rest","type":"原生 textarea 属性与事件","default":"未提供","notes":"全部展开在 <textarea> 最后；className 会覆盖基础类，onFocus/onBlur 会覆盖内部聚焦状态更新。禁用态仅原生 disabled 生效，根节点不会加 wui-text-field--disabled。"}

### 事件签名

- {"name":"onChange","signature":"(event: React.ChangeEvent<HTMLTextAreaElement>) => void","notes":"由 ...rest 直接透传给原生 <textarea>，组件不拦截也不改写参数。"}
- {"name":"onFocus / onBlur","signature":"(event: React.FocusEvent<HTMLTextAreaElement>) => void","notes":"内部先注册了 setFocused(true/false)，但 ...rest 在其后展开：一旦调用方传入 onFocus/onBlur，内部聚焦动画状态将不再更新。"}

### 插槽

- {"name":"label / hint / error（ReactNode）","notes":"通过 props 传入；不使用 children。"}

### 状态契约

- 组件不持有输入值：受控/非受控完全遵循原生 <textarea> 语义。
- 内部 focused 仅驱动 label 位移（y: -2, scale: 0.95）与底部 1px motion.div 下划线（160ms；useReducedMotion 为真时 duration=0）。
- error / hint 切换使用 AnimatePresence mode="wait"，160ms 透明度和 y 位移过渡。
- aria-describedby 只在 inputId 存在时指向 `${inputId}-error` 或 `${inputId}-hint`。

### 组合约束

- 需要表单校验时显式传 id 与原生 required/name；label 的 required prop 只写 aria-required，不写原生 required。
- showcase/src/Docs.jsx:175-177 与 showcase/src/Playground.jsx 有真实引用。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"容器 gap、输入框 padding、min-width/min-height 与 textarea 10× 最小高度"}
- {"name":"--winery-font-body","usage":"容器与输入框字体"}
- {"name":"--winery-text-body-lg-size","usage":"label 与 textarea 字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"label 与 textarea 行高"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text","usage":"label 与输入文字颜色；聚焦下划线使用 currentColor"}
- {"name":"--winery-text-body-size","usage":"error / hint 字号"}
- {"name":"--winery-text-body-line-height","usage":"error / hint 行高"}
- {"name":"--winery-surface","usage":"textarea 背景"}
- {"name":"--winery-border-strong","usage":"textarea 默认 1px 边框"}
- {"name":"--winery-radius-input","usage":"textarea 圆角"}
- {"name":"--winery-text-muted","usage":"placeholder 颜色"}
- {"name":"--winery-focus","usage":"聚焦边框与 focus-visible 轮廓"}
- {"name":"--winery-danger","usage":"错误态边框与 error 文本"}
- {"name":"--winery-success","usage":"text-field.css 中预留的 success 修饰类（组件未输出）"}
- {"name":"--winery-text-caption-size","usage":"text-field.css / text-field-extra.css 预留的小尺寸修饰类（组件未输出）"}

### 允许定制

- 建议显式传 id 以避免 label 拼接造成的重复 id 或 undefined-* id。
- 若需追加类名，必须同时保留 wui-text-field__input 与 wui-text-field__textarea，因为 rest.className 会覆盖默认值。

### 禁止做法

- 不要直接传 className="my-textarea" 而丢掉 wui-text-field__input / wui-text-field__textarea 基础类。
- 不要传入自定义 onFocus/onBlur 后仍期望 label 上移与下划线动画正常工作。
- 不要省略 id 和 label 却依赖 aria-describedby 关联错误提示；此时 id 会变成 undefined-error。
- 不要把 required prop 当成原生 required 表单校验属性。

### 跨平台及环境适配

- React 端使用 motion/react 与 AnimatePresence；Vue 端 components/vue/textarea.vue 无 motion 动画，其余 DOM 类名与 id 回退逻辑一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/textarea.jsx:1-83",
      "components/css/text-field.css:1-100",
      "components/css/text-field-extra.css:1-22"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1a-forms.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1a-forms.test.jsx",
    "scope": "E1a 全批 38 条用例全部通过（本组件 3 条 React 用例：默认渲染与透传、受控/非受控、错误态与 disabled 透传）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面或进行 AI 复现执行。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、prefers-reduced-motion 系统设置或 Flutter 验收；jsdom 中 matchMedia 为测试桩。"
  },
  "gaps": [
    "未修改 className 覆盖、onFocus/onBlur 覆盖与 undefined-* id 问题。",
    "未验证真实浏览器中 motion 动画与 reduced-motion 表现。"
  ]
}
```

<a id="component-checkbox"></a>
## Checkbox

稳定ID：`component.checkbox`

源码：[components/react/checkbox.jsx](./source/components/react/checkbox.jsx.txt)、[components/css/checkbox.css](./source/components/css/checkbox.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要单个布尔选项或原生表单复选框，并保留原生 checked/defaultChecked 语义。
- 需要 label 文本与方框整体可点击的 <label> 包裹结构。
- 需要 disabled、small/large 尺寸变体或 indeterminate 半选状态。

### 何时不用

- 需要单选组或开关语义时改用 Radio / RadioGroup / Switch。
- 需要完全自定义勾选图标或去掉 CSS ::after 双层对勾时不要直接使用：React 端同时存在 CSS ::after 与 motion.svg。

### 所需上下文

- 依赖 motion/react 的 motion.svg 与 useReducedMotion。
- 签名解构 { checked, defaultChecked, label, id, disabled, size, indeterminate, onChange, ...rest }；name、value、required、aria-*、className 等经 ...rest 透传到内部 <input type="checkbox">。
- 根 <label> 根据 props 拼接 wui-checkbox--small / --large / --disabled / --indeterminate。
- 内部 <input> 通过 ref 写入原生 input.indeterminate，并在 indeterminate 时设置 aria-checked="mixed"；className 会合并到 wui-checkbox__input，而不是根 label。
- CSS 在 indeterminate 时把方框改为 accent 背景并隐藏 ::after 对勾，只由 motion.svg 绘制水平横线。

### 真实导入与路径基准

- {"syntax":"import { Checkbox } from '../components/react/checkbox.jsx';","relativeTo":"tests","path":"components/react/checkbox.jsx","exportName":"Checkbox","kind":"named"}
- {"syntax":"import Checkbox from '../components/react/checkbox.jsx';","relativeTo":"tests","path":"components/react/checkbox.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 useState"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 motion.svg 勾选缩放/淡入动画与 useReducedMotion"}
- {"path":"components/css/checkbox.css","moduleSpecifier":"../css/checkbox.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React Checkbox renders native checkbox attributes and default/named exports match","minimal":true,"scenario":"最小可用：<Checkbox label=\"订阅周刊\" />"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs Checkbox demos (lines 180-182)","minimal":false,"scenario":"默认未选、defaultChecked 与 disabled 示例"}

### 属性与默认值

- {"name":"checked","type":"boolean","default":"undefined","notes":"受控选中态；checked !== undefined 时内部不再 setInternalChecked，点击只调用外部 onChange。"}
- {"name":"defaultChecked","type":"boolean","default":"undefined","notes":"非受控初始选中态；内部 state 以 defaultChecked ?? false 初始化，同时透传给原生 input。"}
- {"name":"label","type":"ReactNode","default":"undefined","notes":"渲染 <span class=\"wui-checkbox__label\">。"}
- {"name":"id","type":"string","default":"undefined","notes":"内部 input 的 id。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用原生 input，根 label 加 wui-checkbox--disabled（opacity 0.5 / cursor not-allowed）。"}
- {"name":"size","type":"\"small\" | \"large\" | undefined","default":"undefined","notes":"仅识别 \"small\" 与 \"large\"，分别映射到根 label 的 wui-checkbox--small / --large；其他值忽略。"}
- {"name":"indeterminate","type":"boolean","default":"false","notes":"半选态：useEffect 设置 input.indeterminate 与 aria-checked=\"mixed\"，根节点加 wui-checkbox--indeterminate，motion.svg 改为水平横线且优先于 checked 显示。"}
- {"name":"onChange","type":"(event: React.ChangeEvent<HTMLInputElement>) => void","default":"undefined","notes":"非受控时先更新 internalChecked，再调用外部 onChange；受控时只调用外部 onChange。"}
- {"name":"...rest","type":"原生 checkbox 属性与事件","default":"未提供","notes":"展开在 <input> 前部；className 会与 wui-checkbox__input 合并；disabled / size / indeterminate / onChange 已显式解构，不再经 rest 透传。"}

### 事件签名

- {"name":"onChange","signature":"(event: React.ChangeEvent<HTMLInputElement>) => void","notes":"handleChange 在非受控时先 setInternalChecked(e.target.checked)，再调用外部 onChange(event)；受控时只调用外部 onChange。"}

### 插槽

- {"name":"label（ReactNode）","notes":"通过 label prop 传入，不使用 children。"}

### 状态契约

- 受控（checked !== undefined）：显示由 checked 决定，点击时只调用外部 onChange，不修改 internalChecked；React 会恢复原生 checked。
- 非受控：点击切换原生 checked 并 setInternalChecked，同时调用外部 onChange；motion.svg 同步缩放与路径变化。
- indeterminate：useEffect 将 input.indeterminate 设为 true 且 input 带 aria-checked="mixed"；根 label 加 wui-checkbox--indeterminate，CSS 改为 accent 背景并隐藏 ::after 对勾，motion.svg 只画水平横线。
- CSS .wui-checkbox__input:checked + .wui-checkbox__box::after 与 motion.svg 同时渲染；非半选时两者可能叠加（双层对勾）。
- disabled：原生 input disabled，根 label 加 wui-checkbox--disabled，点击不触发 onChange。

### 组合约束

- 可与原生 <form> 配合，name/value/required 透传到 input。
- 隐藏 input 宽高为 0，焦点轮廓绘制在 .wui-checkbox__box 上（:focus-visible + .wui-checkbox__box）。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"label 间距与 2× 方框尺寸"}
- {"name":"--winery-font-body","usage":"根 label 字体"}
- {"name":"--winery-text","usage":"方框边框、选中填充、焦点轮廓与 indeterminate 标签颜色"}
- {"name":"--winery-radius-control","usage":"方框圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"方框背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"背景过渡缓动"}
- {"name":"--winery-accent-contrast","usage":"CSS ::after 对勾与 motion.svg 对勾颜色"}
- {"name":"--winery-accent","usage":"indeterminate 方框背景与边框"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 颜色"}
- {"name":"--winery-text-body-size","usage":"large 尺寸标签字号（.wui-checkbox--large）"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸标签字号（.wui-checkbox--small）"}

### 允许定制

- 支持 disabled、size（small/large）、indeterminate 与原生 rest 属性；className 仍合并到内部 input，而不是根 label。
- 根类 wui-checkbox--disabled / --small / --large / --indeterminate 由组件自动接线；不要虚构 --wui-checkbox-* 局部变量。

### 禁止做法

- 不要同时传 checked 与 defaultChecked；React 会对受控/非受控混用发出警告。
- 不要把 className 当作根 label 的类名；它只合并到内部 input。
- 不要传 "small" / "large" 以外的 size 并期望样式生效。
- 不要依赖 disabled 时点击 label 改变状态：原生 input 已禁用。

### 跨平台及环境适配

- React 端有 motion.svg、checked/defaultChecked 内部状态、disabled/size/indeterminate 接线；Vue 端 components/vue/checkbox.vue 无内部状态、无 motion.svg，不声明 modelValue/size/indeterminate，全部走原生 $attrs。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/checkbox.jsx:1-77",
      "components/css/checkbox.css:1-90"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1a-forms.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1a-forms.test.jsx",
    "scope": "E1a 全批 38 条用例全部通过（本组件 React 4 条 + Vue 3 条；React 侧覆盖原生属性/双导出、受控与非受控、禁用、外部 onChange 组合及 size/indeterminate 接线）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未进行 AI 生成代码执行。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、触屏或 Flutter 验收。jsdom 中 fireEvent.click 直接 dispatchEvent 会绕过禁用拦截，禁用测试使用原生 input.click()。"
  },
  "gaps": [
    "未在真实浏览器验证禁用/半选/尺寸变体的视觉与读屏播报；jsdom 中 fireEvent.click 直接 dispatchEvent 仍会绕过禁用拦截，禁用测试使用原生 input.click()。"
  ]
}
```

<a id="component-radio"></a>
## Radio

稳定ID：`component.radio`

源码：[components/react/radio.jsx](./source/components/react/radio.jsx.txt)、[components/css/radio.css](./source/components/css/radio.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要一组互斥选项，并希望用 RadioGroup name 自动为子 Radio 提供相同的 name。
- 需要水平（默认 flex-wrap）或 vertical 垂直排列的单选组。

### 何时不用

- 需要 RadioGroup 统一管理 value / onChange / disabled 时不要假设其存在：Group 只下发 name。
- 需要默认导入（import Radio from ...）时不可行：radio.jsx 没有 default 导出。
- 需要按钮式单选或卡片式单选时不要使用：CSS 中 .wui-radio--button 未接线。

### 所需上下文

- 必须使用命名导入：import { Radio, RadioGroup } from '../components/react/radio.jsx'。
- 同一组 Radio 必须处于同一 RadioGroup（或显式传相同 name）且位于同一文档树中，浏览器才会原生互斥。
- RadioGroup 的 ...rest 落在 div[role="radiogroup"] 上；disabled 传给 RadioGroup 不会下发给子 Radio。

### 真实导入与路径基准

- {"syntax":"import { Radio, RadioGroup } from '../components/react/radio.jsx';","relativeTo":"tests","path":"components/react/radio.jsx","exportName":"Radio, RadioGroup","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"createContext / useContext 下发 name"}
- {"path":"components/css/radio.css","moduleSpecifier":"../css/radio.css","relativeTo":"components/react","role":"Radio 与 RadioGroup 共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React Radio / RadioGroup expose named-only exports and distribute name via context","minimal":true,"scenario":"最小可用：<RadioGroup name=\"tier\"><Radio value=\"daily\" label=\"每日\" /></RadioGroup>"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs RadioGroup demos (lines 190-192)","minimal":false,"scenario":"水平、垂直与逐项禁用示例"}

### 属性与默认值

- {"name":"Radio.value","type":"string | number","default":"undefined","notes":"原生 radio value，提交表单与 change 事件 target.value 时使用。"}
- {"name":"Radio.checked","type":"boolean","default":"undefined","notes":"受控选中态；需配合 onChange 更新。"}
- {"name":"Radio.defaultChecked","type":"boolean","default":"undefined","notes":"非受控初始选中态。"}
- {"name":"Radio.label","type":"ReactNode","default":"undefined","notes":"渲染 <span class=\"wui-radio__label\">，由外层 <label> 隐式关联。"}
- {"name":"Radio.disabled","type":"boolean","default":"undefined","notes":"原生 disabled；圆圈边框与 label 文字变为 --winery-text-muted。"}
- {"name":"Radio.name","type":"string","default":"undefined","notes":"优先级高于 RadioGroup Context 的 name（name ?? groupName）。"}
- {"name":"Radio....rest","type":"原生 radio 属性与事件（如 id、required、onChange）","default":"未提供","notes":"透传到内部 <input type=\"radio\">。"}
- {"name":"RadioGroup.name","type":"string","default":"undefined","notes":"通过 RadioGroupName.Provider 下发；Provider value 随渲染响应式更新。"}
- {"name":"RadioGroup.vertical","type":"boolean","default":"undefined","notes":"为真时根节点加 wui-radio-group--vertical（flex-direction: column）。"}
- {"name":"RadioGroup.children / ...rest","type":"ReactNode / 原生 div 属性","default":"未提供","notes":"children 渲染在 div.wui-radio-group[role=radiogroup] 内，rest 透传到该 div。"}

### 事件签名

- {"name":"Radio.onChange","signature":"(event: React.ChangeEvent<HTMLInputElement>) => void","notes":"原生 radio change 事件经 ...rest 透传；组件不拦截。React 19 中 event.target 为活动 DOM 节点，受控还原后需读取回调内同步保存的值。"}
- {"name":"RadioGroup 事件","signature":"—","notes":"RadioGroup 不派发 change/value 事件，仅透传 div 原生事件。"}

### 插槽

- {"name":"Radio.label / RadioGroup.children","notes":"label 为 ReactNode；RadioGroup 默认渲染 children。"}

### 状态契约

- 无组件内部选中状态：非受控由原生同名 radio 组互斥维护，受控由 checked + onChange 维护。
- Context 仅包含 name 字符串；不包含 checked value、onChange 或 disabled。
- 隐藏原生 input（opacity: 0, width/height: 0），选中圆点由 CSS :checked + .wui-radio__circle::after 绘制，无 motion 依赖。

### 组合约束

- 同一页面多个 RadioGroup 必须使用不同 name。
- label 未提供 htmlFor/id 关联，依赖 <label> 包裹原生 input 的隐式关联。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"label 间距、2× 圆环尺寸、组间距（4× 水平 / 2× 垂直）"}
- {"name":"--winery-font-body","usage":"label 与组字体"}
- {"name":"--winery-text","usage":"圆环边框与选中填充"}
- {"name":"--winery-motion-feedback-duration","usage":"圆环背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"背景过渡缓动"}
- {"name":"--winery-accent-contrast","usage":"选中内圆点颜色（6px 硬编码尺寸）"}
- {"name":"--winery-text-muted","usage":"禁用圆环边框与禁用 label 颜色"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 默认颜色"}
- {"name":"--winery-text-body-size","usage":"未接线的大尺寸修饰类字号"}
- {"name":"--winery-text-caption-size","usage":"未接线的小尺寸修饰类字号"}

### 允许定制

- 用 Radio.name 覆盖组名；用 vertical 切换排列方向。
- 组级 aria-label / aria-labelledby 通过 RadioGroup 的 ...rest 传到 role="radiogroup" 容器。

### 禁止做法

- 不要使用默认导入；components/react/radio.jsx 只导出 Radio 与 RadioGroup 两个命名导出。
- 不要在 RadioGroup 上传 value / onChange / disabled 并期望自动管理子项；当前不支持。
- 不要让同页不同组共用同一个 name。

### 跨平台及环境适配

- React 将 Radio 与 RadioGroup 放在同一文件；Vue 拆分为 components/vue/radio.vue 与 components/vue/radio-group.vue 两个默认导出 SFC。
- React Context 的 name 更新会触发子树重渲染；Vue 的 provide(props.name) 为非响应式快照。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/radio.jsx:1-43",
      "components/css/radio.css:1-97"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1a-forms.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1a-forms.test.jsx",
    "scope": "E1a 全批 38 条用例全部通过（本组件 3 条 React 用例：命名导出与 Context name、非受控互斥与受控 checked、原生 .click() 禁用不触发回调）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未进行 AI 生成代码执行。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、方向键漫游或 Flutter 验收；原生方向键行为未在 jsdom 中断言。"
  },
  "gaps": [
    "未验证真实浏览器中 radiogroup 的方向键导航与读屏播报。",
    "RadioGroup 不支持整体 disabled，保持源码原样。"
  ]
}
```

<a id="component-select"></a>
## Select

稳定ID：`component.select`

源码：[components/react/select.jsx](./source/components/react/select.jsx.txt)、[components/css/select.css](./source/components/css/select.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在少量静态选项中做单项选择，并接受自定义 listbox 弹层。
- 需要受控值变更回调直接拿到选项 value（而非 DOM Event）。
- 需要整体禁用或禁用部分选项，并让键盘导航跳过禁用项。

### 何时不用

- 需要原生 <select> 的移动端系统选择器、表单自动提交值或多选（multiple）时不要使用。
- 需要搜索过滤、分组选项或异步加载时不要使用。
- 需要 size 尺寸变体时不要使用：当前未实现 size prop。

### 所需上下文

- 依赖 motion/react 的 motion.ul、AnimatePresence 与 useReducedMotion；关闭菜单时有约 200ms 退出动画后才从 DOM 移除。
- onChange 参数是 o.value 原始值，不是 Event。
- label 渲染为带 id 的 <span class="wui-select__label">（id 为当前实例 id 加 "-label" 后缀），触发器通过 aria-labelledby 关联该 id；...rest（含 aria-label）仍落在根 div 而非 button。
- options 元素结构为 { value: string | number, label: ReactNode, disabled?: boolean }，按 o.value === selected 严格相等匹配；非数组 options 回退为空列表。
- id 由模块级计数器在 useRef 初始化时生成，组件生命周期内稳定；disabled 时触发器 button 原生 disabled，根 div 同时加 wui-select--disabled 与 aria-disabled="true"。

### 真实导入与路径基准

- {"syntax":"import { Select } from '../components/react/select.jsx';","relativeTo":"tests","path":"components/react/select.jsx","exportName":"Select","kind":"named"}
- {"syntax":"import Select from '../components/react/select.jsx';","relativeTo":"tests","path":"components/react/select.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useEffect / useRef / useState 与焦点管理"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 下拉展开/收起动画（navigation 档 200ms）与 useReducedMotion"}
- {"path":"components/css/select.css","moduleSpecifier":"../css/select.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React Select picks uncontrolled values with raw value payload and keeps controlled value intact","minimal":true,"scenario":"<Select options={[{ value: 'design', label: '设计' }]} defaultValue=\"design\" onChange={(v) => ...} />"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs Select demos (lines 195-197)","minimal":false,"scenario":"带标签、无标签与多选项示例"}

### 属性与默认值

- {"name":"options","type":"Array<{ value: string | number, label: ReactNode, disabled?: boolean }>","default":"[]","notes":"渲染 li[role=option]；key 为 String(o.value)；disabled 选项加 aria-disabled、wui-select__option--disabled，点击与 Enter/Space 均被 pick 忽略。"}
- {"name":"value","type":"string | number","default":"undefined","notes":"value !== undefined 时受控；选中项由 options.find(o => o.value === value) 决定。"}
- {"name":"defaultValue","type":"string | number","default":"undefined","notes":"非受控初始 inner 值。"}
- {"name":"onChange","type":"(value: string | number) => void","default":"undefined","notes":"pick(o) 在组件与选项均未禁用时以 o.value 调用，不传事件对象；即使受控且值未变也会调用。"}
- {"name":"placeholder","type":"ReactNode","default":"\"请选择\"","notes":"未匹配到选中项时显示，使用 .wui-select__placeholder。"}
- {"name":"label","type":"ReactNode","default":"undefined","notes":"渲染 <span class=\"wui-select__label\">，并生成 id 供触发器 aria-labelledby 引用；非 <label> 元素。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用触发器 button，根 div 加 wui-select--disabled 与 aria-disabled=\"true\"；阻止打开、选择、键盘处理，并在变为 true 时关闭菜单。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-select 合并后写到根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"未提供","notes":"展开在根 div.wui-select 上（在 ref 之后）；className 已单独合并；aria-label 不会传到触发器 button。"}

### 事件签名

- {"name":"onChange","signature":"(value: string | number) => void","notes":"点击可用选项或在 listbox 上按 Enter / Space 选中 activeIndex 项时触发，参数为原始 o.value；disabled 或 option.disabled 时不会触发。"}

### 插槽

- {"name":"label / placeholder / options[].label（ReactNode）","notes":"无 children 插槽；选项只能经 options 数组渲染。"}

### 状态契约

- open、activeIndex 与 inner 为内部状态；selected = value !== undefined ? value : inner。
- pick(o) 先守卫 disabled || !o || o.disabled；否则 setInner(o.value)、onChange?.(o.value)、setOpen(false) 并聚焦触发器；受控模式下显示仍由 value 决定。
- 展开时焦点移到 ul[role=listbox][tabIndex=0]，activeIndex 优先定位到已选且未禁用的选项，否则定位第一个启用项（全部禁用时为 -1）；通过 aria-activedescendant 指向当前项。
- 键盘导航跳过 option.disabled：ArrowDown/Up 使用 findEnabledIndex 步进，Home/End 定位首尾启用项；Enter/Space 选中前再次校验禁用。
- disabled 变为 true 时 effect 关闭菜单并重置 activeIndex=-1；触发器 disabled，点击与键盘处理直接返回。
- 展开期间注册 document mousedown 监听：点击组件外部关闭菜单并聚焦触发器；收起时移除监听并重置 activeIndex=-1。
- 触发器支持 ArrowDown / Enter / Space 展开（非禁用时）；listbox 支持 ArrowUp/ArrowDown/Home/End/Enter/Space/Escape/Tab。

### 组合约束

- 不渲染原生 <select> 或 hidden input，原生 <form> 提交不会自动携带其值，需要调用方自行序列化。
- 菜单绝对定位 top: 100%，z-index: 10，背景使用不透明 --winery-surface。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"容器 gap、32× 最小宽度、选项 padding 与 caret 尺寸"}
- {"name":"--winery-font-body","usage":"容器字体"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 与选项默认文字颜色"}
- {"name":"--winery-border-strong","usage":"触发器底边与菜单 1px 边框"}
- {"name":"--winery-text-body-size","usage":"触发器与选项字号"}
- {"name":"--winery-text","usage":"触发器文字、选中项、caret 与焦点轮廓"}
- {"name":"--winery-motion-feedback-duration","usage":"边框与选项背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"过渡缓动"}
- {"name":"--winery-text-muted","usage":"placeholder 颜色"}
- {"name":"--winery-surface","usage":"下拉菜单背景"}
- {"name":"--winery-surface-alt","usage":"选项 hover 背景"}
- {"name":"--winery-text-caption-size","usage":"未接线的小尺寸修饰类字号"}

### 允许定制

- 通过 options（含 option.disabled）、placeholder、label、disabled、className 配置；className 合并到根 div。
- 不要传 size / multiple；CSS 中对应修饰类未接线。需要禁用或只读展示时可用 disabled，但仍不提供只读文本模式。

### 禁止做法

- 不要传 disabled 并期望 onChange 或菜单展开；组件会阻止点击、键盘与 pick。
- 不要把 onChange 参数当作 Event 读取 event.target.value；它直接就是选项 value。
- 不要依赖 aria-label 落在触发器 button 上；无 label 时触发器没有自动可访问名称，调用方需自行确保其名称（当前 rest 落在根 div，不能直接把 aria-label 传给 button）。
- 不要在 option 中传 disabled 并期望选中；禁用项会被 pick 忽略并在键盘导航中跳过。

### 跨平台及环境适配

- React 端列表关闭有 AnimatePresence 退出动画，id 由模块级计数器经 useRef 生成；placeholder 默认 "请选择"。
- Vue 端 components/vue/select.vue 用 v-if 同步卸载菜单、无退出动画，placeholder 无默认值；使用 Vue useId() 保证多实例 id 唯一，并同样支持 disabled、option.disabled、键盘跳过禁用项与关闭态外部点击不抢焦点。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/select.jsx:1-203",
      "components/css/select.css:1-105"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1a-forms.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1a-forms.test.jsx",
    "scope": "E1a 全批 38 条用例全部通过（本组件 React 3 条 + Vue 4 条；React 侧覆盖默认渲染/双导出、非受控/受控与原始 value 载荷、disabled/option.disabled/键盘跳过禁用项）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未进行 AI 生成代码执行。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、触屏、减少动态系统设置或 Flutter 验收；仅 jsdom 行为验证。"
  },
  "gaps": [
    "未验证真实浏览器中 listbox 的读屏播报、触屏滚动与 disabled/option.disabled 的视觉表现。"
  ]
}
```

<a id="component-input-number"></a>
## InputNumber

稳定ID：`component.input-number`

源码：[components/react/input-number.jsx](./source/components/react/input-number.jsx.txt)、[components/css/input-number.css](./source/components/css/input-number.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要数量、金额等数值录入，并提供加减步进按钮与上下方向键调整。
- 需要 min/max 边界、precision 小数位舍入，且希望非法输入不触发 onChange。

### 何时不用

- 需要默认导入（import InputNumber from ...）时不可行：组件只有命名导出。
- 需要原生 input[type=number] 的浏览器步进器或表单 number 校验语义时不要使用（内部固定 type="text" inputMode="numeric"）。
- 需要滑块或区间双值输入时不要使用。

### 所需上下文

- 必须使用命名导入：import { InputNumber } from '../components/react/input-number.jsx'。
- className 拼接在根 div.wui-input-number 上；id、name、aria-label、data-* 等 ...rest 落在内部 <input>。
- onChange 参数为 number | null：清空回传 null；无法解析为数字的输入（如 'abc'）保留在输入框且不触发 onChange。
- 内部先按 precision 做 toFixed 舍入，再夹取到 [min, max]。

### 真实导入与路径基准

- {"syntax":"import { InputNumber } from '../components/react/input-number.jsx';","relativeTo":"tests","path":"components/react/input-number.jsx","exportName":"InputNumber","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState / useCallback 与渲染期受控同步"}
- {"path":"components/css/input-number.css","moduleSpecifier":"../css/input-number.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"React InputNumber steps via buttons/ArrowUp, emits number|null, ignores NaN, and keeps controlled value","minimal":true,"scenario":"<InputNumber defaultValue={1} min={0} max={10} onChange={(n) => ...} />"}

### 属性与默认值

- {"name":"value","type":"number | string","default":"undefined","notes":"value !== undefined 时受控；变化时经 syncText 同步内部 text（解析值一致时保留 '1.' / '01' 等原始输入）。"}
- {"name":"defaultValue","type":"number | string","default":"undefined","notes":"非受控初始显示文本 String(defaultValue ?? '')。"}
- {"name":"onChange","type":"(value: number | null) => void","default":"undefined","notes":"输入合法数字、清空（null）或步进提交时调用；非受控步进同步更新 text，受控步进不更新 text。"}
- {"name":"onKeyDown","type":"(event: React.KeyboardEvent<HTMLInputElement>) => void","default":"undefined","notes":"先调用外部 onKeyDown，再处理内部 ArrowUp/ArrowDown（disabled 或 readOnly 时跳过内部步进）。"}
- {"name":"min","type":"number","default":"-Infinity","notes":"有限值时输出 aria-valuemin 并参与夹取与减按钮禁用。"}
- {"name":"max","type":"number","default":"Infinity","notes":"有限值时输出 aria-valuemax 并参与夹取与增按钮禁用。"}
- {"name":"step","type":"number","default":"1","notes":"步进增量；base 为 null 时，增从有限 min 否则 step 开始，减从有限 min 否则 0 开始。"}
- {"name":"precision","type":"number","default":"undefined","notes":"步进提交前 Number(next.toFixed(precision))，仅作用于步进 clamp，不在输入时强制改写文本。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用输入框与两个步进按钮，根节点加 wui-input-number--disabled（opacity: 0.5; pointer-events: none）。"}
- {"name":"readOnly","type":"boolean","default":"false","notes":"输入框只读，禁用两个步进按钮与 ↑/↓ 内部步进。"}
- {"name":"placeholder","type":"string","default":"\"\"","notes":"内部 input placeholder。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 div.wui-input-number。"}
- {"name":"...rest","type":"原生 input 属性","default":"未提供","notes":"展开在内部 <input type=\"text\"> 最前；type/inputMode/value/onChange 等由组件后续属性固定。"}

### 事件签名

- {"name":"onChange","signature":"(value: number | null) => void","notes":"数值变化回调（非 Event）。步进按钮 tabIndex={-1}，键盘用户通过输入框 ↑/↓ 触发同样的 commit。"}
- {"name":"onKeyDown","signature":"(event: React.KeyboardEvent<HTMLInputElement>) => void","notes":"先执行调用方回调，再执行组件 ↑/↓ 步进；调用方 preventDefault 不会阻止组件步进。"}

### 插槽

- {"name":"（无插槽）","notes":"纯受控/非受控输入组件，不接收 children。"}

### 状态契约

- 内部维护 text 与 prevValue；受控且 value !== prevValue 时在渲染期调用 setText(syncText(text, value))。
- base = controlled ? toNumber(value) : toNumber(text)；base 为 null 时 current 按 0 计算 atMin/atMax。
- 受控模式下步进（commit）不调用 setText，因此父级拒绝更新 value 时显示值保持原值。
- 注意：受控模式下手动键入会无条件 setText(raw)；若父级保持 value 不变（与 prevValue 相等），输入框会继续显示键入文本，直到 value 实际变化才重新同步。

### 组合约束

- 输入框 role="spinbutton"，输出 aria-valuemin / aria-valuemax / aria-valuenow。
- 两个步进按钮带 aria-label="减少" / "增加" 且 tabIndex={-1}，不进入 Tab 序列。

### 设计令牌

- {"name":"--winery-border","usage":"外框与步进按钮分隔线"}
- {"name":"--winery-radius-input","usage":"容器圆角"}
- {"name":"--winery-surface","usage":"容器背景"}
- {"name":"--winery-layout-base-unit","usage":"输入框 padding 与按钮 4× 宽 / 5.5× 最小高度"}
- {"name":"--winery-font-body","usage":"输入框字体"}
- {"name":"--winery-text-body-size","usage":"输入框字号"}
- {"name":"--winery-text","usage":"输入文字颜色"}
- {"name":"--winery-focus","usage":"输入框与按钮 focus-visible 轮廓"}
- {"name":"--winery-surface-alt","usage":"步进按钮默认背景"}
- {"name":"--winery-text-secondary","usage":"步进按钮文字颜色"}
- {"name":"--winery-motion-feedback-duration","usage":"按钮背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"按钮背景过渡缓动"}

### 允许定制

- 通过 min/max/step/precision 配置数值规则；通过 className 扩展根容器。
- 注意 input-number.css 中按钮 font-size: 16px 与 font-weight: 600 为源码硬编码，未提供 --wui-input-number-* 局部变量。

### 禁止做法

- 不要使用默认导入；本文件没有 export default。
- 不要把 onChange 参数当作 DOM Event；它直接是 number | null。
- 不要在受控模式下键入非法文本或新值后，期望父级不更新 value 时输入框自动回滚；内部 text 会保留键入内容。
- 不要传 type="number" 期望覆盖输入类型；组件在 rest 之后固定 type="text"。

### 跨平台及环境适配

- React 只有单一 onChange(number | null)；Vue 端拆分为 update:modelValue（每次值变化）与 change（步进或失焦/回车提交）两层事件。
- 两端在受控手动键入且父级不改值时都会保留内部 text。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/input-number.jsx:1-129",
      "components/css/input-number.css:1-45"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1a-forms.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1a-forms.test.jsx",
    "scope": "E1a 全批 38 条用例全部通过（本组件 3 条 React 用例：命名导出与 spinbutton ARIA、按钮/键盘/清空/NaN/受控键入与改值同步、disabled/readOnly/min=max 禁用）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未进行 AI 生成代码执行。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏 spinbutton 播报、移动端 numeric 键盘或 Flutter 验收。"
  },
  "gaps": [
    "受控手动键入时内部 text 与父级 value 短暂不一致的行为保持源码原样。",
    "未验证真实读屏对 aria-valuenow 更新的播报。"
  ]
}
```
