# WineryUI batch-e2b-react AI契约

从 contracts/batch-e2b-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-skeleton"></a>
## Skeleton

稳定ID：`component.skeleton`

源码：[components/react/skeleton.jsx](./source/components/react/skeleton.jsx.txt)、[components/css/skeleton.css](./source/components/css/skeleton.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 数据加载期间需要按最终版面轮廓展示文本行、标题或头像占位。
- 需要通过 width / height 快速覆盖占位块尺寸，并透传 className / id / style / data-*，且接受组件固定的「加载中」无障碍名称。

### 何时不用

- 需要自定义骨架内部结构（多行组合、头像+段落插槽）或自定义可访问名称时，应在外层组合多个 Skeleton 或自行封装容器。

### 所需上下文

- 应用入口加载一次 tokens/dist/wineryui.css；组件自身引入 ../css/skeleton.css。
- 同时提供命名导出 Skeleton 与默认导出 Skeleton。
- 解构 { variant, width, height, className = "", style, ...rest }：className 与内置类合并，style 与 width/height 合并（外部 style 覆盖同名字段），其余 rest（id/data-*/onClick 等）展开到根 span。
- 根节点固定 role="status"、aria-busy="true" 与 aria-label="加载中"，且写在 ...rest 之后，调用方无法通过 rest 覆盖。

### 真实导入与路径基准

- {"syntax":"import { Skeleton } from '../components/react/skeleton.jsx';","relativeTo":"tests","path":"components/react/skeleton.jsx","exportName":"Skeleton","kind":"named"}
- {"syntax":"import Skeleton from '../components/react/skeleton.jsx';","relativeTo":"tests","path":"components/react/skeleton.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/skeleton.css","moduleSpecifier":"../css/skeleton.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Skeleton 双导出一致，默认 text 变体输出 role=status / aria-busy / aria-label","minimal":true,"scenario":"最小可用：<Skeleton /> 或 <Skeleton variant=\"title\" width={120} height=\"2rem\" />"}
- {"path":"showcase/src/Docs.jsx","exportName":"Skeleton 变体演示（showcase/src/Docs.jsx:211-213）","minimal":false,"scenario":"showcase 中分别演示 title / text / circle 三种变体"}
- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Skeleton 透传 className / id / data-* 并合并 width/height 与 style","minimal":false,"scenario":"<Skeleton width={120} style={{ width: 80, opacity: 0.5 }} className=\"x\" id=\"s\" />"}

### 属性与默认值

