# WineryUI batch-a-vue AI契约

从 contracts/batch-a-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-space"></a>
## Space

稳定ID：`component.space`

源码：[components/vue/space.vue](./source/components/vue/space.vue.txt)、[components/css/space.css](./source/components/css/space.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 在一组相邻元素之间建立一致的水平或垂直间距。
- 需要按对齐方式排列一组异构子元素。
- 需要在子元素之间插入分隔元素而不想自己写 flex 布局。

### 何时不用

- 需要响应式断点或栅格占位时改用 Grid。
- 单个元素的外边距不需要容器。

### 所需上下文

- Vue 3 SFC 编译环境；当前仓库使用 vue 3.5.47 与 @vitejs/plugin-vue 5.2.4。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 space.css。
- Space 是纯布局容器，不渲染任何可聚焦控件。

### 真实导入与路径基准

- {"syntax":"import { Space } from '../components/vue/space.vue';","relativeTo":"tests","path":"components/vue/space.vue","exportName":"Space","kind":"named"}
- {"syntax":"import WuiSpace from '../components/vue/space.vue';","relativeTo":"tests","path":"components/vue/space.vue","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props/emits/template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/space.css","moduleSpecifier":"../css/space.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-a-layout-time.test.jsx","exportName":"Vue Space renders children with the same DOM order and split handling","minimal":true,"scenario":"最小可用：两子元素 + 分隔符"}

### 属性与默认值

- {"name":"direction","type":"string","default":"'horizontal'","notes":"horizontal 或 vertical；其它值按 horizontal 处理。"}
- {"name":"size","type":"string | number","default":"'sm'","notes":"预设值输出 wui-space--sm/md/lg；数字值直接作为内联 gap 的像素值。"}
- {"name":"align","type":"string","default":"''","notes":"'start' | 'end' | 'center' | 'baseline'；空字符串表示不对齐。"}
- {"name":"wrap","type":"boolean","default":"false","notes":"为真时输出 wui-space--wrap。"}
- {"name":"split","type":"string | number | object","default":"null","notes":"插入到相邻子元素之间的分隔内容，渲染为 span.wui-space__split 且带 aria-hidden。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-space 之后；原生 class 由 $attrs 透传。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 rest 透传。"}

### 插槽

- {"name":"default","usage":"作为 flex item 直接渲染的子元素，不额外包一层；DOM 顺序可预测。"}

### 状态契约

- 无内部状态：Space 完全由 props 决定渲染。
- 插槽内容中的注释节点与纯空白文本节点会被过滤后再排序。

### 组合约束

- 可与 Grid 组合：GridItem 作为默认插槽的子元素。
- Space 不创建可聚焦元素；焦点顺序由子元素自身决定。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"sm/md/lg 三档 gap 与局部变量的换算基数"}
- {"name":"--winery-text-muted","usage":"分隔元素文字颜色"}
- {"name":"--wui-space-gap","usage":"space.css 局部变量，默认 base-unit×1；sm/md/lg 变体各自覆盖，数字 size 走内联 gap"}

### 允许定制

- 用 className 或 $attrs 追加布局类；不要删除 wui-space 基础类。
- 需要统一主题时优先使用 sm/md/lg 预设。

### 禁止做法

- 不要用 Space 模拟栅格列宽；列宽用 Grid。
- 不要依赖原生与框架事件混用；Space 没有事件。

### 跨平台及环境适配

- Vue 3 SFC；不依赖 Vue 独有的响应式 API 之外的能力。
- React 对应组件为 components/react/space.jsx，props 与 DOM 顺序一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/space.vue:1-76",
      "components/css/space.css:1-51"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-a-layout-time.test.jsx"
    ],
    "command": "npx vitest run tests/batch-a-layout-time.test.jsx",
    "scope": "本批 52 条用例全部通过：受控与非受控语义、禁用与 disabledTime/disabledDate、键盘操作、回调参数、DOM 结构与类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归；绝对定位气泡未验证视口边界与碰撞翻转。",
    "未验证屏幕阅读器对 treeitem 半选态与时间面板 listbox 的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```

<a id="component-grid"></a>
## Grid

稳定ID：`component.grid`

