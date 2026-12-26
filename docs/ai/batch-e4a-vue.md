# WineryUI batch-e4a-vue AI契约

从 contracts/batch-e4a-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-tree"></a>
## Tree

稳定ID：`component.tree`

源码：[components/vue/tree.vue](./source/components/vue/tree.vue.txt)、[components/vue/tree-node.vue](./source/components/vue/tree-node.vue.txt)、[components/css/tree.css](./source/components/css/tree.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 模板或 h() 中需要层级数据浏览、目录树、可展开树。
- 需要复选级联与半选（默认收起/展开、受控 checkedKeys/selectedKeys/expandedKeys 或 default*Keys）。
- 需要键盘操作（↑↓/→/←/Home/End/Enter/空格）与单一 Tab 停靠点。
- 需要 className/style 与 attrs 透传到根 div。

### 何时不用

- 需要自定义节点插槽/图标时不要使用：tree-node 固定渲染 node.title、checkbox 与 ▶/▼ 文本，没有节点插槽。
- 不要把 tree-node.vue 当作受控独立组件使用：没有 nav 时点击/键盘不会改变任何状态（源码注释已声明）。
- 不要把 checkedKeys/selectedKeys/expandedKeys 设为 null 表示受控空集：null 与 undefined 均按非受控处理（isControlled 判断 !== undefined && !== null）；受控空集请传 []。
- 需要 v-model 语法糖用于树键时不要使用：组件没有 modelValue/update:* emits，只有受控数组 props。

### 所需上下文

- 默认导出 SFC：import Tree from '../components/vue/tree.vue'；内部引入 ./tree-node.vue 与 ../css/tree.css。
- 应用入口加载 tokens/dist/wineryui.css；根 div 使用 v-bind="$attrs"、:class="rootClass"（合并 className）与 :style="style"。
- defineOptions({ inheritAttrs: false, name: "WuiTree" })；tree-node 同样 inheritAttrs:false、name WuiTreeNode。
- 事件监听用 onCheck/onSelect/onExpand 或模板 @check/@select/@expand；载荷与 React 对齐但通过 emit 传递；checkedKeys/selectedKeys/expandedKeys 传 null 或 undefined 都按非受控处理。

### 真实导入与路径基准

- {"syntax":"import Tree from '../components/vue/tree.vue';","relativeTo":"tests","path":"components/vue/tree.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import TreeNode from '../components/vue/tree-node.vue';","relativeTo":"tests","path":"components/vue/tree-node.vue","exportName":"default","kind":"internal-sfc"}
- {"syntax":"import TreeNode from './tree-node.vue';","relativeTo":"components/vue","path":"components/vue/tree-node.vue","exportName":"default","kind":"internal-relative-import"}
- {"syntax":"import '../css/tree.css';","relativeTo":"components/vue","path":"components/css/tree.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/provide/inject/ref/watch 与 SFC 模板"}
- {"path":"components/vue/tree-node.vue","moduleSpecifier":"./tree-node.vue","relativeTo":"components/vue","role":"内部递归节点组件（WuiTreeNode）"}
- {"path":"components/css/tree.css","moduleSpecifier":"../css/tree.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Tree renders tree/treeitem ARIA and exposes check/select/expand emits","minimal":true,"scenario":"最小可用：h(VueTree, { treeData }) 或 <Tree :tree-data=\"data\" />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Tree supports controlled keys, keyboard roving focus, and standalone tree-node","minimal":false,"scenario":"受控键、键盘 roving focus 与独立 tree-node 无 nav 边界"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Tree excludes disabled descendants from cascade and treats null keys as uncontrolled","minimal":false,"scenario":"父节点勾选跳过 disabled 后代及其子树；checkedKeys={null} 按非受控处理并更新内部勾选状态（React + Vue）"}

### 属性与默认值

- {"name":"treeData","type":"Array","default":"() => []","notes":"树数据；节点对象 key/title/children/disabled。"}
- {"name":"checkable","type":"Boolean","default":"false","notes":"渲染复选框并输出 aria-checked；半选 indeterminate 通过 DOM 属性同步。"}
- {"name":"selectable","type":"Boolean","default":"true","notes":"控制点击/Enter/空格选择与 aria-selected 输出。"}
- {"name":"checkedKeys","type":"Array","default":"undefined","notes":"传入且不为 null/undefined 即受控（isControlled）；null 与 undefined 均按非受控处理，显示与写入都回退/更新 innerChecked。"}
- {"name":"defaultCheckedKeys","type":"Array","default":"() => []","notes":"非受控初始勾选键。"}
- {"name":"selectedKeys","type":"Array","default":"undefined","notes":"传入且不为 null/undefined 即受控；null 与 undefined 均按非受控处理，显示与写入都回退/更新 innerSelected。"}
- {"name":"defaultSelectedKeys","type":"Array","default":"() => []","notes":"非受控初始选择键。"}
- {"name":"expandedKeys","type":"Array","default":"undefined","notes":"传入且不为 null/undefined 即受控；null 与 undefined 均按非受控处理，显示与写入都回退/更新 innerExpanded。"}
- {"name":"defaultExpandedKeys","type":"Array","default":"() => []","notes":"非受控初始展开键。"}
- {"name":"defaultExpandAll","type":"Boolean","default":"false","notes":"初始化展开全部；watch treeData 变化且 expandedKeys 非受控（undefined 或 null）时重新展开全部。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"整树禁用。"}
- {"name":"blockNode","type":"Boolean","default":"false","notes":"追加 wui-tree--block。"}
- {"name":"showLine","type":"Boolean","default":"false","notes":"追加 wui-tree--show-line。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与根类拼接；$attrs.class 也会合并。"}
- {"name":"style","type":"Object","default":"() => ({})","notes":"传给根 :style；attrs style 也可合并。"}

### 事件签名

- {"name":"check","signature":"(nextKeys: Array, info: { node, checked: boolean }) => void","notes":"emit(\"check\", next, { node, checked })；级联自身与全部可用后代（跳过 disabled 节点及其子树）。"}
- {"name":"select","signature":"(nextKeys: Array, info: { node, selected: boolean }) => void","notes":"emit(\"select\", next, { node, selected })；多选累积。"}
- {"name":"expand","signature":"(nextKeys: Array) => void","notes":"emit(\"expand\", next)。"}
- {"name":"tree-node 原生事件","signature":"focus / keydown / click / change","notes":"tree-node 内部监听并调用注入的 nav（onFocus 仅在 event.target === event.currentTarget 时 setFocusedKey）；对外可透传 $attrs 监听器到节点（inheritAttrs:false + v-bind=\"$attrs\"）。"}

### 插槽

- {"name":"（无插槽）","notes":"tree.vue 与 tree-node.vue 均未定义 slot；节点只显示 node.title。"}

### 状态契约

- tree.vue 持有 innerChecked/innerSelected/innerExpanded/focusedKey 与 nodeRefs Map；三组 computed 键通过 isControlled(keys)（keys !== undefined && keys !== null）决定受控，否则 fallback innerXxx；写入判断 !isControlled(props.xxx)。
- provide("wui-tree-nav", { activeKey, halfCheckedKeys, handleCheck, handleSelect, handleExpand, handleKeyDown, focusNode, registerNode, setFocusedKey })；tree-node 通过 inject 使用。
- 半选计算 computeHalfCheckedKeys 与 React 同构（使用全部后代含 disabled）；tree-node 用 onMounted/watch(isIndeterminate) 写 checkboxRef.indeterminate。
- roving tabindex：tree-node tabindex = nav.activeKey === node.key ? 0 : -1；激活键为 focusedKey（仍在可见节点中）否则首个可见节点；tree-node onFocus 仅在 event.target === event.currentTarget 时调用 setFocusedKey，onKeyDown 同样要求 target === currentTarget。
- defaultExpandAll 的 watch(treeData) 仅在 !isControlled(props.expandedKeys) 时重置 innerExpanded。
- tree-node 无 nav（inject 默认 null）时：渲染静态树，点击/键盘不改变状态也不抛错。

### 组合约束

- tree-node 是递归内部组件，通常不应在业务中直接使用；其 props 与 tree.vue 同名键/复选框参数保持一致。
- 样式与 React 完全共享 tree.css；无 motion，展开/收起为即时 DOM 切换（无过渡动画）。
- 与 React 差异：Vue 支持 $attrs 与 style prop；其余 ARIA/键盘/级联/受控语义保持一致。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-tree 字体族"}
- {"name":"--winery-text-body-size","usage":".wui-tree 字号"}
- {"name":"--winery-text-body-line-height","usage":".wui-tree 行高"}
- {"name":"--winery-text","usage":".wui-tree 文字色"}
- {"name":"--winery-radius-control","usage":"节点与内容区圆角"}
- {"name":"--winery-focus","usage":":focus-visible 2px 焦点轮廓色"}
- {"name":"--winery-layout-base-unit","usage":"间距、switcher 尺寸与子级缩进基数"}
- {"name":"--winery-surface-alt","usage":"内容区 hover 与选中背景"}
- {"name":"--winery-accent","usage":"选中项内嵌强调条与 checkbox accent-color"}
- {"name":"--winery-text-secondary","usage":"switcher 字形色"}
- {"name":"--winery-border","usage":"--show-line 子级左侧连接线"}

### 允许定制

- 通过 className/style/$attrs 覆盖根节点；节点类名固定。
- 组件未定义 --wui-tree-* 局部变量。
- 无节点插槽；自定义渲染需改源码或替换组件。

### 禁止做法

- 不要传 renderNode / 节点插槽期望自定义节点；未实现。
- 不要把 checkedKeys/selectedKeys/expandedKeys 设为 null 表示受控空集：null 与 undefined 一样按非受控处理；需要受控空集请传 []。
- 不要在 tree-node 单独使用时期望状态变化。
- 不要期望半选态跳过 disabled 后代：computeHalfCheckedKeys 仍按全部后代计算半选，只有勾选级联跳过 disabled 节点及其子树。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版对齐 ARIA/键盘/级联（含跳过 disabled 后代、null 键按非受控）与 focus target===currentTarget 处理，通过 provide/inject 与 emit 实现。
- 模板中使用 kebab-case props（tree-data、checked-keys、default-expanded-keys 等）与 @check/@select/@expand。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/tree.vue:1-293",
      "components/vue/tree-node.vue:1-124",
      "components/css/tree.css:1-87"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例中 Tree 6 条（React 4 + Vue 2），以及 batch-phase3-e3-e4-regression.test.jsx 中 Tree 回归 1 条（disabled 后代级联跳过与 null 键按非受控）；修复后运行该命令通过。"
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
    "未验证真实浏览器中复选框 indeterminate 属性同步与虚拟滚动性能。",
    "独立 tree-node 仅验证无 nav 不抛错与不改变状态。",
    "半选态仍按全部后代计算（含 disabled），已在 prohibited 标注。"
  ]
}
```

<a id="component-form"></a>
## Form

稳定ID：`component.form`

源码：[components/vue/form.vue](./source/components/vue/form.vue.txt)、[components/css/form.css](./source/components/css/form.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要多字段表单布局（layout vertical/horizontal/inline）与统一提交按钮（固定「提交」）。
- 需要使用 validate(values) 校验：true/truthy 通过、false 不通过、对象按字段报错；监听 @submit/@change/@invalid。
- 需要在默认插槽中读取 values/errors/touched/submitted 与 handleChange/handleBlur。
- 需要 FormItem 的 label/name/required/error 与作用域插槽自动生成 id/aria 关联。

### 何时不用

- 需要自定义提交按钮文案或隐藏提交按钮时不要使用：固定渲染 button.wui-form__submit「提交」。
- 需要 FormItem 像 React 一样自动为插槽控件绑定 onChange/onBlur 时不要使用：Vue 版只注入 aria/id 属性，必须由调用方绑定 slotProps.onChange/onBlur。
- 需要初始值/重置/字段级异步校验/嵌套表单时未实现。
- 需要 onValidate prop 时改用 validate；Vue 没有 onValidate 命名。

### 所需上下文

- 默认导入 Form：import Form from '../components/vue/form.vue'；命名导入 { FormItem, FORM_CONTEXT } 从同一 .vue 模块导出（普通 script 块 named exports + script setup）。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/form.css。
- Form 模板 inheritAttrs:false 且 v-bind="$attrs" 在 form 上；attrs 可传 class/id/data-*/aria-*，class 与组件类合并。
- FormItem 为 defineComponent 渲染函数组件，未设置 inheritAttrs:false，未声明 attrs 会回退到根 div.wui-form__item（class/data-testid 可透传）；插槽返回的 vnode 通过 cloneVNode 注入 id/required/aria-required/aria-invalid/aria-describedby（不注入事件）。

### 真实导入与路径基准

- {"syntax":"import Form, { FormItem, FORM_CONTEXT } from '../components/vue/form.vue';","relativeTo":"tests","path":"components/vue/form.vue","exportName":"default, FormItem, FORM_CONTEXT","kind":"default-and-named"}
- {"syntax":"import '../css/form.css';","relativeTo":"components/vue","path":"components/css/form.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、defineComponent、cloneVNode、useId、reactive/ref、provide/inject"}
- {"path":"components/css/form.css","moduleSpecifier":"../css/form.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Form renders layout class, emits invalid then submit, and validates via validate prop","minimal":true,"scenario":"最小可用：<WuiForm :validate=\"v\"><WuiFormItem label=\"名称\" name=\"name\">…</WuiFormItem></WuiForm>"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue FormItem exposes scoped slot props and renders own error prop with required marker","minimal":false,"scenario":"FormItem 作用域插槽与 error prop（cloneVNode 注入 id/required/aria-*）"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Form exposes slot state, emits change and submit without validation, and sets novalidate","minimal":false,"scenario":"无 validate 时提交、状态插槽与 novalidate"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Form dedupes aria-describedby tokens on React and Vue","minimal":false,"scenario":"FormItem 与插槽控件重复 aria-describedby token 按空白去重（React + Vue）"}

### 属性与默认值

- {"name":"Form.layout","type":"String","default":"\"vertical\"","notes":"拼接 wui-form--<layout>；CSS 定义 vertical/horizontal/inline。"}
- {"name":"Form.validate","type":"Function","default":"null","notes":"对应 React onValidate 语义；返回对象视为失败并作为 errors，返回 truthy 通过，falsy 失败无文案。"}
- {"name":"Form.$attrs","type":"form 原生属性/监听器","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 落在 form；class 与组件类合并。"}
- {"name":"FormItem.label","type":"String","default":"\"\"","notes":"非空时渲染 label.wui-form__label for=controlId；required 时附加星号 span。"}
- {"name":"FormItem.name","type":"String","default":"\"\"","notes":"字段键，用于读取/写入 values/errors/touched。"}
- {"name":"FormItem.required","type":"Boolean","default":"false","notes":"执行 required 与 aria-required 注入，label 显示 *。"}
- {"name":"FormItem.error","type":"String","default":"undefined","notes":"外部错误，传入即立即显示（不受 submitted/touched 限制）。"}
- {"name":"FormItem 未声明 attrs","type":"div 原生属性","default":"—","notes":"组件未声明 inheritAttrs:false，根 div 自动继承 attrs（class/data-* 等）。"}

### 事件签名

- {"name":"submit","signature":"(values) => void","notes":"校验通过时 emit(\"submit\", { ...values })；模板 @submit 与表单原生 submit 合并（内部 @submit.prevent）。"}
- {"name":"change","signature":"(values) => void","notes":"每次字段变化 emit(\"change\", { ...values })；已提交后同时重新校验。"}
- {"name":"invalid","signature":"(errors) => void","notes":"提交且校验失败时 emit(\"invalid\", { ...errors })；React 版没有对应事件。"}
- {"name":"FormItem 插槽回调","signature":"onChange(event), onBlur()","notes":"通过作用域插槽提供给控件；不会自动绑定到插槽 vnode。"}

### 插槽

- {"name":"default (Form)","notes":"作用域插槽 { values, errors, touched, submitted, handleChange, handleBlur }；渲染在 form 内、提交按钮之前。"}
- {"name":"default (FormItem)","notes":"作用域插槽 { value, error, id, required, aria-invalid, aria-describedby, onChange, onBlur }；返回的 vnode 会被 cloneVNode 注入 id/required/aria-required/aria-invalid/aria-describedby，其中 aria-describedby 通过 mergeDescribedBy 按空白 token 去重（不注入 onChange/onBlur）。"}

### 状态契约

- Form 内部 values/errors/touched 为 reactive 对象，submitted 为 ref(false)。
- runValidation：无 validate 返回 valid true；返回对象（含数组）视为 valid false + errors；返回 truthy 视为 valid true；否则 valid false + 空 errors。
- handleChange(name,value)：写 values[name]，touched[name]=true，emit change；若 submitted 重新校验。handleBlur 只标记 touched 并在 submitted 时重校验。
- handleSubmit：applyValidation · submitted=true；valid → emit submit(values 拷贝)，否则 emit invalid(errors 拷贝)。
- FormItem showError = !!fieldError && (props.error !== undefined || submitted || touched[name])；fieldError = form.errors[name] ?? props.error ?? null（上下文错误优先于 error prop）。
- FormItem 使用 useId 生成 controlId `wui-form-item-${useId()}` 与 errorId `${controlId}-error`；插槽返回 vnode 经 cloneVNode 注入 id/required/aria-required/aria-invalid/aria-describedby；aria-describedby 通过 mergeDescribedBy 合并 vnode 原值与 describedBy 并按空白 token 去重，不会重复同一 id。

### 组合约束

- 与输入类组件组合；需在插槽控件上显式绑定 slotProps.onChange/onBlur（及 value）以接通校验。
- CSS 与 React 共用 form.css；form.css 中 horizontal 布局 grid-template-columns 写死 120px 1fr；错误态通过 .wui-form__item--error 改控件边框为 --winery-danger。
- Vue 提交按钮为原生 button，无 motion hover/tap。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-form 与提交按钮字体族"}
- {"name":"--winery-text-body-size","usage":".wui-form 字号"}
- {"name":"--winery-text","usage":".wui-form 文字色"}
- {"name":"--winery-layout-base-unit","usage":"表单项间距、内边距与 actions gap 基数"}
- {"name":"--winery-text-label-size","usage":"label 与提交按钮字号"}
- {"name":"--winery-text-label-weight","usage":"label 与提交按钮字重"}
- {"name":"--winery-text-secondary","usage":"label 文字色"}
- {"name":"--winery-danger","usage":"必填星号、错误提示与错误控件边框色"}
- {"name":"--winery-text-caption-size","usage":"错误提示字号"}
- {"name":"--winery-accent-contrast","usage":"提交按钮文字色"}
- {"name":"--winery-accent","usage":"提交按钮背景与边框色"}
- {"name":"--winery-radius-control","usage":"提交按钮圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"提交按钮过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"提交按钮过渡缓动"}
- {"name":"--winery-focus","usage":"提交按钮 :focus-visible 焦点轮廓色"}

### 允许定制

- 通过 layout 切换内置类；扩展布局需外部 CSS 覆盖 .wui-form--<layout>。
- 通过 Form 默认作用域插槽自定义控件与状态展示。
- 组件未定义 --wui-form-* 局部变量。

### 禁止做法

- 不要传 onValidate prop 期望校验：Vue 版识别的是 validate；onValidate 会通过 $attrs 落到 form 成为无效属性。
- 不要依赖 FormItem 自动把 slotProps.onChange/onBlur 合并到插槽控件：必须手动绑定。
- 不要传 initialValues/resetFields/submitText 等未实现 props。

### 跨平台及环境适配

- Vue 3.5 SFC（两个 script 块）+ defineComponent FormItem；与 React 差异包括 validate 命名、emits 三事件、默认作用域插槽、无 motion 按钮、$attrs 透传 form；FormItem 与 React 对齐 cloneVNode 注入与 aria-describedby token 去重。
- 模板用法示例：<WuiForm :validate="validate" @submit="onSubmit" @invalid="onInvalid"><WuiFormItem v-slot="slot" label="名称" name="name"><input :value="slot.value" @change="slot.onChange" /></WuiFormItem></WuiForm>。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/form.vue:1-165",
      "components/css/form.css:1-106"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例中 Form 6 条（React 3 + Vue 3），以及 batch-phase3-e3-e4-regression.test.jsx 中 Form 回归 1 条（React/Vue aria-describedby token 去重）；修复后运行该命令通过。"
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
    "未验证真实浏览器中表单原生校验关闭、Enter 提交与错误播报。",
    "FORM_CONTEXT 仅验证为 Symbol 导出。"
  ]
}
```

<a id="component-table"></a>
## Table

稳定ID：`component.table`

源码：[components/vue/table.vue](./source/components/vue/table.vue.txt)、[components/css/table.css](./source/components/css/table.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要多列数据展示与客户端排序、列筛选、分页与多选。
- 需要监听 sort/filter/selection-change/page-change 事件并接收与 React 对齐的载荷。
- 需要数据源替换时自动回到第 1 页并清空选中（Vue 版特有行为）。

### 何时不用

- 需要 col.render 返回 VNode 时不要使用：模板用 {{ col.render ? ... : ... }} 插值，非字符串会显示为对象字符串；render 应返回纯文本。
- 需要受控排序/筛选/页码/选中时不要使用：全部内部状态，无对应 props。
- 不要传 pageSize<=0：未夹取，slice 结果异常。
- 需要 loading、空状态自定义 slot、虚拟滚动或行展开时未实现。

### 所需上下文

- 默认导入 SFC：import Table from '../components/vue/table.vue'；自动引入 ../css/table.css。
- 应用入口加载 tokens/dist/wineryui.css；根 div inheritAttrs:false 且 v-bind="$attrs"，:class 合并 className 与 attrs class。
- 事件监听：@sort/@filter/@selection-change/@page-change 或 h() 的 onSort/onFilter/onSelectionChange/onPageChange（Vue 自动 camelize 解析）。

### 真实导入与路径基准

- {"syntax":"import Table from '../components/vue/table.vue';","relativeTo":"tests","path":"components/vue/table.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/table.css';","relativeTo":"components/vue","path":"components/css/table.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref/watch/onMounted 与模板渲染"}
- {"path":"components/css/table.css","moduleSpecifier":"../css/table.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Table sorts, filters, paginates, merges attrs, and emits kebab-case events","minimal":true,"scenario":"最小可用：h(VueTable, { columns, data }) 或 <WuiTable :columns=\"cols\" :data=\"rows\" />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Table selection updates indeterminate header and resets page/selection on data change","minimal":false,"scenario":"多选半选与 data 变化重置页码/选中"}

### 属性与默认值

- {"name":"columns","type":"Array","default":"() => []","notes":"列配置同 React：key/title/sortable/filters/onFilter/width/align/render（render 返回值经插值显示）。"}
- {"name":"data","type":"Array","default":"() => []","notes":"数据源；watch data 引用变化时 currentPage=1、selectedKeys=[]。"}
- {"name":"selectable","type":"Boolean","default":"false","notes":"显示表头/行 checkbox；表头 :indeterminate 绑定 someSelected。"}
- {"name":"pageSize","type":"Number","default":"10","notes":"每页条数；未夹取 <=0。"}
- {"name":"rowKey","type":"[String, Function]","default":"\"key\"","notes":"字段名或 (row,index)=>key；null/undefined 回退 row-<index>。"}
- {"name":"emptyText","type":"String","default":"\"暂无数据\"","notes":"空行文本。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div；attrs class 也会合并。"}
- {"name":"$attrs","type":"div 原生属性","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 落在根 div。"}

### 事件签名

- {"name":"sort","signature":"({ key, order }) => void","notes":"emit(\"sort\", { key, order })；order \"asc\"/\"desc\"。"}
- {"name":"filter","signature":"({ key, values }) => void","notes":"emit(\"filter\", { key, values })；切换筛选后同时把 currentPage 重置为 1。"}
- {"name":"selection-change","signature":"(nextKeys: Array, selectedRows: Array<object>) => void","notes":"emit(\"selection-change\", nextKeys, selectedRows)；selectedRows 从 sortedRows 过滤。"}
- {"name":"page-change","signature":"(nextPage: number, pageSize: number) => void","notes":"emit(\"page-change\", next, props.pageSize)；页码未变化时不触发。"}

### 插槽

- {"name":"（无插槽）","notes":"无表头/单元格/空状态插槽；列渲染依赖 columns[].render(value,row,index) 或 row[col.key]。"}

### 状态契约

- 内部 ref：sortKey/sortOrder/currentPage/selectedKeys/activeFilters；计算 rows/filteredRows/sortedRows/totalPages/paginatedRows/pageKeys/allSelected/someSelected。
- 筛选与排序流水线与 React 相同：列内 values.some / 列间 active.every；column.onFilter(value,row) 优先于精确值 includes；排序 null/undefined 置后。
- 表头 checkbox 仅覆盖当前页：全选并入当前页 key、取消移除当前页 key；someSelected 驱动 :indeterminate 与 onMounted 初始化。
- watch(totalPages) 在 currentPage > pages 时夹取；watch(() => props.data) 重置 currentPage=1 与 selectedKeys=[]（不 emit 事件）。
- 与 React 差异：无 motion 行 hover 动画；模板插值限制 render 返回值。

### 组合约束

- 与 React 共享 table.css；自带简化分页条（totalPages>1）。
- 数据替换请传新数组引用以触发重置；原地 push/splice 不会触发 watch。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-table 字体族"}
- {"name":"--winery-text-body-size","usage":".wui-table 与页码信息字号"}
- {"name":"--winery-text","usage":".wui-table 默认文字色与筛选 hover 色"}
- {"name":"--winery-border","usage":"表格外框、表头底部与行/分页分隔线色"}
- {"name":"--winery-radius-card","usage":"表格外框圆角"}
- {"name":"--winery-surface-alt","usage":"表头背景、筛选与分页按钮 hover 背景"}
- {"name":"--winery-surface","usage":"表格主体背景与可排序表头 hover 背景"}
- {"name":"--winery-layout-base-unit","usage":"单元格内边距、间距与尺寸基数"}
- {"name":"--winery-text-label-weight","usage":"表头与分页按钮字重"}
- {"name":"--winery-text-label-size","usage":"表头与分页按钮字号"}
- {"name":"--winery-text-secondary","usage":"表头、筛选按钮与页码信息文字色"}
- {"name":"--winery-focus","usage":"排序按钮、筛选按钮与分页按钮焦点轮廓色"}
- {"name":"--winery-text-caption-size","usage":"排序图标与筛选按钮字号"}
- {"name":"--winery-radius-control","usage":"筛选按钮与分页按钮圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"筛选/行/分页过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"筛选/行/分页过渡缓动"}
- {"name":"--winery-accent","usage":"筛选激活色、checkbox accent-color"}
- {"name":"--winery-text-muted","usage":"空状态文字色"}
- {"name":"--winery-border-strong","usage":"分页按钮 hover 边框强化色"}

### 允许定制

- columns 的 width/align/render 与 className/$attrs 定制；深度样式用 .wui-table 前缀覆盖。
- 组件未定义 --wui-table-* 局部变量。

### 禁止做法

- 不要在 Vue col.render 返回 VNode/组件并期望被渲染：输出走模板插值。
- 不要依赖受控 props 控制排序/筛选/页码/选中；未实现。
- 不要原地修改 data 数组期待重置选中与页码：watch 依赖引用变化。
- 不要在 pageSize<=0 下使用。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版事件载荷一致，事件名为 kebab-case（h() 中 onSelectionChange/onPageChange 可解析）。
- Vue 版额外提供 data 变化重置；无 motion；无 className 以外额外尺寸 props。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/table.vue:1-229",
      "components/css/table.css:1-181"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例（React + Vue）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "Vue col.render 插值与 data watch 重置差异已由测试与契约记录，未改源码。",
    "header checkbox indeterminate 通过 :indeterminate 绑定与 onMounted 初始化；测试仅验证 jsdom 属性。",
    "未覆盖 pageSize<=0、重复 key、服务端场景。"
  ]
}
```

<a id="component-carousel"></a>
## Carousel

稳定ID：`component.carousel`

源码：[components/vue/carousel.vue](./source/components/vue/carousel.vue.txt)、[components/css/carousel.css](./source/components/css/carousel.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要展示型轮播、自动播放、受控/非受控当前索引。
- 需要默认作用域插槽自定义幻灯片渲染，或 slides 为字符串/带 label 对象时使用内置回退文本。
- 需要监听 update:modelValue 与 change 事件（v-model 或显式监听）。

### 何时不用

- 需要同步拿到点击后新幻灯片 DOM 时不要依赖：Transition mode="out-in" 会等待旧项离开再插入新项。
- 需要竖向滑动或自定义过渡效果时不要使用：仅有水平 fade/translate CSS 类。
- 不要假设 slides 为空会渲染空容器：v-if="count" 使根节点不渲染。
- 不要期望 icon/自定义箭头内容 props：箭头字形固定 ‹ ›。

### 所需上下文

- 默认导入 SFC：import Carousel from '../components/vue/carousel.vue'；自动引入 ../css/carousel.css。
- 应用入口加载 tokens/dist/wineryui.css；根 div inheritAttrs:false 且 v-bind="$attrs" 位于模板最后（可覆盖 role/aria-label/tabindex/监听器等）。
- 事件：update:modelValue 与 change 在每个 goTo 都发出（包括与当前相同索引）；h() 中监听器键为 "onUpdate:modelValue" 与 onChange。

### 真实导入与路径基准

- {"syntax":"import Carousel from '../components/vue/carousel.vue';","relativeTo":"tests","path":"components/vue/carousel.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/carousel.css';","relativeTo":"components/vue","path":"components/css/carousel.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref/watch/onBeforeUnmount、Transition 与作用域插槽"}
- {"path":"components/css/carousel.css","moduleSpecifier":"../css/carousel.css","relativeTo":"components/vue","role":"组件自动加载的共享样式（含 wui-carousel-fade-* 过渡类）"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Carousel renders scoped/default slots, indicators, empty null, and emits change events","minimal":true,"scenario":"最小可用：h(VueCarousel, { slides }) 或 <WuiCarousel :slides=\"slides\" />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Carousel controlled modelValue clamps and keyboard/loop=false boundaries","minimal":false,"scenario":"受控 modelValue、越界夹取、loop=false 箭头禁用与键盘"}

### 属性与默认值

- {"name":"slides","type":"Array","default":"() => []","notes":"幻灯片数组；长度 0 时 v-if 不渲染根节点。"}
- {"name":"modelValue","type":"Number","default":"undefined","notes":"传入（!== undefined）即受控索引；显示夹取 0..count-1。"}
- {"name":"defaultValue","type":"Number","default":"0","notes":"非受控初始索引（命名不同于 React defaultCurrent）。"}
- {"name":"autoplay","type":"Boolean","default":"false","notes":"自动播放；startTimer 在 watch 依赖变化时重建 setInterval。"}
- {"name":"interval","type":"Number","default":"3000","notes":"播放间隔 ms。"}
- {"name":"loop","type":"Boolean","default":"true","notes":"循环或边界夹取；false 时 atStart/atEnd 禁用箭头。"}
- {"name":"arrows","type":"Boolean","default":"true","notes":"是否渲染箭头按钮。"}
- {"name":"indicators","type":"Boolean","default":"true","notes":"是否渲染指示器。"}
- {"name":"indicatorPosition","type":"String","default":"\"bottom\"","notes":"合法 bottom/top/left/right；非法回退 bottom。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 追加 wui-carousel--<size>。"}
- {"name":"label","type":"String","default":"\"轮播\"","notes":"根节点 aria-label。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根节点类；attrs class 合并。"}
- {"name":"$attrs","type":"div 原生属性/监听器","default":"—","notes":"inheritAttrs:false，v-bind=\"$attrs\" 在模板最后；可覆盖 role/aria-label/tabindex，事件与内部监听合并。"}

### 事件签名

- {"name":"update:modelValue","signature":"(nextIndex: number) => void","notes":"每次 goTo 发出，即使索引未变；供 v-model:modelValue 使用。"}
- {"name":"change","signature":"(nextIndex: number) => void","notes":"与 update:modelValue 同步发出。"}

### 插槽

- {"name":"default","notes":"作用域插槽 { index, slide }；未提供时回退 slideText(slide)：对象且有 label 字段取 label，否则取 slide 本身（对象会被转字符串）。"}

### 状态契约

- count = computed(() => slides.length)；current = computed clamp(modelValue !== undefined ? modelValue : inner, 0, count-1)；count 0 时返回 0。
- goTo(index)：count 0 直接返回；loop 取模否则夹取；非受控写 inner；始终 emit update:modelValue 与 change。
- timer：watch([autoplay, interval, modelValue, inner, paused, count], startTimer, { immediate: true })；startTimer 先 stopTimer 再在满足条件时 setInterval；onBeforeUnmount stopTimer。
- pointer 暂停：@mouseenter paused=true、@mouseleave paused=false。
- 键盘 ArrowLeft/ArrowRight/Home/End preventDefault 并切换；defaultPrevented 忽略。
- Transition name="wui-carousel-fade" mode="out-in"：CSS 定义 enter/leave-active/from/to；reduced-motion 媒体查询禁用过渡。

### 组合约束

- 与 React 共享 carousel.css；组件无 JS 动画依赖，过渡完全依赖 CSS 类。
- 若 slides 为对象数组，默认回退只显示 slide.label，如需自定义请提供默认作用域插槽。
- 视口固定高度 --wui-carousel-height（默认 40×base unit，small/large 覆盖）。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gap、箭头尺寸、指示器尺寸与定位基数"}
- {"name":"--winery-font-body","usage":"根节点、幻灯片与箭头字体族"}
- {"name":"--winery-focus","usage":":focus-visible 焦点轮廓色"}
- {"name":"--winery-surface-alt","usage":"视口背景"}
- {"name":"--winery-border","usage":"视口边框色"}
- {"name":"--winery-radius-card","usage":"视口圆角"}
- {"name":"--winery-text-body-lg-size","usage":"幻灯片与箭头字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"幻灯片行高"}
- {"name":"--winery-text-secondary","usage":"幻灯片文字、箭头与指示器 hover 色"}
- {"name":"--winery-surface","usage":"箭头背景"}
- {"name":"--winery-border-strong","usage":"箭头边框与指示器默认背景"}
- {"name":"--winery-motion-feedback-duration","usage":"箭头与指示器过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"箭头与指示器过渡缓动"}
- {"name":"--winery-accent","usage":"箭头 hover 与激活指示器背景"}
- {"name":"--winery-accent-contrast","usage":"箭头 hover 文字色"}
- {"name":"--winery-text-muted","usage":"禁用箭头文字色"}
- {"name":"--winery-motion-media-duration","usage":"Vue 过渡类 wui-carousel-fade 时长"}
- {"name":"--winery-motion-media-easing","usage":"Vue 过渡类 wui-carousel-fade 缓动"}

### 允许定制

- 通过默认作用域插槽 { index, slide } 渲染自定义幻灯片内容。
- 通过 size/indicatorPosition/className/$attrs 定制；CSS 类 wui-carousel-fade-* 可外部覆盖。
- 组件 CSS 局部变量 --wui-carousel-height。

### 禁止做法

- 不要把 nodes/VNode 直接放 slides 并依赖默认文本回退：对象会转成字符串，应使用作用域插槽。
- 不要在需要同步 DOM 的场景依赖切换后立即出现新幻灯片：out-in 过渡会延迟。
- 不要依赖 attrs 不能覆盖 role/aria-label：v-bind="$attrs" 在最后，attrs 可覆盖这些属性。
- 不要假设自动播放会因父级重新渲染自动正确重启外部状态：定时器只由列出的 watch 依赖驱动。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 差异：modelValue/defaultValue、update:modelValue+change、作用域插槽、CSS Transition、v-bind attrs 最后。
- 模板用法：<WuiCarousel v-model="index" :slides="items"><template #default="{ index, slide }">…</template></WuiCarousel>。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/carousel.vue:1-166",
      "components/css/carousel.css:1-163"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例（React + Vue）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "Vue 自动播放定时器未单独运行计时用例（React 自动播放已测）；源码 watch 逻辑已复核。",
    "Transition out-in 的时机导致测试只断言指示器/事件，不依赖新幻灯片立即挂载。",
    "未验证真实浏览器 CSS 过渡与后台标签定时器节流。"
  ]
}
```

