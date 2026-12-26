# WineryUI batch-e2a-react AI契约

从 contracts/batch-e2a-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-badge"></a>
## Badge

稳定ID：`component.badge`

源码：[components/react/badge.jsx](./source/components/react/badge.jsx.txt)、[components/css/badge.css](./source/components/css/badge.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在列表、标题或操作区旁展示短状态词（如 New Issue、Archive、Coming Soon）。
- 需要用 accent 布尔值切换强调描边与文字色（--winery-accent）。

### 何时不用

- 需要 small/large/outline/dot 等尺寸或形态变体时不要依赖 props：badge.css 虽有对应修饰类，组件并未接线。
- 需要透传 className、style、id、onClick 或 aria-label 等额外属性时不要使用：组件未收集 ...rest，未声明属性会被静默丢弃。
- 需要可关闭标签或彩色填充分类标签时改用 Tag。

### 所需上下文

- 应用入口必须加载 tokens/dist/wineryui.css；组件内部自动引入 ../css/badge.css。
- 依赖 motion/react 的 motion.span 与 useReducedMotion；宿主需匹配 motion 15.0.2。
- 仅解构 { accent = false, children }，不接收 ...rest；className、size、data-* 均不会落到 DOM。
- 根节点固定 role="status" 与 aria-live="polite"，CSS 含 text-transform: uppercase（英文自动大写）。

### 真实导入与路径基准

- {"syntax":"import { Badge } from '../components/react/badge.jsx';","relativeTo":"tests","path":"components/react/badge.jsx","exportName":"Badge","kind":"named"}
- {"syntax":"import Badge from '../components/react/badge.jsx';","relativeTo":"tests","path":"components/react/badge.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 children 渲染"}
- {"name":"motion","declaredVersion":"15.0.2","role":"motion/react 的 motion.span 入场动画与 useReducedMotion"}
- {"path":"components/css/badge.css","moduleSpecifier":"../css/badge.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Badge exports default === named and renders status span without accent","minimal":true,"scenario":"最小可用：<Badge>New Issue</Badge>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Badge applies accent class and drops non-declared props (no ...rest)","minimal":false,"scenario":"<Badge accent>Archive</Badge> 及未声明属性被丢弃的边界"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs Badge demos (lines 160-162)","minimal":false,"scenario":"showcase 中的默认、accent 与不同文本示例"}

### 属性与默认值

- {"name":"accent","type":"boolean","default":"false","notes":"为 true 时追加 wui-badge--accent，文字与描边改用 --winery-accent。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 motion.span 内；CSS text-transform: uppercase 会将英文文本转大写。"}
- {"name":"（无 ...rest）","type":"—","default":"—","notes":"未解构的 className、style、size、id、onClick、data-* 等全部丢弃，不落到根节点。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"组件不声明事件回调，也不透传 onClick 等原生事件；需要交互时应由外层元素承担。"}

### 插槽

- {"name":"children","notes":"通过 children 传入短文本或内联节点。"}

### 状态契约

- 无内部业务状态；accent 仅决定根节点是否包含 wui-badge--accent。
- 挂载时执行 motion 入场：reduced=false 时 initial { opacity: 0, scale: 0.9 } → animate { opacity: 1, scale: 1 }；reduced=true 时 initial 仅 { opacity: 0 }（scale 从 1 开始，无缩放）。
- transition 写死为 { duration: 0.16, ease: [0.2, 0, 0, 1] }，不读取 CSS motion token。
- 退场动画需父级使用 AnimatePresence 包裹，组件自身未实现退出逻辑。

### 组合约束

- 可与 Button、Card、Tabs 等组合展示状态；因根节点是 role="status" 的 span，避免在频繁重渲染处无意义重复挂载导致重复播报。
- 源码注释称「直角标签」，但 badge.css 实际使用 border-radius: var(--winery-radius-control)（8px），并非直角。

### 设计令牌

- {"name":"--winery-font-body","usage":".wui-badge 字体族"}
- {"name":"--winery-text-label-size","usage":".wui-badge 字号"}
- {"name":"--winery-text-label-weight","usage":".wui-badge 字重"}
- {"name":"--winery-text-label-line-height","usage":".wui-badge 行高"}
- {"name":"--winery-text-label-tracking","usage":".wui-badge 字距"}
- {"name":"--winery-text","usage":".wui-badge 默认文字色"}
- {"name":"--winery-border-strong","usage":".wui-badge 1px 描边色"}
- {"name":"--winery-radius-control","usage":".wui-badge 圆角"}
- {"name":"--winery-layout-base-unit","usage":".wui-badge 内边距基数"}
- {"name":"--winery-accent","usage":".wui-badge--accent 文字与描边色"}
- {"name":"--winery-text-body-size","usage":"badge.css 预留的 .wui-badge--large 字号（组件未接线）"}
- {"name":"--winery-text-caption-size","usage":"badge.css 预留的 .wui-badge--small 字号（组件未接线）"}

### 允许定制

- 仅支持 accent 布尔切换；如需额外类名或样式，必须由调用方在外层包裹元素上处理。
- badge.css 中的 .wui-badge--large / --small / --outline / --dot 均未在组件中接线，不能通过 prop 启用。
- 组件未定义 --wui-badge-* 局部变量。

### 禁止做法

- 不要给 <Badge> 传 className、style、id、data-* 或 onClick 并期望生效；组件未展开 ...rest，这些属性会被静默丢弃。
- 不要传 size="large" 或 variant="dot" 期望切换尺寸/圆点；当前仅识别 accent 布尔值。
- 不要在 Badge 内放置长段落或交互按钮；它是 nowrap 的状态文本徽标，不是容器或按钮。

### 跨平台及环境适配

- 仅 React Web；依赖 motion/react，未引入第三方 CSS 框架。
- Vue 对应 components/vue/badge.vue：无 motion 入场动画，且继承 attrs 透传到根 span。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/badge.jsx:1-26",
      "components/css/badge.css:1-43"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例（React 19 + Vue 14）；Badge 覆盖默认/默认导出一致、accent 类名、status 语义、未声明属性丢弃及 motion 环境桩。"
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
    "CSS 中 large/small/outline/dot 修饰类未接线，保持源码原样。",
    "未验证真实浏览器中的入场动画帧率与读屏播报时机。"
  ]
}
```

<a id="component-tag"></a>
## Tag

稳定ID：`component.tag`

源码：[components/react/tag.jsx](./source/components/react/tag.jsx.txt)、[components/css/tag.css](./source/components/css/tag.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要展示带语义底色的分类标签（default / accent / success / warning / danger）。
- 需要可聚焦的关闭按钮（closable），并在 onClose 中自行更新列表状态移除标签。
- 需要把 id、data-*、title 或原生事件透传到根 span 上。

### 何时不用

- 需要默认导入（import Tag from ...）时不要使用：tag.jsx 只有命名导出。
- 需要组件点击关闭后自动从 DOM 消失时不要假设自动移除；必须父级受控移除。
- 需要禁用关闭按钮时不要用 disabled prop：它会落到根 span 上，内部 button 仍可点击。
- 仅需静态状态徽标且不需要颜色填充/关闭按钮时可用 Badge。

### 所需上下文

- 必须使用命名导出 import { Tag } from '../components/react/tag.jsx'；文件无 export default。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/tag.css。
- 根节点 <span {...rest} className={...}>：...rest 落在根 span，而不是关闭按钮上。
- onClose 接收 React 合成事件；在回调内同步读取 event.currentTarget 才是关闭 button，回调结束后 currentTarget 变为 null。

### 真实导入与路径基准

- {"syntax":"import { Tag } from '../components/react/tag.jsx';","relativeTo":"tests","path":"components/react/tag.jsx","exportName":"Tag","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 React 合成鼠标事件"}
- {"path":"components/css/tag.css","moduleSpecifier":"../css/tag.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Tag has no default export and renders default variant/size with rest on root span","minimal":true,"scenario":"最小可用：<Tag>设计</Tag>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Tag closable button emits React mouse event via onClose without auto-removing","minimal":false,"scenario":"<Tag closable onClose={(e) => remove(e)}>可关闭</Tag>"}

### 属性与默认值

- {"name":"color","type":"string","default":"\"default\"","notes":"拼接为 wui-tag--<color>；CSS 已定义 default / accent / success / warning / danger，其他字符串只生成无样式类名。"}
- {"name":"size","type":"string","default":"\"medium\"","notes":"拼接为 wui-tag--<size>；CSS 已定义 small / medium / large。"}
- {"name":"closable","type":"boolean","default":"false","notes":"为 true 时在 children 后渲染 <button type=\"button\" className=\"wui-tag__close\" aria-label=\"关闭标签\">×</button>。"}
- {"name":"onClose","type":"(event: React.MouseEvent<HTMLButtonElement>) => void","default":"undefined","notes":"点击关闭按钮时以 onClose?.(event) 调用；不会修改 children 或自动卸载标签。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 span 类名末尾，不覆盖基础与变体类。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"标签正文，渲染在关闭按钮之前。"}
- {"name":"...rest","type":"原生 span 属性与事件","default":"未提供","notes":"展开在根 <span> 上（位于 className 之前）；onClick 绑定在根 span，disabled 对 span 无效且不会禁用内部关闭按钮。"}

### 事件签名

- {"name":"onClose","signature":"(event: React.MouseEvent<HTMLButtonElement>) => void","notes":"React 合成事件，非原生 Event；同步回调中 event.currentTarget 为关闭按钮，异步读取时 currentTarget 为 null，可改用 event.target 或闭包引用。组件不自动隐藏。"}
- {"name":"onClick 等原生事件（经 ...rest）","signature":"(event: React.MouseEvent<HTMLSpanElement>) => void","notes":"透传到根 span；点击内部关闭按钮时事件会冒泡到根 span 的 onClick。"}

### 插槽

- {"name":"children","notes":"标签内容，通过 children 传入。"}

### 状态契约

- 组件自身无内部状态，不会因点击关闭按钮而隐藏或清空内容。
- 父级在 onClose 中更新数据（如过滤数组）才会移除标签。
- 关闭按钮有独立 hover / focus-visible 样式与 prefers-reduced-motion 降级（transition: none）。

### 组合约束

- 可与过滤栏、表格筛选条件组合：父级维护 tags 数组，在 onClose 中按索引或 key 移除。
- 关闭按钮尺寸为 2× --winery-layout-base-unit（默认 16×16px），小于 44px 设计触点目标，紧凑场景需知悉。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根节点 gap/padding、small/large padding 与关闭按钮 2× 最小尺寸"}
- {"name":"--winery-radius-control","usage":"根节点与关闭按钮圆角"}
- {"name":"--winery-text-label-size","usage":"根节点与 medium 尺寸字号"}
- {"name":"--winery-text-label-weight","usage":"根节点字重"}
- {"name":"--winery-surface-alt","usage":"default 变体背景"}
- {"name":"--winery-text-secondary","usage":"default 变体文字色"}
- {"name":"--winery-accent","usage":"accent 变体背景"}
- {"name":"--winery-accent-contrast","usage":"accent / success / warning / danger 变体文字色"}
- {"name":"--winery-success","usage":"success 变体背景"}
- {"name":"--winery-warning","usage":"warning 变体背景"}
- {"name":"--winery-danger","usage":"danger 变体背景"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸字号"}
- {"name":"--winery-text-body-size","usage":"large 尺寸与关闭按钮 × 字号"}
- {"name":"--winery-motion-feedback-duration","usage":"关闭按钮 opacity 过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"关闭按钮 opacity 过渡缓动"}
- {"name":"--winery-focus","usage":"关闭按钮 focus-visible 轮廓色"}

### 允许定制

- 通过 className 追加自定义类，通过 ...rest 传 style、id、data-*。
- 组件未定义 --wui-tag-* 局部变量；不要在未补充 CSS 的情况下传入未定义的 color/size 名。

### 禁止做法

- 不要使用默认导入 import Tag from '../components/react/tag.jsx'；本文件没有默认导出。
- 不要假设点击关闭按钮会自动删除标签；必须在 onClose 中由父级更新状态。
- 不要把 disabled 传给 <Tag> 期望禁用关闭按钮；disabled 只会作为无效属性落到根 span 上。
- 不要在异步回调（如 setTimeout / await 之后）中读取 onClose 事件的 event.currentTarget；React 派发结束后它已被置为 null。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖。
- Vue 对应 components/vue/tag.vue：默认导出 SFC，使用 @close 抛出原生 MouseEvent。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/tag.jsx:1-29",
      "components/css/tag.css:1-50"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例；Tag 覆盖无默认导出、color/size/className、...rest 落点、关闭按钮可访问名、React 合成事件同步/异步 currentTarget 差异及不自动移除。"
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
    "无 disabled 支持（透传到 span 无效），保持源码原样并在契约中警示。",
    "未验证真实浏览器中的焦点顺序与屏幕阅读器对关闭按钮的朗读。"
  ]
}
```

<a id="component-avatar"></a>
## Avatar

稳定ID：`component.avatar`

源码：[components/react/avatar.jsx](./source/components/react/avatar.jsx.txt)、[components/css/avatar.css](./source/components/css/avatar.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要展示用户头像图片（src），或在没有 src 时展示姓名首字母/图标（children）。
- 需要 small / medium / large 预设尺寸，或直接传数值 size 指定像素宽高与字号。
- 需要 circle / square 两种外形容器。

### 何时不用

- 需要默认导入时不要使用：avatar.jsx 只有命名导出。
- 需要图片加载失败（404/网络错误）自动回退到首字母或占位图时不要使用：组件没有 onError 状态处理。
- 需要头像组堆叠（AvatarGroup）、状态角标或点击交互组件时不要使用；需外层自行组合。

### 所需上下文

- 必须使用命名导出 import { Avatar } from '../components/react/avatar.jsx'；文件无 export default。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/avatar.css。
- typeof size === 'number' 时进入自定义尺寸：生成内联 width/height/fontSize=Math.round(size/2.6)，并覆盖 style 中的同名字段。
- src 为真值时只渲染 <img> 并完全忽略 children；alt 默认为空字符串（装饰图）。

### 真实导入与路径基准

- {"syntax":"import { Avatar } from '../components/react/avatar.jsx';","relativeTo":"tests","path":"components/react/avatar.jsx","exportName":"Avatar","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与内联样式计算"}
- {"path":"components/css/avatar.css","moduleSpecifier":"../css/avatar.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Avatar has no default export and renders children with default medium/circle classes","minimal":true,"scenario":"最小可用：<Avatar>W</Avatar>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Avatar numeric size sets inline dimensions and overrides conflicting style keys","minimal":false,"scenario":"<Avatar size={40} style={{...}}>A</Avatar> 自定义尺寸"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Avatar renders decorative img when src is set and has no onError fallback to children","minimal":false,"scenario":"src 图片渲染、忽略 children 及 error 事件后无回退"}

### 属性与默认值

- {"name":"src","type":"string","default":"undefined","notes":"真值时渲染 <img src={src} alt={alt} className=\"wui-avatar__img\" />，忽略 children；不监听 onError。"}
- {"name":"alt","type":"string","default":"\"\"","notes":"透传给内部 img；默认空字符串表示装饰图，信息性头像应显式传入用户名称。"}
- {"name":"size","type":"string | number","default":"\"medium\"","notes":"字符串时拼接 wui-avatar--<size>（CSS 定义 small/medium/large）；number 时不加尺寸类，改为内联 width/height=size、fontSize=Math.round(size/2.6)。"}
- {"name":"shape","type":"string","default":"\"circle\"","notes":"拼接 wui-avatar--<shape>；CSS 定义 circle（50%）与 square（--winery-radius-control）。"}
- {"name":"style","type":"React.CSSProperties","default":"undefined","notes":"落在根 span；数值 size 时与 customStyle 合并为 { ...style, ...customStyle }，width/height/fontSize 以 customStyle 为准。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 span 类名末尾。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"无 src 时渲染在根 span 内（首字母或图标）。"}
- {"name":"...rest","type":"原生 span 属性与事件","default":"未提供","notes":"展开在根 <span> 上（className/style 之前）；不会传给内部 <img>，给 Avatar 传 onError 收到的是 span 冒泡错误而非 img 属性绑定。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"组件不声明 onError / onLoad 等回调，也未在内部 img 上绑定错误回退；原生事件只能经 ...rest 落到根 span。"}

### 插槽

- {"name":"children","notes":"无 src 时渲染的首字母、文字或图标节点。"}

### 状态契约

- 组件无内部 state；不追踪图片加载状态，加载失败不会切换为 children。
- custom = (typeof size === 'number') 在每次渲染时计算；数值 size 覆盖 style.width / style.height / style.fontSize。
- 根节点 overflow: hidden，img 以 width/height 100% + object-fit: cover 裁切填充。

### 组合约束

- 通常与 Card、Table、列表项组合；无 src 时 children 居中显示，字重固定为 600。
- 如需加载失败回退，调用方需自行用 state 捕获图片错误或在外层监听 error 后清空 src。

### 设计令牌

- {"name":"--winery-surface-alt","usage":".wui-avatar 背景色"}
- {"name":"--winery-text-secondary","usage":".wui-avatar 文字色"}
- {"name":"--winery-radius-control","usage":".wui-avatar--square 圆角"}
- {"name":"--winery-layout-base-unit","usage":"small(4×) / medium(6×) / large(8×) 宽高基数"}
- {"name":"--winery-text-caption-size","usage":".wui-avatar--small 字号"}
- {"name":"--winery-text-body-size","usage":".wui-avatar--medium 字号"}
- {"name":"--winery-text-body-lg-size","usage":".wui-avatar--large 字号"}

### 允许定制

- 通过 size={number} 自定义像素尺寸，或通过 className / style 扩展根容器。
- 组件未定义 --wui-avatar-* 局部变量；CSS 中 font-weight: 600 为固定值。

### 禁止做法

- 不要使用默认导入；avatar.jsx 没有 export default。
- 不要假设 src 加载失败会自动回退显示 children；当前没有 onError 回退实现，会保留破图或空 alt 图像。
- 不要同时传 src 和 children 并期望两者同时显示；src 为真值时 children 被完全忽略。
- 不要在数值 size 模式下用 style 强行覆盖 width/height/fontSize；customStyle 排在 ...style 之后会将其覆盖。

### 跨平台及环境适配

- 仅 React Web；无 motion 依赖。
- Vue 对应 components/vue/avatar.vue：默认导出 SFC，customStyle 使用带 px 的字符串，通过 v-bind="$attrs" 透传属性。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/avatar.jsx:1-30",
      "components/css/avatar.css:1-32"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例；Avatar 覆盖无默认导出、预设尺寸/形状类名、数值尺寸内联覆盖优先级、src 忽略 children、alt=\"\" 默认值及触发 error 事件后无回退的源码现状。"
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
    "缺少图片加载失败回退机制，属于源码能力缺口，本轮仅记录不修改。",
    "未在真实浏览器中加载远程图片或验证破图视觉表现。"
  ]
}
```

<a id="component-card"></a>
## Card

稳定ID：`component.card`

源码：[components/react/card.jsx](./source/components/react/card.jsx.txt)、[components/css/card.css](./source/components/css/card.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要将标题、描述与正文组织在 --winery-surface 背景与 --winery-radius-card 圆角容器中。
- 需要 bordered 控制 1px 边框，或 hoverable 提供悬停阴影与 translateY(-2px) 反馈。
- 需要在卡片底部展示 meta 信息（可组合命名导出的 CardMeta）。

### 何时不用

- 需要默认导入 Card 时不要使用；本文件只有 Card 与 CardMeta 两个命名导出。
- 需要毛玻璃 backdrop-filter 卡片时不要使用；本组件为不透明 --winery-surface 普通面板。
- 需要卡片整体可键盘聚焦/激活时不要仅开 hoverable；hoverable 只是视觉样式，不附带 tabIndex、role 或键盘事件。

### 所需上下文

- 使用命名导出 import { Card, CardMeta } from '../components/react/card.jsx'；无 export default。
- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/card.css。
- title 或 description 任一真值时渲染 .wui-card__header；.wui-card__body 始终包裹 children。
- React 的 CardMeta 若直接写在 <Card> 的 children 中，会落在 .wui-card__body 内部（而非 body 的兄弟节点）。

### 真实导入与路径基准

- {"syntax":"import { Card, CardMeta } from '../components/react/card.jsx';","relativeTo":"tests","path":"components/react/card.jsx","exportName":"Card","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件 Card 与 CardMeta"}
- {"path":"components/css/card.css","moduleSpecifier":"../css/card.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Card has no default export and renders bordered card with body only when no header props","minimal":true,"scenario":"最小可用：<Card>正文内容</Card>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Card renders ReactNode title/description header and toggles bordered/hoverable","minimal":false,"scenario":"带 ReactNode 标题、描述、hoverable 与无边框卡片"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React CardMeta renders meta block inside Card body when passed as children","minimal":false,"scenario":"<Card><CardMeta ... /></Card> 组合方式"}

### 属性与默认值

- {"name":"title","type":"ReactNode","default":"undefined","notes":"真值时渲染 <div className=\"wui-card__title\">{title}</div>；支持节点而非仅限字符串。"}
- {"name":"description","type":"ReactNode","default":"undefined","notes":"真值时渲染 <div className=\"wui-card__description\">{description}</div>。"}
- {"name":"bordered","type":"boolean","default":"true","notes":"为 true 时追加 wui-card--bordered（1px solid var(--winery-border)）。"}
- {"name":"hoverable","type":"boolean","default":"false","notes":"为 true 时追加 wui-card--hoverable（默认带 --winery-shadow-card，hover 升级为 --winery-shadow-overlay 并 translateY(-2px)）。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 div.wui-card 类名末尾。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 <div className=\"wui-card__body\"> 内。"}
- {"name":"...rest","type":"原生 div 属性与事件","default":"未提供","notes":"展开在 Card 根 <div> 或 CardMeta 根 <div> 上。"}
- {"name":"CardMeta: title / description / className / children / ...rest","type":"ReactNode / string / 原生 div 属性","default":"title/description 为 undefined，className 为 \"\"，bordered/hoverable 不适用","notes":"CardMeta 渲染 .wui-card__meta，内部可选 .wui-card__meta-title 与 .wui-card__meta-description，随后渲染 children。"}

### 事件签名

- {"name":"onClick / onMouseEnter 等原生事件（经 ...rest）","signature":"(event: React.MouseEvent<HTMLDivElement>) => void","notes":"透传到根 div；组件本身不绑定交互事件，hoverable 仅驱动 CSS。"}

### 插槽

- {"name":"title / description / children（ReactNode）","notes":"均通过 props/children 传入；CardMeta 是独立组件而非 Card 的命名插槽。"}

### 状态契约

- 组件无内部状态；bordered / hoverable 为纯展示类名开关。
- hoverable 的过渡时长与缓动取 --winery-motion-surface-duration / --winery-motion-surface-easing；prefers-reduced-motion 下关闭 transition 与 hover 位移。

### 组合约束

- 可与 Form、Table、Divider、Button 组合成信息面板。
- 注意结构差异：React 中 <Card><CardMeta /></Card> 使 .wui-card__meta 位于 .wui-card__body 内，产生 body(3×) + meta(2×) 的叠加内边距；若需贴底通栏 meta，可在 Card 外自行组合或使用 Vue 的 #meta 插槽。

### 设计令牌

- {"name":"--winery-surface","usage":".wui-card 背景色"}
- {"name":"--winery-radius-card","usage":".wui-card 圆角"}
- {"name":"--winery-border","usage":"bordered 边框、header 底边与 meta 顶边分隔线"}
- {"name":"--winery-shadow-card","usage":"hoverable 默认阴影"}
- {"name":"--winery-shadow-overlay","usage":"hoverable:hover 悬浮阴影"}
- {"name":"--winery-motion-surface-duration","usage":"hoverable 阴影与位移动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"hoverable 动画缓动"}
- {"name":"--winery-layout-base-unit","usage":"header/body/meta padding 与 description 间距基数"}
- {"name":"--winery-font-display","usage":"header 字体族"}
- {"name":"--winery-text-subheading-size","usage":"header 字号"}
- {"name":"--winery-text-subheading-weight","usage":"header 字重"}
- {"name":"--winery-text-subheading-line-height","usage":"title 行高"}
- {"name":"--winery-text","usage":"header 与 meta-title 文字色"}
- {"name":"--winery-font-body","usage":"description 字体族"}
- {"name":"--winery-text-label-size","usage":"description 与 meta-description 字号"}
- {"name":"--winery-text-body-weight","usage":"description 与 meta-title 字重"}
- {"name":"--winery-text-body-size","usage":"meta-title 字号"}
- {"name":"--winery-text-muted","usage":"description 与 meta-description 文字色"}

### 允许定制

- 通过 className 与 ...rest 扩展根节点；title/description 支持富文本 ReactNode。
- 组件未定义 --wui-card-* 局部变量。

### 禁止做法

- 不要使用默认导入 import Card from '../components/react/card.jsx'；必须使用命名导出。
- 不要把 hoverable 当作可点击卡片语义；它不提供焦点、role 或键盘激活能力。
- 不要在 Vue 迁移时照搬 React 的 <CardMeta> 子组件写法；Vue 版只有 #meta 插槽且 DOM 层级不同。

### 跨平台及环境适配

- 仅 React Web；无 motion JS 依赖，hover 动画由 CSS 完成。
- Vue 对应 components/vue/card.vue：默认导出单个 SFC，title/description 仅接受 String，meta 通过 #meta 插槽渲染在 body 之外。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/card.jsx:1-40",
      "components/css/card.css:1-55"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例；Card 覆盖无默认导出、CardMeta 命名导出、无头部时仅渲染 body、ReactNode 标题/描述、bordered/hoverable 切换及 CardMeta 在 body 内的真实层级。"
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
    "React CardMeta 置于 children 时位于 body 内部（padding 叠加），与 Vue #meta 层级不一致，已如实记录。",
    "未验证真实浏览器 hover 阴影过渡与 reduced-motion 视觉效果。"
  ]
}
```

<a id="component-divider"></a>
## Divider

稳定ID：`component.divider`

源码：[components/react/divider.jsx](./source/components/react/divider.jsx.txt)、[components/css/divider.css](./source/components/css/divider.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在上下内容块之间插入 1px 水平分隔线。
- 需要默认的区块级上下间距（--winery-layout-section-gap），或 spacing={false} 紧贴内容。

### 何时不用

- 需要大/中/小多档间距或虚线/点线/加粗/垂直分隔线时不要使用：divider.css 虽有预留类，组件仅支持 spacing 布尔值。
- 需要透传 className、style、id 或 data-* 时不要使用：组件未收集 ...rest。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/divider.css。
- 仅解构 { spacing = true }，不接收 ...rest。
- spacing 采用真值判断：任何真值（包括字符串 "large"）都只追加 wui-divider--spaced。

### 真实导入与路径基准

- {"syntax":"import { Divider } from '../components/react/divider.jsx';","relativeTo":"tests","path":"components/react/divider.jsx","exportName":"Divider","kind":"named"}
- {"syntax":"import Divider from '../components/react/divider.jsx';","relativeTo":"tests","path":"components/react/divider.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件"}
- {"path":"components/css/divider.css","moduleSpecifier":"../css/divider.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Divider exports default === named and renders spaced hr by default","minimal":true,"scenario":"最小可用：<Divider />"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Divider spacing=false removes spaced class; truthy string and extra props behave per source","minimal":false,"scenario":"<Divider spacing={false} /> 与 spacing=\"large\" 的真值行为"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs Divider demos (lines 150-152)","minimal":false,"scenario":"showcase 中默认、spacing=\"large\"（实际等同 true）与 spacing={false}"}

### 属性与默认值

- {"name":"spacing","type":"boolean","default":"true","notes":"真值时追加 wui-divider--spaced（上下 margin 为 --winery-layout-section-gap）；false 时 margin: 0。不支持 \"large\" 等字符串档位。"}
- {"name":"（无 ...rest）","type":"—","default":"—","notes":"未解构的 className、style、id、data-* 等全部丢弃。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"纯展示 <hr>，未透传事件属性。"}

### 插槽

- {"name":"（无插槽）","notes":"不接收 children。"}

### 状态契约

- 无内部状态；输出 <hr className={"wui-divider" + (spacing ? " wui-divider--spaced" : "")} />。
- <hr> 自带隐式 ARIA role="separator"，组件未显式输出 role 属性。

### 组合约束

- 可置于 Card、表单分组或页面区块之间。
- showcase/src/Docs.jsx:151 使用了 <Divider spacing="large" />，但源码只做真值判断且 CSS 无 --large 类，因此它与默认 <Divider /> 渲染结果完全相同（64px 间距），并非更大的间距。

### 设计令牌

- {"name":"--winery-border","usage":".wui-divider 顶部 1px 边线颜色"}
- {"name":"--winery-layout-section-gap","usage":".wui-divider--spaced 上下外边距"}

### 允许定制

- 仅支持 spacing 布尔开关；如需虚线/垂直/加粗需外层自行实现或扩展 CSS。
- divider.css 中预留的 .wui-divider--thick / --dashed / --dotted / --vertical 均未接线。

### 禁止做法

- 不要传 spacing="large" 并期望获得比默认更大的间距；当前仅按真值处理，与 true 完全相同。
- 不要给 <Divider> 传 className 或 style 并期望生效；未声明属性会被丢弃。
- 不要用 <Divider vertical /> 实现垂直分隔线；组件不识别 vertical，CSS 的 --vertical 类也未接线。

### 跨平台及环境适配

- 仅 React Web；无第三方运行时依赖。
- Vue 对应 components/vue/divider.vue：默认导出 SFC，attrs 透传到 <hr>，spacing 声明为 Boolean（传字符串会在开发环境触发类型警告）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/divider.jsx:1-10",
      "components/css/divider.css:1-29"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例；Divider 覆盖默认/命名导出一致、默认 spaced 类、隐式 separator 角色、spacing={false}、spacing=\"large\" 真值行为及额外属性丢弃。"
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
    "showcase 中 spacing=\"large\" 用法与实现不符，已在契约与报告中标注，未改源码。",
    "未验证真实浏览器中的边线渲染与读屏分隔符播报。"
  ]
}
```

<a id="component-icon"></a>
## Icon

稳定ID：`component.icon`

源码：[components/react/icon.jsx](./source/components/react/icon.jsx.txt)、[components/css/icon.css](./source/components/css/icon.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要使用内置 16 个线性图标（箭头、chevron、close、check、plus、minus、search、menu、info、warning、calendar、user）。
- 需要自定义像素尺寸（size）与描边宽度（strokeWidth），颜色随父级文字色变化。
- 需要遍历 ICON_NAMES 渲染图标选择器或文档画廊。

### 何时不用

- 需要内置 16 枚以外的图标时不要使用；未知名称会直接返回 null，不渲染任何内容，也不支持自定义 path/slot。
- 需要图标自带文字标签、提示气泡或可点击按钮语义时不要单独使用；应配合 Button / Tooltip。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/icon.css。
- 默认导出与命名导出均为 Icon，另导出常量 ICON_PATHS 与 ICON_NAMES。
- ...rest 展开在 <svg> 所有默认属性之后，会覆盖 className、aria-hidden、width、height、stroke 等默认值。
- 默认可访问性为 aria-hidden="true" + focusable="false"；独立表意图标必须显式传 aria-hidden={false} + role="img" + aria-label。

### 真实导入与路径基准

- {"syntax":"import Icon, { ICON_NAMES, ICON_PATHS } from '../components/react/icon.jsx';","relativeTo":"tests","path":"components/react/icon.jsx","exportName":"default","kind":"default"}
- {"syntax":"import { Icon, ICON_NAMES } from '../components/react/icon.jsx';","relativeTo":"tests","path":"components/react/icon.jsx","exportName":"Icon","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件与 SVG 属性展开"}
- {"path":"components/css/icon.css","moduleSpecifier":"../css/icon.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Icon exports 16 icon paths/names and renders decorative svg by default","minimal":true,"scenario":"最小可用：<Icon name=\"check\" />"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Icon rest props come last: can override aria-hidden/className for accessible standalone use","minimal":false,"scenario":"aria-hidden={false} + role=\"img\" + aria-label 的独立可访问用法"}
- {"path":"showcase/src/Docs.jsx","exportName":"Docs Icon demos (lines 241-243)","minimal":false,"scenario":"遍历 ICON_NAMES、不同尺寸与不同线宽示例"}

### 属性与默认值

- {"name":"name","type":"string (keyof typeof ICON_PATHS)","default":"undefined","notes":"查表 ICON_PATHS[name]；未命中时返回 null。共 16 个名称，见 ICON_NAMES。"}
- {"name":"size","type":"number | string","default":"20","notes":"同时赋给 svg 的 width 与 height 属性（单位 px 数值或 SVG 长度）。"}
- {"name":"strokeWidth","type":"number | string","default":"1.5","notes":"映射为 svg 的 stroke-width 属性。"}
- {"name":"...rest","type":"原生 svg 属性与事件","default":"未提供","notes":"最后展开，覆盖默认 className=\"wui-icon\"、aria-hidden=\"true\"、focusable=\"false\" 等；传 className 会替换而非追加 wui-icon。"}

### 事件签名

- {"name":"onClick 等原生 SVG 事件（经 ...rest）","signature":"(event: React.MouseEvent<SVGSVGElement>) => void","notes":"透传到 svg；图标本身无按钮语义，交互应包在 <button> 中。"}

### 插槽

- {"name":"（无插槽）","notes":"固定渲染单个 <path d={d} />，不支持 children 自定义图形。"}

### 状态契约

- 无内部状态；未知名称返回 null。
- SVG 固定 viewBox="0 0 24 24"、fill="none"、stroke="currentColor"、strokeLinecap="square"、strokeLinejoin="miter"。
- 默认对辅助技术隐藏（aria-hidden="true"）；调用方传 aria-label 而不覆盖 aria-hidden 时仍会被读屏忽略。

### 组合约束

- 置于按钮内时建议保持 aria-hidden="true"，并在 <button> 上提供 aria-label 或可见文本。
- 独立传达状态时传 aria-hidden={false} role="img" aria-label="..."；与 Badge/Empty 等组合时注意 currentColor 继承。

### 设计令牌

- {"name":"--winery-text-body-size","usage":"icon.css 预留的 .wui-icon--large 字号（组件未接线）"}
- {"name":"--winery-text-caption-size","usage":"icon.css 预留的 .wui-icon--small 字号（组件未接线）"}
- {"name":"--winery-accent","usage":"icon.css 预留的 .wui-icon--primary 颜色（组件未接线）"}
- {"name":"--winery-text-secondary","usage":"icon.css 预留的 .wui-icon--secondary 颜色（组件未接线）"}

### 允许定制

- 通过 style={{ color: 'var(--winery-accent)' }} 或父级 color 控制描边色（stroke=currentColor）。
- 基础 .wui-icon 不使用任何 --winery-* 变量；CSS 中 --large/--small/--primary/--secondary 修饰类未接线，且 font-size 不会改变已固定 width/height 属性的 SVG 尺寸。

### 禁止做法

- 不要传未收录的 name 并期望渲染占位图标或自定义 SVG；未命中会直接返回 null。
- 不要只给 <Icon aria-label="关闭" /> 传标签而保留默认 aria-hidden="true"；读屏会忽略该标签，独立图标需同时传 aria-hidden={false} 与 role="img"。
- 不要传 className 并期望保留 wui-icon 基础类；...rest 在最后展开，会整体替换 className。
- 不要传 size="large" / variant="primary"；组件仅识别数值 size 与 strokeWidth。

### 跨平台及环境适配

- 仅 React Web；纯 SVG 无 motion 依赖。
- Vue 对应 components/vue/icon.vue：默认导出 SFC，不导出 ICON_PATHS / ICON_NAMES，name 声明为 required String。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/icon.jsx:1-48",
      "components/css/icon.css:1-23"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例；Icon 覆盖 16 个导出名称与路径、默认装饰属性、size/strokeWidth、未知名称返回 null、...rest 覆盖 aria-hidden/className，以及与 Vue 端 16 条 path d 完全一致。"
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
    "CSS 中尺寸/颜色修饰类未接线，保持源码原样。",
    "未在真实浏览器与读屏软件中验证 SVG 焦点与角色播报。"
  ]
}
```

<a id="component-empty"></a>
## Empty

稳定ID：`component.empty`

源码：[components/react/empty.jsx](./source/components/react/empty.jsx.txt)、[components/css/empty.css](./source/components/css/empty.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在列表、搜索结果或面板无数据时展示居中的空状态说明。
- 需要在说明下方放置一个或多个操作按钮（如「新建条目」「查看全部组件」）。

### 何时不用

- 需要自定义插画、替换图标、加载失败重试图标或不同尺寸/虚线边框变体时不要使用：组件未提供 icon/image/size/bordered props。
- 需要透传 className、style、id 或 data-* 时不要使用：组件仅解构 { description, children }。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件自动引入 ../css/empty.css。
- 仅解构 { description, children }，不接收 ...rest。
- 根节点固定 className="wui-empty" role="status" aria-live="polite"；内部 .wui-empty__icon 始终渲染且 aria-hidden="true"。

### 真实导入与路径基准

- {"syntax":"import { Empty } from '../components/react/empty.jsx';","relativeTo":"tests","path":"components/react/empty.jsx","exportName":"Empty","kind":"named"}
- {"syntax":"import Empty from '../components/react/empty.jsx';","relativeTo":"tests","path":"components/react/empty.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"函数组件"}
- {"path":"components/css/empty.css","moduleSpecifier":"../css/empty.css","relativeTo":"components/react","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Empty exports default === named and renders status region with decorative icon and description","minimal":true,"scenario":"最小可用：<Empty description=\"暂无数据\" />"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"React Empty renders children inside .wui-empty__action","minimal":false,"scenario":"<Empty description=\"搜索结果为空\"><Button>新建条目</Button></Empty>"}
- {"path":"showcase/src/App.jsx","exportName":"App search empty state (line 191)","minimal":false,"scenario":"搜索无匹配组件时的 Empty + 查看全部按钮"}

### 属性与默认值

- {"name":"description","type":"ReactNode","default":"undefined","notes":"真值时渲染 <span className=\"wui-empty__desc\">{description}</span>；为空时不渲染该节点。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"真值时包裹在 <div className=\"wui-empty__action\"> 内，通常放 Button 等操作节点。"}
- {"name":"（无 ...rest）","type":"—","default":"—","notes":"未解构的 className、style、id、data-*、icon、size 等全部丢弃。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"事件由 children 内的按钮等交互元素自行处理。"}

### 插槽

- {"name":"children","notes":"操作区内容，渲染在 .wui-empty__action 容器中（flex，gap 为 2× base-unit）。"}

### 状态契约

- 无内部状态；始终渲染装饰圆环图标 <span className="wui-empty__icon" aria-hidden="true"></span>（纯 CSS 绘制，不可替换）。
- description 与 children 分别按真值条件渲染 .wui-empty__desc 与 .wui-empty__action。
- 根节点 role="status" + aria-live="polite" 使挂载时内容可被辅助技术礼貌播报。

### 组合约束

- 常与 Button 组合用于搜索无结果、列表为空等场景（见 showcase/src/App.jsx:191 与 showcase/src/Docs.jsx:236-238）。
- empty.css 中预留的 .wui-empty--large / --small / --bordered / --dashed 均未接线。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根节点 gap/padding、图标 10× 尺寸与内横线 4× 宽度、action gap"}
- {"name":"--winery-font-body","usage":"根节点字体族"}
- {"name":"--winery-border-strong","usage":"装饰圆环 1px 描边色"}
- {"name":"--winery-text-muted","usage":"装饰圆环内横线背景色"}
- {"name":"--winery-text-body-size","usage":"description 字号"}
- {"name":"--winery-text-body-line-height","usage":"description 行高"}
- {"name":"--winery-text-secondary","usage":"description 文字色"}
- {"name":"--winery-border","usage":"empty.css 预留的 .wui-empty--bordered 边框色（组件未接线）"}

### 允许定制

- 通过 description 与 children 定制文案和操作；图标图形固定不可替换。
- 组件未定义 --wui-empty-* 局部变量。

### 禁止做法

- 不要给 <Empty> 传 className、style、id 或 data-* 并期望生效；未声明属性会被静默丢弃。
- 不要传 image / icon / size / bordered props 期望替换插画或切换尺寸；当前未实现这些 props。
- 不要在无描述时依赖组件自动生成默认「暂无数据」文案；description 缺省时只渲染圆环和可选操作区。

### 跨平台及环境适配

- 仅 React Web；无第三方运行时依赖。
- Vue 对应 components/vue/empty.vue：默认导出 SFC，description 为 String，支持 $attrs 透传到根 div。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/empty.jsx:1-16",
      "components/css/empty.css:1-56"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 33 条用例；Empty 覆盖默认/命名导出一致、status 语义、装饰图标 aria-hidden、无 children 时不渲染 action、children 操作按钮点击及额外属性丢弃。"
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
    "未验证真实浏览器视觉间距与读屏对 role=\"status\" 内含按钮区域的朗读行为。"
  ]
}
```
