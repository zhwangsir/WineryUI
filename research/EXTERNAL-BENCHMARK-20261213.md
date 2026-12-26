# 外部清单对标：10 个 UI 库 + 10 个 Claude 设计 skill

> 2026-12-13 · 目标：把两份外部清单与 WineryUI 现状逐项对标，输出「值得借鉴 / 可直接用 / 不相关」三档结论。
> 来源标注：[实测] = 本次亲自抓取官网或 GitHub API；[二手] = 来自第三方目录站或搜索摘要，未复核原文。
> 本地数字均为本次脚本实测（components/registry.json、showcase/src/motion-catalog.js、motion-extra.js、package.json）。

---

## 0. 结论先行

WineryUI 现在缺的不是组件数量（84 个），是三件事：

1. **给 agent 的安装与调用入口**。清单里 10 家 UI 库有 5 家提供 MCP server 或 shadcn CLI（affectUI、horizonx、uiarc、beui、kobra），libraries.dev 直接给「复制这段 prompt」。本库已经有 shadcn registry 格式的 registry.json 和一整套 docs/ai 契约，但没有任何 agent 可调用的入口。
2. **生成前后的反 slop 门禁**。星数前三的 skill（ui-ux-pro-max、taste-skill、impeccable）本质都在做同一件事：生成前用硬禁令约束，生成后用截图自审。本库有 evals 四评分器，但没有「不许做什么」的硬清单，也没有视觉门禁。
3. **图表层整体缺位**。10 个 UI 库里有 4 家把图表当卖点（boardui 19 个、evilcharts 整站、uiarc、beui），本库 `components/**` 搜 chart / recharts / echarts / sparkline **零命中**。

---

## 1. 十个 UI 库

| 库 | 定位 | 规模 | 许可 / 价格 | 来源 |
|---|---|---|---|---|
| affectUI | AI 产品与 SaaS 的 React 组件、屏幕、插画、动效 | 官网首页称 300 项，组件页称 183 个组件 | 75 项 MIT 免费，其余 Pro 一次性 $249 起 | [实测] |
| horizonx | 付费 UI kit / 模板 / Figma / WebGL shader 素材库 | 1000+ 产品，18,000+ 下载 | 订阅制，商用许可，含 MCP 访问 | [实测] |
| libraries.dev | 9 个 MIT 动效 npm 包 + 3 个端侧模型 | 9 库 + 3 模型 | 库 MIT 免费；模型个人非商用免费，商用需 Pro | [实测] |
| bencho | 可交互 React 微交互 playground | 未标数量 | 免费 | [二手] |
| boardUI | 仪表盘向 React 设计系统 | 104 组件（含 19 图表）+ 10 个 Pro 模板 + 400+ token | 有 Pro 付费 | [二手] |
| beUI | 带动效的组件 / 图表 / AI agent UI / blocks 注册表 | 未标数量 | MIT 免费，有 Pro | [实测] |
| transitions.dev | UI 转场合集 + 配套 skill + 组件构建器 | 43+ 条转场 | 未核实 | [实测] |
| uiarc（Arc UI） | 带动画的 React 组件与 blocks | 253 组件 + 130 blocks | 有 Pro 付费 | [二手] |
| kobra | Base UI 之上的付费组件库 | 120+ 组件，11 个免费 | 一次性 $199 | [实测] |
| evilcharts | 开源动画图表组件 | 未标数量 | 免费开源 | [二手] |

### 1.1 逐个关系判断

**affectUI** — 与本库重合度最高，也最值得看。它有 8 个分类（agents / chat / inputs / data-display / navigation / feedback / cards / buttons），本库的 AI 侧 12 个组件（conversation、chat-message、composer、streaming-text、code-block、message-actions、thinking-block、tool-call-card、citation-list、model-selector、agent-timeline、approval-card）覆盖了「对话」这一支，但 affectUI 多了**多 agent 运行态可视化**：Agent Activity Log、Agent Board、Agent Branches、Agent Checkpoints、Agent Consensus、Agent Crew。本库的 agent-timeline 只对应其中一条线。这是真实缺口，不是重复建设。

**libraries.dev** — 9 个库是 border-beam、thinking-orbs、liquid-gooey、voice-glow、voice-ring、视角变形波、bot avatar、liquid metal、图像生成 loader。它们都是「AI 状态表达」效果，本库现有 glass / WebGL 与 7 条 fx- 动效偏通用，缺这一类。更值得抄的是它的**摆放规则**：等待不足 2 秒不加效果；2 秒以上用 Thinking Orbs；3 秒以上在当前工作元素上加 Border Beam；同一元素或相邻元素绝不叠两个效果。本库动效契约目前只写了「怎么动」，没写「什么时候不许动」。