<a id="component-collapse"></a>
## Collapse

稳定ID：`component.collapse`

源码：[components/vue/collapse.vue](./source/components/vue/collapse.vue.txt)、[components/css/collapse.css](./source/components/css/collapse.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要 FAQ/设置分组等折叠面板，支持单开或多开。
- 需要用 title/default 作用域插槽自定义标题或内容（{item,index} 可用）。
- 需要 v-model:modelValue 或 defaultValue 非受控，并监听 change。

### 何时不用

- 需要点击后内容立即从 DOM 移除时不要依赖：Transition 离开阶段可能短暂保留节点。
- 不要假设 item.disabled 会在程序化调用 toggle 时被守卫：按钮 disabled 阻止用户点击，但 toggle 内部无 disabled 检查。
- 需要手风琴模式自动清理受控 modelValue 中的多个键时不要依赖：组件不修正外部传入数组，只按 String 比较显示。
- 需要嵌套折叠或拖拽排序时未实现。

### 所需上下文

- 默认导入 SFC：import Collapse from '../components/vue/collapse.vue'；自动引入 ../css/collapse.css。
- 应用入口加载 tokens/dist/wineryui.css；根 div inheritAttrs:false 且 v-bind="$attrs"，:class 合并 className 与 attrs class。
- 事件：@update:modelValue / @change；h() 中键为 "onUpdate:modelValue" 与 onChange。

### 真实导入与路径基准

- {"syntax":"import Collapse from '../components/vue/collapse.vue';","relativeTo":"tests","path":"components/vue/collapse.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/collapse.css';","relativeTo":"components/vue","path":"components/css/collapse.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref/useId、Transition 与作用域插槽"}
- {"path":"components/css/collapse.css","moduleSpecifier":"../css/collapse.css","relativeTo":"components/vue","role":"组件自动加载的共享样式（含 wui-collapse-reveal-* 过渡类）"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Collapse renders scoped title/default slots, toggles with emits, and skips disabled items","minimal":true,"scenario":"最小可用：h(VueCollapse, { items }) 或 <WuiCollapse :items=\"items\" />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Collapse controlled modelValue normalizes keys and emits without mutating prop","minimal":false,"scenario":"受控 modelValue 字符串键规范化与事件回传"}

### 属性与默认值

- {"name":"items","type":"Array","default":"() => []","notes":"项配置 { key, title, content, disabled? }；键按 String 比较。"}
- {"name":"modelValue","type":"[String, Number, Array]","default":"undefined","notes":"传入（!== undefined）即受控；normalize 后比较。"}
- {"name":"defaultValue","type":"[String, Number, Array]","default":"undefined","notes":"非受控初始展开键（命名不同于 React defaultActiveKey）。"}
- {"name":"accordion","type":"Boolean","default":"false","notes":"最多展开一项；追加 wui-collapse--accordion。"}
- {"name":"bordered","type":"Boolean","default":"false","notes":"追加 wui-collapse--bordered。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 追加 wui-collapse--<size>（CSS 定义 small/large）。"}
- {"name":"className","type":"String","default":"\"\"","notes":"与根类拼接；attrs class 合并。"}
- {"name":"$attrs","type":"div 原生属性","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 落在根 div。"}

### 事件签名

- {"name":"update:modelValue","signature":"(nextKeys: Array) => void","notes":"每次 toggle emit 新数组（关闭为 []），供 v-model 使用。"}
- {"name":"change","signature":"(nextKeys: Array) => void","notes":"与 update:modelValue 同步发出。"}

### 插槽

- {"name":"title","notes":"作用域插槽 { item, index }，回退 item.title，渲染在 .wui-collapse__label 内。"}
- {"name":"default","notes":"作用域插槽 { item, index }，回退 item.content，渲染在 .wui-collapse__panel 内。"}

### 状态契约

- activeKeys = computed(normalize(modelValue !== undefined ? modelValue : inner))；normalize：null/undefined→[]，数组复制，标量→[值]。
- isOpen(key) 用 String(active) === String(key)；toggle(key) accordion 下打开→[]、关闭→[key]；非 accordion 过滤去除或追加；受控时只 emit 不写 inner。
- 每次 toggle 均 emit update:modelValue 与 change（数组）；受控判断 props.modelValue === undefined。
- baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "")；header id `${baseId}-header-${index}`、panel id `${baseId}-panel-${index}`；aria-controls 仅在打开时输出。
- 面板 v-if=isOpen 外包 Transition name="wui-collapse-reveal"；CSS 提供 opacity/scaleY 过渡与 reduced-motion 禁用。

