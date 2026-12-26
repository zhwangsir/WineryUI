# WineryUI batch-c-effects AI契约

从 contracts/batch-c-effects.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="batch-c-scroll-reveal"></a>
## IntersectionObserver 滚动进入

稳定ID：`batch-c-scroll-reveal`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 长页面或长列表的分区需要进入视口时淡入上移。
- 希望内容在脚本未执行时依然完整可读。

### 何时不用

- 不要用于首屏关键信息：进入视口前该分区处于隐藏态。
- 不要用 JS 逐帧写 transform 代替这里的属性切换。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- 目标元素带 .fx-reveal 类；挂载后调用 createScrollReveal(element)，卸载时调用返回对象的 destroy()。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { createScrollReveal } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"IntersectionObserver","required":"浏览器能力；缺失时按 reduce 路径直接可见。"}
- {"name":"CSS transitions（opacity / transform）","required":true}
- {"name":"react + JSX bundler","required":"仅 React 示例；本效果本身是框架无关的 DOM API。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"createScrollReveal","minimum":true,"props":{"threshold":0.2},"expectedSelector":".fx-reveal","scope":"最小已存实现；JS 只切换状态属性，过渡完全在 CSS 里。"}

### 属性与默认值

- {"name":"threshold","type":"number","default":0.2,"notes":"IntersectionObserver 的交叉比例阈值。"}
- {"name":"rootMargin","type":"string","default":"0% 0% -10% 0%","notes":"观察器视口边距；默认让元素稍晚触发。"}
- {"name":"distance","type":"string","default":null,"notes":"写入 --wui-reveal-shift 的位移长度；未传时用 CSS 默认 calc(var(--winery-layout-base-unit) * 2)。"}
- {"name":"repeat","type":"boolean","default":false,"notes":"为 true 时离开视口回退到隐藏态；默认一次性揭示。"}

### 事件签名

- {"name":"IntersectionObserver 回调","signature":"(entries, observer) => void","notes":"isIntersecting 时写 data-reveal-state=\"in\"；不是对外业务事件。"}

### 状态契约

- 无脚本时 .fx-reveal 保持可见；脚本挂载后写 data-reveal-state="idle"（隐藏并位移）。
- 进入视口写 data-reveal-state="in"；离开视口默认不回退（repeat=true 才回退到 idle）。
- destroy() 断开 observer 并移除 data-reveal-state，元素回到默认可见态。

### 组合约束

- 不要在同一元素上叠加第二套 reveal 控制；data-reveal-state 只有一个写入方。
- 与 Motion.jsx 的 motion.header transform 互斥：同一容器不要同时由两处控制 transform。

### 设计令牌

- {"name":"--winery-motion-surface-duration","source":"tokens/dist/wineryui.css","notes":"过渡时长；随主题变化。"}
- {"name":"--winery-motion-surface-easing","source":"tokens/dist/wineryui.css","notes":"过渡缓动；随主题变化。"}
- {"name":"--winery-layout-base-unit","source":"tokens/dist/wineryui.css","notes":"位移长度的基数。"}
- {"name":"--wui-reveal-shift","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；位移距离，可由 distance 选项覆写。"}
- {"name":"--wui-motion-reveal-duration","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认取 --winery-motion-surface-duration。"}
- {"name":"--wui-motion-reveal-easing","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认取 --winery-motion-surface-easing。"}

### 允许定制

- 覆写 --wui-reveal-shift 调整位移距离；改 threshold / rootMargin 调整触发时机。
- 把 --wui-motion-reveal-duration 指向其它主题时长档位即可换节奏，不必改 JS。

### 禁止做法

- 不要写 JS 逐帧动画驱动本效果。
- 不要在 reduce 偏好下仍把内容留在隐藏态。
- 不要省略 destroy() 里的 observer.disconnect()。

### 跨平台及环境适配

- reduce 时不建立观察器，内容直接可见。
- 无 IntersectionObserver 时按 reduce 路径处理；不需要单独降级样式。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "IntersectionObserver 判定元素进入视口",
    "prefers-reduced-motion: reduce",
    "destroy()"
  ],
  "target": [
    ".fx-reveal opacity",
    ".fx-reveal transform"
  ],
  "dynamicParameters": [
    {
      "name": "threshold",
      "input": "createScrollReveal 选项（number）",
      "update": "创建观察器时固定，之后不可改。"
    },
    {
      "name": "rootMargin",
      "input": "createScrollReveal 选项（string）",
      "update": "创建观察器时固定。"
    },
    {
      "name": "distance",
      "input": "createScrollReveal 选项（CSS 长度）",
      "update": "一次性写入元素内联 --wui-reveal-shift。"
    }
  ],
  "lifecycleCleanup": "createScrollReveal 返回 { destroy }；destroy 会 observer.disconnect() 并移除 data-reveal-state。没有 rAF、计时器或全局监听。",
  "reducedMotion": "matchMedia('(prefers-reduced-motion: reduce)') 命中时不建立 IntersectionObserver，直接写 data-reveal-state=\"in\"；CSS 的 @media (prefers-reduced-motion: reduce) 块另外把 .fx-reveal[data-reveal-state=\"idle\"] 强制为 opacity:1 / transform:none。",
  "performance": "只在相交回调里改属性，位移与淡入交给 CSS transition；不做逐帧 JS 动画，也不读几何属性。",
  "compatibility": "需要 IntersectionObserver；不支持时走 reduce 路径，元素始终可见。",
  "fallback": "无脚本、无 IntersectionObserver 或 reduce 时内容静态可读，不依赖动画完成才出现。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有声称真实 CSS 像素或真实滚动行为。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "真实滚动触发、离开视口回退、位移观感待验。"
    ]
  }
}
```

<a id="batch-c-number-ticker"></a>
## 数字滚动（终值直接显示）

稳定ID：`batch-c-number-ticker`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 统计数字需要从起始值滚到终值，同时要求终值在无脚本时也能被读到。
- 需要把终值放在 DOM 文本里而不是只放在 aria-label 里。

### 何时不用

- 不要用于需要精确读数的表格或账单：滚动中间帧不是最终数值。
- 不要把终值只写进 data 属性而不写文本。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- 元素初始文本就是终值（例如 1280），createNumberTicker 只替换中间帧。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { createNumberTicker } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"requestAnimationFrame","required":"浏览器逐帧调度；reduce 时不使用。"}
- {"name":"CSS color transition","required":false,"notes":"只影响滚动中的文字颜色。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"createNumberTicker","minimum":true,"props":{"duration":1200,"start":0},"expectedSelector":".fx-ticker","scope":"最小已存实现；终值由调用方写在元素文本里。"}

### 属性与默认值

- {"name":"duration","type":"number","default":1200,"notes":"滚动总时长（毫秒）。"}
- {"name":"start","type":"number","default":0,"notes":"起始值。"}
- {"name":"format","type":"(value:number)=>string","default":null,"notes":"自定义格式化；默认 Math.round 后转字符串。"}

### 事件签名

- {"name":"requestAnimationFrame 帧","signature":"(time:number)=>void","notes":"内部调度，不是对外业务事件。"}

### 状态契约

- 元素初始文本是终值；调用后到动画结束前文本是中间值。
- 滚动期间元素带 data-ticker-state="counting"；结束或 destroy() 后移除该属性并恢复终值文本。
- 终值文本在任何时刻都可被读屏读取（文本本身即终值）。

### 组合约束

- 不要在同一个元素上再叠加 CSS 计数器或第三方数字动画。
- 格式化逻辑放在 format 选项里，不要改写终值文本模板。

### 设计令牌

- {"name":"--winery-motion-feedback-duration","source":"tokens/dist/wineryui.css","notes":"滚动中颜色过渡时长。"}
- {"name":"--winery-motion-feedback-easing","source":"tokens/dist/wineryui.css","notes":"滚动中颜色过渡缓动。"}
- {"name":"--winery-text","source":"tokens/dist/wineryui.css","notes":"常态文字色。"}
- {"name":"--winery-text-muted","source":"tokens/dist/wineryui.css","notes":"滚动中的文字色。"}
- {"name":"--wui-motion-ticker-duration","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；当前仅作可读标注，动画时长由 JS 的 duration 决定。"}
- {"name":"--wui-motion-ticker-easing","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；预留的缓动标注。"}

### 允许定制

- 用 format 选项控制千分位、小数位等展示格式。
- 用 duration 控制滚动时长；主题时长档位不适用于此效果。

### 禁止做法

- 不要把终值写成只有动画结束才出现的占位文本。
- 不要在 reduce 偏好下仍然逐帧改写文本。

### 跨平台及环境适配

- reduce 时不启动 rAF，文本保持调用前的终值。
- 脚本未执行时元素仍显示终值，视觉与无障碍都不依赖动画。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "调用 createNumberTicker(element)",
    "prefers-reduced-motion: reduce",
    "destroy()"
  ],
  "target": [
    ".fx-ticker 的 textContent",
    ".fx-ticker[data-ticker-state=\"counting\"]"
  ],
  "dynamicParameters": [
    {
      "name": "duration",
      "input": "createNumberTicker 选项（毫秒）",
      "update": "决定进度曲线的时间跨度。"
    },
    {
      "name": "start",
      "input": "createNumberTicker 选项（number）",
      "update": "决定动画起点。"
    },
    {
      "name": "format",
      "input": "createNumberTicker 选项（函数）",
      "update": "每一帧对中间值格式化。"
    }
  ],
  "lifecycleCleanup": "返回 { destroy }；destroy 取消 requestAnimationFrame、把文本恢复为终值并移除 data-ticker-state。",
  "reducedMotion": "matchMedia('(prefers-reduced-motion: reduce)') 命中时直接返回终值文本且不排 rAF 帧；CSS 的 @media (prefers-reduced-motion: reduce) 块把 .fx-ticker 的 transition 置为 none。",
  "performance": "每帧只写一次文本和一次属性，不读几何信息；帧率由浏览器决定，脚本不自行限速。",
  "compatibility": "需要 requestAnimationFrame 与 matchMedia；缺失 matchMedia 时按非 reduce 处理，脚本缺失时终值仍在。",
  "fallback": "无脚本、reduce 或动画中断时元素保留终值文本，读屏与视觉都不依赖滚动完成。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有声称真实 CSS 像素或真实逐帧行为。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "真实滚动速度、缓动观感与数字格式待验。"
    ]
  }
}
```

