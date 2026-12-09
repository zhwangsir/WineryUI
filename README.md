# WineryUI

属于自己的个人 UI 组件库与前端风格库。不针对某个项目，服务于所有 Winery 系作品与日常前端。

**核心主张：风格 = 令牌 + 规则 + 配方，全部机器可读，人和 AI 照着做就不漂移。**

## 架构（五层）

```
WineryUI/
├── tokens/            # 第1层 设计令牌：单一真相源，框架无关
│   ├── base/          #   原语令牌（色板/字阶/间距/圆角/阴影/动效）→ base.json
│   ├── themes/        #   风格包 = 语义映射 + 组件配方 + 规则（每目录一个风格）
│   └── dist/          #   构建产物：CSS 变量 / Tailwind v4 主题 / 解析后 JSON
├── styles/            # 第2层 风格包文档（人读的设计说明，含取材证据）
├── components/        # 第3层 组件（shadcn 式：源码进仓库，用时拷走再改）
│   ├── react/  vue/  flutter/  vanilla/   # 四生态移植
├── showcase/          # 第4层 演示站（组件×状态全渲染，视觉证据）
└── rules/             # 第5层 AI 规则（SKILL.md / cursorrules，喂给编码代理）
```

## 命令

```bash
node scripts/build-tokens.mjs   # 从 tokens/ 生成 dist/（CSS + Tailwind + JSON）
```

## 使用方式（目标项目）

1. 拷贝 `tokens/dist/wineryui.css`，在 `<html data-winery-theme="editorial">` 上挂主题；
2. 或拷贝 `tokens/dist/tailwind-theme.css` 进 Tailwind v4 项目，直接用 `bg-bg`、`text-accent` 等语义类；
3. 组件从 `components/<eco>/` 按需拷入项目（shadcn 模式）。

## 风格包

| slug | 名称 | 状态 | 取材 |
|---|---|---|---|
| editorial | 编辑杂志风 | v0.2 草案（组件配方 + 六档动效） | stylekit.top/zh/styles/editorial · style-atlas |
| dark-console | 暗色控制台 | v0.1.0（等宽展示面 · 明度阶梯 · 动效快一档） | style-atlas 暗色节奏 · SmartBuilder 指挥大屏 |

## 路线

- [x] 资料调研（style-atlas / stylekit / uiskills / designeer / fehub / skills 生态）
- [x] 仓库脚手架 + tokens 层 v0.1（base + editorial 主题 + 构建脚本）
- [x] 首个风格包：editorial v0.2（调研自主定方向，用户可低成本推翻换主题）
- [x] showcase 演示站 + rules 层（vite + react 演示站 · 组件全状态页 · 代理规则 SKILL.md）
- [x] 核心组件打样 11/10：Button / TextLink / SectionLabel / HairlineCard / TextField / Textarea / Checkbox / Switch / Badge / PullQuote / Divider（React 源码 + shadcn registry 登记）
- [x] 四生态移植 — React ✓ / Vue ✓（SFC，共享 components/css/）/ Vanilla ✓（纯 HTML + 共享 CSS，零 JS）/ Flutter ✓（源码级 12 个 Dart 文件；本机无 SDK，编译验证待补）
- [x] 第二风格包：dark-console v0.1.0 — tokens/themes/dark-console.json + styles/dark-console/STYLE.md；showcase 主题切换器（React/Vue 双挂载，localStorage 持久化，换 html data-winery-theme 即整页换肤
- [x] 组件总清单：research/COMPONENT-MASTER-LIST.md —— 四库并集 101 个规范名，六类+其他/重型组件（分类取自 antd 概览页实测标题），P0(四库全有)=52；生成器 research/build-master-list.mjs 可重跑
- [x] 第一批高频组件 10 个（数据录入/反馈优先）：Radio / Select / Tooltip / Modal / Message / Alert / Progress / Tabs / Skeleton / Empty —— 四件套 + registry + showcase）

## 进展