### 组合约束

- 与 React 共用 collapse.css；Vue 额外有作用域插槽与 CSS Transition；React 使用 motion 的 scaleY 动画。
- bordered 形态可作为独立卡片；size small/large 调整标题/面板字号。

### 设计令牌

- {"name":"--winery-font-body","usage":"根节点、标题按钮与面板字体族"}
- {"name":"--winery-border","usage":"条目底部分隔线与 bordered 外框"}
- {"name":"--winery-layout-base-unit","usage":"标题按钮 padding、gap 与 bordered 水平 padding"}
- {"name":"--winery-text-body-lg-size","usage":"标题按钮字号"}
- {"name":"--winery-text-label-weight","usage":"标题按钮字重"}
- {"name":"--winery-text-body-lg-line-height","usage":"标题按钮行高"}
- {"name":"--winery-text-body-lg-tracking","usage":"标题按钮字距"}
- {"name":"--winery-text","usage":"标题按钮默认文字色"}
- {"name":"--winery-motion-feedback-duration","usage":"标题颜色与箭头旋转过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"标题颜色与箭头旋转过渡缓动"}
- {"name":"--winery-accent","usage":"标题 hover 与手风琴展开强调色"}
- {"name":"--winery-text-muted","usage":"禁用标题文字色"}
- {"name":"--winery-focus","usage":"标题按钮焦点轮廓色"}
- {"name":"--winery-text-body-size","usage":"面板正文字号"}
- {"name":"--winery-text-body-line-height","usage":"面板正文行高"}
- {"name":"--winery-text-secondary","usage":"面板正文文字色"}
- {"name":"--winery-radius-card","usage":"bordered 外框圆角"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸标题与面板字号"}
- {"name":"--winery-motion-surface-duration","usage":"Vue 过渡类 wui-collapse-reveal 时长"}
- {"name":"--winery-motion-surface-easing","usage":"Vue 过渡类 wui-collapse-reveal 缓动"}

### 允许定制

- 通过 title/default 作用域插槽定制标题与内容；通过 accordion/bordered/size/className/$attrs 定制外观。
- 组件未定义 --wui-collapse-* 局部变量。

### 禁止做法

- 不要传 activeKey/defaultActiveKey（React 命名）；Vue 使用 modelValue/defaultValue，其余会落入 $attrs 成为无效属性。
- 不要依赖受控 modelValue 被组件内部更新；需自行更新 v-model。
- 不要依赖关闭后面板节点立即移除：Transition 可能短暂保留。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 差异：modelValue/defaultValue、update:modelValue+change、作用域插槽、CSS Transition、$attrs 透传。
- 模板用法：<WuiCollapse v-model="active" :items="items"><template #title="{ item }">…</template></WuiCollapse>。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/collapse.vue:1-93",
      "components/css/collapse.css:1-122"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例（React + Vue）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "Transition 离开阶段节点保留，测试只断言 aria-expanded/事件与打开内容；真实过渡未在浏览器验证。",
    "未验证 reduced-motion 媒体查询在真实浏览器中的效果。"
  ]
}
```

<a id="component-drawer"></a>
## Drawer

稳定ID：`component.drawer`

源码：[components/vue/drawer.vue](./source/components/vue/drawer.vue.txt)、[components/css/drawer.css](./source/components/css/drawer.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要侧边详情/长表单/移动端导航抽屉，支持 right/left/top/bottom。
- 需要 v-model:open 或 open + @update:open/@close 控制展开；footer 可用 prop 或具名插槽。
- 需要 width/height 数值或字符串写入 CSS 变量，以及 keyboard/maskClosable/closable 控制。

### 何时不用

- 需要非受控 open/defaultOpen 时不要使用：props.open 为 Boolean 默认 false，组件不内部修改打开状态（只 emit）。
- 需要 Portal 到 body 或完全隔离父级层叠上下文时不要使用：组件以片段直接渲染在当前位置。
- 不要期望传入 onClose prop 生效：Vue 端通过 emits close/update:open；onClose 只会作为 attr 落到面板节点。
- 不要假设 footer prop 支持任意 VNode 渲染：类型声明 [String,Object,Array]，复杂 footer 请用 #footer 插槽。
- drawer.css 遮罩背景 rgba(28, 28, 28, 0.4) 为硬编码，不是令牌。
- 不要通过 $attrs 传 role/aria-modal/aria-labelledby/aria-label/tabindex 期望覆盖：v-bind="$attrs" 在面板开头展开，这些属性随后显式设置，同名值会被覆盖。

### 所需上下文

- 默认导入 SFC：import Drawer from '../components/vue/drawer.vue'；自动引入 ../css/drawer.css。
- 应用入口加载 tokens/dist/wineryui.css；模板包含两个根节点（遮罩与面板各一个 Transition），defineOptions({ inheritAttrs:false })。
- v-bind="$attrs" 位于面板 div 开头（ref/:class/:style/role/aria-modal/:aria-labelledby/:aria-label/tabindex 之前），可透传 id/data-*/class/style 等，但 role/aria-modal/aria-labelledby/aria-label/tabindex 不可覆盖；attrs style 与组件 style 合并（实测）。
- 关闭请求：requestClose() 依次 emit("update:open", false) 与 emit("close")；调用方决定是否更新 open。

### 真实导入与路径基准

- {"syntax":"import Drawer from '../components/vue/drawer.vue';","relativeTo":"tests","path":"components/vue/drawer.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/drawer.css';","relativeTo":"components/vue","path":"components/css/drawer.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、watch(immediate, flush post)/nextTick/onBeforeUnmount、Transition 与插槽"}
- {"path":"components/css/drawer.css","moduleSpecifier":"../css/drawer.css","relativeTo":"components/vue","role":"组件自动加载的共享样式（含 wui-drawer-* 过渡类）"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Drawer renders open dialog with attrs/style merge, slots, close and overlay emits","minimal":true,"scenario":"最小可用：h(VueDrawer, { open: true, title: \"标题\" }, { default })"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Drawer respects closed v-if, footer prop, and closable/maskClosable/keyboard false","minimal":false,"scenario":"关闭态不渲染、footer prop 与禁用关闭边界"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Drawer focuses first tabbable, traps Tab, restores body scroll, and standalone closed","minimal":false,"scenario":"焦点陷阱、Tab 循环与滚动锁释放"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Drawer protects role/aria/tabindex from rest overrides on both platforms","minimal":false,"scenario":"rest/$attrs 传入 role/aria-modal/aria-label/tabIndex 时面板仍保持 role=dialog、aria-modal=true、tabIndex=-1 且 data-* 透传（React + Vue）"}

### 属性与默认值

- {"name":"open","type":"Boolean","default":"false","notes":"受控开关；v-if 控制遮罩与面板渲染。"}
- {"name":"title","type":"String","default":"undefined","notes":"非空渲染 .wui-drawer__title 并关联 aria-labelledby；否则 aria-label=\"抽屉\"。"}
- {"name":"footer","type":"[String, Object, Array]","default":"undefined","notes":"无 #footer 插槽时作为页脚内容；v-if=\"footer || $slots.footer\"。"}
- {"name":"placement","type":"String","default":"\"right\"","notes":"合法 right/left/top/bottom，非法回退 right；追加 wui-drawer--<placement>。"}
- {"name":"width","type":"[String, Number]","default":"undefined","notes":"写入 --wui-drawer-width；number 转 px。"}
- {"name":"height","type":"[String, Number]","default":"undefined","notes":"写入 --wui-drawer-height；number 转 px。"}
- {"name":"closable","type":"Boolean","default":"true","notes":"渲染右上角关闭按钮 aria-label=\"关闭\"。"}
- {"name":"maskClosable","type":"Boolean","default":"true","notes":"遮罩点击触发 requestClose 的条件。"}
- {"name":"keyboard","type":"Boolean","default":"true","notes":"Escape 触发 requestClose 的条件。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 追加 wui-drawer--<size>。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到面板类；attrs class 合并。"}
- {"name":"$attrs","type":"div 原生属性/监听器","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 在面板开头；style 与 panelStyle 合并；id/data-* 透传；role/aria-modal/aria-labelledby/aria-label/tabindex 随后显式设置不可覆盖。"}

### 事件签名

- {"name":"update:open","signature":"(open: false) => void","notes":"requestClose 时 emit(\"update:open\", false)，供 v-model:open 使用。"}
- {"name":"close","signature":"() => void","notes":"requestClose 时同时 emit(\"close\")；关闭按钮/遮罩点击/Escape 都走此路径。"}

### 插槽

- {"name":"default","notes":"抽屉主体，渲染在 .wui-drawer__body。"}
- {"name":"footer","notes":"具名页脚插槽；未提供时回退 footer prop 文本/内容。"}

### 状态契约

- 完全受控 open；仅 emit 不内部关闭。open=false 时两个 Transition 的 v-if 均不渲染根元素。
- watch(() => props.open, ..., { immediate: true, flush: "post" })：打开时立即 lockBodyScroll（模块级计数），onCleanup 释放滚动锁并停止监听；nextTick 中若仍 open 且 panel.isConnected，注册 document keydown（Escape/Tab）与 focusin，聚焦首个可聚焦元素（无则面板）。
- 清理时若焦点仍在面板内或 body，且先前焦点仍连接/可用/不在面板内则还原焦点。
- Tab 陷阱与 React 相同：无可用项 preventDefault 聚焦面板；首项 Shift+Tab 或末项 Tab 循环；中间项不拦截。
- Transition：遮罩 name="wui-drawer-overlay"；面板 :name=`wui-drawer-${placement}`；CSS 定义四方向与遮罩 enter/leave 及 reduced-motion 禁用。
- onBeforeUnmount 调用 releaseScrollLock?.()（与 watcher cleanup 的 releaseScroll 均有防重入保护）。
- 面板属性顺序：v-bind="$attrs" 在前，ref/:class/:style/role="dialog"/aria-modal="true"/:aria-labelledby/:aria-label/tabindex="-1" 在后，因此 attrs 不能覆盖 role/aria-modal/aria-labelledby/aria-label/tabindex。

### 组合约束

- 面板固定定位，z-index 遮罩 60 / 面板 61；多个实例共享模块级 body 滚动锁计数。
- 常与 Form/Button 组合（#footer 插槽放操作按钮）；非 Portal，父级 transform/z-index 上下文可能影响 fixed 定位。
- 与 React 差异：emits 双事件、footer 插槽、style attrs 合并、CSS Transition 替代 motion；无 style prop 声明（attrs 透传）。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"尺寸、padding、gap 与关闭按钮最小尺寸基数"}
- {"name":"--winery-surface","usage":"抽屉面板背景"}
- {"name":"--winery-border","usage":"面板边框色"}
- {"name":"--winery-shadow-overlay","usage":"抽屉面板阴影"}
- {"name":"--winery-font-body","usage":"根节点、关闭按钮与正文/页脚字体族"}
- {"name":"--winery-focus","usage":"面板与关闭按钮焦点轮廓色"}
- {"name":"--winery-font-display","usage":"标题字体族"}
- {"name":"--winery-text-subheading-size","usage":"标题字号"}
- {"name":"--winery-text-heading-weight","usage":"标题字重"}
- {"name":"--winery-text-heading-line-height","usage":"标题行高"}
- {"name":"--winery-text","usage":"标题文字色与关闭按钮 hover 色"}
- {"name":"--winery-text-body-lg-size","usage":"关闭按钮字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"关闭按钮行高"}
- {"name":"--winery-text-secondary","usage":"关闭按钮与正文文字色"}
- {"name":"--winery-motion-feedback-duration","usage":"关闭按钮颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"关闭按钮颜色过渡缓动"}
- {"name":"--winery-text-body-size","usage":"正文文字字号"}
- {"name":"--winery-text-body-line-height","usage":"正文文字行高"}
- {"name":"--winery-motion-surface-duration","usage":"遮罩/面板过渡时长"}
- {"name":"--winery-motion-surface-easing","usage":"遮罩/面板过渡缓动"}

### 允许定制

- 通过 width/height 设置 --wui-drawer-width/--wui-drawer-height；className 与 $attrs（含 style）定制面板。
- drawer.css 遮罩背景 rgba(28,28,28,0.4) 硬编码；面板宽度/高度局部变量见 CSS。
- 组件未定义公开 --wui-drawer-* 主题令牌。

### 禁止做法

- 不要传 defaultOpen/onClose prop 并期望关闭回调：请监听 @close 与 @update:open。
- 不要在可控场景依赖 open=false 仍保留 DOM；v-if 立即卸载（离开过渡期间可能短暂保留）。
- 不要用 #default 当 footer 插槽名；页脚插槽名为 footer。
- 不要在非 Portal 场景依赖 fixed 不受父级 transform 影响。
- 不要依赖 $attrs 覆盖 role/aria-modal/aria-label/tabindex：会被随后显式属性覆盖。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 行为对齐焦点陷阱/滚动锁/Escape/遮罩关闭，且 $attrs 与 React rest 一样不可覆盖 role/aria-modal/aria-labelledby/aria-label/tabindex，但通过 emits 与 slots 表达。
- 模板用法：<WuiDrawer v-model:open="open" title="标题" @close="onClose"><template #footer>…</template></WuiDrawer>。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/drawer.vue:1-210",
      "components/css/drawer.css:1-173"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例中 Drawer 6 条（React 3 + Vue 3），以及 batch-phase3-e3-e4-regression.test.jsx 中 Drawer 回归 1 条（rest/$attrs 不可覆盖 role/aria-modal/aria-label/tabIndex）；修复后运行该命令通过。"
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
    "未验证真实浏览器中 Transition 退场期间焦点还原、滚动锁与移动端安全区。",
    "drawer.css 硬编码遮罩颜色与非 Portal 风险已记录，未改源码。",
    "footer prop 仅覆盖字符串场景，复杂内容通过插槽验证。"
  ]
}
```

