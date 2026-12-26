# WineryUI batch-e2a-vue AI契约

从 contracts/batch-e2a-vue.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-badge"></a>
## Badge

稳定ID：`component.badge`

源码：[components/vue/badge.vue](./source/components/vue/badge.vue.txt)、[components/css/badge.css](./source/components/css/badge.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 模板中展示短状态文本（如 <WuiBadge>New</WuiBadge>）。
- 需要通过 accent 布尔 prop 切换强调色描边与文字。
- 需要把 class、style、id、data-* 或原生事件直接透传到根 span。

### 何时不用

- 需要 small/large/outline/dot 尺寸或形态时不要使用；CSS 预留类未接线。
- 需要可关闭或彩色填充的分类标签时改用 components/vue/tag.vue。

### 所需上下文

- 默认导出 SFC：import WuiBadge from '../components/vue/badge.vue'；自动引入 ../css/badge.css。
- 未设置 defineOptions({ inheritAttrs: false })，非 prop 属性（class/style/id/data-*/@click）自动合并到根 <span>。
- defineProps({ accent: Boolean })，未传时默认 false。
- 根节点固定 role="status" aria-live="polite"，CSS 含 text-transform: uppercase。

### 真实导入与路径基准

- {"syntax":"import WuiBadge from '../components/vue/badge.vue';","relativeTo":"tests","path":"components/vue/badge.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与默认 attrs 透传"}
- {"path":"components/css/badge.css","moduleSpecifier":"../css/badge.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Badge renders default slot with status semantics and no motion inline style","minimal":true,"scenario":"最小可用：<WuiBadge>New</WuiBadge>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Badge applies accent class and merges fallthrough attrs onto root span","minimal":false,"scenario":"<WuiBadge accent class=\"extra\">Vue 3</WuiBadge>"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"LegacyExamples WuiBadge (lines 48-49)","minimal":false,"scenario":"showcase 中默认与 accent 徽标示例"}

### 属性与默认值

- {"name":"accent","type":"Boolean","default":"false","notes":"为 true 时通过 :class 追加 wui-badge--accent。"}
- {"name":"$attrs（class / style / id / data-* / onClick 等）","type":"原生 span 属性与监听器","default":"未提供","notes":"inheritAttrs 保持默认 true，自动落到根 <span class=\"wui-badge\"> 并与基础类合并。"}

### 事件签名

- {"name":"原生 click 等事件（经 $attrs）","signature":"(event: MouseEvent) => void","notes":"未声明 defineEmits；父级 @click 作为原生监听器透传到根 span。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot />，渲染徽标文本或内联节点。"}

### 状态契约

- 无内部响应式状态；无 motion 依赖与挂载动画，根节点不带内联 opacity/transform。
- accent 为真时追加 wui-badge--accent 类。

### 组合约束

- 可与 WuiButton、WuiCard 等并排放在 flex 行内。
- 源码无「直角」样式，实际圆角为 --winery-radius-control（8px）。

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

- 可直接通过 class / style 属性扩展根节点样式，无需 className prop。
- 组件未定义 --wui-badge-* 局部变量；CSS 预留的 large/small/outline/dot 类未接线。

### 禁止做法

- 不要传 size="large" 或 variant="dot" 期望切换形态；当前仅支持 accent 布尔 prop。
- 不要在 <WuiBadge> 内放置交互按钮或长文本；它是 nowrap 的 status 徽标。
- 不要假设 Vue 版与 React 版一样有入场缩放动画；Vue 版无任何 JS 动画。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版差异：无 motion 入场动画，且原生 attrs 自动透传到根 span。
- Ecosystem.jsx 中展示的 'wineryui/vue' 包导入仅为示意，当前仓库为源码分发，请按真实相对路径导入。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/badge.vue:1-9",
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
    "scope": "E2a 全批 36 条用例（React 19 + Vue 14）；Badge 覆盖默认渲染、status 语义、无内联动画样式、accent 类名与 class/attrs 合并。"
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
    "未验证真实浏览器视觉与读屏朗读。"
  ]
}
```

<a id="component-tag"></a>
## Tag

稳定ID：`component.tag`

源码：[components/vue/tag.vue](./source/components/vue/tag.vue.txt)、[components/css/tag.css](./source/components/css/tag.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要带语义底色的分类标签（default / accent / success / warning / danger）与 small/medium/large 尺寸。
- 需要 closable 关闭按钮，并监听 @close 获取原生 MouseEvent 后由父级移除标签。
- 需要禁用关闭按钮时传 disabled：根 span 输出 aria-disabled，关闭按钮 disabled 且不派发 close。

### 何时不用

- 需要 v-model 或点击关闭自动消失时不要使用；组件不持有可见性状态。

### 所需上下文

- 默认导出 SFC：import WuiTag from '../components/vue/tag.vue'；自动引入 ../css/tag.css。
- defineOptions({ inheritAttrs: false }) + 根节点 v-bind="$attrs"，属性与监听器落在根 span 上。
- 同时传入 className prop 与模板 class 属性时，两者都会合并到根 span。
- defineEmits(['close']) 使 @close 成为组件事件（原生 MouseEvent），不会重复透传到根 span；disabled 时关闭按钮 disabled 且 handleClose 检查 currentTarget.disabled 后直接返回。

### 真实导入与路径基准

- {"syntax":"import WuiTag from '../components/vue/tag.vue';","relativeTo":"tests","path":"components/vue/tag.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、defineEmits 与 $attrs 透传"}
- {"path":"components/css/tag.css","moduleSpecifier":"../css/tag.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Tag renders variant/size classes, merges className with $attrs.class, and forwards attrs","minimal":true,"scenario":"最小可用：<WuiTag>设计</WuiTag>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Tag closable button emits native MouseEvent via close without auto-removing","minimal":false,"scenario":"<WuiTag closable @close=\"onClose\">可关闭</WuiTag>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Tag disabled 禁用关闭按钮且不触发 close，并输出 aria-disabled","minimal":false,"scenario":"<WuiTag closable disabled @close=\"onClose\">禁用关闭</WuiTag>"}

### 属性与默认值

- {"name":"color","type":"String","default":"\"default\"","notes":"拼接为 wui-tag--<color>；CSS 支持 default / accent / success / warning / danger。"}
- {"name":"closable","type":"Boolean","default":"false","notes":"为真时渲染 button.wui-tag__close（aria-label=\"关闭标签\"）；点击 emit('close', MouseEvent)，不自动移除标签。"}
- {"name":"size","type":"String","default":"\"medium\"","notes":"拼接为 wui-tag--<size>；CSS 支持 small / medium / large。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 span 的类数组末尾；与模板传入的 class（$attrs.class）合并共存。"}
- {"name":"$attrs","type":"原生 span 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 位于根 <span> 上（:class 之前）。"}
- {"name":"disabled","type":"Boolean","default":"false","notes":"为真时追加 wui-tag--disabled 与 aria-disabled=\"true\"，关闭按钮设 disabled 且 close 事件不派发。"}

### 事件签名

- {"name":"close","signature":"(event: MouseEvent) => void","notes":"点击关闭按钮时 emit('close', MouseEvent)（原生事件，不是 React SyntheticEvent）；disabled 时关闭按钮 disabled 且处理函数守卫拦截，不派发 close；组件不自动移除标签。"}
- {"name":"原生 click 等事件（经 $attrs）","signature":"(event: MouseEvent) => void","notes":"透传到根 span；点击关闭按钮会冒泡触发根 span 的 @click。"}

### 插槽

- {"name":"default","notes":"默认插槽 <slot />，位于关闭按钮之前。"}

### 状态契约

- 无内部可见性状态；点击关闭按钮只 emit('close', MouseEvent)；disabled 为受控 prop，组件不自行隐藏或移除标签。
- 父级必须在 @close 处理函数中更新数据以移除标签。
- 关闭按钮支持 focus-visible 轮廓与 prefers-reduced-motion 下禁用 opacity 过渡；disabled 时按钮不可点且透明度/光标提示禁用态。

### 组合约束

- 与筛选栏、列表组合时由父级维护标签数组并在 @close 中移除对应项。
- 关闭按钮默认 16×16px（2× base-unit），小于 44px 设计触点目标。
- 禁用态示例：<WuiTag closable disabled @close="...">禁用关闭</WuiTag> 会渲染禁用关闭按钮且不派发 close。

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

- 通过 class 或 className 追加自定义样式，通过 $attrs 传 id、style、data-*。
- 组件未定义 --wui-tag-* 局部变量。

### 禁止做法

- 不要假设点击关闭按钮会自动移除标签；必须在 @close 中由父级更新状态。
- 不要把 @close 回调参数当作 React SyntheticEvent；它是原生 MouseEvent。
- 不要把 disabled 当作根 span 的完整禁用交互：根 span 仍可点击，仅关闭按钮被禁用且不派发 close。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版差异：React 为命名导出且 onClose 收 React 合成事件，Vue 为 @close 抛原生 MouseEvent；两端均支持 disabled。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/tag.vue:1-45",
      "components/css/tag.css:1-52"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 36 条用例；Vue Tag 覆盖变体/尺寸类、className 与 $attrs.class 合并、关闭事件、不自动移除与 disabled 禁用关闭按钮。"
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
    "未验证真实读屏与触屏焦点；CSS 中标签 disabled 态仅有透明度与光标提示。"
  ]
}
```

