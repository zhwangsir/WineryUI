# WineryUI 学习日志

> 持续学习参考网站的最佳实践，并应用到 WineryUI 官网。

---

## 2026-12-10 · 第一轮学习

### 1. Element Plus (element-plus.org)

**学到了什么：**
- 文档结构：每个组件独立页面，包含「示例」+「API」+「设计变量」三段式
- API 表格：Props / Events / Slots / CSS Variables 四表并列
- 组件总览页按「通用 / 布局 / 数据展示 / 数据录入 / 反馈 / 导航」分类
- 每个示例都有「代码 + 预览」并排展示，支持一键复制

**如何应用到 WineryUI：**
- ✅ 已有：manifest.json 含 props/events/slots/cssVariables 四表
- ✅ 已有：Docs.jsx 按分类展示组件
- 改进：示例页增加「设计说明」区块，解释为什么这样设计（对标 Element Plus 的 designNotes）

### 2. Ant Design (ant.design)

**学到了什么：**
- 「当为 / 不为」模式：每个组件有明确的「何时使用」和「何时不使用」指南
- 设计令牌体系：Color / Typography / Spacing / Border Radius / Motion 五类令牌
- 组件 Changelog：每个组件有独立的版本变更记录
- 设计规范页：全局性的设计原则（如「一致性」「反馈」「效率」「容错」）

**如何应用到 WineryUI：**
- ✅ 已有：tokens/base.json 含完整令牌体系
- 改进：Guide 页增加「组件选择指南」，明确每个组件的适用场景
- 改进：Guide 页增加「无障碍」章节，记录键盘交互规范

### 3. TDesign (tdesign.tencent.com)

**学到了什么：**
- 设计令牌分层：Base → Semantic → Component 三层架构
- 组件文档含「设计走查」清单：开发完成后对照检查
- 暗色模式通过 data-theme 属性切换，令牌自动响应

**如何应用到 WineryUI：**
- ✅ 已有：tokens/base + themes/ 分层结构
- ✅ 已有：data-winery-theme 属性切换

### 4. Arco Design (arco.design)

**学到了什么：**
- 视觉设计强调「克制」：大量留白、细线边框、单一强调色
- 组件状态完整：default / hover / focus / active / disabled / error / loading
- 图标系统：线性图标 + 填充图标双模式

**如何应用到 WineryUI：**
- ✅ 已有：editorial-monocle 风格强调克制
- 改进：组件文档增加「状态矩阵」展示所有状态

### 5. style-atlas (weepwood.github.io/style-atlas/)

**学到了什么：**
- 动效节奏四档：120ms（即时反馈）/ 200ms（导航）/ 300ms（容器）/ 500ms（强调）
- 缓动曲线：ease-out 用于退出，emphasized 用于进入
- 客户端图鉴：按操作系统分类展示原生 UI 风格

**如何应用到 WineryUI：**
- ✅ 已有：Motion.jsx 含 MOTION_TIERS 六档
- 改进：Guide 页「动效」章节增加节奏原则说明

### 6. stylekit (github.com/AnxForever/stylekit)

**学到了什么：**
- 视觉风格库：开源的 CSS 变量集合，按风格分类
- 令牌命名规范：--{category}-{property}-{variant}

**如何应用到 WineryUI：**
- ✅ 已有：--winery-{category}-{property} 命名规范

### 7. shadcn/ui

**学到了什么：**
- 注册表模式：组件不是 npm 包，而是复制粘贴的源码
- 主题通过 CSS 变量实现，无需重新构建
- 「Blocks」概念：预组装的完整页面片段

**如何应用到 WineryUI：**
- ✅ 已有：Playground 页面支持实时预览
- 改进：考虑增加「Blocks」概念，提供完整页面模板

### 8. Radix Primitives

**学到了什么：**
- 无样式基元：只提供行为（焦点管理、键盘导航、ARIA），不提供视觉
- 组合模式：复杂组件由简单基元组合而成
- 键盘交互规范：每个组件有明确的键盘操作文档

**如何应用到 WineryUI：**
- 改进：Guide 页增加「无障碍」章节，记录每个交互组件的键盘操作
- 改进：组件文档增加 ARIA 角色说明

### 9. Base UI

