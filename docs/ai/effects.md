# WineryUI effects AI契约

从 contracts/effects.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="effects-link-underline"></a>
## CSS Link underline

稳定ID：`effects-link-underline`

源码：[showcase/src/Motion.jsx](./source/showcase/src/Motion.jsx.txt)、[components/css/link.css](./source/components/css/link.css.txt)、[showcase/src/motion-catalog.js](./source/showcase/src/motion-catalog.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 原生 a 的装饰性下划线，需要 pointer hover 和键盘 focus-visible 同等反馈。

### 何时不用

- 不要用动画表达唯一导航状态；不要把 wui-link--disabled 当作真的阻止导航。

### 所需上下文

- 加载 tokens/dist/wineryui.css 与 components/css/link.css；根 data-winery-theme 为 editorial 或 dark-console。
- 链接必须有真实 href 和可访问名称；示例 #micro 依赖目标存在。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}
- {"path":"components/css/link.css","syntax":"import \"../../components/css/link.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/Motion.jsx","syntax":"import { LinkUnderlineExample } from \"./Motion.jsx\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"CSS transforms / transitions / :focus-visible","required":true}
- {"name":"react + JSX bundler","required":"仅所列 React 例；原生 HTML + CSS 不需 React。"}

### 同源最小示例与状态例

- {"path":"showcase/src/Motion.jsx","exportName":"LinkUnderlineExample","minimum":true,"props":{},"expectedSelector":"a.wui-link","scope":"最小已存 React 示例"}

### 属性与默认值

- {"name":"class","type":"DOM class string","default":"wui-link","notes":"原生 a 上的必需类；wui-link--accent 可选。不是 React 组件 props 契约。"}
- {"name":"href","type":"HTML URL / fragment","default":"#micro（示例）","notes":"最终业务链接由调用者填写。"}
- {"name":"children / accessible name","type":"文本或带替代名称内容","default":"悬停我（示例）","notes":"图标链接须提供 aria-label。"}

### 事件签名

- {"name":":hover / :focus-visible","signature":"CSS pseudo-class","notes":"无自定义 JS 事件，原生 anchor 导航不被此 CSS 拦截。"}

### 状态契约

- ::after 默认 scaleX(0)、transform-origin:right；hover 或 focus-visible 时 scaleX(1)。
- 离开 hover/焦点即按同一 token 回退；无持久状态、计时器或消息副作用。

### 组合约束

- 保留 position:relative 的 .wui-link 及 ::after，不让其他组件复用该伪元素。
- Motion 页按 micro-link-underline id 调用 LinkUnderlineExample。

### 设计令牌

- {"name":"--winery-motion-underline-duration","source":"tokens/dist/wineryui.css","notes":"editorial 500ms；dark-console 280ms；以当前 CSS 为准。"}
- {"name":"--winery-motion-underline-easing","source":"tokens/dist/wineryui.css","notes":"内置两主题 emphasized，允许 scoped CSS 覆盖。"}
- {"name":"--winery-text","source":"tokens/dist/wineryui.css","notes":"链接/焦点颜色；accent 类改用 --winery-accent。"}

### 允许定制

- 在链接祖先覆写 underline duration/easing token；改变 transform-origin 时须重新核查方向和焦点效果。

### 禁止做法

- 不要写全主题固定500ms。
- 不要删除 focus-visible / reduced-motion 规则。
- 本契约不是 components/react/link.jsx 的完整原生透传/API 契约。

### 跨平台及环境适配

- 默认 CSS 无 JS 运行依赖；跨框架保持 DOM/类名即可。
- reduce 时最终可见状态仍存在，下划线瞬时变化而非隐藏链接。

### 效果触发、清理与降级

```json
{
  "trigger": [
    ":hover",
    ":focus-visible"
  ],
  "target": [
    ".wui-link::after"
  ],
  "dynamicParameters": [
    {
      "name": "underline duration/easing",
      "input": "CSS custom properties",
      "update": "CSS 重新求值，无 JS 监听。"
    }
  ],
  "lifecycleCleanup": "纯 CSS；离开伪状态回退，卸载元素结束过渡，无 JS cleanup。",
  "reducedMotion": "@media reduce -> .wui-link::after transition:none；scaleX 终态仍适用。",
  "performance": "动画仅伪元素 transform；不能据此推断整页只动 transform/opacity。",
  "compatibility": "需要 CSS transform/transition；:focus-visible 不支持时 hover 仍工作，应保留原生键盘 focus 可见性。",
  "fallback": "CSS 失效时保留原生可访问链接；transition 不支持时即时切换，不依赖动画才能使用。"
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
    "command": "npm test -- --no-cache tests/motion-catalog.test.js",
    "scope": "现有源码示例由定向测试 import + jsdom 挂载；没有声称真实 CSS 像素。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、路径、导出、目录关联、摘要；仅结构与源码证据。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "真实焦点/hover 视觉、双主题对比度和浏览器支持待验。"
    ]
  }
}
```

<a id="effects-css-card-hover"></a>
## CSS Hairline Card hover

稳定ID：`effects-css-card-hover`

源码：[showcase/src/Motion.jsx](./source/showcase/src/Motion.jsx.txt)、[components/css/hairline-card.css](./source/components/css/hairline-card.css.txt)、[showcase/src/motion-catalog.js](./source/showcase/src/motion-catalog.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 给内容卡片增加边线反馈；有 .wui-hairline-card__media img 时可做轻微缩放。

### 何时不用

- 不要把 article 当按钮/链接；业务导航应有真实链接。
- 不要把此 CSS-only 示例误认成 React HairlineCard 的 Motion 上浮行为。

### 所需上下文

- 载入主题令牌和 hairline-card.css。
- 父 .wui-hairline-card 包住可选 .wui-hairline-card__media > img 与正文；media 裁切溢出。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}
- {"path":"components/css/hairline-card.css","syntax":"import \"../../components/css/hairline-card.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/Motion.jsx","syntax":"import { CardHoverExample } from \"./Motion.jsx\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"CSS transitions / transforms","required":true}
- {"name":"react + JSX bundler","required":"仅已存 React 例，CSS 可跨框架。"}

### 同源最小示例与状态例

- {"path":"showcase/src/Motion.jsx","exportName":"CardHoverExample","minimum":true,"props":{},"expectedSelector":".wui-hairline-card","scope":"最小边线示例；没有 image，不声称展示了图片缩放。"}

### 属性与默认值

- {"name":"class","type":"DOM class string","default":"wui-hairline-card","notes":"作用于 article 或语义恰当的容器。"}
- {"name":"optional media DOM","type":"div.wui-hairline-card__media > img","default":null,"notes":"有图才产生 scale(1.02)；img 需 alt、尺寸和加载策略由调用者提供。"}
- {"name":"native attributes","type":"DOM attributes","default":null,"notes":"直接写在自己的 HTML 元素上；没有通用 props 转发函数。"}

### 事件签名

- {"name":":hover","signature":"CSS pseudo-class","notes":"离开 hover 还原；该 CSS 未为卡片定义 focus-within 等同态。"}

### 状态契约

- 边线默认 --winery-border，hover 为 --winery-border-strong。
- 可选图片从正常尺寸到 scale(1.02)，裁切容器必须保留。
- 本契约不包括 React wrapper 的 whileHover y:-2 / 0.24s。

### 组合约束

- 当前 Motion 演示保留 article/body/title，不添加不存在的图片。
- 若要 React HairlineCard，请另审 components/react/hairline-card.jsx，不套用 CSS-only 清理结论。

### 设计令牌

- {"name":"--winery-motion-underline-duration","source":"tokens/dist/wineryui.css","notes":"边线：editorial 500ms / dark-console 280ms。"}
- {"name":"--winery-motion-underline-easing","source":"tokens/dist/wineryui.css","notes":"边线缓动。"}
- {"name":"--winery-motion-media-duration","source":"tokens/dist/wineryui.css","notes":"图片：editorial 600ms / dark-console 200ms。"}
- {"name":"--winery-motion-media-easing","source":"tokens/dist/wineryui.css","notes":"图片缓动。"}
- {"name":"--winery-border","source":"tokens/dist/wineryui.css","notes":"默认边线。"}
- {"name":"--winery-border-strong","source":"tokens/dist/wineryui.css","notes":"hover 边线。"}

### 允许定制

- 通过 token 调整时长/颜色；若添加媒体，保留裁切并定义图片尺寸避免布局跳动。

### 禁止做法

- 不要标注纯 transform：边线颜色过渡也存在。
- 不要宣称所有主题边线固定500ms。
- 不要为了键盘导航移除真实链接的焦点提示。

### 跨平台及环境适配

- 减少动效下边线即时换色、图片不缩放。
- CSS 无状态管理、无动画完成回调。

### 效果触发、清理与降级

```json
{
  "trigger": [
    ".wui-hairline-card:hover"
  ],
  "target": [
    ".wui-hairline-card border-top-color",
    ".wui-hairline-card__media img transform"
  ],
  "dynamicParameters": [
    {
      "name": "underline / media CSS tokens",
      "input": "祖先 custom properties",
      "update": "CSS 实时求值；1.02 缩放为 CSS 字面值，不是现有 prop。"
    }
  ],
  "lifecycleCleanup": "CSS hover 退出即恢复；卸载无需 JS 清理。",
  "reducedMotion": "卡片和图片 transition:none；hover 图片 transform:none。",
  "performance": "图片 transform 加边线重绘；图片尺寸、加载/解码成本不由此效果解决。",
  "compatibility": "无 Motion/WebGL 依赖；触屏无 hover 时仍完整显示内容。",
  "fallback": "没有媒体/hover/transition 支持时为静态内容卡片；信息不依赖动画。"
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
    "command": "npm test -- --no-cache tests/motion-catalog.test.js",
    "scope": "现有源码示例由定向测试 import + jsdom 挂载；没有声称真实 CSS 像素。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、路径、导出、目录关联、摘要；仅结构与源码证据。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "边线与图片真实像素、hover 可达性、跨主题对比待验。"
    ]
  }
}
```

<a id="effects-css-glass"></a>
## CSS Glass 外观（四变体，共享有界契约）

稳定ID：`effects-css-glass`

源码：[showcase/src/Motion.jsx](./source/showcase/src/Motion.jsx.txt)、[showcase/src/motion.css](./source/showcase/src/motion.css.txt)、[showcase/src/motion-catalog.js](./source/showcase/src/motion-catalog.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 可选装饰性半透明表面；card/button/modal/nav 均只是 CSS 外观配方。

### 何时不用

- 不能将 Glass Modal 当具备焦点陷阱、Escape、aria-modal 的业务模态组件。
- 不能依靠背景模糊保证正文对比；复杂背后内容应使用不透明主题表面。

### 所需上下文

- 加载主题令牌与 showcase/src/motion.css。
- 模态/导航的非覆盖画廊预览需 .motion-glass-card 包裹；真实 modal CSS 为 fixed inset:0，nav 为 sticky top:0。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion.css","syntax":"import \"./motion.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/Motion.jsx","syntax":"import { CssGlassPreview } from \"./Motion.jsx\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"CSS backdrop-filter / -webkit-backdrop-filter","required":"装饰模糊能力；不支持时仍有半透明背景/边框。"}
- {"name":"react + JSX bundler","required":"仅预览导出。"}

### 同源最小示例与状态例

- {"path":"showcase/src/Motion.jsx","exportName":"CssGlassPreview","minimum":true,"props":{"demoId":"glass-card"},"expectedSelector":".motion-glass-card .wui-glass","scope":"最小已存 React 示例"}

### 属性与默认值

- {"name":"demoId","type":"glass-card | glass-button | glass-modal | glass-nav","default":"glass-card","notes":"CssGlassPreview 的唯一 prop；错误/非 glass id 返回 null。"}
- {"name":"class","type":"DOM class string","default":"wui-glass wui-glass--card","notes":"实际复制 HTML 时使用基类加变体；不是业务组件 API。"}
- {"name":"semantic element","type":"native HTML","default":"div（画廊）","notes":"业务 button 必须改为原生 button 并具备名称；modal 交互不可由 CSS 推断。"}

### 事件签名

- {"name":".wui-glass--button:hover","signature":"CSS pseudo-class","notes":"background rgba白0.1→0.2，translateY(-2px)；其他变体没有这条 hover 动画。"}

### 状态契约

- 基类固定 blur(12px)、白色0.1背景/0.2边框；这些不是主题动态颜色。
- card 加 0 8px 32px 阴影。button 使用 transition:all feedback token。
- modal fixed inset:0 z-index:1000；nav sticky top:0 z-index:100。
- 画廊 modal 改 relative/inset:auto/height:120px/z-index:auto；nav 改 relative/top:auto/z-index:auto。

### 组合约束

- 目录四个 glass 条目统一 contract.id=effects-css-glass，className/label/desc 仍从唯一目录读取。
- CssGlassPreview 是限定画廊布局，不能冒充完整 Dialog/Nav/Button。

### 设计令牌

- {"name":"--winery-radius-control","source":"tokens/dist/wineryui.css","notes":"圆角。"}
- {"name":"--winery-layout-base-unit","source":"tokens/dist/wineryui.css","notes":"padding。"}
- {"name":"--winery-motion-feedback-duration","source":"tokens/dist/wineryui.css","notes":"仅 button transition 时长。"}
- {"name":"--winery-motion-feedback-easing","source":"tokens/dist/wineryui.css","notes":"仅 button transition 缓动。"}

### 允许定制

- 可在自有 scoped CSS 改 blur、背景/边框/阴影；当前组件没有 blurAmount 等 CSS Glass prop。
- 不支持过滤或对比不足时，调用者需加不透明背景，例如 background:var(--winery-bg)，而不是改文案承诺已有 @supports fallback。

### 禁止做法

- 不要声称真实折射或 WebGL。
- 不要把 sticky 写成 fixed。
- 不要将减少动效的 transition:none 描述成取消所有 hover 位移。

### 跨平台及环境适配

- reduce 关闭 button transition，但 hover 的 -2px 终态仍即时生效。
- 没有 JS 监听、状态与资源清理；实际导航/模态行为由另一个经过审查的语义组件负责。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "挂载外观",
    ".wui-glass--button:hover"
  ],
  "target": [
    ".wui-glass backdrop-filter",
    ".wui-glass--button background/transform"
  ],
  "dynamicParameters": [
    {
      "name": "feedback tokens",
      "input": "CSS variables",
      "update": "button transition 动态求值。"
    },
    {
      "name": "blur / tint",
      "input": "当前为 CSS 固定12px和rgba字面值",
      "update": "只能由调用者自己的 CSS 覆写；不是现有 React prop。"
    }
  ],
  "lifecycleCleanup": "纯 CSS，无 rAF/observer；卸载 DOM 即结束。",
  "reducedMotion": "只关闭 button transition；基类静态 blur 和 button hover translateY(-2px) 不被取消。",
  "performance": "backdrop-filter 可能昂贵，避免大面积叠层；transition:all 并非只合成 transform。",
  "compatibility": "同时声明标准/WebKit backdrop-filter；无 @supports 不透明降级规则。",
  "fallback": "不支持时浏览器忽略 blur，保留半透明背景与边框；静态不透明表面需要调用方显式补充并检查对比度。"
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
    "command": "npm test -- --no-cache tests/motion-catalog.test.js",
    "scope": "现有源码示例由定向测试 import + jsdom 挂载；没有声称真实 CSS 像素。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、路径、导出、目录关联、摘要；仅结构与源码证据。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "背景模糊支持、四种预览布局、文字对比、Safari/WebKit表现待验。"
    ]
  }
}
```

<a id="effects-react-glass-webgl2"></a>
## React GlassWebGL2 主题合成玻璃

稳定ID：`effects-react-glass-webgl2`

源码：[showcase/src/GlassWebGL2.jsx](./source/showcase/src/GlassWebGL2.jsx.txt)、[showcase/src/Motion.jsx](./source/showcase/src/Motion.jsx.txt)、[showcase/src/motion.css](./source/showcase/src/motion.css.txt)、[showcase/src/motion-catalog.js](./source/showcase/src/motion-catalog.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 可选装饰表面，需要主题合成纹理的 shader 扭曲/模糊/高光，且接受 GPU 不可用时的 CSS 表面。

### 何时不用

- 不适合任意 DOM、文字、图片或视频的真实背景采样。
- 不用作必需信息或控件唯一承载层；不据 mock 测试声称 GPU 已验收。

### 所需上下文

- React 组件与 DOM 环境；稳定非零布局、主题变量、motion.css 可提供卡片尺寸/布局。
- 所有业务内容放 children，装饰 canvas aria-hidden 且 pointer-events:none。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"import \"../../tokens/dist/wineryui.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/motion.css","syntax":"import \"./motion.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/GlassWebGL2.jsx","syntax":"import { GlassWebGL2 } from \"./GlassWebGL2.jsx\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/Motion.jsx","syntax":"import { WebGLGlassExample } from \"./Motion.jsx\";","relativeTo":"showcase/src"}

### 依赖

- {"name":"react","declaredIn":"package.json"}
- {"name":"WebGL2 + Canvas2D","required":"仅 GPU 装饰路径；无能力进入 CSS。"}
- {"name":"matchMedia / ResizeObserver / IntersectionObserver / MutationObserver / requestAnimationFrame","required":"浏览器生命周期能力；部分 observer 有降级逻辑，详见源文件。"}

### 同源最小示例与状态例

- {"path":"showcase/src/Motion.jsx","exportName":"WebGLGlassExample","minimum":true,"props":{},"expectedSelector":".glass-webgl2-container","scope":"最小已存 React 示例"}

### 属性与默认值

- {"name":"children","type":"ReactNode","default":null,"notes":"始终保留普通 DOM。"}
- {"name":"className","type":"string","default":"","notes":"追加到根容器。"}
- {"name":"style","type":"React.CSSProperties","default":{},"notes":"合并于内联默认样式之后，可覆盖布局，调用者勿破坏可读性。"}
- {"name":"variant","type":"string","default":"card","notes":"仅 hero 触发 hero 修饰类与布局差异；其他值走 card 分支。"}
- {"name":"blurAmount","type":"number","default":12,"notes":"动态 uniform；预期有限非负数字，但实现无范围校验/钳制。"}
- {"name":"refractionStrength","type":"number","default":0.15,"notes":"动态 uniform，作用于合成纹理采样偏移，不是真实DOM折射。"}
- {"name":"tint","type":"[number,number,number,number]","default":[1,1,1,0.06],"notes":"RGBA uniform；建议0..1，源代码没有数组长度/范围校验。"}
- {"name":"highlight","type":"[number,number,number,number]","default":[1,1,1,0.25],"notes":"RGBA 高光，alpha 参与混合。"}
- {"name":"native forwarding","type":"not supported","default":null,"notes":"组件没有 ...rest 透传；任意 onClick/aria-* 传入不会自动挂到根，请用有语义的 children/外包装。"}

### 事件签名

- {"name":"内部 canvas webglcontextlost/restored","signature":"DOM Event","notes":"不是对外 props；lost preventDefault，停止并放弃失效句柄；restored 再初始化。"}
- {"name":"内部 visibility/media/resize/intersection/mutation","signature":"浏览器订阅","notes":"门控与纹理脏标记，不发业务事件。"}

### 状态契约

- data-glass-renderer=css/webgl；只有成功首帧后为 webgl。
- data-glass-status=initializing/ready/paused/reduced-motion/context-lost/unavailable。
- paused 时 data-glass-pause=document-hidden/offscreen/css-hidden/zero-size。
- 纹理为2D canvas绘制 --winery-bg 与径向光晕；data-glass-texture=theme-synthetic。
- 失败不卸载 children；不可见暂停，恢复按门控继续；普通失败不会每个 observer tick 盲目重试。

### 组合约束

- 默认尺寸/overflow/圆角来自 motion.css，但组件内保证内容层与装饰层分离。
- propsRef 读取 blur/refraction/tint/highlight 更新，主题/尺寸变化按需重上传。
- 不会捕获页面 DOM、文字、图片或视频；不使用截图服务。

### 设计令牌

- {"name":"--winery-bg","source":"tokens/dist/wineryui.css","notes":"合成纹理与 CSS fallback 底色。"}
- {"name":"--winery-text","source":"tokens/dist/wineryui.css","notes":"内容文本。"}
- {"name":"--winery-border","source":"tokens/dist/wineryui.css","notes":"CSS fallback 边线。"}

### 允许定制

- 用现有数值/数组 props 调整合成材料；保持内容可读且控制实例数量。
- 无自定义 shader、DOM sampler、canvas ref 或质量档位公开 API。

### 禁止做法

- 禁止标注任意 DOM 采样、真实背景折射、GPU 已验。
- 不要向无透传的根传业务事件后假定其生效。
- 不强制 loseContext 做卸载清理，StrictMode 可能复用 canvas。

### 跨平台及环境适配

- 不可用/减少动效/未成功初始化时 CSS fallback + 持续 DOM children。
- CSS backdrop-filter 才可能模糊实际背后内容；此路径也不是折射。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "挂载且可见、非 reduced-motion",
    "属性更新",
    "主题/尺寸变更",
    "context restored"
  ],
  "target": [
    ".glass-webgl2-canvas shader",
    ".glass-fallback",
    ".glass-content 永久DOM"
  ],
  "dynamicParameters": [
    {
      "name": "blurAmount/refractionStrength/tint/highlight",
      "input": "React propsRef",
      "update": "在后续可运行帧读新 uniform，不重建程序。"
    },
    {
      "name": "主题/尺寸",
      "input": "CSS variable + observer",
      "update": "textureDirty 合并到可见帧上传。"
    }
  ],
  "lifecycleCleanup": "取消唯一 rAF，断开三个 observer，移除 canvas/document/window/media/动画完成事件；删除有效 context 的已分配 shader/program/buffer/texture。lost 时旧句柄失效，restored 全重建。",
  "reducedMotion": "动态 matchMedia change；reduce 时停止帧并释放资源、使用CSS；取消reduce后仍需可见门控。",
  "performance": "DPR<=1.5、最长边<=2048；low-power context、关闭 antialias/depth/stencil；不可见/零尺寸不连续绘制，纹理非每帧上传；并非实测功耗保证。",
  "compatibility": "需真实 WebGL2/2D 实例；现代/legacy media listeners；无IO时视口rect+scroll fallback；GPU驱动兼容性本轮未验。",
  "fallback": "canvas 稳定挂载但隐藏，显示 CSS backdrop blur 与主题背景；color-mix 不支持时有 backgroundColor 声明；实际对比与Safari表现仍需验证。"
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
    "command": "npm test -- --no-cache tests/motion-catalog.test.js",
    "scope": "现有源码示例由定向测试 import + jsdom 挂载；没有声称真实 CSS 像素。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、路径、导出、目录关联、摘要；仅结构与源码证据。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "GPU 现场未验；曾有可见但长期 paused 现象，新增原因属性尚不构成现场问题解决。",
      "tests/glass-webgl2.test.jsx 的24项是资源/调度mock边界，非本轮重跑、非真实驱动/像素验收。"
    ]
  }
}
```

