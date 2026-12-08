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
| editorial | 编辑杂志风 | v0.1 草案 | stylekit.top/zh/styles/editorial · style-atlas |

## 路线

- [x] 资料调研（style-atlas / stylekit / uiskills / designeer / fehub / skills 生态）
- [x] 仓库脚手架 + tokens 层 v0.1（base + editorial 主题 + 构建脚本）
- [ ] 首个风格包定稿（用户拍板方向后打磨）
- [ ] 核心 10 组件打样（Button 先行，React 生态起，四生态移植）
- [ ] showcase 演示站 + rules 层
