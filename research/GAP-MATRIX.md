# WineryUI 成品级差距矩阵

> 2026-12-12 · 四路外部调研（AI 原生 UI / 主流组件库 / 动效与设计资源 / 设计系统与 AI 消费规范）+ 本地实测
> 本文是「先明确问题 → 对标成品 → 找差距 → 决定用谁」的结论文档，供后续批次直接引用。
> 数字口径：§0 为本次亲自执行脚本实测；§2–§3 来自四份调研报告（均实际访问了官方文档 / GitHub API / 仓库原文）。

---

## 0. 实测基线（本次亲自核对）

| 项 | 实测值 | 证据 |
|---|---|---|
| 组件（registry） | 64 | `components/registry.json` items |
| React 源文件 | 64 个 `.jsx` | `components/react` |
| Vue 源文件 | 81 个 `.vue` | `components/vue` |
| 共享 CSS | 65 个 `.css` | `components/css` |
| 文档 manifest | 64 项 | `docs/manifest.json` |
| AI 索引条目 | 119 | `docs/ai/index.json` entries |
| 动效目录 / 配方 | 24 / 31 | `docs/ai/index.json` counts |
| 图标 | 16 枚 | `components/react/icon.jsx` ICON_PATHS |
| token 唯一变量 | **81**（全部有定义） | `tokens/dist/wineryui.css`，5 个主题块，出现 458 处 |
| token 组件级文件 | 2 / 64 | `tokens/components`（button.json、modal.json） |

**契约与文档状态**

- `docs/manifest.json` reviewStatus：`core-contract-reviewed` 5 / `legacy-awaiting-review` 17 / `generated-from-source` 42。
- `docs/ai/index.json` status：`contract-reviewed` 13 / `legacy-awaiting-contract` 59 / `metadata-only` 16 / `handwritten-same-source-example` 15 / `ai-generated-composition` 2 / `page-inventory-only` 14。
- 13 条 `contract-reviewed` 中**真正的基础组件只有 5 个**：Button / TextField / Switch / Modal / Tabs；其余是 Link underline、Card hover、Glass 系列、GlassWebGL2、Home motion。
- 24 条动效目录中**只有 5 条有完整契约**（link-underline / card-hover / glass / glass-webgl2 / home-motion），其余 19 条为 `metadata-only`。

### 0.1 数据更正（推翻此前口径，后续勿再引用旧值）

| 旧说法 | 实测 / 核实 | 说明 |
|---|---|---|
| 「407 个 `--winery-*`」 | **唯一 81 个**，出现 458 处 | 407 任何口径都复现不出；81 × 5 主题 ≈ 405，疑为旧构建的出现次数 |
| 「A2UI Basic Catalog 19 组件」 | **18 组件 + 14 函数** | 以 `catalogs/basic/v1/catalog.json` 原文为准，见 `research/A2UI-CATALOG-MAPPING.md` |
| 「31 条动效配方」 | 31 = 15 组件示例 + 2 AI 设置 + **14 页面配方** | 不是动效配方，动效目录是另外的 24 条 |
| 「文档 42/64 源码派生」 | 64 项**都有** props 表，但只有 5 项经契约评审 | 两个说法不矛盾：字段齐全 ≠ 内容已复核 |
| 「React 66/67 文件」 | 64 | 66/67 含非组件文件 |

### 0.2 一致性缺口（本次新发现）