<a id="effects-home-motion"></a>
## 首页轻量 motion/react 配方

稳定ID：`effects-home-motion`

源码：[showcase/src/App.jsx](./source/showcase/src/App.jsx.txt)、[showcase/src/home-motion.js](./source/showcase/src/home-motion.js.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/main.jsx](./source/showcase/src/main.jsx.txt)、[package.json](./source/package.json.txt)、[showcase/src/motion-catalog.js](./source/showcase/src/motion-catalog.js.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/home-refresh.css](./source/showcase/src/home-refresh.css.txt)、[showcase/src/Sidebar.jsx](./source/showcase/src/Sidebar.jsx.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)、[showcase/src/ErrorBoundary.jsx](./source/showcase/src/ErrorBoundary.jsx.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)

### 何时选用

- 复用现有首页的有限入场、卡片悬停和回顶策略；内容无需动画即可阅读。

### 何时不用

- 不是通用 reveal-on-scroll API，也不是 CSS 六档时长 token 的应用样例。
- 不应整页隐藏后等待动画完成；不能把本条称作可直接独立导入的组件库动画组件。

### 所需上下文

- 现有 React 首页、motion/react、manifest 与其组件依赖；沿用 showcase/src/main.jsx 的 CSS/主题初始化。
- DOM #main 可聚焦且 tabIndex=-1；回顶按钮由 scrollY>300 决定可见与tabIndex。