**学到了什么：**
- 焦点管理：Modal / Dropdown / Tooltip 的焦点陷阱实现
- 浮动 UI：Popover / Tooltip / Select 的定位策略
- 受控 / 非受控双模式

**如何应用到 WineryUI：**
- ✅ 已有：Modal 组件含焦点管理
- 改进：文档中明确说明受控 / 非受控用法

---

## 应用记录

| # | 最佳实践 | 来源 | 应用位置 | 状态 |
|---|---------|------|---------|------|
| 1 | 无障碍键盘交互文档 | Radix / Base UI | Guide.jsx「无障碍」章节 | ✅ 已应用 |
| 2 | 组件选择指南（何时使用/何时不使用） | Ant Design | Guide.jsx「组件选择」章节 | ✅ 已应用 |
| 3 | 动效节奏原则 | style-atlas | Guide.jsx「动效」章节增强 | ✅ 已应用 |


---

## 2026-12-10 · 第二轮学习

### 1. TDesign 设计令牌（三层架构）

**学到了什么：**
- 令牌分三层：Base（设计原语）→ Semantic（语义映射）→ Component（组件专用）
- Component 层引用 Semantic 层，不直接写死数值
- 换肤只换 Semantic 层，Component 层自动响应

**如何应用到 WineryUI：**
- ✅ 已有：tokens/base.json（Base 层）+ tokens/themes/（Semantic 层）+ tokens/dist/（构建产物）
- 新增：tokens/components/button.json + tokens/components/modal.json（Component 层）

### 2. shadcn/ui 注册表模式（复制代码增强）

**学到了什么：**
- 复制按钮支持多格式：JSX / HTML / CSS
- 下拉菜单选择格式，而非单一按钮

**如何应用到 WineryUI：**
- 改进：Docs.jsx CopyButton 增加下拉菜单，支持「复制 JSX」和「复制 HTML」

### 3. Base UI 焦点陷阱

**学到了什么：**
- Modal / Drawer / Popover 需要焦点陷阱：Tab 键循环在容器内
- Escape 关闭，焦点返回触发元素
- 首个可聚焦元素自动获得焦点

**如何应用到 WineryUI：**
- 改进：Modal 组件增加完整焦点陷阱实现

### 4. Ant Design Changelog（组件变更日志）

**学到了什么：**
- 每个组件有独立的版本变更记录
- 记录格式：版本号 + 日期 + 变更内容

**如何应用到 WineryUI：**
- 改进：CHANGELOG.md 增加「组件变更日志」章节，覆盖全部 22 个组件

### 5. Arco Design 状态矩阵

**学到了什么：**
- 每个组件覆盖完整状态：default / hover / focus / active / disabled / loading / error
- 状态矩阵表格化展示，明确每个状态的视觉和触发方式

**如何应用到 WineryUI：**
- 改进：Guide 页增加「状态矩阵」章节，覆盖 Button / TextField / Switch

---

## 第二轮应用记录

| # | 最佳实践 | 来源 | 应用位置 | 状态 |
|---|---------|------|---------|------|
| 1 | 令牌三层架构（Component 层） | TDesign | tokens/components/button.json + modal.json | ✅ 已应用 |
| 2 | 复制代码多格式下拉菜单 | shadcn/ui | Docs.jsx CopyButton | ✅ 已应用 |
| 3 | 焦点陷阱（Tab 循环 + Escape + 焦点返回） | Base UI | components/react/modal.jsx | ✅ 已应用 |
| 4 | 组件变更日志 | Ant Design | CHANGELOG.md | ✅ 已应用 |
| 5 | 状态矩阵表格 | Arco Design | Guide.jsx「状态矩阵」章节 | ✅ 已应用 |


---

## 2026-12-10 · 第三轮学习

### 1. Element Plus 主题定制（暗色/亮色无缝切换）

**学到了什么：**
- Element Plus 使用 CSS 变量 + data 属性切换主题
- 主题切换时所有使用 CSS 变量的元素自动响应
- 需要添加 transition 属性实现平滑过渡

**如何应用到 WineryUI：**
- ✅ 已有：data-winery-theme 属性 + CSS 变量系统
- 改进：showcase.css 添加全局 transition，主题切换时 background/color/border/box-shadow 平滑过渡

