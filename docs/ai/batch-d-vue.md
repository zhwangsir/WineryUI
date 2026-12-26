# WineryUI batch-d-vue AI契约

从 contracts/batch-d-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-row"></a>
## Row

稳定ID：`component.row`

源码：[components/vue/row.vue](./source/components/vue/row.vue.txt)、[components/css/row.css](./source/components/css/row.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把一组子元素排成一行并控制主轴分布（justify）与交叉轴对齐（align）。
- 需要按顺序给不同子元素分配 flex 权重（weights 写 flex-grow）。
- 需要 A2UI Basic Catalog v1 的 Row 根：官方目录要求布局用 Row / Column 组织其它组件。

### 何时不用

- 需要 24 栅格列宽与 offset 时用 Grid。
- 只需要相邻元素之间的间距时用 Space。
- 需要响应式断点时当前实现不提供，不要假设会自动换行。

### 所需上下文

- Vue 3 SFC 编译环境；当前仓库使用 vue 3.5.47 与 @vitejs/plugin-vue 5.2.4。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 row.css。
- Row / Column 是纯布局容器，不渲染任何可聚焦控件，也不提供交互语义。
- gap 为数字时由调用方决定像素值；预设 sm / md / lg 的单位来自 --winery-layout-base-unit。

### 真实导入与路径基准

- {"syntax":"import WuiRow from '../components/vue/row.vue';","relativeTo":"tests","path":"components/vue/row.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props / template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/row.css","moduleSpecifier":"../css/row.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-d-layout.test.jsx","exportName":"Vue Row renders the default root class and default variant classes","minimal":true,"scenario":"最小可用：两个子元素 + 默认 justify / align / gap"}

### 属性与默认值

- {"name":"justify","type":"string","default":"'start'","notes":"'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly' | 'stretch'；映射到 justify-content，stretch 回退为 flex-start。"}
- {"name":"align","type":"string","default":"'stretch'","notes":"'start' | 'center' | 'end' | 'stretch'；映射到 align-items。"}
- {"name":"gap","type":"string | number","default":"'md'","notes":"'sm' | 'md' | 'lg' | number；预设输出 wui-' + name + '--gap-sm/md/lg，数字值写入 --wui-' + name + '-gap 内联变量。"}
- {"name":"wrap","type":"boolean","default":"false","notes":"为真时输出 wui-row--wrap。"}
- {"name":"weights","type":"array | undefined","default":"undefined","notes":"给定时按顺序把每个子元素包一层 div.wui-row__item 并写入 flex-grow；不给定时子元素直接作为 flex item，不包任何一层。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-row 之后；原生 class 由 $attrs 透传。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 $attrs 透传。"}

### 插槽

- {"name":"default","usage":"作为 flex item 渲染的子元素；weights 未给定时不额外包层，DOM 顺序可预测。"}

### 状态契约

- 无内部状态：完全由 props 决定渲染。
- justify / align / gap 取值未知时回退到 start / stretch / md。
- weights 数组长度短于子元素数量时，多出来的子元素 flex-grow 按 0 处理。
- 插槽内容中的注释节点与纯空白文本节点会被过滤后再渲染。

### 组合约束

- 可与 Space / Grid 组合：GridItem 作为默认插槽的子元素。
- 不创建可聚焦元素；焦点顺序由子元素自身决定。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gap 的 sm / md / lg 三档与 --wui-row-gap 的换算基数"}
- {"name":"--wui-row-gap","usage":"row.css 局部变量，默认 base-unit×2；sm/md/lg 变体各自覆盖，数字 gap 走内联变量"}

### 允许定制

- 用 className 或 $attrs 追加布局类；不要删除 wui-row 基础类。
- 数字 gap 走内联 CSS 变量；需要统一主题时优先使用 sm / md / lg 预设。

### 禁止做法

- 不要用 Row 模拟 24 栅格列宽；列宽用 Grid。
- 不要依赖 Row 的事件；它没有自定义事件。
- 不要假设响应式断点存在；当前没有断点相关 prop。

### 跨平台及环境适配

- Vue 3 SFC；使用 defineOptions({ inheritAttrs: false }) + v-bind="$attrs" 透传原生属性。
- React 对应组件为 components/react/row.jsx，props、默认值与 DOM 顺序一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/row.vue:1-96",
      "components/css/row.css:1-78"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-d-layout.test.jsx"
    ],
    "command": "npx vitest run tests/batch-d-layout.test.jsx",
    "scope": "本批 31 条用例全部通过：默认类名与变体类名、justify / align / gap / wrap 变体、weights 包装与 flex-grow、不给 weights 时不包装、$attrs 透传。"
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
    "未做真实浏览器视觉回归；gap 换行与 overflow 未在真实渲染中复核。",
    "未验证屏幕阅读器对布局容器的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```

