# 组件库与设计库调研：Element Plus / Ant Design / TDesign / Arco + designeer 目录

> 2026-12-09 · 通道：headless Chrome --dump-dom（web_fetch / anysearch 配额耗尽）· 转储在 /tmp/{el,ant,arco,de,td,tdvue}.html · 提取清单在 research/*.txt

## 一、组件数（实测 grep 链接，非宣称）

| 库 | 组件页数 | 证据源 | 特色组件（独有） |
|---|---|---|---|
| Element Plus | **83** | el.html `/zh-CN/component/*` | color-picker-panel、table-v / tree-v / select-v（虚拟列表系）、input-otp、input-tag、mention、splitter、tour、watermark、infinite-scroll |
| Ant Design | **72** | ant.html `components/*-cn` | app、flex、border-beam、config-provider、color-picker |
| Arco Design | **70** | arco.html `components/*` | comment、back-top |
| TDesign | **67** | tdvue.html `./components/*`（/vue/overview） | comment、qrcode、guide、range-input、tag-input、select-input、input-adornment |
| designeer 目录 | **109 个库** | de.html aria-label「快速预览：X」+ `/zh/tools/*` | 见下 |

分类学（页头实测）：Ant Design = 通用/布局/导航/数据录入/数据展示/反馈 六类；Arco = 通用/导航/布局/数据展示/反馈；Element 与 TDesign 概览页分组为客户端渲染未抓到标题，按六类惯例规划。

## 二、五站定位与站点结构

- **Element Plus**（element-plus.org）：基于 Vue 3 的桌面端组件库，「面向设计师和开发者」；站点三段 = 指南 / 组件 / 资源；VitePress 构建；多语言路由（zh-CN / en-US / es-ES）。
- **Ant Design**（ant.design）：「AI 友好的设计系统」；设计语言独立成章 docs/spec/introduce-cn；Ant Design Pro V6 = React 19 + antd 6 + utoo 构建（宣称快 42%）；有 **Ant Design CLI + 官方 MCP 服务**。
- **Arco Design**（arco.design）：字节企业级设计系统；设计资源 = **Figma Web/Mobile + Sketch + 即时设计组件库** + ArcoPro（中后台最佳实践）；设计原则 = docs/spec/philosophy。
- **TDesign**（tdesign.tencent.com）：腾讯企业级设计体系，口号「为设计师 & 开发者，打造工作美学」；**Vue / React 双路由**（/vue/、/react/）；资产含 icons-view（图标画廊页）、figma-logo 资源入口、tdesign-vue。
- **designeer 目录**（designeer.org/zh/components/component-libraries）：「109 个最佳 React UI 组件库（2026）」；分区 = React UI 组件库 / 布局 / 实用工具 / 开发工具 / 合集；每库一张「快速预览」卡。值得注意：**shadcn/ui（复制进代码库而非依赖安装）**、Base UI（Radix + MUI 团队的无样式基元）、Radix、Headless UI、HeroUI、Aceternity UI、cult-ui、daisyui、Flowbite、Preline UI、HyperUI、Motion Primitives、21st.dev、Animate UI、Butter Nav、NumberFlow、Evil Charts / Evil Buttons。

## 三、他们有、我们还没有（对照 WineryUI 现状 11 组件）

1. **每组件一个文档页**（demo + API 表 + 设计说明）——四库全有；WineryUI 现为 showcase 聚合页 + registry.json → 缺「一组件一页」。
2. **库级设计哲学页**（antd docs/spec、arco docs/spec/philosophy）——WineryUI 有风格包级 STYLE.md ✓，缺库级 philosophy 章。
3. **设计资源包**（Figma / Sketch / 即时设计）——WineryUI 有 token JSON + semantic 导出 ✓，可加 **Figma Variables 导出**。
4. **图标库**（tdesign icons-view 等）——WineryUI 无；可做与风格包配套的细线图标集。
5. **主题定制器**（theme editor / roller）——WineryUI 有双主题 + 切换器 ✓，缺可视化 token 编辑面板。
6. **CLI / 脚手架**（antd CLI）——WineryUI 有 build:tokens 脚本；可加 init/scaffold。
7. **官方 MCP 服务**（antd）——WineryUI registry.json 已机器可读，可加 MCP server（stylekit 亦有 MCP 形态，方向被双重验证）。
8. **生态外延**：charts、Pro 模板（ArcoPro / ProComponents）、hooks 库——WineryUI 暂无，远期候选。
9. **高级组件**（虚拟列表 table-v、virtual scroll）——按扩展计划补。

## 四、对 WineryUI 的含义

- **定位坐实**：组件库 + 设计库形态，四库各 60–80 组件；组件总清单应按「通用/布局/导航/数据录入/数据展示/反馈」六类对照四库并集规划。
- **registry 复制粘贴 = shadcn 模式**（designeer 目录在列）——形态方向被验证。
- **差异化**（四库都没有的）：四生态移植层（React/Vue/Flutter/vanilla）、多风格包（editorial / dark-console）、token 单一真源换肤零改组件。
- **建议下一步**：① 组件总清单（六类 × 四库并集，标 WineryUI 优先级）② 第一批新增 8–10 个高频组件（数据录入 + 反馈优先）③ 每组件文档页模式 ④ Figma Variables 导出脚本。

## 五、研究文件

- research/element-components.txt（83 项）· ant-components.txt（72）· arco-components.txt（70）· tdesign-components.txt（67）· designeer-tools.txt（109 slug）· designeer-names.txt（109 显示名）
