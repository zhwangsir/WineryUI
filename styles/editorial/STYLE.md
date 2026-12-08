# 风格包：编辑杂志风 Editorial（v0.1 草案）

> 暖米纸上的衬线杂志版面。秩序来自留白与一条发丝线，而不是分栏装饰。

**状态**：草案——方向已定候选，待用户拍板后打磨为 v1.0。
**取材证据**：stylekit.top/zh/styles/editorial（配色/字阶/组件配方/Do-Don't 全表）+ style-atlas 动效实验室（四档动效节奏）。

## 色彩（4 色纪律）

| 角色 | 值 | Token | 职责 |
|---|---|---|---|
| Ink 墨黑 | #1c1c1c | --winery-text | 正文、标题、1px 边框、反色区块底色。全站唯一深色，替代纯黑以免印刷感过硬 |
| Paper 暖米纸 | #f9f8f6 | --winery-bg | 页面画布，比冷白更接近纸张 |
| Graphite 石墨 | #6b7280 | --winery-text-secondary | 次要文字、题注、日期。层级后退用它，而不是缩小字号 |
| Mauve 陈玫 | #816d70 | --winery-accent | 全站唯一暖色点缀：仅引文标记与选中态，面积 ≤ 一屏 2% |

灰度不用新灰色，用透明度：文字 /60、/40，边框 /10。

## 字体

- **衬线**（标题/引文/数字）：Georgia → Times New Roman → Songti SC → Noto Serif SC；400/500；display 行高 1.05、字距 -0.02em
- **无衬线**（正文/按钮/标签/导航）：Inter → system-ui → Noto Sans SC；400/500/700；正文行高 1.7
- 字阶：72 / 48 / 36 / 28（衬线标题）· 16 / 14（正文）· 12（label，500、全大写、0.2em 字距）

## 间距与布局

基准 8px，密度 airy。页宽 ≤ 1200px；区块间距 96px；卡片内边距 24px；元素间距 8px。
圆角一律 0；阴影一律无（深度 = 留白 + 1px 发丝线）。

## 组件配方

- **Button（Contrast Lockup）**：墨黑填充、纸色文字、1px 墨黑描边、直角；12px/500/大写/0.2em；padding 16/32；hover 填充与文字互换（200ms）；focus-visible 2px outline offset 2px
- **Link（Underline）**：12px 大写 0.2em；下划线 scale-x 0→1 从左展开，500ms cubic-bezier(0.16,1,0.3,1)
- **Card（Hairline）**：顶部 1px 墨黑/10 边线 + 24px padding-top；hover 边线 /10→/40（500ms），图片 1→1.02（600ms）
- **Section Label**：12px 大写石墨色 + 前置 24px 墨黑横线（间距 12px）
- **Pull Quote**：28–36px 衬线斜体、左缩进 24px、2px 墨黑竖线；引号陈玫色 1.5 倍字号

## 动效（借自 style-atlas 四档）

| 场景 | 时长 | 缓动 |
|---|---|---|
| 即时反馈（按钮/开关） | 120–160ms | ease-out |
| 导航与选择 | 180–240ms | standard |
| 容器展开（抽屉/弹窗） | 240–320ms | emphasized |
| 状态提示 | 160–220ms | ease-out |\n| 媒体缩放（卡片图片） | 600ms | emphasized |

仅 transform/opacity；支持 prefers-reduced-motion。

## Do / Don't

**Do**：衬线标题+无衬线正文成对 · 透明度建灰度 · 留白与字号级差建层次 · 陈玫 ≤2%
**Don't**：阴影 · 圆角 · 渐变 · 第二个彩色强调 · 正文衬线 · 动画代替状态说明