- {"name":"variant","type":"string","default":"\"text\"","notes":"直接拼接为 wui-skeleton--<variant>。JSDoc 声明 text / title / circle；CSS 另定义了 --large / --small 高度规则，传 variant=\"large\"/\"small\" 也会命中对应类名。"}
- {"name":"width","type":"string | number | undefined","default":"undefined","notes":"写入内联 style.width；数字由 React 自动补 px（如 120 → 120px），字符串原样使用（如 \"50%\"、\"2rem\"）。undefined 时使用 CSS 变体默认宽度。"}
- {"name":"height","type":"string | number | undefined","default":"undefined","notes":"写入内联 style.height；数字由 React 自动补 px，字符串原样使用。"}
- {"name":"className / style / ...rest","type":"string / CSSProperties / 原生 span 属性与事件","default":"未提供","notes":"className 与内置类合并；style 与 width/height 合并（width/height 先写、外部 style 后写）；id/data-*/onClick 等其余属性展开到根 span（位于固定 role/aria-* 之前）。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"纯展示组件，无自定义回调；onClick 等原生 DOM 事件可经 ...rest 透传到根 span。"}

### 插槽

- {"name":"children（未使用）","notes":"函数未解构 children，传入子节点会被忽略，输出空的 <span>。"}

### 状态契约

- 无内部状态；输出固定为 <span class="wui-skeleton wui-skeleton--<variant>" role="status" aria-busy="true" aria-label="加载中">。
- 加载完成后的移除由父级条件渲染控制，组件自身不感知数据状态。
- CSS 动画：基础类使用 1.6s opacity 脉动（wui-skeleton-pulse）；skeleton.css 已移除渐变扫光覆盖块，与文件头「零渐变」注释一致。
- @media (prefers-reduced-motion: reduce) 下 .wui-skeleton { animation: none; }。

### 组合约束

- 可与外层块级容器组合模拟卡片/列表骨架；根节点为 inline-block，text/title 默认宽度分别为 100% / 60%。
- showcase/src/Docs.jsx:211-213 仅使用 variant 切换，未组合额外属性。

### 设计令牌

- {"name":"--winery-surface-alt","usage":"基础底色及 text 变体渐变中段色"}
- {"name":"--winery-layout-base-unit","usage":"text 高度（×3.5）、title 高度（×7）、circle 宽高（×10）、large 高度（×4）、small 高度（×2）"}

### 允许定制

- 支持 variant、width、height、className、style 与 ...rest（id/data-* 等）；无 --wui-* 局部变量。
- 需要额外容器布局时可在外层包裹；根 span 的宽高与样式可直接通过 props/style 扩展。

### 禁止做法

- 不要传 children 期待自定义骨架形状，组件忽略子节点。
- 不要依赖 aria-label prop 或 ...rest 修改读屏文案，源码写死了 aria-label="加载中" 且写在 rest 之后。
- 不要通过 ...rest 传 role 或 aria-busy 期待覆盖内置值。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/skeleton.vue 设置 inheritAttrs: false 并 v-bind="$attrs"，同样对数字 width/height 自动补 px，并支持 class/id/data-* 透传。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/skeleton.jsx:1-20",
      "components/css/skeleton.css:1-40"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "E2b 全批 36 条用例；Skeleton 共 5 条（React 3 + Vue 2）：双导出与默认 ARIA、变体与数字（自动补 px）/字符串宽高、React className/rest 透传与 style 合并、Vue 数字自动补 px 与 $attrs 透传。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证脉动动画与 reduced-motion 媒体查询的实际渲染。",
    "未验证屏幕阅读器对多个并列 role=status 占位块的播报噪声。"
  ]
}
```

<a id="component-spin"></a>
## Spin

稳定ID：`component.spin`

源码：[components/react/spin.jsx](./source/components/react/spin.jsx.txt)、[components/css/spin.css](./source/components/css/spin.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 按钮、卡片或局部区域正在异步加载，需要旋转指示器或带遮罩的加载态。
- 需要 delay 延迟显示以避免短时请求造成加载图标闪烁。

### 何时不用

- 需要全屏模态加载并锁定焦点/滚动时不要直接用 Spin（遮罩仅 absolute 覆盖容器，无焦点管理或滚动锁定）。
- 需要独立模式时不要传 children={0} 或空字符串：React 端只有 children 为 undefined / null / false 才视为无包裹内容，0 与空字符串仍会进入包裹模式。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/spin.css。
- 同时提供命名导出 Spin 与默认导出 Spin。
- delay 依赖 setTimeout；卸载或 spinning/delay 变化时会 clearTimeout。

### 真实导入与路径基准

- {"syntax":"import { Spin } from '../components/react/spin.jsx';","relativeTo":"tests","path":"components/react/spin.jsx","exportName":"Spin","kind":"named"}
- {"syntax":"import Spin from '../components/react/spin.jsx';","relativeTo":"tests","path":"components/react/spin.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/spin.css","moduleSpecifier":"../css/spin.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Spin 包裹模式渲染 overlay 与容器 aria-busy，并把 rest 透传到 .wui-spin","minimal":true,"scenario":"最小可用：<Spin tip=\"加载中…\"><List /></Spin> 或独立 <Spin size=\"large\" />"}
- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Spin children 为 0 或空串时仍进入包裹模式","minimal":false,"scenario":"<Spin>0</Spin> 与 <Spin>{''}</Spin> 仍渲染 .wui-spin__container 与遮罩"}

### 属性与默认值

- {"name":"spinning","type":"boolean","default":"true","notes":"是否显示加载态；false 时独立模式返回 null，包裹模式仅隐藏遮罩并移除容器 aria-busy。"}
- {"name":"delay","type":"number","default":"0","notes":"延迟显示毫秒数；>0 时先隐藏，setTimeout 到期后才置 visible=true；0 或 falsy 立即显示。"}
- {"name":"size","type":"'default' | 'small' | 'large' | string","default":"\"default\"","notes":"非 default 时追加 wui-spin--<size>（CSS 定义 small 14px、large 32px 圆点）。"}
- {"name":"tip","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-spin__tip，同时移除 .wui-spin 上的 aria-label=\"加载中\"，改由 tip 文本提供可访问名称。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"非 undefined/null/false 时启用包裹模式（0 与空字符串也会进入）：外层 .wui-spin__container 渲染 children + .wui-spin__overlay。"}
- {"name":"wrapperClassName","type":"string","default":"undefined","notes":"仅包裹模式生效，追加到 .wui-spin__container。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到 .wui-spin（在 rest 之后，覆盖 rest 中的同名类）。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"绑定到 .wui-spin 内联 style。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"展开到 .wui-spin 的 {...rest}（位于 className/style/role/aria-live/aria-label 之前），因此 role、aria-live、aria-label、className 不可通过 rest 覆盖。"}

### 事件签名

- {"name":"（无自定义业务事件）","signature":"—","notes":"可通过 ...rest 监听 .wui-spin 上的原生合成事件（如 onClick）；遮罩与容器不拦截事件。"}

### 插槽

- {"name":"children（被包裹内容）","notes":"truthy 时渲染在 .wui-spin__container 内、遮罩之下。"}

### 状态契约

- 内部 visible 初始值为 Boolean(spinning) && !delay；useEffect 监听 [spinning, delay]。
- spinning=false 时立即隐藏并清理定时器；spinning=true 且 delay>0 时先 setVisible(false) 再启动定时器，避免旧 visible 残留。
- 包裹模式容器 aria-busy 仅在 spinning && visible 时为 true，否则为 undefined（属性移除）。
- CSS @media (prefers-reduced-motion: reduce) 下 .wui-spin__dot { animation: none; }，旋转停止但遮罩与提示仍显示。

### 组合约束

- 包裹模式遮罩 .wui-spin__overlay 为 position:absolute; inset:0; z-index:10; opacity:0.85，依赖容器 position:relative。
- 遮罩不设置 pointer-events 或焦点陷阱，键盘用户仍可能 Tab 到遮罩下方控件。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"圆点与 tip 的纵向间距（×1）"}
- {"name":"--winery-surface","usage":"包裹模式遮罩背景色（配合 opacity: 0.85）"}
- {"name":"--winery-border","usage":"旋转圆点边框色"}
- {"name":"--winery-accent","usage":"旋转圆点 border-top-color"}
- {"name":"--winery-text-secondary","usage":"tip 文字颜色"}
- {"name":"--winery-text-body-size","usage":"tip 字号"}
- {"name":"--winery-text-body-line-height","usage":"tip 行高"}

### 允许定制

- 通过 size、tip、className、wrapperClassName、style 与 ...rest 定制；无 --wui-* 局部变量。
- 源码问题：spin.css 中圆点尺寸（20px / 14px / 32px）与 2px 边框为硬编码像素，未走 --winery-layout-base-unit。

### 禁止做法

- 不要传 children={0} 或空字符串并期待独立模式；它们仍会进入包裹模式，只有 undefined/null/false 才视为无包裹内容。
- 不要通过 ...rest 传 role / aria-label / aria-live 期待覆盖默认值，内联属性写在 {...rest} 之后会将其覆盖。
- 不要把 Spin 遮罩当作模态对话框使用，它没有焦点陷阱、Esc 关闭或滚动锁定。
- 不要在 Vue 端套用 React 的 children 判断或 motion-v，Vue 端使用 $slots.default 与纯 CSS 动画。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/spin.vue 使用默认插槽判断包裹模式（$slots.default 不受 falsy 文本影响），额外提供 #tip 插槽与 VNode tip；仅传 #tip 插槽而不传 tip prop 时，aria-label 仍为「加载中」。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/spin.jsx:1-66",
      "components/css/spin.css:1-50"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Spin 共 6 条用例（React 4 + Vue 2）：独立/包裹渲染、尺寸与 tip 的 aria-label 变化、delay 假定时器与重置清理、rest 透传边界、children 为 0 或空串仍进入包裹模式、Vue #tip 插槽与 $attrs。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证旋转动画与 reduced-motion 系统设置。",
    "未验证遮罩下键盘焦点可达性与读屏对 aria-busy 的播报。"
  ]
}
```