### 2. Ant Design 设计走查清单

**学到了什么：**
- 设计走查分四维度：视觉、交互、无障碍、性能
- 每个维度有明确的检查项和通过标准
- 走查记录应存档，确保可追溯

**如何应用到 WineryUI：**
- 新增：research/design-walkthrough.md，四维度走查清单（视觉 8 项 / 交互 8 项 / 无障碍 8 项 / 性能 7 项）

### 3. TDesign 设计令牌验证

**学到了什么：**
- 验证脚本扫描组件文件，检查是否存在硬编码值
- 硬编码模式：十六进制颜色、rgb()、px、rem、em、font-family、border-radius、box-shadow
- 令牌模式：var(--winery-*)

**如何应用到 WineryUI：**
- 新增：scripts/validate-tokens.js，扫描 components/ 目录，报告违规

### 4. style-atlas 客户端图鉴（风格对比）

**学到了什么：**
- 不同视觉风格有明确的色板、字体、适用场景
- 风格切换只换令牌层，组件零改动
- 风格对比表格化展示，便于选择

**如何应用到 WineryUI：**
- 改进：Guide.jsx 新增「风格对比」章节，对比 editorial / dark-console 两种内置风格

### 5. shadcn/ui Blocks（页面模板）

**学到了什么：**
- Blocks 是组件组合方案，不是预制页面
- 常见模板：登录页、仪表盘、设置页
- 模板共享同一套令牌，换肤自动响应

**如何应用到 WineryUI：**
- 改进：Guide.jsx 新增「页面模板」章节，描述登录页/仪表盘/设置页的组件组合方案

---

## 第三轮应用记录

| # | 最佳实践 | 来源 | 应用位置 | 状态 |
|---|---------|------|---------|------|
| 1 | 主题无缝切换（CSS transition） | Element Plus | showcase.css | ✅ 已应用 |
| 2 | 设计走查清单（四维度） | Ant Design | research/design-walkthrough.md | ✅ 已应用 |
| 3 | 令牌验证脚本 | TDesign | scripts/validate-tokens.js | ✅ 已应用 |
| 4 | 风格对比展示区 | style-atlas | Guide.jsx「风格对比」章节 | ✅ 已应用 |
| 5 | 页面模板概念 | shadcn/ui | Guide.jsx「页面模板」章节 | ✅ 已应用 |

---

## 2026-12-10 · 第四轮学习

### 1. Element Plus 国际化（i18n）

**学到了什么：**
- i18n 需要语言文件结构（zh-CN / en-US / ja-JP）
- 语言切换需要持久化（localStorage）
- 组件本身不包含文本，所有文本由使用者提供

**如何应用到 WineryUI：**
- 改进：Guide.jsx「国际化」章节增强，添加语言文件结构、语言切换示例、支持语言表格

### 2. Ant Design 暗色模式（对比度设计）

**学到了什么：**
- 暗色模式不是颜色反转，需要重新设计语义色映射
- 强调色在暗色背景下需要提高亮度
- 阴影在暗色主题中改用边框或背景色差替代
- WCAG AA 对比度要求：正文 4.5:1，大号文字 3:1

**如何应用到 WineryUI：**
- 改进：Guide.jsx「暗色模式」章节增强，添加对比度设计原则表格、暗色模式不是颜色反转原则

### 3. TDesign 响应式设计

**学到了什么：**
- 移动优先：先写小屏样式，再用 media query 增强大屏
- 断点系统：xs / sm / md / lg / xl
- 间距令牌：使用 clamp() 实现流式缩放
- 容器查询：组件级响应式使用 @container 而非 @media

**如何应用到 WineryUI：**
- 新增：Guide.jsx「响应式设计」章节，断点系统表格、令牌驱动间距、使用原则

### 4. style-atlas 动效实验室

**学到了什么：**
- 6 种动效类型：spinner / pulse / shake / bounce / fade / slide
- 每种动效有明确的 CSS 实现、时长、适用场景
- 无障碍门禁：prefers-reduced-motion: reduce

**如何应用到 WineryUI：**
- 改进：Guide.jsx「动效」章节增强，添加动效类型表格、CSS Keyframe 示例、无障碍门禁

### 5. shadcn/ui 代码复制增强

