# WineryUI 承接提示词

> 仓库：/Volumes/NAS/WineryUI（NAS SMB 挂载，I/O 极慢）
> 技术栈：React 19.3.1 + Vue 3.5.47 + 共享 CSS + Vite 6.4.6 + Vitest 3.2.7
> 预览端口：5199（vite preview --strictPort）

---

## 一、项目定位

WineryUI 是个人 UI 组件库与前端风格库：tokens · components · showcase · rules。
三端齐全（React + Vue + CSS），88 个组件，5 套主题，不引入任何 CSS 框架或第三方 UI 库。

## 二、当前完成状态

### 四批组件 + 收尾（全部完成）

| 批次 | 内容 | 测试 |
|---|---|---|
| D 契约与规范层 | build-ai-index 动态发现、DESIGN.md 生成、AGENTS.md、check-design-md、selection-index、evals、component-tokens、A2UI 适配层 | 27→30 项 |
| A 布局与时间 | space / grid / time-picker / calendar / tree-select / popconfirm | 52 项 |
| B1 对话基线 | conversation / chat-message / composer / streaming-text / code-block / message-actions | 26 项 |
| B2 Agent 层 | thinking-block / tool-call-card / citation-list / model-selector / agent-timeline / approval-card | 33 项 |
| C 动效板块 | 7 条 fx-* 动效（scroll-reveal / number-ticker / marquee / layout-transition / spring-easing / svg-draw / split-text） | 8 项 |
| D 布局基元 | Row / Column flex 基元（三端 + 契约 + A2UI 映射） | 31 项 |

### 老组件契约复核 E1–E4（全部完成；全库 88/88 contract-reviewed）

| 批次 | 范围 | 测试 |
|---|---|---|
| E1 | 12 个高频表单与浮层组件 | 69 项（batch-e1a 39 + e1b 30） |
| E2 | 14 个基础展示与反馈组件 | 72 项（batch-e2a 36 + e2b 36） |
| E3 | 16 个导航与数据展示组件 | 74 项 |
| E4 | 17 个复杂交互组件 | 96 项 |

- 新增契约包 `batch-e1a/e1b/e2a/e2b/e3a/e3b/e4a/e4b-{react,vue}.json`，选型索引 `legacy-awaiting-contract` 清零。
- 源码问题记录在 `research/LEGACY-CONTRACT-AUDIT-E1..E4.md`；2026-12-26 已修复第一批 P0（Input onKeyDown、Checkbox onChange/disabled/size/indeterminate、React/Vue Select disabled 与 Vue id/焦点、React Tooltip 事件/ARIA/Escape/placement、React/Vue Progress 边界/ARIA/透传）、第二批 E1/E2 高优先级缺陷（Alert/Textarea/Rate/Radio/RadioGroup/Dropdown；Avatar/Tag/Card/Divider/Badge/Empty/Skeleton/Spin/Message/Toast/Notification/Progress）与第三批 E3/E4 高优先级缺陷（TextLink/SectionLabel/HairlineCard/PullQuote、Vue Descriptions、AutoComplete/Typography/Statistic/Segmented/Watermark/Transfer；Tree/Form/Pagination/Drawer/Breadcrumb、Steps/Anchor/Upload/Affix/ColorPicker），其余 E1/E2/E3/E4 P2 与遗留项仍按审计记录追踪。

### 图表层（新增，4 组件三端）

| 组件 | 用途 | 测试 |
|---|---|---|
| Sparkline | 迷你趋势 | 13 项 |
| LineChart | 多系列折线 / 面积 | 27 项 |
| BarChart | 纵向 / 横向柱状 | 23 项 |
| DonutChart | 环形占比 | 23 项 |

- 零依赖 SVG，共享 `components/chart-utils.js`；契约 `batch-charts-{a,b}-{react,vue}.json`；测试 `tests/batch-charts-a.test.jsx`（40）与 `tests/batch-charts-b.test.jsx`（46）。
- 新分类「数据可视化」接入 `components/registry.json`（88）、`docs/manifest.json`、`selection-index.json`、`selection-seeds.json`（8 个分类兜底 + 88 条 override）与 `showcase/src/Docs.jsx` 示例。
- 行为边界与未验证项记录在 `research/CHART-LAYER-20261221.md`。

### MCP 与设计规则门禁（已完成）

- `mcp/` 零依赖只读 stdio 服务端：10 个工具、5 个资源，双代协议兼容，`npm run mcp` 启动，`tests/mcp-server.test.js` 41 项。
- Tone UI 五项机制（同心圆角、Overlay-Only Glass、三档密度、反 slop 微文案 + `no-slop-copy` 评分器、`audit-design-rules.mjs` WUI-001–012）接入 `npm run check`。
- `docs/ai/start.md` L0 速查卡已接入 `llms.txt`、`docs/ai/README.md` 与 MCP 资源。