<a id="component-progress"></a>
## Progress

稳定ID：`component.progress`

源码：[components/react/progress.jsx](./source/components/react/progress.jsx.txt)、[components/css/progress.css](./source/components/css/progress.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 展示上传、同步、构建等可量化任务的完成进度（0–max）。
- 需要同时展示文本标签与整数百分比，或仅保留极简轨道。
- 需要透传 id/style/data-*、className 或自定义 aria-label。

### 何时不用

- 需要不确定进度（indeterminate）、环形进度、分段进度或自定义填充色时不要使用，当前不支持。
- 需要通过 rest 覆盖 role、aria-valuenow、aria-valuemin 或 aria-valuemax 时不要使用：这些属性由组件在 rest 之后写死，不能经 rest 覆盖。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/progress.css。
- 同时提供命名导出 Progress 与默认导出 Progress。
- 依赖 motion/react 的 motion 与 useReducedMotion。
- 不传 label 且未提供 aria-label 时，根节点默认 aria-label="进度"；外部 aria-label 优先级最高，其次 label，最后默认「进度」。
- value/max 经 Number 转换，非有限数回退；max 取有限值且 >0 才有效，否则 effectiveMax=0；aria-valuenow 与填充比例都按 [0, effectiveMax] 夹取。

### 真实导入与路径基准

- {"syntax":"import { Progress } from '../components/react/progress.jsx';","relativeTo":"tests","path":"components/react/progress.jsx","exportName":"Progress","kind":"named"}
- {"syntax":"import Progress from '../components/react/progress.jsx';","relativeTo":"tests","path":"components/react/progress.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/progress.css","moduleSpecifier":"../css/progress.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}
- {"name":"motion","declaredVersion":"15.0.2","role":"从 motion/react 导入 motion / useReducedMotion，驱动填充条 scaleX 动画"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Progress 双导出一致，输出 progressbar ARIA，label / showValue 控制 meta 行与四舍五入百分比","minimal":true,"scenario":"最小可用：<Progress value={72} max={100} label=\"施工进度\" showValue />"}
- {"path":"showcase/src/ThemeEditor.jsx","exportName":"ThemeEditor 预览进度（showcase/src/ThemeEditor.jsx:461）","minimal":false,"scenario":"<Progress value={60} max={100} label=\"预览进度\" showValue />"}

### 属性与默认值

- {"name":"value","type":"number | string","default":"0","notes":"经 Number() 转有限数（非有限回退 0），再夹取到 [0, effectiveMax] 用于填充比例与 aria-valuenow。"}
- {"name":"max","type":"number | string","default":"100","notes":"经 Number() 转有限数；仅保留 >0 的有效值作为 effectiveMax，否则为 0（此时 pct=0、aria-valuenow=0、aria-valuemax=0）。"}
- {"name":"label","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-progress__label（CSS text-transform: uppercase）；未传非空 aria-label 时作为根节点 aria-label 的回退名称。"}
- {"name":"showValue","type":"boolean","default":"false","notes":"true 时渲染 .wui-progress__value，文本为 Math.round(pct) + \"%\"；label 或 showValue 任一为真即渲染 .wui-progress__meta。"}
- {"name":"aria-label","type":"string","default":"undefined","notes":"外部可访问名称；非空字符串优先于 label，为空字符串时回退 label 或「进度」。"}
- {"name":"className","type":"string","default":"undefined","notes":"与 wui-progress 合并后写到根 div。"}
- {"name":"...rest","type":"原生 div 属性","default":"未提供","notes":"展开在根 div 最前，可透传 id/style/data-*；随后 className/role/aria-* 覆盖同名键，因此 role 与 aria-valuenow/min/max 不能被 rest 覆盖，aria-label 已单独解构。"}

### 事件签名

- {"name":"（无事件）","signature":"—","notes":"只读进度展示，无交互回调。"}

### 插槽

- {"name":"children（未使用）","notes":"未解构 children，传入子节点被忽略。"}

### 状态契约

- 无内部 state；max 经 toFiniteNumber 后只保留 >0 的有效值（否则 effectiveMax=0），value 同样转有限数并夹取到 [0, effectiveMax]（effectiveMax=0 时为 0）。
- pct = effectiveMax > 0 ? clampedValue / effectiveMax * 100 : 0；showValue 显示 Math.round(pct) + "%"，不会出现 NaN%。
- ARIA：role="progressbar"，aria-valuemin={0}，aria-valuemax={effectiveMax}，aria-valuenow={clampedValue}，aria-label={resolvedLabel}。
- React 填充层为 motion.div：内联 width: "100%"、transformOrigin: "left"、transition: "none"（覆盖 CSS 的 width transition），initial scaleX=0，animate scaleX=pct/100。
- React 动画时长硬编码 0.28s、ease [0.16, 1, 0.3, 1]；useReducedMotion() 为 true 时 duration=0。
- RTL 布局下 transformOrigin 固定为 left，不会自动镜像到右侧。

### 组合约束

- label 文本使用 text-transform: uppercase + 字距令牌，中文不受影响，英文会强制大写。
- 需要可访问名称但未传 label 时，React 端只能在外部包裹 <label> 或说明文本（div[role=progressbar] 不会自动关联外部 label）。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根纵向间距、meta 横向间距（×2）、轨道高度（×1）及 CSS 预留尺寸类"}
- {"name":"--winery-font-body","usage":"根字体族"}
- {"name":"--winery-text-label-size","usage":"label 与百分比字号"}
- {"name":"--winery-text-label-weight","usage":"label 字重"}
- {"name":"--winery-text-label-tracking","usage":"label 字距"}
- {"name":"--winery-text-secondary","usage":"label 文字颜色"}
- {"name":"--winery-text","usage":"百分比文字颜色与填充条背景色"}
- {"name":"--winery-border","usage":"轨道背景色"}
- {"name":"--winery-motion-surface-duration","usage":"CSS .wui-progress__fill 的 width 过渡时长（React 端被内联 transition:none 覆盖）"}
- {"name":"--winery-motion-surface-easing","usage":"CSS width 过渡曲线（React 端不使用）"}

### 允许定制

- 支持 value / max / label / showValue / aria-label / className 与 rest（id、style、data-* 等）；无 --wui-* 局部变量。
- CSS 末尾的 .wui-progress--large / --small / --striped / --animated 均无对应 React prop；--striped / --animated 已修正为作用于真实的 .wui-progress__fill 类名，需要时可经 className 手动启用（组件不提供 prop）。

### 禁止做法

- 不要依赖 rest 覆盖 role、aria-valuenow、aria-valuemin 或 aria-valuemax；这些属性在 rest 之后由组件写入。
- 不要传 NaN、Infinity 或负数 max 期待特殊效果：组件会回退为 0 并夹取到 0，显示 0%。
- 不要传 status、strokeColor、type="circle" 或 indeterminate 等属性，当前均不支持。
- 不要在 RTL 场景期待填充自动右对齐：transformOrigin 固定为 left。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/progress.vue 同样做有限数与夹取处理、aria-label 默认「进度」并透传 $attrs，但使用 CSS width transition 而非 motion scaleX。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/progress.jsx:1-65",
      "components/css/progress.css:1-66"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 36 条用例全部通过；Progress 5 条（React 3 + Vue 2）：React 双导出与 ARIA/label/showValue、越界与零 max 夹取、className/id/data-* 透传；Vue ARIA/宽度/$attrs 与边界夹取。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器测量 280ms scaleX 动画流畅度与 RTL 表现。",
    "未验证屏幕阅读器对进度变化的实时播报与外部 aria-label 覆盖的读屏效果。"
  ]
}
```

<a id="component-result"></a>
## Result

稳定ID：`component.result`

源码：[components/react/result.jsx](./source/components/react/result.jsx.txt)、[components/css/result.css](./source/components/css/result.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 操作完成、失败或异常页（404/403/500）需要居中的状态图标、标题、说明与后续操作按钮。
- 需要通过 icon prop 替换默认 Unicode 字形（✓ / ✗ / ℹ / ⚠ / 数字）。

### 何时不用

- 需要轻量行内提示或自动消失的反馈时改用 Alert / Toast，Result 占用整块居中版面且无自动关闭。
- 需要自定义各区域布局结构或语义标题级别（h1–h6）时，当前固定为 div，需外层补充语义。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/result.css。
- 同时提供命名导出 Result 与默认导出 Result。
- 根节点固定 role="status" 与 aria-live="polite"；图标容器 aria-hidden="true"。

### 真实导入与路径基准

- {"syntax":"import { Result } from '../components/react/result.jsx';","relativeTo":"tests","path":"components/react/result.jsx","exportName":"Result","kind":"named"}
- {"syntax":"import Result from '../components/react/result.jsx';","relativeTo":"tests","path":"components/react/result.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/result.css","moduleSpecifier":"../css/result.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Result 渲染 ReactNode 标题/副标题/操作区，并透传 className / style / rest","minimal":true,"scenario":"最小可用：<Result status=\"success\" title=\"支付成功\" subTitle=\"订单号 123\" extra={<Button>返回首页</Button>} />"}

### 属性与默认值

- {"name":"status","type":"'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500' | string","default":"\"info\"","notes":"拼接为 wui-result__icon--<status> 并索引内置字形；未知 status 字形回退为 ℹ，但类名仍保留未知值（无对应颜色规则）。"}
- {"name":"title","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-result__title。"}
- {"name":"subTitle","type":"ReactNode","default":"undefined","notes":"注意驼峰大写 T；truthy 时渲染 .wui-result__subtitle。"}
- {"name":"extra","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-result__extra，通常放操作按钮组。"}
- {"name":"icon","type":"ReactNode","default":"undefined","notes":"使用空值合并 icon ?? STATUS_ICONS[status] ?? STATUS_ICONS.info；传 null/undefined 用默认字形，传字符串或元素则覆盖。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到根 .wui-result。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"绑定到根节点内联 style。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"展开到根 div（位于 className/style/role/aria-live 之前），可传 id、data-*、onClick 等，但不能覆盖 role 与 aria-live。"}

### 事件签名

- {"name":"（无自定义业务事件）","signature":"—","notes":"可通过 ...rest 绑定根节点原生合成事件；操作按钮事件由 extra 内的子组件自行处理。"}

### 插槽

- {"name":"children（未使用）","notes":"未解构 children；额外内容必须通过 extra prop 传入，直接写在 <Result>...</Result> 之间会被忽略。"}

### 状态契约

- 无内部状态；纯按 props 渲染。
- title / subTitle / extra 均按 truthy 条件渲染，空字符串、0、null、undefined 不输出对应容器。
- 图标区固定 aria-hidden="true"，状态语义依赖 title / subTitle 文本。

### 组合约束

- 根节点 role="status" + aria-live="polite"；若用于路由切换后的整页结果，建议外层补充文档标题或 heading 语义。
- extra 中可组合 Button / Space 等操作区组件。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"根内边距（×6 / ×4）、图标下间距（×3）、标题下间距（×1）、副标题下间距与 extra 上间距（×3）"}
- {"name":"--winery-success","usage":"success 图标颜色"}
- {"name":"--winery-danger","usage":"error 图标颜色"}
- {"name":"--winery-warning","usage":"warning 图标颜色"}
- {"name":"--winery-accent","usage":"info 图标颜色"}
- {"name":"--winery-text-muted","usage":"404 / 403 / 500 图标颜色"}
- {"name":"--winery-text-subheading-size","usage":"标题字号"}
- {"name":"--winery-text-heading-weight","usage":"标题字重"}
- {"name":"--winery-text","usage":"标题颜色"}
- {"name":"--winery-text-body-size","usage":"副标题字号"}
- {"name":"--winery-text-body-line-height","usage":"副标题行高"}
- {"name":"--winery-text-secondary","usage":"副标题颜色"}

### 允许定制

- 支持 icon、className、style 与 ...rest；无 --wui-* 局部变量。
- 源码问题：result.css 中图标字号 72px 与 404/403/500 的 48px 为硬编码像素，未使用排版令牌。

### 禁止做法

- 不要把内容写在 children 里（<Result>内容</Result>），组件不渲染 children，必须使用 title / subTitle / extra。
- 不要把副标题 prop 写成小写 subtitle（React 端为 subTitle），拼错会被当作未知 rest 属性挂到根 DOM 上并触发 React 警告。
- 不要传 status="404" 时期待图标被读屏朗读，图标区固定 aria-hidden="true"。
- 不要依赖未知 status 自动获得语义色，未知值仅回退字形，不生成有效配色。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/result.vue 额外提供 #icon / #title / #sub-title / #extra 插槽（插槽优先于 prop），且支持 VNode 类型的 title/subTitle/extra/icon。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/result.jsx:1-37",
      "components/css/result.css:1-40"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Result 共 5 条用例通过（React 3 + Vue 2）：双导出与默认 info、7 种状态字形与未知回退、ReactNode 区域与 rest 透传、Vue VNode/#icon 插槽优先、Vue #title/#sub-title/#extra 插槽优先。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器核对 72px/48px 图标的视觉对齐。",
    "未验证路由切换后读屏对 role=status 的播报时机。"
  ]
}
```

