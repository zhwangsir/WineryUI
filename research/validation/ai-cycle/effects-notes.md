# Effects：目录与有界契约（AI 优先阶段）

## 状态与执行边界

- 当前真实环境：Mac `client:1664:7627813140880690907`，目标 `/Volumes/NAS/WineryUI`。shell 默认 cwd 曾是聊天目录；所有 npm 命令均显式 `cd /Volumes/NAS/WineryUI`。
- 仅写 `showcase/src/Motion.jsx`、`showcase/src/motion-catalog.js`、`docs/ai/contracts/effects.json`、`tests/motion-catalog.test.js`、本记录。
- 保留先前未提交成果；未改 GlassWebGL2、shared CSS、配置/依赖、共用进展文件；未安装、commit/reset/stash/push，未运行全库/build/浏览器。
- 本轮完成源码目录、文案纠偏、五份完整有界契约、定向手写示例测试。**AI 生成后复现未运行、设备/真实 CSS/GPU 验证未运行**；不能把 schema 合法或 jsdom 挂载算作 AI 闭环。

## 单一目录接口

源文件：`showcase/src/motion-catalog.js`，ES module，不依赖 React、JSX、DOM 或浏览器。

主要导出：
- `MOTION_CATALOG`：24 个可 JSON 序列化对象，唯一库存。6 `tier` + 12 `micro` + 4 `glass` + 1 `webgl` + 1 `home`。
- `MOTION_BY_ID`：按稳定 id 建立的对象表；值保持与原数组相同的对象引用。
- `MOTION_TIERS` / `MICRO_DEMOS` / `GLASS_DEMOS`：只通过 `MOTION_CATALOG.filter` 派生，分别 6/12/4，不维护第二份列表。
- `EASING_CURVES`：原两条缓动曲线示意元数据，不计入24项 effects 库存。`standard` 与真正的 CSS `ease-out` 不再混称。

每项包含 `id`、`kind`、`name`/`label`、`sourceFiles`、`selectors`、`trigger`、`tokens`、`properties`、`contract`。tier 另有 `durationToken` / `easingToken`；glass 另有 `className`。没有 render 函数、DOM 对象或模块依赖。

状态语义：
- `contract: {status: "complete", id: "…"}`：有 `effects.json` 对应 `entry.id` 的完整、有界、已审源码契约；**不等于 AI 复现通过**。
- `contract: {status: "metadata-only", reason: "…"}`：仅检索/导航元数据，没有完整契约，且明确不表示 AI 或视觉验收通过。
- 实算覆盖：8 条目录项命中 5 份契约，16 条 metadata-only。不是整个效果库全面通过。

页面只保留 `MICRO_RENDERERS` 的 id→React render 映射；测试校验其 key 与12个 micro id 严格相等。label/hint/顺序/筛选条件来自目录。保留原全部演示和两种 WebGL 示例，没有删除演示。

AI 索引生成器应直接 import `MOTION_CATALOG`；不要从本记录复制一份24项清单。四个 CSS Glass 变体都指向 `effects-css-glass`。

## 五份有界契约

| entry.id | 范围 / 最小已存示例 |
| --- | --- |
| effects-link-underline | 原生 `.wui-link` CSS 下划线；`Motion.jsx#LinkUnderlineExample` |
| effects-css-card-hover | CSS Hairline Card 边线、可选图片缩放；`Motion.jsx#CardHoverExample`（当前示例无图片） |
| effects-css-glass | CSS card/button/modal/nav 外观；`Motion.jsx#CssGlassPreview`，四变体共享契约 |
| effects-react-glass-webgl2 | React `GlassWebGL2` 原有 API 与生命周期；`Motion.jsx#WebGLGlassExample` |
| effects-home-motion | 首页轻量入场/卡片 hover/回顶；`App.jsx#default` 是最小现存可运行入口，仍为完整首页，不虚构独立动画组件 |

契约根 `platform="effects"`，符合 `docs/ai/contract-schema.json`。imports 指出真实路径、语法和 relativeTo；examples 指到实际编译与 jsdom 挂载的源导出。说明参数/API、原生透传边界、触发/目标、动态参数、退出/卸载、reduce、性能/兼容与静态/CSS降级。

重要边界：
- Link disabled 修饰类不是导航拦截；CSS Card 契约不包含 React wrapper 的额外 Motion 上浮。
- CSS Glass Modal 没有焦点陷阱/Escape/模态语义，Nav 是 sticky，不是 fixed。画廊 wrapper 把 modal/nav 改为内联预览。CSS Glass 不支持 blur 时只是忽略滤镜，现实现没有自动不透明 @supports 降级；需要消费者补充并验证对比。
- CSS Glass button 的 reduce 只禁用过渡，hover 的 -2px 终态仍即时生效，不能称无位移。
- WebGL 是主题背景色＋径向光晕的合成纹理，不是任意 DOM/文本/图片/视频采样。CSS backdrop-filter 才可能模糊背后实际内容。GPU 现场未验，之前长期 paused 的现场现象未宣称解决。
- 首页 Motion 固定 JavaScript 时长与 CSS 边线/opacity token 分开；不是全体六档 token 驱动。App 缺 JS/Motion 依赖不会自动恢复完整静态首页，契约不伪造该能力。

