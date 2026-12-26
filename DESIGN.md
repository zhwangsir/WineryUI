---
{
  "version": "alpha",
  "name": "WineryUI",
  "description": "Product Studio 设计系统；默认主题 editorial（Studio 浅色 v0.3.0）。全部数值由 tokens/base.json 与 tokens/themes/*.json 生成，组件只引用 tokens/dist/wineryui.css 中的 --winery-* 变量。",
  "colors": {
    "primary": "#2558d9",
    "bg": "#f5f7fb",
    "surface": "#ffffff",
    "surface-alt": "#edf1f7",
    "border": "#dce2eb",
    "border-strong": "#7b8798",
    "text": "#182230",
    "text-secondary": "#475569",
    "text-muted": "#5b6474",
    "accent": "#2558d9",
    "accent-contrast": "#ffffff",
    "focus": "#2558d9",
    "danger": "#b4233b",
    "success": "#18724d",
    "warning": "#815b0b"
  },
  "typography": {
    "display": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "52px",
      "fontWeight": 650,
      "lineHeight": 1.12,
      "letterSpacing": "-0.035em"
    },
    "heading-lg": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "32px",
      "fontWeight": 650,
      "lineHeight": 1.25,
      "letterSpacing": "-0.025em"
    },
    "heading": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "24px",
      "fontWeight": 600,
      "lineHeight": 1.35,
      "letterSpacing": "-0.02em"
    },
    "subheading": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "20px",
      "fontWeight": 600,
      "lineHeight": 1.4,
      "letterSpacing": "-0.01em"
    },
    "body-lg": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "16px",
      "fontWeight": 400,
      "lineHeight": 1.5,
      "letterSpacing": "0em"
    },
    "body": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "15px",
      "fontWeight": 400,
      "lineHeight": 1.6,
      "letterSpacing": "0em"
    },
    "label": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "12px",
      "fontWeight": 600,
      "lineHeight": 1.5,
      "letterSpacing": "0.02em"
    },
    "caption": {
      "fontFamily": "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif",
      "fontSize": "12px",
      "fontWeight": 400,
      "lineHeight": 1.5,
      "letterSpacing": "0em"
    }
  },
  "rounded": {
    "card": "12px",
    "control": "8px",
    "input": "8px",
    "image": "10px",
    "nested": "6px",
    "nested-card": "8px"
  },
  "spacing": {
    "base-unit": "8px",
    "page-max-width": "1280px",
    "section-gap": "64px",
    "card-padding": "24px",
    "element-gap": "8px",
    "density-scale": "1",
    "density-control-height": "40px",
    "density-row-height": "40px",
    "density-card-padding": "24px"
  },
  "motion": {
    "feedback": {
      "duration": "160ms",
      "timingFunction": "ease-out"
    },
    "navigation": {
      "duration": "200ms",
      "timingFunction": "cubic-bezier(0.2,0,0,1)"
    },
    "surface": {
      "duration": "280ms",
      "timingFunction": "cubic-bezier(0.16,1,0.3,1)"
    },
    "status": {
      "duration": "160ms",
      "timingFunction": "ease-out"
    },
    "underline": {
      "duration": "500ms",
      "timingFunction": "cubic-bezier(0.16,1,0.3,1)"
    },
    "media": {
      "duration": "600ms",
      "timingFunction": "cubic-bezier(0.16,1,0.3,1)"
    }
  },
  "omitted": [
    {
      "section": "components",
      "reason": "组件级真相源是 docs/ai/contracts/*.json（带源码指纹门禁），frontmatter 不重复声明组件配方，避免第二处真相源。"
    }
  ]
}
---

# WineryUI Design System

> 本文的 YAML frontmatter 与所有令牌表由 `scripts/build-design-md.mjs` 从 `tokens/base.json` 与 `tokens/themes/*.json` 生成；散文由人工维护。改动令牌后运行 `node scripts/build-design-md.mjs`，用 `--check` 校验是否过期。

## Overview

WineryUI 是「组件库 + 设计库」形态的自有前端风格系统：五层架构（tokens / styles / components / showcase / rules），React 与 Vue 双实现共享同一份 CSS，另有 vanilla 与 Flutter 移植层。

