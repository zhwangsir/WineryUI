# WineryUI batch-e4a-react AI契约

从 contracts/batch-e4a-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-tree"></a>
## Tree

稳定ID：`component.tree`

源码：[components/react/tree.jsx](./source/components/react/tree.jsx.txt)、[components/css/tree.css](./source/components/css/tree.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要展示可展开的层级数据（treeData 数组，节点含 key / title / children / disabled）。
- 需要复选级联与半选态（checkable 时父节点复选框 indeterminate 与 aria-checked="mixed"）。
- 需要 checkedKeys / selectedKeys / expandedKeys 受控，或用 default*Keys / defaultExpandAll 非受控。
- 需要键盘操作：↑↓ 移动、→ 展开/进入、← 收起/回父级、Home/End、Enter 选择、空格勾选/选择。

### 何时不用

- 需要自定义节点渲染（图标、render/插槽）时不要使用：节点只渲染 node.title 文本、可选 checkbox 与固定 ▶/▼ 字形，没有 renderNode/节点插槽。
- 不要在受控模式下期望组件自行更新勾选/选择/展开状态：传入 checkedKeys/selectedKeys/expandedKeys（非 null/undefined）后只触发 onCheck/onSelect/onExpand，不写内部状态，需由父级更新。
- 需要异步加载子节点（loadData）或拖拽时不要使用：未实现。
- 不要传非数组的 checkedKeys/selectedKeys/expandedKeys：组件直接调用 .includes 与数组展开，非数组会在渲染或交互时报错。

### 所需上下文

- 使用命名导出 import { Tree } from '../components/react/tree.jsx' 或默认导出 import Tree；组件自动引入 ../css/tree.css。
- 应用入口必须加载 tokens/dist/wineryui.css；根节点固定 role="tree" aria-multiselectable="true"。
- 未解构属性通过 ...rest 在 className/style/role 之前展开到根 div，因此无法覆盖 className/style/role/aria-multiselectable；className 与 style 分别拼接/传入根节点。
- 节点 key 在整棵树内应唯一；disabled 同时受根 disabled 与 node.disabled 控制；checkedKeys/selectedKeys/expandedKeys 传 null 或 undefined 都按非受控处理。

### 真实导入与路径基准

- {"syntax":"import { Tree } from '../components/react/tree.jsx';","relativeTo":"tests","path":"components/react/tree.jsx","exportName":"Tree","kind":"named"}
- {"syntax":"import Tree from '../components/react/tree.jsx';","relativeTo":"tests","path":"components/react/tree.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/tree.css';","relativeTo":"components/react","path":"components/css/tree.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件、useState/useMemo/useRef/useCallback/useEffect 与 useId 以外的本地键逻辑"}
- {"path":"components/css/tree.css","moduleSpecifier":"../css/tree.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Tree exports default === named and renders tree/treeitem ARIA with roving tabindex","minimal":true,"scenario":"最小可用：<Tree treeData={TREE_DATA} />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Tree expands, selects, and cascades checks with half-checked indeterminate state","minimal":false,"scenario":"<Tree treeData={TREE_DATA} checkable defaultExpandedKeys={[\"a\"]} /> 展开、选择、级联复选与半选"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Tree keyboard navigation moves focus and selects visible nodes","minimal":false,"scenario":"方向键/Home/End/Enter/空格导航；子节点聚焦后 roving tabindex 随焦点移动"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Tree supports controlled keys and emits callbacks without mutating controlled state","minimal":false,"scenario":"受控 checkedKeys/selectedKeys/expandedKeys 只触发回调，不写内部状态"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Tree excludes disabled descendants from cascade and treats null keys as uncontrolled","minimal":false,"scenario":"父节点勾选跳过 disabled 后代及其子树；checkedKeys={null} 按非受控处理并更新内部勾选状态（React + Vue）"}

### 属性与默认值

- {"name":"treeData","type":"Array<{ key, title, children?, disabled? }>","default":"[]","notes":"树数据；节点按 key 扁平化与级联计算，key 需唯一。"}
- {"name":"checkable","type":"boolean","default":"false","notes":"为 true 时每个节点渲染 input.wui-tree__checkbox 并输出 aria-checked / indeterminate。"}
- {"name":"selectable","type":"boolean","default":"true","notes":"为 true 时点击节点内容或 Enter/空格切换选择，输出 aria-selected。"}
- {"name":"checkedKeys","type":"Array","default":"undefined","notes":"传入且不为 null/undefined 即受控（checkedControlled）；null 与 undefined 均按非受控处理，显示与写入都回退/更新 innerChecked。"}
- {"name":"defaultCheckedKeys","type":"Array","default":"[]","notes":"非受控初始勾选键。"}
- {"name":"selectedKeys","type":"Array","default":"undefined","notes":"传入且不为 null/undefined 即受控；null 与 undefined 均按非受控处理，显示与写入都回退/更新 innerSelected。"}
- {"name":"defaultSelectedKeys","type":"Array","default":"[]","notes":"非受控初始选择键。"}
- {"name":"expandedKeys","type":"Array","default":"undefined","notes":"传入且不为 null/undefined 即受控；null 与 undefined 均按非受控处理，显示与写入都回退/更新 innerExpanded。"}
- {"name":"defaultExpandedKeys","type":"Array","default":"[]","notes":"非受控初始展开键。"}
- {"name":"defaultExpandAll","type":"boolean","default":"false","notes":"初始展开全部节点；treeData 引用变化且 expandedKeys 非受控（undefined 或 null）时重新展开全部。"}
- {"name":"onCheck","type":"(nextKeys, { node, checked }) => void","default":"undefined","notes":"勾选/取消父节点时 nextKeys 包含自身与全部可用后代（跳过 disabled 节点及其整个子树）。"}
- {"name":"onSelect","type":"(nextKeys, { node, selected }) => void","default":"undefined","notes":"选择切换回调；nextKeys 为切换后的选择键数组（多选累积，不自动清除其他项）。"}
- {"name":"onExpand","type":"(nextKeys) => void","default":"undefined","notes":"展开切换回调，仅返回 nextKeys。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"整树禁用：点击/勾选/展开/选择与键盘选择均短路，节点 aria-disabled=true。"}
- {"name":"blockNode","type":"boolean","default":"false","notes":"追加 wui-tree--block（节点内容 width:100%）。"}
- {"name":"showLine","type":"boolean","default":"false","notes":"追加 wui-tree--show-line（子级左侧连接线）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 div 的 wui-tree 类列表。"}
- {"name":"style","type":"object","default":"undefined","notes":"直接传给根 div 的 style。"}
- {"name":"...rest","type":"div 原生属性","default":"—","notes":"通过 {...rest} 透传到根 div（id / data-* / aria-* 等）。"}

### 事件签名

- {"name":"onCheck","signature":"(nextKeys: Array, info: { node, checked: boolean }) => void","notes":"勾选自身并级联全部可用后代（disabled 节点及其子树保持原状态）；取消同理；非受控（含 null/undefined）时更新内部 checkedKeys。"}
- {"name":"onSelect","signature":"(nextKeys: Array, info: { node, selected: boolean }) => void","notes":"点击内容或 Enter/空格触发；点击 switcher 与 checkbox 会 stopPropagation 不触发。"}
- {"name":"onExpand","signature":"(nextKeys: Array) => void","notes":"点击 switcher 或键盘 ArrowRight/ArrowLeft 触发。"}

### 插槽

- {"name":"（无插槽）","notes":"React 版完全由 treeData 驱动；未声明 children/render 插槽，节点只显示 node.title。"}

### 状态契约

- 三组键各自独立：checkedControlled = controlledChecked !== undefined && controlledChecked !== null，其余同理；受控用 controlled，否则用 inner，写入判断用 !controlled。
- 半选态由 computeHalfCheckedKeys 从 treeData + checkedKeys 推导（后代部分勾选或子节点半选），显示在 checkbox.indeterminate 与 aria-checked="mixed"；半选计算使用全部后代（含 disabled），只有勾选级联跳过 disabled 节点及其子树。
- roving tabindex：activeKey 为 focusedKey（若仍在可见节点中）否则 visibleNodes[0]。
- TreeNode 的 onFocus 仅在 event.target === event.currentTarget 时更新 focusedKey（子元素聚焦不覆盖祖先），handleKeyDown 同样要求 event.target === event.currentTarget。
- defaultExpandAll 仅初始化以及 treeData 引用变化且 expandedKeys 非受控（undefined 或 null）时触发 collectKeys。

### 组合约束

- 可与 Card、Split 布局或自定义头部工具条组合；节点交互完全内聚于树。
- tree.css 使用固定 10px switcher 字形与 16px checkbox 尺寸，非全部来自令牌。
- 选中样式依赖 .wui-tree__node--selected > .wui-tree__node-content 的内嵌强调条。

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

- 通过 className/style 覆盖根节点；节点内部类名固定（wui-tree__node / __node-content / __switcher / __checkbox / __title / __children）。
- 组件未定义 --wui-tree-* 局部变量。
- 若要自定义节点内容，需复制源码或在外层渲染替代组件；当前没有 renderNode。

### 禁止做法

- 不要传 children 期望渲染自定义节点内容；节点标题只读 treeData[i].title。
- 不要依赖 disabled 根节点键盘方向键被拦截：handleKeyDown 仍可移动焦点，只是选择/勾选/展开会短路。
- 不要把 checkedKeys/selectedKeys/expandedKeys 设为 null 表示受控空集：null 与 undefined 一样按非受控处理；需要受控空集请传 []。
- 不要期望半选态跳过 disabled 后代：computeHalfCheckedKeys 仍按全部后代计算半选，只有勾选级联跳过 disabled 节点及其子树。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖，无第三方 CSS 框架。
- Vue 对应 components/vue/tree.vue + tree-node.vue：通过 provide/inject 共享导航，emit 为 check/select/expand；Vue 版有 style prop（Object）与 className prop；focus/keydown 同样只在节点自身为事件目标时生效。
- Vue tree-node 可单独渲染但无 nav 时点击/键盘不会改变状态（源码注释已声明）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/tree.jsx:1-413",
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
    "半选态仍按全部后代计算（含 disabled），与勾选级联跳过 disabled 子树的规则不同，已在 prohibited 标注。",
    "未验证真实浏览器读屏播报、虚拟滚动与大数据性能。",
    "未验证 loadData/拖拽/节点自定义渲染（当前未实现）。"
  ]
}
```

<a id="component-form"></a>
## Form

稳定ID：`component.form`

源码：[components/react/form.jsx](./source/components/react/form.jsx.txt)、[components/css/form.css](./source/components/css/form.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要多字段表单布局（layout="vertical|horizontal|inline"）与统一提交按钮（固定文案「提交」）。
- 需要在提交时用 onValidate(values) 校验：true/truthy 通过、false 不通过、{ field: message } 按字段显示错误。
- 需要用 FormItem 的 label/name/required/error 自动关联控件 id、aria-required、aria-invalid、aria-describedby 与 role=alert 错误提示。
- 控件是单个 React 元素时可让 FormItem 克隆注入属性；需要完全控制控件属性时使用函数子节点。

### 何时不用

- 需要自定义提交按钮文案、隐藏提交按钮或放置额外操作按钮时不要依赖 props：固定渲染「提交」按钮，无 submitText / actions / footer props。
- 需要 FormItem 克隆元素时回填 value/checked 受控值时不要依赖：cloneElement 只注入 id/required/aria-*/onChange/onBlur，不注入 value 或 checked。
- 需要表单初始值（initialValues）、重置（resetFields）或字段级异步校验时不要使用：未实现。
- 不要用 error prop 与上下文错误同时存在时指望 prop 优先：fieldError = ctx.errors[name] ?? error ?? null，上下文错误非空时覆盖 error prop。
- 不要假设 Form 提供 onInvalid：React 版校验失败只不调用 onSubmit，不触发其他事件。

### 所需上下文

- 默认导出 Form 与同一文件命名导出 Form 等价：import Form, { FormItem } from '../components/react/form.jsx'；组件自动引入 ../css/form.css。
- 应用入口加载 tokens/dist/wineryui.css；依赖 motion/react 的 motion.button 与 useReducedMotion（motion 15.0.2）。
- Form 的 ...rest 落在 form（在 onSubmit/noValidate 之后展开）；FormItem 的 ...rest 落在外层 div.wui-form__item。
- FormItem 的控件 id 由 useId 生成 `wui-form-item-${id}`（未清洗字符）；label htmlFor 与错误 id `${controlId}-error` 同步；aria-describedby 通过 mergeDescribedBy 按空白 token 去重合并外部 aria-describedby、错误 id 与子元素自身值。

### 真实导入与路径基准

- {"syntax":"import Form, { FormItem } from '../components/react/form.jsx';","relativeTo":"tests","path":"components/react/form.jsx","exportName":"Form, FormItem","kind":"default-and-named"}
- {"syntax":"import { Form, FormItem } from '../components/react/form.jsx';","relativeTo":"tests","path":"components/react/form.jsx","exportName":"Form","kind":"named"}
- {"syntax":"import '../css/form.css';","relativeTo":"components/react","path":"components/css/form.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"createContext/useContext、cloneElement、useId、useRef、useMemo、useState"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 motion.button 与 useReducedMotion"}
- {"path":"components/css/form.css","moduleSpecifier":"../css/form.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Form has default === named, renders layout classes, rest attrs, and built-in submit button","minimal":true,"scenario":"最小可用：<Form><FormItem label=\"名称\" name=\"name\"><input /></FormItem></Form>"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Form validates on submit and renders function-child slot props with aria wiring","minimal":false,"scenario":"onValidate 返回 { name: \"请填写名称\" } 的失败与提交成功流程"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React FormItem clones element child, merges aria describedby, and shows own error prop","minimal":false,"scenario":"FormItem error prop + cloneElement + aria-describedby 按 token 去重合并"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Form dedupes aria-describedby tokens on React and Vue","minimal":false,"scenario":"FormItem、子控件与错误 id 的 aria-describedby 按空白 token 去重（React + Vue）"}

### 属性与默认值

- {"name":"Form.onSubmit","type":"(values) => void","default":"undefined","notes":"校验通过（onValidate 未提供或返回 truthy）时在 submit 调用，参数为当前 values。"}
- {"name":"Form.onValidate","type":"(values) => boolean | { [field]: message }","default":"undefined","notes":"返回对象视为失败并作为 errors；返回 truthy 通过；返回 falsy 失败且无错误文案。"}
- {"name":"Form.onChange","type":"(values) => void","default":"undefined","notes":"每次字段变化立即调用（已更新后的完整 values 浅拷贝）。"}
- {"name":"Form.layout","type":"string","default":"\"vertical\"","notes":"拼接 wui-form--<layout>；CSS 定义 vertical/horizontal/inline。"}
- {"name":"Form.children","type":"ReactNode","default":"undefined","notes":"渲染在 form 内、actions 之前。"}
- {"name":"Form.className","type":"string","default":"\"\"","notes":"追加到 form 根节点。"}
- {"name":"Form....rest","type":"form 原生属性","default":"—","notes":"在 onSubmit/noValidate 之后展开到 form；可传 id/data-*/aria-* 等。"}
- {"name":"FormItem.label","type":"ReactNode","default":"undefined","notes":"非空时渲染 label.wui-form__label htmlFor=controlId；required 时追加 aria-hidden 星号。"}
- {"name":"FormItem.name","type":"string","default":"undefined","notes":"字段键，用于读写 values/errors/touched。"}
- {"name":"FormItem.required","type":"boolean","default":"false","notes":"注入 required 与 aria-required，并在 label 显示 *。"}
- {"name":"FormItem.error","type":"string","default":"undefined","notes":"外部错误；传了 error（!== undefined）时立即显示，不受 submitted/touched 限制。"}
- {"name":"FormItem.id","type":"string","default":"undefined","notes":"控件 id；缺省 `wui-form-item-${useId()}`。"}
- {"name":"FormItem.className","type":"string","default":"\"\"","notes":"追加到外层 div.wui-form__item。"}
- {"name":"FormItem.children","type":"ReactNode | (slotProps) => ReactNode","default":"undefined","notes":"元素子节点会被 cloneElement 注入属性；函数子节点收到 { value, onChange, onBlur, error, id, required, aria-required, aria-invalid, aria-describedby }。"}
- {"name":"FormItem.aria-describedby","type":"string","default":"undefined","notes":"外部描述 id 列表；与错误 id、子元素自身 aria-describedby 通过 mergeDescribedBy 按空白 token 去重合并后注入控件。"}
- {"name":"FormItem....rest","type":"div 原生属性","default":"—","notes":"透传到外层 div.wui-form__item。"}

### 事件签名

- {"name":"onSubmit","signature":"(values) => void","notes":"仅校验通过时调用；handleSubmit 会 preventDefault。"}
- {"name":"onValidate","signature":"(values) => true | false | { [field]: string }","notes":"提交时必调用；已提交后每次 change/blur 也会重新调用并刷新 errors。"}
- {"name":"onChange","signature":"(nextValues) => void","notes":"Form 级；FormItem 内部通过 context 调用 handleChange。"}
- {"name":"FormItem 控件回调","signature":"onChange(event), onBlur(event)","notes":"元素子节点：先调用子节点原回调再调用 FormItem 处理；函数子节点：由调用方显式绑定 slotProps.onChange/onBlur。"}

### 插槽

- {"name":"children","notes":"Form 直接渲染 children；FormItem 支持 ReactNode、元素克隆或 render-prop 函数。"}

### 状态契约

- Form 内部持有 values/errors/touched/submitted：提交后 submitted=true，之后每次变化/失焦按 onValidate 重算 errors。
- showError = !!fieldError && (error !== undefined || submitted || touched[name])；元素子节点 aria-invalid 与错误 span 同步。
- FormItem 用 mergeDescribedBy 合并外部 aria-describedby、错误 id 与元素子节点原 aria-describedby：按空白拆分并去重，输出以空格连接或 undefined；cloneElement 不再产生重复 id。
- FormItem 函数子节点始终收到当前 value（来自 context.values[name] ?? ""）；元素子节点不会自动获得 value/checked。
- 错误文案渲染 <span class="wui-form__error" id="${controlId}-error" role="alert">；无错误时不渲染。
- 提交按钮使用 motion.button：reduced=false 时 whileHover scale 1.02 / whileTap 0.97，transition duration 0.16 ease [0.2,0,0,1]；reduced=true 时无缩放。

### 组合约束

- 与 Input/Textarea/Select 等控件组合；CSS 在 .wui-form__item--error 下把控件 input/textarea/select 边框改为 --winery-danger。
- horizontal 布局 grid-template-columns 写死 120px 1fr，未使用令牌；label 使用 uppercase + letter-spacing 0.2em。
- Form 没有 reset 或受控 values prop；需要初始值时请在挂载后通过子控件 defaultValue 或外部状态管理。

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

- 布局仅通过 layout 切换内置类；额外布局需覆盖 .wui-form--<layout> 或外层样式。
- 错误文案与必填星号由组件渲染，颜色/字号由 form.css 的 --winery-* 令牌控制。
- 组件未定义 --wui-form-* 局部变量。

### 禁止做法

- 不要传 submitText/onInvalid/initialValues/reset 等未声明 props 并期望生效；它们会落入 form 的 ...rest 成为无效属性或缺失逻辑。
- 不要把元素子节点当受控输入期待 FormItem 回填 value；若需要 value 同步，使用函数子节点绑定 slotProps。
- 不要在 FormItem 内放多个交互控件并假设都获得 aria 关联：每个 FormItem 只管理一个 controlId/errorId，克隆仅作用于单个元素子节点。
- 不要在 label 中传入过长的说明性副标题或全大写装饰文本，保持 label 简洁（设计约束）。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react。
- Vue 对应 components/vue/form.vue：默认导出 Form SFC，并从同一文件命名导出 FormItem 与 FORM_CONTEXT；props 为 validate（而非 onValidate），emits submit/change/invalid；默认插槽暴露状态；无 motion 提交按钮。
- Vue FormItem 只支持默认作用域插槽，cloneVNode 只注入 id/required/aria-required/aria-invalid/aria-describedby（不克隆子节点事件，需绑定 slotProps.onChange/onBlur）；aria-describedby 经 mergeDescribedBy 按空白 token 去重，不会再重复拼接同一 id。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/form.jsx:1-187",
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
    "未验证真实浏览器中 motion 提交按钮 hover/tap 动画帧与读屏错误播报时机。",
    "未验证 useId 生成的 id 在特殊字符环境下的可用性。"
  ]
}
```

<a id="component-table"></a>
## Table

稳定ID：`component.table`

源码：[components/react/table.jsx](./source/components/react/table.jsx.txt)、[components/css/table.css](./source/components/css/table.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要结构化多列数据浏览，并按列配置 sortable / filters / onFilter / width / align / render。
- 需要客户端排序（字符串/数值比较，null/undefined 排最后）、按列多值 AND/OR 筛选与分页。
- 需要当前页多选与表头全选/半选，并通过 onSelectionChange(nextKeys, selectedRows) 回传。

### 何时不用

- 需要受控排序、受控页码、受控选中或服务端分页时不要使用：没有 sortKey/current/selectedKeys 等受控 props。
- 需要 rowKey 缺失去重校验或重复 key 稳定时不要依赖：getRowKey 仅对 null/undefined 回退 row-<index>，重复 key 未处理。
- 不要传 pageSize=0 或负数：与 Pagination 不同，Table 未夹取 pageSize，slice(start, start+pageSize) 会得到空页且 totalPages 异常。
- 需要在 data 变化时自动清空选中或重置页码时不要依赖 React 版：React 仅在 currentPage > totalPages 时夹取页码，不监听 data 变化；Vue 版会重置（两端不一致）。
- 需要空状态自定义节点、loading、虚拟滚动或行展开时不要使用：仅 emptyText 文本。

### 所需上下文

- 命名导出 { Table } 或默认导出 Table；组件自动引入 ../css/table.css；依赖 motion/react（motion.tr + useReducedMotion）。
- 应用入口加载 tokens/dist/wineryui.css；Table 未解构的属性落在根 div.wui-table（在 className 之后展开）。
- columns 项结构：{ key, title, sortable?, filters?: [{value,text}], onFilter?: (value,row)=>boolean, width?, align?, render?: (value,row,index)=>ReactNode }。

### 真实导入与路径基准

- {"syntax":"import { Table } from '../components/react/table.jsx';","relativeTo":"tests","path":"components/react/table.jsx","exportName":"Table","kind":"named"}
- {"syntax":"import Table from '../components/react/table.jsx';","relativeTo":"tests","path":"components/react/table.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/table.css';","relativeTo":"components/react","path":"components/css/table.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useMemo/useRef/useEffect 与行/页/选中状态"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 motion.tr hover 背景与 useReducedMotion"}
- {"path":"components/css/table.css","moduleSpecifier":"../css/table.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Table exports default === named and renders headers, filters, empty state, and rest attrs","minimal":true,"scenario":"最小可用：<Table columns={columns} data={rows} /> 与空状态"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Table sorts rows in both directions and reports onSort payload","minimal":false,"scenario":"点击排序按钮 asc/desc 与 onSort({ key, order })"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Table filters via column onFilter, resets page, and paginates with onPageChange","minimal":false,"scenario":"列筛选 onFilter、页码重置与分页回调"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Table selects page rows, tracks indeterminate header, and emits onSelectionChange","minimal":false,"scenario":"多选、表头全选/半选与跨页选中保留"}

### 属性与默认值

- {"name":"columns","type":"Array<Column>","default":"[]","notes":"列配置：key/title/sortable/filters/onFilter/width/align/render。"}
- {"name":"data","type":"Array<object>","default":"[]","notes":"数据源；行 key 由 rowKey 解析。"}
- {"name":"selectable","type":"boolean","default":"false","notes":"为 true 时在表头与每行渲染 checkbox，表头 aria-label=\"全选\"，行 aria-label=\"选择第 N 行\"。"}
- {"name":"pageSize","type":"number","default":"10","notes":"每页条数；源码未做 >=1 夹取。"}
- {"name":"rowKey","type":"string | (row, index) => string","default":"\"key\"","notes":"行唯一标识字段名或取值函数；null/undefined 回退 `row-${index}`。"}
- {"name":"emptyText","type":"string","default":"\"暂无数据\"","notes":"无可见行时渲染在 colSpan 整行 td.wui-table__td--empty。"}
- {"name":"onSort","type":"({ key, order }) => void","default":"undefined","notes":"order 为 \"asc\" / \"desc\"；同列再次点击在 asc→desc 间切换，首次点击 asc。"}
- {"name":"onFilter","type":"({ key, values }) => void","default":"undefined","notes":"每次切换列筛选按钮后调用，values 为该列当前选中值数组。"}
- {"name":"onSelectionChange","type":"(nextKeys, selectedRows) => void","default":"undefined","notes":"selectedRows 从 sortedRows 中按 nextKeys 过滤出原始行对象。"}
- {"name":"onPageChange","type":"(nextPage, pageSize) => void","default":"undefined","notes":"仅在页码实际变化时调用。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 div.wui-table。"}
- {"name":"...rest","type":"div 原生属性","default":"—","notes":"在 className 之后展开到根 div（id/data-*/style 等）。"}

### 事件签名

- {"name":"onSort","signature":"({ key: string, order: \"asc\" | \"desc\" }) => void","notes":"点击可排序表头按钮时触发。"}
- {"name":"onFilter","signature":"({ key: string, values: Array }) => void","notes":"筛选按钮切换后触发；无内置清除按钮。"}
- {"name":"onSelectionChange","signature":"(nextKeys: Array, selectedRows: Array<object>) => void","notes":"行选择、表头全选/取消触发。"}
- {"name":"onPageChange","signature":"(nextPage: number, pageSize: number) => void","notes":"上一页/下一页切换时触发。"}

### 插槽

- {"name":"（无插槽）","notes":"单元格内容由 columns[col].render(value, row, index) 或 row[col.key] 决定；React 版 render 可返回 ReactNode。"}

### 状态契约

- 内部状态：sortKey/sortOrder/currentPage/selectedKeys/activeFilters；全部非受控。
- 数据流水线：rows → filteredRows（active.every 列；列内 values.some；有 column.onFilter 用 onFilter(value,row)，否则 values.includes(cell)）→ sortedRows（值比较，null/undefined 置后，asc/desc）→ paginatedRows。
- 筛选切换会 setCurrentPage(1)；排序不重置页码；currentPage > totalPages 时 effect 夹取到 totalPages。
- selectable 时选中状态跨页保留；表头 checkbox 仅针对当前页：全选加入当前页 key，取消全选移除当前页 key；someSelected 驱动 indeterminate。
- React 版 data 变化不重置选中与页码（除非页码越界），与 Vue 版 watch(data) 重置行为不同。
- motion.tr 仅 whileHover backgroundColor: var(--winery-surface-alt)，reduced=true 时禁用。

### 组合约束

- 可放在 Card 或页面主内容区；表格自带分页条（totalPages>1 时显示），无需再叠加 Pagination（但两组件内部逻辑独立）。
- table-layout: fixed 与 col.width/align 配合；窄屏可能溢出需容器自行处理。
- 表头筛选按钮为原生 button，支持键盘聚焦与 aria-pressed。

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

- 通过 columns 的 width/align/render 定制列；通过 className/rest 定制外层。
- 表头/单元格/筛选/分页类名固定；需要深度覆写可在外部 CSS 以 .wui-table 前缀覆盖。
- 组件未定义 --wui-table-* 局部变量。

### 禁止做法

- 不要期望传入 sortKey/current/selectedKeys/activeFilters 等受控 props；它们会被忽略（落到根 div 成为无效属性）。
- 不要在 Vue 版用 col.render 返回 VNode 并期望渲染：Vue 模板以插值输出，非字符串会被转成显示字符串；Vue 的 render 应返回文本。
- 不要依赖 selectedRows 包含已被筛选/数据删除的行：commitSelection 只从 sortedRows 过滤。
- 不要在 pageSize<=0 下使用；应先夹取到 >=1。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react 行 hover 动效。
- Vue 对应 components/vue/table.vue：props 含 className，emits 为 sort/filter/selection-change/page-change；无 motion；watch(data) 重置页码与选中且不触发事件；单元格插值渲染。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/table.jsx:1-260",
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
    "scope": "E4a 导航与数据批 50 条用例（React + Vue 19 个组件用例）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "Vue 版 col.render 插值限制与 data 重置差异已由测试与契约记录，未改源码。",
    "未验证真实浏览器中列宽固定布局、横向溢出、行 hover 动画与读屏表格语义。",
    "未覆盖 pageSize<=0、重复 rowKey 等边界运行结果。"
  ]
}
```

<a id="component-carousel"></a>
## Carousel

稳定ID：`component.carousel`

源码：[components/react/carousel.jsx](./source/components/react/carousel.jsx.txt)、[components/css/carousel.css](./source/components/css/carousel.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要少量推荐/展示内容的轮播，支持箭头、指示器与键盘切换。
- 需要受控 current + onChange 或非受控 defaultCurrent；需要 loop 控制边界。
- 需要自动播放并悬停暂停（autoplay / interval）。

### 何时不用

- 需要竖向滚动轮播或自定义幻灯片动画时不要使用：仅水平 x 位移 + fade，无 orientation/effect props。
- 需要在点击后同步拿到新幻灯片 DOM 时不要依赖：React 使用 AnimatePresence mode="wait"，旧项退场完成后新项才进入，旧幻灯片可能在过渡期间保留。
- 不要假设 onChange 只在索引变化时触发：goTo 即使 next === current 也会调用 onChange(next)。
- 关键信息不要放在轮播中（可被忽略/自动播放错过）。

### 所需上下文

- 命名导出 { Carousel } 或默认导出 Carousel；组件自动引入 ../css/carousel.css；依赖 motion/react（AnimatePresence/motion/useReducedMotion）。
- 应用入口加载 tokens/dist/wineryui.css；slides 必须是数组（ReactNode 直接渲染 slides[current]）。
- 根节点 ...rest 在最后展开：可覆盖 role / aria-label / tabIndex / onKeyDown / onMouseEnter / onMouseLeave 等已声明属性。

### 真实导入与路径基准

- {"syntax":"import { Carousel } from '../components/react/carousel.jsx';","relativeTo":"tests","path":"components/react/carousel.jsx","exportName":"Carousel","kind":"named"}
- {"syntax":"import Carousel from '../components/react/carousel.jsx';","relativeTo":"tests","path":"components/react/carousel.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/carousel.css';","relativeTo":"components/react","path":"components/css/carousel.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"状态、定时器 effect、useLayoutEffect 保存 onChange ref"}
- {"name":"motion","declaredVersion":"15.0.2","role":"AnimatePresence/motion.div/motion.button 与 useReducedMotion"}
- {"path":"components/css/carousel.css","moduleSpecifier":"../css/carousel.css","relativeTo":"components/react","role":"组件自动加载的共享样式（含 Vue 过渡类）"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Carousel exports default === named and renders region, arrows, indicators, and empty null","minimal":true,"scenario":"最小可用：<Carousel slides={[\"一\",\"二\",\"三\"]} />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Carousel arrows, indicators, and keyboard respect loop=false boundaries","minimal":false,"scenario":"loop={false} 下箭头禁用、指示器与键盘切换"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Carousel autoplay advances while hover pauses and restores","minimal":false,"scenario":"autoplay + interval + 悬停暂停/恢复"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Carousel controlled current, clamping, and indicatorPosition/size class fallbacks","minimal":false,"scenario":"受控 current、越界夹取与非法 indicatorPosition 回退"}

### 属性与默认值

- {"name":"slides","type":"Array<ReactNode>","default":"[]","notes":"幻灯片数组；长度 0 时组件返回 null（不渲染根节点）。"}
- {"name":"current","type":"number","default":"undefined","notes":"传入（!== undefined）即受控当前索引；越界在渲染层夹取到 [0, count-1]。"}
- {"name":"defaultCurrent","type":"number","default":"0","notes":"非受控初始索引。"}
- {"name":"onChange","type":"(nextIndex) => void","default":"undefined","notes":"箭头/指示器/键盘/自动播放调用 goTo 时触发（即使 next 与当前相同）；内部用 ref 保存避免重建定时器。"}
- {"name":"autoplay","type":"boolean","default":"false","notes":"为 true 且未暂停且 slides.length>1 时启动 setInterval。"}
- {"name":"interval","type":"number","default":"3000","notes":"自动播放间隔 ms；变化会重启定时器。"}
- {"name":"loop","type":"boolean","default":"true","notes":"true 时 goTo 取模循环、箭头始终可用；false 时夹取到 0..count-1 且边界箭头 disabled。"}
- {"name":"arrows","type":"boolean","default":"true","notes":"是否渲染上一张/下一张按钮。"}
- {"name":"indicators","type":"boolean","default":"true","notes":"是否渲染指示器按钮组（role=group aria-label=\"幻灯片选择\"）。"}
- {"name":"indicatorPosition","type":"string","default":"\"bottom\"","notes":"合法值 bottom/top/left/right；其他值回退 bottom 且不加修饰类。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 default 时追加 wui-carousel--<size>（CSS 定义 small/large 高度）。"}
- {"name":"label","type":"string","default":"\"轮播\"","notes":"根节点 aria-label。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根节点类列表。"}
- {"name":"...rest","type":"div 原生属性","default":"—","notes":"最后展开到根 div，可覆盖 role/aria-label/tabIndex/onKeyDown 等。"}

### 事件签名

- {"name":"onChange","signature":"(nextIndex: number) => void","notes":"所有切换入口统一经 goTo；受控时不写内部状态，仅回调。"}

### 插槽

- {"name":"slides","notes":"非插槽：幻灯片通过 slides 属性数组传入，当前项 slides[current] 直接渲染在 .wui-carousel__item。"}

### 状态契约

- current = clamp(controlledCurrent ?? innerCurrent, 0, count-1)；count===0 时返回 0 并在渲染前 return null。
- goTo：loop 时 (index+count)%count，否则夹取；非受控写 innerCurrent；始终调用 onChangeRef.current?.(next)。
- autoplay effect 依赖 [autoplay, paused, count, current, goTo, interval]；onMouseEnter 设 paused=true、onMouseLeave 设 false。
- 键盘：ArrowLeft/ArrowRight/Home/End 会 preventDefault 并切换；其他键忽略；event.defaultPrevented 直接返回。
- 幻灯片 motion.div：initial x=32 (reduced 仅 opacity 0)，animate opacity 1 x 0，exit x=-32；transition 0.28 ease [0.16,1,0.3,1]；AnimatePresence mode="wait" initial={false}。
- 指示器 motion.button animate scale 1.25 当前项；reduced 时 duration 0。

### 组合约束

- 轮播视口固定高度由 --wui-carousel-height 控制（默认 40×base unit，small 200px，large 400px）；内容超高会裁剪。
- 可与 Button/Card 等作为 slides 内容组合；避免放关键表单或密集交互。
- CSS 同时提供 Vue 过渡类 wui-carousel-fade-*，React 端不使用这些类。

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

- 通过 size、indicatorPosition、className 定制外观；通过 root style/className 覆盖 --wui-carousel-height 或布局。
- 组件 CSS 定义 --wui-carousel-height 局部变量（默认 calc(--winery-layout-base-unit * 40)）。
- 指示器位置类：wui-carousel--indicators-top/left/right。

### 禁止做法

- 不要把 slides 传成非数组（如字符串）期望多张；逻辑直接读取 slides.length / slides[current]。
- 不要在需要同步读取切换后幻灯片 DOM 的测试/逻辑中依赖 React 立即更新：AnimatePresence mode=wait 会延迟进入项（指示器与根状态同步更新）。
- 不要依赖传入 onClick 等未声明事件；React 版仅声明 onChange。
- 不要在 reduced-motion 场景依赖入场位移：CSS 的 @media reduce 只禁用箭头/指示器过渡，JS 使用 reduced 将动画降为 opacity。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react。
- Vue 对应 components/vue/carousel.vue：v-model:modelValue + defaultValue，emits update:modelValue 与 change；scoped default slot ({index, slide}) 或对象 label 回退；CSS Transition 替代 motion；slides 为空不渲染根。
- Vue 版 v-bind="$attrs" 在模板最后，可覆盖 role/aria-label 等；事件监听通过 attrs 合并。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/carousel.jsx:1-172",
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
    "scope": "E4a 导航与数据批 50 条用例（React + Vue 19 个组件用例）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "AnimatePresence out-in 使测试只断言指示器/回调而不依赖新幻灯片立即挂载；真实过渡视觉未在浏览器验证。",
    "未验证自动播放定时器在标签页后台节流下的行为与真实触屏滑动。"
  ]
}
```

<a id="component-collapse"></a>
## Collapse

稳定ID：`component.collapse`

源码：[components/react/collapse.jsx](./source/components/react/collapse.jsx.txt)、[components/css/collapse.css](./source/components/css/collapse.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要折叠/展开内容块（FAQ、设置分组），支持单开（accordion）或多开。
- 需要 activeKey + onChange 受控或 defaultActiveKey 非受控；键可为字符串或数字（按 String 比较）。
- 需要标题按钮 aria-expanded/aria-controls 与内容 role=region/aria-labelledby。

### 何时不用

- 需要自定义面板标题渲染函数或插槽（React）时不要使用：标题固定渲染 item.title，内容固定 item.content。
- 需要在点击后立即从 DOM 移除内容时不要依赖 React 版：AnimatePresence 会在 exit 动画期间保留内容节点。
- 不要在 item.disabled 为 true 时期望程序化调用 toggle 生效：按钮 disabled 阻止点击，但 toggle 内部没有 disabled 守卫。
- 需要嵌套 Collapse 或可拖拽排序时未实现。

### 所需上下文

- 命名导出 { Collapse } 或默认导出 Collapse；组件自动引入 ../css/collapse.css；依赖 motion/react 的 AnimatePresence/motion.div/useReducedMotion。
- 应用入口加载 tokens/dist/wineryui.css；items 数组项 { key, title, content, disabled? }。
- 根节点 ...rest 在 className 之后展开（id/data-*/style 等）；className 独立拼接。

### 真实导入与路径基准

- {"syntax":"import { Collapse } from '../components/react/collapse.jsx';","relativeTo":"tests","path":"components/react/collapse.jsx","exportName":"Collapse","kind":"named"}
- {"syntax":"import Collapse from '../components/react/collapse.jsx';","relativeTo":"tests","path":"components/react/collapse.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/collapse.css';","relativeTo":"components/react","path":"components/css/collapse.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useId/useMemo/useState/useCallback 与面板键状态"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 AnimatePresence/motion.div 与 useReducedMotion"}
- {"path":"components/css/collapse.css","moduleSpecifier":"../css/collapse.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Collapse exports default === named and renders panels with ARIA, classes, and rest attrs","minimal":true,"scenario":"最小可用：<Collapse items={items} />"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Collapse accordion toggles panels, skips disabled items, and emits onChange keys","minimal":false,"scenario":"accordion 模式点击切换与禁用标题"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Collapse controlled activeKey compares string/number keys and does not mutate internally","minimal":false,"scenario":"受控 activeKey=\"2\" 与数字键比较、切换回传数组"}

### 属性与默认值

- {"name":"items","type":"Array<{ key, title, content, disabled? }>","default":"[]","notes":"面板配置；key 用 String 比较以兼容数字/字符串。"}
- {"name":"activeKey","type":"string | number | Array","default":"undefined","notes":"传入（!== undefined）即受控；单值内部规范为数组。"}
- {"name":"defaultActiveKey","type":"string | number | Array","default":"undefined","notes":"非受控初始展开键；undefined/null 规范为 []。"}
- {"name":"onChange","type":"(nextKeys: Array) => void","default":"undefined","notes":"每次切换后调用，nextKeys 始终是数组（accordion 关闭为 []）。"}
- {"name":"accordion","type":"boolean","default":"false","notes":"为 true 时最多保留一个打开项；追加 wui-collapse--accordion。"}
- {"name":"bordered","type":"boolean","default":"false","notes":"追加 wui-collapse--bordered（外框 + 水平 padding）。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 default 追加 wui-collapse--<size>（CSS 定义 small/large）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 div.wui-collapse。"}
- {"name":"...rest","type":"div 原生属性","default":"—","notes":"在 className 后展开到根 div。"}

### 事件签名

- {"name":"onChange","signature":"(nextKeys: Array) => void","notes":"点击标题按钮触发；受控时仍回调但不写内部状态。"}

### 插槽

- {"name":"（无插槽）","notes":"React 版标题与内容分别来自 item.title / item.content，不支持 render prop 或 children 插槽。"}

### 状态契约

- activeKeys = normalize(controlledActiveKey !== undefined ? controlledActiveKey : innerActiveKey)；normalize：null/undefined→[]，数组复制，标量→[值]。
- toggle(key)：isActive 按 String(active) === String(key) 判断；accordion 下打开→[]、关闭→[key]；非 accordion 下过滤去除或追加 key。
- 受控判断使用 controlledActiveKey === undefined；传 null 视为受控并规范为 []。
- 标题按钮 id=`${baseId}-header-${index}`、内容 id=`${baseId}-panel-${index}`；baseId 由 useId 去除非 [a-zA-Z0-9_-] 字符；aria-controls 仅在打开时输出。
- 内容 motion.div：reduced=false opacity 0 + scaleY 0 ↔ 1；reduced=true 仅 opacity，transition duration 0 / 0.28 ease [0.16,1,0.3,1]；AnimatePresence initial={false}。

### 组合约束

- 适合 FAQ、设置分组或侧栏分组；bordered 可单独形成卡片式容器（radius-card）。
- 内容动画使用 scaleY + transform-origin: top 而非 height 动画。
- 与 Vue 版的差异：Vue 提供 title/default 作用域插槽并使用 CSS Transition。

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

- 通过 accordion/bordered/size/className 定制外观；item.content 可传任意 ReactNode。
- 组件未定义 --wui-collapse-* 局部变量。

### 禁止做法

- 不要传 renderTitle/renderContent/onPanelChange 等未声明 props 并期望生效；它们会落到根 div。
- 不要依赖关闭后内容立刻从 DOM 消失：AnimatePresence exit 期间保留。
- 不要在受控 activeKey 下依赖组件内部维护状态；必须由父级更新 activeKey。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react。
- Vue 对应 components/vue/collapse.vue：modelValue/defaultValue，emits update:modelValue 与 change；title 与默认作用域插槽 {item,index}；CSS Transition 样式 wui-collapse-reveal；无 motion JS。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/collapse.jsx:1-110",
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
    "scope": "E4a 导航与数据批 50 条用例（React + Vue 19 个组件用例）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "未在真实浏览器验证 scaleY 展开动画与 reduced-motion 表现。",
    "Vue 过渡类与 React motion 的视觉一致性未做截图对比。"
  ]
}
```

<a id="component-drawer"></a>
## Drawer

稳定ID：`component.drawer`

源码：[components/react/drawer.jsx](./source/components/react/drawer.jsx.txt)、[components/css/drawer.css](./source/components/css/drawer.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要侧边详情、长表单或移动端导航抽屉，支持 placement right/left/top/bottom。
- 需要 open + onClose 受控，在 onClose 中自行更新 open；需要遮罩点击、Escape 与焦点陷阱。
- 需要 width/height 数值(px)或字符串 CSS 值定制面板尺寸，以及 title/footer/closable/maskClosable/keyboard 控制。

### 何时不用

- 需要非受控 open/defaultOpen 时不要使用：源码只识别受控 open，组件不内部关闭。
- 需要 Portal 挂载到 body 或避免父级 overflow/transform 影响时不要使用：组件直接以 Fragment 渲染在当前位置。
- 需要在真实浏览器里完全依赖遮罩颜色令牌时注意：drawer.css 遮罩背景写死 rgba(28, 28, 28, 0.4)，不是 --winery-* 令牌。
- 不要通过 ...rest 覆盖 role/aria-modal/aria-labelledby/aria-label/tabIndex：rest 在面板 motion.div 开头展开，这些属性随后显式写入，rest 中的同名值会被覆盖；style 已被解构并与 width/height 合并，id/data-* 等其他原生属性可透传。
- 不要假设传入 onClose 后组件会内部关闭：必须由调用方更新 open；AnimatePresence 在 open 变 false 时可能保留退场节点直到动画结束。

### 所需上下文

- 命名导出 { Drawer } 或默认导出 Drawer；组件自动引入 ../css/drawer.css；依赖 motion/react AnimatePresence/motion.div/useReducedMotion。
- 应用入口加载 tokens/dist/wineryui.css；渲染为两个 AnimatePresence 兄弟节点（遮罩 + 面板），open 为假时不渲染任何节点。
- 面板 motion.div 的 ...rest 在开头展开（ref/className/style/role/aria-modal/aria-labelledby/aria-label/tabIndex/动画之前），其中 role/aria-modal/aria-labelledby/aria-label/tabIndex 由组件显式设置不可被覆盖，id/data-* 等其他属性可透传。
- body 滚动锁在组件模块内共享计数；打开时 document.body.style.overflow="hidden"，关闭/卸载时恢复原值。

### 真实导入与路径基准

- {"syntax":"import { Drawer } from '../components/react/drawer.jsx';","relativeTo":"tests","path":"components/react/drawer.jsx","exportName":"Drawer","kind":"named"}
- {"syntax":"import Drawer from '../components/react/drawer.jsx';","relativeTo":"tests","path":"components/react/drawer.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/drawer.css';","relativeTo":"components/react","path":"components/css/drawer.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useId/useRef/useEffect/useLayoutEffect 管理焦点、滚动锁与回调和键盘 ref"}
- {"name":"motion","declaredVersion":"15.0.2","role":"AnimatePresence 与 motion.div 滑入/淡入动画，useReducedMotion"}
- {"path":"components/css/drawer.css","moduleSpecifier":"../css/drawer.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Drawer exports default === named, renders nothing closed, and open renders dialog with slots and style vars","minimal":true,"scenario":"最小可用：<Drawer open={open} onClose={close} title=\"详情\">内容</Drawer>"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Drawer handles close button, mask click, Escape, and maskClosable/keyboard/closable false","minimal":false,"scenario":"关闭按钮/遮罩/Escape 与禁用边界"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Drawer traps focus, restores focus on unmount, and falls back placement to right","minimal":false,"scenario":"焦点陷阱、卸载还原焦点与非法 placement 回退"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Drawer protects role/aria/tabindex from rest overrides on both platforms","minimal":false,"scenario":"rest/$attrs 传入 role/aria-modal/aria-label/tabIndex 时面板仍保持 role=dialog、aria-modal=true、tabIndex=-1 且 data-* 透传（React + Vue）"}

### 属性与默认值

- {"name":"open","type":"boolean","default":"undefined（falsy 不渲染）","notes":"受控开关；无 defaultOpen。"}
- {"name":"onClose","type":"() => void","default":"undefined","notes":"遮罩点击（maskClosable）、关闭按钮点击、Escape（keyboard）时调用；不负责改 open。"}
- {"name":"title","type":"ReactNode","default":"undefined","notes":"非空时渲染 .wui-drawer__title 并以 titleId 关联 aria-labelledby；否则 aria-label=\"抽屉\"。"}
- {"name":"footer","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-drawer__footer。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-drawer__body。"}
- {"name":"placement","type":"string","default":"\"right\"","notes":"合法 right/left/top/bottom；其他值回退 right；追加 wui-drawer--<placement>。"}
- {"name":"width","type":"number | string","default":"undefined","notes":"写入内联 CSS 变量 --wui-drawer-width；number 转 px。"}
- {"name":"height","type":"number | string","default":"undefined","notes":"写入内联 CSS 变量 --wui-drawer-height；number 转 px。"}
- {"name":"closable","type":"boolean","default":"true","notes":"为 true 时 header 渲染关闭按钮（aria-label=\"关闭\"，×）。"}
- {"name":"maskClosable","type":"boolean","default":"true","notes":"为 true 时遮罩 onClick=onClose；否则不绑定 onClick。"}
- {"name":"keyboard","type":"boolean","default":"true","notes":"为 true 时 Escape 触发 onClose 并 preventDefault/stopPropagation。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 default 追加 wui-drawer--<size>（CSS 定义 small/large 宽度变量）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到面板 motion.div。"}
- {"name":"style","type":"object","default":"undefined","notes":"与 width/height 变量合并后面板 style。"}
- {"name":"...rest","type":"面板 div 原生属性","default":"—","notes":"在面板 motion.div 开头展开；role/aria-modal/aria-labelledby/aria-label/tabIndex 随后显式设置不可覆盖；id/data-*/其他原生属性透传。"}

### 事件签名

- {"name":"onClose","signature":"() => void","notes":"无参数；由遮罩点击（maskClosable）、关闭按钮、Escape（keyboard）触发；调用方负责更新 open。"}

### 插槽

- {"name":"children","notes":"抽屉主体内容，渲染在 .wui-drawer__body。"}
- {"name":"footer","notes":"通过 footer prop 传入 ReactNode（非插槽名，实际是 prop）。"}
- {"name":"title","notes":"通过 title prop 传入 ReactNode（非插槽名，实际是 prop）。"}

### 状态契约

- 完全受控 open：无内部 open 状态；false 时不渲染遮罩与面板。
- 打开时 useEffect：保存 document.activeElement、lockBodyScroll、聚焦面板内首个可聚焦元素（无则面板本身）；注册 document keydown（Escape/Tab）与 focusin（外部焦点拉回）。
- 关闭/Escape 仅调用 onClose；父级把 open 置 false 后 effect 清理：移除监听、释放滚动锁、在焦点仍在面板内或 body 时还原先前焦点（要求先前焦点仍连接、可见、不在面板内）。
- Tab 焦点陷阱：无可用项时 preventDefault 并聚焦面板；否则 active 不在列表或在首项 Shift+Tab / 末项 Tab 时循环到另一端；中间项不拦截默认行为。
- 动画：overlay opacity 0↔1；panel 按方向 x/y ±100% ↔ 0（reduced 仅 opacity）；transition 0.28 ease [0.16,1,0.3,1]，reduced duration 0。
- titleId = `wui-drawer-title-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`。
- 面板属性顺序：{...rest} 在前，ref/className/style/role="dialog"/aria-modal="true"/aria-labelledby/aria-label/tabIndex={-1} 在后，因此外部 rest 不能覆盖对话框语义。

### 组合约束

- 面板 position: fixed，z-index 遮罩 60 / 面板 61；打开时锁 body overflow，多个抽屉共享模块级计数。
- drawer.css 对面板宽度/高度定义局部变量 --wui-drawer-width（默认 40×base unit，large 500px，small 300px）与 --wui-drawer-height（50%）。
- 常与 Form、Button 组合（footer 放操作按钮）；因非 Portal，父级 transform/z-index 上下文会影响 fixed 定位。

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

- 通过 width/height 设置 --wui-drawer-width/--wui-drawer-height；通过 style/className 覆盖面板。
- drawer.css 中遮罩背景 rgba(28, 28, 28, 0.4) 为硬编码颜色（非令牌）。
- 组件未定义 --wui-drawer-* 公开主题令牌，仅有上述局部布局变量。

### 禁止做法

- 不要传 defaultOpen / onOpenChange / destroyOnClose / getContainer 等未声明 props 并期望生效；会落到面板 div 成为无效属性。
- 不要在不可见时仍期望面板 DOM 存在；open=false 直接不渲染（退场动画期间可能短暂保留）。
- 不要依赖点击遮罩关闭而传 maskClosable={false}；此时 overlay 无 onClick。
- 不要在面板内部再依赖 document.body 滚动锁释放时机做业务逻辑；释放发生在 effect 清理（open 变化或卸载）。
- 不要通过 rest 传 role/aria-modal/aria-label/tabIndex 期望覆盖对话框语义：这些属性在 rest 之后显式设置，会忽略外部覆盖。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react。
- Vue 对应 components/vue/drawer.vue：props open 为 Boolean，emits update:open 与 close（requestClose 同时发出），footer 支持 prop 或 #footer 插槽，style 通过 $attrs 合并到面板，v-bind="$attrs" 同样位于面板显式 role/aria-modal/aria-labelledby/aria-label/tabindex 之前（不可覆盖）；CSS Transition 替代 motion；非 Portal、默认插槽为 body。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/drawer.jsx:1-214",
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
    "未在真实浏览器验证 focusin 循环、滚动锁与 iOS 安全区、以及 sliding 动画视觉。",
    "drawer.css 硬编码遮罩颜色与非 Portal 定位风险已记录，未改源码。"
  ]
}
```

<a id="component-pagination"></a>
## Pagination

稳定ID：`component.pagination`

源码：[components/react/pagination.jsx](./source/components/react/pagination.jsx.txt)、[components/css/pagination.css](./source/components/css/pagination.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要长列表分页导航（上一页/下一页、页码、省略号）。
- 需要 current + onChange 受控或 defaultCurrent 非受控，pageSize + defaultPageSize 受控/非受控。
- 需要每页条数选择（showSizeChanger）与总数展示（showTotal）或居中对齐（centered）。

### 何时不用

- 需要每页条数选择但 options 不受控时注意：select 为受控 value={pageSize}，只显示 pageSizeOptions 中值；传入不匹配的 pageSize 会显示空选。
- 不要在受控 current 下期望点击后自身高亮变化：受控时不写内部状态，必须由父级更新 current。
- 不要期望点击当前页或选择相同 pageSize 触发 onChange：goTo 在 next===current 时提前返回，changePageSize 在 next===pageSize 且 nextPage===current 时提前返回。
- 需要跳页输入框、迷你模式或前后翻页文案定制时未实现。

### 所需上下文

- 命名导出 { Pagination } 或默认导出 Pagination；组件自动引入 ../css/pagination.css；依赖 motion/react 的 motion.button（当前页）与 useReducedMotion。
- 应用入口加载 tokens/dist/wineryui.css；根节点 nav aria-label="分页"，...rest 在 aria-label 之后展开可覆盖 aria-label。

### 真实导入与路径基准

- {"syntax":"import { Pagination } from '../components/react/pagination.jsx';","relativeTo":"tests","path":"components/react/pagination.jsx","exportName":"Pagination","kind":"named"}
- {"syntax":"import Pagination from '../components/react/pagination.jsx';","relativeTo":"tests","path":"components/react/pagination.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../css/pagination.css';","relativeTo":"components/react","path":"components/css/pagination.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useState/useMemo 管理当前页与每页条数"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的当前页 motion.button 淡入与 useReducedMotion"}
- {"path":"components/css/pagination.css","moduleSpecifier":"../css/pagination.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Pagination exports default === named and renders pages, ellipsis, size changer, total, and classes","minimal":true,"scenario":"最小可用：<Pagination total={95} /> 与 showSizeChanger/showTotal"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Pagination paginates, reports onChange(page, pageSize), and clamps controlled current","minimal":false,"scenario":"受控 current、onChange(page,pageSize)、点击当前页不触发与越界夹取"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Pagination size change clamps page, emits onChange, and disabled blocks actions","minimal":false,"scenario":"切换每页条数重新夹取页码与 disabled 阻止点击回调"}

### 属性与默认值

- {"name":"total","type":"number","default":"0","notes":"总条数；totalPages = max(1, ceil(total / pageSize))。"}
- {"name":"pageSize","type":"number","default":"undefined","notes":"传入即受控（display/change 判断用 ?? 与 === undefined：传 null 会回退内部显示但仍视为受控）。"}
- {"name":"defaultPageSize","type":"number","default":"10","notes":"非受控初始每页条数；实际 pageSize = max(1, 受控值 ?? 内部值)。"}
- {"name":"current","type":"number","default":"undefined","notes":"传入（!== undefined）即受控；显示时夹取到 [1, totalPages]。"}
- {"name":"defaultCurrent","type":"number","default":"1","notes":"非受控初始页码。"}
- {"name":"onChange","type":"(nextPage, pageSize) => void","default":"undefined","notes":"翻页与切换每页条数都触发；disabled、同页（next===current）或 pageSize 与页码均未变化时不触发；受控时不更新内部状态。"}
- {"name":"showSizeChanger","type":"boolean","default":"false","notes":"显示每页条数 select（aria-label=\"每页条数\"）。"}
- {"name":"pageSizeOptions","type":"Array<number>","default":"[10, 20, 50, 100]","notes":"select 选项，每项文本 `${option} 条`。"}
- {"name":"showTotal","type":"boolean","default":"false","notes":"显示「共 {total} 条」。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用上一页/下一页/所有页码/选择器，并在 goTo/changePageSize 内直接短路（不触发 onChange）。"}
- {"name":"size","type":"string","default":"\"default\"","notes":"非 default 追加 wui-pagination--<size>（CSS 定义 small/large 字号）。"}
- {"name":"centered","type":"boolean","default":"false","notes":"追加 wui-pagination--centered（justify-content:center）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到 nav 根节点。"}
- {"name":"...rest","type":"nav 原生属性","default":"—","notes":"在 aria-label 后展开到 nav（可覆盖 aria-label、id/data-*/style 等）。"}

### 事件签名

- {"name":"onChange","signature":"(nextPage: number, pageSize: number) => void","notes":"goTo 与 changePageSize 都调用；disabled 时短路；next===current（翻页）或 pageSize 与页码均未变化时提前返回不触发；受控时不更新内部 current/pageSize。"}

### 插槽

- {"name":"（无插槽）","notes":"页码、箭头、省略号、每页条数与总数全部组件内渲染。"}

### 状态契约

- pageSize = max(1, controlledPageSize ?? innerPageSize)；totalPages = max(1, ceil(total/pageSize))；current = clamp(controlledCurrent ?? innerCurrent, 1, totalPages)。
- buildPages(current,totalPages) 使用 pagerCount=7：<=7 全列；current<=3 时 [1..6, null, totalPages]；current>totalPages-3 时 [1, null, totalPages-5..totalPages]；中间窗口 current±2 并补首尾/省略号。
- goTo(page)：disabled 时 return；夹取 1..totalPages；next===current 时 return；非受控写 innerCurrent；否则 onChange(next,pageSize)。
- changePageSize(nextSize)：disabled 时 return；next=max(1,nextSize)；nextTotalPages 重算；nextPage=min(current,nextTotalPages)；若 next===pageSize 且 nextPage===current 则 return；非受控写 innerPageSize/innerCurrent；onChange(nextPage,next)。
- 当前页按钮是 motion.button：reduced=false initial opacity 0 → animate 1，duration 0.16 ease [0.16,1,0.3,1]；reduced initial 1 duration 0。

### 组合约束

- 可与 Table 分离使用；Table 自带简化分页条，不要同时叠加两套分页控件。
- 省略号为不可点击 span aria-hidden=true；页码按钮带 aria-label="第 N 页"，当前页 aria-current="page"。
- 视觉尺寸使用 8×base unit 最小按钮高度（约 64px），属于既有设计，不要假设 44px。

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

- 通过 size/centered/className/showSizeChanger/showTotal 定制；否则样式由 pagination.css 控制。
- 组件未定义 --wui-pagination-* 局部变量。

### 禁止做法

- 不要在 pageSize 受控时只监听 onChange 而漏更新 pageSize/current；select 会回弹且页码夹取基于旧值。
- 不要传 showJumpInput/simple/prevText 等未声明 props 并期望生效；会落到 nav。
- 不要用 null 作为非受控 current/pageSize（显示回退但写入被 === undefined 阻断）。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react 当前页淡入。
- Vue 对应 components/vue/pagination.vue：v-model:modelValue / v-model:page-size 或 defaultValue/defaultPageSize，emits update:modelValue、update:pageSize、change；与 React 同样具备 disabled 守卫与同页/同配置去重；无 motion，纯按钮；v-bind="$attrs" 在模板末尾。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/pagination.jsx:1-173",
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
    "scope": "E4a 导航与数据批 50 条用例中 Pagination 5 条（React 3 + Vue 2），覆盖受控/非受控翻页、每页条数切换、点击当前页不重复触发与 disabled 阻止回调；无跨批回归用例；修复后运行该命令通过。"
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
    "未在真实浏览器验证大页码窗口布局换行与 motion 当前页过渡。",
    "页码算法边界（超多页/当前页边缘）仅覆盖 total=95、25、35 与 total=0。",
    "Pagination 本轮修改无独立跨批回归用例，仅由 E4a 批内测试覆盖。"
  ]
}
```

<a id="component-breadcrumb"></a>
## Breadcrumb

稳定ID：`component.breadcrumb`

源码：[components/react/breadcrumb.jsx](./source/components/react/breadcrumb.jsx.txt)、[components/css/breadcrumb.css](./source/components/css/breadcrumb.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要层级路径导航，最后一项用无 href 的 BreadcrumbItem 时由 Breadcrumb 注入 isLast 并输出 aria-current="page"。
- 需要统一分隔符（separator）或使用 slash / arrow 命名变体（CSS 伪元素绘制字形）。
- 需要把 id/data-*/style 等透传到 nav 或 li。

### 何时不用

- 需要默认导入时不要使用：breadcrumb.jsx 只有 Breadcrumb 与 BreadcrumbItem 命名导出。
- 需要自动路由匹配、折叠/省略中间层级或 i18n 链接集成时不要使用：组件纯展示，无路由逻辑。
- 不要依赖 DOM 中末项没有分隔符节点：每个条目都会渲染 .wui-breadcrumb__separator，末项仅由 CSS :last-child 隐藏；自定义样式/无障碍读取时需注意。
- 需要条目自定义图标或下拉菜单时未实现。
- 不要在 Breadcrumb 外直接把 BreadcrumbItem 当非当前项使用却忽略 isLast：独立使用默认 isLast=true，无 href 时会输出 aria-current="page"，需显式传 isLast={false}。

### 所需上下文

- 必须使用命名导出 import { Breadcrumb, BreadcrumbItem } from '../components/react/breadcrumb.jsx'；组件自动引入 ../css/breadcrumb.css。
- 应用入口加载 tokens/dist/wineryui.css；Breadcrumb 通过 Context 向条目提供最终分隔符字形。
- Breadcrumb 通过 Context 向条目提供最终分隔符字形，并用 Children.toArray(children) 后 cloneElement 注入 isLast = index === items.length - 1；Breadcrumb 的 ...rest 在 className/aria-label 之前展开，但 aria-label 被单独解构为 prop。

### 真实导入与路径基准

- {"syntax":"import { Breadcrumb, BreadcrumbItem } from '../components/react/breadcrumb.jsx';","relativeTo":"tests","path":"components/react/breadcrumb.jsx","exportName":"Breadcrumb, BreadcrumbItem","kind":"named"}
- {"syntax":"import '../css/breadcrumb.css';","relativeTo":"components/react","path":"components/css/breadcrumb.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"createContext/useContext 与函数组件"}
- {"path":"components/css/breadcrumb.css","moduleSpecifier":"../css/breadcrumb.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Breadcrumb has no default export and renders link/current items, separators, and rest attrs","minimal":true,"scenario":"最小可用：<Breadcrumb><BreadcrumbItem href=\"/\">首页</BreadcrumbItem><BreadcrumbItem>当前</BreadcrumbItem></Breadcrumb>"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Breadcrumb separator variants map to modifier classes and item separator overrides context","minimal":false,"scenario":"separator=\"arrow\"/\"slash\"、自定义字形与条目覆盖"}
- {"path":"tests/batch-phase3-e3-e4-regression.test.jsx","exportName":"Breadcrumb only marks the last linkless item as aria-current on both platforms","minimal":false,"scenario":"非末项无 href 不输出 aria-current，仅末项输出 aria-current=\"page\"（React cloneElement 注入 isLast / Vue provide 注册队列判断末项）"}

### 属性与默认值

- {"name":"Breadcrumb.separator","type":"string","default":"\"/\"","notes":"分隔符或命名变体 slash/arrow；变体输出字形 \"/\" 或 \">\" 并追加 wui-breadcrumb--separator-<variant> 类。"}
- {"name":"Breadcrumb.className","type":"string","default":"\"\"","notes":"追加到 nav 类列表。"}
- {"name":"Breadcrumb.children","type":"ReactNode","default":"undefined","notes":"通常为 BreadcrumbItem 列表；Breadcrumb 用 Children.toArray 后对有效元素 cloneElement 注入 isLast（index === items.length - 1），渲染在 ol.wui-breadcrumb__list。"}
- {"name":"Breadcrumb[aria-label]","type":"string","default":"\"面包屑导航\"","notes":"nav 的 aria-label；解构后显式传给 nav。"}
- {"name":"Breadcrumb....rest","type":"nav 原生属性","default":"—","notes":"透传到 nav（id/data-*/style/onClick 等）。"}
- {"name":"BreadcrumbItem.href","type":"string","default":"undefined","notes":"truthy 时渲染 <a class=\"wui-breadcrumb__link\" href>；否则渲染 <span class=\"wui-breadcrumb__current\" aria-current={isLast ? \"page\" : undefined}>。"}
- {"name":"BreadcrumbItem.separator","type":"string","default":"undefined","notes":"覆盖上下文分隔符；separator ?? context.separator；空字符串表示不渲染分隔符。"}
- {"name":"BreadcrumbItem.className","type":"string","default":"\"\"","notes":"追加到 li.wui-breadcrumb__item。"}
- {"name":"BreadcrumbItem.isLast","type":"boolean","default":"true","notes":"仅无 href 时影响 aria-current：true 输出 aria-current=\"page\"，false 不输出；在 Breadcrumb 内由父级 cloneElement 按子元素下标覆盖，独立使用默认 true。"}
- {"name":"BreadcrumbItem.children","type":"ReactNode","default":"undefined","notes":"链接/当前页文本内容。"}
- {"name":"BreadcrumbItem....rest","type":"li 原生属性","default":"—","notes":"透传到 li。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"导航点击依赖链接原生行为或 rest 透传 onClick；组件不声明自定义事件。"}

### 插槽

- {"name":"children","notes":"Breadcrumb 接收条目子节点；BreadcrumbItem 接收链接/文本内容；无作用域插槽。"}

### 状态契约

- 无内部状态；根组件把最终字形（命名变体映射或自定义字符串）通过 Context 传给条目，条目自身 separator 优先。
- Breadcrumb 用 Children.toArray(children) 生成列表并 map：对 isValidElement 的子节点 cloneElement 注入 isLast = index === items.length - 1（覆盖子节点自身 isLast）；非元素子节点原样渲染。
- 变体判定仅识别 "slash" 与 "arrow"；其他字符串（包括空串）不追加修饰类，字形按原值渲染。
- 条目 glyph 为 falsy 时不渲染分隔符 span；否则始终渲染（包括最后一个条目），CSS 通过 :last-child 隐藏末项分隔符。
- 无 href 的条目渲染 span.wui-breadcrumb__current，仅当 isLast 为真时输出 aria-current="page"；BreadcrumbItem 独立使用默认 isLast=true，在 Breadcrumb 内只有最后一个子项为 true，非末项无 href 不输出 aria-current。

### 组合约束

- 常放在页面顶部或 Card header 下方；与 Menu 区分：Breadcrumb 仅路径展示，Menu 为导航操作。
- slash/arrow 变体同时输出字形文本与 CSS ::before 伪元素；CSS 隐藏 .separator-text 后只显示伪元素，避免重复。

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

- 分隔符可传任意字符串字形；命名变体通过根类名覆盖 CSS。
- 通过 className/rest 定制 nav 与条目；组件未定义 --wui-breadcrumb-* 局部变量。

### 禁止做法

- 不要使用默认导入：文件无 export default。
- 不要在 Breadcrumb 内给非末项传 isLast={true} 期望输出 aria-current：根组件 cloneElement 会用实际下标覆盖 isLast，只有最后一个子项输出 aria-current="page"。
- 不要在 Breadcrumb 外把 BreadcrumbItem 当非当前项使用却忽略 isLast：独立使用默认 isLast=true，无 href 时会输出 aria-current="page"。
- 不要假设空字符串 separator 会回退默认 "/"：条目级 separator="" 会关闭该条目分隔符；根级传 "" 也会使所有条目无分隔符。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖。
- Vue 对应两个 SFC：breadcrumb.vue（默认导出）+ breadcrumb-item.vue（默认导出），通过 provide/inject 提供分隔符 getter 与 wui-breadcrumb-items 注册队列（registerItem/unregisterItem/isLastItem）判断末项；Vue 同样仅末项无 href 输出 aria-current="page"，独立 BreadcrumbItem 默认 isLast=true；Vue Breadcrumb 支持 className prop 与 $attrs 合并，aria-label 从 attrs 读取默认「面包屑导航」；BreadcrumbItem 支持 className prop 与 $attrs 透传到 li。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/breadcrumb.jsx:1-61",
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

源码：[components/react/menu.jsx](./source/components/react/menu.jsx.txt)、[components/css/menu.css](./source/components/css/menu.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要垂直侧边导航或水平操作菜单，包含选中态（aria-current="true"）与禁用项。
- 需要可展开子菜单（MenuSubmenu），open 受控 + onOpenChange 或 defaultOpen 非受控。
- 需要键盘导航：同级 ↑↓/Home/End 跳过禁用项，Enter/Space 激活，ArrowRight 进入子菜单，ArrowLeft/Escape 退出子菜单并还原焦点。

### 何时不用

- 需要默认导入时不要使用：menu.jsx 只有 Menu / MenuItem / MenuSubmenu 命名导出。
- 需要点击菜单外部关闭子菜单或悬停展开时不要使用：子菜单仅点击/键盘切换，无 outside-click 或 hover 逻辑。
- 不要依赖子菜单收起后其子项从 DOM 移除：ul.wui-menu__submenu-list 始终渲染，由 CSS display:none 隐藏（无 CSS 时子项可见/仍可聚焦）。
- 不要期望子菜单触发器有 aria-controls / aria-labelledby 关联或 roving 激活项在父级受控变化后保持服务端同步：源码未提供。
- 需要多级任意嵌套超过一层、菜单分组标题或危险操作样式时未实现。

### 所需上下文

- 必须命名导入 import { Menu, MenuItem, MenuSubmenu } from '../components/react/menu.jsx'；组件自动引入 ../css/menu.css。
- 应用入口加载 tokens/dist/wineryui.css；Menu 通过 Context 提供 useMenuLevel（activeId、register、moveFocus、focusEdge、focusItem、closeParent）。
- Menu 根 ul 显式设置 role（horizontal→menubar，否则 menu）与 aria-orientation；MenuItem/MenuSubmenu 渲染 li role="menuitem"。
- MenuItem 通过 aria-current="true" 表示选中（非 aria-selected）；禁用项 aria-disabled="true"。

### 真实导入与路径基准

- {"syntax":"import { Menu, MenuItem, MenuSubmenu } from '../components/react/menu.jsx';","relativeTo":"tests","path":"components/react/menu.jsx","exportName":"Menu, MenuItem, MenuSubmenu","kind":"named"}
- {"syntax":"import '../css/menu.css';","relativeTo":"components/react","path":"components/css/menu.css","kind":"component-auto-side-effect"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"createContext/useContext、useId、useLayoutEffect、useState/useCallback/useMemo"}
- {"path":"components/css/menu.css","moduleSpecifier":"../css/menu.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Menu has no default export and renders menubar/menu roles, items, selected/disabled ARIA, icons, and rest attrs","minimal":true,"scenario":"最小可用：<Menu><MenuItem label=\"文件\" /></Menu>"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React Menu keyboard roving skips disabled items and Enter/Space invoke onClick","minimal":false,"scenario":"方向键 roving 跳过禁用项与 Enter/空格回调"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React MenuSubmenu toggles open, keeps child clicks inside list, and focuses child on ArrowRight/Escape","minimal":false,"scenario":"子菜单展开/收起、子项点击与键盘进入/退出"}
- {"path":"tests/batch-e4a-navigation-data.test.jsx","exportName":"React MenuSubmenu controlled open reports intent only, renders closed list, and honors disabled","minimal":false,"scenario":"受控 open 与 disabled 子菜单"}

### 属性与默认值

- {"name":"Menu.mode","type":"string","default":"\"vertical\"","notes":"拼接 wui-menu--<mode>；仅 \"horizontal\" 时 role=menubar + aria-orientation=horizontal，其余 role=menu + vertical。"}
- {"name":"Menu.className","type":"string","default":"\"\"","notes":"追加到 ul.wui-menu。"}
- {"name":"Menu.children","type":"ReactNode","default":"undefined","notes":"MenuItem / MenuSubmenu 列表。"}
- {"name":"Menu....rest","type":"ul 原生属性","default":"—","notes":"在显式 className/role/aria-orientation 之前展开，可传 id/data-*/style；role/aria-orientation 会被组件覆盖。"}
- {"name":"MenuItem.icon","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 span.wui-menu__icon。"}
- {"name":"MenuItem.label","type":"ReactNode","default":"undefined","notes":"始终渲染 span.wui-menu__label（即使未传）。"}
- {"name":"MenuItem.selected","type":"boolean","default":"false","notes":"追加 wui-menu__item--selected 与 aria-current=\"true\"。"}
- {"name":"MenuItem.disabled","type":"boolean","default":"false","notes":"追加 wui-menu__item--disabled、aria-disabled=\"true\"，阻止点击与键盘处理。"}
- {"name":"MenuItem.onClick","type":"(event) => void","default":"undefined","notes":"鼠标点击（非禁用）与 Enter/空格（preventDefault 后）调用。"}
- {"name":"MenuItem.className","type":"string","default":"\"\"","notes":"追加到 li.wui-menu__item。"}
- {"name":"MenuItem.children","type":"ReactNode","default":"undefined","notes":"渲染在 label 之后。"}
- {"name":"MenuItem....rest","type":"li 原生属性","default":"—","notes":"li 开头展开；显式 className/role/aria/onClick/onFocus/onKeyDown/tabIndex 覆盖同名属性。"}
- {"name":"MenuSubmenu.label","type":"ReactNode","default":"undefined","notes":"触发器 label span 内容。"}
- {"name":"MenuSubmenu.open","type":"boolean","default":"undefined","notes":"传入（!== undefined）即受控展开；Boolean(open) 决定显示。"}
- {"name":"MenuSubmenu.defaultOpen","type":"boolean","default":"false","notes":"非受控初始展开状态。"}
- {"name":"MenuSubmenu.onOpenChange","type":"(open: boolean) => void","default":"undefined","notes":"切换/收起意图回调；受控时也调用。"}
- {"name":"MenuSubmenu.onClick","type":"(event) => void","default":"undefined","notes":"点击触发器（非子菜单列表内）或 Enter/空格时调用。"}
- {"name":"MenuSubmenu.disabled","type":"boolean","default":"false","notes":"阻止点击/键盘处理，aria-disabled=\"true\"。"}
- {"name":"MenuSubmenu.className","type":"string","default":"\"\"","notes":"追加到 li.wui-menu__submenu。"}
- {"name":"MenuSubmenu.children","type":"ReactNode","default":"undefined","notes":"渲染在 ul.wui-menu__submenu-list role=menu 内，始终渲染。"}
- {"name":"MenuSubmenu....rest","type":"li 原生属性","default":"—","notes":"li 开头展开，显式属性覆盖同名项。"}

### 事件签名

- {"name":"MenuItem.onClick","signature":"(event) => void","notes":"鼠标点击与 Enter/空格均调用；禁用时不调用。"}
- {"name":"MenuSubmenu.onOpenChange","signature":"(open: boolean) => void","notes":"点击/Enter/空格切换、Escape/ArrowLeft 收起、子项 Escape/ArrowLeft 经 requestClose 收起时调用。"}
- {"name":"MenuSubmenu.onClick","signature":"(event) => void","notes":"点击触发器或 Enter/空格调用；子菜单列表内点击会提前 return 不触发。"}

### 插槽

- {"name":"children","notes":"Menu 接收菜单项；MenuItem 的 children 渲染在 label 后；MenuSubmenu 的 children 渲染在 submenu-list。"}

### 状态契约

- useMenuLevel：register(id, element, disabled) 维护 Map 并触发 version；orderedItems 按 compareDocumentPosition 排序；enabledItems 过滤 disabled；useLayoutEffect 在 activeId 失效时回落到首个可用项。
- roving tabindex：当前 activeId 项 tabIndex=0，其余 -1；独立 MenuItem（无 Menu Context）时 tabIndex = disabled ? -1 : 0 但键盘处理因 !level 直接返回；禁用项不参与 moveFocus。
- moveFocus 夹取不循环；focusEdge 跳首/尾；focusItem 同时 setActiveId 与 element.focus()。
- MenuSubmenu 拥有独立 childLevel（useMenuLevel），requestClose 收起自己并把焦点还给触发器；onClick/onKeyDown 对 .wui-menu__submenu-list 内的目标提前返回避免冒泡重复处理。
- 子菜单列表无 v-if：始终渲染，display 由 CSS .wui-menu__submenu--open > .wui-menu__submenu-list 控制；没有 outside-click / hover 关闭。
- 受控 open：isOpen = controlled ? Boolean(open) : innerOpen；setOpen 在受控时仍调用 onOpenChange(next) 但不写内部状态。

### 组合约束

- 适合侧边导航与操作菜单；水平模式切换 flex-direction row 并 role=menubar。
- 子菜单触发器右侧展开指示由 CSS ::after content "\203A" 绘制，展开旋转 90deg；无 JS 图标。
- 与 Breadcrumb/Pagination 区分：Menu 用于导航操作，含键盘与展开交互，无路由。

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

- 通过 mode/className/rest 定制容器；菜单项 icon/label/children 可传 ReactNode。
- CSS 类名固定（wui-menu__item / __icon / __label / __submenu / __submenu-list 等）。
- 组件未定义 --wui-menu-* 局部变量。

### 禁止做法

- 不要默认导入 Menu/MenuItem/MenuSubmenu：文件只有命名导出。
- 不要依赖外部点击、鼠标移出或 Tab 离开自动关闭子菜单：源码未实现。
- 不要给 Menu 传 role/aria-orientation 期望覆盖：展开 ...rest 后显式设置会覆盖它们。
- 不要在子菜单列表内点击后依赖触发器 onClick 再次触发：目标位于 .wui-menu__submenu-list 时 handleClick 提前返回。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖。
- Vue 对应 menu.vue（默认导出 + 命名导出 createMenuLevel）与 menu-item.vue（单组件通过 submenu prop 渲染子菜单）；Vue 用 DOM tabindex 直接操作 roving，emits click/update:open/openChange，子菜单分支固定渲染 ul 且忽略 icon/selected props；provide childLevel 仅在初始 submenu=true 时执行。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/menu.jsx:1-304",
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
    "scope": "E4a 导航与数据批 50 条用例（React + Vue 19 个组件用例）；本轮运行 npx vitest run tests/batch-e4a-navigation-data.test.jsx 全部通过。"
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
    "子菜单关闭时依赖 CSS display:none；在无样式环境子项仍在 DOM，已由测试记录。",
    "未验证真实浏览器中长菜单滚动、RTL、触屏与读屏 menubar 语义。",
    "未覆盖动态增删菜单项时 activeId 回落与 DOM 顺序重排的边界。"
  ]
}
```