<a id="batch-c-marquee"></a>
## 循环 marquee（纯 CSS）

稳定ID：`batch-c-marquee`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要一条纯 CSS 的循环滚动带，例如状态标签、公告或品牌标语。
- 希望悬停或键盘聚焦时暂停滚动。

### 何时不用

- 不要用来承载必须被读到的唯一信息：滚动内容不应是页面的唯一信息源。
- 不要在没有复制内容的情况下使用 translateX(-50%)，那会造成一半空白。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- 结构由 createMarquee(items) 生成：轨道内放两份相同内容，副本带 aria-hidden="true"。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { createMarquee } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"CSS animation / transform","required":true}
- {"name":":focus-within","required":false,"notes":"不支持时仍有 :hover 暂停。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"createMarquee","minimum":true,"props":{"items":["状态 A","状态 B"],"repeat":2},"expectedSelector":".fx-marquee","scope":"最小已存实现；只产出 DOM，动画全部由 CSS 完成。"}

### 属性与默认值

- {"name":"items","type":"string[]","default":[],"notes":"滚动文本片段。"}
- {"name":"repeat","type":"number","default":2,"notes":"轨道内重复份数；2 才能配合 translateX(-50%) 无缝循环。"}
- {"name":"label","type":"string","default":"循环滚动内容","notes":"根元素 aria-label。"}

### 事件签名

- {"name":":hover / :focus-within","signature":"CSS pseudo-class","notes":"命中时 animation-play-state: paused；无 JS 事件。"}

### 状态契约

- 根元素 tabindex="0"、role="group"，带 aria-label，使键盘可聚焦并触发暂停。
- 副本组 aria-hidden="true"，避免读屏重复朗读。
- 没有任何 JS 状态、计时器或事件监听。

### 组合约束

- 轨道内容宽度决定循环周期长度；条目越多单次滚动越长。
- 根元素 overflow:hidden，横向溢出由内部滚动带承担，不要在父级再加 overflow:auto。

### 设计令牌

- {"name":"--winery-layout-base-unit","source":"tokens/dist/wineryui.css","notes":"间距基数。"}
- {"name":"--winery-border","source":"tokens/dist/wineryui.css","notes":"边框色。"}
- {"name":"--winery-radius-control","source":"tokens/dist/wineryui.css","notes":"圆角。"}
- {"name":"--wui-motion-marquee-duration","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认 18s。"}
- {"name":"--wui-motion-marquee-gap","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；条目间距。"}

### 允许定制

- 覆写 --wui-motion-marquee-duration 调整速度，覆写 --wui-motion-marquee-gap 调整间距。
- 改 copy 数量时同步改 translateX 的百分比，否则循环不再无缝。

### 禁止做法

- 不要用 JS 定时器改 transform 取代 CSS 动画。
- 不要移除 focus-within 暂停而只保留 hover 暂停。
- 不要把副本组的 aria-hidden 去掉。

### 跨平台及环境适配

- reduce 时 CSS 停止滚动并把容器改为 overflow-x:auto，允许手动横向滚动。
- 无 CSS animation 支持时轨道静态显示第一份内容，信息不丢失。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "CSS animation 持续运行",
    ".fx-marquee:hover",
    ".fx-marquee:focus-within",
    "prefers-reduced-motion: reduce"
  ],
  "target": [
    ".fx-marquee__track transform",
    ".fx-marquee__track animation-play-state"
  ],
  "dynamicParameters": [
    {
      "name": "--wui-motion-marquee-duration",
      "input": "CSS 自定义属性（默认 18s）",
      "update": "CSS 重新求值，无 JS 监听。"
    },
    {
      "name": "repeat",
      "input": "createMarquee 选项（number）",
      "update": "在构建 DOM 时决定复制份数；改动需重新生成 DOM。"
    }
  ],
  "lifecycleCleanup": "纯 CSS，无 JS 计时器或事件监听；元素卸载即停止动画。",
  "reducedMotion": "CSS 的 @media (prefers-reduced-motion: reduce) 块把 .fx-marquee__track 的 animation 置为 none，并把 .fx-marquee 的 overflow-x 改为 auto 以保留手动横向滚动。",
  "performance": "只动 transform（合成层），不触发布局重排；轨道宽度随条目数量线性增长。",
  "compatibility": "需要 CSS animation、transform 与 :hover；:focus-within 不支持时仍可用悬停暂停。",
  "fallback": "不支持 CSS animation 时轨道静态显示，文字内容仍完整可见。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有声称真实 CSS 像素或真实无缝滚动。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "无缝衔接、hover/焦点暂停与 reduce 横向滚动待验。"
    ]
  }
}
```

<a id="batch-c-layout-transition"></a>
## 共享元素 / 布局过渡（motion layoutId）

稳定ID：`batch-c-layout-transition`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[package.json](./source/package.json.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 同一张卡片在列表与详情之间切换，需要连续的位置与尺寸过渡。
- 已经引入 motion 15.0.2 的 React 项目。

### 何时不用

- 不要在纯 HTML 或 Vue 页面里用这份实现：它依赖 React 与 motion/react。
- 不要在没有稳定布局尺寸的容器里使用：layout 动画需要可测量的几何。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- React 19 + motion 15.0.2（见 package.json）；React 运行时必须在打包器环境解析。
- 由 loadLayoutTransitionComponent() 取得组件，或用 mountLayoutTransitionDemo(container) 挂载。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { loadLayoutTransitionComponent, mountLayoutTransitionDemo } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}
- {"path":"package.json","module":"motion/react","syntax":"import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from \"motion/react\";","relativeTo":"showcase/src","notes":"包名不是仓库路径；真实来源是 package.json 声明的 motion 15.0.2。"}

### 依赖

- {"name":"react / react-dom（19.3.1）","declaredIn":"package.json"}
- {"name":"motion（15.0.2）","declaredIn":"package.json","notes":"提供 motion/react 的 layoutId、AnimatePresence、LayoutGroup、useReducedMotion。"}
- {"name":"react-dom/client createRoot","required":"挂载共享元素示例。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"mountLayoutTransitionDemo","minimum":true,"props":{"label":"共享元素"},"expectedSelector":".fx-layout__card","scope":"最小已存实现；React 运行时按需动态载入，不在模块顶层静态引入。"}

### 属性与默认值

- {"name":"label","type":"string","default":"共享元素","notes":"卡片文字。"}
- {"name":"expanded","type":"boolean","default":false,"notes":"初始是否展开。"}

### 事件签名

- {"name":"切换按钮 onClick","signature":"() => void","notes":"翻转 open 状态，触发 layoutId 过渡。"}

### 状态契约

- collapsed 与 expanded 两个状态共用 layoutId="fx-layout-shared-card"。
- reduce 时不使用 AnimatePresence / layoutId，直接渲染静态 div，功能不依赖动画。
- mountLayoutTransitionDemo 返回 { unmount }，unmount 会调用 React root.unmount()。

### 组合约束

- 同一时刻只有一个 layoutId 处于激活状态；重复使用同一 layoutId 会互相打断。
- 被切换的卡片需要稳定尺寸，避免布局测量抖动。

### 设计令牌

- {"name":"--winery-border","source":"tokens/dist/wineryui.css","notes":"卡片边线。"}
- {"name":"--winery-accent","source":"tokens/dist/wineryui.css","notes":"展开态边线。"}
- {"name":"--winery-radius-control","source":"tokens/dist/wineryui.css","notes":"圆角。"}
- {"name":"--winery-layout-base-unit","source":"tokens/dist/wineryui.css","notes":"内边距基数。"}

### 允许定制

- 改 transition 的 stiffness / damping 调整弹簧手感；这是组件内字面量，不是公开 token。
- 改 .fx-layout__card 的尺寸与内边距即可改变过渡的起止状态。

### 禁止做法

- 不要把 layoutId 写死在多个同时挂载的卡片上。
- 不要在 reduce 分支里仍播放 layout 动画。
- 不要在普通 Node 里直接 import showcase/src 下的 'react'：该路径下 react 解析会失败。

### 跨平台及环境适配

- reduce 时退化为静态 DOM 切换，状态与可读性不受影响。
- motion 或 React 不可用时无法使用本效果，需改用纯 CSS 方案。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "点击 .fx-layout__toggle 改变 open 状态",
    "prefers-reduced-motion: reduce（useReducedMotion）",
    "unmount()"
  ],
  "target": [
    "motion.div 的 layoutId=\"fx-layout-shared-card\"",
    ".fx-layout__card 的 class 与尺寸"
  ],
  "dynamicParameters": [
    {
      "name": "transition",
      "input": "motion 的 { type: 'spring', stiffness: 260, damping: 30 }",
      "update": "组件内字面量，不是公开 prop 或 token。"
    },
    {
      "name": "expanded",
      "input": "组件 prop（boolean）",
      "update": "只影响初始状态。"
    }
  ],
  "lifecycleCleanup": "AnimatePresence 负责退场；mountLayoutTransitionDemo 返回的 unmount() 调用 React root.unmount()，由 React 卸载组件树。",
  "reducedMotion": "useReducedMotion() 为 true 时直接渲染静态 div（不含 AnimatePresence 与 layoutId），不做布局动画；CSS 的 @media (prefers-reduced-motion: reduce) 块另外把 .fx-layout 的 transition 置为 none。",
  "performance": "布局动画由 motion 驱动 transform；示例只有一个共享元素，未做大量元素下的性能实测。",
  "compatibility": "需要 React 19 与 motion 15 的 motion/react；这些运行时只能在打包器环境解析 showcase/src 下的 'react'。",
  "fallback": "reduce 时退化为静态 DOM 切换；motion 缺失时本效果不可用，需由调用方改用纯 CSS 方案。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有在浏览器中验证 motion 的布局动画帧。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "layoutId 共享元素动画帧、弹簧手感与 reduce 分支的真实渲染待验。"
    ]
  }
}
```