### 真实导入与路径基准

- {"path":"showcase/src/App.jsx","syntax":"import App from \"./App.jsx\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/home-motion.js","syntax":"import { useHomeReducedMotion } from \"./home-motion.js\";","relativeTo":"showcase/src"}
- {"path":"package.json","module":"motion/react","syntax":"import { motion, MotionConfig } from \"motion/react\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/showcase.css","syntax":"import \"./showcase.css\";","relativeTo":"showcase/src"}
- {"path":"showcase/src/home-refresh.css","syntax":"import \"./home-refresh.css\";","relativeTo":"showcase/src","notes":"Product Studio首页限定样式；实际由App导入"}

### 依赖

- {"name":"react / react-dom / motion","declaredIn":"package.json","notes":"版本以当前包文件和实际安装为准，不使用历史版本推断。"}
- {"name":"window.matchMedia / scrollTo / scroll event","required":"客户端交互路径。"}

### 同源最小示例与状态例

- {"path":"showcase/src/App.jsx","exportName":"default","minimum":true,"props":{},"expectedSelector":".showcase-home","scope":"最小现存可运行入口是完整 App；没有虚构可独立导出的首页动画组件。主入口见 showcase/src/main.jsx。"}

### 属性与默认值

- {"name":"App","type":"no public motion props","default":null,"notes":"默认导出首页本身，不暴露 duration/easing/threshold 配置。"}
- {"name":"useHomeReducedMotion()","type":"hook -> boolean","default":null,"notes":"内部组合 Motion fallback 和 useSyncExternalStore；无参数。"}
- {"name":"internal values","type":"source constants","default":{"entryY":4,"entrySeconds":0.24,"hoverY":-2,"hoverSeconds":0.16,"backToTopThreshold":300},"notes":"这些是当前App字面值，不是 props 或 CSS timing tokens。"}