<a id="component-message"></a>
## Message

稳定ID：`component.message`

源码：[components/react/message.jsx](./source/components/react/message.jsx.txt)、[components/css/message.css](./source/components/css/message.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 保存、复制、发布等操作后需要在顶部居中显示一条简短成功/警告/危险反馈。
- 需要受控的轻提示：父级用条件渲染挂载 Message，在 onDone 中关闭。

### 何时不用

- 需要命令式 API（如 message.success('...')）、全局队列管理或多条消息自动错层排列时不要使用：当前无命令式导出，多条同时挂载会重叠在同一 fixed 位置。
- 需要手动关闭按钮或标题+描述结构时改用 Notification。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/message.css。
- 同时提供命名导出 Message 与默认导出 Message，无命令式单例或 Provider。
- 根节点为 position: fixed; top: 4×base-unit; left: 50%; z-index: 60。
- 解构 { type, autoClose, onDone, className = "", style, children, ...rest }：className 合并、style 绑定到根 div，rest（id/data-*/onClick 等）展开在 role/aria-live 之前。

### 真实导入与路径基准

- {"syntax":"import { Message } from '../components/react/message.jsx';","relativeTo":"tests","path":"components/react/message.jsx","exportName":"Message","kind":"named"}
- {"syntax":"import Message from '../components/react/message.jsx';","relativeTo":"tests","path":"components/react/message.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/message.css","moduleSpecifier":"../css/message.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Message 默认 3000ms 后调用 onDone 一次，但不会自行从 DOM 移除","minimal":true,"scenario":"最小可用：{open && <Message type=\"success\" onDone={() => setOpen(false)}>已发布</Message>}"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"Vue Message 受控关闭（showcase/src/vue/LegacyExamples.vue:134）","minimal":false,"scenario":"<WuiMessage v-if=\"messageOpen\" type=\"success\" :auto-close=\"3000\" @done=\"messageOpen = false\">…</WuiMessage>"}

### 属性与默认值

- {"name":"type","type":"'success' | 'warning' | 'danger' | string | undefined","default":"undefined","notes":"truthy 时追加 wui-message--<type>；不传时左侧色条为 --winery-text。message.css 同时定义 --danger 与 --error（都映射 --winery-danger），showcase/src/Docs.jsx 使用 canonical danger。"}
- {"name":"autoClose","type":"number","default":"3000","notes":"自动回调毫秒数；0（或 falsy）表示常显不启动定时器；变化时清理旧定时器并重新计时。"}
- {"name":"onDone","type":"(() => void) | undefined","default":"undefined","notes":"到期调用，无参数（非 Event）；组件通过 onDoneRef 读取最新回调，onDone 引用变化不会重置计时也不会调用旧闭包。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-message 内。"}
- {"name":"className / style / ...rest","type":"string / CSSProperties / 原生 div 属性与 React DOM 事件","default":"未提供","notes":"className 与内置类合并，style 落到根内联样式，其余 rest（id/data-*/onClick 等）展开到根 div（位于固定 role/aria-live 之前）。"}

### 事件签名

- {"name":"onDone","signature":"() => void","notes":"autoClose 毫秒到期后调用一次；组件不会自行隐藏或卸载，父级需在回调中移除 Message。"}

### 插槽

- {"name":"children（等价默认插槽）","notes":"提示正文内容。"}

### 状态契约

- 组件内部无 visible 状态，挂载即显示，卸载即消失。
- useEffect 仅依赖 [autoClose]：父级重渲染更换 onDone 引用不会重置计时；计时到点通过 onDoneRef.current 调用最新回调。
- autoClose 为负数时 !autoClose 为 false，会进入 setTimeout 并近似立即触发。
- CSS 入场动画 wui-message-in 使用 --winery-motion-surface-duration / easing（opacity + translateY -8px）；prefers-reduced-motion: reduce 下 animation: none。

### 组合约束

- 典型用法：父级维护 message state，渲染 {msg && <Message type={msg.type} onDone={() => setMsg(null)}>{msg.text}</Message>}。
- 连续触发多条消息时若直接并列渲染，多个 fixed 元素会完全重叠，需父级自行做队列或 key 替换。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"顶部偏移（×4）、内容间距（×1.5）、内边距（×1.5 / ×3）及预留尺寸类"}
- {"name":"--winery-surface","usage":"消息背景色"}
- {"name":"--winery-border-strong","usage":"四周 1px 边框色"}
- {"name":"--winery-text","usage":"默认左侧 2px 色条与正文颜色"}
- {"name":"--winery-text-body-size","usage":"正文字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-motion-surface-duration","usage":"入场动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"入场动画曲线"}
- {"name":"--winery-success","usage":"success 左侧色条"}
- {"name":"--winery-warning","usage":"warning 左侧色条"}
- {"name":"--winery-danger","usage":"danger 左侧色条"}
- {"name":"--winery-text-caption-size","usage":"CSS 预留 --small 修饰类字号（无对应 size prop）"}

### 允许定制

- 支持 type / autoClose / onDone / className / style / children / ...rest；无 --wui-* 局部变量。
- CSS 末尾的 --large / --small / --centered / --inline 可通过 type 字符串拼出类名，但并非正式 size/布局 API。

### 禁止做法

- 不要调用 Message.success() / messageApi.open() 等命令式 API，源码没有命令式导出或全局容器。
- 不要在 onDone 中只更新提示文案而不卸载组件，组件自身不会关闭。
- 不要通过 ...rest 传 role 或 aria-live 期待覆盖内置值：固定属性写在 rest 之后。
- 不要在父级频繁更换 onDone 时担心计时重置：回调经 ref 读取最新值且 effect 仅依赖 autoClose。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/message.vue 使用 emit('done')（模板 @done），watch autoClose 重新计时，且 v-bind="$attrs" 可透传 id/data-*。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/message.jsx:1-28",
      "components/css/message.css:1-54"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Message 共 5 条用例通过（React 3 + Vue 2）：双导出与 ARIA/type 类名、3000ms 回调不自行卸载、autoClose=0 与 onDone 引用变化调用最新回调且不重置计时、卸载清理、className/style/rest 透传、Vue $attrs 透传、Vue done 事件与重新计时。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证多条消息重叠与 fixed 定位层级。",
    "未验证屏幕阅读器对连续挂载 role=status 的播报。"
  ]
}
```

<a id="component-toast"></a>
## Toast

稳定ID：`component.toast`

源码：[components/react/toast.jsx](./source/components/react/toast.jsx.txt)、[components/css/toast.css](./source/components/css/toast.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在顶部/底部、居中或左右角落显示简短操作反馈（成功、错误、警告、信息）。
- 需要在父组件重渲染更换 onClose 引用时保持计时不被意外重置（内部用 onCloseRef 读取最新回调）。

### 何时不用

- 需要命令式调用（toast.success()）、自动堆叠队列或组件自行消失时不要使用：当前为纯声明式组件，onClose 仅通知父级，不会自行卸载。
- 需要标题+描述+手动关闭按钮的富通知时改用 Notification。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/toast.css。
- 同时提供命名导出 Toast 与默认导出 Toast，无全局单例或命令式 API。
- 根节点为 position: fixed; z-index: 100。

### 真实导入与路径基准

- {"syntax":"import { Toast } from '../components/react/toast.jsx';","relativeTo":"tests","path":"components/react/toast.jsx","exportName":"Toast","kind":"named"}
- {"syntax":"import Toast from '../components/react/toast.jsx';","relativeTo":"tests","path":"components/react/toast.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/toast.css","moduleSpecifier":"../css/toast.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Toast 到期回调 onClose 但不自行卸载；onClose 引用变化不重置计时，duration 变化才重置","minimal":true,"scenario":"最小可用：{open && <Toast type=\"success\" onClose={() => setOpen(false)}>已保存</Toast>}"}

### 属性与默认值

- {"name":"type","type":"'success' | 'error' | 'warning' | 'info' | string | undefined","default":"undefined","notes":"追加 wui-toast--<type>（左侧 2px 语义色条）。type === \"error\" 或 \"danger\" 时根节点 role=\"alert\"、aria-live=\"assertive\"，CSS 也为二者定义危险色；其余均为 role=\"status\"、aria-live=\"polite\"。"}
- {"name":"duration","type":"number","default":"3000","notes":"自动回调毫秒数；0（或 falsy）表示常显；仅 duration 变化会重置定时器。"}
- {"name":"position","type":"'top-center' | 'top-right' | 'top-left' | 'bottom-center' | 'bottom-right' | 'bottom-left' | string","default":"\"top-center\"","notes":"始终拼接 wui-toast--<position>；未知值无对应定位 CSS。"}
- {"name":"size","type":"'default' | 'small' | 'large' | string","default":"\"default\"","notes":"非 default 时追加 wui-toast--<size>。"}
- {"name":"onClose","type":"(() => void) | undefined","default":"undefined","notes":"duration 到期调用，无参数（非 Event）。通过 ref 读取最新引用，回调变化不重置计时；组件不自行隐藏。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"提示内容。"}
- {"name":"className","type":"string","default":"undefined","notes":"追加到类名末尾。"}
- {"name":"style","type":"CSSProperties","default":"undefined","notes":"绑定到根节点内联 style。"}
- {"name":"...rest","type":"其余原生 div 属性与 React DOM 事件","default":"未提供","notes":"展开到根 div（位于 className/style/role/aria-live 之前），可传 id、data-*、onClick 等，但不能覆盖 role 与 aria-live。"}

### 事件签名

- {"name":"onClose","signature":"() => void","notes":"duration 到期时触发一次；父级需在此回调中更新状态以卸载 Toast。"}

### 插槽

- {"name":"children（等价默认插槽）","notes":"吐司正文。"}

### 状态契约

- 内部无 visible 状态；onCloseRef.current 在每次渲染时同步为最新 onClose。
- useEffect 仅依赖 [duration]：duration 不变时，父级重渲染或 onClose 变化不会重置计时，到点调用最新 onCloseRef.current?.()。
- duration 为负数时 !duration 为 false，会进入 setTimeout 并近似立即触发。
- CSS 仅做 opacity 淡入（--winery-motion-surface-duration）；prefers-reduced-motion: reduce 下 animation: none。

### 组合约束

- 与 Message 相比：Toast 支持 error 与 danger 类型（均 role=alert）、6 向定位、尺寸与 rest 透传，且回调引用变化不重置计时。
- 多个 Toast 并列挂载在同一 position 会相互重叠，需调用方管理队列或偏移。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"内边距、内容间距、四向偏移（×2）与尺寸变体内边距"}
- {"name":"--winery-surface","usage":"背景色"}
- {"name":"--winery-border","usage":"1px 边框色"}
- {"name":"--winery-radius-control","usage":"圆角"}
- {"name":"--winery-shadow-overlay","usage":"浮层阴影"}
- {"name":"--winery-font-body","usage":"字体族"}
- {"name":"--winery-text-body-size","usage":"默认与 large 字号（large 用 body-lg）"}
- {"name":"--winery-text-body-line-height","usage":"行高"}
- {"name":"--winery-text","usage":"正文颜色"}
- {"name":"--winery-motion-surface-duration","usage":"淡入动画时长"}
- {"name":"--winery-motion-surface-easing","usage":"淡入动画曲线"}
- {"name":"--winery-success","usage":"success 左侧色条"}
- {"name":"--winery-danger","usage":"error 左侧色条"}
- {"name":"--winery-warning","usage":"warning 左侧色条"}
- {"name":"--winery-accent","usage":"info 左侧色条"}
- {"name":"--winery-text-caption-size","usage":"small 尺寸字号"}
- {"name":"--winery-text-body-lg-size","usage":"large 尺寸字号"}

### 允许定制

- 支持 type / duration / position / size / className / style / ...rest；无 --wui-* 局部变量。
- max-width: 400px 与 z-index: 100 为 CSS 固定值。

### 禁止做法

- 不要调用 Toast.success() 或期待全局命令式单例，源码仅导出声明式组件。
- 不要在 onClose 里不更新父级状态而期待 Toast 自动消失，组件没有内部 visible 状态。
- 不要通过 ...rest 传 role="alert" 期待覆盖非 error/danger 类型的 status 角色，内联 role 写在 {...rest} 之后；error 与 danger 都会自动切到 alert。
- 不要在同一位置同时挂载多个 Toast 而期待自动错层，CSS 没有堆叠偏移逻辑。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/toast.vue 通过 emit('close')（@close）通知关闭，props 与类名规则一致，watch duration 重置计时。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/toast.jsx:1-54",
      "components/css/toast.css:1-52"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Toast 共 5 条用例通过（React 4 + Vue 1）：双导出与 error/danger 的 alert 语义、6 向定位与尺寸/rest 透传、onCloseRef 不重置计时与 duration 重置、duration=0 与卸载清理、Vue 类名/ARIA/$attrs 与 close 事件。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证四角落定位在窄屏下的溢出表现。",
    "未验证屏幕阅读器对 assertive / polite 切换的播报。"
  ]
}
```