<a id="batch-c-spring-easing"></a>
## 弹簧 / 回弹缓动预设

稳定ID：`batch-c-spring-easing`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要一条带过冲回弹的位移或缩放曲线，且不想为此新增全局 token。
- 希望在没有 linear() 支持的浏览器上仍有可用的回弹。

### 何时不用

- 不要把组件内局部变量搬进 tokens/base.json：令牌文件已冻结且本效果刻意局部化。
- 不要在 reduce 偏好下仍保留回弹位移。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- 元素带 .fx-spring 类；曲线取值见 showcase/src/motion-extra.js 的 SPRING_EASING_PRESETS。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { SPRING_EASING_PRESETS, createSpringDemo } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"CSS transition","required":true}
- {"name":"CSS linear() timing function","required":false,"notes":"不支持时由 @supports 回退到 cubic-bezier 过冲曲线。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"createSpringDemo","minimum":true,"props":{"label":"回弹"},"expectedSelector":".fx-spring","scope":"最小已存实现；只产出 DOM，曲线由 CSS 局部变量决定。"}

### 属性与默认值

- {"name":"label","type":"string","default":"回弹","notes":"按钮文字。"}

### 事件签名

- {"name":":hover / :focus-visible","signature":"CSS pseudo-class","notes":"触发位移与边线变化；无 JS 事件。"}

### 状态契约

- 位移与边线都由 CSS transition 完成，没有 JS 状态。
- linear() 曲线写在 @supports (animation-timing-function: linear(0, 1)) 块内；不支持时使用 cubic-bezier(0.34, 1.56, 0.64, 1)。
- 回落段（鼠标离开）沿用同一条曲线，因此回弹同样带过冲。

### 组合约束

- 两个预设值必须与 motion-extra.css 里的 --wui-motion-spring-easing 保持一致，改一处要改两处。
- 该效果与 .fx-layout 的 layout 动画互不相关，不要叠加在同一个元素上。

### 设计令牌

- {"name":"--winery-motion-feedback-duration","source":"tokens/dist/wineryui.css","notes":"边线颜色过渡时长。"}
- {"name":"--winery-motion-feedback-easing","source":"tokens/dist/wineryui.css","notes":"边线颜色过渡缓动。"}
- {"name":"--winery-border","source":"tokens/dist/wineryui.css","notes":"默认边线。"}
- {"name":"--winery-accent","source":"tokens/dist/wineryui.css","notes":"悬停边线。"}
- {"name":"--wui-motion-spring-duration","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认 620ms。"}
- {"name":"--wui-motion-spring-easing","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认 cubic-bezier 过冲，支持 linear() 时被覆盖。"}
- {"name":"--wui-motion-spring-distance","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；位移距离。"}

### 允许定制

- 覆写 --wui-motion-spring-duration / --wui-motion-spring-distance 调整手感与幅度。
- 若要换曲线，必须同时更新 SPRING_EASING_PRESETS 与 CSS 局部变量。

### 禁止做法

- 不要把 --wui-motion-spring-* 写进 tokens/base.json 或 tokens/dist。
- 不要在 reduce 媒体查询之外再叠加一份 JS 回弹。

### 跨平台及环境适配

- reduce 时 CSS 把 .fx-spring 的 transition 置为 none，并取消 hover/focus-visible 的位移。
- 不支持 linear() 的浏览器自动使用 cubic-bezier 过冲曲线，功能不降级。

### 效果触发、清理与降级

```json
{
  "trigger": [
    ".fx-spring:hover",
    ".fx-spring:focus-visible",
    "prefers-reduced-motion: reduce"
  ],
  "target": [
    ".fx-spring transform",
    ".fx-spring border-color"
  ],
  "dynamicParameters": [
    {
      "name": "SPRING_EASING_PRESETS.overshoot",
      "input": "showcase/src/motion-extra.js 导出的字面量",
      "update": "与 CSS 的 --wui-motion-spring-easing 默认值一致。"
    },
    {
      "name": "SPRING_EASING_PRESETS['spring-linear']",
      "input": "showcase/src/motion-extra.js 导出的字面量",
      "update": "与 CSS @supports 块内的 linear() 值一致。"
    },
    {
      "name": "--wui-motion-spring-duration",
      "input": "CSS 自定义属性",
      "update": "CSS 重新求值，无 JS 监听。"
    }
  ],
  "lifecycleCleanup": "纯 CSS transition，无 JS 状态、计时器或事件监听。",
  "reducedMotion": "CSS 的 @media (prefers-reduced-motion: reduce) 块把 .fx-spring 的 transition 置为 none，并取消 :hover / :focus-visible 的 translateY。",
  "performance": "位移只动 transform；边线颜色过渡会触发重绘，因此不属于纯合成层动画。",
  "compatibility": "需要 CSS transition；linear() 需较新浏览器，不支持时 @supports 不成立，自动回退 cubic-bezier(0.34, 1.56, 0.64, 1)。",
  "fallback": "曲线不被支持时 transition 仍按默认线性执行，交互不失效。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有声称真实 CSS 像素或真实回弹手感。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "linear() 与 cubic-bezier 两条曲线的真实观感、回落过冲待验。"
    ]
  }
}
```

<a id="batch-c-svg-draw"></a>
## SVG 路径描边（stroke-dashoffset）

稳定ID：`batch-c-svg-draw`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把一条 SVG 路径画出来，例如签名、图形或图表轮廓。
- 希望路径在动画之前就已经完整可见，不支持动画时也不丢内容。

### 何时不用

- 不要用描边动画承载必须立即可读的文字内容。
- 不要在没有 pathLength 归一化的路径上照搬 dasharray:1。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- path 元素带 pathLength="1"，CSS 才能用 dasharray:1 归一化任意长度。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { createSvgDrawDemo } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"SVG stroke-dasharray / stroke-dashoffset","required":true}
- {"name":"CSS animation","required":false,"notes":"缺失时路径保持基础态完整可见。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"createSvgDrawDemo","minimum":true,"props":{"path":"M12 60 L12 20 L48 20 L48 60 Z","label":"描边路径"},"expectedSelector":".fx-draw","scope":"最小已存实现；生成带 pathLength=\"1\" 的 SVG 结构。"}