### 三项自主决策（全部完成）

1. **validate-tokens.js 重写为真门禁**：ESM、登记制（72 组保留理由）、接入 npm check、15 项测试
2. **C 批 7 条动效接入 /motion.html**：第 05 节，浏览器实测全部工作
3. **Row / Column 并入**：注册表已并入（当前 88）、A2UI 从 unsupported 改为映射、30 项测试

### 验证结果

- 全量测试：1157/1157 通过（49 个文件，vitest 1124.72s，2026-12-26，第三阶段 E3/E4 修复与元数据同步后；含新增 `tests/batch-phase3-e3-e4-regression.test.jsx` 18 项）
- 分步验收（2026-12-21 基线，2026-12-24 修复后复跑，2026-12-26 第一阶段 P0、第二阶段 E1/E2 与第三阶段 E3/E4 修复后全量复跑）：全量测试 + 静态门禁（AI 索引 / 选型索引 / DESIGN.md / 规则审计 / 组件令牌 / 令牌门禁 / evals）+ 生产构建与产物校验全部通过；因 NAS SMB 慢与单次命令时限，未在单次 `npm run check` 会话内完成。本轮证据记录在 `research/validation/p0-contract-fixes-20261226.json`、`research/validation/phase2-contract-fixes-20261226.json` 与 `research/validation/phase3-contract-fixes-20261226.json`
- 原子构建：Vite 663 modules / 51.12s，13 入口页 / 271 本地资源引用，产物校验通过；`showcase/dist` 已替换（2026-12-26 第三阶段，旧 `.dist-prev` 已清理）
- evals：198 条契约 0 error / 0 warning；离线规则审计 12 条 0 未通过；令牌门禁通过（185 处历史登记不变）；组件令牌元数据 alert/divider/skeleton 已随 CSS 重建
- 浏览器复验：动效页第 05 节七条全部工作，0 控制台错误；Tone UI 密度/圆角/玻璃在默认/compact/spacious 实测计算样式正确、0 控制台错误（2026-12-16）；图表层 4 项视觉回归问题（窄屏轴文字过小、LineChart 右端提示框越界、BarChart 横向提示框压柱端、DonutChart 提示框遮中心/越界）已修复，并经 1280/390/320 真实 Chromium 复验通过（2026-12-24、2026-12-26），0 控制台错误、0 失败请求，详见 `research/CHART-LAYER-20261221.md` 第 7 节。2026-12-26 第一阶段 P0、第二阶段 E1/E2 与第三阶段 E3/E4 修复仅做 jsdom 行为测试、静态门禁与构建验证，未做真实浏览器/读屏/触屏复验

## 三、文件清单