1. **`DESIGN.md` 与实现完全脱节（P0）**：109 行，**0 处 `--winery-*`**，却引用 `--bg / --surface / --fg / --muted / --border / --accent` 六个在 `tokens/dist/wineryui.css` 中**不存在**的变量；方向仍写 `editorial-monocle`，而 `rules/SKILL.md` 已声明「当前视觉采用 Product Studio，旧 editorial-monocle 不再是约束」；正文混用越南语。它现在不是「缺 frontmatter」，而是**主动错误的第二真相源**。
2. **`PLAN.md` 现状盘点写「11 组件」**（实际 64），基线 commit d4818a1 已过期。
3. **registry 命名漂移**：item `text-link` 指向 `components/react/link.jsx`，而 `docs/ai/index.json` 用 `component.link`。
4. **CSS 孤儿**：`calendar.css` 无对应组件（Calendar 正是 P0 缺口，可直接复用）；`text-field-extra.css` 由 textarea 通过 registry 引用（不是孤儿）。
5. **Vue 多 17 个文件**：breadcrumb-item、descriptions-item、layout-content/footer/header/sider、list-item、menu-item、radio-group、range-picker、step、timeline-item、tree-node、typography-link/paragraph/text/title。其中**只有 `range-picker` 是真实功能差异**（React 把 range 合进 date-picker），其余都是 React 在父文件内实现的子部件——组件级三端齐全，文件级不是 1:1。

---

## 1. 当前问题清单

### P0 · 组件缺口（四库并集 111 项，我们覆盖 69 项，缺 42）

- **只缺 5 个 P0**：space、time-picker、tree-select、calendar、popconfirm。
- **P1 缺 2 个**：grid、config-provider。
- 其余 35 项为长尾（详见 `research/COMPONENT-MASTER-LIST.md`，该文件状态列已过期，需重刷）。

### P0 · 机制缺口（组件有了，但平台能力没有）

| 缺口 | 现状 | 后果 |
|---|---|---|
| 运行时主题 Provider | 只有 `[data-winery-theme]` 属性切换 | 无法在组件内局部换肤 / 嵌套主题 |
| i18n | 无 | 文案硬编码，无法多语言 |
| RTL | 无 | 无法镜像布局 |
| 命令面板 | 无 | 无全局检索/命令入口 |
| DataGrid / 虚拟滚动 | table 无虚拟滚动 | 大数据量直接卡死 |
| Splitter 分栏 | 无 | 布局能力缺口 |
| Tour 引导 | 无 | 新手引导无载体 |
| 图表 / 富文本 / 拖拽排序 | 无 / 无 / 弱 | 数据与内容场景缺件 |

### P0 · 规范层缺口（本次最严重）

- `DESIGN.md` 已与实现脱节（见 §0.2-1），且无 YAML frontmatter、无 Layout / Elevation / Shapes / Motion / Components / Do-Don't 章节。
- 仓库根目录**没有 `AGENTS.md`**；`rules/SKILL.md` 只有 40 行。
- token 层没有回归守卫：现有 `reviewedSourceHashes` 只管「源码没变」，**没人看守 token 漂移**。
- 契约里已有 `prohibited` 字段，但**没有任何评测在执行它**。

### P1 · 工程缺口

- 无 CLI（init / add 组件）、无 MCP server、无 CI。
- `tokens/dist/figma/` 无产物。
- Changelog 页面 `ENTRIES` 24 条 vs `CHANGELOG.md` 14 条，数据漂移。

---

## 2. 对标：16 个主流库 × 14 项能力

图例：● 有　○ 无　△ 仅基础/弱　? 未确认
缩写：BU=Base UI　HU=Headless UI　RA=React Aria/Spectrum　TW=Tailwind　BS=Bootstrap　daisy=daisyUI　Pptr=Puppertino