- 2026-12-09 · components/react 四组件 + components/registry.json + rules/SKILL.md + showcase 演示站；editorial 主题升 v0.2（motion.media 600ms emphasized）。构建：vite build ✓（37 modules）；页面渲染 OCR 目视 ✓（大写 0.2em 字距/衬线标题/发丝线卡片在位）。
- 2026-12-09 · 第二批 7 组件：TextField / Textarea / Checkbox / Switch / Badge / PullQuote / Divider —— 核心组件 11/10 达成；registry 11 items；showcase 增表单区/标签区/引文区。
- 2026-12-09 · Vue 移植层：11 个 SFC（components/vue/）；CSS 迁至生态无关的 components/css/ 共享层（React/Vue 同一份样式文件）；showcase 单页双挂载（React #root + Vue #vue-root），构建 67 modules ✓。
- 2026-12-09 · Vanilla + Flutter：showcase/vanilla.html 纯 HTML 页进 vite 多页构建（checkbox/switch 全靠原生 :checked，零 JS）；components/flutter/ = winery_theme.dart（token 镜像）+ 11 widget 源码级移植。四生态齐。
- 2026-12-09 · dark-console 风格包 v0.1.0 + 主题切换器：tokens/themes/dark-console.json（graphite.950 底 / 纸色发丝线 / wine.400 陈玫提亮 / mono 展示面 / 圆角 2–4px / 动效快一档）+ styles/dark-console/STYLE.md；showcase App.jsx 与 App.vue 各挂 ThemeSwitcher（documentElement 换 data-winery-theme + localStorage 持久化），切换器样式进 showcase.css 共享层。构建与 dump-dom 验证见提交。
- 2026-12-09 · 组件库调研：Element Plus 83 / Ant Design 72 / Arco Design 70 / TDesign 67（均为实测链接 grep）/ designeer 目录 109 库；研究文件 research/COMPONENT-LIBS-SURVEY.md + research/*.txt 清单。结论：定位坐实为组件库+设计库形态，registry 复制粘贴 = shadcn 模式被验证；差距清单 = 每组件文档页 / 库级设计哲学章 / Figma 资源导出 / 图标库 / 主题定制器 / CLI / MCP 服务。
- 2026-12-09 · 整体方案 PLAN.md：定位（组件库+设计库，差异化三件事）/ 现状盘点 / 调研结论 / 按来源的参考-学习清单（四大库各学各的强项 + designeer 学形态与基元）/ 差距三阶段路线（P0 组件总清单+第一批 8–10 组件，P1 文档+Figma+图标，P2 定制器+CLI+MCP）/ 执行机制 / 验收判据。
- 2026-12-09 · P0 第一批 10/10 收口：Radio/RadioGroup、Alert、Select、Progress、Skeleton、Tooltip、Modal、Message、Tabs、Empty —— 每个四件套（css 共享层 + react + vue + flutter）+ registry.json + showcase 双区演示；构建零警告，dump-dom 计数断言全过。组件总数 21/21（第一批 10 + 既有 11）。
- 2026-12-09 · P1 开工：Figma Variables 导出脚本（scripts/build-figma-tokens.mjs，W3C DTCG $value/$type，双主题 → tokens/dist/figma/）+ docs/philosophy.md 设计哲学章（五原则/编辑纪律/换肤不漂移证明/配方总纲/验收判据）。
- 2026-12-09 · P1 文档站：docs/manifest.json（21 组件元数据，props 签名源码核对，scripts/build-docs-manifest.mjs 可重跑）+ showcase 文档页 docs.html（live demo + props API 表 + 设计说明 + 用法片段，跟随主题切换）+ docs.css 全令牌驱动；vite 三入口构建。
- 2026-12-09 · P1 收口：Icon 细线图标集（16 枚，stroke=currentColor、方端点直角接合、纯 path 数据两生态共享）四件套 + registry + docs 画廊；manifest 22 组件。P1 四项全完成（文档页/哲学章/Figma 导出/图标库）。
- 2026-12-09 · P2(1/3) 主题定制器：theme.html 令牌面板（5 颜色 + 1 文本 + 5 数值滑杆，覆盖层写 documentElement style，localStorage 持久化，JSON 导出/复制）+ 实时预览区；vite 四入口。P2 验收（定制器/CLI/MCP 至少一项端到端）已满足。
- 2026-12-09 · 独立网站 site/：纯静态零 JS 单页（架构/调研/风格包作用域换肤/22 组件活体网格/哲学/路线），组件区由 docs/manifest.json 数据驱动生成，样式引用 components/css 共享层；file:// 直开可用。
- 2026-12-09 · P0.1 组件总清单：build-master-list.mjs 生成 COMPONENT-MASTER-LIST.md——四库并集 101（EP83/AN72/AR70/TD67 规范名去重），antd 概览页 8 类标题实测分类（通用6/布局11/导航10/数据录入29/数据展示26/反馈15/其他4），P0 四库全有 52 个，未归类 0；别名归并（dialog→modal、radio-group→radio、-v 虚拟列系→基名）。
- 2026-12-09 · 成品组件库网站收口：动效库页（motion.html，六档令牌卡片+缓动曲线SVG+微动效画廊6件）+ 多生态页（ecosystem.html，React/Vue/Vanilla三栏代码对比+活体渲染+Flutter代码）+ 首页组件总览网格（22组件×6分类）+ 全站导航链接；vite六入口构建零警告；headless Chrome dump-dom 三页渲染断言全过。