- **视觉方向**：Product Studio——统一系统无衬线、冷中性表面、蓝色操作强调、圆角面板与明确控件边界。`editorial`（Studio 浅色）与 `dark-console`（Studio 深色）两个 slug 仅为兼容保留，**不再表示杂志风或终端风**；旧 `editorial-monocle` 方向已废弃。
- **单一真源**：颜色、字阶、间距、圆角、阴影、动效全部定义在 `@tokens/base.json` 与 `tokens/themes/` 下，由 `scripts/build-tokens.mjs` 生成 `tokens/dist/wineryui.css`；组件不写死数值，换肤只换 tokens 层。
- **组件契约**：`@docs/ai/contracts/react-core.json` 等 bundle 中每条契约带源码指纹（`reviewedSourceHashes`），源码改动会让门禁失败并要求重新评审；`@docs/ai/index.json` 是机器入口。
- **复制粘贴分发**：`@components/registry.json` 是 shadcn 式 registry，仓库源码分发，不宣称存在 npm 包。

<!-- winery:generated:themes:start -->

| slug | 名称 | 明暗 | 版本 | 定位 |
|---|---|---|---|---|
| `cool-blue` | 冷蓝灰 | 浅色 | 0.3.0 | 现代科技：冷蓝灰背景，蓝色强调，适合SaaS、开发工具、数据产品。 |
| `dark-console` | Studio 深色 | 深色 | 0.3.0 | Product Studio：统一系统无衬线、冷中性表面、蓝色操作强调、圆角面板与明确控件边界。旧slug仅为兼容，不再表示杂志或终端风。 |
| `editorial` | Studio 浅色 | 浅色 | 0.3.0 | Product Studio：统一系统无衬线、冷中性表面、蓝色操作强调、圆角面板与明确控件边界。旧slug仅为兼容，不再表示杂志或终端风。 |
| `minimal-mono` | 极简单色 | 浅色 | 0.3.0 | 极简主义：纯黑白灰，无装饰，内容至上。适合文档、阅读型产品。 |
| `warm-amber` | 暖琥珀 | 浅色 | 0.3.0 | 温暖舒适：琥珀色强调，米色表面，适合内容创作、生活方式类产品。 |

<!-- winery:generated:themes:end -->

## Colors

14 个语义色，5 个主题各自定义同一组名字。默认主题是 `editorial`（Studio 浅色）。

用途约定：

- `bg` 页面背景；`surface` / `surface-alt` 面板与次级表面；`border` / `border-strong` 发丝线与控件边界。
- `text` / `text-secondary` / `text-muted` 三级文字；`accent` 是唯一操作强调色，`accent-contrast` 是其上的文字色。
- `focus` 焦点轮廓；`danger` / `success` / `warning` 只用于状态，不做装饰。
- `primary` 是 `accent` 的**别名**（CSS 变量仍是 `--winery-accent`），只为满足 DESIGN.md 规范对主色的命名约定；组件代码里请用 `--winery-accent`。
- 颜色、边界与状态必须在实际主题与背板上复核，不从源码推断对比度结论。

<!-- winery:generated:colors:start -->

| 语义令牌 | CSS 变量 | 默认主题（editorial）值 |
|---|---|---|
| `primary`（别名） | `--winery-accent` | `#2558d9` |
| `bg` | `--winery-bg` | `#f5f7fb` |
| `surface` | `--winery-surface` | `#ffffff` |
| `surface-alt` | `--winery-surface-alt` | `#edf1f7` |
| `border` | `--winery-border` | `#dce2eb` |
| `border-strong` | `--winery-border-strong` | `#7b8798` |
| `text` | `--winery-text` | `#182230` |
| `text-secondary` | `--winery-text-secondary` | `#475569` |
| `text-muted` | `--winery-text-muted` | `#5b6474` |
| `accent` | `--winery-accent` | `#2558d9` |
| `accent-contrast` | `--winery-accent-contrast` | `#ffffff` |
| `focus` | `--winery-focus` | `#2558d9` |
| `danger` | `--winery-danger` | `#b4233b` |
| `success` | `--winery-success` | `#18724d` |
| `warning` | `--winery-warning` | `#815b0b` |

<!-- winery:generated:colors:end -->

## Typography