| 能力 | BU | Radix | shadcn | MUI | MUI-X | antd | Mantine | Chakra | Ark | HeroUI | Prime | HU | RA | TW | BS | daisy | Pptr | **WineryUI** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 数据网格/虚拟滚动 | ○ | ○ | ● | △ | ● | ● | △ | △ | ○ | △ | ● | ○ | ● | ○ | △ | △ | ○ | **△** |
| Tour 引导 | ○ | ○ | ○ | ○ | ○ | ● | ● | ● | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | **○** |
| 命令面板 | ○ | ○ | ● | ○ | ○ | ○ | ● | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | **○** |
| 图表 | ○ | ○ | ○ | ○ | ● | ○ | ● | ● | ○ | ? | ● | ○ | ? | ○ | ○ | ○ | ○ | **○** |
| 富文本编辑器 | ○ | ○ | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ● | ○ | ○ | ○ | ○ | ○ | ○ | **○** |
| TreeSelect | ○ | ○ | ○ | ○ | ● | ● | ● | ○ | ○ | ○ | ● | ○ | ○ | ○ | ○ | ○ | ○ | **△** |
| 拖拽排序 | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ● | ○ | ● | ○ | ○ | ○ | ○ | **△** |
| Splitter 分栏 | ○ | ○ | ● | ○ | ○ | ● | ● | ● | ● | ○ | ● | ○ | ○ | ○ | ○ | ○ | ○ | **○** |
| 运行时主题 Provider | △ | ○ | ○ | ● | ○ | ● | ● | ● | ○ | ● | ● | ○ | △ | ● | ● | ● | ? | **○** |
| i18n | ○ | ○ | ○ | ● | ○ | ● | ● | ● | ○ | ● | ○ | ○ | ● | ○ | ○ | ○ | ○ | **○** |
| RTL 方向 | ● | ○ | ● | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ○ | **○** |
| 独立 Calendar | ○ | ○ | ○ | ○ | ● | ● | ● | ○ | ○ | ● | ● | ○ | ● | ○ | ○ | ○ | ○ | **△** |
| Space/Flex/Grid | ○ | ○ | ○ | ○ | ○ | ● | ● | ● | ○ | △ | ○ | ○ | ○ | ● | ● | ● | ○ | **△** |
| Popconfirm/BackTop/FloatButton | ○ | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ○ | ● | ○ | ○ | ○ | ○ | ○ | ○ | **○** |

**多数库都有、我们没有（★ = ≥5 家）**：DataGrid/虚拟滚动 ★9、运行时主题 Provider ★8、i18n ★6、Splitter ★6、独立 Calendar ★6、Space/Flex/Grid ★6、图表 ★5、TreeSelect ★4、RTL ★4、Tour ★4、命令面板 ★3、富文本 ★2、拖拽排序 ★2。

**定位结论**：广度已达 antd 约 70%（64 / 82 目录），短板集中在三块——①数据密集型（DataGrid / 虚拟滚动 / TreeSelect / 拖拽）②平台机制（Provider / i18n / RTL / 命令面板）③规范层（§1）。

**机制借鉴优先级（最值得直接抄）**

1. **Radix**（MIT）：把 `focus-scope` / `dismissable-layer` / `roving-focus` / `use-controllable-state` 拆成独立包——正是我们缺的行为层。
2. **React Aria**（Apache-2.0）：默认类名约定 + 暴露 CSS 变量做尺寸同步；`@react-aria/i18n|focus|overlays|dnd|virtualizer` 分层最成熟。
3. **shadcn/ui**（MIT）：semantic token + copy-in registry——我们的 `registry.json` 形态已对齐，缺的是把 React / Vue / CSS 一起 copy 出去的 CLI。
4. **antd**（MIT）：design token + ConfigProvider 运行时注入，补我们「只有属性切换、无 Provider」的缺口。
5. **Mantine**（MIT）：core + 扩展包（dates / charts / carousel / spotlight / notifications / modals）分离策略。

---

## 3. 收录项目处置表（52 个链接 + 补充）

立场（已与用户确认）：本地自用，不抹除第三方 license / 版权声明，不改品牌重写；第三方代码放 `components/vendor/` 一类独立目录并保留 LICENSE / NOTICE；仅功能性限制（如硬编码品牌标识）绕开而不 fork 改名。

### 3.1 直接用（MIT / Apache-2.0）

