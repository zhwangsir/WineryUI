# Dark Console 暗色控制台 · 风格包

> WineryUI 第二风格包。与 editorial 共享同一套组件配方与动效档位词汇，
> 差异全部收在 `tokens/themes/dark-console.json` 一个文件里——组件零改动。

## 一句话

近黑蓝灰上的单色控制台：等宽字体担任展示面，层次靠表面明度阶梯与发丝线，
陈玫提亮一档做唯一暖色点缀，动效比 editorial 快一档。

## 色彩（全部引用 base.json 原语）

| 语义 | 原语 | 值 | 用途 |
| --- | --- | --- | --- |
| bg | graphite.950 | #030712 | 页面底 |
| surface | graphite.900 | #111827 | 抬升表面（第一档） |
| surface-alt | graphite.800 | #1f2937 | 再抬升（第二档，一次只升一档） |
| text | paper.100 | #f9f8f6 | 主文字（暖白，不用纯白） |
| text-secondary | paper.400 | #b9b2a8 | 次级文字 |
| border | 纸色 /12 | rgba(249,248,246,0.12) | 发丝线 |
| border-strong | 纸色 /40 | rgba(249,248,246,0.40) | hover 加深的线 |
| accent | wine.400 | #b98f99 | 陈玫提亮档：引文标记 / 选中态 / accent 变体，≤ 一屏 2% |

## 字体

- 展示面 = 等宽（JetBrains Mono → Cascadia Code → Consolas）：display 500–600、tight 字距；标签 mono 12px 大写 0.1em
- 正文 = 无衬线（Inter → Noto Sans SC）：14–16px，行高 1.65–1.7
- 等宽不做斜体——斜体在终端里没有好名字

## 间距与圆角

- 比 editorial 紧一档：section-gap 48px（editorial 96px）、card-padding 16px（24px）；base-unit 仍 8px 保住控件节奏
- 圆角允许小档：control/input/image = 2px（radius.xs）、card = 4px（radius.sm）——控制台不是直角原教旨，但绝不出现大圆角

## 动效（快一档）

- feedback/status 120ms ease-out · navigation 160ms standard · surface 200ms emphasized · underline 280ms emphasized · media 200ms emphasized
- 只用 transform / opacity；尊重 prefers-reduced-motion（组件 CSS 已内建降级）

## Do / Don't

见 `tokens/themes/dark-console.json` 的 `rules` 段（与组件配方同源，AI 规则读那里）。

## 换肤验证

```bash
node scripts/build-tokens.mjs   # 生成 [data-winery-theme="dark-console"] 变量块
# showcase 里点主题切换器：document.documentElement 换 data-winery-theme 即整页换肤
```