8 个角色（display / heading-lg / heading / subheading / body-lg / body / label / caption），全部使用系统无衬线字体栈；层级靠少量字级、表面与间距区分，不靠字体种类。

- 标题与正文统一系统无衬线；`mono` 只用于代码与元数据。
- `label` 是 12px 标签角色，**不要把 12px 全大写机械套到所有控件**。
- 每个角色在 CSS 里展开为 5 个变量：`-size` / `-weight` / `-line-height` / `-tracking` / `-family`。

<!-- winery:generated:typography:start -->

| 角色 | CSS 变量前缀 | 字体 | 字号 | 字重 | 行高 | 字距 |
|---|---|---|---|---|---|---|
| `display` | `--winery-text-display-size`、`--winery-text-display-weight`、`--winery-text-display-line-height`、`--winery-text-display-tracking`、`--winery-text-display-family` | 系统无衬线 | `52px` | `650` | `1.12` | `-0.035em` |
| `heading-lg` | `--winery-text-heading-lg-size`、`--winery-text-heading-lg-weight`、`--winery-text-heading-lg-line-height`、`--winery-text-heading-lg-tracking`、`--winery-text-heading-lg-family` | 系统无衬线 | `32px` | `650` | `1.25` | `-0.025em` |
| `heading` | `--winery-text-heading-size`、`--winery-text-heading-weight`、`--winery-text-heading-line-height`、`--winery-text-heading-tracking`、`--winery-text-heading-family` | 系统无衬线 | `24px` | `600` | `1.35` | `-0.02em` |
| `subheading` | `--winery-text-subheading-size`、`--winery-text-subheading-weight`、`--winery-text-subheading-line-height`、`--winery-text-subheading-tracking`、`--winery-text-subheading-family` | 系统无衬线 | `20px` | `600` | `1.4` | `-0.01em` |
| `body-lg` | `--winery-text-body-lg-size`、`--winery-text-body-lg-weight`、`--winery-text-body-lg-line-height`、`--winery-text-body-lg-tracking`、`--winery-text-body-lg-family` | 系统无衬线 | `16px` | `400` | `1.5` | `0em` |
| `body` | `--winery-text-body-size`、`--winery-text-body-weight`、`--winery-text-body-line-height`、`--winery-text-body-tracking`、`--winery-text-body-family` | 系统无衬线 | `15px` | `400` | `1.6` | `0em` |
| `label` | `--winery-text-label-size`、`--winery-text-label-weight`、`--winery-text-label-line-height`、`--winery-text-label-tracking`、`--winery-text-label-family` | 系统无衬线 | `12px` | `600` | `1.5` | `0.02em` |
| `caption` | `--winery-text-caption-size`、`--winery-text-caption-weight`、`--winery-text-caption-line-height`、`--winery-text-caption-tracking`、`--winery-text-caption-family` | 系统无衬线 | `12px` | `400` | `1.5` | `0em` |

<!-- winery:generated:typography:end -->

## Layout

- 语义间距 9 个（base-unit / page-max-width / section-gap / card-padding / element-gap + 4 个 density-*），原语档位 12 个（4px 起步）。
- 组件内部间距用 `calc(var(--winery-layout-base-unit) * n)`，不写死像素。
- 页面最大宽度 1280px；区块间距 64px；卡片内边距 24px。
- **三档密度**：在根节点设置 `data-winery-density="compact"` 或 `"spacious"`（不设属性即默认档），只覆盖 `--winery-layout-density-scale`、`--winery-layout-density-control-height`、`--winery-layout-density-row-height`、`--winery-layout-density-card-padding` 四个变量。存量组件保持已评审几何，新组件可直接消费这四个变量。
- 同一页面只用一种密度节奏，不混排 compact 与 spacious 区块；切换密度后必须复验文字截断、焦点环和弹层定位。
- 44px 是本库的触控/点击设计目标，不是所有 WCAG AA 场景的强制值。

<!-- winery:generated:spacing:start -->