<a id="component-column"></a>
## Column

稳定ID：`component.column`

源码：[components/vue/column.vue](./source/components/vue/column.vue.txt)、[components/css/column.css](./source/components/css/column.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把一组子元素排成一行并控制主轴分布（justify）与交叉轴对齐（align）。
- 需要按顺序给不同子元素分配 flex 权重（weights 写 flex-grow）。
- 需要 A2UI Basic Catalog v1 的 Row 根：官方目录要求布局用 Row / Column 组织其它组件。

### 何时不用

- 需要 24 栅格列宽与 offset 时用 Grid。
- 只需要相邻元素之间的间距时用 Space。
- 需要响应式断点时当前实现不提供，不要假设会自动换行。

### 所需上下文

- Vue 3 SFC 编译环境；当前仓库使用 vue 3.5.47 与 @vitejs/plugin-vue 5.2.4。
- 入口加载 tokens/dist/wineryui.css；组件自身已引入 column.css。
- Row / Column 是纯布局容器，不渲染任何可聚焦控件，也不提供交互语义。
- gap 为数字时由调用方决定像素值；预设 sm / md / lg 的单位来自 --winery-layout-base-unit。

### 真实导入与路径基准

- {"syntax":"import WuiColumn from '../components/vue/column.vue';","relativeTo":"tests","path":"components/vue/column.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC props / template；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/column.css","moduleSpecifier":"../css/column.css","relativeTo":"components/vue","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-d-layout.test.jsx","exportName":"Vue Column renders the default root class and default variant classes","minimal":true,"scenario":"最小可用：两个子元素 + 默认 justify / align / gap"}

### 属性与默认值

- {"name":"justify","type":"string","default":"'start'","notes":"'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly' | 'stretch'；映射到 justify-content，stretch 回退为 flex-start。"}
- {"name":"align","type":"string","default":"'stretch'","notes":"'start' | 'center' | 'end' | 'stretch'；映射到 align-items。"}
- {"name":"gap","type":"string | number","default":"'md'","notes":"'sm' | 'md' | 'lg' | number；预设输出 wui-' + name + '--gap-sm/md/lg，数字值写入 --wui-' + name + '-gap 内联变量。"}
- {"name":"wrap","type":"boolean","default":"false","notes":"为真时输出 wui-column--wrap。"}
- {"name":"weights","type":"array | undefined","default":"undefined","notes":"给定时按顺序把每个子元素包一层 div.wui-column__item 并写入 flex-grow；不给定时子元素直接作为 flex item，不包任何一层。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-column 之后；原生 class 由 $attrs 透传。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 $attrs 透传。"}

### 插槽

- {"name":"default","usage":"作为 flex item 渲染的子元素；weights 未给定时不额外包层，DOM 顺序可预测。"}

### 状态契约

- 无内部状态：完全由 props 决定渲染。
- justify / align / gap 取值未知时回退到 start / stretch / md。
- weights 数组长度短于子元素数量时，多出来的子元素 flex-grow 按 0 处理。
- 插槽内容中的注释节点与纯空白文本节点会被过滤后再渲染。

### 组合约束

- 可与 Space / Grid 组合：GridItem 作为默认插槽的子元素。
- 不创建可聚焦元素；焦点顺序由子元素自身决定。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gap 的 sm / md / lg 三档与 --wui-column-gap 的换算基数"}
- {"name":"--wui-column-gap","usage":"column.css 局部变量，默认 base-unit×2；sm/md/lg 变体各自覆盖，数字 gap 走内联变量"}

### 允许定制

- 用 className 或 $attrs 追加布局类；不要删除 wui-column 基础类。
- 数字 gap 走内联 CSS 变量；需要统一主题时优先使用 sm / md / lg 预设。

### 禁止做法

- 不要用 Column 模拟 24 栅格列宽；列宽用 Grid。
- 不要依赖 Column 的事件；它没有自定义事件。
- 不要假设响应式断点存在；当前没有断点相关 prop。

### 跨平台及环境适配

- Vue 3 SFC；使用 defineOptions({ inheritAttrs: false }) + v-bind="$attrs" 透传原生属性。
- React 对应组件为 components/react/column.jsx，props、默认值与 DOM 顺序一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/column.vue:1-96",
      "components/css/column.css:1-78"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-d-layout.test.jsx"
    ],
    "command": "npx vitest run tests/batch-d-layout.test.jsx",
    "scope": "本批 31 条用例全部通过：默认类名与变体类名、justify / align / gap / wrap 变体、weights 包装与 flex-grow、不给 weights 时不包装、$attrs 透传。"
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
    "未做真实浏览器视觉回归；gap 换行与 overflow 未在真实渲染中复核。",
    "未验证屏幕阅读器对布局容器的朗读。",
    "未验证 SSR 环境下的挂载行为。"
  ]
}
```