| 项目 | License | 用途 |
|---|---|---|
| a2ui-project/a2ui | Apache-2.0 | Agent→UI 协议层；catalog 把 agent 限制在 registry 现有组件内；v1.0 已删 theme 字段、视觉交给宿主。映射见 `research/A2UI-CATALOG-MAPPING.md` |
| google-labs-code/design.md（**清单缺失，建议补入**） | Apache-2.0 | DESIGN.md 格式权威 spec + `@google/design.md` v0.5.0（`lint` / `diff` / `export` / `spec`） |
| Radix / Base UI / Headless UI / Ark | MIT | 无样式行为层（焦点管理、dismissable layer、roving focus） |
| React Aria / HeroUI | Apache-2.0 | i18n / focus / overlays / virtualizer 分层；需保留 NOTICE |
| shadcn/ui、MUI、antd、Mantine、Chakra、PrimeReact、Bootstrap、daisyUI、Puppertino、Tailwind | MIT | 形态与 API 参考；Tailwind / daisyUI 不引入（我们不引入 CSS 框架） |
| Motion | MIT | 已在依赖中（15.x）；`layoutId` 共享元素过渡、滚动驱动、手势、弹簧 |
| Magic UI | MIT | copy-in 微动效（Shimmer Button / Border Beam / Marquee / Number Ticker），需把 Tailwind 类翻译成 `--winery-*` |
| Uiverse | MIT | CSS 片段灵感 |
| Lottie / Rive runtime / Three.js / Vanta.js | MIT | 备用；本轮不引入 |
| tw93/Kami | MIT | 借 `evals/` 评分器结构（content-fidelity / no-placeholders / no-outside-data / skill-fired） |
| zarazhangrui/beautiful-html-templates | MIT | 借 `index.json` 语义检索字段 + `AGENTS.md` 操作手册形态 |
| alchaincyf/huashu-design | MIT | 借「强制三方向闸门」+ `design_lint.py` 体检思路 |
| nexu-io/open-design | Apache-2.0 | 借 `design-systems/<brand>/DESIGN.md` 9 节骨架 |
| open-slide、html-ppt-skill、ComfyArt、hepha-skill、claw-code | MIT | 流程与组织方式参考 |

### 3.2 参考重写（不可直接 copy-in）

| 项目 | 限制 | 处置 |
|---|---|---|
| alibaba/ChatUI（npm `@chatui/core` 3.9.0，79 组件目录） | MIT，但与我们多端同源 + 契约门禁路线冲突 | **唯一现成的 AI 对话 UI 组件库**；作参考规格，按自有 tokens 重写，不 npm 依赖 |
| DavidHDev/react-bits | MIT + **Commons Clause**：不得单独转售 / 再分发组件本身 | 只能参考重写（SplitText 等自实现） |
| VoltAgent/awesome-design-md | 仓库 MIT，但每份 DESIGN.md 头部声明 `getdesign.md License`（条款未读）；134 份为**品牌 inspired 分析** | 只借结构与命名法，**不借品牌色值 / 专有字体 / logo**；条款确认前不 copy 具体文件 |
| microsoft/magentic-ui | MIT | 借消息判别联合（Reasoning / OrchestratorTool / ToolResult / CodeExecution / File / InputRequest / Cua / FinalAnswer / SystemStatus / MemorizedFact / Error）作 `Message.kind` 枚举 |
| LibreChat（`danny-avila` → 301 → `LibreChat-AI`） | MIT | 借 Composer 与 Artifact 分层 |
| Cinnamon/kotaemon | Apache-2.0 | 借引用 / 来源面板 |
| wandb/openui | Apache-2.0 | 应用级，仅参考 |
| open-webui | 自有许可要求保留品牌 | 不可复用；仅借注册表模式（agentViews / builtinToolLabels / structuredOutput） |

### 3.3 仅机制借鉴（不可 copy 代码）