| 语义间距 | CSS 变量 | 值 |
|---|---|---|
| `base-unit` | `--winery-layout-base-unit` | `8px` |
| `page-max-width` | `--winery-layout-page-max-width` | `1280px` |
| `section-gap` | `--winery-layout-section-gap` | `64px` |
| `card-padding` | `--winery-layout-card-padding` | `24px` |
| `element-gap` | `--winery-layout-element-gap` | `8px` |
| `density-scale` | `--winery-layout-density-scale` | `1` |
| `density-control-height` | `--winery-layout-density-control-height` | `40px` |
| `density-row-height` | `--winery-layout-density-row-height` | `40px` |
| `density-card-padding` | `--winery-layout-density-card-padding` | `24px` |

<!-- winery:generated:spacing:end -->

<!-- winery:generated:spacingScale:start -->

| 原语档位 | 值 |
|---|---|
| `spacing.0` | `0px` |
| `spacing.1` | `4px` |
| `spacing.2` | `8px` |
| `spacing.3` | `12px` |
| `spacing.4` | `16px` |
| `spacing.6` | `24px` |
| `spacing.8` | `32px` |
| `spacing.12` | `48px` |
| `spacing.16` | `64px` |
| `spacing.24` | `96px` |
| `spacing.32` | `128px` |
| `spacing.40` | `160px` |

<!-- winery:generated:spacingScale:end -->

## Elevation & Depth

4 档阴影：`none` / `hairline` / `card` / `overlay`。层级优先用边框与表面区分，阴影只用于浮层与卡片。

**玻璃边界（Overlay-Only Glass）**：`backdrop-filter` 与玻璃配方只允许用于浮层（Modal、Popover、Dropdown、浮动导航、悬浮操作条）及明确登记的效果演示。普通布局面板、表单容器、表格、设置分组与普通数据卡片必须使用不透明中性表面（`--winery-surface` / `--winery-surface-alt`）；表单、表格和正文背后不铺装饰性网格或渐变纹理。玻璃上的文字对比度必须在实际背板复核；不支持 `backdrop-filter` 或处于 `prefers-reduced-transparency: reduce` 时退回 `--winery-surface` 实色，不靠模糊保证可读性。

<!-- winery:generated:shadow:start -->

| 阴影档位 | CSS 变量 | 值 |
|---|---|---|
| `none` | `--winery-shadow-none` | `none` |
| `hairline` | `--winery-shadow-hairline` | `0 0 0 1px rgba(28,28,28,0.10)` |
| `card` | `--winery-shadow-card` | `0 4px 20px rgba(30,50,85,0.05)` |
| `overlay` | `--winery-shadow-overlay` | `0 24px 72px rgba(20,35,65,0.18)` |

<!-- winery:generated:shadow:end -->

## Shapes

6 档圆角：card 12px / control 8px / input 8px / image 10px / nested 6px / nested-card 8px。控件与输入统一 8px，面板 12px。

**同心圆角公式**：`R_inner = max(2px, R_outer - pad)`，嵌套容器的圆角必须与外层同心收缩，避免「外圆内方」。外层 8px 控件内缩 2px 时用 `--winery-radius-nested`（6px）；外层 12px 卡片内缩 4px 时用 `--winery-radius-nested-card`（8px）；内边距 ≥ 10px 时内层改用 `--winery-radius-control` 等更小独立档位，不硬凑分数像素。当前不强制 `corner-shape: superellipse(...)`：为保证 React / Vue / Vanilla 与多浏览器一致，统一使用标准圆角；未来若引入连续曲率，只能作为渐进增强且三端同步。

<!-- winery:generated:rounded:start -->

| 圆角档位 | CSS 变量 | 值 |
|---|---|---|
| `card` | `--winery-radius-card` | `12px` |
| `control` | `--winery-radius-control` | `8px` |
| `input` | `--winery-radius-input` | `8px` |
| `image` | `--winery-radius-image` | `10px` |
| `nested` | `--winery-radius-nested` | `6px` |
| `nested-card` | `--winery-radius-nested-card` | `8px` |

<!-- winery:generated:rounded:end -->

## Motion & Micro-interaction

6 档动效令牌：feedback / navigation / surface / status / underline / media。

- 动效优先 `transform` / `opacity`，但边框、颜色、`backdrop-filter` 与 WebGL 效果不限于这两种属性。
- 采用动效时必须写清：触发条件、清理时机、动态参数、`prefers-reduced-motion` 行为、性能影响与静态降级。
- 主题反色文字/背景必须即时一致；透明入场不能遮住已获焦点的对话框；独立下划线动画不能滞后于 Tabs 选中状态。
- 动效目录与效果契约见 `@showcase/src/motion-catalog.js` 与 `@docs/ai/contracts/effects.json`。