<a id="component-pagination"></a>
## Pagination

稳定ID：`component.pagination`

源码：[components/vue/pagination.vue](./source/components/vue/pagination.vue.txt)、[components/css/pagination.css](./source/components/css/pagination.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要长列表分页导航（页码/省略号/上一页/下一页）。
- 需要受控 modelValue/pageSize（v-model:model-value、v-model:page-size）或非受控 defaultValue/defaultPageSize。
- 需要每页条数选择（showSizeChanger）、总数（showTotal）、居中（centered）与 size 修饰。

### 何时不用

- 需要跳页输入、简约模式或自定义前后按钮内容时未实现。
- 不要在受控 modelValue 下期望点击后自身高亮变化：受控时不写 inner，必须由父级更新。
- 不要在受控 pageSize 下漏更新，否则 select 值会回弹且页码夹取基于旧值。
- 不要期望点击当前页或选择相同 pageSize 触发事件：goTo 在 next===current 时提前返回，changePageSize 在 next===pageSize 且 nextPage===current 时提前返回。

### 所需上下文

- 默认导入 SFC：import Pagination from '../components/vue/pagination.vue'；自动引入 ../css/pagination.css。
- 应用入口加载 tokens/dist/wineryui.css；根 nav inheritAttrs:false 且 v-bind="$attrs" 在模板最后（可覆盖 aria-label、合并 class/style/监听器）。
- h() 监听器键："onUpdate:modelValue"、"onUpdate:pageSize"、onChange；模板用 @update:model-value / @update:page-size / @change。

### 真实导入与路径基准

- {"syntax":"import Pagination from '../components/vue/pagination.vue';","relativeTo":"tests","path":"components/vue/pagination.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/pagination.css';","relativeTo":"components/vue","path":"components/css/pagination.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、computed/ref 与模板渲染"}
- {"path":"components/css/pagination.css","moduleSpecifier":"../css/pagination.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Pagination renders pages/select/total, emits update events, and updates uncontrolled state","minimal":true,"scenario":"最小可用：h(VuePagination, { total: 95 }) 或 <WuiPagination :total=\"95\" />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Pagination controlled modelValue/pageSize clamp and disabled blocks events","minimal":false,"scenario":"受控 modelValue/pageSize、越界夹取、点击当前页不重复触发与 disabled 阻止事件"}

### 属性与默认值

- {"name":"total","type":"Number","default":"0","notes":"总条数；totalPages=max(1, ceil(total/pageSize))。"}
- {"name":"pageSize","type":"Number","default":"undefined","notes":"传入（?? 回退内部）且 === undefined 判断决定是否写内部；建议受控传 Number。"}
- {"name":"defaultPageSize","type":"Number","default":"10","notes":"非受控初始每页条数；pageSize=max(1, props.pageSize ?? innerPageSize)。"}
- {"name":"modelValue","type":"Number","default":"undefined","notes":"受控当前页；显示夹取 1..totalPages。"}
- {"name":"defaultValue","type":"Number","default":"1","notes":"非受控初始页码（命名不同于 React defaultCurrent）。"}
- {"name":"showSizeChanger","type":"Boolean","default":"false","notes":"显示每页条数 select。"}
- {"name":"pageSizeOptions","type":"Array","default":"() => [10, 20, 50, 100]","notes":"select 选项文本 `${option} 条`。"}
- {"name":"showTotal","type":"Boolean","default":"false","notes":"显示「共 {{ total }} 条」。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"禁用按钮与选择器，并在 goTo/changePageSize 内直接短路（不触发事件）。"}
- {"name":"size","type":"String","default":"\"default\"","notes":"非 default 追加 wui-pagination--<size>（CSS 定义 small/large 字号）。"}
- {"name":"centered","type":"Boolean","default":"false","notes":"追加 wui-pagination--centered。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到 nav 类列表；attrs class 合并。"}
- {"name":"$attrs","type":"nav 原生属性/监听器","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 在模板最后。"}

### 事件签名

- {"name":"update:modelValue","signature":"(nextPage: number) => void","notes":"goTo 与 changePageSize 后发出；disabled 时短路；同页（next===current）时提前返回不发出。"}
- {"name":"update:pageSize","signature":"(nextSize: number) => void","notes":"changePageSize 发出；若 next===pageSize 且 nextPage===current 则提前返回不发出；即使 pageSize 受控也发意图。"}
- {"name":"change","signature":"(nextPage: number, pageSize: number) => void","notes":"goTo(next, pageSize) 与 changePageSize 后均发出；disabled 或同页/同配置时短路不发出。"}

### 插槽

- {"name":"（无插槽）","notes":"页码、箭头、省略号、条数选择与总数全部内置渲染。"}

### 状态契约

- pageSize = computed(max(1, props.pageSize ?? innerPageSize))；totalPages=max(1, ceil(total/pageSize))；current=clamp(modelValue ?? innerCurrent,1,totalPages)。
- pages computed 与 React buildPages 同构（pagerCount 7，边缘/中间窗口与省略号）。
- goTo(page)：disabled 时 return；夹取；next===current 时 return；非受控写 innerCurrent；emit update:modelValue 与 change(next,pageSize)。
- changePageSize(nextSize)：disabled 时 return；next=max(1,nextSize)；nextTotalPages 重算；nextPage=min(current,nextTotalPages)；若 next===pageSize 且 nextPage===current 则 return；非受控写 innerPageSize/innerCurrent；依次 emit update:pageSize、update:modelValue、change(nextPage,next)。
- 无 motion：所有页码为原生 button；当前页 class wui-pagination__current + aria-current="page"。

### 组合约束

- 与 React 共用 pagination.css；Vue 端无当前页 motion 淡入。
- 可与列表/网格组合；省略号 span aria-hidden=true；按钮最小尺寸 8×base unit。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gap、按钮最小尺寸与内边距基数"}
- {"name":"--winery-font-body","usage":"根节点、按钮与选择器字体族"}
- {"name":"--winery-text-body-size","usage":"根节点、按钮与选择器字号"}
- {"name":"--winery-text-secondary","usage":"根节点与按钮默认文字色"}
- {"name":"--winery-border","usage":"按钮与选择器边框色"}
- {"name":"--winery-radius-control","usage":"按钮与选择器圆角"}
- {"name":"--winery-text-body-line-height","usage":"按钮行高"}
- {"name":"--winery-motion-feedback-duration","usage":"按钮过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"按钮过渡缓动"}
- {"name":"--winery-border-strong","usage":"按钮 hover 边框强化色"}
- {"name":"--winery-text","usage":"按钮 hover 文字色"}
- {"name":"--winery-text-muted","usage":"禁用按钮、省略号与总数/每页标签文字色"}
- {"name":"--winery-focus","usage":"按钮与选择器焦点轮廓色"}
- {"name":"--winery-accent","usage":"当前页背景与边框色"}
- {"name":"--winery-accent-contrast","usage":"当前页文字色"}
- {"name":"--winery-text-label-weight","usage":"当前页字重"}
- {"name":"--winery-surface","usage":"每页条数选择器背景"}
- {"name":"--winery-text-body-lg-size","usage":"large 尺寸字号"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸字号"}

### 允许定制

- 通过 size/centered/className/showSizeChanger/showTotal/pageSizeOptions 定制。
- 组件未定义 --wui-pagination-* 局部变量。

### 禁止做法

- 不要传 current/defaultCurrent/onChange(page,size) 以外的 React 命名 props 并期望生效；Vue 用 modelValue/defaultValue 与 emits。
- 不要在受控 pageSize/current 下漏更新 v-model；select 与页码会回弹。
- 不要用 null 表示非受控 pageSize/current。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 差异：modelValue/defaultValue/pageSize 事件、无 motion、$attrs 最后展开、update 事件双发；与 React 对齐 disabled 守卫与同页/同配置去重。
- 模板用法：<WuiPagination v-model="page" v-model:page-size="size" :total="95" show-size-changer show-total />。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/pagination.vue:1-144",
      "components/css/pagination.css:1-122"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例中 Pagination 5 条（React 3 + Vue 2），覆盖受控/非受控翻页、每页条数切换、点击当前页不重复触发与 disabled 阻止事件；无跨批回归用例；修复后运行该命令通过。"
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
    "未覆盖超多页/边缘页码所有组合；已覆盖 total=95 初始页、翻页与切换 pageSize。",
    "未验证真实浏览器布局换行与 a11y 朗读。",
    "Pagination 本轮修改无独立跨批回归用例，仅由 E4a 批内测试覆盖。"
  ]
}
```

<a id="component-breadcrumb"></a>
## Breadcrumb

稳定ID：`component.breadcrumb`

源码：[components/vue/breadcrumb.vue](./source/components/vue/breadcrumb.vue.txt)、[components/vue/breadcrumb-item.vue](./source/components/vue/breadcrumb-item.vue.txt)、[components/css/breadcrumb.css](./source/components/css/breadcrumb.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要层级路径导航，配合 breadcrumb-item.vue 渲染链接项与当前页项。
- 需要根 separator 统一分隔符或 slash/arrow 命名变体，条目可单独覆盖或置空。
- 需要通过 $attrs/className 洞传 data-*、id、class 到 nav 或 li。

### 何时不用

- 需要从一个文件同时导入 Breadcrumb 与 Item 时不要使用：Vue 端 Items 在独立文件 breadcrumb-item.vue，breadcrumb.vue 仅默认导出根组件。
- 不要期望末项不输出分隔符 DOM：每个条目只要 glyph 非空就渲染 separator（含末项），仅 CSS :last-child 隐藏。
- 不要给无 href 的非末项期望带 aria-current：只有注册队列中的末项（isLastItem）输出 aria-current="page"，非末项无 href 仅渲染 .wui-breadcrumb__current 且不带 aria-current。
- 需要自动路由匹配或折叠中间项时未实现。

### 所需上下文

- 默认导入两个 SFC：import Breadcrumb from '../components/vue/breadcrumb.vue'; import BreadcrumbItem from '../components/vue/breadcrumb-item.vue'；根组件自动引入 ../css/breadcrumb.css。
- 应用入口加载 tokens/dist/wineryui.css；根组件 provide("wui-breadcrumb-separator", () => rootSeparator.value) 与 provide("wui-breadcrumb-items", { registerItem, unregisterItem, isLastItem })；条目 inject 分隔符（默认 () => "/"）与 items 上下文（默认 null）。
- 根组件 aria-label 从 attrs 读取（默认「面包屑导航」）；模板 v-bind="$attrs" 后显式 :class 与 :aria-label。
- 条目 inheritAttrs:false 且 v-bind="$attrs" 在 li 上；条目 setup 时 registerItem() 取 itemId，onBeforeUnmount 调用 unregisterItem(itemId)，isLast 由 computed(() => itemsContext ? isLastItem(itemId) : true) 得出。

### 真实导入与路径基准

- {"syntax":"import Breadcrumb from '../components/vue/breadcrumb.vue';","relativeTo":"tests","path":"components/vue/breadcrumb.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import BreadcrumbItem from '../components/vue/breadcrumb-item.vue';","relativeTo":"tests","path":"components/vue/breadcrumb-item.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import '../css/breadcrumb.css';","relativeTo":"components/vue","path":"components/css/breadcrumb.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、provide/inject/useAttrs/computed 与 SFC 模板"}
- {"path":"components/css/breadcrumb.css","moduleSpecifier":"../css/breadcrumb.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Breadcrumb provides separator to items, merges attrs, and renders link/current items","minimal":true,"scenario":"最小可用：<WuiBreadcrumb><WuiBreadcrumbItem href=\"/\">首页</WuiBreadcrumbItem><WuiBreadcrumbItem>当前</WuiBreadcrumbItem></WuiBreadcrumb>"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue BreadcrumbItem supports standalone fallback, empty/custom separators, and default root aria","minimal":false,"scenario":"独立 Item 默认分隔符、空/自定义分隔符与根默认 aria"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Breadcrumb only marks the last linkless item as aria-current on both platforms","minimal":false,"scenario":"非末项无 href 不输出 aria-current，仅末项输出 aria-current=\"page\"（React cloneElement 注入 isLast / Vue provide 注册队列判断末项）"}

### 属性与默认值

- {"name":"Breadcrumb.separator","type":"String","default":"\"/\"","notes":"分隔符或 slash/arrow 命名变体；变体追加 wui-breadcrumb--separator-<variant> 并输出对应字形。"}
- {"name":"Breadcrumb.className","type":"String","default":"\"\"","notes":"追加到 nav 类；attrs class 合并。"}
- {"name":"Breadcrumb.$attrs","type":"nav 原生属性","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\"；aria-label 从 attrs 读取默认「面包屑导航」，class/data-*/id 等透传。"}
- {"name":"BreadcrumbItem.href","type":"String","default":"\"\"","notes":"truthy 渲染 a.wui-breadcrumb__link；否则渲染 span.wui-breadcrumb__current，仅末项（或独立使用）输出 aria-current=\"page\"。"}
- {"name":"BreadcrumbItem.separator","type":"String","default":"undefined","notes":"覆盖根分隔符；glyph = props.separator ?? rootSeparator()；空字符串关闭分隔符。"}
- {"name":"BreadcrumbItem.className","type":"String","default":"\"\"","notes":"追加到 li.wui-breadcrumb__item；attrs class 也会合并。"}
- {"name":"BreadcrumbItem.$attrs","type":"li 原生属性","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 落在 li。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"导航点击依赖 a 原生行为或 $attrs 监听器；无自定义 emits。"}

### 插槽

- {"name":"default (Breadcrumb)","notes":"接收 breadcrumb-item 子组件。"}
- {"name":"default (BreadcrumbItem)","notes":"链接或当前页文本内容。"}

### 状态契约

- 根组件持有 itemIds ref 与自增 nextItemId；provide("wui-breadcrumb-items", { registerItem, unregisterItem, isLastItem })；条目 setup 时 registerItem() 取 id，onBeforeUnmount 调用 unregisterItem(id)，isLast = computed(() => itemsContext ? isLastItem(itemId) : true)。
- 根组件 computed variant/rootSeparator，provide 一个返回 rootSeparator.value 的 getter 以保持响应式。
- variant 仅识别 "slash" 与 "arrow"；其他字符串（含空串）不追加修饰类，字形按原值。
- 条目 glyph 非空时始终渲染 separator（含末项），末项由 CSS :last-child 隐藏；空字符串 glyph 不渲染。
- 无 href 的条目渲染 span.wui-breadcrumb__current，仅当 isLast 为真时输出 aria-current="page"（在根内为注册顺序末项；非末项无 href 不输出 aria-current）。
- 独立使用 BreadcrumbItem（无根 provider）时 inject 分隔符默认 ()=> "/"、items 上下文默认 null，isLast=true，无 href 时仍输出 aria-current="page"。

### 组合约束

- 与 React 共用 breadcrumb.css；分隔符 slash/arrow 同样输出隐藏文本 + CSS ::before 伪元素。
- 常放在页面顶部；与 Menu 区分：Breadcrumb 仅路径展示。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-breadcrumb 字体族"}
- {"name":"--winery-text-body-size","usage":".wui-breadcrumb 字号"}
- {"name":"--winery-text-secondary","usage":"根节点与链接默认文字色"}
- {"name":"--winery-layout-base-unit","usage":"列表与条目 gap 基数"}
- {"name":"--winery-radius-control","usage":"链接圆角"}
- {"name":"--winery-motion-feedback-duration","usage":"链接颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"链接颜色过渡缓动"}
- {"name":"--winery-accent","usage":"链接 hover 文字色"}
- {"name":"--winery-focus","usage":"链接 :focus-visible 焦点轮廓色"}
- {"name":"--winery-text","usage":"当前页文字色"}
- {"name":"--winery-text-body-weight","usage":"当前页字重"}
- {"name":"--winery-text-muted","usage":"分隔符文字色"}

### 允许定制

- 分隔符可传任意字符串；className 与 $attrs 定制 nav/li；组件未定义 --wui-breadcrumb-* 局部变量。

### 禁止做法

- 不要从 breadcrumb.vue 具名导入 BreadcrumbItem：Vue 端条目是独立 SFC。
- 不要假设无 href 的非末项带 aria-current="page"：仅最后注册的条目输出 aria-current，其他无 href 项只有 .wui-breadcrumb__current。
- 不要假设根 separator="" 会回退默认 "/"：会使条目 glyph 为空不渲染分隔符。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出（根 + 条目两个文件）；与 React 差异：provide/inject 分隔符与 wui-breadcrumb-items 注册队列（registerItem/unregisterItem/isLastItem）判断末项、aria-label 从 attrs 读取、className prop + $attrs 合并透传；React 则通过 Children.cloneElement 注入 isLast。
- 模板用法：<WuiBreadcrumb separator="arrow" aria-label="位置"><WuiBreadcrumbItem href="/">首页</WuiBreadcrumbItem>…</WuiBreadcrumb>。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/breadcrumb.vue:1-59",
      "components/vue/breadcrumb-item.vue:1-30",
      "components/css/breadcrumb.css:1-52"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx",
      "tests/batch-phase3-e3-e4-regression.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx tests/batch-phase3-e3-e4-regression.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例中 Breadcrumb 4 条（React 2 + Vue 2），以及 batch-phase3-e3-e4-regression.test.jsx 中 Breadcrumb 回归 1 条（仅末项无 href 输出 aria-current）；修复后运行该命令通过。"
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
    "末项分隔符仍在 DOM 中（仅 CSS 隐藏），已在 prohibited 中标注；未改源码。",
    "未验证真实浏览器伪元素隐藏与 :last-child 在动态列表中的表现。"
  ]
}
```

<a id="component-menu"></a>
## Menu

稳定ID：`component.menu`

源码：[components/vue/menu.vue](./source/components/vue/menu.vue.txt)、[components/vue/menu-item.vue](./source/components/vue/menu-item.vue.txt)、[components/css/menu.css](./source/components/css/menu.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- Vue 3 中需要垂直侧边导航或水平操作菜单（mode="vertical|horizontal"）。
- 需要菜单项选中/禁用、图标、点击事件与键盘 roving（↑↓/Home/End/Enter/空格）。
- 需要用同一个 menu-item.vue 的 submenu prop 渲染可展开子菜单，支持 open 受控 + update:open/openChange。
- 需要在 Vue 中复用同构的键盘层级控制器 createMenuLevel（高级/内部用途）。

### 何时不用

- 需要为子菜单单独引入 MenuSubmenu 组件时不要使用：Vue 端没有独立 submenu 文件或导出，只有 menu-item.vue 的 submenu prop。
- 不要在子菜单分支依赖 icon 或 selected props：submenu 模板分支只渲染 label 与列表，忽略 icon/selected。
- 不要依赖运行时动态把 submenu 从 false 改为 true 仍提供子级上下文：provide("wui-menu-level", childLevel) 只在 setup 时按初始 props.submenu 执行。
- 不要假设关闭的子菜单列表从 DOM 移除：ul.wui-menu__submenu-list 始终渲染，仅 CSS display:none 隐藏；无 outside-click/hover 关闭。
- 需要多级任意嵌套、菜单分组或路由集成时未实现。

### 所需上下文

- 默认导入两个 SFC：import Menu, { createMenuLevel } from '../components/vue/menu.vue'; import MenuItem from '../components/vue/menu-item.vue'；根自动引入 ../css/menu.css。
- 应用入口加载 tokens/dist/wineryui.css；两个 SFC 均 inheritAttrs:false，$attrs 绑定到根 ul/li；Menu 根 role/aria-orientation 由 mode 显式设置。
- 事件：菜单项 @click / onUpdate:open / onOpenChange；子项点击与触发器的冒泡由 .wui-menu__submenu-list 目标判断隔离。
- roving tabindex 由 DOM 直接设置 tabindex 属性完成，Vue 渲染只给初始值 disabled?-1:0，mounted/updated 后 applyRoving 修正。

### 真实导入与路径基准

- {"syntax":"import Menu, { createMenuLevel } from '../components/vue/menu.vue';","relativeTo":"tests","path":"components/vue/menu.vue","exportName":"default, createMenuLevel","kind":"default-and-named"}
- {"syntax":"import MenuItem from '../components/vue/menu-item.vue';","relativeTo":"tests","path":"components/vue/menu-item.vue","exportName":"default","kind":"default-sfc"}
- {"syntax":"import { createMenuLevel } from './menu.vue';","relativeTo":"components/vue","path":"components/vue/menu.vue","exportName":"createMenuLevel","kind":"internal-relative-import"}
- {"syntax":"import '../css/menu.css';","relativeTo":"components/vue","path":"components/css/menu.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"script setup、provide/inject、onMounted/onUpdated、ref 与 SFC 模板"}
- {"path":"components/vue/menu-item.vue","moduleSpecifier":"./menu.vue","relativeTo":"components/vue","role":"Menu 的菜单项/子菜单组件（从 menu.vue 导入 createMenuLevel）"}
- {"path":"components/css/menu.css","moduleSpecifier":"../css/menu.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue Menu exposes createMenuLevel and renders roles, roving tabindex, clicks, and keyboard","minimal":true,"scenario":"最小可用：h(VueMenu, null, { default: () => h(VueMenuItem, { label: \"文件\" }) })"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"Vue MenuItem submenu supports open events, child focus/escape return, clicks, and controlled open","minimal":false,"scenario":"submenu prop 渲染子菜单、子项焦点返回、点击隔离与受控 open"}

### 属性与默认值

- {"name":"Menu.mode","type":"String","default":"\"vertical\"","notes":"拼接 wui-menu--<mode>；horizontal 时 role=menubar/aria-orientation=horizontal，否则 menu/vertical。"}
- {"name":"Menu.className","type":"String","default":"\"\"","notes":"追加到 ul 类；$attrs class 合并。"}
- {"name":"Menu.$attrs","type":"ul 原生属性","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\"；role/aria-orientation 由模板显式设置。"}
- {"name":"MenuItem.icon","type":"String","default":"\"\"","notes":"非空时渲染 span.wui-menu__icon（节点内为文本，不是 VNode）；submenu 分支忽略此 prop。"}
- {"name":"MenuItem.label","type":"String","default":"\"\"","notes":"渲染 span.wui-menu__label 文本。"}
- {"name":"MenuItem.selected","type":"Boolean","default":"false","notes":"追加 wui-menu__item--selected 与 aria-current=\"true\"；submenu 分支忽略。"}
- {"name":"MenuItem.disabled","type":"Boolean","default":"false","notes":"阻止点击/键盘，aria-disabled=\"true\"，初始 tabindex=-1（applyRoving 也会跳过）。"}
- {"name":"MenuItem.submenu","type":"Boolean","default":"false","notes":"为 true 时渲染 li.wui-menu__submenu + ul.wui-menu__submenu-list，并 provide 独立 childLevel。"}
- {"name":"MenuItem.open","type":"Boolean","default":"undefined","notes":"传入（!== undefined）即受控展开；默认 undefined 保持非受控语义。"}
- {"name":"MenuItem.defaultOpen","type":"Boolean","default":"false","notes":"非受控初始展开。"}
- {"name":"MenuItem.className","type":"String","default":"\"\"","notes":"追加到 li 类；$attrs class 合并。"}
- {"name":"MenuItem.$attrs","type":"li 原生属性/监听器","default":"—","notes":"inheritAttrs:false + v-bind=\"$attrs\" 落在根 li。"}

### 事件签名

- {"name":"click","signature":"(event: MouseEvent | KeyboardEvent) => void","notes":"点击非禁用项或 Enter/空格时 emit(\"click\", event)（preventDefault 后）；子菜单列表内目标的点击/按键提前返回不向触发器 emit。"}
- {"name":"update:open","signature":"(open: boolean) => void","notes":"仅 submenu：每次 setOpen（点击/Enter/空格/ArrowRight/ArrowLeft/Escape/子项退出）emit，含受控与 requestClose。"}
- {"name":"openChange","signature":"(open: boolean) => void","notes":"与 update:open 同步发出（React 仅 onOpenChange）。"}

### 插槽

- {"name":"default (Menu)","notes":"菜单项列表（menu-item.vue 组件）。"}
- {"name":"default (MenuItem 普通项)","notes":"渲染在 label 之后的自定义内容。"}
- {"name":"default (MenuItem submenu)","notes":"渲染在 ul.wui-menu__submenu-list role=menu 内的子项（始终渲染）。"}

### 状态契约

- createMenuLevel(options)：维护 { element, activeElement, onRequestCloseParent }；items() 取 state.element.children 中 role=menuitem 的直接子项；enabledItems 过滤 aria-disabled="true"；applyRoving 将非活动项 tabindex 设为 -1、活动（或首个可用）设为 0；moveFocus 夹取不循环；focusItem 聚焦并重排；closeParent 调用 onRequestCloseParent。
- Menu onMounted setElement(rootRef)+applyRoving；onUpdated applyRoving；provide("wui-menu-level", level) 给整棵子树。
- MenuItem 普通/子菜单共用同一组件：submenu 分支忽略 icon/selected；子菜单 childLevel 独立并以 DOM listRef 为 element；onRequestCloseParent 收起自己并聚焦触发器。
- open：controlled = props.open !== undefined；isOpen = controlled ? props.open : innerOpen；setOpen 非受控写 innerOpen，并同时 emit update:open 与 openChange。
- 键盘：Enter/空格 preventDefault（子菜单先 toggle）并 emit click；ArrowRight 仅 submenu 展开并聚焦首个子项；ArrowDown 子菜单已展开聚焦首子项否则 level.moveFocus(1)；ArrowUp/Home/End 委托 level；ArrowLeft/Escape 子菜单打开时收起（不主动还焦点），普通项 preventDefault 并 level.closeParent()。
- roving tabindex 非响应式数据：Vue 重渲染模板会把未禁用项 tabindex 重置为 0，onUpdated 再执行 applyRoving 修正（存在瞬时状态）。

### 组合约束

- 与 React 共用 menu.css；子菜单列表始终渲染靠 CSS display:none 隐藏（.wui-menu__submenu--open > .wui-menu__submenu-list display:flex）。
- MenuItem 的 icon 在 Vue 中为 String 而非 ReactNode；需要图标请使用文字/字符或扩展源码。
- 与 Breadcrumb/Pagination 区分：Menu 负责导航操作与展开，不含路由。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"菜单/条目 padding、gap 与最小高度基数"}
- {"name":"--winery-radius-control","usage":"菜单项与子菜单标签圆角"}
- {"name":"--winery-text-secondary","usage":"菜单项与子菜单标签默认文字色"}
- {"name":"--winery-text-body-size","usage":"菜单项与子菜单标签字号"}
- {"name":"--winery-motion-feedback-duration","usage":"菜单项背景/颜色与子菜单箭头旋转过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"菜单项与子菜单箭头过渡缓动"}
- {"name":"--winery-surface-alt","usage":"菜单项 hover 与选中背景"}
- {"name":"--winery-text","usage":"菜单项 hover 文字色"}
- {"name":"--winery-accent","usage":"选中项文字色"}
- {"name":"--winery-text-body-weight","usage":"选中项字重"}
- {"name":"--winery-focus","usage":":focus-visible 焦点轮廓色"}
- {"name":"--winery-text-muted","usage":"子菜单展开指示文字色"}

### 允许定制

- 通过 mode/className/$attrs 定制容器与项；icon 文本、label 文本与默认插槽。
- 组件未定义 --wui-menu-* 局部变量。

### 禁止做法

- 不要传 selected/icon 给 submenu=true 的 MenuItem 期望生效：submenu 分支忽略它们。
- 不要动态切换 submenu prop 并期望子级 inject 生效：provide 只在 setup 时按初始值执行。
- 不要依赖菜单外部点击/Escape 全局关闭子菜单：未实现 outside-click；Escape 仅在触发目标处理。
- 不要在子菜单列表内点击子项时期望父触发器也 emit click 或切换：目标在 .wui-menu__submenu-list 内会提前返回。

### 跨平台及环境适配

- Vue 3.5 SFC 双文件；与 React 差异：单组件 submenu prop 代替 MenuSubmenu、emits update:open+openChange、icon/label 为 String、DOM roving、$attrs 透传、子菜单分支忽略 icon/selected。
- 模板用法：<WuiMenu mode="horizontal"><WuiMenuItem label="文件" /><WuiMenuItem label="更多" submenu><WuiMenuItem label="子项" /></WuiMenuItem></WuiMenu>。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/menu.vue:1-116",
      "components/vue/menu-item.vue:1-179",
      "components/css/menu.css:1-97"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e4a-navigation-data.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e4a-navigation-data.test.jsx",
    "scope": "E4a 导航与数据批 50 条用例（React + Vue）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "Vue submenu 分支忽略 icon/selected 与 provide 仅初始生效已由源码复核记录，未改源码。",
    "DOM tabindex 操作在 jsdom 中验证；未验证重渲染瞬间 tabindex 重置对真实键盘/读屏的影响。",
    "未验证真实浏览器中 hover/focus 视觉、RTL 与长菜单滚动。"
  ]
}
```
