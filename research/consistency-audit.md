# WineryUI 四端一致性审计报告

**审计范围**：11 个核心组件（Button, TextLink, SectionLabel, HairlineCard, TextField, Textarea, Checkbox, Switch, Badge, PullQuote, Divider）
**审计日期**：2026-12-10
**审计维度**：视觉样式（颜色/间距/字体/圆角/阴影）、交互行为（hover/focus/active/disabled）、无障碍（ARIA/键盘导航）

---

## 一、总体结论

| 组件 | React | Vue | Flutter | Vanilla | 一致性判定 |
|------|-------|-----|---------|---------|-----------|
| Button | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| TextLink | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| SectionLabel | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| HairlineCard | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| TextField | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| Textarea | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| Checkbox | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| Switch | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| Badge | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| PullQuote | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |
| Divider | ✅ | ✅ | ⚠️ | ✅ | **部分不一致** |

**React / Vue / Vanilla 三端高度一致**：三者共享同一份 CSS（components/css/*.css），类名即契约，视觉与交互行为完全一致。

**Flutter 端存在系统性差异**：所有 11 个组件均存在与 Web 端的不一致，主要集中在以下五类问题。

---

## 二、系统性差异（影响全部 11 个组件）

### 2.1 令牌硬编码 vs 令牌驱动

Web 端（React/Vue/Vanilla）所有样式值均通过 `--winery-*` CSS 令牌驱动，换肤只换 tokens 一层。Flutter 端大量使用硬编码数值：

| 组件 | Flutter 硬编码 | Web 端令牌 |
|------|---------------|-----------|
| Button | `EdgeInsets.symmetric(horizontal: 32, vertical: 16)` | `--winery-layout-base-unit * 4/2` |
| SectionLabel | `width: 24` | `--winery-layout-base-unit * 3` |
| HairlineCard | `fontSize: 20`, `fontWeight: w600`, `EdgeInsets.all(24)` | `--winery-text-subheading-size/weight`, `--winery-layout-card-padding` |
| Checkbox | `fontSize: 14` (label) | `--winery-text-label-size` (12px) |
| Switch | `fontSize: 14` (label) | `--winery-text-label-size` (12px) |
| Badge | `EdgeInsets.symmetric(horizontal: 8, vertical: 4)` | `--winery-layout-base-unit * 0.5/1` |
| PullQuote | `fontSize: 28`, `EdgeInsets.only(left: 24)` | `--winery-text-heading-size`, `--winery-layout-base-unit * 3` |
| Divider | `SizedBox(height: 48)` | `--winery-layout-section-gap` |

**影响**：换肤时 Flutter 端不会随 tokens 变化，需逐一手动修改。

**修复建议**：在 `winery_theme.dart` 中补充间距/字号/圆角常量，与 `tokens/themes/editorial.json` 一一对应，组件内禁止硬编码数值。

### 2.2 focus-visible 缺失

Web 端所有可交互组件均有 `focus-visible` outline（2px solid, offset 2px）。Flutter 端**无任何 focus-visible 等价实现**：

- Button：无 focus outline
- TextLink：无 focus outline
- Checkbox：无 focus outline
- Switch：无 focus outline
- TextField：依赖 Flutter 默认 focus 行为，无自定义 outline

**影响**：键盘导航用户无法看到焦点位置，违反 WCAG 2.4.7。

**修复建议**：Flutter 端为所有可交互组件添加 `Focus` widget 包裹，focus 时绘制 2px outline（`BoxDecoration(border: Border.all(...))`）。

### 2.3 disabled 状态视觉反馈缺失

Web 端 disabled 状态统一为 `opacity: 0.4`（Button）或 `opacity: 0.5`（其他组件）。Flutter 端：

- Button：仅禁用点击，无视觉 opacity 变化
- Checkbox：无 disabled 状态
- Switch：无 disabled 状态
- TextLink：无 disabled 状态

**影响**：用户无法视觉区分可交互与不可交互状态。

**修复建议**：Flutter 端 disabled 时统一添加 `Opacity(opacity: 0.4, child: ...)` 包裹。

### 2.4 prefers-reduced-motion 缺失

Web 端所有带动画的组件均有 `@media (prefers-reduced-motion: reduce)` 降级。Flutter 端**无任何 reduced-motion 处理**：

- Button hover 反色：AnimatedContainer 160ms
- TextLink 下划线展开：ScaleTransition 500ms
- HairlineCard 图片放大：AnimatedScale 600ms
- Checkbox/Switch 状态切换：AnimatedContainer 160ms

**影响**：前庭敏感用户无法关闭动画。

**修复建议**：Flutter 端检测 `MediaQuery.of(context).disableAnimations`，为 true 时将所有动画 duration 设为 `Duration.zero`。

### 2.5 ARIA 属性缺失

Web 端：
- Switch：`role="switch"`
- Checkbox：原生 `<input type="checkbox">`（隐式 ARIA）
- PullQuote：`<blockquote>` + `<footer>`（语义 HTML）
- Divider：`<hr>`（语义 HTML）

Flutter 端：
- Switch：**无 `role="switch"`** 等价语义
- Checkbox：**无 `Semantics` 标注**（GestureDetector 无角色信息）
- PullQuote：**无 `Semantics` 标注**（纯 Container 堆叠）
- Divider：**无 `Semantics` 标注**（SizedBox + ColoredBox）

**影响**：屏幕阅读器无法识别组件语义。

**修复建议**：Flutter 端为所有组件添加 `Semantics` widget，标注 role、label、state。

---

## 三、逐组件差异明细

### 3.1 Button

| 维度 | Web (React/Vue/Vanilla) | Flutter | 差异 |
|------|------------------------|---------|------|
| hover | solid↔outline 反色（CSS :hover） | MouseRegion + xor 逻辑 | ✅ 行为一致 |
| focus | focus-visible outline 2px | ❌ 无 | **不一致** |
| disabled | opacity 0.4 + cursor not-allowed | ❌ 无视觉反馈 | **不一致** |
| 圆角 | `--winery-radius-control` (0) | `WineryShape.zero` | ✅ 一致 |
| 字体 | `--winery-text-label-*` 令牌 | 硬编码 `fontSize: labelSize` | ⚠️ 值一致但来源不同 |
| padding | 令牌驱动 `base-unit * 4/2` | 硬编码 `32/16` | **不一致** |
| reduced-motion | ✅ 有 | ❌ 无 | **不一致** |

### 3.2 TextLink

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| hover 下划线 | `::after` scaleX(0→1) 500ms | ScaleTransition 500ms | ✅ 行为一致 |
| focus | focus-visible outline | ❌ 无 | **不一致** |
| disabled | opacity 0.5 | ❌ 无 | **不一致** |
| accent 色 | `--winery-accent` | `WineryColors.mauve` | ✅ 值一致 |
| reduced-motion | ✅ 有 | ❌ 无 | **不一致** |

### 3.3 SectionLabel

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 前置横线 | `::before` 24px 1px `--winery-text` | `Container(width: 24, height: 1, color: ink)` | ✅ 视觉一致 |
| 文字色 | `--winery-text-secondary` | `WineryColors.graphite` | ✅ 值一致 |
| 横线宽度 | 令牌 `base-unit * 3` | 硬编码 24 | **不一致**（来源） |
| 间距 | 令牌 `base-unit * 1.5` | 硬编码 12 | **不一致**（来源） |

### 3.4 HairlineCard

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 顶部线 | 1px `--winery-border` hover→`--winery-border-strong` | AnimatedContainer hairline→hairlineHover | ✅ 行为一致 |
| 图片放大 | scale(1.02) 600ms | AnimatedScale 1.02 600ms | ✅ 行为一致 |
| 标题字号 | `--winery-text-subheading-size` (20px) | 硬编码 20 | ⚠️ 值一致但来源不同 |
| 标题字重 | `--winery-text-subheading-weight` (500) | 硬编码 w600 | **不一致**（500 vs 600） |
| meta 字号 | `--winery-text-label-size` (12px) | 硬编码 12 | ⚠️ 值一致但来源不同 |
| padding | `--winery-layout-card-padding` | 硬编码 24 | **不一致**（来源） |
| reduced-motion | ✅ 有 | ❌ 无 | **不一致** |

### 3.5 TextField

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 底部线 | 1px `--winery-border` focus→`--winery-text` | OutlineInputBorder borderSide | ✅ 行为一致 |
| error 态 | `--winery-danger` | `WineryColors.error` | ✅ 值一致 |
| label | CSS `text-transform: uppercase` | `label?.toUpperCase()` | ✅ 行为一致 |
| hint 色 | `--winery-text-muted` | `WineryColors.graphite` | ⚠️ 色值可能不同 |
| contentPadding | 令牌 `base-unit * 1` | 硬编码 `vertical: 12` | **不一致**（来源） |

### 3.6 Textarea

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| resize | `resize: vertical` | ❌ 无（Flutter 不支持） | **不一致**（平台限制） |
| min-height | `base-unit * 10` | ❌ 无 | **不一致** |
| 多行实现 | `<textarea rows={4}>` | `maxLines: null` | ⚠️ 行为近似 |

### 3.7 Checkbox

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 尺寸 | 16px (`base-unit * 2`) | 16px | ✅ 一致 |
| 勾选色 | `--winery-text` 填充 + `--winery-accent-contrast` 对勾 | `WineryColors.ink` + `WineryColors.paper` | ✅ 一致 |
| focus | focus-visible outline | ❌ 无 | **不一致** |
| disabled | opacity 0.5 | ❌ 无 | **不一致** |
| label 字号 | `--winery-text-label-size` (12px) | 硬编码 14 | **不一致** |
| label 色 | `--winery-text-secondary` | `WineryColors.ink` | **不一致** |
| 对勾实现 | CSS `::after` border 旋转 45° | CustomPaint Path | ✅ 视觉一致 |
| reduced-motion | ✅ 有 | ❌ 无 | **不一致** |

### 3.8 Switch

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 轨道尺寸 | 40×20 (`base-unit * 5/2.5`) | 40×20 | ✅ 一致 |
| 滑钮 | 14px, translateX(20px) | 14px, AnimatedAlign centerLeft→centerRight | ✅ 行为一致 |
| role | `role="switch"` | ❌ 无 | **不一致** |
| focus | focus-visible outline | ❌ 无 | **不一致** |
| disabled | opacity 0.5 | ❌ 无 | **不一致** |
| label 字号 | `--winery-text-label-size` (12px) | 硬编码 14 | **不一致** |
| label 色 | `--winery-text-secondary` | `WineryColors.ink` | **不一致** |
| 代码问题 | — | `AnimatedContainer` 同时设 `color` 和 `decoration.color`（冲突） | **Bug** |

### 3.9 Badge

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 边框 | 1px `--winery-border-strong` | 1px `WineryColors.ink` | ⚠️ 色值可能不同 |
| accent 色 | `--winery-accent` | `WineryColors.mauve` | ✅ 值一致 |
| padding | 令牌 `base-unit * 0.5/1` | 硬编码 `8/4` | **不一致**（来源） |
| white-space | `nowrap` | ❌ 无 | **不一致**（Flutter 默认不折行） |

### 3.10 PullQuote

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 左边线 | 2px `--winery-text` | 2px `WineryColors.ink` | ✅ 一致 |
| 引号色 | `--winery-accent` | `WineryColors.mauve` | ✅ 一致 |
| 引号字号 | `heading-size * 1.5` | `28 * 1.5 = 42` | ✅ 值一致 |
| 正文字号 | `--winery-text-heading-size` (24px) | 硬编码 28 | **不一致** |
| cite 字号 | `--winery-text-label-size` (12px) | 硬编码 12 | ⚠️ 值一致但来源不同 |
| padding | 令牌 `base-unit * 4/3` | 硬编码 `left: 24` | **不一致**（来源） |

### 3.11 Divider

| 维度 | Web | Flutter | 差异 |
|------|-----|---------|------|
| 线色 | `--winery-border` | `WineryColors.hairline` | ✅ 一致 |
| 线宽 | 1px | 1px | ✅ 一致 |
| spacing | `--winery-layout-section-gap` | 硬编码 48 | **不一致**（来源） |

---

## 四、修复优先级建议

### P0（必须修复）
1. **Flutter focus-visible**：所有可交互组件添加焦点 outline
2. **Flutter disabled 视觉反馈**：统一 opacity 0.4
3. **Flutter Switch AnimatedContainer 冲突**：移除重复的 `color` 属性

### P1（应当修复）
4. **Flutter 令牌硬编码**：全部改为 `winery_theme.dart` 常量，与 JSON tokens 一一对应
5. **Flutter prefers-reduced-motion**：检测系统设置，动画降级
6. **Flutter ARIA/Semantics**：为所有组件添加语义标注

### P2（建议修复）
7. **Flutter Checkbox/Switch label 字号**：14px → 12px（与 Web 端 `--winery-text-label-size` 对齐）
8. **Flutter Checkbox/Switch label 颜色**：`ink` → `graphite`（与 Web 端 `--winery-text-secondary` 对齐）
9. **Flutter PullQuote 正文字号**：28 → 24（与 `--winery-text-heading-size` 对齐）
10. **Flutter HairlineCard 标题字重**：w600 → w500（与 `--winery-text-subheading-weight` 对齐）

---

## 五、一致的部分（无需修复）

- **React / Vue / Vanilla 三端**：完全一致，共享同一份 CSS，类名即契约
- **Flutter 圆角纪律**：全部 `WineryShape.zero`，与 Web 端 `--winery-radius-control` (0) 一致
- **Flutter 颜色值**：ink/paper/graphite/mauve/hairline 与 editorial.json 一致
- **Flutter 动画时长**：feedback 160ms / underline 500ms / media 600ms 与 CSS 令牌一致
- **Flutter hover 行为**：Button 反色、TextLink 下划线展开、HairlineCard 图片放大，行为与 Web 端一致

---

*报告生成时间：2026-12-10*
*审计方法：逐文件源码对比，共享 CSS 为视觉真相源*
