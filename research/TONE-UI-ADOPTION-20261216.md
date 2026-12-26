# Tone UI 对标与吸收记录

> 2026-12-16 · 参考项目：[realchendahuang/tonenote](https://github.com/realchendahuang/tonenote)（MIT License，Tone UI v1.0）
> 范围：吸收设计规则与工程机制，不引入其运行时依赖，不照搬其默认配色，不修改既有组件视觉。

## 1. 为什么参考它

Tone UI 与 WineryUI 在工程路线上高度同构：单一令牌真源生成多端产物、React + Vue 双实现 + 共享 CSS、面向编码代理的契约与 MCP 入口、离线合规门禁。其现行权威文档为仓库内 `registry/systems/brands/tone/DESIGN.md` 与 `SKILL.md`。

## 2. 已吸收的五项机制

| 机制 | Tone UI 做法 | WineryUI 落点 | 取舍说明 |
|---|---|---|---|
| 同心圆角 | Apple G² `superellipse(1.75)` + `R_inner = max(2px, R_outer - pad)` | `tokens/base.json` 与五个主题新增 `--winery-radius-nested`(6px)、`--winery-radius-nested-card`(8px)；公式写入 `DESIGN.md` Shapes | **不强制 `corner-shape: superellipse()`**：保证 React / Vue / Vanilla 与多浏览器一致，仅用标准圆角表达同心关系 |
| 玻璃边界 | Overlay-Only Glass，仅 3 个浮层原语 | `DESIGN.md` Elevation & Depth + 审计规则 `WUI-002` | 玻璃 / `backdrop-filter` 只用于浮层与登记演示；布局面板、表单、表格用不透明 `--winery-surface` |
| 反 slop 微文案 | 禁全大写眉题、禁解释性废话副标题、错误三要素、动词纪律 | `DESIGN.md` Voice & Content Strategy + `AGENTS.md` + evals 第 5 个评分器 `no-slop-copy` + 审计规则 `WUI-003/007/008/009` | 存量 `01 ·` 展示页编号与 Form 默认「提交」按钮登记豁免，新页面与新组件禁用 |
| 三档密度 | `compact / default / spacious` | 五个主题新增 `--winery-layout-density-scale` / `control-height` / `row-height` / `card-padding`；`tokens/compatibility.css` 提供 `[data-winery-density]` 覆盖；审计规则 `WUI-011` | 只覆盖 4 个密度变量，不改存量组件已评审几何；同页只用一种密度 |
| L0 速查卡 + 离线审计 | L0→L3 渐进式披露 + 24 条 RFC 2119 规则 | `docs/ai/start.md`（≤2560 字节）+ MCP 资源 `winery://docs/ai/start.md` + `scripts/audit-design-rules.mjs`（12 条 `WUI-001`–`WUI-012`）+ `tests/design-rules-audit.test.js` | 与既有 `validate-tokens.js`（10 条字面量/引用规则）互补，不重复造轮子 |

## 3. 明确没有吸收的部分

- **暖沙 Radix Sand 配色与纯墨默认强调**：WineryUI 默认主题保持 Product Studio 冷中性蓝灰 + 蓝色强调（`#2558d9`），`warm-amber` / `minimal-mono` 主题已覆盖相近取向。
- **Tailwind CSS v4 + `@base-ui/react` + `motion/react`**：与 WineryUI「不引入 CSS 框架、自研 `--winery-*`、三端一致」约束冲突。
- **自托管 CJK 字体包（MiSans VF 等）**：增加体积与加载成本，WineryUI 继续使用系统无衬线字体栈。
- **微声学与原生 Haptics**：当前阶段无对应验证环境，不引入未验证能力。

## 4. 过程中由门禁发现并修复的真实缺陷

1. `tokens/compatibility.css` 初稿把密度覆盖写成了 `--winery-density-*`，漏了 `layout-` 前缀，导致覆盖不生效——被 `WUI-011` 当场拦下并修正为 `--winery-layout-density-*`。
2. 改完令牌后未重新构建 `showcase/dist`，浏览器实测发现新变量为空——确认是旧产物所致，重新构建后复验。

## 5. 验证口径

静态审计、单元测试与浏览器计算样式只证明规则与令牌生效，不代表全部组件在三档密度下已完成视觉回归；存量组件迁移密度需逐个复验。
