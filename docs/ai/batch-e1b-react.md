# WineryUI batch-e1b-react AI契约

从 contracts/batch-e1b-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-slider"></a>
## Slider

稳定ID：`component.slider`

源码：[components/react/slider.jsx](./source/components/react/slider.jsx.txt)、[components/css/slider.css](./source/components/css/slider.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在连续或离散步长范围内选择单个数值（如音量、透明度、阈值）。
- 需要同时支持指针拖拽与键盘精细调节（方向键 ±step、PageUp/PageDown ±10×step、Home/End 到边界）。

### 何时不用

- 需要双滑块区间选择（range）或多滑块时不要用；当前仅支持单 thumb。
- 需要输入精确数字并直接编辑时，应组合 InputNumber 而非期待 Slider 可键入文本。

### 所需上下文

- 应用入口加载一次 tokens/dist/wineryui.css；组件自身引入 ../css/slider.css。
- 仅命名导出 Slider，无默认导出。
- role="slider" 在内部 thumb 上；aria-label 只传给 thumb，不落在根 div。

### 真实导入与路径基准

- {"syntax":"import { Slider } from '../components/react/slider.jsx';","relativeTo":"tests","path":"components/react/slider.jsx","exportName":"Slider","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/slider.css","moduleSpecifier":"../css/slider.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"React Slider 键盘方向键 / Home / End / PageUp / PageDown 按 step 对齐并夹取边界","minimal":true,"scenario":"最小可用：defaultValue=7、step=5，键盘调节并对齐到 10"}

### 属性与默认值

- {"name":"value","type":"number | undefined","default":"undefined","notes":"value !== undefined 即为受控；受控时不更新内部值，仅回调 onChange。渲染时不做 clamp，越界 value 会原样显示。"}
- {"name":"defaultValue","type":"number","default":"0","notes":"非受控初始值，仅 useState 初始化时读取一次。"}
- {"name":"onChange","type":"(next: number) => void","default":"undefined","notes":"提交数值回调（非原生 Event）；即使夹取后与当前值相同也会调用。"}
- {"name":"min","type":"number","default":"0","notes":"最小值，同时作为 step 对齐基准。"}
- {"name":"max","type":"number","default":"100","notes":"最大值；max === min 时填充/滑块百分比按 0 计算。"}
- {"name":"step","type":"number","default":"1","notes":"步长；step <= 0 时内部 safeStep 回退为 1。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"根节点追加 wui-slider--disabled，thumb 设 tabIndex=-1 与 aria-disabled=true，忽略指针和键盘。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加在 wui-slider 与 disabled 修饰类之后。"}
- {"name":"aria-label","type":"string","default":"\"滑块\"","notes":"仅绑定到 thumb（role=\"slider\"），不透传到根 div。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"展开到根 div.wui-slider（位于 className 之前，不能覆盖组件计算的 className）。"}

### 事件签名

- {"name":"onChange","signature":"(next: number) => void","notes":"轨道 mousedown、document mousemove 拖拽、键盘方向键/Home/End/PageUp/PageDown 触发；返回夹取并对齐 step 后的 number。"}

### 插槽

- {"name":"children（未使用）","notes":"组件不解构也不渲染 children，轨道与 thumb 结构固定。"}

### 状态契约

- 受控/非受控：value !== undefined 时完全由 props.value 决定显示，否则由内部 state（defaultValue 初始化）决定。
- 拖拽态 dragging：轨道 mousedown 置 true 并在 document 挂载 mousemove/mouseup；mouseup 或组件卸载时移除监听。
- getBoundingClientRect().width 为 0（如无布局环境）时指针路径返回当前值，不更新。
- clamp 仅在交互提交时执行；键盘和指针共用同一 clamp。

### 组合约束

- 可与表单标签组合：外部 <label> 不会自动关联 div[role=slider]，需显式传 aria-label。
- 右侧 .wui-slider__value 带 aria-hidden="true"，读屏只读取 thumb 的 aria-valuenow。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"轨道高度（×0.75）、thumb 尺寸（×2.5）与根间距（×2）"}
- {"name":"--winery-border","usage":"轨道底色"}
- {"name":"--winery-radius-control","usage":"轨道与填充圆角"}
- {"name":"--winery-accent","usage":"填充色与 thumb 2px 边框"}
- {"name":"--winery-surface","usage":"thumb 底色"}
- {"name":"--winery-focus","usage":"thumb :focus-visible 2px 轮廓"}
- {"name":"--winery-text-label-size","usage":"右侧数值文字字号"}
- {"name":"--winery-text-secondary","usage":"右侧数值文字颜色"}

### 允许定制

- 用 className 追加类并用 aria-label 提供可访问名称。
- 本组件无 --wui-* 局部变量；几何尺寸由 --winery-layout-base-unit 派生，不在组件内写死主题色。

### 禁止做法

- 不要默认导入 Slider（import Slider from ...）；slider.jsx 只提供命名导出。
- 不要把 onChange 当原生 change/input 事件处理（拿不到 event.target.value，参数是 number）。
- 不要传 children 期待自定义 thumb 或轨道内容，组件会忽略。
- 不要依赖组件自动修正越界的受控 value；渲染阶段不 clamp。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应组件为 components/vue/slider.vue，受控 prop 改为 modelValue，并同时派发 update:modelValue 与 change。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/slider.jsx:1-101",
      "components/css/slider.css:1-44"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Slider 共 5 条用例通过（React 3 + Vue 2）：键盘 step 对齐与边界夹取、指针拖拽与 mouseup 停止、受控不改写显示、禁用态忽略交互、双端事件签名。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器测量拖拽跟手性与触摸指针事件（当前仅监听 mouse 事件，无 pointer/touch 事件）。",
    "未验证屏幕阅读器对 aria-valuenow 的实时播报。"
  ]
}
```

<a id="component-rate"></a>
## Rate

稳定ID：`component.rate`

源码：[components/react/rate.jsx](./source/components/react/rate.jsx.txt)、[components/css/rate.css](./source/components/css/rate.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要 1–N 星（可含 0.5 半星）的满意度/等级评分录入。
- 需要键盘方向键/Home/End 调整评分且保持单一 Tab 停靠点（roving tabindex）。

### 何时不用

- 需要点击已选星再次清零时不要用：当前实现重复点击同一星不会清零，且值未变化时不会触发 onChange（已去重）。
- 需要自定义图标（非 ★）或非按钮展示型评分时，当前结构固定渲染 button + ★。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/rate.css。
- 仅命名导出 Rate，无默认导出。
- allowHalf 的左右半区判定依赖 getBoundingClientRect().width；无布局宽度时点击回退为整星。

### 真实导入与路径基准

- {"syntax":"import { Rate } from '../components/react/rate.jsx';","relativeTo":"tests","path":"components/react/rate.jsx","exportName":"Rate","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/rate.css","moduleSpecifier":"../css/rate.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"React Rate 点击星星提交分值，allowHalf 按指针左右半区预览半星并在移出后恢复","minimal":true,"scenario":"最小可用：5 星 allowHalf，点击第 3 星左半区得 2.5"}

### 属性与默认值

- {"name":"value","type":"number | undefined","default":"undefined","notes":"受控分值；value !== undefined 时组件不更新内部值。"}
- {"name":"defaultValue","type":"number","default":"0","notes":"非受控初始分值；0 表示未评分，所有星 aria-checked=false。"}
- {"name":"onChange","type":"(next: number) => void","default":"undefined","notes":"仅在 next !== 当前值时调用（与 Vue change 去重语义一致），参数为 number。"}
- {"name":"count","type":"number","default":"5","notes":"星星数量，渲染 count 个 button[role=radio]。"}
- {"name":"allowHalf","type":"boolean","default":"false","notes":"允许 0.5 步进；键盘 Home 在 allowHalf 时为 0.5，否则为 1。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"所有 button 设 disabled，忽略点击、悬停预览与键盘。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 div.wui-rate。"}
- {"name":"aria-label","type":"string","default":"\"评分\"","notes":"绑定到根 div[role=radiogroup]；每颗星另有 aria-label=\"<n> 星\"。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"展开到根 div.wui-rate。"}

### 事件签名

- {"name":"onChange","signature":"(next: number) => void","notes":"点击星星或键盘 ArrowRight/ArrowUp（+unit）、ArrowLeft/ArrowDown（-unit）、Home、End 时触发；值夹取到 [0, count] 并把焦点移到对应星；next 与当前值相同时不回调。"}

### 插槽

- {"name":"children（未使用）","notes":"星形固定为文本 ★，不接受自定义图标插槽。"}

### 状态契约

- activeStar = min(count, max(1, ceil(current || 0))) 决定唯一 tabIndex=0 的星；checkedStar = current > 0 ? activeStar : 0。
- hoverValue 在 mouseenter/mousemove/focus 时写入预览值，mouseleave/blur 时重置为 null；仅影响 CSS 类，不触发 onChange。
- 半星类名规则：star <= display 加 --active；allowHalf 且 star-0.5 <= display < star 加 --half。
- 提交值不做整数化，allowHalf=false 时键盘步长为 1，但受控传入 2.5 会按 ceil 归到第 3 星。

### 组合约束

- 根为 radiogroup，子星为 button[role=radio]（原生 button + radio 角色）；表单提交需外部隐藏字段或父级状态。
- 与 Vue 端一致：React onChange 与 Vue change 均仅在值变化时触发；Vue 另有每次派发的 update:modelValue。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"星间距（×0.25）、内边距（×0.25）与半星伪元素左偏移"}
- {"name":"--winery-text-muted","usage":"未选星与半星底层颜色"}
- {"name":"--winery-font-body","usage":"星形字体族"}
- {"name":"--winery-text-body-lg-size","usage":"星形字号"}
- {"name":"--winery-motion-feedback-duration","usage":"颜色过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"颜色过渡曲线"}
- {"name":"--winery-warning","usage":"选中/悬停/半星高亮色"}
- {"name":"--winery-focus","usage":":focus-visible 轮廓色"}
- {"name":"--winery-radius-control","usage":"焦点轮廓圆角"}

### 允许定制

- 通过 className 追加类；无 --wui-* 局部变量。
- prefers-reduced-motion: reduce 下 rate.css 关闭颜色 transition。

### 禁止做法

- 不要默认导入 Rate；rate.jsx 仅提供命名导出。
- 不要依赖 onChange 在重复点击同一星或到达边界时仍触发；值未变化不会回调。
- 不要期待点击当前星清零或传 clearable prop，源码不支持。
- 不要在 disabled 时期待悬停半星预览，源码显式跳过。

### 跨平台及环境适配

- 仅限 React Web 路径。
- Vue 对应 components/vue/rate.vue 使用 v-model（modelValue / update:modelValue）并额外提供值变化时才派发的 change 事件；React onChange 与 Vue change 去重语义一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/rate.jsx:1-105",
      "components/css/rate.css:1-42"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Rate 共 5 条用例通过（React 3 + Vue 2）：整星/半星点击与悬停预览恢复、重复提交去重、roving tabindex 与键盘导航边界夹取、禁用态、Vue 受控与 change 去重语义。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证 ::before 半星裁剪的视觉对齐。",
    "未验证屏幕阅读器对 button[role=radio] 嵌套语义的朗读。"
  ]
}
```

<a id="component-tooltip"></a>
## Tooltip

稳定ID：`component.tooltip`

源码：[components/react/tooltip.jsx](./source/components/react/tooltip.jsx.txt)、[components/css/tooltip.css](./source/components/css/tooltip.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要为图标按钮或简短触发文本补充一句话解释（纯辅助说明）。
- 需要 hover 与键盘 focus 均能唤起的轻量提示。
- 需要补充 placement 方位或 Escape 关闭，并用 aria-describedby 自动关联触发器。

### 何时不用

- 需要点击触发、可交互内容或受控开合时改用 Popover。
- 需要窄容器自动换行、自动翻转/碰撞检测或长文本时不要使用：white-space: nowrap 且无碰撞检测。
- 需要非单个 React 元素触发器自动建立 aria-describedby（如纯文本或 Fragment）时不要依赖自动关联，需调用方包装单个可聚焦元素。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/tooltip.css。
- 同时提供命名导出 Tooltip 与默认导出。
- 依赖 motion/react 的 AnimatePresence、useReducedMotion、React useId 与 cloneElement。
- 当 children 为单个有效 React 元素时，组件 cloneElement 合并 aria-describedby：外部已有 id 保留，仅在浮层可见时追加 tooltip useId 生成的 id；隐藏时恢复为仅外部 id（无外部 id 则不输出该属性）。

### 真实导入与路径基准

- {"syntax":"import { Tooltip } from '../components/react/tooltip.jsx';","relativeTo":"tests","path":"components/react/tooltip.jsx","exportName":"Tooltip","kind":"named"}
- {"syntax":"import Tooltip from '../components/react/tooltip.jsx';","relativeTo":"tests","path":"components/react/tooltip.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/tooltip.css","moduleSpecifier":"../css/tooltip.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}
- {"name":"motion","declaredVersion":"15.0.2","role":"从 motion/react 导入 motion / AnimatePresence / useReducedMotion；当前仓库不存在的 motion-v 不可套用到 Vue"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"React Tooltip 悬停展开、移出后经退场动画移除，焦点进入/离开同样触发","minimal":true,"scenario":"最小可用：<Tooltip content=\"提示文字\"><button>悬停我</button></Tooltip>"}

### 属性与默认值

- {"name":"content","type":"ReactNode","default":"undefined","notes":"浮层内容，渲染在带 id 的 motion.span.wui-tooltip__content[role=tooltip] 内；支持 ReactNode 富内容。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"触发器内容，渲染在根 span 内、浮层之后；若为单个有效 React 元素，会克隆并合并 aria-describedby。"}
- {"name":"placement","type":"\"top\" | \"bottom\" | \"left\" | \"right\"","default":"\"top\"","notes":"非法值回退为 \"top\"；给浮层添加 wui-tooltip__content-- 加 placement 的类，并按方位设置 transformOrigin（top: bottom center / bottom: top center / left: right center / right: left center）。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 span.wui-tooltip 的类名。"}
- {"name":"onMouseEnter / onMouseLeave / onFocus / onBlur / onKeyDown","type":"React DOM 事件处理器","default":"未提供","notes":"与内部显隐逻辑组合执行：onMouseEnter/onFocus 先调用外部，若未被 preventDefault 再显示；onMouseLeave/onBlur 先调用外部再隐藏；onKeyDown 先调用外部，再在 Escape 时隐藏。"}
- {"name":"...rest","type":"span 原生属性","default":"未提供","notes":"展开到根 span.wui-tooltip（在 className 与事件处理器之前）；id、data-*、style 等可透传；上述事件名已显式解构并组合而非覆盖。"}

### 事件签名

- {"name":"onMouseEnter / onFocus","signature":"(event: React.MouseEvent | React.FocusEvent) => void","notes":"外部回调先执行；event.defaultPrevented 为 false 时 setVisible(true)。"}
- {"name":"onMouseLeave / onBlur","signature":"(event: React.MouseEvent | React.FocusEvent) => void","notes":"外部回调先执行，随后无条件 setVisible(false)。"}
- {"name":"onKeyDown","signature":"(event: React.KeyboardEvent) => void","notes":"外部回调先执行；event.key === \"Escape\" 时 setVisible(false)。"}

### 插槽

- {"name":"children（等价插槽）","notes":"触发器内容；content 为 prop 而非插槽。单个有效元素会被 cloneElement 注入 aria-describedby。"}

### 状态契约

- 内部 visible 初始 false；根 span 的 mouseenter/focus 置 true（外部 preventDefault 可阻止），mouseleave/blur 置 false（无条件），Escape 通过 onKeyDown 关闭。
- visible 为 true 时挂载 role=tooltip 节点（id 来自 useId），带 wui-tooltip__content-- 加 placement 的类与对应 transformOrigin；关闭时经 AnimatePresence 执行 160ms 退场（opacity + scale 0.92）后卸载。
- useReducedMotion 为 true 时仅保留 opacity 且 duration=0。
- aria-describedby 仅在 visible 时包含 tooltip id；隐藏时若触发器无外部 describedby 则属性不输出。
- placement 非法值回退 top；不支持 open、defaultOpen、trigger 或 onOpenChange 等受控 props。

### 组合约束

- 包裹 Button 等可聚焦控件时，focus/blur 在根 span 冒泡触发显隐；同时为单个有效子元素合并 aria-describedby。
- 浮层 CSS 默认 bottom: 100% + 2×base-unit、left: 50%；--bottom/--left/--right 分别改到下方、左侧、右侧，且 white-space: nowrap。
- 箭头通过 .wui-tooltip__arrow 按方位旋转定位。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"浮层偏移（×2）、内边距（×1 / ×2）"}
- {"name":"--winery-surface","usage":"浮层与箭头底色"}
- {"name":"--winery-border-strong","usage":"浮层 1px 边框与箭头两边描边"}
- {"name":"--winery-text-body-size","usage":"正文字号及 --large 修饰类字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text","usage":"正文颜色"}
- {"name":"--winery-motion-status-duration","usage":"CSS opacity 过渡时长（仅 Vue/无 JS 分支使用）"}
- {"name":"--winery-motion-status-easing","usage":"CSS opacity 过渡曲线"}
- {"name":"--winery-text-caption-size","usage":"CSS --small 修饰类字号（组件 JS 不输出该类）"}
- {"name":"--winery-accent","usage":"CSS --primary 修饰类背景（组件 JS 不输出该类）"}
- {"name":"--winery-accent-contrast","usage":"CSS --primary / --secondary 修饰类文字色"}
- {"name":"--winery-text-secondary","usage":"CSS --secondary 修饰类背景"}

### 允许定制

- 可通过 className 追加根 span 类；placement 只接受 top/bottom/left/right。
- React 动画 transform 写在内联 style（transformOrigin 随 placement 变化）；JS 动画参数硬编码为 160ms / cubic-bezier(0.16, 1, 0.3, 1)，不读取 --winery-motion-* 变量。

### 禁止做法

- 不要通过 rest 传 onMouseEnter/onMouseLeave/onFocus/onBlur/onKeyDown 期待单独接管，它们会与内部逻辑组合执行（外部先调用）。
- 不要传 open、defaultOpen、trigger 或 onOpenChange，React Tooltip 不支持这些受控 props。
- 不要依赖自动翻转或碰撞检测，浮层不会根据视口边界移动。
- 不要在窄容器放长句并期待换行，tooltip.css 写死了 white-space: nowrap。

### 跨平台及环境适配

- 仅限 React Web 路径；使用 React useId 生成 tooltip id 并通过 cloneElement 关联单个有效子元素。
- Vue 对应 components/vue/tooltip.vue 不使用 JS 状态或 motion，而是内容节点常驻 DOM + CSS :hover/:focus-within 控制 opacity，且 content 仅接受纯文本 String；共享 CSS 的 --bottom/--left/--right 方位类仅 React 端接线。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/tooltip.jsx:1-74",
      "components/css/tooltip.css:1-100"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 30 条用例全部通过；Tooltip 5 条（React 3 + Vue 2）：React 悬停/焦点与退场卸载、外部事件组合与 Escape 关闭、aria-describedby 可见性合并/回收与 placement；Vue 常驻 DOM 与纯文本插值。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证四个 placement 的箭头/溢出视口裁剪（无自动翻转/碰撞检测）。",
    "未做 WCAG 1.4.13（Esc 关闭/悬停持久）与真实读屏关联验收。"
  ]
}
```

<a id="component-popover"></a>
## Popover

稳定ID：`component.popover`

源码：[components/react/popover.jsx](./source/components/react/popover.jsx.txt)、[components/css/popover.css](./source/components/css/popover.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要点击或悬停触发一段补充说明、详情卡片或轻量操作面板。
- 需要受控（open + onOpenChange）或非受控（defaultOpen）的气泡开合。

### 何时不用

- 需要模态焦点陷阱、遮罩或焦点自动移入浮层时改用 Modal/Drawer。
- 只需要纯文本 hover 提示且不需要点击/受控开合时可用更轻量的 Tooltip。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/popover.css。
- 仅命名导出 Popover，无默认导出。
- 触发器为 span[role=button][tabindex=0]，浮层 role 固定为 tooltip（即使放交互内容）。

### 真实导入与路径基准

- {"syntax":"import { Popover } from '../components/react/popover.jsx';","relativeTo":"tests","path":"components/react/popover.jsx","exportName":"Popover","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/popover.css","moduleSpecifier":"../css/popover.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"React Popover 点击展开，Escape 与外部 mousedown 关闭，关闭态移除 aria-controls","minimal":true,"scenario":"最小可用：默认 click 触发，placement=top"}

### 属性与默认值

- {"name":"trigger","type":"'click' | 'hover'","default":"\"click\"","notes":"click 模式绑定触发器 click 与 Enter/Space；hover 模式在根 span 的 mouseenter/mouseleave 开合，不响应触发器 click。"}
- {"name":"content","type":"ReactNode","default":"undefined","notes":"浮层内容，打开时渲染在 div[role=tooltip] 中。"}
- {"name":"placement","type":"'top' | 'bottom' | 'left' | 'right'","default":"\"bottom\"","notes":"直接拼接为 wui-popover__content--<placement>；未知值无对应 CSS 定位规则。"}
- {"name":"open","type":"boolean | undefined","default":"undefined","notes":"open !== undefined 即受控；组件只回调 onOpenChange，不自行改变开合。"}
- {"name":"defaultOpen","type":"boolean","default":"false","notes":"非受控初始开合状态。"}
- {"name":"onOpenChange","type":"(next: boolean) => void","default":"undefined","notes":"点击、键盘切换、Escape、外部 mousedown、hover 进出时请求变更。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 span.wui-popover。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-popover__trigger 内。"}
- {"name":"...rest","type":"span 原生属性","default":"未提供","notes":"展开到根 span（ref 与 onMouseEnter/onMouseLeave 在 {...rest} 之后绑定）。"}

### 事件签名

- {"name":"onOpenChange","signature":"(next: boolean) => void","notes":"请求打开/关闭；Escape 与外部 mousedown 均传 false；原生控件（button, a[href], input, select, textarea）内的 Enter/Space 不重复切换。"}

### 插槽

- {"name":"children（触发器等价插槽）","notes":"触发器内容；content 在 React 端是 prop，不是独立插槽。"}

### 状态契约

- open !== undefined 为受控，否则由 defaultOpen 初始化内部 innerOpen。
- 仅打开时挂载内容节点并生成 useId；关闭时不输出 aria-controls，避免悬空引用。
- 打开期间在 document 监听 mousedown：落在 rootRef 外调用 setOpen(false)。
- 无退场动画（不使用 AnimatePresence），关闭立即卸载内容节点；打开时不移动焦点。

### 组合约束

- 触发器已有 role=button，若 children 再放原生 <button> 会形成嵌套 button 角色（测试中可同时匹配到内外两个 button）。
- hover 模式下浮层在根 span 内，指针从触发器移入浮层不会触发 mouseleave。

### 设计令牌

- {"name":"--winery-radius-control","usage":"触发器圆角"}
- {"name":"--winery-focus","usage":"触发器 :focus-visible 轮廓"}
- {"name":"--winery-surface","usage":"浮层背景"}
- {"name":"--winery-border","usage":"浮层 1px 边框"}
- {"name":"--winery-radius-card","usage":"浮层圆角"}
- {"name":"--winery-shadow-overlay","usage":"浮层阴影"}
- {"name":"--winery-layout-base-unit","usage":"浮层内边距（×1.5）"}
- {"name":"--winery-text","usage":"浮层文字颜色"}
- {"name":"--winery-text-body-size","usage":"浮层字号"}

### 允许定制

- 通过 className 与 content（ReactNode）定制；无 --wui-* 局部变量。
- 浮层 z-index: 100、min-width: 150px、四向偏移 8px 为 CSS 固定值。

### 禁止做法

- 不要默认导入 Popover；popover.jsx 仅命名导出。
- 不要在受控 open 模式下期待组件自行响应 Esc/外部点击关闭，父级必须处理 onOpenChange 更新 open。
- 不要把需要焦点陷阱或 aria-haspopup=dialog 的复杂表单直接当模态框用（浮层 role 固定为 tooltip）。
- 不要在内嵌原生 button 的触发器上依赖外层 Enter/Space 处理，源码会跳过原生控件。

### 跨平台及环境适配

- 仅限 React Web 路径。
- Vue 对应 components/vue/popover.vue 的 content prop 限定为 String，富文本/交互内容需使用 #content 插槽，事件为 update:open 与 openChange。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/popover.jsx:1-87",
      "components/css/popover.css:1-31"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Popover 共 5 条用例通过（React 3 + Vue 2）：点击/Escape/外部 mousedown 关闭、关闭态移除 aria-controls、Enter/Space 与原生控件防重复切换、hover 模式、受控模式与 Vue content 插槽。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证四向定位的视口溢出翻转。",
    "未验证屏幕阅读器对嵌套触发器与 role=tooltip 交互内容的朗读。"
  ]
}
```

<a id="component-dropdown"></a>
## Dropdown

稳定ID：`component.dropdown`

源码：[components/react/dropdown.jsx](./source/components/react/dropdown.jsx.txt)、[components/css/dropdown.css](./source/components/css/dropdown.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要从少量互斥选项中单选（如下拉筛选、视图切换）。
- 需要完整的键盘操作（↑↓/Home/End 跳过禁用项、Enter/Space 选中、Escape/Tab 关闭）。

### 何时不用

- 需要多选、搜索过滤、分组或远程分页加载时不要用，当前 options 仅支持扁平单选。
- 需要外部受控菜单开合（open + onOpenChange）或右键/悬停上下文菜单触发时不要用。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/dropdown.css。
- 同时提供命名导出 Dropdown 与默认导出。
- 依赖 motion/react 的 AnimatePresence、motion 与 useReducedMotion。

### 真实导入与路径基准

- {"syntax":"import { Dropdown } from '../components/react/dropdown.jsx';","relativeTo":"tests","path":"components/react/dropdown.jsx","exportName":"Dropdown","kind":"named"}
- {"syntax":"import Dropdown from '../components/react/dropdown.jsx';","relativeTo":"tests","path":"components/react/dropdown.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/dropdown.css","moduleSpecifier":"../css/dropdown.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}
- {"name":"motion","declaredVersion":"15.0.2","role":"从 motion/react 导入 motion / AnimatePresence / useReducedMotion；当前仓库不存在的 motion-v 不可套用到 Vue"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"React Dropdown 点击展开，键盘跳过禁用项，Enter 选中并恢复触发器焦点","minimal":true,"scenario":"最小可用：options 含 disabled 项，键盘导航并选中"}

### 属性与默认值

- {"name":"options","type":"Array<{ value: string | number, label: ReactNode, disabled?: boolean }>","default":"[]","notes":"扁平选项；key 取 String(option.value)，selected 用 === 严格比较。"}
- {"name":"value","type":"string | number | undefined","default":"undefined","notes":"受控选中值；value !== undefined 时不更新内部选中值。"}
- {"name":"defaultValue","type":"string | number | undefined","default":"undefined","notes":"非受控初始选中值。"}
- {"name":"onChange","type":"(value: string | number) => void","default":"undefined","notes":"选中可用选项时回调 option.value，随后关闭菜单并聚焦触发器。"}
- {"name":"placeholder","type":"string","default":"\"请选择\"","notes":"未匹配到当前选中项时显示的占位文本。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用触发按钮并追加 wui-dropdown--disabled；toggle 与键盘处理器均检查 disabled，程序化 click 也不会展开。"}
- {"name":"placement","type":"'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight'","default":"\"bottomLeft\"","notes":"不在白名单内时回退为 bottomLeft，输出 wui-dropdown--<placement>。"}
- {"name":"size","type":"'default' | 'large' | 'small'","default":"\"default\"","notes":"非 default 时追加 wui-dropdown--<size>（CSS 定义 --large / --small 最小宽度）。"}
- {"name":"label","type":"string","default":"\"下拉选择\"","notes":"同时作为触发按钮与 listbox 的 aria-label。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 div.wui-dropdown 类名末尾。"}
- {"name":"...rest","type":"div 原生属性","default":"未提供","notes":"展开在根 div 的 className/ref 之后；传 ref 会覆盖内部 rootRef。"}

### 事件签名

- {"name":"onChange","signature":"(value: string | number) => void","notes":"点击可用 option 或在展开态按 Enter/Space 选中 activeIndex 对应项时触发；禁用项被跳过/忽略。"}

### 插槽

- {"name":"children（未使用）","notes":"菜单与触发器内容由 options / placeholder / label 决定。"}

### 状态契约

- open 仅为内部 state，不受外部 prop 控制；打开时 activeIndex 指向首个可用项（点击/Enter/Space/ArrowDown）或最后一个可用项（ArrowUp）。
- moveActive 在可用项索引列表内移动并在两端夹取，不循环回绕。
- 关闭路径：选中/Escape/再次点击触发器调用 close(true) 恢复触发器焦点；外部 mousedown 与 Tab 调用 close(false) 不抢焦点。
- 菜单挂载/卸载由 AnimatePresence 管理（200ms opacity + y:-8 过渡），收起瞬间 aria-expanded 已为 false，但菜单节点在退场完成前仍在 DOM 中。
- 源码注释称 combobox 模式，但实际触发器是 button[aria-haspopup=listbox]，没有 role=combobox。
- toggle 与 handleTriggerKeyDown 均检查 disabled，禁用时程序化触发 click/keydown 也不会展开菜单。

### 组合约束

- 焦点始终留在触发按钮，选项为 li[role=option]（不可 Tab 聚焦），菜单 mousedown 调用 preventDefault 防止焦点转移。
- 展开期间在 document 监听 mousedown，卸载时清理。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根间距、触发器内边距、菜单最大高度（×40）、选项内边距与最小宽度"}
- {"name":"--winery-font-body","usage":"触发器与选项字体族"}
- {"name":"--winery-border-strong","usage":"触发器底部 1px 线与菜单 1px 边框"}
- {"name":"--winery-text-body-size","usage":"触发器与选项字号"}
- {"name":"--winery-text-body-line-height","usage":"触发器与选项行高"}
- {"name":"--winery-text","usage":"触发器文字、选中/高亮选项与 caret 颜色"}
- {"name":"--winery-motion-feedback-duration","usage":"触发器边线颜色与选项背景/文字过渡时长"}
- {"name":"--winery-motion-feedback-easing","usage":"反馈过渡曲线"}
- {"name":"--winery-text-muted","usage":"禁用态、占位文本与禁用选项颜色"}
- {"name":"--winery-focus","usage":"触发器 :focus-visible 轮廓"}
- {"name":"--winery-surface","usage":"菜单背景"}
- {"name":"--winery-shadow-overlay","usage":"菜单阴影"}
- {"name":"--winery-text-secondary","usage":"选项默认文字色"}
- {"name":"--winery-surface-alt","usage":"选项 hover 与高亮（--active）背景"}
- {"name":"--winery-text-label-weight","usage":"选中项（--selected）字重"}
- {"name":"--winery-motion-navigation-duration","usage":"Vue Transition 时长（React 端动画硬编码 0.2s）"}
- {"name":"--winery-motion-navigation-easing","usage":"Vue Transition 曲线（React 端硬编码 [0.16, 1, 0.3, 1]）"}

### 允许定制

- 通过 options、placement、size、label、className 配置；无 --wui-* 局部变量。
- React 动画参数（200ms、y:-8、ease [0.16,1,0.3,1]）在 JSX 内硬编码，不随 --winery-motion-navigation-* 改变。

### 禁止做法

- 不要传 open / onOpenChange 期待受控菜单开合，当前不支持。
- 不要传 mode="multiple" 或期待数组 value，当前仅单选。
- 不要用 getByRole('combobox') 查询触发器，真实角色是 button（aria-haspopup=listbox）。
- 不要在选中后立即断言菜单节点已从 DOM 移除（AnimatePresence 退场期间仍在 DOM），应断言 aria-expanded=false。

### 跨平台及环境适配

- 仅限 React Web 路径。
- Vue 对应 components/vue/dropdown.vue 使用 modelValue / update:modelValue + change，动画改用 <Transition name="wui-dropdown">，且 toggle() 与键盘处理都检查 disabled。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/dropdown.jsx:1-211",
      "components/css/dropdown.css:1-154"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Dropdown 共 5 条用例通过（React 3 + Vue 2）：键盘跳过禁用项与边界夹取、Enter 选中恢复焦点、外部 mousedown 与 Escape、placement 回退与 size/disabled 类名、Vue 双事件与禁用态守卫。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证菜单最大高度滚动与上翻（topLeft/topRight）视觉效果。",
    "未验证读屏对 aria-activedescendant 的播报。"
  ]
}
```

<a id="component-alert"></a>
## Alert

稳定ID：`component.alert`

源码：[components/react/alert.jsx](./source/components/react/alert.jsx.txt)、[components/css/alert.css](./source/components/css/alert.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在页面或表单内联展示成功、警告、危险或一般提示信息。
- 需要危险错误以 role=alert 即时播报、其余状态以 role=status 礼貌播报。

### 何时不用

- 需要自动消失或全局顶部通知时不要用（可考虑 Message/Notification）。
- 需要图标位或复杂表单操作区时不要用；可通过 children 自行组合内容。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/alert.css。
- 同时提供命名导出 Alert 与默认导出。
- 语义错误变体推荐 danger；variant="error" 会归一为 danger（输出 wui-alert--danger 与 role=alert）。如需退出动画，父级需用 AnimatePresence 包裹并按条件渲染。

### 真实导入与路径基准

- {"syntax":"import { Alert } from '../components/react/alert.jsx';","relativeTo":"tests","path":"components/react/alert.jsx","exportName":"Alert","kind":"named"}
- {"syntax":"import Alert from '../components/react/alert.jsx';","relativeTo":"tests","path":"components/react/alert.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/alert.css","moduleSpecifier":"../css/alert.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}
- {"name":"motion","declaredVersion":"15.0.2","role":"从 motion/react 导入 motion / AnimatePresence / useReducedMotion；当前仓库不存在的 motion-v 不可套用到 Vue"}

### 同源最小示例与状态例

- {"path":"tests/batch-e1b-controls.test.jsx","exportName":"React Alert danger 输出 role=alert，其余变体输出 role=status，error 归一为 danger，标题与正文按条件渲染","minimal":true,"scenario":"最小可用：<Alert title=\"提示\">正文</Alert>"}

### 属性与默认值

- {"name":"variant","type":"'info' | 'success' | 'warning' | 'danger' | 'error'","default":"\"info\"","notes":"info 不追加修饰类；success/warning/danger 追加 wui-alert--<variant>；error 归一为 danger；仅 danger 输出 role=alert，其余 role=status。"}
- {"name":"title","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 div.wui-alert__title（CSS text-transform: uppercase）。"}
- {"name":"closable","type":"boolean","default":"false","notes":"为真时追加 wui-alert--dismissible 并在根节点内渲染 button.wui-alert__close（aria-label=\"关闭\"）。"}
- {"name":"onClose","type":"(event: React.MouseEvent<HTMLButtonElement>) => void","default":"undefined","notes":"点击内置关闭按钮时回调原始鼠标事件；组件不自动卸载，由父级决定是否移除。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 div.wui-alert__desc；默认不内置关闭按钮时可放入调用方自定义操作。"}
- {"name":"className / ...rest","type":"原生 div 属性","default":"未提供","notes":"className 与内置类合并，id、style、data-*、onClick 等展开到根 motion.div。"}

### 事件签名

- {"name":"onClose","signature":"(event: React.MouseEvent<HTMLButtonElement>) => void","notes":"仅在 closable 且点击 .wui-alert__close 时触发；组件自身不改变可见状态。"}

### 插槽

- {"name":"children（等价插槽）","notes":"正文内容；可放入调用方自定义操作按钮，或在 closable 之外自行组合关闭逻辑。"}

### 状态契约

- 无内部可见状态：closable 只渲染关闭按钮并调用 onClose，不自动卸载。
- 根节点为 motion.div：初始 opacity 0 + y:-12，进场 280ms ease [0.16,1,0.3,1]；exit 需父级 AnimatePresence 才会执行。
- useReducedMotion 为 true 时仅淡入淡出且 duration=0。
- 根节点透传 ...rest：className 合并到内置类，id/style/data-* 落到根 motion.div；显式 role 与 aria-live 按归一后的 variant 输出。

### 组合约束

- 内置关闭：<Alert closable onClose={...} /> 只回调不移除，父级需按条件渲染或 state 控制。
- showcase/src/Docs.jsx 使用 variant="danger" 展示危险告警；Message/Alert 示例统一使用 danger 作为错误语义。

### 设计令牌

- {"name":"--winery-border","usage":"四周 1px 边框"}
- {"name":"--winery-accent","usage":"默认（info）左侧 2px 色条"}
- {"name":"--winery-surface-alt","usage":"告警背景色"}
- {"name":"--winery-layout-base-unit","usage":"内边距（×2 / ×3）与标题正文间距（×1）"}
- {"name":"--winery-font-body","usage":"字体族"}
- {"name":"--winery-success","usage":"success 左侧色条"}
- {"name":"--winery-warning","usage":"warning 左侧色条"}
- {"name":"--winery-danger","usage":"danger 左侧色条"}
- {"name":"--winery-text-label-size","usage":"标题字号"}
- {"name":"--winery-text-label-weight","usage":"标题字重"}
- {"name":"--winery-text-label-tracking","usage":"标题字距（配合 uppercase）"}
- {"name":"--winery-text","usage":"标题颜色"}
- {"name":"--winery-text-body-size","usage":"正文字号及 --large 修饰类字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text-secondary","usage":"正文颜色"}
- {"name":"--winery-text-caption-size","usage":"CSS --small 修饰类字号（组件 JS 不输出该类）"}
- {"name":"--winery-text-muted","usage":"CSS .wui-alert__close 颜色（组件未实现该节点）"}
- {"name":"--winery-surface","usage":"关闭按钮 hover 背景"}
- {"name":"--winery-radius-control","usage":"关闭按钮圆角"}
- {"name":"--winery-text-body-lg-size","usage":"关闭按钮 × 字号"}
- {"name":"--winery-focus","usage":"关闭按钮 focus-visible 轮廓色"}

### 允许定制

- 支持 variant、title、closable、onClose、children、className 与 ...rest；根节点可接 id/style/data-* 做定位与样式覆盖。
- CSS 中预留的 --large / --small 修饰类仍未接线；-dismissible / __close 已由 closable 与关闭按钮使用。
- React 动画 280ms 与缓存在 JSX 内硬编码。

### 禁止做法

- 不要期待 closable 自动卸载 Alert；需要移除请在 onClose 中更新父级状态。
- 不要在没有 AnimatePresence 包裹时期待卸载播放 exit 动画。
- 不要假设 onClose 会收到自定义 payload；参数是原始 React 鼠标事件。

### 跨平台及环境适配

- 仅限 React Web 路径。
- Vue 对应 components/vue/alert.vue 额外提供 description String prop 与默认插槽（插槽优先），同样支持 closable/close 事件、error 归一为 danger、className 与 $attrs 透传，无 motion 动画。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/alert.jsx:1-60",
      "components/css/alert.css:1-80"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e1b-controls.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e1b-controls.test.jsx",
    "scope": "本批 Alert 共 5 条用例通过（React 3 + Vue 2）：info/success/warning/danger/error 语义角色与归一、条件渲染标题正文、closable/onClose 与关闭按钮、rest/$attrs 透传、调用方插槽/children 组合关闭。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；交互仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证 280ms 进出场与 reduced-motion 媒体查询。",
    "未验证屏幕阅读器对动态插入 role=alert / role=status 的实际播报。"
  ]
}
```
