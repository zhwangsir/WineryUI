# WineryUI 官网改进方案 v2

## 一、目标定义

**核心目标**：官网本身就是一个优秀的 WineryUI 演示——别人看官网就知道这个库是专业的。

**验收标准**：
1. 官网视觉达到 Element Plus / Ant Design 级别
2. 每个组件有 3-5 个可交互示例
3. 文档完整：API 表、代码示例、设计说明
4. 使用 WineryUI 自己的组件和 tokens 构建官网
5. 四端一致：React / Vue / Flutter / Vanilla

---

## 二、最新技术栈（2026-12 调研）

### 2.1 核心框架
| 技术 | 最新版本 | 用途 |
|------|---------|------|
| React | 19 | 主框架 |
| Vue | 3.5.47 | 双框架并行 |
| Vite | 8.4.2 | 构建工具 |
| Next.js | 16.5.0 | SSR/SSG（可选） |

### 2.2 样式与动画
| 技术 | 最新版本 | 用途 |
|------|---------|------|
| Tailwind CSS | 4.3.5 | 原子化 CSS（参考，不直接使用） |
| Motion | 15.0.1 | 动画库（React/Vue/JavaScript） |
| shadcn/ui | 4.24.1 | 组件注册表（参考模式） |

### 2.3 组件基元
| 技术 | 版本 | 特点 |
|------|------|------|
| Radix Primitives | latest | 无样式、无障碍、组合模式 |
| Base UI | 1.9.0 | 无障碍、组合、自定义 |

---

## 三、学习清单

### 3.1 视觉设计（style-atlas + stylekit）
- **动效节奏**：120-160ms（即时反馈）、180-240ms（导航）、240-320ms（容器展开）、160-220ms（状态提示）
- **Token 架构**：颜色/间距/字体/动效全部定义在 CSS 变量
- **风格对比**：30 种视觉语言的布局、材质、字体、动效

### 3.2 文档结构（Element Plus + Ant Design）
- **独立组件页**：每个组件一个页面，含示例、API 表、设计说明
- **多示例**：基础用法、变体、状态、组合、最佳实践
- **代码示例**：可复制的代码片段 + 实时预览
- **指南文档**：安装、快速开始、主题定制、暗色模式、国际化

### 3.3 组件基元（Radix + Base UI + shadcn/ui）
- **无样式基元**：组件只提供结构和行为，样式完全自由定制
- **组合模式**：复合组件（DataTable.Root > Toolbar > Content > Pagination）
- **无障碍**：ARIA 标签、键盘导航、焦点管理

### 3.4 动画（Motion v15）
- **React**: `<motion.div animate={{ x: 100 }} transition={{ type: "spring" }} />`
- **JavaScript**: `animate(".box", { x: 100 }, { type: "spring", bounce: 0.3 })`
- **Vue**: `<motion.div :animate="{ x: 100 }" :transition="{ type: 'spring' }" />`
- **特性**：Layout animation、Scroll animations、AnimatePresence、Gestures

### 3.5 液态玻璃（Unlimited-SVG + Glass3D）
- **WebGL2 着色器**：折射 + 模糊 + 高光
- **CSS 降级**：无 WebGL2 时用 backdrop-filter
- **SVG 路径**：动态形状变形

---

## 四、实施计划

### P0：官网视觉升级（本周）
1. **Hero 区域**：Oversized Display + ambient pulse + 液态玻璃背景
2. **组件网格**：Bento 不对称布局，替代等宽卡片
3. **导航**：侧边栏组件分类 + 搜索 + 主题切换
4. **动效**：应用 Motion v15 + style-atlas 的四档动效节奏

### P1：文档完善（下周）
1. **独立组件页**：22 个组件各一个页面
2. **多示例**：每组件 3-5 个示例（基础/变体/状态/组合）
3. **API 表**：props、事件、插槽、CSS 变量
4. **代码示例**：可复制 + 实时预览

### P2：组件增强（持续）
1. **液态玻璃**：集成 Unlimited-SVG 或 WebGL2
2. **动画组件**：集成 Motion v15，添加微交互
3. **无障碍**：ARIA、键盘导航、焦点管理（参考 Radix/Base UI）
4. **四端一致**：React / Vue / Flutter / Vanilla 同像素

### P3：生态完善（长期）
1. **主题定制器**：实时预览 + 代码生成
2. **Playground**：在线编辑 + 实时预览
3. **CLI 工具**：组件脚手架 + 代码生成
4. **文档站**：独立域名 + SEO 优化

---

## 五、技术约束

- **框架**：React 19 + Vue 3.5 双框架并行
- **构建**：Vite 8
- **动画**：Motion v15（React/Vue/JavaScript）
- **样式**：CSS 自定义属性（Design Tokens），不用任何 CSS 框架
- **组件**：自研，四件套交付（CSS 共享层 + React + Vue + Flutter）
- **方向**：editorial-monocle（印刷杂志感），不换方向

---

## 六、验收标准

1. **视觉**：官网截图与 Element Plus 官网对比，不输
2. **文档**：每个组件页有 3+ 示例 + API 表 + 代码示例
3. **交互**：所有组件可点击、可交互、有反馈
4. **代码**：官网本身使用 WineryUI 的组件和 tokens
5. **性能**：Lighthouse 90+ 分
6. **动画**：使用 Motion v15，动效节奏符合 style-atlas 标准
