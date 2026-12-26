# AGENTS.md — WineryUI 代理工作规则

> 分工：**AGENTS.md = 怎么构建与验证**；**DESIGN.md = 长什么样**；**docs/ai/contracts = 组件真实 API**。
> 本文件由 `rules/SKILL.md` 升级而来；`rules/SKILL.md` 保留为技能入口，规则以本文件为准。

## 1. 先读公开入口，不凭截图猜 API

1. `llms.txt` → `docs/ai/README.md`：检索、选型、组合、生成、验证的任务流程。
2. `docs/ai/index.json`：稳定 ID、来源 SHA、源码路径、契约链接、示例及验证状态。`docs/ai/CATALOG.md` 是同源人读目录。
3. `docs/ai/selection-index.json`：按场合 / 语气 / 视觉重量 / 不适用场景选组件，不要只看 API。
4. `docs/ai/contracts/*.json`：逐平台真实 API、默认值、事件、状态、tokens、组合限制和效果清理。React / Vue 接口分别读取；不要虚构包名、props 或插槽。
5. `docs/ai/verification.json`：区分手写样例、AI 按公开资料生成、实际页面与尚未验证环境。schema 通过不是效果复现通过。
6. `DESIGN.md`：视觉规范。frontmatter 与令牌表由 `scripts/build-design-md.mjs` 生成，**不要手改生成区块**。

## 2. 真相源与路径

- 令牌原语 `tokens/base.json`、主题 `tokens/themes/*.json`；`tokens/compatibility.css` 保留现有运行时兼容规则。由 `node scripts/build-tokens.mjs` 生成 `tokens/dist/`，不手改生成物。
- `DESIGN.md` 的 frontmatter 与令牌表由 `node scripts/build-design-md.mjs` 从同一份 tokens 生成；`--check` 校验是否过期。
- 实际组件源码、共享 CSS、`components/registry.json` 与 `docs/manifest.json`；登记不能替代平台实现和测试。
- 动效元数据 `showcase/src/motion-catalog.js`（已评审、指纹锁定）与 `showcase/src/motion-extra.js`（新增动效）与实际 CSS/React 实现同源；未补完整契约的条目保持 `metadata-only`。
- React 示例来自 `showcase/src/core-examples.jsx`；Vue 来自 `showcase/src/vue/examples/*.vue`。复制到新目录必须重算导入路径。
- 风格研究在 `styles/` 与 `research/`；旧阶段勾选、旧 API 描述不覆盖当前源码和证据。

## 3. 设计与实现约束

- 当前视觉采用参考站驱动的 Product Studio，旧 editorial-monocle 不再是约束。保留自研 tokens，不引入 CSS 框架；兼容主题 slug editorial / dark-console 分别使用 Studio 浅/深配方。1px 边界、焦点轮廓、44px 设计触点等结构/可用性常量应说明用途。
- 标题与正文统一系统无衬线，层级以少量字级、表面和间距区分。五核心共享圆角/状态配方；旧非核心配方仅作历史，不把 12px 全大写机械套到控件。
- 颜色、边界和状态必须在实际主题/背板复核。44px 是本库设计目标，不把它写成所有 WCAG AA 场景的强制值。
- 业务状态归属清楚；原生事件与框架事件不可混用。Switch 受控值由父级更新，reset 不伪造 change；Modal 关闭请求需调用方更新 open；Vue Tabs panel 是文本，不是 ReactNode 或虚构插槽。
- 动效优先 transform/opacity，但现有边框、颜色、backdrop-filter 和 WebGL 效果不是「仅这两种属性」。采用时写清触发、清理、动态参数、reduced-motion、性能和静态降级。
- 主题反色文字/背景须即时一致；不要让透明入场遮住已获焦点的对话框，也不要让独立下划线动画滞后于 Tabs 选中状态。
- WebGL 玻璃使用合成纹理，不是任意 DOM 背景采样。未运行的 GPU、触控、读屏或 Flutter 不得宣称通过。
- 当前 `motion` 依赖不意味着存在 `motion-v`；Vue 效果按真实 CSS 或已有适配使用，不机械翻译 React 示例。
- 组件 CSS 只能引用 `tokens/dist/wineryui.css` 中已存在的 `--winery-*`；组件局部变量用 `--wui-<组件>-<用途>` 并在同一文件内定义；不写死颜色、像素、圆角、阴影与字体。
- **同心圆角**：嵌套圆角遵循 `R_inner = max(2px, R_outer - pad)`（`--winery-radius-nested` / `--winery-radius-nested-card`）；不强制 `corner-shape: superellipse()`，保证三端与多浏览器一致。
- **玻璃边界**：`backdrop-filter` 与玻璃配方只用于浮层及登记演示；普通布局面板、表单、表格与数据卡片用不透明 `--winery-surface`，不支持模糊或 `prefers-reduced-transparency` 时退回实色。
- **三档密度**：`data-winery-density="compact|spacious"` 只覆盖 `--winery-layout-density-scale` 等四个密度变量；同页只用一种密度，存量组件不强行套密度变量。
- **反 slop 微文案**：禁标题上堆全大写眉题或 `01 ·` 编号；禁解释性废话副标题；错误写「发生了什么 + 为什么 + 怎么修」；按钮用具体「动词 + 对象」，区分 Delete/Remove、Cancel/Close。