**beUI / kobra / uiarc / boardUI** — 都是 shadcn registry 分发 + 付费解锁。本库 registry.json 已经在用 shadcn 的 schema，格式上不吃亏；吃亏在没有 CLI 也没有 MCP，agent 拿不到。技术栈上这几家全部依赖 Tailwind（beUI 另加 Framer Motion，boardUI 另加 React Aria 与 TanStack Table），与本库「不引入 CSS 框架、自研 tokens、三端齐全」的路线直接冲突，代码不可搬。

**evilcharts** — 唯一一家专做图表且免费开源。基于 Recharts 与 Apache ECharts，样式贴合 shadcn/ui。同样依赖 Tailwind，且引入图表库意味着新增运行时依赖，与本库约束冲突。结论是**借鉴其动效与提示框设计，图表自研三端 SVG 版**，不要直接装。

**transitions.dev** — 43+ 条转场加一个 skill。本库动效目录 22 条（6 档节奏 + 12 条微交互 + 4 个 glass 变体）加 C 批 7 条 fx-，共 29 条，数量上不算少，但其中只有 5 条有完整契约，其余是 metadata-only。差距在**契约覆盖率**，不在条数。

**horizonx** — 付费素材库，卖 Figma 文件、模板和 shader，不是组件库。与本库无可借鉴的代码关系。

**bencho** — 微交互 playground（拖拽、滑动、选择、输入、hover，含图片对比、签名板、动态岛）。代码不相关，但**「可调参数再取用」的演示形态**值得借鉴：本库 showcase 目前是静态示例，没有可调参数面板。

---

## 2. 十个 Claude 设计 skill

### 2.1 清单数字勘误

原清单的星数是近似值，排名顺序也有两处错位。以下为 GitHub API 实测（2026-12-13）：

| 原清单 | 真实仓库 | 清单星数 | 实测星数 | 许可 |
|---|---|---|---|---|
| nextlevelbuild… | nextlevelbuilder/ui-ux-pro-max-skill | 158k | 162,780 | MIT |
| Leonxlnx/taste… | Leonxlnx/taste-skill | 117k | **128,529** | MIT |
| pbakaus/impecc… | pbakaus/impeccable | 118k | 125,761 | Apache-2.0 |
| nexu-io/open-d… | nexu-io/open-design | 103k | 112,014 | Apache-2.0 |
| tt-a1i/archify | tt-a1i/archify | 102k | 108,526 | Apache-2.0 |
| cathrynlavery… | cathrynlavery/diagram-design | 61k | **81,710** | MIT |
| Nutlope/hallma… | Nutlope/hallmark | 66k | 69,674 | MIT |
| emilkowalski/s… | emilkowalski/skills | 58k | 64,896 | MIT |
| JCodesMore/ai-… | JCodesMore/ai-website-cloner-template | 37k | 41,041 | MIT |
| zarazhangrui/f… | zarazhangrui/frontend-slides | 32k | 34,371 | MIT |

错位两处：taste-skill 实际高于 impeccable；diagram-design 实际高于 hallmark。原清单把 diagram-design 写成「45 种」也偏低，仓库自述是 54 种。

### 2.2 逐个判断

**nextlevelbuilder/ui-ux-pro-max-skill** — 设计智能库：可检索的 UI 风格（自述 80 种）、行业配色（194 组）等。借鉴点：**风格与配色的可检索结构**。本库 selection-index 只按场合 / 语气 / 视觉重量检索组件，没有风格与配色维度。

**Leonxlnx/taste-skill** — 反模板前端 skill。核心机制是三个旋钮（DESIGN_VARIANCE / MOTION_INTENSITY / VISUAL_DENSITY）加硬禁令加 pre-flight 检查，并用浏览器检查给成品页面把关。借鉴点：**生成前的旋钮式约束 + 生成后的浏览器门禁**，这是本库完全缺失的一环。

**pbakaus/impeccable** — 自述「给你 coding agent 的设计词汇」，用 polish、bolder 推进，用 critique、audit 审阅，目标是 AI slop 上线前拦住。借鉴点：**把审阅动作命名成可调用的命令**，本库 evals 有四个评分器但没有面向 agent 的审阅动词。

**Nutlope/hallmark** — 反 AI slop 设计 skill，仓库主要语言是 CSS。与本库定位最接近的一句话版本，可对照它的禁令清单。

**emilkowalski/skills** — 设计工程向，标签是 animation、design-engineering、ui-polish。借鉴点：动效打磨的判断标准，可与本库动效契约互相校验。

**cathrynlavery/diagram-design** — 54 种编辑风图表类型，自包含 HTML + SVG，明确「不要阴影、不要 Mermaid 味」。**tt-a1i/archify** — 把想法、计划或代码库变成交互图或单页答案，10 种图型。两者都指向同一件事：**本库没有图表与图解层**，既没有数据图表，也没有结构图解。

