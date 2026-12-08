# WineryUI 整体方案（PLAN.md）

> 2026-12-09 · 定位修正后总纲 · 基线 commit d4818a1 · 仓库 C:\workflow\WineryUI（git main）

## 0. 一句话定位

WineryUI = 一套**组件库 + 设计库**形态的自有前端风格：五层架构（tokens / styles / components / showcase / rules），四生态薄移植（React / Vue / Flutter / vanilla），多风格包换肤，shadcn 式 registry 复制粘贴。

**差异化**（四大库都没有的三件事，全部已落地）：四生态移植层 · 多风格包（editorial / dark-console）· token 单一真源——换风格只换 tokens 一层，组件零改动。

## 1. 现状盘点（截至 d4818a1，全部有构建/取证证据）

| 层 | 内容 | 状态 |
|---|---|---|
| tokens | base.json 原语（色板/字阶/间距/圆角/阴影/动效）+ editorial v0.2 + dark-console v0.1；build-tokens.mjs → dist/wineryui.css（[data-winery-theme] 每主题一块）+ tailwind-theme.css + semantic.*.json | ✓ |
| styles | styles/editorial/STYLE.md · styles/dark-console/STYLE.md（色彩表/字体/间距/动效/换肤验证） | ✓ |
| components | 11 组件：Button / TextLink / SectionLabel / HairlineCard / TextField / Textarea / Checkbox / Switch / Badge / PullQuote / Divider；每个四件套 = css 共享层 + react + vue SFC + flutter；registry.json 11 items | ✓ |
| showcase | vite 双挂载演示站（React #root + Vue #vue-root）+ vanilla.html 零 JS 页 + 主题切换器（localStorage 持久化） | ✓ |
| rules | rules/SKILL.md 代理规则（配方约束 + do/dont） | ✓ |
| research | 五站调研：COMPONENT-LIBS-SURVEY.md + 6 份提取清单 | ✓ |

提交链：1e28e7e → 3f55078 → c4b39bf → cb59963 → 803c988 → d8bd6ce → d3ebf35 → d4818a1（8 commits，树干净）。

## 2. 调研结论（实测 grep 链接，非宣称）

| 库 | 组件页数 | 证据源 |
|---|---|---|
| Element Plus | 83 | /zh-CN/component/* |
| Ant Design | 72 | components/*-cn |
| Arco Design | 70 | components/* |
| TDesign | 67 | /vue/overview ./components/* |
| designeer 目录 | 109 库 | aria-label「快速预览：X」 |

分类学（antd 页头实测）：**通用 / 布局 / 导航 / 数据录入 / 数据展示 / 反馈** 六类。

三结论：① 定位坐实为组件库+设计库形态（四库各 60–80 组件，我们 11）；② registry 复制粘贴 = shadcn 模式被 designeer 目录验证；③ 差距 = 文档页 / 设计哲学章 / Figma 资源 / 图标库 / 主题定制器 / CLI / MCP。

## 3. 参考什么 · 学习什么（按来源）

### 3.1 四大组件库——各学各的强项

| 库 | 学什么 | 深钻页面（通道 = headless Chrome dump-dom） |
|---|---|---|
| **Ant Design** | ① 六类分类法 → 组件总清单骨架；② 设计哲学章写法；③ CLI + 官方 MCP 服务形态；④ token 管线 | ant.design/docs/spec/introduce-cn；任一组件页的「demo + API 表 + 设计说明」结构 |
| **Element Plus** | ① 组件概览页「一卡一组件」信息密度；② 高级组件命名法（table-v 虚拟列系、input-otp、splitter）；③ VitePress 文档站三段结构（指南/组件/资源） | element-plus.org/zh-CN/component/overview；任选 3 个组件页 |
| **TDesign** | ① Vue/React 双路由同文档模式（与我们四生态同精神）；② icons-view 图标画廊页；③ Figma 资源入口设计；④ 输入装饰模式（range-input / tag-input / input-adornment） | tdesign.tencent.com/vue/overview；/vue/components/icon；figma 资源链接 |
| **Arco Design** | ① 设计原则 philosophy 章；② 设计资源包构成（Figma Web/Mobile + Sketch + 即时设计）；③ 组件库 → ArcoPro 模板的外延路径 | arco.design/docs/spec/philosophy；设计资源页 |

### 3.2 designeer 目录（109 库）——学形态与基元

- **shadcn/ui**：复制进代码库而非依赖安装（我们 registry.json 已同型）。
- **Base UI / Radix / Headless UI**：无样式基元 + 可访问性优先——WineryUI 组件后续加 a11y（焦点管理/aria）时学。
- **Motion Primitives / Animate UI / Butter Nav**：动效与组件分层——对齐我们六档 motion token 的用法。
- **21st.dev**：组件灵感市场——后续找新组件配方时查。

### 3.3 已吸收的风格源（回顾，防再调研）

- **stylekit**：风格 = 令牌 + 配方 + 约束 + 提示词，三形态（registry / Agent Skill / MCP）→ 已落地为风格包 JSON + STYLE.md + rules/SKILL.md。
- **style-atlas**：动效四档节奏（即时反馈 / 导航 / 容器展开 / 状态提示）→ 已落地为 motion 六档 token。

## 4. 差距 → 三阶段路线

### P0 · 组件总清单 + 第一批新增组件（本期）
1. **组件总清单**：六类 × 四库并集映射到 research/，每项标 WineryUI 优先级（P0 = 四库共有高频）。
2. **第一批新增 8–10 个**（数据录入 + 反馈优先）：Radio+RadioGroup / Select（下拉）/ Tooltip / Modal / Message / Alert / Progress / Tabs / Skeleton / Empty。
3. 每个新组件仍走**四件套**（css + react + vue + flutter）+ registry 登记 + showcase 分区 + 构建取证 + 提交。

### P1 · 文档与设计资源
1. 每组件文档页（demo + props API 表 + 设计说明）——学 antd/arco 组件页结构；showcase 扩展或独立文档站。
2. 库级设计哲学章——学 antd spec / arco philosophy，落在 docs/philosophy.md。
3. Figma Variables 导出脚本（tokens → Figma）——学 TDesign/Arco 资源入口。
4. 图标库：配套风格包的细线图标集——学 TDesign icons-view 组织方式。

### P2 · 工具与生态（远期）
1. 可视化主题定制器（token 面板实时换肤）——学四库 theme editor。
2. CLI（init / add 组件）——学 antd CLI + shadcn CLI。
3. MCP server（registry 对外）——学 antd 官方 MCP + stylekit MCP 形态。
4. 外延：charts、Pro 模板（学 ArcoPro）、hooks 库。

## 5. 执行机制（怎么学、怎么验）

- **学习通道**：headless Chrome --dump-dom（web_fetch / anysearch 配额耗尽时的主力）；各来源页面清单见 §3.1。
- **验证证据链**：build exit 0 → dump-dom grep 类名/文案 → OCR → computed 数值；多页逐页回读，新页旧页兼验。
- **批次纪律**：写入 → 构建 → DOM 取证 → 提交，一批一验。
- **单一真源**：组件零字面值（padding/gap 全走 calc(var(--winery-layout-base-unit)*n)），换肤只换 tokens 层。

## 6. 验收判据

- **P0**：research/ 出现组件总清单文件；第一批组件四件套齐全；registry 与 showcase 同步；构建 + dump-dom 取证通过；提交入库。
- **P1**：每个组件有文档页；Figma 导出脚本跑通有产物。
- **P2**：主题定制器 / CLI / MCP 至少一项端到端跑通。
