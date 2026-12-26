---
name: wineryui
description: WineryUI AI优先跨平台设计与实现规则。选组件、效果和组合时，先查来源绑定的契约与平台验证状态，再生成和实跑。
---

# WineryUI：给编码代理的使用规则

> 完整规则已升级到仓库根目录 `AGENTS.md`（含命令、契约指纹门禁与 DESIGN.md 生成约定）；本文件保留为技能入口，规则以 `AGENTS.md` 为准。

## 先读公开入口，不凭截图猜API

1. `llms.txt` → `docs/ai/README.md`：检索、选型、组合、生成、验证的任务流程。
2. `docs/ai/index.json`：稳定ID、来源SHA、源码路径、契约链接、示例及验证状态。`docs/ai/CATALOG.md` 是同源人读目录。
3. `docs/ai/contracts/`：逐平台真实API/default/events、状态、tokens、组合限制和效果清理。React/Vue接口分别读取；不要虚构包名、props或插槽。
4. `docs/ai/verification.json`：区分手写样例、AI按公开资料生成、实际页面与尚未验证环境。schema通过不是效果复现通过。

## 真相源与路径

- 令牌原语 `tokens/base.json`、主题 `tokens/themes/*.json`；`tokens/compatibility.css` 保留现有运行时兼容规则。由 `node scripts/build-tokens.mjs` 生成 `tokens/dist/`，不手改生成物。
- 实际组件源码、共享CSS、`components/registry.json` 与 `docs/manifest.json`；登记不能替代平台实现和测试。
- 动效元数据 `showcase/src/motion-catalog.js` 与实际CSS/React实现同源；未补完整契约的条目保持metadata-only。
- React 15份示例来自 `showcase/src/core-examples.jsx`；Vue来自 `showcase/src/vue/examples/*.vue`。复制到新目录必须重算导入路径。
- 风格研究在 `styles/` 与 `research/`；旧阶段勾选、旧API描述不覆盖当前源码和证据。

## 设计与实现约束

- 当前视觉采用参考站驱动的 Product Studio，旧editorial-monocle不再是约束。保留自研 tokens，不引入 CSS 框架；兼容主题slug editorial/dark-console分别使用Studio浅/深配方。1px边界、焦点轮廓、44px设计触点等结构/可用性常量应说明用途。
- 标题与正文统一系统无衬线，层级以少量字级、表面和间距区分。五核心共享圆角/状态配方；旧非核心配方仅作历史，不把12px全大写机械套到控件。
- 颜色、边界和状态必须在实际主题/背板复核。44px是本库设计目标，不把它写成所有WCAG AA场景的强制值。
- 业务状态归属清楚；原生事件与框架事件不可混用。Switch受控值由父级更新，reset不伪造change；Modal关闭请求需调用方更新open；Vue Tabs panel是文本，不是ReactNode或虚构插槽。
- 动效优先transform/opacity，但现有边框、颜色、backdrop-filter和WebGL效果不是“仅这两种属性”。采用时写清触发、清理、动态参数、reduced-motion、性能和静态降级。
- 主题反色文字/背景须即时一致；不要让透明入场遮住已获焦点的对话框，也不要让独立下划线动画滞后于Tabs选中状态。
- WebGL玻璃使用合成纹理，不是任意DOM背景采样。未运行的GPU、触控、读屏或Flutter不得宣称通过。
- 当前 `motion` 依赖不意味着存在 `motion-v`；Vue效果按真实CSS或已有适配使用，不机械翻译React示例。

## 增改与验证

新增组件或配方需同时有真实源码、必要样式、来源登记、同源示例、平台契约与可证伪验证。既有未复核条目不因进入目录而自动升级。

先复核契约来源，再运行 `node scripts/build-ai-index.mjs`；`--check` 校验公开资料和来源未漂移。根目录执行测试和构建；真实页面核验排印、间距、操作框、状态、焦点、主题和溢出，单列尺寸/输入/减少动态等环境证据。

新主题需要令牌生成、组件状态和环境复验；不承诺“改JSON后所有组件零适配”。所有结论区分实现、编译、行为、视觉与AI生成复现，不提供虚假全量完成率。