### 事件签名

- {"name":"mount","signature":"motion.header initial/animate","notes":"非reduce从y:4到0；不以opacity隐藏标题。"}
- {"name":"pointer hover","signature":"motion.a whileHover","notes":"非reduce y:-2，退回y:0。"}
- {"name":"scroll / back-to-top click","signature":"native scroll listener / React onClick","notes":"初始也同步阈值，点击调用scrollTo后把焦点交回#main。"}

### 状态契约

- ENTRY_TRANSITION 为0.24s及[0.16,1,0.3,1]；hover 为0.16s easeOut。
- reducedMotion=true -> MotionConfig always、header initial=false/transition0、hover y:0/transition0。
- scrollY>300显示回顶；不可见时tabIndex=-1且aria-hidden=true。
- 回顶行为 reduce 为auto，否则smooth；随后#main.focus({preventScroll:true})。

### 组合约束

- useHomeReducedMotion 使用 matchMedia 当前值、动态订阅及 Motion hook 回退；SSR快照为true，但App整体仍是client入口，不能由hook推出App已支持SSR。
- CSS只管卡片边线/回顶透明度，Motion独占卡片transform；不要叠加CSS hover transform。
- 新产品型双栏首页保留原入场/hover/reduce行为；真实工作台不处于motion.header或其他transform/contain/filter祖先内。

