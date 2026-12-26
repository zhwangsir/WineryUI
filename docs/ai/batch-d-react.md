# WineryUI batch-d-react AI契约

从 contracts/batch-d-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-row"></a>
## Row

稳定ID：`component.row`

源码：[components/react/row.jsx](./source/components/react/row.jsx.txt)、[components/css/row.css](./source/components/css/row.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把一组子元素排成一行并控制主轴分布（justify）与交叉轴对齐（align）。
- 需要按顺序给不同子元素分配 flex 权重（weights 写 flex-grow）。
- 需要 A2UI Basic Catalog v1 的 Row 根：官方目录要求布局用 Row / Column 组织其它组件。

### 何时不用

- 需要 24 栅格列宽与 offset 时用 Grid。
- 只需要相邻元素之间的间距时用 Space。
- 需要响应式断点时当前实现不提供，不要假设会自动换行。

### 所需上下文

- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 row.css。
- Row / Column 是纯布局容器，不渲染任何可聚焦控件，也不提供交互语义。
- gap 为数字时由调用方决定像素值；预设 sm / md / lg 的单位来自 --winery-layout-base-unit。

### 真实导入与路径基准

- {"syntax":"import { Row } from '../components/react/row.jsx';","relativeTo":"tests","path":"components/react/row.jsx","exportName":"Row","kind":"named"}
- {"syntax":"import Row from '../components/react/row.jsx';","relativeTo":"tests","path":"components/react/row.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/row.css","moduleSpecifier":"../css/row.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-d-layout.test.jsx","exportName":"React Row renders the default root class and default variant classes","minimal":true,"scenario":"最小可用：两个子元素 + 默认 justify / align / gap"}

### 属性与默认值

- {"name":"justify","type":"'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly' | 'stretch'","default":"'start'","notes":"映射到 justify-content，输出 wui-row--justify-<值>。stretch 在 justify-content 没有对应取值，回退为 flex-start。"}
- {"name":"align","type":"'start' | 'center' | 'end' | 'stretch'","default":"'stretch'","notes":"映射到 align-items，输出 wui-row--align-<值>。"}
- {"name":"gap","type":"'sm' | 'md' | 'lg' | number","default":"'md'","notes":"预设值输出 wui-row--gap-sm/md/lg 并由 --wui-row-gap 决定间距；数字值直接写入 --wui-row-gap（内联），不再输出修饰类。"}
- {"name":"wrap","type":"boolean","default":"false","notes":"为真时输出 wui-row--wrap（flex-wrap: wrap）。"}
- {"name":"weights","type":"number[] | undefined","default":"undefined","notes":"给定时按顺序把每个子元素包一层 div.wui-row__item 并写入 flex-grow: weights[i]（缺项按 0 处理）；不给定时子元素直接作为 flex item，不包任何一层。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-row 之后，不替换基础类。"}
- {"name":"style","type":"CSSProperties | undefined","default":"undefined","notes":"透传到根 div；gap 为数字时其中的 --wui-row-gap 由组件自身写入。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"作为 flex item 渲染；weights 未给定时不额外包层，DOM 顺序可预测。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"透传到根 div。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 rest 透传。"}

### 插槽

- {"name":"children（等价插槽）","notes":"React 没有插槽语义；children 对应 Vue 的默认插槽。"}

### 状态契约

- 无内部状态：完全由 props 决定渲染。
- justify / align / gap 取值未知时回退到 start / stretch / md。
- weights 数组长度短于子元素数量时，多出来的子元素 flex-grow 按 0 处理。

### 组合约束

- 可与 Space / Grid 组合：GridItem 作为子元素时由 GridItem 自己决定列宽。
- 不创建可聚焦元素；焦点顺序由子元素自身决定。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gap 的 sm / md / lg 三档与 --wui-row-gap 的换算基数"}
- {"name":"--wui-row-gap","usage":"row.css 局部变量，默认 base-unit×2；sm/md/lg 变体各自覆盖，数字 gap 走内联变量"}

### 允许定制

- 用 className 追加布局类；不要删除 wui-row 基础类。
- 数字 gap 走内联 CSS 变量；需要统一主题时优先使用 sm / md / lg 预设。

### 禁止做法

- 不要用 Row 模拟 24 栅格列宽；列宽用 Grid。
- 不要依赖 Row 的事件；它没有自定义事件。
- 不要假设响应式断点存在；当前没有断点相关 prop。

### 跨平台及环境适配

- 仅限 React Web 路径。
- Vue 对应组件为 components/vue/row.vue，props、默认值与 DOM 顺序一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/row.jsx:1-84",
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
    "scope": "本批 31 条用例全部通过：默认类名与变体类名、justify / align / gap / wrap 变体、weights 包装与 flex-grow、不给 weights 时不包装、style 与 $attrs 透传。"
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

源码：[components/react/column.jsx](./source/components/react/column.jsx.txt)、[components/css/column.css](./source/components/css/column.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把一组子元素排成一行并控制主轴分布（justify）与交叉轴对齐（align）。
- 需要按顺序给不同子元素分配 flex 权重（weights 写 flex-grow）。
- 需要 A2UI Basic Catalog v1 的 Row 根：官方目录要求布局用 Row / Column 组织其它组件。

### 何时不用

- 需要 24 栅格列宽与 offset 时用 Grid。
- 只需要相邻元素之间的间距时用 Space。
- 需要响应式断点时当前实现不提供，不要假设会自动换行。

### 所需上下文

- 应用入口只引入一次 tokens/dist/wineryui.css；组件自身已引入 column.css。
- Row / Column 是纯布局容器，不渲染任何可聚焦控件，也不提供交互语义。
- gap 为数字时由调用方决定像素值；预设 sm / md / lg 的单位来自 --winery-layout-base-unit。

### 真实导入与路径基准

- {"syntax":"import { Column } from '../components/react/column.jsx';","relativeTo":"tests","path":"components/react/column.jsx","exportName":"Column","kind":"named"}
- {"syntax":"import Column from '../components/react/column.jsx';","relativeTo":"tests","path":"components/react/column.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/column.css","moduleSpecifier":"../css/column.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-d-layout.test.jsx","exportName":"React Column renders the default root class and default variant classes","minimal":true,"scenario":"最小可用：两个子元素 + 默认 justify / align / gap"}

### 属性与默认值

- {"name":"justify","type":"'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly' | 'stretch'","default":"'start'","notes":"映射到 justify-content，输出 wui-column--justify-<值>。stretch 在 justify-content 没有对应取值，回退为 flex-start。"}
- {"name":"align","type":"'start' | 'center' | 'end' | 'stretch'","default":"'stretch'","notes":"映射到 align-items，输出 wui-column--align-<值>。"}
- {"name":"gap","type":"'sm' | 'md' | 'lg' | number","default":"'md'","notes":"预设值输出 wui-column--gap-sm/md/lg 并由 --wui-column-gap 决定间距；数字值直接写入 --wui-column-gap（内联），不再输出修饰类。"}
- {"name":"wrap","type":"boolean","default":"false","notes":"为真时输出 wui-column--wrap（flex-wrap: wrap）。"}
- {"name":"weights","type":"number[] | undefined","default":"undefined","notes":"给定时按顺序把每个子元素包一层 div.wui-column__item 并写入 flex-grow: weights[i]（缺项按 0 处理）；不给定时子元素直接作为 flex item，不包任何一层。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-column 之后，不替换基础类。"}
- {"name":"style","type":"CSSProperties | undefined","default":"undefined","notes":"透传到根 div；gap 为数字时其中的 --wui-column-gap 由组件自身写入。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"作为 flex item 渲染；weights 未给定时不额外包层，DOM 顺序可预测。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"透传到根 div。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 rest 透传。"}

### 插槽

- {"name":"children（等价插槽）","notes":"React 没有插槽语义；children 对应 Vue 的默认插槽。"}

### 状态契约

- 无内部状态：完全由 props 决定渲染。
- justify / align / gap 取值未知时回退到 start / stretch / md。
- weights 数组长度短于子元素数量时，多出来的子元素 flex-grow 按 0 处理。

### 组合约束

- 可与 Space / Grid 组合：GridItem 作为子元素时由 GridItem 自己决定列宽。
- 不创建可聚焦元素；焦点顺序由子元素自身决定。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"gap 的 sm / md / lg 三档与 --wui-column-gap 的换算基数"}
- {"name":"--wui-column-gap","usage":"column.css 局部变量，默认 base-unit×2；sm/md/lg 变体各自覆盖，数字 gap 走内联变量"}

### 允许定制

- 用 className 追加布局类；不要删除 wui-column 基础类。
- 数字 gap 走内联 CSS 变量；需要统一主题时优先使用 sm / md / lg 预设。

### 禁止做法

- 不要用 Column 模拟 24 栅格列宽；列宽用 Grid。
- 不要依赖 Column 的事件；它没有自定义事件。
- 不要假设响应式断点存在；当前没有断点相关 prop。

### 跨平台及环境适配

- 仅限 React Web 路径。
- Vue 对应组件为 components/vue/column.vue，props、默认值与 DOM 顺序一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/column.jsx:1-84",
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
    "scope": "本批 31 条用例全部通过：默认类名与变体类名、justify / align / gap / wrap 变体、weights 包装与 flex-grow、不给 weights 时不包装、style 与 $attrs 透传。"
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