<a id="component-avatar"></a>
## Avatar

稳定ID：`component.avatar`

源码：[components/vue/avatar.vue](./source/components/vue/avatar.vue.txt)、[components/css/avatar.css](./source/components/css/avatar.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中展示头像图片或默认插槽（首字母/图标）。
- 需要 small/medium/large 预设类或 :size="48" 数值像素尺寸。

### 何时不用

- 需要头像组、在线状态点或内置点击交互时不要使用。

### 所需上下文

- 默认导出 SFC：import WuiAvatar from '../components/vue/avatar.vue'；自动引入 ../css/avatar.css。
- defineOptions({ inheritAttrs: false })，根节点先 v-bind="$attrs" 再绑定 :class 与 :style="customStyle"。
- typeof size === 'number' 时 customStyle 生成带 px 单位的 width/height/fontSize（Math.round(size/2.6)），在 style 合并中覆盖 $attrs.style 的同名字段。
- showImage = Boolean(src) && !failed；src 非空且未失败时渲染 <img @error="failed = true">，否则渲染 <slot />；watch src 变化时重置 failed=false 重试；alt 默认为 ""。

### 真实导入与路径基准

- {"syntax":"import WuiAvatar from '../components/vue/avatar.vue';","relativeTo":"tests","path":"components/vue/avatar.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、computed 与 $attrs 透传"}
- {"path":"components/css/avatar.css","moduleSpecifier":"../css/avatar.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Avatar 渲染插槽与数值 px 样式，图片加载失败回退插槽并在 src 变化后重试","minimal":true,"scenario":"默认插槽 + :size=\"48\" 数值尺寸 + src 图片 error 后回退插槽、src 变化重试"}

### 属性与默认值

- {"name":"src","type":"String","default":"\"\"","notes":"非空时渲染 <img :src=\"src\" :alt=\"alt\" class=\"wui-avatar__img\" /> 并隐藏默认插槽；error 事件后隐藏图片并回退渲染默认插槽；src 变化后 watch 重置 failed=false 重新尝试加载。"}
- {"name":"alt","type":"String","default":"\"\"","notes":"内部 img 的 alt；默认空字符串（装饰图），信息性头像应显式传入。"}
- {"name":"size","type":"[String, Number]","default":"\"medium\"","notes":"字符串拼接 wui-avatar--<size>（small/medium/large）；number 时输出内联 width/height=\"<n>px\"、fontSize=\"<round(n/2.6)>px\"。"}
- {"name":"shape","type":"String","default":"\"circle\"","notes":"拼接 wui-avatar--<shape>；CSS 支持 circle 与 square。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 span 类数组；与模板 class（$attrs.class）合并。"}
- {"name":"$attrs（style / id / data-* / 监听器）","type":"原生 span 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 在 :style 之前；数值 size 时 customStyle 覆盖 $attrs.style 的 width/height/fontSize，预设尺寸时 customStyle 为 null，$attrs.style 保留。"}

### 事件签名

- {"name":"（无组件 emit）","signature":"—","notes":"未声明 defineEmits，未处理图片加载失败；原生事件经 $attrs 透传到根 span。"}

### 插槽

- {"name":"default","notes":"仅在 src 为空时渲染（<slot v-else />）。"}

### 状态契约

- 内部维护 failed ref：img error 后置为 true 并回退渲染默认插槽；src prop 变化时 watch 重置为 false 重新尝试加载。
- custom、sizeClass、customStyle 为 computed；数值 size 生成带 px 字符串覆盖 style 同名字段。
- 根节点 overflow: hidden，img object-fit: cover 填满容器；回退期间根 span 的类名、尺寸与样式不变，仅替换内部节点为默认插槽。

### 组合约束

- 可与 WuiCard、列表项组合；需要失败回退时提供默认插槽内容（文字/图标/首字母），图片正常加载时不渲染插槽。

### 设计令牌

- {"name":"--winery-surface-alt","usage":".wui-avatar 背景色"}
- {"name":"--winery-text-secondary","usage":".wui-avatar 文字色"}
- {"name":"--winery-radius-control","usage":".wui-avatar--square 圆角"}
- {"name":"--winery-layout-base-unit","usage":"small(4×) / medium(6×) / large(8×) 宽高基数"}
- {"name":"--winery-text-caption-size","usage":".wui-avatar--small 字号"}
- {"name":"--winery-text-body-size","usage":".wui-avatar--medium 字号"}
- {"name":"--winery-text-body-lg-size","usage":".wui-avatar--large 字号"}

### 允许定制

- 通过 :size="number" 自定义尺寸，或传 class / style 扩展根节点。
- 组件未定义 --wui-avatar-* 局部变量。

### 禁止做法

- 不要把占位内容放到 alt 中期待错误回退；回退内容来自默认插槽。
- 不要在有 src 且图片正常加载时依赖默认插槽同时渲染；v-if/v-else 二者互斥，加载失败后才显示插槽。
- 不要在数值 size 模式下用 style 覆盖 width/height/fontSize；customStyle 在合并中优先生效。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版差异：内联尺寸带 px 字符串，透传走 v-bind="$attrs"；两端都在 img error 后回退并在 src 变化后重试。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/avatar.vue:1-45",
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
    "scope": "E2a 全批 36 条用例；Vue Avatar 覆盖默认插槽、数值尺寸 px 内联样式、square 类、$attrs.class 合并、src 渲染 img、alt 默认空、error 回退默认插槽及 src 变化重试。"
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
    "未在真实浏览器加载图片验证破图视觉表现。"
  ]
}
```

<a id="component-card"></a>
## Card

稳定ID：`component.card`

源码：[components/vue/card.vue](./source/components/vue/card.vue.txt)、[components/css/card.css](./source/components/css/card.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中渲染带标题/描述头部的卡片容器。
- 需要通过 #meta 插槽在卡片底部（.wui-card__body 之外）渲染元信息区域。
- 需要 bordered / hoverable 视觉开关与根节点 attrs 透传。

### 何时不用

- 需要在 title / description 中传入富文本 VNode 时不要使用；二者仅声明为 String（React 版支持 ReactNode）。
- 需要导入独立的 CardMeta 子组件时不要使用；Vue 版仅默认导出 Card SFC，meta 通过 #meta 插槽提供。

### 所需上下文

- 默认导出 SFC：import WuiCard from '../components/vue/card.vue'；自动引入 ../css/card.css。
- defineOptions({ inheritAttrs: false })，根节点 v-bind="$attrs"。
- title 或 description 非空字符串时渲染 .wui-card__header；.wui-card__body 始终包裹默认插槽。
- #meta 插槽渲染为 <div v-if="$slots.meta" class="wui-card__meta">，是 .wui-card__body 的直接后继兄弟节点；React 的 meta prop 也会渲染 body 之后的兄弟节点。

### 真实导入与路径基准

- {"syntax":"import WuiCard from '../components/vue/card.vue';","relativeTo":"tests","path":"components/vue/card.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、$slots 与 $attrs"}
- {"path":"components/css/card.css","moduleSpecifier":"../css/card.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Card renders String header props, body slot, and forwards attrs","minimal":true,"scenario":"最小可用：<WuiCard title=\"标题\" description=\"描述\">正文</WuiCard>"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Card renders #meta slot as direct sibling after .wui-card__body","minimal":false,"scenario":"<template #meta>...</template> 渲染在 body 之后"}

### 属性与默认值

- {"name":"title","type":"String","default":"\"\"","notes":"非空时渲染 <div class=\"wui-card__title\">{{ title }}</div>。"}
- {"name":"description","type":"String","default":"\"\"","notes":"非空时渲染 <div class=\"wui-card__description\">{{ description }}</div>。"}
- {"name":"bordered","type":"Boolean","default":"true","notes":"为 true 时追加 wui-card--bordered。"}
- {"name":"hoverable","type":"Boolean","default":"false","notes":"为 true 时追加 wui-card--hoverable（纯 CSS 悬浮阴影与位移）。"}
- {"name":"className","type":"String","default":"\"\"","notes":"追加到根 div 类数组，与模板 class 合并。"}
- {"name":"$attrs","type":"原生 div 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 位于根 <div> 上（:class 之前）。"}

### 事件签名

- {"name":"原生 click 等事件（经 $attrs）","signature":"(event: MouseEvent) => void","notes":"未声明 defineEmits；hoverable 仅为 CSS 类，不附带键盘/焦点交互。"}

### 插槽

- {"name":"default","notes":"渲染在 <div class=\"wui-card__body\"><slot /></div> 内。"}
- {"name":"meta","notes":"存在时渲染 <div class=\"wui-card__meta\"><slot name=\"meta\" /></div>，位于 body 之后；不会自动生成 meta-title / meta-description 子节点。"}

### 状态契约

- 无内部响应式状态；#meta 是否渲染由 $slots.meta 决定。
- 结构：.wui-card > (.wui-card__header?) + .wui-card__body + (.wui-card__meta?)；React 的 meta prop 同样渲染在 .wui-card__body 之后的兄弟节点；React 的 CardMeta 组件放入 children 时仍位于 body 内部（CSS 已去除额外 padding/border-top）。
- hoverable 过渡使用 --winery-motion-surface-duration / --winery-motion-surface-easing；prefers-reduced-motion 下关闭过渡与 hover 位移。

### 组合约束

- DOM 结构为 .wui-card > (.wui-card__header?) + .wui-card__body + (.wui-card__meta?)。
- 底部 meta 与 React 对齐：Vue 用 #meta 插槽、React 用 meta prop，两者都位于 body 之后的兄弟节点。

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

- 通过 class / style 与 $attrs 扩展根容器；#meta 插槽内容完全由调用方决定。
- 组件未定义 --wui-card-* 局部变量。

### 禁止做法

- 不要从 components/vue/card.vue 导入命名导出 CardMeta；该文件仅默认导出 Card。
- 不要给 title / description 传 VNode 或 HTML 字符串期望富文本渲染；prop 类型为 String，模板使用 {{ }} 文本插值。
- 不要把 hoverable 当作可聚焦/可键盘操作的交互卡片。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版在导出方式、title/description 类型上不同；底部 meta 结构已对齐（Vue #meta / React meta prop）。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/card.vue:1-32",
      "components/css/card.css:1-60"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 36 条用例；Vue Card 覆盖默认/带头部渲染、hoverable/bordered 类、$attrs 透传、默认插槽与 #meta 作为 body 后继兄弟节点，以及 React meta prop 对齐结构。"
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
    "未验证真实浏览器 hover 视觉效果。"
  ]
}
```