## 页面纠偏

- Button：即时反色，`transition:none`，不再写“160ms反色”。
- Switch：轨道与旋钮颜色即时切换，只有旋钮 transform 使用当前 feedback token。
- 六档重放用 `var(--winery-motion-…-duration/easing)`，展示值从页面根元素的当前 computed custom properties 获取；根 theme/style/class 变化会更新，卸载断开 MutationObserver。没有 token 时标记“未解析”，不以 editorial 数字冒充其他主题。
- 曲线示意与实际 token 覆盖分开；局部作用域额外覆盖可能不同于根元素展示值，重放仍按 CSS 继承求值。
- 删除“全部只动 transform/opacity”的绝对描述：left、边线、颜色、背景模糊都真实存在。
- “真实折射/实时折射背景”改为主题合成材料与明确 GPU 未验提示。

## 测试设计与真实结果

写测试前列出的独立缺陷：

| # | 输入轨迹 | 区分的错误实现 |
| --- | --- | --- |
| 1 | 挂载现有 Motion | Button/Switch 旧时长与任意背景折射/纯合成属性误述 |
| 2 | 单一目录→渲染→搜索→恢复 | 第二份漂移列表、遗漏演示、render id 接错 |
| 3 | 设置/改变当前 token→重放→卸载 | 固定 editorial 值、未响应变更、observer 泄漏 |
| 4 | 完整契约→导入实际示例并挂载 | 虚构导出/API、遗漏生命周期/降级或错误 AI 通过标记 |
| 5 | 目录/契约引用→源码 SHA-256 | 文档绑定失效而未复审 |

**Tracer 的真实 RED→GREEN**：
- RED 命令：`cd /Volumes/NAS/WineryUI && npm test -- --no-cache tests/motion-catalog.test.js -t 'replaces stale'`
- 原始页面：1 failed / exit 1。`queryByText('反色 · 160ms ease-out')` 仍找到元素，`not.toBeInTheDocument` 失败。不是解析失败伪装的行为 RED。
- 修复后相同命令：1 passed / exit 0。
- 原始 Motion 副本和红绿日志保留于 `/tmp/winery-glass-s0000vwLlmFY/artifacts/ai-effects/`。

**扩展定向测试**：
- 命令：`cd /Volumes/NAS/WineryUI && npm test -- --no-cache tests/motion-catalog.test.js`
- Vitest 3.2.7：**1 文件、14 测试 passed，exit 0**。最终复跑61.54s，日志 `/tmp/winery-glass-s0000vwLlmFY/artifacts/ai-effects/final-targeted.log`；此前一次成功59.16s。
- 最终 `git diff --check` 通过；只运行此定向测试文件。
- 包含24项可序列化/路径/选择器/token、6/12/4完整展示与控件交互、目录对象变更传到页面、搜索、当前时长更新/重放和订阅清理、缺 token 处理、schema/覆盖分类、五个实际示例 import+jsdom挂载、API边界与18文件摘要检查。
- schema 检查函数只支持且覆盖当前 checked-in schema 使用的关键字；遇到新关键字直接失败，不伪装通用 JSON Schema 引擎。
- App 示例用减少动效环境，Motion 打印已开启 reduced-motion 的提示；未冒充正常 GPU/动画帧实际运行。
- 首次扩展收集曾因 jsdom 下 import.meta URL 非 file scheme 失败：0测试，属于 test fixture failure，不计RED。改为明确根命令的 `process.cwd()` 后14项通过。
- 仅 #1 有原始行为 RED 证据，其他独立守卫本轮为新增 GREEN；没有编造每条都做过独立变异 RED。

## 源码绑定与后续

`reviewedSourceHashes` 包含18个实际文件。已按集成方通知重读恢复后的 `tokens/dist/wineryui.css`，实算 SHA-256：
`fdea4513a275bdac2ef49406d939d1573767b8feff0e2535f598149b3384b06e`。

最终应由集成方在其他分区写入收敛后再跑同一测试。摘要变化是要求复审契约，不应无审查批量刷新hash。尤其 App、CSS、package、schema 后续改动会使旧绑定失效。

后续仍需独立 AI 消费契约后生成/运行最小例的闭环；以及真实浏览器 CSS 焦点/hover、主题视觉、reduce动态行为、Glass性能/兼容、GPU编译和像素验证。本轮未运行这些，不套用历史144测试/635模块/10页作为本轮验收结果。

恢复：只在明确需要时逐文件恢复本分区成果。原 Motion 基线已单独备份；保留其他代理与用户未提交改动，不能用 reset/stash 回滚整树。