### 属性与默认值

- {"name":"path","type":"string","default":"M12 60 L12 20 L48 20 L48 60 Z","notes":"SVG path 的 d 属性值。"}
- {"name":"label","type":"string","default":"描边路径","notes":"SVG 的 aria-label。"}

### 事件签名

- {"name":"data-draw-state 属性变化","signature":"DOM attribute","notes":"设为 \"play\" 即开始描边；没有 JS 事件。"}

### 状态契约

- 基础态 .fx-draw path 的 stroke-dashoffset 为 0，路径完整可见。
- data-draw-state="play" 时 keyframes 从 dashoffset 1 描到 0，forwards 保持结束态。
- SVG 带 role="img" 与 aria-label，装饰性图形应另加 aria-hidden。

### 组合约束

- 描边只作用于 .fx-draw path，不影响同页其它 SVG。
- 需要同时描多条路径时给每条 path 设 pathLength="1" 并共用同一个 data-draw-state。

### 设计令牌

- {"name":"--winery-accent","source":"tokens/dist/wineryui.css","notes":"描边颜色。"}
- {"name":"--winery-motion-surface-duration","source":"tokens/dist/wineryui.css","notes":"描边时长；随主题变化。"}
- {"name":"--winery-motion-surface-easing","source":"tokens/dist/wineryui.css","notes":"描边缓动；随主题变化。"}
- {"name":"--wui-motion-draw-duration","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认 1400ms。"}