<a id="component-divider"></a>
## Divider

稳定ID：`component.divider`

源码：[components/vue/divider.vue](./source/components/vue/divider.vue.txt)、[components/css/divider.css](./source/components/css/divider.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 页面区块之间插入 1px 水平分隔线并控制上下间距：默认 medium（--winery-layout-section-gap），small=16px，large=96px，false/none 无间距。
- 需要透传 class/style/id/data-* 到根 hr。

### 何时不用

- 需要虚线/点线/加粗或垂直分隔线时不要使用；对应 CSS 类未接线。

### 所需上下文

- 默认导出 SFC：import WuiDivider from '../components/vue/divider.vue'；自动引入 ../css/divider.css。
- defineProps({ spacing: { type: [Boolean, String], default: true } })。
- spacing 为 false/"none" 时无间距类，"small" 追加 --spaced --spaced-small，"large" 追加 --spaced --spaced-large，其余真值/"medium" 追加 --spaced。
- defineOptions({ inheritAttrs: false })，根节点 v-bind="$attrs"；class/style/id/data-* 自动落到根 <hr>。

### 真实导入与路径基准

- {"syntax":"import WuiDivider from '../components/vue/divider.vue';","relativeTo":"tests","path":"components/vue/divider.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与默认 attrs 透传"}
- {"path":"components/css/divider.css","moduleSpecifier":"../css/divider.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Divider renders spaced hr by default and merges fallthrough attrs","minimal":true,"scenario":"最小可用：<WuiDivider />"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Divider spacing=false 无 spaced 类；small/large 输出对应间距类","minimal":false,"scenario":":spacing=\"false\"、spacing=\"small\"、spacing=\"large\" 的间距类断言"}

### 属性与默认值

- {"name":"spacing","type":"[Boolean, String]","default":"true","notes":"false/\"none\" 无间距；\"small\" 16px；默认 true/\"medium\" 64px；\"large\" 96px；未知真值按 medium 处理。"}
- {"name":"$attrs（class / style / id / data-*）","type":"原生 hr 属性","default":"未提供","notes":"inheritAttrs 未关闭，自动落到根 <hr>。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"纯展示 <hr>；class/id/data-*/onClick 等经 $attrs 透传到根 hr。"}

### 插槽

- {"name":"（无插槽）","notes":"<hr> 为 void 元素，不渲染插槽。"}

### 状态契约

- 无内部状态；按 spacing 计算类名数组，输出 <hr class="wui-divider" :class="spacingClasses">。
- 隐式 ARIA role="separator"，无显式 role 属性。
- 与 React 一致支持 string 档位，不再出现 Boolean prop 类型警告。

### 组合约束

- 可置于 WuiCard、表单或页面区块之间。
- 与 React 一致支持 small/medium/large/none 档位与 attrs 透传；divider.css 的 thick/dashed/dotted/vertical 仍未接线。

### 设计令牌

- {"name":"--winery-border","usage":".wui-divider 顶部 1px 边线颜色"}
- {"name":"--winery-layout-section-gap","usage":".wui-divider--spaced 上下外边距（medium 档）"}
- {"name":"--winery-layout-base-unit","usage":".wui-divider--spaced-small（2×）与 --spaced-large（12×）上下外边距"}

### 允许定制

- 通过 class / style 透传扩展；thick/dashed/dotted/vertical 预留 CSS 类未接线。

### 禁止做法

- 不要传 vertical/dashed 等 prop 期望切换方向或线型；当前未实现。
- 不要传未知字符串期待额外档位；未知真值按 medium 处理。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；支持根节点 attrs 透传；React 版同样支持 spacing 档位与 rest 透传。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/divider.vue:1-19",
      "components/css/divider.css:1-39"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-e2a-display.test.jsx"
    ],
    "command": "npx vitest run tests/batch-e2a-display.test.jsx",
    "scope": "E2a 全批 36 条用例；Divider 覆盖默认 spaced 类、attrs/class 合并、spacing=false/none 与 small/large 档位类。"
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
    "未验证真实浏览器中 large 档位视觉；thick/dashed/dotted/vertical 仍未接线。"
  ]
}
```

<a id="component-icon"></a>
## Icon

稳定ID：`component.icon`

源码：[components/vue/icon.vue](./source/components/vue/icon.vue.txt)、[components/css/icon.css](./source/components/css/icon.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在 Vue 中使用内置 16 枚 24×24 细线图标并继承 currentColor。
- 需要通过 size（Number）与 strokeWidth（Number）调整尺寸和线宽。

### 何时不用

- 需要从组件模块导入 ICON_NAMES 或 ICON_PATHS 遍历时不要使用；二者是 <script setup> 内部私有常量，未导出。
- 需要未知名称占位或自定义 path 插槽时不要使用；未命中渲染空注释节点。

### 所需上下文

- 默认导出 SFC：import WuiIcon from '../components/vue/icon.vue'；自动引入 ../css/icon.css。
- defineOptions({ inheritAttrs: false })，<svg> 末尾 v-bind="$attrs"。
- name 为 required String；缺失时 Vue 发出 prop 警告且不渲染 svg。
- $attrs 位于 aria-hidden="true" 之后，可覆盖 aria-hidden 并追加 role="img" / aria-label。

### 真实导入与路径基准

- {"syntax":"import WuiIcon from '../components/vue/icon.vue';","relativeTo":"tests","path":"components/vue/icon.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup 与 $attrs 末尾覆盖"}
- {"path":"components/css/icon.css","moduleSpecifier":"../css/icon.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Icon renders svg with path, supports attrs override, and renders nothing for unknown name","minimal":true,"scenario":"最小可用：<WuiIcon name=\"check\" />"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Icon module does not export ICON_PATHS or ICON_NAMES","minimal":false,"scenario":"验证 Vue 模块仅默认导出 SFC"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Icon renders the exact same 16 path d values as React ICON_PATHS","minimal":false,"scenario":"逐一核对 16 枚图标与 React ICON_PATHS 完全一致"}

### 属性与默认值

- {"name":"name","type":"String","default":"必填（required: true）","notes":"查表内部 ICON_PATHS[props.name]；未命中时 v-if 为 false，不渲染 svg。"}
- {"name":"size","type":"Number","default":"20","notes":"绑定到 svg 的 width 与 height 属性。"}
- {"name":"strokeWidth","type":"Number","default":"1.5","notes":"绑定到 svg 的 stroke-width 属性。"}
- {"name":"$attrs","type":"原生 svg 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 在 svg 属性末尾，覆盖 class、aria-hidden、role、aria-label 等。"}

### 事件签名

- {"name":"onClick 等原生事件（经 $attrs）","signature":"(event: MouseEvent) => void","notes":"透传到 svg；交互语义应由外层 <button> 提供。"}

### 插槽

- {"name":"（无插槽）","notes":"固定渲染 <path :d=\"ICON_PATHS[props.name]\" />。"}

### 状态契约

- 无内部状态；未知名称不渲染 svg。
- 默认 aria-hidden="true" focusable="false"；仅传 aria-label 而不覆盖 aria-hidden 对读屏无效。
- stroke="currentColor" 继承父级文字颜色。

### 组合约束

- 与 React 版共享完全相同的 16 个 path d 值（已由测试逐一比对）。
- 若需在 Vue 中遍历图标列表，调用方需自行维护名称数组，不能从 SFC 导入 ICON_NAMES。

### 设计令牌

- {"name":"--winery-text-body-size","usage":"icon.css 预留的 .wui-icon--large 字号（组件未接线）"}
- {"name":"--winery-text-caption-size","usage":"icon.css 预留的 .wui-icon--small 字号（组件未接线）"}
- {"name":"--winery-accent","usage":"icon.css 预留的 .wui-icon--primary 颜色（组件未接线）"}
- {"name":"--winery-text-secondary","usage":"icon.css 预留的 .wui-icon--secondary 颜色（组件未接线）"}

### 允许定制

- 通过父级 color 或 style 控制描边颜色。
- 基础 .wui-icon 不引用 --winery-* 变量；--large/--small/--primary/--secondary 修饰类未接线。

### 禁止做法

- 不要尝试 import { ICON_NAMES } from '../components/vue/icon.vue'；Vue 版未导出该常量。
- 不要传 name="未知图标" 期望显示兜底图形；会直接渲染为空。
- 不要只传 aria-label 而保留默认 aria-hidden="true"；独立图标需同时传 aria-hidden="false" role="img"。
- 不要传 class 并期望一定保留 wui-icon；$attrs 在末尾展开，class 会覆盖默认类。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版最大差异是不导出 ICON_PATHS / ICON_NAMES，且 name 在 Vue 中为 required。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/icon.vue:1-51",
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
    "scope": "E2a 全批 36 条用例；Icon 覆盖 svg 属性、attrs 覆盖可访问性、未知名称为空、模块无 ICON_PATHS/ICON_NAMES 导出及与 React 16 条路径完全一致。"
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
    "未验证真实浏览器与读屏表现。"
  ]
}
```