### 设计令牌

- {"name":"--winery-motion-surface-duration","source":"tokens/dist/wineryui.css","notes":"仅CSS卡片border-color，不决定Motion hover的0.16s。"}
- {"name":"--winery-motion-surface-easing","source":"tokens/dist/wineryui.css","notes":"仅CSS卡片border-color。"}
- {"name":"--winery-motion-feedback-duration","source":"tokens/dist/wineryui.css","notes":"回顶按钮CSS opacity。"}
- {"name":"--winery-motion-feedback-easing","source":"tokens/dist/wineryui.css","notes":"回顶按钮CSS opacity。"}

### 允许定制

- 现有App没有参数化配置；需源码级调整并同步契约摘要、测试与可见内容策略。
- 抽出可复用组件属于后续改造，不将当前私有常量伪装为公开API。

### 禁止做法

- 不要称为六档token驱动的全主题动画。
- 不要重新引入opacity:0内容门或同时CSS/Motion控制transform。
- 不要把没有真实浏览器的jsdom测试称为动效像素/触屏已验收。

### 跨平台及环境适配

- 动态reduce也应立即停止正在进行的hover/入场；CSS reduce禁用homepage后代transition/animation并设置scroll-behavior:auto。
- 纯静态替代需要消费者用普通header/a并跳过Motion/scroll动画；现有JS入口若缺motion依赖会构建失败，不能称自动运行时降级。