## 4. 增改与验证

新增组件或配方需同时有真实源码、必要样式、来源登记、同源示例、平台契约与可证伪验证。既有未复核条目不因进入目录而自动升级。

先复核契约来源，再运行 `node scripts/build-ai-index.mjs`；`--check` 校验公开资料和来源未漂移。根目录执行测试和构建；真实页面核验排印、间距、操作框、状态、焦点、主题和溢出，单列尺寸/输入/减少动态等环境证据。

新主题需要令牌生成、组件状态和环境复验；不承诺「改 JSON 后所有组件零适配」。所有结论区分实现、编译、行为、视觉与 AI 生成复现，不提供虚假全量完成率。

## 5. 契约与指纹门禁

- 每条契约 entry 的 `sourceFiles` 必须出现在同一 bundle 的 `reviewedSourceHashes` 里；源码改动会让 `build-ai-index` 失败。
- 源码变了要**先审阅差异再更新指纹**，不要为了变绿盲改 SHA。
- 新增组件的契约放独立 bundle（`docs/ai/contracts/batch-*.json`），不要改已评审的 bundle；bundle 的 `platform` 只能是 `react` / `vue` / `effects` / `other-platforms`。
- 契约内容必须逐字段来自真实源码：props 的 name/type/default、events 签名、状态契约、tokens 列表都不得编造。

## 6. 命令

```sh
npm ci
node scripts/build-tokens.mjs              # tokens → tokens/dist
node scripts/build-design-md.mjs            # tokens → DESIGN.md frontmatter 与令牌表
node scripts/build-design-md.mjs --check    # 校验 DESIGN.md 是否过期
node scripts/check-design-md.mjs            # 离线结构校验（frontmatter 键、章节顺序、令牌引用存在性）
node scripts/audit-design-rules.mjs            # 12 条设计规则离线审计（几何 / 玻璃 / 密度 / 微文案）
npx @google/design.md lint DESIGN.md        # 可选：官方 linter（需要网络）
node scripts/build-docs-manifest.mjs        # registry + 源码 → docs/manifest.json（同时回写 registry 的 meta.ai）
node scripts/build-ai-index.mjs             # 契约 + 源码 → docs/ai/*
node scripts/build-ai-index.mjs --check
npm test
npm run build
npm run preview
```

## 7. 不要做的事

- 不引入 CSS 框架或第三方 UI 库；不新增 npm 依赖而不说明用途。
- 不宣称未运行的端与环境通过；不把「目录里存在」当成「已验证」。
- 不宣称存在 `wineryui-react` / `wineryui-vue` 等 npm 包（当前是仓库源码分发）。
- 不把 12px 全大写标签机械套到控件上；不把 44px 写成所有场景的强制值。
