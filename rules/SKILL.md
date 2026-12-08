---
name: wineryui
description: WineryUI — 个人 UI 组件库与前端风格库。在 Winery 系作品里构建界面、选风格、写组件时使用：提供设计令牌、风格包配方与硬规则。
---

# WineryUI 规则（给编码代理）

## 真相源
1. **令牌**：`tokens/base.json`（原语）+ `tokens/themes/<slug>.json`（语义映射 + 组件配方 + 规则）。产物在 `tokens/dist/`（CSS 变量 / Tailwind v4 主题 / 解析后 JSON），由 `node scripts/build-tokens.mjs` 生成，**勿手改 dist**。
2. **组件**：`components/react|vue|flutter|vanilla/` — 源码进仓库，用时拷入项目再改（shadcn 模式）；登记在 `components/registry.json`。
3. **风格包文档**：`styles/<slug>/STYLE.md`（人读 + 取材证据）。

## 硬规则
- 界面数值只取 `--winery-*` 令牌；不写字面颜色/字号/间距（组件内部结构值如 1px 发丝线除外）。
- 灰度用透明度（/60 /40 /10），不引入新灰色。
- editorial 主题：唯一彩色强调（陈玫 #816d70）≤ 一屏 2%；零阴影、零圆角、零渐变。
- 动效只用 transform/opacity，四档：feedback 120–160ms / navigation 180–240ms / surface 240–320ms / status 160–220ms；媒体缩放 600ms；支持 prefers-reduced-motion。
- 新组件 = 源码 + css + registry.json 登记 + showcase 全状态页，四件缺一不可。

## 加新风格包
`tokens/themes/<slug>.json`（语义映射 + 配方 + 规则）→ `node scripts/build-tokens.mjs` → `styles/<slug>/STYLE.md` → showcase 加对照页。组件与页面零改动。