| 项目 | 限制 |
|---|---|
| ToolJet | AGPL-3.0；机制可借鉴（agent 对着受治理组件契约生成），代码不可抄 |
| op7418/guizang-social-card-skill | AGPL-3.0 |
| superdesigndev/superdesign | AGPLv3 + 部分文件商业许可，且已不维护 |
| remotion-dev/remotion | 双层许可，大公司需 company license |
| magic-quill/MagicQuill（301 → `robbyant-research/MagicQuill`） | CC BY-NC 4.0，禁商用 |
| hero8152/Infinite-Canvas | README 明写已停更 + 禁止商业用途 |
| abus-aikorea/voice-pro | GPL-3.0，且与设计无关 |
| datalab-to/chandra | 权重 OpenRAIL-M，商用需授权 |

### 3.4 不用

- **GSAP**：专有「No Charge」许可（2025-04-30 起免费，但禁止做免代码动画构建器、终端用户付费访问需 Business 会员）→ 不引入。
- **scroll-craft**：MIT 但 1 star、3 个效果、成熟度不足。
- **Three.js / Vanta / Lottie / Remotion**：本轮不引入（体积与场景不匹配）。

### 3.5 与 UI 库无关（不入库）

ShowUI（VLA 模型）、UI-TARS-desktop（已 archived）、Muice-Chatbot（archived 语音 bot）、ComfyUI-Copilot、ComfyUI-AdvancedLivePortrait、Comfyui_Object_Migration、duix.ai（301 → `duixcom/Duix-Mobile`，C++ 数字人）、CreatiDesign（**无 LICENSE**）、ChatTTS-ui、混元3D-Omni、BEHAVIOR Robot Suite（brs-ctrl）、Languine（i18n CLI）、Mano-P、SoulX-FlashHead、claw-code、html-video。

### 3.6 清单错配与未确认

- **`QuivrHQ/quivr`** → 301 至 `The-Vibe-Company/quivr`，已改为 Go 编写的「内容流→搜索与告警」引擎，**不再是 RAG 聊天 UI**，建议从清单剔除。
- 清单里「awesome-design-md」一行误填为 `melonlee/hepha-skill`（后者是任务拆解 / 交付纪律 skill）；正确链接是 `VoltAgent/awesome-design-md`。
- **许可未确认，先不动**：Aceternity UI（`/license` 404）、Originkit、Codrops（MIT 说法来自第三方）、getdesign.md License、Rive Community 是否覆盖全部 marketplace 文件、Safphere/OMG-Agent（API 字段 NOASSERTION，README 徽章写 Apache-2.0）。
- 无链接 5 项：Star-Office-UI、DeepSeek TUI、Z-Image-Turbo-Rebuild、ComfyUI+Flux 教程（未评估）。

---

## 4. 分批实施建议

