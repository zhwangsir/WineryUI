# WineryUI 组件设计走查清单

> 来源：Ant Design 设计走查四维度

## 一、视觉走查（Visual）

| 检查项 | 标准 | 通过 |
|--------|------|------|
| 颜色是否全部来自 tokens | 零字面值，全部引用 --winery-* 变量 | ☐ |
| 间距是否使用间距令牌 | 全部引用 --winery-layout-* 变量 | ☐ |
| 圆角是否使用圆角令牌 | 全部引用 --winery-radius-* 变量 | ☐ |
| 阴影是否使用阴影令牌 | 全部引用 --winery-shadow-* 变量 | ☐ |
| 字体是否使用字族令牌 | 全部引用 --winery-font-* 变量 | ☐ |
| 字号是否使用字阶令牌 | 全部引用 --winery-text-* 变量 | ☐ |
| 动效是否使用动效令牌 | 全部引用 --winery-motion-* 变量 | ☐ |
| 暗色主题下视觉是否正常 | 对比度 ≥ 4.5:1（WCAG AA） | ☐ |

## 二、交互走查（Interaction）

| 检查项 | 标准 | 通过 |
|--------|------|------|
| 所有可交互元素有 hover 反馈 | cursor: pointer + 视觉变化 | ☐ |
| 所有可交互元素有 focus 样式 | focus-visible 轮廓可见 | ☐ |
| 所有可交互元素有 active 反馈 | 按下状态视觉变化 | ☐ |
| 禁用状态视觉明确 | opacity 降低 + cursor: not-allowed | ☐ |
| 加载状态有明确反馈 | skeleton / spinner / disabled | ☐ |
| 错误状态视觉明确 | 红色边框 + 错误提示文字 | ☐ |
| 空状态有明确引导 | 空状态插图 + 操作按钮 | ☐ |
| 过渡动画时长合理 | 120ms–320ms，无超过 500ms 的等待 | ☐ |

## 三、无障碍走查（Accessibility）

| 检查项 | 标准 | 通过 |
|--------|------|------|
| 键盘可访问 | Tab 键可聚焦所有可交互元素 | ☐ |
| 焦点顺序合理 | 从左到右、从上到下 | ☐ |
| 焦点可见 | focus-visible 轮廓清晰 | ☐ |
| ARIA 标签完整 | 所有交互元素有 aria-label 或 aria-labelledby | ☐ |
| 颜色对比度达标 | 正文 ≥ 4.5:1，大文字 ≥ 3:1 | ☐ |
| 屏幕阅读器兼容 | 语义化 HTML + ARIA 角色正确 | ☐ |
| 焦点陷阱（Modal/Drawer） | Tab 循环在容器内，Escape 关闭 | ☐ |
| 焦点返回（Modal/Drawer） | 关闭后焦点回到触发元素 | ☐ |

## 四、性能走查（Performance）

| 检查项 | 标准 | 通过 |
|--------|------|------|
| 无不必要的重渲染 | React.memo / useMemo / useCallback 正确使用 | ☐ |
| 图片有 lazy loading | loading="lazy" 或 Intersection Observer | ☐ |
| 动画使用 GPU 加速 | transform / opacity，避免 layout thrashing | ☐ |
| 无内存泄漏 | useEffect 清理函数正确 | ☐ |
| 首屏加载时间 < 2s | LCP < 2.5s（Good） | ☐ |
| CLS < 0.1 | 无布局偏移 | ☐ |
| 包体积合理 | 按需加载，无多余依赖 | ☐ |

## 使用方法

1. 每个组件发布前，逐项走查以上四维度
2. 全部通过后标记 ☑，任一不通过则修复后重新走查
3. 走查记录存入 `research/walkthrough-log.md`
