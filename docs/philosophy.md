# WineryUI 设计哲学

> 库级哲学章——学 antd spec / arco philosophy 的写法：原则可执行、约束可 grep、每条都有验收。
> 2026-12-09 · v1.0 · 与 rules/SKILL.md（代理规则）、styles/*/STYLE.md（风格细则）配套。

## 0. 一句话

**风格是数据，组件是它的渲染。** 换风格只换 tokens 一层，组件零改动。

## 1. 五原则

### 1.1 令牌单一真源
- 所有值只在一处定义：tokens/base.json（原语）+ tokens/themes/*.json（语义）。
- CSS 变量是构建产物（scripts/build-tokens.mjs → dist/wineryui.css），不是手写源。
- 组件 CSS **零字面值**：padding/gap 全走 `calc(var(--winery-layout-base-unit)*n)`，颜色全走 `var(--winery-*)`，圆角全走 `var(--winery-radius-*)`。
- 验收：`grep -rE '#[0-9a-fA-F]{3,8}|[0-9]+px' components/css/` 只允许出现 `1px`（发丝线）与几何 50%。

### 1.2 风格 = 风格包（stylekit 方法论）
- 每套风格 = **令牌 + 配方 + 约束 + 提示词**，三形态落地：theme JSON（机器）→ styles/*/STYLE.md（人读）→ rules/SKILL.md（代理约束）。
- 加一套风格 = 丢一个 tokens/themes/*.json 进目录，构建脚本自动产出主题块。
- 已落地：editorial（编辑杂志风 v0.2）、dark-console（暗色控制台 v0.1）。

### 1.3 四生态等价
- `components/css/` 共享层是**唯一**样式源；react / vue / flutter / vanilla 都是薄移植。
- Flutter 不做 CSS 变量映射，而是把同一配方映射到 WineryColors / WineryMotion / WineryTypography / WinerySemantic 常量——配方等价，不是像素等价。
- 生态分化另建目录（react/ vue/ flutter/ vanilla/），不污染共享结构。
- 验收：同一组件在四个生态里的类名结构、状态机、动效档位一致。

### 1.4 动效是节奏，不是装饰
- 六档 motion 令牌对应 style-atlas 四档节奏：feedback（即时 120–160ms）/ navigation（180–240ms）/ surface（容器展开 240–320ms）/ status（状态提示 160–220ms）+ underline / media 两个编辑风格专用档。
- 只动 transform / opacity；不动 layout 属性。
- `prefers-reduced-motion` 是一等公民：每个带动效的组件 css 都有降级块。

### 1.5 registry 复制粘贴（shadcn 模式）
- 组件进你的代码库，不是装进 node_modules 的黑盒。
- registry.json 是清单：name / title / description / files（react+vue+css）。
- 你拥有代码，就有权改它——这是与四大库（依赖安装型）的根本分野。

## 2. 编辑纪律（editorial 风格包约束）

- **四色板**：paper / ink / graphite / wine。全站唯一暖色点缀（陈玫 wine.600）面积 ≤ 一屏 2%，只用于引文标记与选中态。
- **零圆角、零阴影、零渐变**：层次靠字号级差、留白与发丝线（1px，静态 /10 → hover /40，500ms emphasized）建立。
- **字体成对**：衬线标题（Georgia → Songti SC → Noto Serif SC）+ 无衬线正文（Inter → Noto Sans SC）。
- **label 令牌**：12px / 500 / 大写 / 0.2em 字距——所有分区标签、页签、表单 label 共用。
- **灰度用透明度**：/60 /40 /10，不引新 hex。
- **反 AI 默认**：无紫渐变、无圆角卡片堆叠、无软阴影、无 emoji 图标。

## 3. 换肤不漂移的证明（dark-console）

同一批组件、同一批配方，只改一层令牌：明→暗、衬线→等宽、圆角 0→2/4px、动效快一档。组件 CSS 与四生态源码**零改动**。这证明约束写在令牌层而不是组件层——风格包可以增减，纪律不漂移。

## 4. 组件配方总纲

详见 rules/SKILL.md 与 styles/*/STYLE.md。骨架：

| 配方 | 约束 |
|---|---|
| Button「Contrast Lockup」 | 墨黑填充纸色文字，1px 描边直角；hover 反色 200ms；focus-visible 2px outline offset 2px |
| TextLink | 下划线 scale-x 0→1，500ms emphasized |
| HairlineCard | 顶部 1px /10 线，hover /40（500ms）；图片 1→1.02（600ms） |
| SectionLabel | 12px 大写石墨色 + 前置 24px 墨黑线（距 12px） |
| Pull Quote | 28–36px 衬线斜体，左缩进 24px + 2px 竖线，引号陈玫 1.5 倍 |
| 表单控件 | 无框仅底部发丝线，聚焦加深 200ms；错误态 danger 色 |
| 反馈组件 | Alert/Message 左 2px 语义色；Modal 遮罩墨色 40%；Tooltip/Empty 发丝描边 |

## 5. 验收判据（每批必过）

1. build exit 0 且警告清零；
2. dump-dom 类名计数断言（新组件 + 回归项）；
3. 换肤抽查：切 data-winery-theme 后组件类名与结构不变；
4. grep 零字面值扫描通过。