### 允许定制

- 覆写 --wui-motion-draw-duration 调整描边时长。
- 换颜色请改 --winery-accent 或给 .fx-draw path 单独指定 stroke，不要写死色值。

### 禁止做法

- 不要在基础态把 stroke-dashoffset 设成非 0，那会让不支持动画时路径不可见。
- 不要去掉 pathLength="1" 却仍使用 dasharray:1。

### 跨平台及环境适配

- reduce 时 CSS 停止描边动画并保持 stroke-dashoffset:0，路径完整显示。
- 不支持 CSS animation 时路径保持基础态可见，不依赖动画结束。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "设置 data-draw-state=\"play\"",
    "prefers-reduced-motion: reduce"
  ],
  "target": [
    ".fx-draw path stroke-dashoffset",
    ".fx-draw path stroke-dasharray"
  ],
  "dynamicParameters": [
    {
      "name": "--wui-motion-draw-duration",
      "input": "CSS 自定义属性（默认 1400ms）",
      "update": "CSS 重新求值，无 JS 监听。"
    },
    {
      "name": "pathLength",
      "input": "SVG path 属性（固定 1）",
      "update": "静态属性；决定 dasharray:1 的归一化语义。"
    }
  ],
  "lifecycleCleanup": "纯 CSS 动画，无 JS 计时器或监听；元素卸载即结束。",
  "reducedMotion": "CSS 的 @media (prefers-reduced-motion: reduce) 块把 .fx-draw path 的 stroke-dashoffset 固定为 0，并取消 data-draw-state=\"play\" 的 animation。",
  "performance": "只动 stroke-dashoffset；描边属性不是合成层属性，长路径会持续重绘。",
  "compatibility": "需要 SVG stroke-dasharray / dashoffset 与 pathLength；缺少 CSS animation 时基础态即完整路径。",
  "fallback": "动画不可用或被 reduce 关闭时，路径始终完整可见，信息不依赖动画。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有在浏览器中验证描边像素。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "描边观感、pathLength 归一化在各浏览器的表现待验。"
    ]
  }
}
```

<a id="batch-c-split-text"></a>
## 文字逐字入场（自行实现）

稳定ID：`batch-c-split-text`

源码：[showcase/src/motion-extra.js](./source/showcase/src/motion-extra.js.txt)、[showcase/src/motion-extra.css](./source/showcase/src/motion-extra.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 标题或短句需要逐字入场的强调动效。
- 希望逐字动画仍然把整句原文交给读屏。

### 何时不用

- 不要用于长正文：每个字符一个元素会显著增加节点数。
- 不要直接复制第三方 split-text 组件代码到仓库里。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 showcase/src/motion-extra.css。
- 元素带 .fx-split 类；splitText(element) 负责拆分，createSplitTextDemo(text) 可直接产出结构。

### 真实导入与路径基准

- {"path":"showcase/src/motion-extra.js","syntax":"import { splitText, createSplitTextDemo } from \"./motion-extra.js\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion-extra.css","syntax":"import \"./motion-extra.css\";","relativeTo":"showcase/src"}
- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"CSS custom property 与 animation-delay","required":true}
- {"name":"matchMedia","required":false,"notes":"缺失时按非 reduce 处理，拆分照常。"}

### 同源最小示例与状态例

- {"path":"showcase/src/motion-extra.js","exportName":"createSplitTextDemo","minimum":true,"props":{"text":"逐字入场","step":40},"expectedSelector":".fx-split__char","scope":"最小已存实现；逐字拆分逻辑为本仓库自行编写。"}

### 属性与默认值

- {"name":"text","type":"string","default":"逐字入场","notes":"要拆分的文本。"}
- {"name":"step","type":"number","default":40,"notes":"字符之间的延迟毫秒数；非默认值时写入 --wui-motion-split-step。"}

### 事件签名

- {"name":"无 JS 事件","signature":"n/a","notes":"入场由 CSS animation 与逐字延迟驱动。"}

### 状态契约

- 每个字符包一层 .fx-split__char，span 带 aria-hidden="true"，元素保留 aria-label 原文。
- --wui-motion-split-index 从 0 递增，配合 CSS 的 calc() 计算 animation-delay。
- 空格与换行保留为普通文本节点，不参与拆分。
- destroy() 移除 aria-label 并还原原始 textContent。

### 组合约束

- 拆分后的元素已有 aria-label，不要再在外层重复朗读同一句话。
- 逐字延迟只作用在 .fx-split__char 上；外层 .fx-split 保留排版样式。

### 设计令牌

- {"name":"--winery-font-display","source":"tokens/dist/wineryui.css","notes":"标题字体。"}
- {"name":"--winery-text-heading-size","source":"tokens/dist/wineryui.css","notes":"标题字号。"}
- {"name":"--winery-motion-surface-duration","source":"tokens/dist/wineryui.css","notes":"单字入场时长；随主题变化。"}
- {"name":"--winery-motion-surface-easing","source":"tokens/dist/wineryui.css","notes":"单字入场缓动；随主题变化。"}
- {"name":"--wui-motion-split-duration","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认 520ms。"}
- {"name":"--wui-motion-split-step","source":"showcase/src/motion-extra.css","notes":"组件内局部变量；默认 40ms，由 step 选项覆写。"}

### 允许定制

- 用 step 选项或 --wui-motion-split-step 调整逐字节奏。
- 覆写 --wui-motion-split-duration 调整单字时长。

### 禁止做法

- 不要把第三方 split-text 组件源码复制进仓库。
- 不要移除字符上的 aria-hidden，否则读屏会逐字朗读。
- 不要在 reduce 偏好下仍执行拆分。

### 跨平台及环境适配

- reduce 时 splitText 不拆分，元素保留整段文本。
- CSS 的 @media (prefers-reduced-motion: reduce) 块另外取消 .fx-split__char 的 animation 并置 opacity:1。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "调用 splitText(element)",
    "prefers-reduced-motion: reduce",
    "destroy()"
  ],
  "target": [
    ".fx-split__char opacity",
    ".fx-split__char transform",
    ".fx-split__char animation-delay"
  ],
  "dynamicParameters": [
    {
      "name": "step",
      "input": "splitText 选项（毫秒）",
      "update": "非默认时一次性写入元素内联 --wui-motion-split-step。"
    },
    {
      "name": "--wui-motion-split-index",
      "input": "每个字符 span 的内联变量（从 0 递增）",
      "update": "由 CSS 的 calc() 换算成 animation-delay。"
    }
  ],
  "lifecycleCleanup": "返回 { destroy }；destroy 会移除 aria-label 并把 textContent 还原为原文。没有 rAF、计时器或事件监听。",
  "reducedMotion": "matchMedia('(prefers-reduced-motion: reduce)') 命中时直接返回，元素保持整段文本；CSS 的 @media (prefers-reduced-motion: reduce) 块另外把 .fx-split__char 的 animation 置为 none、opacity 置 1。",
  "performance": "每个字符一个元素与一条动画，节点数与字符数线性相关；长文本会增加内存与合成层数量。",
  "compatibility": "需要 CSS 自定义属性与 animation-delay；matchMedia 缺失时按非 reduce 处理。",
  "fallback": "脚本未执行时元素是普通整句文本；CSS 不可用时同样可读，动效是增强而非前提。"
}
```

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "binding": "本 bundle reviewedSourceHashes 的实际 SHA-256；源码变化须复审，不把摘要更新当语义复审。"
  },
  "handwrittenExamples": {
    "status": "passed",
    "command": "npx vitest run tests/batch-c-motion.test.js",
    "scope": "本批测试只做目录结构、契约绑定、源码路径与 reduced-motion 兜底的静态断言；没有在浏览器中验证逐字延迟节奏。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、effectContract 八项、路径存在、摘要 sha256 与实际文件一致。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "逐字延迟观感、读屏朗读顺序待验。"
    ]
  }
}
```
