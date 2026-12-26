# WineryUI · L0 速查卡

> 最小入口（≤2.5KB）。下钻：L1 `docs/ai/README.md` → L2 `docs/ai/index.json`、`contracts/*.json` → L3 源码。

## 五条红线（MUST）
1. **源码分发**：无 `wineryui-react` / `wineryui-vue` npm 包；拷源码并引入 `tokens/dist/wineryui.css`，根节点挂 `data-winery-theme`（默认 `editorial`，深色 `dark-console`）。
2. **令牌唯一**：组件 CSS 只引用 `tokens/dist/wineryui.css` 已有的 `--winery-*`；局部变量 `--wui-<组件>-<用途>` 同文件定义；不写死颜色、像素、圆角、阴影、字体。
3. **状态真实**：受控/非受控二选一，不伪造 change；`legacy-awaiting-contract` 与 `metadata-only` 不代表已验证，不宣称未运行的端/设备/读屏通过。
4. **几何与玻璃**：嵌套圆角 `R_inner = max(2px, R_outer - pad)`；玻璃/`backdrop-filter` 只用于浮层，面板、表单、表格用不透明 `--winery-surface`；同页只用一种 `data-winery-density`。
5. **反 slop 微文案**：禁标题上堆全大写眉题或 `01 ·` 编号；禁解释性废话副标题；错误写「发生了什么 + 为什么 + 怎么修」；按钮用「动词 + 对象」，区分 Delete/Remove、Cancel/Close。

## 核心令牌
表面 `--winery-bg` / `--winery-surface` / `--winery-surface-alt`；边界 `--winery-border` / `--winery-border-strong`；文字 `--winery-text` / `--winery-text-secondary` / `--winery-text-muted`；强调 `--winery-accent` / `--winery-accent-contrast` / `--winery-focus`；圆角 `--winery-radius-control`(8px) / `--winery-radius-card`(12px) / `--winery-radius-nested`(6px) / `--winery-radius-nested-card`(8px)；间距 `--winery-layout-base-unit`(8px) 与 `--winery-layout-density-scale` 等密度变量。

## 最小接入
```jsx
import '../tokens/dist/wineryui.css';
import { Button } from '../components/react/button.jsx';
// <div data-winery-theme="editorial"><Button type="submit">保存变更</Button></div>
```
Vue 同名组件在 `components/vue/*.vue`，API 以 `docs/ai/contracts/*-vue.json` 为准。

## MCP 工具（`npm run mcp`）
`list_components` → `select_component` → `get_component` → `get_install_plan`；`search` 检索；`get_component_source` 读源码；`list_tokens` / `get_component_tokens` 查令牌；`list_motion` 查动效；`get_a2ui_mapping` 查 A2UI。

## 验证
`npm run check`（测试 + 令牌 + DESIGN.md + 离线审计 + 构建）；`node scripts/build-ai-index.mjs --check`。源码变更先审阅差异再更新指纹。