**nexu-io/open-design** — 协作式 AI 设计工作台，本地优先开源。这是一个完整应用，不是规范或组件，不构成可借鉴对象。

**JCodesMore/ai-website-cloner-template** — 给一个 URL 让 agent 克隆成 Next.js 应用。与本库无关，且涉及第三方站点版权，本地自用也不建议碰。

**zarazhangrui/frontend-slides** — 用前端能力做网页幻灯片。与本库无关。

---

## 3. 三档结论

### 3.1 值得借鉴（机制与规则，不引入代码）

按投入产出排序：

1. **给 agent 的入口（P0）**。本库已有 shadcn registry 格式的 registry.json、84 项 selection-index、逐平台契约和 A2UI 适配层，缺的只是一个可调用入口。10 家 UI 库里 5 家提供 MCP 或 CLI，这是当前最高杠杆的一件事。
2. **反 slop 门禁（P1）**。取 taste-skill 的「旋钮 + 硬禁令 + pre-flight」、impeccable 的「审阅动词」、hallmark 的禁令清单，补进 DESIGN.md、AGENTS.md 与 evals。本库现在只有「应该怎么做」，没有「不许怎么做」。
3. **动效的「何时不用」（P1）**。把 libraries.dev 的四条摆放规则写进动效契约：等待不足 2 秒不加效果、2 秒以上才上状态效果、3 秒以上才在工作元素上加强调效果、同元素与相邻元素不叠效果。
4. **图表层（P2）**。自研三端 SVG 图表，样式走现有 --winery-* 令牌；不引入 Recharts / ECharts / Tailwind。设计参考 evilcharts 的动效与提示框。
5. **多 agent 运行态可视化（P2）**。参考 affectUI 的 Branches、Checkpoints、Consensus、Crew 四类，补在本库 agent-timeline 之上。
6. **AI 状态效果（P2）**。参考 libraries.dev 的 thinking-orbs、border-beam 思路，自研三端版本，补进动效目录。
7. **风格与配色检索（P3）**。给 selection-index 加风格 / 配色维度，结构参考 ui-ux-pro-max。
8. **可调参数演示（P3）**。showcase 加参数面板，形态参考 bencho。

### 3.2 可直接用

**几乎没有**。原因不是许可（10 个 skill 全是 MIT 或 Apache-2.0，10 家 UI 库里 libraries.dev、beUI、evilcharts 也是 MIT），而是本库自己的约束：

- 不引入 CSS 框架与第三方 UI 库 —— 挡住 beUI、kobra、boardUI、uiarc、evilcharts。
- 组件三端齐全 —— libraries.dev 的 9 个包与 affectUI 的 .tsx 全部只有 React。
- 令牌只用 tokens/dist/wineryui.css 里已存在的 --winery-* —— 外部组件的样式系统接不进来。

唯一「可以直接用」的是 10 个 skill 本身：它们是 Markdown 加脚本，MIT 或 Apache-2.0，本地自用没有许可障碍。但它们是给 agent 装的行为准则，装不装、装哪几个需要单独决定，本次没有装。

### 3.3 不相关

- horizonx：付费素材库，不是组件库。
- nexu-io/open-design：完整应用，不是规范。
- JCodesMore/ai-website-cloner-template：站点克隆，与本库无关且有版权风险。
- zarazhangrui/frontend-slides：幻灯片。
- kobra / boardUI / uiarc：付费组件库，技术栈与本库路线冲突。

---

## 4. 本地实测基线（本次核对）

| 项 | 实测值 | 证据 |
|---|---|---|
| registry 组件 | 84 | components/registry.json |
| core-contract-reviewed | 5（button、text-field、switch、modal、tabs） | registry meta.ai.status |
| legacy-awaiting-contract | 79 | 同上 |
| 动效目录条目 | 22（6 档 + 12 微交互 + 4 glass） | showcase/src/motion-catalog.js |
| C 批 fx- 动效 | 7 | showcase/src/motion-extra.js |
| 图表组件 | **0** | components/** 搜 chart / recharts / echarts / sparkline 无命中 |
| MCP 入口 | **无实现** | 仅 docs/ai、README、research 中提到 |
| 运行时依赖 | motion 15.0.2、react 19.3.1、vue 3.5.47 | package.json |
| registry 格式 | shadcn registry schema | registry.json 的 $schema |

---

## 5. 未核实项

- bencho、boardUI、uiarc、evilcharts 的规模与价格来自第三方目录站或搜索摘要，未逐一打开官网页面复核。
- transitions.dev 的许可与价格未核实。
- affectUI 首页「300 项」与组件页「183 个组件」口径不同，未进一步区分。
- 十个 skill 的内部机制（taste-skill 的三旋钮、impeccable 的命令集、ui-ux-pro-max 的风格数）来自仓库自述与第三方归档，未逐个读 SKILL.md 原文。