**学到了什么：**
- 复制按钮支持多格式：JSX / HTML / 格式化 / 带行号
- 格式化：缩进 + 换行
- 行号：每行前添加序号

**如何应用到 WineryUI：**
- 改进：Docs.jsx CopyButton 增加「复制（格式化）」和「复制（带行号）」选项

---

## 第四轮应用记录

| # | 最佳实践 | 来源 | 应用位置 | 状态 |
|---|---------|------|---------|------|
| 1 | 国际化增强（语言文件/切换/表格） | Element Plus | Guide.jsx「国际化」章节 | ✅ 已应用 |
| 2 | 暗色模式对比度设计 | Ant Design | Guide.jsx「暗色模式」章节 | ✅ 已应用 |
| 3 | 响应式设计（断点/间距/原则） | TDesign | Guide.jsx「响应式设计」章节 | ✅ 已应用 |
| 4 | 动效实验室（6种类型/CSS/门禁） | style-atlas | Guide.jsx「动效」章节 | ✅ 已应用 |
| 5 | 代码复制增强（格式化/行号） | shadcn/ui | Docs.jsx CopyButton | ✅ 已应用 |

## 第五轮学习记录

### 1. Radix UI — Portal 与浮层模式

**学到了什么：**
- Modal、Tooltip、Popover、Dropdown 等浮层组件需要 React Portal 脱离父容器
- Portal 将浮层渲染到 document.body，绕过 z-index 和 overflow 限制
- 何时使用 Portal：需要覆盖其他元素或超出父容器边界的组件

**如何应用到 WineryUI：**
- 新增：Guide.jsx「Portal 与浮层」章节，Portal API、何时使用、WineryUI 实践

### 2. Material Design 3 — 动态色彩与色调面板

**学到了什么：**
- HCT 色彩空间（Hue 色相 / Chroma 彩度 / Tone 明度）
- 每个色相 13 个色调（0/10/20/.../100），表面变体从中选取
- 色调差 ≥ 40 保证 WCAG AA 对比度

**如何应用到 WineryUI：**
- 新增：Guide.jsx「动态色彩」章节，色调面板结构、WineryUI 映射、对比度保证

### 3. Ant Design 5 — 主题算法管道

**学到了什么：**
- 令牌管道四层：Seed → Map → Alias → Component
- 一个种子色通过算法自动派生完整主题
- 算法派生 vs 手动覆盖：一致性 vs 灵活性

**如何应用到 WineryUI：**
- 新增：Guide.jsx「主题算法」章节，令牌管道四层、算法派生 vs 手动覆盖

### 4. Radix UI — 组合模式与 asChild

**学到了什么：**
- 复杂组件 = 多个基元的组合，每个基元只负责一个职责
- asChild 让基元将行为合并到任意元素上，避免多余 wrapper
- 组合 vs 单体：灵活性 vs 简单性

**如何应用到 WineryUI：**
- 新增：Guide.jsx「组合模式」章节，组合原则、asChild 模式、组合 vs 单体

### 5. Material Design 3 — 状态层

**学到了什么：**
- hover / focus / pressed / dragged 使用同色半透明遮罩
- 遮罩透明度：hover 8% / focus 12% / pressed 12% / dragged 16%
- 状态层保持色相一致，语义清晰

**如何应用到 WineryUI：**
- 新增：Guide.jsx「状态层」章节，状态层令牌、CSS 实现、状态层 vs 颜色切换

---

## 第五轮应用记录

| # | 最佳实践 | 来源 | 应用位置 | 状态 |
|---|---------|------|---------|------|
| 1 | Portal 与浮层模式 | Radix UI | Guide.jsx「Portal 与浮层」章节 | ✅ 已应用 |
| 2 | 动态色彩与色调面板 | Material Design 3 | Guide.jsx「动态色彩」章节 | ✅ 已应用 |
| 3 | 主题算法管道 | Ant Design 5 | Guide.jsx「主题算法」章节 | ✅ 已应用 |
| 4 | 组合模式与 asChild | Radix UI | Guide.jsx「组合模式」章节 | ✅ 已应用 |
| 5 | 状态层 | Material Design 3 | Guide.jsx「状态层」章节 | ✅ 已应用 |