### 效果触发、清理与降级

```json
{
  "trigger": [
    "首次挂载",
    "card pointer hover",
    "scrollY>300 后点击回顶",
    "media query change"
  ],
  "target": [
    ".home-intro transform",
    ".showcase__bento-item transform / border-color",
    ".showcase__back-to-top opacity",
    "window scroll position / #main focus"
  ],
  "dynamicParameters": [
    {
      "name": "reducedMotion",
      "input": "useHomeReducedMotion boolean",
      "update": "重渲染更新MotionConfig/header/hover及scroll callback。"
    },
    {
      "name": "y/duration/threshold",
      "input": "当前App私有字面值",
      "update": "不是公开props；修改源码后复审。"
    }
  ],
  "lifecycleCleanup": "App effect 卸载移除window scroll listener；useSyncExternalStore订阅移除media change或legacy listener；Motion管理自己的组件动画生命周期。",
  "reducedMotion": "动态匹配；位移目标归零、duration0、smooth改auto；CSS也禁用homepage动画/过渡。",
  "performance": "标题短距离transform、卡片按hover工作、passive scroll listener仅检查阈值；CSS边线仍会重绘；没有全页自写rAF。",
  "compatibility": "依赖项目当前motion/react与React；matchMedia缺失时hook有保守fallback；App不是SSR保证。",
  "fallback": "reduce得到静态可读界面；无JS/依赖缺失不自动恢复完整React页。消费者需要静态HTML时自行使用普通header/a且不引入Motion，不隐瞒此边界。"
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
    "command": "npm test -- --no-cache tests/motion-catalog.test.js",
    "scope": "现有源码示例由定向测试 import + jsdom 挂载；没有声称真实 CSS 像素。"
  },
  "staticChecks": {
    "status": "passed",
    "scope": "schema 必需字段、路径、导出、目录关联、摘要；仅结构与源码证据。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "reason": "未开展独立 AI 消费契约后的复现闭环；不得把本文档或静态检查记为通过。"
  },
  "deviceEvidence": {
    "status": "not-run",
    "environment": "当前 Mac /Volumes/NAS/WineryUI；本分区禁止浏览器/全库/build。",
    "remaining": [
      "现有首页回归不由本分区全量重跑；本轮只运行契约样例的jsdom最小入口。",
      "真实1280x960以外断点、Motion动画中切换reduce与回顶滚动表现待集成方验收。"
    ]
  }
}
```