<a id="component-notification"></a>
## Notification

稳定ID：`component.notification`

源码：[components/react/notification.jsx](./source/components/react/notification.jsx.txt)、[components/css/notification.css](./source/components/css/notification.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 系统级或异步任务通知需要标题、描述、附加内容及显式关闭按钮。
- 需要组件内部管理可见性：点击关闭或 duration 到期后自动隐藏并触发一次 onClose。

### 何时不用

- 使用默认导入（import Notification from ...）会报错：react/notification.jsx 仅提供命名导出，没有 default 导出。
- 需要命令式 API（notification.open()）、多条通知堆叠队列或左下角/顶部居中位置时不要使用，当前固定右上角且无队列管理。

### 所需上下文

- 应用入口加载 tokens/dist/wineryui.css；组件引入 ../css/notification.css。
- 仅命名导出 Notification（无默认导出）。
- 根节点固定 position: fixed; top/right: 3×base-unit; z-index: 1000；type 为 error 或 danger 时输出 role="alert" + aria-live="assertive"，其余输出 role="status" + aria-live="polite"。

### 真实导入与路径基准

- {"syntax":"import { Notification } from '../components/react/notification.jsx';","relativeTo":"tests","path":"components/react/notification.jsx","exportName":"Notification","kind":"named"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时、Hooks 与合成事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/notification.css","moduleSpecifier":"../css/notification.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 Provider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2b-feedback.test.jsx","exportName":"React Notification 仅命名导出（无 default），info 输出 status，error/danger 输出 alert，渲染标题/描述/children 与关闭按钮","minimal":true,"scenario":"最小可用：import { Notification } from '../components/react/notification.jsx'; <Notification title=\"构建完成\" description=\"耗时 12s\" />"}

### 属性与默认值

- {"name":"type","type":"'info' | 'success' | 'warning' | 'error' | 'danger' | string","default":"\"info\"","notes":"拼接 wui-notification--<type>（CSS 为 --error 与 --danger 都定义危险色条）；error/danger 输出 role=alert 与 aria-live=assertive，其余类型输出 role=status 与 aria-live=polite。"}
- {"name":"title","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-notification__title。"}
- {"name":"description","type":"ReactNode","default":"undefined","notes":"truthy 时渲染 .wui-notification__description。"}
- {"name":"duration","type":"number","default":"4500","notes":"仅 duration > 0 时启动自动关闭定时器；0 或负数表示不自动关闭；duration 变化会清理旧计时并重新计时。"}
- {"name":"onClose","type":"(() => void) | undefined","default":"undefined","notes":"手动点击关闭或自动到期时调用一次（无参数，非 Event）；通过 closedRef 去重，手动关闭后计时器到期不会重复调用。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到根 .wui-notification。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"渲染在 .wui-notification__content 内、title 与 description 之后。"}
- {"name":"...rest","type":"其余原生 div 属性（含 style）与 React DOM 事件","default":"未提供","notes":"展开到根 div（位于 className 与 role/aria-live 之前）；style 未被单独解构，可经 rest 传入；role 与 aria-live 随 type 输出，不可被 rest 覆盖。"}

### 事件签名

- {"name":"onClose","signature":"() => void","notes":"点击内置 button[aria-label=\"关闭\"] 或 duration 到期时触发；closedRef 保证整个生命周期最多触发一次，触发后组件返回 null。"}

### 插槽

- {"name":"children（等价默认插槽）","notes":"附加内容区，位于描述下方。"}

### 状态契约

- 内部 visible 初始为 true；close() 检查 closedRef.current，未关闭时置 closedRef=true、setVisible(false)、调用 onCloseRef.current?.()。
- visible 为 false 时组件返回 null（自行从 React 树中移除 DOM），无需父级额外条件渲染；若需再次打开需通过 key 重新挂载或由父级重新渲染实例。
- useEffect 依赖 [close, duration]：duration > 0 时启动 setTimeout(close, duration)，卸载或 duration 变化时清理定时器。
- 无进出场动画，关闭时立即移除 DOM。
- role 与 aria-live 由 isError = type === "error" || type === "danger" 决定：isError 输出 alert/assertive，否则 status/polite。

### 组合约束

- 内置关闭按钮 min-width / min-height 为 5.5×base-unit（默认 8px 基准下为 44px），达到 44px 设计触点目标。
- error/danger 使用 role="alert"（assertive），info/success/warning 使用 role="status"（polite），避免普通通知打断读屏。
- 多条通知同时挂载会重叠在右上角同一坐标。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"top/right 偏移（×3）、间距（×1.5）、内边距（×2）、描述上间距（×0.5）、关闭按钮最小宽高（×3）"}
- {"name":"--winery-surface","usage":"卡片背景色"}
- {"name":"--winery-border","usage":"1px 边框色"}
- {"name":"--winery-radius-card","usage":"卡片圆角"}
- {"name":"--winery-shadow-overlay","usage":"卡片阴影"}
- {"name":"--winery-success","usage":"success 左侧 3px 色条"}
- {"name":"--winery-danger","usage":"error 左侧 3px 色条"}
- {"name":"--winery-warning","usage":"warning 左侧 3px 色条"}
- {"name":"--winery-accent","usage":"info 左侧 3px 色条"}
- {"name":"--winery-text-body-weight","usage":"标题字重"}
- {"name":"--winery-text","usage":"标题颜色与关闭按钮 hover 颜色"}
- {"name":"--winery-text-body-size","usage":"标题字号"}
- {"name":"--winery-text-secondary","usage":"描述文字颜色"}
- {"name":"--winery-text-label-size","usage":"描述文字字号"}
- {"name":"--winery-text-muted","usage":"关闭按钮默认颜色"}
- {"name":"--winery-text-body-lg-size","usage":"关闭按钮 × 字号"}
- {"name":"--winery-radius-control","usage":"关闭按钮圆角"}
- {"name":"--winery-surface-alt","usage":"关闭按钮 hover 背景色"}
- {"name":"--winery-focus","usage":"关闭按钮 :focus-visible 2px 轮廓"}

### 允许定制

- 支持 type / title / description / duration / onClose / className / children / style（经 rest）；无 --wui-* 局部变量。
- min-width: 320px、max-width: 400px、z-index: 1000 与关闭按钮 × 字符为固定实现。

### 禁止做法

- 不要默认导入 Notification（import Notification from '../components/react/notification.jsx'），该文件没有 default 导出。
- 不要调用 notification.success() / notification.open() 等命令式 API，当前仅提供声明式组件。
- 不要在手动关闭后再次调用同一个关闭逻辑并期待重复触发 onClose，closedRef 会忽略后续调用。
- 不要假设 info/success/warning 也使用 role=alert：仅 error/danger 使用 alert；也不要在窄于 320px 的容器中直接内嵌使用（根节点 fixed 且 min-width: 320px）。

### 跨平台及环境适配

- 仅限 React Web 路径；无 Flutter 实现。
- Vue 对应 components/vue/notification.vue 同样仅在 error/danger 输出 role=alert，其余为 status；title / description 仅接受 String，事件为 emit('close')；内部 visible 逻辑与单次触发语义一致。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/notification.jsx:1-50",
      "components/css/notification.css:1-53"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2b-feedback.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2b-feedback.test.jsx",
    "scope": "本批 Notification 共 5 条用例通过（React 3 + Vue 2）：仅命名导出与默认结构、手动关闭单次回调、4500ms 自动关闭/duration=0/重计时/卸载清理、Vue 结构/$attrs/角色切换、Vue 手动与自动关闭单次触发及卸载清理。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行真实浏览器、屏幕阅读器、触屏、prefers-reduced-motion 系统设置或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未在真实浏览器验证多通知堆叠与 320px 最小宽度在移动端视口的溢出。",
    "未验证屏幕阅读器对 error/danger assertive 与其余 polite 的播报差异，以及 44px 关闭按钮触点的真机可用性。"
  ]
}
```