<a id="component-empty"></a>
## Empty

稳定ID：`component.empty`

源码：[components/vue/empty.vue](./source/components/vue/empty.vue.txt)、[components/css/empty.css](./source/components/css/empty.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在无数据列表、搜索结果下方展示居中空状态说明。
- 需要通过默认插槽放置「新建条目」等操作按钮。

### 何时不用

- 需要自定义插画/图标、尺寸变体或虚线边框时不要使用；组件未提供对应 props。

### 所需上下文

- 默认导出 SFC：import WuiEmpty from '../components/vue/empty.vue'；自动引入 ../css/empty.css。
- defineOptions({ inheritAttrs: false })，根节点 v-bind="$attrs"。
- defineProps({ description: String })；根节点固定 role="status" aria-live="polite"。
- 默认插槽存在时包裹在 <div class="wui-empty__action"> 内。

### 真实导入与路径基准

- {"syntax":"import WuiEmpty from '../components/vue/empty.vue';","relativeTo":"tests","path":"components/vue/empty.vue","exportName":"default","kind":"default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"vue","declaredVersion":"3.5.47","role":"SFC script setup、$slots 与 $attrs"}
- {"path":"components/css/empty.css","moduleSpecifier":"../css/empty.css","relativeTo":"components/vue","role":"组件自动加载的共享样式"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的 --winery-* 变量定义"}

### 同源最小示例与状态例

- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Empty renders description, decorative icon, and forwards attrs to root","minimal":true,"scenario":"最小可用：<WuiEmpty description=\"暂无数据\" />"}
- {"path":"tests/batch-e2a-display.test.jsx","exportName":"Vue Empty wraps default slot inside .wui-empty__action","minimal":false,"scenario":"<WuiEmpty description=\"暂无数据\"><WuiButton>新建条目</WuiButton></WuiEmpty>"}
- {"path":"showcase/src/vue/LegacyExamples.vue","exportName":"LegacyExamples WuiEmpty (lines 130-132)","minimal":false,"scenario":"showcase 中 Empty + Button 组合"}

### 属性与默认值

- {"name":"description","type":"String","default":"undefined","notes":"非空时渲染 <span v-if=\"description\" class=\"wui-empty__desc\">{{ description }}</span>。"}
- {"name":"$attrs（class / style / id / data-*）","type":"原生 div 属性与监听器","default":"未提供","notes":"v-bind=\"$attrs\" 位于根 <div class=\"wui-empty\"> 上。"}

### 事件签名

- {"name":"（无组件回调）","signature":"—","notes":"交互事件由默认插槽内的按钮处理。"}

### 插槽

- {"name":"default","notes":"存在时渲染 <div v-if=\"$slots.default\" class=\"wui-empty__action\"><slot /></div>。"}

### 状态契约

- 无内部状态；始终渲染 <span class="wui-empty__icon" aria-hidden="true"></span> 装饰圆环（纯 CSS，不可替换）。
- description 与 $slots.default 分别控制说明文本与操作区渲染。

### 组合约束

- 与 WuiButton 组合用于空列表或搜索无结果场景。
- empty.css 预留的 .wui-empty--large / --small / --bordered / --dashed 均未接线。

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

- 通过 description、默认插槽与 $attrs.class/style 定制。
- 组件未定义 --wui-empty-* 局部变量。

### 禁止做法

- 不要传 icon / image / size / bordered props 期望替换图形或切换尺寸；当前未实现。
- 不要省略 description 并期望组件提供默认文案；缺省时仅渲染圆环和可选插槽。

### 跨平台及环境适配

- Vue 3.5 SFC 默认导出；与 React 版差异：支持 $attrs 透传到根节点，description 限定为 String。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/empty.vue:1-17",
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
    "scope": "E2a 全批 36 条用例；Empty 覆盖 status 语义、装饰图标、$attrs 透传、无插槽时不渲染 action 及默认插槽按钮点击。"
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
    "未验证真实浏览器视觉与读屏播报。"
  ]
}
```