### 根目录
\`\`\`
AGENTS.md          构建与验证规则（怎么构建）
DESIGN.md          视觉规范（长什么样），frontmatter 由 tokens 生成
README.md          项目说明
package.json       依赖与脚本
vite.config.js     Vite 配置（13 个入口页）
vitest.config.js    Vitest 配置（fileParallelism: false，NAS I/O 约束）
llms.txt           AI 消费入口
\`\`\`

### components/（88 个组件 × 3 端）
\`\`\`
react/   88 个 .jsx
css/     88 个 .css（+ text-field-extra.css）
vue/    105 个 .vue（含子组件：breadcrumb-item、layout-content 等）
\`\`\`

### docs/ai/（AI 消费契约）
\`\`\`
contracts/   33 个 JSON（react-core、vue-core、batch-a/b1/b2/c/d/e1a–e4b/charts-a/b、effects、other-platforms）
a2ui/        adapters.mjs、functions.mjs、catalog.json、README.md
evals/       5 个评分器（含 no-slop-copy）
examples/    示例
index.json   88 组件 / 31 动效 / 31 配方
selection-index.json   88 项选型索引（88 项 contract-reviewed）
selection-seeds.json   88 条 override + 8 个分类兜底
verification.json      验证状态
\`\`\`

### tests/（49 个文件，1157 项）
\`\`\`
validate-tokens.test.js      15 项（门禁行为）
a2ui.test.js                 30 项
batch-a-layout-time.test.jsx 52 项
batch-b1-chat.test.jsx       26 项
batch-b2-agent.test.jsx      33 项
batch-c-motion.test.js       8 项
batch-d-layout.test.jsx      31 项
batch-charts-a.test.jsx      40 项
batch-charts-b.test.jsx      46 项
batch-phase3-e3-e4-regression.test.jsx 18 项
ai-index.test.js             8 项
design-system.test.js        7 项
... 其余 37 个文件
\`\`\`

### scripts/（15 个）
\`\`\`
build-ai-index.mjs          契约 + 源码 → docs/ai/*
build-design-md.mjs         tokens → DESIGN.md frontmatter
check-design-md.mjs         DESIGN.md 离线结构校验
build-selection-index.mjs   选型索引
build-component-tokens.mjs  组件令牌派生
build-docs-manifest.mjs     registry + 源码 → docs/manifest.json
build-site.mjs              原子构建（.dist-next → showcase/dist）
build-tokens.mjs            tokens → tokens/dist
validate-tokens.js          组件令牌门禁（登记制）
validate-tokens.allowlist.json  存量 185 处 / 72 组登记
audit-design-rules.mjs      12 条设计规则离线审计（WUI-001–012）
run-evals.mjs               5 个评分器
verify-dist.mjs             产物校验
ai-public-assets.mjs        AI 公开资源镜像
build-changelog-feed.mjs    变更日志 RSS
build-figma-tokens.mjs      Figma 令牌
\`\`\`

### tokens/
\`\`\`
base.json          令牌原语
themes/            5 套主题（editorial、dark-console、cool-blue、minimal-mono、warm-amber）
dist/              生成物：wineryui.css、semantic.*.json、figma/
components/        88 个组件令牌 JSON
compatibility.css  运行时兼容规则
\`\`\`

### showcase/（13 个入口页）
\`\`\`
index.html    首页
docs.html     组件文档
motion.html   动效库（含第 05 节进阶动效）
theme.html    主题定制器
ecosystem.html 多生态
ai.html       AI 消费
ai-react.html / ai-vue.html
playground.html / guide.html / changelog.html / vanilla.html / vue.html
\`\`\`

### research/（28 项）
\`\`\`
A2UI-CATALOG-MAPPING.md      A2UI 映射文档（已更新）
CHART-LAYER-20261221.md      图表层组件记录
LEGACY-CONTRACT-AUDIT-E1..E4.md  老组件契约复核记录
COMPONENT-MASTER-LIST.md     组件总清单
GAP-MATRIX.md                差距矩阵
batch-a/b/c/d/               各批次 registry 片段
validation/                  历史验证快照
\`\`\`

## 四、关键约束

1. **NAS I/O 极慢**：禁止全仓库 grep -r / find；用 tools.grep / tools.glob / node 脚本
2. **指纹门禁纪律**：源码变了要先审阅差异再更新指纹，不为了变绿盲改 SHA
3. **组件 CSS 只用 tokens/dist/wineryui.css 中已存在的 --winery-***；局部变量 --wui-<组件>-<用途> 同文件定义
4. **class 命名**：wui-<组件> / wui-<组件>__<部件> / wui-<组件>--<变体>
5. **vitest fileParallelism: false**：NAS 并发 I/O 会堵死主线程，worker RPC 超时
6. **不引入 CSS 框架或第三方 UI 库**
7. **不宣称未运行的端与环境通过**

## 五、常用命令

\`\`\`sh
npm test                                    # 全量测试（49 个文件 / 1157 项）
npm run check                               # test + 门禁 + 构建
npm run build                               # 原子构建
npm run preview                             # 5199 预览
node scripts/validate-tokens.js             # 组件令牌门禁
node scripts/build-ai-index.mjs --check     # AI 索引校验
node scripts/build-design-md.mjs --check    # DESIGN.md 校验
node scripts/build-selection-index.mjs --check  # 选型索引校验
\`\`\`

## 六、待办 / 未验证

- 图表层仅有 4 个基础组件（Sparkline / LineChart / BarChart / DonutChart），雷达、热力、树图等未建；4 项视觉回归问题已修复并复验（见 CHART-LAYER 第 7 节）；虚拟滚动、富文本、拖拽看板等复杂交互组件未建
- 注册表 `meta.ai.status` 与 `docs/manifest.json` 的 `reviewStatus` 已统一为 `contract-reviewed`（88/88）；manifest API/事件/设计变量改为读取当前 React 契约，旧版 JSX 用法保留为迁移参考（`entrySource: legacy` 17 项、`generated-from-source` 66 项）
- 存量 185 处硬编码未改（改它们会动视觉，需新增令牌并重跑主题复验）；存量组件多数未接 `--winery-layout-density-*`
- MCP 未做真实客户端端到端实测；读屏、触屏、Flutter 与多尺寸视觉回归覆盖有限
- 已提交并推送 GitHub 公开仓库 `zhwangsir/WineryUI`（`main`）；图表修复基线提交 `ece2008`，第一阶段与第二阶段收口提交 `46e3408`、`6e623e3`，第三阶段 E3/E4 修复随本次提交同步；工作区干净

## 七、接手后第一步

1. 读 AGENTS.md（构建与验证规则）
2. 读 DESIGN.md（视觉规范）
3. 跑 npm run check 确认基线
4. 如需新增组件：读 docs/ai/contracts/ 对应契约包，再读 components/ 源码
5. 如需修改动效：读 showcase/src/motion-extra.js 与 motion-extra.css
6. 如需修改 A2UI：读 docs/ai/a2ui/adapters.mjs 与 catalog.json