<!-- winery:generated:motion:start -->

| 动效档位 | 时长变量 | 时长 | 缓动变量 | 缓动 |
|---|---|---|---|---|
| `feedback` | `--winery-motion-feedback-duration` | `160ms` | `--winery-motion-feedback-easing` | `ease-out` |
| `navigation` | `--winery-motion-navigation-duration` | `200ms` | `--winery-motion-navigation-easing` | `cubic-bezier(0.2,0,0,1)` |
| `surface` | `--winery-motion-surface-duration` | `280ms` | `--winery-motion-surface-easing` | `cubic-bezier(0.16,1,0.3,1)` |
| `status` | `--winery-motion-status-duration` | `160ms` | `--winery-motion-status-easing` | `ease-out` |
| `underline` | `--winery-motion-underline-duration` | `500ms` | `--winery-motion-underline-easing` | `cubic-bezier(0.16,1,0.3,1)` |
| `media` | `--winery-motion-media-duration` | `600ms` | `--winery-motion-media-easing` | `cubic-bezier(0.16,1,0.3,1)` |

<!-- winery:generated:motion:end -->

## Voice & Content Strategy

- 中文为主，克制、具体：直接说动作和事实，数字与名词要真实，不堆砌感叹号或拟人化套话。
- **禁营销式眉题（eyebrow）**：不在标题上方堆叠全大写宽字距小标签或 `01 · XXX` 装饰编号；需要标识时用 1–3 个普通名词，使用 `--winery-text-caption-size` 或正常标题层级。
- **禁解释性废话副标题**：不在标题、卡片、菜单项、设置行或画布下方垫浅灰说明句（如「在这里管理你的设置」「点击下面按钮试试」「How X looks in light mode」）。让留白、字级和真实界面状态说话。
- **动词纪律**：按钮用具体「动词 + 对象」（保存变更 / 删除项目），不用无信息的「确定 / 提交」；区分 Delete（不可逆删除）与 Remove（解除关联）、Cancel（中止流程）与 Close（关闭只读面板）。
- **错误三要素**：发生了什么 + 为什么 + 怎么修（如「保存失败：网络连接中断。检查网络后点击重试。」），不只说「操作失败」。
- **空状态公式**：一句事实 + 一个直接动作（如「暂无项目」+「新建项目」），不堆装饰插画和长篇引导。
- **数字与格式**：负数用排版减号 `−`（U+2212），缺失值用 `—`；紧凑单位中文用 `万 / 亿`、英文用 `K / M / B`；数字表格与统计值使用 `font-variant-numeric: tabular-nums`，避免刷新时跳动。
- 不使用营销套话（Elevate / Seamless / Unleash 一类），不使用 Lorem / Jane Doe / Acme / 假百分比。

## Components

frontmatter 故意省略 `components` 令牌组：组件级真相源是 `docs/ai/contracts/` 下带源码指纹的契约（如 `@docs/ai/contracts/react-core.json`），重复声明会产生第二处真相源。

- 机器入口：`@llms.txt` → `@docs/ai/README.md` → `@docs/ai/index.json`。
- 选型索引：`@docs/ai/selection-index.json`（场合 / 语气 / 视觉重量 / 不适用场景）。
- 组件登记：`@components/registry.json`；文档清单 `docs/manifest.json`。
- 代理规则：`@AGENTS.md`。

## Do's and Don'ts

**Do**

- 组件只引用 `tokens/dist/wineryui.css` 中已存在的 `--winery-*`；组件局部变量用 `--wui-<组件>-<用途>` 并在同一 CSS 文件内定义。
- 需要新颜色、尺寸、圆角或阴影时，先加 token，再改组件。
- 交互使用真实语义元素（button / input / a），保证键盘可达与焦点可见。
- 状态归属清楚：受控或非受控二选一，不伪造 change 事件，不混用原生事件与框架事件。
- 动效写清触发、清理、reduced-motion、性能与静态降级。
- 嵌套圆角按 `R_inner = max(2px, R_outer - pad)` 同心收缩；新组件按需消费 `--winery-layout-density-scale` 等四个密度变量。
- 结论区分实现、编译、行为、视觉与 AI 复现；未运行的端与环境不宣称通过。