源码：[components/vue/grid.vue](./source/components/vue/grid.vue.txt)、[components/css/grid.css](./source/components/css/grid.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要 24 栅格的列宽与偏移布局。
- 需要控制行内对齐与列间距。

### 何时不用

- 只需要简单间距时用 Space。
- 需要响应式断点时当前实现不提供。

### 所需上下文

- Vue 3 SFC 编译环境。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 grid.css。
- Grid 与 GridItem 必须成对使用。

### 真实导入与路径基准

- {"syntax":"import { Grid } from '../components/vue/grid.vue';","relativeTo":"tests","path":"components/vue/grid.vue","exportName":"Grid","kind":"named"}
- {"syntax":"import WuiGrid from '../components/vue/grid.vue';","relativeTo":"tests","path":"components/vue/grid.vue","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}
- {"syntax":"import { GridItem } from '../components/vue/grid.vue';","relativeTo":"tests","path":"components/vue/grid.vue","exportName":"GridItem","kind":"named"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props/emits/template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/grid.css","moduleSpecifier":"../css/grid.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-a-layout-time.test.jsx","exportName":"Vue Grid renders the row and GridItem columns with the same variables","minimal":true,"scenario":"最小可用：一列 + gutter"}

### 属性与默认值

- {"name":"gutter","type":"number | number[]","default":"0","notes":"水平与垂直间距；数组形式为 [水平, 垂直]。写入 --wui-grid-gutter-x / --wui-grid-gutter-y。"}
- {"name":"justify","type":"string","default":"'start'","notes":"'start' | 'center' | 'end' | 'space-between'；映射到 justify-content。"}
- {"name":"align","type":"string","default":"'top'","notes":"'top' | 'middle' | 'bottom'；映射到 align-items。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-grid 之后。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 rest 透传。"}

### 插槽

- {"name":"default","usage":"行内内容，通常是 GridItem。"}

### 状态契约

- 无内部状态：行与列完全由 props 决定。
- span 会被钳制到 1-24；offset 小于 0 按 0 处理。

### 组合约束

- GridItem 必须放在 Grid 内部；单独使用时列宽按默认 24 跨计算。
- Grid 可以嵌套在 Grid 内实现嵌套栅格。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gutter 默认值与 item 内边距的换算基数"}
- {"name":"--wui-grid-gutter-x","usage":"grid.css 局部变量，默认 base-unit×2；Grid 内联样式按 gutter 覆盖"}
- {"name":"--wui-grid-gutter-y","usage":"grid.css 局部变量，默认 base-unit×2；Grid 内联样式按 gutter 覆盖"}
- {"name":"--wui-grid-item-offset","usage":"grid.css 局部变量，默认 0；GridItem 内联样式按 offset 覆盖"}
- {"name":"--wui-grid-item-span","usage":"grid.css 局部变量，默认 24；GridItem 内联样式按 span 覆盖"}

### 允许定制

- 用 className 或 $attrs 追加布局类；不要删除 wui-grid 基础类。
- gutter 会转为内联 CSS 变量，可在外部用 style 覆盖同名变量。

### 禁止做法

- 不要假设响应式断点存在。
- 不要在 GridItem 上直接写 width 覆盖栅格计算。

### 跨平台及环境适配

- Vue 3 SFC；GridItem 由同文件的具名导出提供。
- React 对应组件为 components/react/grid.jsx，同文件导出 Grid 与 GridItem。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/grid.vue:1-85",
      "components/css/grid.css:1-50"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-a-layout-time.test.jsx"
    ],
    "command": "npx vitest run tests/batch-a-layout-time.test.jsx",
    "scope": "本批 52 条用例全部通过：受控与非受控语义、禁用与 disabledTime/disabledDate、键盘操作、回调参数、DOM 结构与类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归；绝对定位气泡未验证视口边界与碰撞翻转。",
    "未验证屏幕阅读器对 treeitem 半选态与时间面板 listbox 的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```

<a id="component-time-picker"></a>
## TimePicker

稳定ID：`component.time-picker`

源码：[components/vue/time-picker.vue](./source/components/vue/time-picker.vue.txt)、[components/css/time-picker.css](./source/components/css/time-picker.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要选择时、分（可选秒）且不希望使用原生 input[type=time]。
- 需要按 step 限制可选粒度。

### 何时不用

- 需要日期与时间一起选择时用 DatePicker。
- 需要自由文本输入时间时用普通受控输入框。

### 所需上下文

- Vue 3 SFC 编译环境。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 time-picker.css。
- modelValue 必须是 "HH:mm" 或 "HH:mm:ss"；非法字符串按未选中处理。

### 真实导入与路径基准

- {"syntax":"import { TimePicker } from '../components/vue/time-picker.vue';","relativeTo":"tests","path":"components/vue/time-picker.vue","exportName":"TimePicker","kind":"named"}
- {"syntax":"import WuiTimePicker from '../components/vue/time-picker.vue';","relativeTo":"tests","path":"components/vue/time-picker.vue","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props/emits/template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/time-picker.css","moduleSpecifier":"../css/time-picker.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-a-layout-time.test.jsx","exportName":"Vue TimePicker emits update:modelValue and change with the same payload","minimal":true,"scenario":"最小可用：打开面板并选小时"}

### 属性与默认值

- {"name":"modelValue","type":"string | undefined","default":"undefined","notes":"传入即为受控；显示由它决定，组件不会自行更新显示值。"}
- {"name":"defaultValue","type":"string | null","default":"null","notes":"非受控模式的初始值。"}
- {"name":"format","type":"string","default":"'HH:mm'","notes":"'HH:mm' | 'HH:mm:ss'；决定显示与上报精度，为 HH:mm:ss 时面板出现第三列秒。"}
- {"name":"hourStep","type":"number","default":"1","notes":"小时可选步长，小于 1 按 1 处理。"}
- {"name":"minuteStep","type":"number","default":"1","notes":"分钟可选步长，小于 1 按 1 处理。"}
- {"name":"secondStep","type":"number","default":"1","notes":"秒可选步长，小于 1 按 1 处理。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用触发按钮，面板不再打开。"}
- {"name":"disabledTime","type":"function | null","default":"null","notes":"(hour, minute, second) => boolean；返回 true 表示该时刻不可选。"}
- {"name":"placeholder","type":"string","default":"'选择时间'","notes":"未选中时的占位文字。"}
- {"name":"allowClear","type":"boolean","default":"true","notes":"有值时显示清除按钮。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-time-picker 之后。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string | null) => void","notes":"按 format 精度输出选中值；清除时为 null。与 v-model 配合。"}
- {"name":"change","signature":"(value: string | null, timeString: string) => void","notes":"与 React onChange 同义：value 按 format 精度，timeString 始终为 HH:mm:ss；清除时 timeString 为空串。"}
- {"name":"openChange","signature":"(open: boolean) => void","notes":"面板打开或关闭时上报。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 受控判定：modelValue !== undefined。受控时组件只 emit 不自行改值。
- 非受控时内部保存 defaultValue 与后续选择结果。
- 面板草稿值与已确认值分离：面板内移动高亮不立即 emit，点击选项才 emit。

### 组合约束

- 可放在表单中作为字段；需要在提交时取值应由父级持有受控 modelValue。
- 面板为 role="dialog"，三列各自是 role="listbox"。

### 设计令牌

- {"name":"--winery-accent","usage":"选中时刻的描边与文字颜色"}
- {"name":"--winery-border","usage":"触发器、面板与选项的描边"}
- {"name":"--winery-focus","usage":"2px 可见焦点轮廓"}
- {"name":"--winery-font-body","usage":"触发器与选项文字字体"}
- {"name":"--winery-layout-base-unit","usage":"内边距、列宽与列间距的换算基数"}
- {"name":"--winery-radius-card","usage":"面板圆角"}
- {"name":"--winery-radius-control","usage":"选项与清除按钮圆角"}
- {"name":"--winery-radius-input","usage":"触发器圆角"}
- {"name":"--winery-shadow-overlay","usage":"浮层面板阴影"}
- {"name":"--winery-surface","usage":"触发器与选项背景"}
- {"name":"--winery-surface-alt","usage":"选项 hover 与选中背景"}
- {"name":"--winery-text","usage":"选项文字颜色"}
- {"name":"--winery-text-body-size","usage":"触发器与选项字号"}
- {"name":"--winery-text-muted","usage":"占位文字与禁用选项颜色"}

### 允许定制

- 用 className 或 $attrs 追加样式；不要删除 wui-time-picker 基础类。
- 步长用 hourStep/minuteStep/secondStep，不要改 CSS。

### 禁止做法

- 不要使用原生 input[type=time]，浏览器差异大且无法统一键盘行为。
- 不要伪造 change 事件；只有点击选项或清除才 emit。
- 不要把 update:modelValue 与 change 混成同一个语义。

### 跨平台及环境适配

- Vue 3 SFC；不使用原生时间输入控件。
- React 对应组件为 components/react/time-picker.jsx。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/time-picker.vue:1-274",
      "components/css/time-picker.css:1-119"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-a-layout-time.test.jsx"
    ],
    "command": "npx vitest run tests/batch-a-layout-time.test.jsx",
    "scope": "本批 52 条用例全部通过：受控与非受控语义、禁用与 disabledTime/disabledDate、键盘操作、回调参数、DOM 结构与类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归；绝对定位气泡未验证视口边界与碰撞翻转。",
    "未验证屏幕阅读器对 treeitem 半选态与时间面板 listbox 的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```

<a id="component-calendar"></a>
## Calendar

稳定ID：`component.calendar`

源码：[components/vue/calendar.vue](./source/components/vue/calendar.vue.txt)、[components/css/calendar.css](./source/components/css/calendar.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要独立月视图日历面板，不依赖输入框。
- 需要按日期禁用可选范围。

### 何时不用

- 需要日期与时间一起选择时用 DatePicker。
- 只需要展示不可交互的月份概览时不需要本组件。

### 所需上下文

- Vue 3 SFC 编译环境。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 calendar.css。
- modelValue / defaultValue 支持 Date 或 "YYYY-MM-DD" 字符串。

### 真实导入与路径基准

- {"syntax":"import { Calendar } from '../components/vue/calendar.vue';","relativeTo":"tests","path":"components/vue/calendar.vue","exportName":"Calendar","kind":"named"}
- {"syntax":"import WuiCalendar from '../components/vue/calendar.vue';","relativeTo":"tests","path":"components/vue/calendar.vue","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props/emits/template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/calendar.css","moduleSpecifier":"../css/calendar.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-a-layout-time.test.jsx","exportName":"Vue Calendar emits select and panelChange with Date payloads","minimal":true,"scenario":"最小可用：受控选中某一天"}

### 属性与默认值

- {"name":"modelValue","type":"Date | string | undefined","default":"undefined","notes":"传入即为受控；面板跟随该值所在月份。"}
- {"name":"defaultValue","type":"Date | string | null","default":"null","notes":"非受控模式的初始选中日期。"}
- {"name":"disabledDate","type":"function | null","default":"null","notes":"(date: Date) => boolean；返回 true 的日期被 disabled 且不可选中。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-calendar 之后。"}

### 事件签名

- {"name":"update:modelValue","signature":"(date: Date) => void","notes":"选中日期后 emit 的 Date 对象；与 v-model 配合。"}
- {"name":"select","signature":"(date: Date) => void","notes":"与 React onSelect 同义：用户点击可选日期时触发。"}
- {"name":"panelChange","signature":"(date: Date) => void","notes":"与 React onPanelChange 同义：可见月份变化时触发，参数为该月第一天的 Date。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 受控判定：modelValue !== undefined。
- 面板始终渲染 42 个日期格（6 行 7 列），相邻月份日期以 wui-calendar__day--other-month 标注。
- 当前月份以 aria-current="date" 标注今天；选中日以 aria-selected 与 wui-calendar__day--selected 标注。

### 组合约束

- 可作为独立面板放在弹层中；自身不管理开合。
- 键盘：方向键移动焦点日，PageUp/PageDown 翻月，Enter 或空格选中。

### 设计令牌

- {"name":"--winery-accent","usage":"今天与选中日期的描边和文字"}
- {"name":"--winery-accent-contrast","usage":"选中日期填充上的文字颜色"}
- {"name":"--winery-border","usage":"日历外框、导航按钮与日格描边"}
- {"name":"--winery-focus","usage":"2px 可见焦点轮廓"}
- {"name":"--winery-font-body","usage":"日历文字字体"}
- {"name":"--winery-layout-base-unit","usage":"内边距与日格尺寸的换算基数"}
- {"name":"--winery-radius-card","usage":"日历外框圆角"}
- {"name":"--winery-radius-control","usage":"日期按钮与导航按钮圆角"}
- {"name":"--winery-surface","usage":"日历背景与按钮背景"}
- {"name":"--winery-surface-alt","usage":"日期按钮 hover 背景"}
- {"name":"--winery-text","usage":"日期文字颜色"}
- {"name":"--winery-text-body-size","usage":"日期数字字号"}
- {"name":"--winery-text-caption-size","usage":"星期与今天按钮字号"}
- {"name":"--winery-text-label-size","usage":"月份标题字号"}
- {"name":"--winery-text-label-weight","usage":"月份标题字重"}
- {"name":"--winery-text-muted","usage":"星期与相邻月份日期颜色"}
- {"name":"--winery-text-secondary","usage":"导航与今天按钮文字颜色"}
- {"name":"--wui-calendar-cell-size","usage":"calendar.css 局部变量，默认 base-unit×4.5；日格宽高"}
- {"name":"--wui-calendar-day-border","usage":"calendar.css 局部变量，默认 base-unit×0.125 solid transparent；日格描边"}

### 允许定制

- 用 className 或 $attrs 追加样式；不要删除 wui-calendar 基础类。
- 改用 className 覆盖 wui-calendar--large/--small 等变体。

### 禁止做法

- 不要假设组件会自己打开；开合由外部控制。
- 不要在受控用法下期待组件自行改变 modelValue。

### 跨平台及环境适配

- Vue 3 SFC。
- React 对应组件为 components/react/calendar.jsx。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/calendar.vue:1-181",
      "components/css/calendar.css:1-158"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-a-layout-time.test.jsx"
    ],
    "command": "npx vitest run tests/batch-a-layout-time.test.jsx",
    "scope": "本批 52 条用例全部通过：受控与非受控语义、禁用与 disabledTime/disabledDate、键盘操作、回调参数、DOM 结构与类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归；绝对定位气泡未验证视口边界与碰撞翻转。",
    "未验证屏幕阅读器对 treeitem 半选态与时间面板 listbox 的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```

<a id="component-tree-select"></a>
## TreeSelect

稳定ID：`component.tree-select`

源码：[components/vue/tree-select.vue](./source/components/vue/tree-select.vue.txt)、[components/css/tree-select.css](./source/components/css/tree-select.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要从层级数据里选择节点。
- 需要多选并联动勾选子节点。

### 何时不用

- 层级只有一两层时用 Select 更简单。
- 需要展示完整树而不做选择时用 Tree。

### 所需上下文

- Vue 3 SFC 编译环境。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 tree-select.css。
- treeData 节点结构为 {key, title, children?, disabled?}，key 必须唯一。

### 真实导入与路径基准

- {"syntax":"import { TreeSelect } from '../components/vue/tree-select.vue';","relativeTo":"tests","path":"components/vue/tree-select.vue","exportName":"TreeSelect","kind":"named"}
- {"syntax":"import WuiTreeSelect from '../components/vue/tree-select.vue';","relativeTo":"tests","path":"components/vue/tree-select.vue","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}
- {"syntax":"import { TreeSelectNode } from '../components/vue/tree-select.vue';","relativeTo":"tests","path":"components/vue/tree-select.vue","exportName":"TreeSelectNode","kind":"named"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props/emits/template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/tree-select.css","moduleSpecifier":"../css/tree-select.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-a-layout-time.test.jsx","exportName":"Vue TreeSelect renders its own nodes and emits select","minimal":true,"scenario":"最小可用：打开面板并选中节点"}

### 属性与默认值

- {"name":"modelValue","type":"string | string[] | undefined","default":"undefined","notes":"单选是 key 字符串，多选是 key 数组；传入即为受控。"}
- {"name":"defaultValue","type":"string | string[] | undefined","default":"undefined","notes":"非受控模式的初始值；未传时多选为 []、单选为 null。"}
- {"name":"multiple","type":"boolean","default":"false","notes":"为真时节点前显示勾选框，change 上报数组。"}
- {"name":"treeData","type":"object[]","default":"() => []","notes":"树数据源，节点结构 {key, title, children?, disabled?}；默认返回空数组。"}
- {"name":"placeholder","type":"string","default":"'请选择'","notes":"未选中时的占位文字。"}
- {"name":"allowClear","type":"boolean","default":"true","notes":"有选中项时显示清除按钮。"}
- {"name":"searchable","type":"boolean","default":"false","notes":"为真时面板顶部显示搜索框，按 title 过滤。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用触发器，面板不再打开。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-tree-select 之后。"}

### 事件签名

- {"name":"update:modelValue","signature":"(value: string | string[] | null) => void","notes":"单选上报 key 字符串，多选上报 key 数组；与 v-model 配合。"}
- {"name":"change","signature":"(value: string | string[] | null, keys: string | string[] | null) => void","notes":"与 React onChange 同义，第二个参数与第一个相同。"}
- {"name":"openChange","signature":"(open: boolean) => void","notes":"面板打开或关闭时上报。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 受控判定：modelValue !== undefined。
- 勾选父节点会级联到全部后代；取消勾选同样级联移除。
- 父节点在后代被部分勾选时为半选态，节点 aria-checked="mixed"。
- disabled 节点既不可选也不可勾选，事件不会触发。
- 搜索时命中节点及其祖先保留，其余剔除，并自动展开命中的祖先。

### 组合约束

- 自带节点渲染，同文件具名导出 TreeSelectNode，不复用 components/vue/tree.vue。
- 面板内 role="tree"，节点 role="treeitem" 带 aria-level / aria-expanded / aria-selected / aria-checked。

### 设计令牌

- {"name":"--winery-accent","usage":"勾选框主题色与选中节点左侧标记"}
- {"name":"--winery-border","usage":"触发器、面板与搜索框描边"}
- {"name":"--winery-focus","usage":"2px 可见焦点轮廓"}
- {"name":"--winery-font-body","usage":"触发器、面板与节点文字字体"}
- {"name":"--winery-layout-base-unit","usage":"内边距与缩进层级的换算基数"}
- {"name":"--winery-radius-card","usage":"面板圆角"}
- {"name":"--winery-radius-control","usage":"清除按钮与节点圆角"}
- {"name":"--winery-radius-input","usage":"触发器与搜索框圆角"}
- {"name":"--winery-shadow-overlay","usage":"浮层面板阴影"}
- {"name":"--winery-surface","usage":"触发器与面板背景"}
- {"name":"--winery-surface-alt","usage":"节点 hover 与选中背景"}
- {"name":"--winery-text","usage":"触发器与节点文字颜色"}
- {"name":"--winery-text-body-size","usage":"触发器与节点字号"}
- {"name":"--winery-text-caption-size","usage":"展开箭头字号"}
- {"name":"--winery-text-muted","usage":"占位文字颜色"}
- {"name":"--winery-text-secondary","usage":"展开箭头颜色"}

### 允许定制

- 用 className 或 $attrs 追加样式；不要删除 wui-tree-select 基础类。
- 节点标题直接来自 treeData 的 title。

### 禁止做法

- 不要修改或依赖 components/vue/tree.vue 的内部实现。
- 不要在 disabled 节点上做交互假设。
- 不要伪造 change 事件；只有选择、勾选与清除才 emit。

### 跨平台及环境适配

- Vue 3 SFC；TreeSelectNode 由同文件的具名导出提供。
- React 对应组件为 components/react/tree-select.jsx。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/tree-select.vue:1-355",
      "components/css/tree-select.css:1-175"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-a-layout-time.test.jsx"
    ],
    "command": "npx vitest run tests/batch-a-layout-time.test.jsx",
    "scope": "本批 52 条用例全部通过：受控与非受控语义、禁用与 disabledTime/disabledDate、键盘操作、回调参数、DOM 结构与类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归；绝对定位气泡未验证视口边界与碰撞翻转。",
    "未验证屏幕阅读器对 treeitem 半选态与时间面板 listbox 的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```

<a id="component-popconfirm"></a>
## PopConfirm

稳定ID：`component.popconfirm`

源码：[components/vue/popconfirm.vue](./source/components/vue/popconfirm.vue.txt)、[components/css/popconfirm.css](./source/components/css/popconfirm.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 删除等破坏性操作需要就地二次确认。
- 确认文案很短，不需要完整对话框。

### 何时不用

- 需要填写表单或阅读长文时用 Modal。
- 需要常驻说明时用 Popover。

### 所需上下文

- Vue 3 SFC 编译环境。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 popconfirm.css。
- 默认插槽是触发元素，通常是一个 button。

### 真实导入与路径基准

- {"syntax":"import { PopConfirm } from '../components/vue/popconfirm.vue';","relativeTo":"tests","path":"components/vue/popconfirm.vue","exportName":"PopConfirm","kind":"named"}
- {"syntax":"import WuiPopConfirm from '../components/vue/popconfirm.vue';","relativeTo":"tests","path":"components/vue/popconfirm.vue","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props/emits/template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/popconfirm.css","moduleSpecifier":"../css/popconfirm.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-a-layout-time.test.jsx","exportName":"Vue PopConfirm opens, confirms and cancels","minimal":true,"scenario":"最小可用：打开气泡并确认"}

### 属性与默认值

- {"name":"title","type":"string","default":"\"\"","notes":"气泡标题，作为 aria-labelledby 指向的节点。"}
- {"name":"description","type":"string","default":"\"\"","notes":"气泡描述文字。"}
- {"name":"okText","type":"string","default":"'确定'","notes":"确认按钮文字。"}
- {"name":"cancelText","type":"string","default":"'取消'","notes":"取消按钮文字。"}
- {"name":"placement","type":"string","default":"'top'","notes":"'top' | 'bottom' | 'left' | 'right'；输出 wui-popconfirm--{placement} 修饰类。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"为真时点击触发元素不打开气泡。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-popconfirm 之后。"}

### 事件签名

- {"name":"confirm","signature":"() => void","notes":"与 React onConfirm 同义：点击确认按钮时触发，随后关闭气泡并把焦点还给触发元素。"}
- {"name":"cancel","signature":"() => void","notes":"与 React onCancel 同义：点击取消按钮时触发，随后关闭气泡并把焦点还给触发元素。"}

### 插槽

- {"name":"default","usage":"触发元素，渲染在 span.wui-popconfirm__trigger 内。"}

### 状态契约

- 仅有开合状态，由内部持有；组件不提供受控开合 prop。
- 关闭路径有三种：确认、取消、Esc 或点击外部；Esc 与外部点击只关闭，不触发 confirm/cancel。
- 气泡打开时焦点移到确认按钮；关闭后焦点回到触发元素。

### 组合约束

- 气泡是 role="dialog"，通过 aria-labelledby / aria-describedby 关联标题与描述。
- 定位使用 absolute + 方位修饰类，不做碰撞翻转与视口自适应。

### 设计令牌

- {"name":"--winery-accent","usage":"确认按钮背景与描边"}
- {"name":"--winery-accent-contrast","usage":"确认按钮文字颜色"}
- {"name":"--winery-border","usage":"气泡与按钮描边"}
- {"name":"--winery-focus","usage":"2px 可见焦点轮廓"}
- {"name":"--winery-font-body","usage":"气泡文字字体"}
- {"name":"--winery-layout-base-unit","usage":"内边距、气泡宽度与偏移的换算基数"}
- {"name":"--winery-radius-card","usage":"气泡圆角"}
- {"name":"--winery-radius-control","usage":"按钮圆角"}
- {"name":"--winery-shadow-overlay","usage":"气泡阴影"}
- {"name":"--winery-surface","usage":"气泡与按钮背景"}
- {"name":"--winery-surface-alt","usage":"按钮 hover 背景"}
- {"name":"--winery-text","usage":"气泡与按钮文字颜色"}
- {"name":"--winery-text-body-size","usage":"气泡描述与按钮字号"}
- {"name":"--winery-text-label-size","usage":"气泡标题字号"}
- {"name":"--winery-text-label-weight","usage":"气泡标题字重"}
- {"name":"--winery-text-secondary","usage":"气泡描述文字颜色"}

### 允许定制

- 用 className 或 $attrs 追加样式；不要删除 wui-popconfirm 基础类。
- 按钮文案用 okText/cancelText。

### 禁止做法

- 不要修改或依赖 components/vue/popover.vue；本组件自带定位实现。
- 不要把破坏性确认改成只有 hover 提示。
- 不要在 Esc 与外部点击路径上伪造 cancel。

### 跨平台及环境适配

- Vue 3 SFC。
- React 对应组件为 components/react/popconfirm.jsx。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/popconfirm.vue:1-132",
      "components/css/popconfirm.css:1-97"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-a-layout-time.test.jsx"
    ],
    "command": "npx vitest run tests/batch-a-layout-time.test.jsx",
    "scope": "本批 52 条用例全部通过：受控与非受控语义、禁用与 disabledTime/disabledDate、键盘操作、回调参数、DOM 结构与类名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器视觉回归；绝对定位气泡未验证视口边界与碰撞翻转。",
    "未验证屏幕阅读器对 treeitem 半选态与时间面板 listbox 的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```
