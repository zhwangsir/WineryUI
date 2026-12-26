# WineryUI batch-e1a-vue AI契约

从 contracts/batch-e1a-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-input"></a>
## Input

稳定ID：`component.input`

源码：[components/vue/input.vue](./source/components/vue/input.vue.txt)、[components/css/input.css](./source/components/css/input.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 3 中使用 v-model（modelValue）或 defaultValue 进行单行文本/密码输入。
- 需要 label、hint、error 自动 aria 关联，以及清除按钮或密码明文切换。
- 需要把 class、style、原生 input 属性或事件监听器直接透传到内部 <input>。

### 何时不用

- 需要多行文本输入时用 Textarea。
- 需要数值步进、范围夹取或精度控制时用 InputNumber。
- 需要组件同时抛出 focus / blur 自定义 emit 时不要假设存在：当前 defineEmits 只有 update:modelValue 与 change（外部 @focus/@blur 经 $attrs 落到原生 input）。

### 所需上下文

- 入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/input.css。
- defineOptions({ inheritAttrs: false })，v-bind="$attrs" 只绑定在内部 <input> 上：传入的 class 会落到 input.wui-input__field，而不是根 div.wui-input。
- 受控判定为 props.modelValue !== undefined；父级拒绝更新 modelValue 时，仅当组件发生重渲染才会把 DOM value patch 回原值（若父级传入的 props/attrs 完全未变，Vue 会跳过子组件更新）。
- v-bind="$attrs" 位于 @input/@focus/@blur/@keydown 之前，Vue 会合并外部监听器与内部监听器，两者都会执行。

### 真实导入与路径基准

- {"syntax":"import WuiInput from '../components/vue/input.vue';","relativeTo":"tests","path":"components/vue/input.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、computed/ref/useAttrs/useId；版本来自根 package.json"}
- {"path":"components/css/input.css","moduleSpecifier":"../css/input.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue Input forwards attrs (including class) to the inner input and associates hint","minimal":true,"scenario":"最小可用：<WuiInput v-model=\"text\" label=\"邮箱\" hint=\"提示\" placeholder=\"输入邮箱\" />"}
- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue Input emits update:modelValue (string) and change (native Event) without mutating controlled modelValue","minimal":false,"scenario":"受控 modelValue + clearable + update:modelValue / change"}

### 属性与默认值

- {"name":"type","type":"String","default":"\"text\"","notes":"为 'password' 时渲染明文切换按钮，showPassword 为真时实际 type 为 'text'。"}
- {"name":"label","type":"String","default":"\"\"","notes":"非空时渲染 <label class=\"wui-input__label\" :for=\"inputId\">。"}
- {"name":"hint","type":"String","default":"\"\"","notes":"无 error 时渲染 <p class=\"wui-input__hint\"> 并通过 aria-describedby 关联。"}
- {"name":"error","type":"String","default":"\"\"","notes":"根节点加 wui-input--error；<p role=\"alert\" :id=\"inputId + '-error'\">；input 设 aria-invalid=true 与 aria-errormessage。"}
- {"name":"id","type":"String","default":"undefined","notes":"未传时使用 Vue 3.5 useId() 生成 `wui-input-${generatedId}`。"}
- {"name":"placeholder","type":"String","default":"\"\"","notes":"透传到 <input>（React 端默认 undefined）。"}
- {"name":"prefix","type":"String","default":"\"\"","notes":"非空时渲染 <span class=\"wui-input__prefix\">（纯文本插值）。"}
- {"name":"suffix","type":"String","default":"\"\"","notes":"非空时渲染 <span class=\"wui-input__suffix\">（纯文本插值）。"}
- {"name":"clearable","type":"Boolean","default":"false","notes":"currentValue 非空且未禁用时显示清除按钮；Escape 键也会清空。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"禁用 input 与密码切换按钮、隐藏清除按钮，根节点加 wui-input--disabled。"}
- {"name":"modelValue","type":"String","default":"undefined","notes":"!== undefined 时为受控；注意类型声明仅为 String。"}
- {"name":"defaultValue","type":"String","default":"\"\"","notes":"非受控 innerValue 初始值。"}
- {"name":"$attrs（含 class / style / name / onFocus / onBlur / onKeydown）","type":"原生 input 属性与监听器","default":"未提供","notes":"inheritAttrs: false，全部经 v-bind=\"$attrs\" 落到内部 <input>；class 合并到 wui-input__field 上。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string) => void","notes":"输入时回传 event.target.value 字符串；清除或 Escape 清空时回传 ''。支持 v-model。"}
- {"name":"change","signature":"(event: Event | { target: { value: string } }) => void","notes":"原生 @input 时抛出原生 InputEvent（event.target.value）；点击清除或 Escape 时抛出普通对象 { target: { value: '' } }（注意与 React 端相比少了 currentTarget 字段）。"}
- {"name":"原生 focus / blur / keydown（经 $attrs）","signature":"(event: FocusEvent | KeyboardEvent) => void","notes":"未声明为组件 emit，经 $attrs 绑定到 <input>，与内部处理器合并执行。"}

### 插槽

- {"name":"（无插槽）","notes":"prefix / suffix / label / hint / error 均只接受 String prop，不支持插槽自定义内容。"}

### 状态契约

- 受控（modelValue !== undefined）：currentValue 等于 props.modelValue；onInput 不更新 innerValue，只发事件。
- 非受控：innerValue 初始为 defaultValue，输入或清除时更新。
- focused 与 showPassword 为内部 ref；disabled 时不显示清除按钮且禁用密码切换。
- Vue 的 patchProps 每次组件重渲染都会重设 input.value；但若父级拒绝更新且未引起本组件重渲染，DOM 会暂时保留用户键入文本。

### 组合约束

- label 通过 :for="inputId" 关联；外部 $attrs['aria-describedby'] 与 hint/error id 拼接。
- showcase/src/vue/LegacyExamples.vue 中有 Vue 旧版示例入口。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"间距、前后缀内边距与按钮 6× 尺寸基数"}
- {"name":"--winery-font-body","usage":"根节点与输入框字体"}
- {"name":"--winery-text-body-size","usage":"根节点、输入框与按钮字号"}
- {"name":"--winery-text","usage":"输入文字与按钮 hover 颜色"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-secondary","usage":"label、前后缀与按钮默认颜色"}
- {"name":"--winery-text-caption-size","usage":"前后缀、hint 与 error 字号"}
- {"name":"--winery-text-muted","usage":"placeholder 与 hint 颜色"}
- {"name":"--winery-border","usage":"field-wrap 默认边框"}
- {"name":"--winery-radius-input","usage":"field-wrap 圆角"}
- {"name":"--winery-surface","usage":"field-wrap 背景"}
- {"name":"--winery-focus","usage":"聚焦边框与按钮 focus-visible 轮廓"}
- {"name":"--winery-danger","usage":"错误边框与错误文本"}
- {"name":"--winery-motion-feedback-duration","usage":"边框与按钮颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"过渡缓动"}

### 允许定制

- 用 class 或 style 经 $attrs 扩展内部 input；根容器布局请用外层包裹元素。
- 组件未定义 --wui-input-* 局部变量。

### 禁止做法

- 不要把清除事件的参数当作完整的原生 Event 使用（没有 preventDefault / nativeEvent）。
- 不要传 Number 类型的 modelValue 并依赖类型检查；props 仅声明 String。
- 不要假设 class 会作用到根 div.wui-input 上；它落在内部 <input>。
- 不要期望存在 prefix/suffix 插槽或 focus/blur 组件 emit。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；v-model 对应 modelValue / update:modelValue。
- 与 React 差异：prefix/suffix/label 只支持字符串；React 使用 forwardRef 并组合调用外部 onKeyDown，Vue 通过 $attrs 合并监听器。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/input.vue:1-115",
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
    "scope": "E1a 全批 38 条用例全部通过（本组件 Vue 3 条 + React 3 条；Vue 侧覆盖 $attrs/class 落到内部 input、受控 modelValue 与事件载荷/清除对象、非受控默认值与禁用密码切换）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面或执行 AI 生成代码。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、触屏、prefers-reduced-motion 或 Flutter 验收；仅 jsdom 验证。"
  },
  "gaps": [
    "未验证真实浏览器视觉与屏幕阅读器朗读。"
  ]
}
```

<a id="component-textarea"></a>
## Textarea

稳定ID：`component.textarea`

源码：[components/vue/textarea.vue](./source/components/vue/textarea.vue.txt)、[components/css/text-field.css](./source/components/css/text-field.css.txt)、[components/css/text-field-extra.css](./source/components/css/text-field-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中录入多行文本并使用 WineryUI TextField 边框与 label/hint/error 视觉。
- 需要通过 v-model 或 :value + @input 以及原生表单属性（name、disabled、placeholder、maxlength）控制文本域。

### 何时不用

- 需要自动高度、字数统计或聚焦位移动画时不要使用：Vue 版没有 motion 动画。
- 需要在未传 modelValue 时由组件强制回滚被拒绝的输入时需注意：受控值只在父级更新 modelValue 后重渲染恢复。

### 所需上下文

- 组件自动引入 ../css/text-field.css 与 ../css/text-field-extra.css（无独立 textarea.css）。
- defineOptions({ inheritAttrs: false })，v-bind="$attrs" 位于 <textarea> 上：class、disabled、placeholder、onInput、onChange 等仍透传到 <textarea>；value 属性与 defaultValue 兼容旧的 :value + @input 用法。
- 声明 modelValue / defaultValue 与 update:modelValue emit；未传 id 时由 useId() 生成 wui-area-<id>，label 的 for、hint/error 的 id 与 aria-describedby 自动关联，外部 aria-describedby 会合并。

### 真实导入与路径基准

- {"syntax":"import WuiTextarea from '../components/vue/textarea.vue';","relativeTo":"tests","path":"components/vue/textarea.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与模板编译"}
- {"path":"components/css/text-field.css","moduleSpecifier":"../css/text-field.css","relativeTo":"components/vue","role":"TextField / Textarea 共享样式"}
- {"path":"components/css/text-field-extra.css","moduleSpecifier":"../css/text-field-extra.css","relativeTo":"components/vue","role":"wui-text-field__textarea 的 resize 与最小高度"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue Textarea emits native input events and syncs value when parent updates on input","minimal":true,"scenario":"<WuiTextarea label=\"简介\" :value=\"text\" @input=\"e => text = e.target.value\" :rows=\"3\" />"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"LegacyExamples WuiTextarea (line 57)","minimal":false,"scenario":"showcase 中 <WuiTextarea label=\"Message\" placeholder=\"Vue 版多行输入\" :rows=\"3\" />"}

### 属性与默认值

- {"name":"label","type":"String","default":"undefined","notes":"渲染 <label :for=\"inputId\">；未传 id 时指向 useId() 生成的 wui-area-<id>。"}
- {"name":"hint","type":"String","default":"undefined","notes":"无 error 时渲染 <p class=\"wui-text-field__hint\">。"}
- {"name":"error","type":"String","default":"undefined","notes":"根节点加 wui-text-field--error；<p class=\"wui-text-field__error\" role=\"alert\"> 并通过 aria-describedby 关联。"}
- {"name":"rows","type":"Number","default":"4","notes":"原生 rows 属性。"}
- {"name":"id","type":"String","default":"undefined","notes":"显式 id；否则由 useId() 生成唯一 wui-area-<id>。"}
- {"name":"required","type":"Boolean","default":"false","notes":"同时输出原生 :required 与 :aria-required=\"required || undefined\"。"}
- {"name":"modelValue / defaultValue / $attrs","type":"原生 textarea 属性与监听器","default":"未提供","notes":"modelValue 为受控值并 emit update:modelValue；defaultValue 提供非受控初始值并维护内部值；其余 attrs（class、disabled、placeholder、onInput、onChange 等）透传到 <textarea>，旧 :value 写法继续兼容。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string) => void","notes":"input 事件时派发 event.target.value，供 v-model 使用。"}
- {"name":"input（原生，经 $attrs）","signature":"(event: Event) => void","notes":"父级仍可监听 @input 并读取 event.target.value；组件内部 onInput 与外部监听器都会执行。"}
- {"name":"change（原生，经 $attrs）","signature":"(event: Event) => void","notes":"原生 change 事件经 $attrs 透传；组件不改写参数。"}

### 插槽

- {"name":"（无插槽）","notes":"不渲染默认插槽。"}

### 状态契约

- 组件持有 innerValue 以支持 defaultValue 非受控用法；无 focused 状态与 motion 动画。
- 受控（modelValue !== undefined）时 value 绑定 modelValue，输入只 emit update:modelValue；父级拒绝更新且组件重渲染时，Vue 会将 DOM value 恢复为绑定值。
- 未传 modelValue 但传了 value 属性时兼容旧的 :value + @input 受控用法；两者都未传时由 innerValue 管理输入。
- aria-invalid 仅在 error 非空时为 true；原生 required 与 aria-required 同时由 required 控制。

### 组合约束

- 可直接使用 <WuiTextarea v-model="text" />，也可继续使用 :value + @input 或 defaultValue 非受控模式。
- 需要表单必填校验时传 required（原生 required 与 aria-required 同时输出）。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"容器 gap、padding、最小尺寸与 textarea 10× 最小高度"}
- {"name":"--winery-font-body","usage":"容器与输入框字体"}
- {"name":"--winery-text-body-lg-size","usage":"label 与 textarea 字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"label 与 textarea 行高"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text","usage":"label 与输入文字颜色"}
- {"name":"--winery-text-body-size","usage":"error / hint 字号"}
- {"name":"--winery-text-body-line-height","usage":"error / hint 行高"}
- {"name":"--winery-surface","usage":"textarea 背景"}
- {"name":"--winery-border-strong","usage":"textarea 默认边框"}
- {"name":"--winery-radius-input","usage":"textarea 圆角"}
- {"name":"--winery-text-muted","usage":"placeholder 颜色"}
- {"name":"--winery-focus","usage":"聚焦边框与 focus-visible 轮廓"}
- {"name":"--winery-danger","usage":"错误边框与 error 文本"}
- {"name":"--winery-success","usage":"CSS 预留 success 修饰类（组件未输出）"}
- {"name":"--winery-text-caption-size","usage":"CSS 预留小尺寸修饰类（组件未输出）"}

### 允许定制

- 显式传 id 可覆盖 useId() 生成值；通过 $attrs 追加 class 会自动与基础类合并。
- 未传 id 时 label、hint/error 与 aria-describedby 会自动关联，无需手工拼接。

### 禁止做法

- 不要忽略 modelValue 的受控语义：只在父级更新 modelValue 后输入值才会被保持为受控值。
- 不要把 error/hint 渲染在组件外部并期待自动 aria 关联。
- 不要假设 Vue 版有 React 版的 label 上移与下划线 motion 动画。

### 跨平台及环境适配

- 与 React 版差异：无 motion/react；通过 v-model（update:modelValue）提供原生 Vue 双向绑定，class 经 Vue $attrs 合并。
- showcase/src/vue/LegacyExamples.vue:57 仅演示了非受控展示。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/textarea.vue:1-63",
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
    "scope": "E1a 全批 39 条用例全部通过（本组件 3 条 Vue 用例：v-model/useId/required 与 attrs 透传、原生 input 同步、错误态 role=alert 与 disabled 透传）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未执行 AI 生成代码。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、移动端尺寸或 Flutter 验收。"
  },
  "gaps": []
}
```

<a id="component-checkbox"></a>
## Checkbox

稳定ID：`component.checkbox`

源码：[components/vue/checkbox.vue](./source/components/vue/checkbox.vue.txt)、[components/css/checkbox.css](./source/components/css/checkbox.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要原生布尔复选框，使用 :checked + @change（受控）或 defaultChecked（非受控）。
- 需要表单原生 name/value/required 提交能力。

### 何时不用

- 需要 v-model / modelValue 时不要使用：组件未声明 modelValue，也不 emit update:modelValue。
- 需要父级拒绝勾选时自动回滚视觉状态时不要直接依赖 :checked="false"：Vue 只在 checked VNode prop 变化时才 patch el.checked。
- 需要 indeterminate 或 size prop 时不要使用：当前未实现。

### 所需上下文

- defineOptions({ inheritAttrs: false })，v-bind="$attrs" 绑定在内部 <input type="checkbox"> 上。
- required prop 被显式绑定为 :aria-required="required"（Boolean 默认 false，因此未传时也会输出 aria-required="false"）；原生 required 需经 $attrs 传入。
- Vue 3 runtime-core 的 patchProps 对 checked 仅在 next !== prev 时调用 patchDOMProp；若父级保持 :checked="false" 不变，用户点击后 el.checked 会停留在 true。

### 真实导入与路径基准

- {"syntax":"import WuiCheckbox from '../components/vue/checkbox.vue';","relativeTo":"tests","path":"components/vue/checkbox.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与 $attrs 透传"}
- {"path":"components/css/checkbox.css","moduleSpecifier":"../css/checkbox.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue Checkbox toggles uncontrolled defaultChecked and reports native change Event","minimal":true,"scenario":"<WuiCheckbox label=\"订阅周刊\" :default-checked=\"true\" @change=\"onChange\" />"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"LegacyExamples WuiCheckbox (line 59)","minimal":false,"scenario":"<WuiCheckbox defaultChecked label=\"订阅周刊\" />"}

### 属性与默认值

- {"name":"label","type":"String","default":"undefined","notes":"非空时渲染 <span class=\"wui-checkbox__label\">。"}
- {"name":"id","type":"String","default":"undefined","notes":"内部 input 的 id。"}
- {"name":"required","type":"Boolean","default":"false","notes":"绑定为 input 的 aria-required（输出 \"true\" 或 \"false\"），不等同于原生 required。"}
- {"name":"$attrs（checked / defaultChecked / disabled / name / value / onChange）","type":"原生 checkbox 属性与监听器","default":"未提供","notes":"全部透传到 <input type=\"checkbox\">；组件不声明 checked、defaultChecked、disabled 或 modelValue。"}

### 事件签名

- {"name":"change（原生，经 $attrs）","signature":"(event: Event) => void","notes":"在事件回调内同步读取 event.target.checked；组件无自定义 emit。"}

### 插槽

- {"name":"（无插槽）","notes":"仅支持 label String prop，不渲染插槽。"}

### 状态契约

- 组件无内部状态：完全依赖原生 input 与 $attrs。
- 非受控：defaultChecked 设置初始 checked，用户点击切换并触发原生 change。
- 受控注意：:checked="false" 时若父级不更新该 prop，Vue 不会因 VNode checked 未变而重置 el.checked，DOM 会保持用户点击后的勾选外观。
- 对勾仅由 checkbox.css 的 :checked + .wui-checkbox__box::after 绘制，无 motion.svg。

### 组合约束

- 外层 <label class="wui-checkbox"> 包裹 input、装饰方框与 label 文本。
- 禁用经 $attrs 传 disabled 到原生 input；根 label 不会自动加 wui-checkbox--disabled。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"间距与 2× 方框尺寸"}
- {"name":"--winery-font-body","usage":"根 label 字体"}
- {"name":"--winery-text","usage":"方框边框、选中填充与焦点轮廓"}
- {"name":"--winery-radius-control","usage":"方框圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"背景过渡缓动"}
- {"name":"--winery-accent-contrast","usage":"::after 对勾颜色"}
- {"name":"--winery-accent","usage":"共享 CSS .wui-checkbox--indeterminate 背景（Vue SFC 未自动加该类）"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 颜色"}
- {"name":"--winery-text-body-size","usage":"共享 CSS .wui-checkbox--large 字号（Vue SFC 未自动加该类）"}
- {"name":"--winery-text-caption-size","usage":"共享 CSS .wui-checkbox--small 字号（Vue SFC 未自动加该类）"}

### 允许定制

- 通过 $attrs 传原生 name、value、disabled、required、aria-label。
- 需要拒绝勾选并保持视觉同步时，调用方需自行在 change 中恢复 event.target.checked 或变更 key。

### 禁止做法

- 不要在 <WuiCheckbox v-model="..."> 上期望双向绑定生效；未实现。
- 不要假设 :checked="false" 被拒绝更新时 Vue 会像 React 一样自动回滚 el.checked。
- 不要把 required prop 当成原生 required 属性。

### 跨平台及环境适配

- Vue 版比 React 版更薄：无 motion.svg、无 internalChecked；required 是显式 prop（映射 aria-required）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/checkbox.vue:1-15",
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
    "scope": "E1a 全批 38 条用例全部通过（本组件 Vue 3 条 + React 4 条；Vue 侧覆盖默认渲染与 aria-required、非受控切换与原生 Event、受控 checked 不回滚 characterization 与禁用不触发）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未执行 AI 生成代码。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、触屏或 Flutter 验收。"
  },
  "gaps": [
    "受控 checked 被拒绝时 DOM 视觉不回滚的行为已在测试中固定，未改源码。",
    "共享 CSS 新增的 .wui-checkbox__check 与 .wui-checkbox--indeterminate 规则未被 Vue SFC 接线（Vue 端仍仅走原生 ::after 对勾）。"
  ]
}
```

<a id="component-radio"></a>
## Radio

稳定ID：`component.radio`

源码：[components/vue/radio.vue](./source/components/vue/radio.vue.txt)、[components/vue/radio-group.vue](./source/components/vue/radio-group.vue.txt)、[components/css/radio.css](./source/components/css/radio.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中用 <WuiRadioGroup name="..."> 包裹多个 <WuiRadio value="..." label="..." /> 实现互斥单选。
- 需要 vertical 垂直排列或原生 name/value/checked/defaultChecked/disabled 语义。

### 何时不用

- 需要 RadioGroup 提供 v-model 或组级 change 事件时不要使用：Group 仅提供 name 与 disabled。
- 需要按钮式单选或卡片式单选时不要使用：CSS 的 --button 修饰类未接线。

### 所需上下文

- 需分别导入：import WuiRadio from '../components/vue/radio.vue'; import WuiRadioGroup from '../components/vue/radio-group.vue';
- radio-group.vue 在 setup 中 provide('wui-radio-group-name', computed(() => props.name)) 与 provide('wui-radio-group-disabled', computed(() => props.disabled))，后续修改 name/disabled 会响应式更新到子项。
- radio.vue 中 :name=resolvedName（自身 name prop 优先于注入值），:disabled 合并自身与组级 disabled，并给外层 label 加 wui-radio--disabled。
- checked、defaultChecked、onChange 等未在 props 中声明，经 v-bind="$attrs" 落到内部 <input type="radio">。

### 真实导入与路径基准

- {"syntax":"import WuiRadio from '../components/vue/radio.vue';","relativeTo":"tests","path":"components/vue/radio.vue","exportName":"default","kind":"default"}
- {"syntax":"import WuiRadioGroup from '../components/vue/radio-group.vue';","relativeTo":"tests","path":"components/vue/radio-group.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC、provide / inject"}
- {"path":"components/css/radio.css","moduleSpecifier":"../css/radio.css","relativeTo":"components/vue","role":"radio.vue 与 radio-group.vue 均自动引入"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue Radio updates uncontrolled group selection and emits native change Event","minimal":true,"scenario":"<WuiRadioGroup name=\"plan\"><WuiRadio value=\"a\" label=\"A\" /><WuiRadio value=\"b\" label=\"B\" /></WuiRadioGroup>"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"LegacyExamples WuiRadioGroup (lines 68-71)","minimal":false,"scenario":"showcase 中的三个单选项示例"}

### 属性与默认值

- {"name":"Radio.label","type":"String","default":"undefined","notes":"渲染 <span class=\"wui-radio__label\">。"}
- {"name":"Radio.value","type":"[String, Number]","default":"undefined","notes":"原生 radio value。"}
- {"name":"Radio.name","type":"String","default":"undefined","notes":"优先于 RadioGroup 注入的 name。"}
- {"name":"Radio.disabled","type":"Boolean","default":"false","notes":"原生 disabled；与 RadioGroup 注入的 disabled 合并；外层 label 加 wui-radio--disabled。"}
- {"name":"Radio.$attrs（checked / defaultChecked / id / onChange）","type":"原生 radio 属性与监听器","default":"未提供","notes":"透传到内部 <input type=\"radio\">。"}
- {"name":"RadioGroup.name","type":"String","default":"undefined","notes":"通过 provide 的 computed 响应式下发；后续变更会同步子 Radio。"}
- {"name":"RadioGroup.vertical","type":"Boolean","default":"false","notes":"根节点加 wui-radio-group--vertical。"}
- {"name":"RadioGroup.$attrs","type":"原生 div 属性与监听器","default":"未提供","notes":"透传到 div.wui-radio-group[role=radiogroup]。"}
- {"name":"RadioGroup.disabled","type":"Boolean","default":"false","notes":"通过 provide 下发到所有子 Radio，根节点加 wui-radio-group--disabled 与 aria-disabled=\"true\"。"}

### 事件签名

- {"name":"Radio change（原生，经 $attrs）","signature":"(event: Event) => void","notes":"原生 change 事件；在回调内同步读取 event.target.value / event.target.checked。RadioGroup 自身不 emit change。"}

### 插槽

- {"name":"RadioGroup.default","usage":"放置 WuiRadio 子节点；组件原样渲染 <slot />。"}

### 状态契约

- 无内部选中状态；非受控由原生同名 radio 互斥维护。
- RadioGroup 的 role="radiogroup" 提供组语义，并通过 provide 下发响应式 name 与 disabled。
- 受控 :checked 与 Vue Checkbox 同理：若 VNode checked prop 未变化，Vue 不会主动重置被拒绝的 DOM checked。

### 组合约束

- 同页不同组必须使用不同 name；同一组需处于同一文档树以启用原生互斥。
- label 依赖外层 <label> 包裹 input 的隐式关联。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"label 间距、2× 圆环与组间距"}
- {"name":"--winery-font-body","usage":"字体"}
- {"name":"--winery-text","usage":"圆环边框、选中填充与焦点轮廓"}
- {"name":"--winery-motion-feedback-duration","usage":"背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"背景过渡缓动"}
- {"name":"--winery-accent-contrast","usage":"选中内圆点颜色"}
- {"name":"--winery-text-muted","usage":"禁用圆环与 label 颜色"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 颜色"}
- {"name":"--winery-text-body-size","usage":"未接线的大尺寸修饰类字号"}
- {"name":"--winery-text-caption-size","usage":"未接线的小尺寸修饰类字号"}

### 允许定制

- 用 Radio.name 覆盖组名，用 RadioGroup.vertical 控制方向，用 RadioGroup.disabled 统一禁用整组。
- 组级 aria-label 等属性通过 RadioGroup 的 $attrs 传到 role="radiogroup" 容器。

### 禁止做法

- 不要从 radio.vue 导入 RadioGroup；Vue 中 RadioGroup 位于独立的 radio-group.vue。
- 不要在 RadioGroup 上传 value / modelValue 并期望自动管理选中值；当前只响应 name 与 disabled。
- 不要在依赖组级 disabled 时只在子项上做判断；直接使用 RadioGroup.disabled 即可统一下发。

### 跨平台及环境适配

- React 端 Radio 与 RadioGroup 同文件且 Context 响应式；Vue 端拆成两个 SFC，provide 使用 computed 响应式下发。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/radio.vue:1-38",
      "components/vue/radio-group.vue:1-32",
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
    "scope": "E1a 全批 39 条用例全部通过（本组件 3 条 Vue 用例：响应式 provide name/disabled 与 vertical、原生互斥与 Event、禁用不触发 change）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未执行 AI 生成代码。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、方向键导航或 Flutter 验收。"
  },
  "gaps": []
}
```

<a id="component-select"></a>
## Select

稳定ID：`component.select`

源码：[components/vue/select.vue](./source/components/vue/select.vue.txt)、[components/css/select.css](./source/components/css/select.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中对少量静态选项进行单项选择，并接受自定义 listbox 弹层。
- 需要 @change 直接拿到选中的 value（而非 DOM Event）。
- 需要整体禁用或禁用部分选项，并让键盘导航跳过禁用项。

### 何时不用

- 需要 v-model 双向绑定或默认 placeholder 时不要依赖：组件只 emit change 且 placeholder 无默认值。
- 需要原生 <select>、多选、搜索过滤、分组或异步加载时不要使用。
- 需要 size 大小变体时不要使用：当前未实现。

### 所需上下文

- 组件自动引入 ../css/select.css；无 motion 依赖，菜单用 v-if 同步挂载/卸载。
- props 为 options / value / defaultValue / placeholder / label / disabled；defineEmits(["change"])。
- placeholder 未提供时默认为 undefined（显示空白），不像 React 端默认 "请选择"。
- label 是带 id 的 <span class="wui-select__label">，触发器通过 aria-labelledby 关联；$attrs 落在根 div 上。
- selectId 由 Vue 3.5 useId() 生成（wui-select- 前缀加 useId() 返回值），同页多实例唯一；options 非数组时回退为空列表。
- disabled 时触发器 button 原生 disabled，根 div 加 wui-select--disabled。

### 真实导入与路径基准

- {"syntax":"import WuiSelect from '../components/vue/select.vue';","relativeTo":"tests","path":"components/vue/select.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC、computed/watch/nextTick 与生命周期监听"}
- {"path":"components/css/select.css","moduleSpecifier":"../css/select.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue Select emits raw value on change for uncontrolled and keeps controlled value prop unchanged","minimal":true,"scenario":"<WuiSelect :options=\"options\" value=\"design\" @change=\"onChange\" />"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"LegacyExamples WuiSelect (line 87)","minimal":false,"scenario":"showcase 中的 Vue Select 引用"}

### 属性与默认值

- {"name":"options","type":"Array<{ value: string | number, label: any, disabled?: boolean }>","default":"() => []","notes":"渲染 li[role=option]，key 为 String(o.value)；disabled 选项加 aria-disabled 与 wui-select__option--disabled，点击和键盘选择均被忽略并跳过。"}
- {"name":"value","type":"[String, Number]","default":"undefined","notes":"!== undefined 时受控；selected = value !== undefined ? value : inner。"}
- {"name":"defaultValue","type":"[String, Number]","default":"undefined","notes":"非受控 inner 初始值。"}
- {"name":"placeholder","type":"String","default":"undefined","notes":"无默认值；未匹配选项时渲染空文本（React 端默认为 \"请选择\"）。"}
- {"name":"label","type":"String","default":"undefined","notes":"渲染 <span class=\"wui-select__label\">，并生成 id 供触发器 aria-labelledby 引用；非 <label>。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"禁用触发器并阻止打开/选择/键盘处理；watch 到 true 时关闭菜单；根 div 加 wui-select--disabled。"}
- {"name":"$attrs","type":"原生 div 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 在根 div.wui-select 上；class/style/id/data-* 透传。disabled 为显式 prop，不会再作为无效 attr 落到根 div。"}

### 事件签名

- {"name":"change","signature":"(value: string | number) => void","notes":"pick(o) 在组件与选项均未禁用时 emit(\"change\", o.value)，参数为原始选项值；不 emit update:modelValue，因此不支持 v-model。"}

### 插槽

- {"name":"（无插槽）","notes":"选项只能经 options 数组渲染。"}

### 状态契约

- 内部状态：open、inner、activeIndex；selected 优先取 props.value。
- selectId 由 useId() 生成，多实例不重复；label id 与触发器 aria-labelledby 对应。
- pick(o) 守卫 disabled || !o || o.disabled 后执行 inner.value = o.value、emit("change", o.value)、open = false 并聚焦触发器；受控显示仍由 props.value 决定。
- toggle/onTriggerKeyDown/onListboxKeyDown 在 disabled 时直接返回；watch(props.disabled) 为 true 时关闭菜单。
- watch(open)：打开时 nextTick 聚焦 listbox，activeIndex 优先定位已选且未禁用项，否则首个启用项（全部禁用为 -1）；关闭时重置为 -1。
- 键盘导航跳过 option.disabled：ArrowDown/Up 使用 findEnabledIndex，Home/End 定位首尾启用项，Enter/Space 选中前校验禁用。
- onMounted 注册 document mousedown，onBeforeUnmount 移除；onDoc 在 open=false 时立即返回，只有菜单展开时外部点击才关闭并聚焦触发器。

### 组合约束

- 不渲染原生 <select> 或 hidden input，表单提交需调用方处理。
- 键盘交互与 React 版一致：触发器 ArrowDown/Enter/Space 展开；listbox 支持 ↑↓/Home/End/Enter/Space/Escape/Tab。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"容器 gap、32× 最小宽度、选项 padding 与 caret"}
- {"name":"--winery-font-body","usage":"容器字体"}
- {"name":"--winery-text-label-size","usage":"label 字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 与选项默认颜色"}
- {"name":"--winery-border-strong","usage":"触发器底边与菜单边框"}
- {"name":"--winery-text-body-size","usage":"触发器与选项字号"}
- {"name":"--winery-text","usage":"触发器文字、选中项、caret 与焦点轮廓"}
- {"name":"--winery-motion-feedback-duration","usage":"边框与背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"过渡缓动"}
- {"name":"--winery-text-muted","usage":"placeholder 颜色"}
- {"name":"--winery-surface","usage":"菜单背景"}
- {"name":"--winery-surface-alt","usage":"选项 hover 背景"}
- {"name":"--winery-text-caption-size","usage":"未接线的小尺寸修饰类字号"}

### 允许定制

- 显式传 placeholder 以避免空白占位；支持 disabled 与 option.disabled，class/style/id/data-* 经 $attrs 落到根 div。
- 不要传 multiple / size；对应 CSS 修饰类未接线。

### 禁止做法

- 不要把 @change 参数当作 Event；它直接是选项 value。
- 不要传 disabled 或禁用项并期望展开/emit change，均会被守卫拦截。
- 不要使用 v-model；组件只 emit change。
- 不要依赖 placeholder 默认文案（Vue 端为空）。

### 跨平台及环境适配

- 与 React 版差异：无 motion 退出动画、placeholder 默认 undefined；两端现均支持 disabled、option.disabled、键盘跳过禁用项与 label/aria-labelledby 关联。
- Vue 端使用 useId() 生成多实例唯一 id，document mousedown 仅在菜单展开期间处理外部点击；React 端用模块级计数器经 useRef 生成 id。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/select.vue:1-187",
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
    "scope": "E1a 全批 38 条用例全部通过（本组件 Vue 4 条：默认空白 placeholder、非受控/受控与原始 change 载荷、唯一 id/disabled/关闭态外部点击不抢焦点、option.disabled 与键盘跳过禁用项）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未执行 AI 生成代码。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏、触屏或 Flutter 验收；焦点抢夺问题已在 jsdom 源码路径确认但未做浏览器实测。"
  },
  "gaps": [
    "未验证真实浏览器、读屏、触屏与 Vue SSR hydration 下 useId id 的稳定性；外部点击焦点行为仅在 jsdom 中验证。"
  ]
}
```

<a id="component-input-number"></a>
## InputNumber

稳定ID：`component.input-number`

源码：[components/vue/input-number.vue](./source/components/vue/input-number.vue.txt)、[components/css/input-number.css](./source/components/css/input-number.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中使用 v-model（modelValue）录入数值，并通过 @change 仅在提交（步进/失焦/回车）时响应。
- 需要 min/max、step、precision、readOnly 或 ↑/↓ 键盘步进。

### 何时不用

- 需要原生 input[type=number] 时不要使用（内部固定 type="text" inputmode="numeric"）。
- 需要在受控手动键入非法值或父级拒绝更新时自动回滚显示文本时不要假设支持：内部 text ref 会保留键入文本，直到 modelValue 实际变化。

### 所需上下文

- 默认导出 SFC；className 落在根 div.wui-input-number，其余 $attrs（aria-label、name、data-* 等）落在内部 <input>。
- update:modelValue 回传 number | null（清空为 null，非法输入不触发）；change 回传 number | null（仅在步进提交或原生 change[失焦/回车] 且与 committedValue 不同时触发）。
- 若用户键入 'abc' 后失焦触发原生 change，handleCommit 的 toNumber('abc') 为 null，会 emit change(null)。
- 先按 precision 做 toFixed 舍入，再夹取到 [min, max]。

### 真实导入与路径基准

- {"syntax":"import WuiInputNumber from '../components/vue/input-number.vue';","relativeTo":"tests","path":"components/vue/input-number.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC、computed/ref/watch"}
- {"path":"components/css/input-number.css","moduleSpecifier":"../css/input-number.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1a-forms.test.jsx","exportName":"Vue InputNumber separates update:modelValue on input from change on commit, and keeps controlled modelValue","minimal":true,"scenario":"<WuiInputNumber v-model=\"num\" :min=\"0\" :max=\"10\" @change=\"onCommit\" />"}

### 属性与默认值

- {"name":"modelValue","type":"[Number, String]","default":"undefined","notes":"!== undefined 时受控；变化时 watch 经 syncText 更新内部 text。"}
- {"name":"defaultValue","type":"[Number, String]","default":"undefined","notes":"非受控初始文本 String(defaultValue ?? '')。"}
- {"name":"min","type":"Number","default":"-Infinity","notes":"有限值时输出 aria-valuemin 并参与夹取与减按钮禁用。"}
- {"name":"max","type":"Number","default":"Infinity","notes":"有限值时输出 aria-valuemax 并参与夹取与增按钮禁用。"}
- {"name":"step","type":"Number","default":"1","notes":"步进增量；base 为 null 时增取有限 min 否则 step，减取有限 min 否则 0。"}
- {"name":"precision","type":"Number","default":"undefined","notes":"步进提交时先 toFixed(precision) 再夹取。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"禁用输入框与两个步进按钮，根节点加 wui-input-number--disabled。"}
- {"name":"readOnly","type":"Boolean","default":"false","notes":"只读输入框，禁用步进按钮与 ↑/↓ 步进。"}
- {"name":"placeholder","type":"String","default":"\"\"","notes":"内部 input placeholder。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div.wui-input-number。"}
- {"name":"$attrs","type":"原生 input 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 在 <input> 最前；外部 @keydown 与内部 handleKeyDown 合并共存。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: number | null) => void","notes":"每次合法输入、清空（null）或步进时触发；非法文本输入不触发。支持 v-model。"}
- {"name":"change","signature":"(value: number | null) => void","notes":"步进提交时（若与 committedValue 不同）或输入框原生 change（失焦/回车）且数值与 committedValue 不同时触发；输入过程中不触发。"}

### 插槽

- {"name":"（无插槽）","notes":"不接收 children 或插槽。"}

### 状态契约

- 内部维护 text、prevValue 与 committedValue（初始取受控 modelValue 或非受控初始 text 的数值）。
- watch(modelValue)：仅当新值与 prevValue 不同时 syncText；若同步后 toNumber(text) 仍不等于 toNumber(value)，同步更新 committedValue。
- 受控步进（commit）不修改 text，只 emit 事件，因此父级拒绝更新 modelValue 时显示保持原值。
- 受控手动键入会无条件 text.value = raw；若父级不更新 modelValue，watcher 不触发，输入框继续显示键入文本。
- 步进按钮 tabIndex="-1"，带 aria-label="减少" / "增加"。

### 组合约束

- input 设 role="spinbutton" 与 aria-valuemin / aria-valuemax / aria-valuenow。
- 可与 Element Plus 风格的两层监听配合：v-model 实时更新，@change 做提交校验。

### 设计令牌

- {"name":"--winery-border","usage":"外框与按钮分隔线"}
- {"name":"--winery-radius-input","usage":"容器圆角"}
- {"name":"--winery-surface","usage":"容器背景"}
- {"name":"--winery-layout-base-unit","usage":"输入框 padding 与按钮尺寸"}
- {"name":"--winery-font-body","usage":"输入框字体"}
- {"name":"--winery-text-body-size","usage":"输入框字号"}
- {"name":"--winery-text","usage":"输入文字颜色"}
- {"name":"--winery-focus","usage":"输入框与按钮 focus-visible 轮廓"}
- {"name":"--winery-surface-alt","usage":"步进按钮背景"}
- {"name":"--winery-text-secondary","usage":"步进按钮文字颜色"}
- {"name":"--winery-motion-feedback-duration","usage":"按钮背景过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"过渡缓动"}

### 允许定制

- 通过 min/max/step/precision 配置数值规则；className 定制根容器。
- 按钮 font-size: 16px / font-weight: 600 为 CSS 硬编码，无 --wui-input-number-* 局部变量。

### 禁止做法

- 不要把 @change 当成每次按键都触发；输入过程只发 update:modelValue。
- 不要把 update:modelValue 或 change 的参数当作 DOM Event；均为 number | null。
- 不要在受控键入后父级不更新 modelValue 时期望显示文本自动回滚。
- 不要传 type="number" 期望覆盖内部 type="text"。

### 跨平台及环境适配

- 与 React 版差异：Vue 多一层 change 提交事件（React 只有 onChange）；Vue 为默认导出，React 为命名导出。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/input-number.vue:1-155",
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
    "scope": "E1a 全批 38 条用例全部通过（本组件 3 条 Vue 用例：默认渲染与 ARIA、update:modelValue/change 分层与受控键入保留 text、禁用不触发回调）。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未执行 AI 生成代码。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、读屏 spinbutton 播报、移动端 numeric 键盘或 Flutter 验收。"
  },
  "gaps": [
    "非法文本失焦 emit change(null) 与受控键入保留 text 的行为保持源码原样。"
  ]
}
```