**Don't**

- 不引入 CSS 框架或第三方 UI 库；保留自研 tokens。
- 不在组件里写死颜色、像素、圆角、阴影或字体。
- 不给普通布局面板、表单或表格套玻璃/模糊背景；不在标题上堆全大写眉题或 `01 ·` 编号；不垫解释性废话副标题。
- 不用 emoji 当功能图标；不用渐变文字做大标题；不用霓虹与外发光。
- 不把「目录里存在」当成「已验证」；不因为登记进 registry 就认为平台实现完成。
- 不把 12px 全大写标签机械套到控件上；不把 44px 写成所有场景的强制值。
- 不宣称存在 `wineryui-react` / `wineryui-vue` 等 npm 包。

## 附录：全部令牌

<!-- winery:generated:tokenCount:start -->

共 87 个变量名，5 个主题各自定义同一组名字；组件 CSS 只能引用这些名字。

<!-- winery:generated:tokenCount:end -->

<!-- winery:generated:tokenNames:start -->

`--winery-bg`、`--winery-surface`、`--winery-surface-alt`、`--winery-border`、`--winery-border-strong`、`--winery-text`、`--winery-text-secondary`、`--winery-text-muted`、`--winery-accent`、`--winery-accent-contrast`、`--winery-focus`、`--winery-danger`、`--winery-success`、`--winery-warning`、`--winery-font-display`、`--winery-font-body`、`--winery-text-display-size`、`--winery-text-display-weight`、`--winery-text-display-line-height`、`--winery-text-display-tracking`、`--winery-text-display-family`、`--winery-text-heading-lg-size`、`--winery-text-heading-lg-weight`、`--winery-text-heading-lg-line-height`、`--winery-text-heading-lg-tracking`、`--winery-text-heading-lg-family`、`--winery-text-heading-size`、`--winery-text-heading-weight`、`--winery-text-heading-line-height`、`--winery-text-heading-tracking`、`--winery-text-heading-family`、`--winery-text-subheading-size`、`--winery-text-subheading-weight`、`--winery-text-subheading-line-height`、`--winery-text-subheading-tracking`、`--winery-text-subheading-family`、`--winery-text-body-lg-size`、`--winery-text-body-lg-weight`、`--winery-text-body-lg-line-height`、`--winery-text-body-lg-tracking`、`--winery-text-body-lg-family`、`--winery-text-body-size`、`--winery-text-body-weight`、`--winery-text-body-line-height`、`--winery-text-body-tracking`、`--winery-text-body-family`、`--winery-text-label-size`、`--winery-text-label-weight`、`--winery-text-label-line-height`、`--winery-text-label-tracking`、`--winery-text-label-family`、`--winery-text-caption-size`、`--winery-text-caption-weight`、`--winery-text-caption-line-height`、`--winery-text-caption-tracking`、`--winery-text-caption-family`、`--winery-layout-base-unit`、`--winery-layout-page-max-width`、`--winery-layout-section-gap`、`--winery-layout-card-padding`、`--winery-layout-element-gap`、`--winery-layout-density-scale`、`--winery-layout-density-control-height`、`--winery-layout-density-row-height`、`--winery-layout-density-card-padding`、`--winery-radius-card`、`--winery-radius-control`、`--winery-radius-input`、`--winery-radius-image`、`--winery-radius-nested`、`--winery-radius-nested-card`、`--winery-shadow-none`、`--winery-shadow-hairline`、`--winery-shadow-card`、`--winery-shadow-overlay`、`--winery-motion-feedback-duration`、`--winery-motion-feedback-easing`、`--winery-motion-navigation-duration`、`--winery-motion-navigation-easing`、`--winery-motion-surface-duration`、`--winery-motion-surface-easing`、`--winery-motion-status-duration`、`--winery-motion-status-easing`、`--winery-motion-underline-duration`、`--winery-motion-underline-easing`、`--winery-motion-media-duration`、`--winery-motion-media-easing`

<!-- winery:generated:tokenNames:end -->