| 批次 | 范围 | 借鉴对象 | 验收 |
|---|---|---|---|
| **D · 契约与规范层**（建议先做，最便宜且是其他批的门禁） | 重写 `DESIGN.md`（frontmatter 由 `scripts/build-tokens.mjs` 从 `tokens/base.json` 生成，顶层键对齐 Google spec；补 Layout / Elevation / Shapes / Motion / Components / Do-Don't；删除不存在的 `--bg` 等变量与过期方向）；`rules/SKILL.md` → 根 `AGENTS.md`；新增 `docs/ai/selection-index.json`（occasion / tone / visualWeight / notFor）；接入 `npx @google/design.md lint` 与 `designmd diff`；Kami 式 evals（content-fidelity / no-prohibited-usage / no-placeholders / skill-fired）；契约 5 → 全部 P0 组件；`tokens/components` 2 → 64 | google-labs-code/design.md、Kami、beautiful-html-templates、huashu-design | lint 0 error；`build:ai --check` 通过；DESIGN.md 中所有 token 名在 `tokens/dist` 中可解析 |
| **A · 布局与时间** | space / flex / grid、time-picker、calendar（复用孤儿 `calendar.css`）、tree-select、popconfirm；同步落 A2UI 缺的 Row / Column | antd Space/Grid API 形态、Mantine | 四件套（css + react + vue + flutter）+ registry + manifest + 测试；A2UI 映射表 18 组件覆盖率更新 |
| **B · AI 对话组件族** | Conversation 容器 + 角色气泡、Composer、流式消息渲染、思考折叠块、工具调用卡、Agent 任务时间线、审批 / 接管卡、Artifact 面板、引用面板、模型选择器、消息操作条、状态行；A2UI 适配层 4 个（Tabs / Modal / Button / ChoicePicker）+ 10 个函数（5 校验 + 5 格式化） | ChatUI（参考规格）、Magentic-UI（kind 枚举）、LibreChat（分层）、Open WebUI（注册表模式） | **新建 `ChatMessage`，不改 `message.jsx`**（它是顶部吐司 `role="status"`，不是气泡）；每个组件有契约 + 指纹 |
| **C · 动效板块** | 零依赖优先（Motion `layoutId` / 滚动驱动 / 手势 / 弹簧）→ Magic UI copy-in（Shimmer Button / Border Beam / Marquee / Number Ticker）→ React Bits 参考重写（SplitText 等）；补齐 19 条 `metadata-only` 动效契约；缓动从 2 条曲线扩到含回弹 / 弹簧预设；6 个固定时长微动效 token 化 | Motion、Magic UI、React Bits（仅参考） | 动效目录 24 条全部有契约；reduced-motion 与静态降级有证据 |

**顺序建议**：D → A → B / C。D 先做是因为它最便宜，且能防止后三批再次产生「文档与实现漂移」（这次已经发生了一次）。

---

## 5. 与现有规划的融合

| 现有文件 | 现状 | 处置 |
|---|---|---|
| `PLAN.md` | 现状盘点写 11 组件、基线 d4818a1；P0/P1/P2 三阶段 | 保留三阶段框架，**现状盘点与验收判据按本文 §0 重写**；P1「每组件文档页」已被 manifest 64 项部分实现，改为「契约评审覆盖」 |
| `PLAN-v2.md` | 官网改进方案（Hero / Bento / 导航 / Motion） | 与本文不冲突；动效部分并入 C 批 |
| `rules/SKILL.md` | 40 行代理规则 | 升级为根 `AGENTS.md`（Google 分工：AGENTS.md = 怎么构建，DESIGN.md = 长什么样） |
| `DESIGN.md` | 109 行、已脱节（§0.2-1） | 按 D 批重写，frontmatter 由 tokens 生成，禁止手写第二处真相源 |
| `llms.txt` | 机器入口 | 保持；新增 `docs/ai/selection-index.json` 后在此挂链接 |
| `research/COMPONENT-MASTER-LIST.md` | 四库并集，状态列已过期 | 按 §0 基线重刷状态列 |
| `research/A2UI-CATALOG-MAPPING.md` | 18 组件 + 14 函数映射（14/18 已有对应） | A / B 批完成后更新覆盖率 |

---

## 6. 未确认与风险

1. Aceternity UI、Originkit、Codrops、getdesign.md、Rive Community 覆盖范围、OMG-Agent 实际 LICENSE —— 条款未读，先不动。
2. MUI X 为 open-core：社区版 MIT，但 **DataGrid Pro/Premium、TreeView Pro、DatePickers Pro 为商业授权，不可抄**。
3. awesome-design-md 的商标边界属法律判断：MIT 只覆盖 VoltAgent 的文档，不覆盖原品牌的字体、logo 与具体色值。
4. `@google/design.md` 的 `export` 子命令输出格式未实跑验证。
5. Changelog `ENTRIES` 24 条 vs `CHANGELOG.md` 14 条的数据漂移未修。
6. `components/vanilla`、`components/flutter` 未纳入本次 16 库对标范围。
