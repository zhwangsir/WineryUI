# 图表层组件记录（2026-12-21）

> 范围：新增 4 个零依赖 SVG 图表组件 `sparkline`、`line-chart`、`bar-chart`、`donut-chart`（React + Vue + 共享 CSS），并接入注册表、文档清单、选型索引、契约与测试。
> 约束：不引入 Recharts / ECharts / Tailwind 等第三方依赖；颜色、间距、圆角、动效均来自现有 `--winery-*` 令牌。

## 1. 组件与 API

| 组件 | 用途 | 关键 props | 测试 |
|---|---|---|---|
| Sparkline | 无坐标轴迷你趋势 | data, width, height, strokeWidth, area, smooth, color, ariaLabel | 13 项 |
| LineChart | 多系列折线 / 面积图 | series, labels, width, height, showGrid, showLegend, showTooltip, showPoints, area, smooth, yMin, yMax, yTicks, formatValue, emptyText, ariaLabel | 27 项 |
| BarChart | 纵向 / 横向柱状图 | data, orientation, width, height, showGrid, showTooltip, min, max, yTicks, color, formatValue, emptyText, ariaLabel | 23 项 |
| DonutChart | 环形占比图 | data, size, thickness, gap, showLegend, showTooltip, centerValue, centerLabel, formatValue, emptyText, ariaLabel | 23 项 |

- 共享纯函数：`components/chart-utils.js`（CHART_PALETTE、computeDomain、linearScale、buildLinePath、buildAreaPath、arcPath、percentOf 等）。
- 可访问性：图表根提供自动或自定义 `aria-label`；提示框 `role="status"`；柱 / 扇区可聚焦并带单项标签；LineChart 支持键盘 ArrowLeft / ArrowRight / Home / End / Escape。
- 动效：仅颜色/透明度过渡（`--winery-motion-feedback-*`），无入场动画与 keyframes。

## 2. 登记与索引变化

- `components/registry.json`：84 → **88** 个组件（新增 4 项，含三端文件与 meta.ai）。
- `docs/manifest.json`：88 个组件，新增分类「数据可视化」（4 项，源码派生）。
- `tokens/components/`：88 个 CSS 派生令牌文件。
- `docs/ai/selection-seeds.json`：新增「数据可视化」分类兜底与 4 条 overrides（derived=false）。
- 选型索引：`contract-reviewed` 84 → **88**，其余状态为 0。
- 新增契约包：`batch-charts-a-{react,vue}.json`（sparkline、line-chart）、`batch-charts-b-{react,vue}.json`（bar-chart、donut-chart），共 8 条平台 entry。
- 指纹审阅更新：`other-platforms.json -> components/registry.json`（追加注册项）、`react-core.json -> showcase/src/Docs.jsx`（仅追加图表导入与示例，核心示例未改）。
- `showcase/src/Docs.jsx` 新增 4 个图表组件的同源 JSX 示例（含空数据态）。

## 3. 新增测试

- `tests/batch-charts-a.test.jsx`：40 项（Sparkline 13、LineChart 27，React + Vue）。
- `tests/batch-charts-b.test.jsx`：46 项（BarChart 23、DonutChart 23，React + Vue）。
- `tests/mcp-server.test.js`：组件数量断言改为读取 selection-index 动态比对，避免每次扩容失效。
- evals：198 条契约 0 error / 0 warning；离线审计 12 条规则 0 未通过；令牌门禁 185 处历史登记不变。

## 4. 已记录的源码行为与边界（未改行为，契约中写明）

1. **LineChart 标签回退双端不同**：React 在 labels 短于数据点时缺失项渲染空文本，Vue 回退为 `String(i + 1)`。
2. **LineChart 首次按 ArrowRight 从索引 0 再加一落到索引 1**；Home / ArrowLeft 才是索引 0。
3. **computeDomain 在 includeZero 后仍加 10% padding**：全正数据（如 [10, 20]）会得到负下界 [-2, 22]，零轴不在绘图区底部。
4. **Sparkline 默认 aria-label 的「N 个数据点」按原数组长度计数**，包含无效占位。
5. **面积基线不同**：Sparkline 为 `h - pad`，LineChart 为 `plotBottom`（`h - bottom padding`）。
6. **BarChart / DonutChart 字符串数值会被过滤**（只接受真实有限 number）；全部无效时进入空态。
7. **showTooltip=false 时内部 hoverIndex 仍更新**，其他柱 / 段仍加 `--dim` 类。
8. **DonutChart**：gap 仅多段生效并夹取 0–45°；单段 100% 忽略 gap 并由 arcPath 夹取到约 2π；innerRadius 下限为 outerRadius*0.2；百分比逐项四舍五入到 0.1%（三项等分合计 99.9%）。
9. **centerValue**：缺省显示总量；传 null 或空串隐藏；传 0 仍显示。
10. **动态 data 缩短时未重置 hoverIndex**（未覆盖测试的边界，源码暂未修改）。

## 5. 验证结果与边界

- **全量测试**（2026-12-21）：48 个测试文件、1132/1132 通过，退出码 0，vitest 耗时 1039.57s（`npx vitest run --reporter=dot`）。
- **静态校验全部通过**：AI 索引 88 组件 / 31 动效 / 31 配方（revision `10b1c425a542fd0a51cc6a52222b49a7c706842f0ee4848f70b2d79160b67e42`）；selection-index 88 项；DESIGN.md 生成与结构校验；离线规则审计 12 条 0 未通过；组件令牌 88 个最新；令牌门禁通过（185 处历史登记不变）；evals 198 条契约 0 error / 0 warning。
- **生产构建**：vite `✓ built in 48.43s`；产物校验 13 个入口页面 / 271 个本地资源引用通过；`showcase/dist` 已整体替换（原子），退出码 0。
- **执行方式**：因 NAS SMB I/O 慢与单次命令时限，本轮按「后台全量测试 + 静态门禁 + 构建」分步执行，未在单次 `npm run check` 会话内完成。
- **真实浏览器视觉回归**（2026-12-21）：已完成，见第 6 节。
- **未验证**：读屏、触屏、独立 Chrome / Safari / Firefox、深色主题、`prefers-reduced-motion`、GPU 或 Flutter 验收；`docs/ai/verification.json` 仍为 2026-12-11 的历史验证快照，未写入图表层状态。

## 6. 真实浏览器视觉回归（2026-12-21）

### 6.1 环境与方法

- 预览：`npm run preview`（`verify-dist` 通过 13 个入口页面 / 271 个本地资源引用后，`vite preview --strictPort` 运行于 `http://127.0.0.1:5199`，使用刚构建的 `showcase/dist`）。
- 桌面浏览器：会话内置 Chromium Browser（Electron FilePanel provider），视口 **1280×720**；打开 `/docs.html#doc-<组件>`，四个图表页面均无 `warn/error` 控制台消息、无失败或 4xx/5xx 请求。
- 窄视口：在同一真实 Chromium 页面内用同源 `iframe` 载入文档页，宽度 **390×844** 与 **320×844** 两档，页面按自身视口重新布局；指针交互使用真实鼠标事件（`mouse.move` / `locator.hover`），未用合成 DOM 事件。
- 说明：窄屏为真实布局引擎的 iframe 视口测试，不是实体手机或触屏验证；本轮只覆盖默认浅色主题与正常动态偏好。

### 6.2 各组件实测结果

| 组件 | 提示框定位 | 抗锯齿 / 渲染 | 响应式与换行 |
|---|---|---|---|
| Sparkline | 无提示框（不适用） | `shape-rendering: auto`，线宽 2px、圆头；基础线与平滑面积曲线在截图里边缘平顺，无锯齿、无裁切；端点圆点位于 SVG 右边界内（616–620 / 500–620） | 120×32、160×40 固定尺寸，390/320 下均无溢出；空态显示 `—`（10×18） |
| LineChart | 三处取样（左/中/右）提示框中心 x 与十字线 x 完全一致（553 / 803 / 1053）；提示框底边距最高数据点 **8px**；空态「暂无数据」52px 高 | 折线/面积 `shape-rendering: auto`、2px 圆头；截图平滑，图层无接缝；轴文字清晰 | 1280 图表 571×286；390 图表 318×159、320 图表 248×124；两系列图例在 390/320 仍同一行（x 36/84），无横向滚动；右侧提示框在 1280 超出绘图区 21px（多系列，超卡片 1px）与 33px（面积示例，超卡片 13px），在 390 超卡片 10px、距视口右缘 6px，均未裁切且 `scrollWidth` 不增长 |
| BarChart | 纵向柱：提示框中心对齐柱中心，底边在柱顶上方 8px；最高柱（四月 61）提示框顶仅高出绘图区 2px（仍在卡片内）；负值柱提示框位于 0 轴上方 8px；横向柱：提示框中心对齐柱右端，但纵向与柱顶重叠 10px | 柱体 `shape-rendering: auto`，边缘锐利无毛边；标签 12px 用户单位；悬停其余柱 `--dim` 生效（4 柱图表 3 个，3 柱图表 2 个） | 390 图表 318×159、320 图表 248×124，无溢出；390 横向柱提示框 287–349，位于卡片 16–374 内；横向柱在 390/320 未换行（标签为 SVG 文字，随缩放变小） |
| DonutChart | 提示框按扇区圆弧中点定位（非指针坐标）；桌面首例 3 扇区提示框右侧超 SVG 30px（桌面端）、左侧超 SVG 20px（移动端），仍在卡片内；第二例超 SVG 1px；320 下扇区 0 提示框 134–246，**局部遮住中心文字「100 / 总计」** | 扇区 `shape-rendering: auto`，2px 间隙与 1px 白色分隔线清晰；截图圆弧平滑无锯齿；中心文字 600 24px 系统无衬线渲染正常 | 桌面 180×180 环图与右侧图例同排；390 下环图 180px + 图例 x232 同排（不换行）；320 下图例换行至环图下方（SVG y494–674，图例 y690–756，`flex-wrap: wrap` 生效），页面 `scrollWidth=320`；空态「暂无数据」82×52 |

### 6.3 发现的问题（仅记录，本轮未改源码）

1. **窄视口 SVG 轴文字过小（中等）**：LineChart / BarChart 的 `viewBox` 随宽度等比缩放，12 个用户单位的轴标签在 390px 视口实际约 **7.95px**，320px 视口约 **6.2px**（实测行高 8px、两字标签宽 12px）；未发生标签重叠，但可读性明显偏低。DonutChart 图例是 HTML 文本，保持 12px 可读。
2. **LineChart 右端提示框超出卡片（轻微）**：1280 下多系列最右点超卡片 1px、面积示例超卡片 13px；390 下超卡片 10px（距视口右缘 6px）。未被裁切、未产生横向滚动，但视觉上会探出卡片边框。
3. **BarChart 横向提示框压住柱端（轻微）**：提示框底边比柱顶低 10px（如「华东 86」），悬浮框覆盖柱右端上沿；仍清晰可读、仍在卡片内。
4. **DonutChart 窄屏提示框遮中心文本（轻微）**：320 下 112px 宽提示框覆盖 180px 环图中心区域，"桌面端 48 · 48%" 与中心「100 / 总计」重叠；桌面端右侧提示框亦超出 180px SVG 30px（在卡片内）。

### 6.4 结论

- 4 个图表的真实浏览器交互可用：鼠标悬停均能触发提示框，LineChart 十字线/提示框水平对位与 8px 垂直间距精确，BarChart 纵向与负值柱定位正确，DonutChart 扇区悬停与中心摘要正常。
- 抗锯齿、SVG 线条/圆弧边缘、提示框阴影与边框渲染正常；桌面与窄视口均无控制台错误、无失败请求、无页面横向滚动。
- 发现 4 项可读性/定位观察（见 6.3），需要用户确认是否进入修复；本轮未改动任何组件源码。

## 7. 修复与复验（2026-12-24）

> 范围：仅修复 6.3 记录的 4 项问题；未重构其他样式，未新增/删除测试。改动落在主目录的未跟踪图表层文件（components/react|vue/{line,bar,donut}-chart.*、components/css/{line,bar,donut}-chart.css、tests/batch-charts-{a,b}.test.jsx、docs/ai/contracts/batch-charts-*.json、research/CHART-LAYER-20261221.md）。

| # | 修复内容 | 真实浏览器复验（最终构建，Chromium 1280×720 / 390×844 / 320×844） |
|---|---|---|
| 1 | LineChart / BarChart 增加根节点宽度测量（ResizeObserver，回退 window resize）：容器窄于基础宽度时以实测宽度重算 viewBox 与等比高度，SVG 不再把 12px 轴文字随 viewBox 缩小；窄容器下 LineChart 的 X 标签统一 middle 锚点避免首尾挤压。 | 390：viewBox 318×159，320：248×124，scale=1，轴标签渲染字号实测 12px（修复前 7.95px / 6.2px）；320 下 X 标签互不重叠且不裁切；1280 保持 480×240 viewBox 与原有缩放（LineChart 渲染 571×285.6）。无横向滚动、无控制台 warn/error。 |
| 2 | LineChart 末点（pointCount>1 且 hoverIndex===pointCount-1）提示框追加 `wui-line-chart__tooltip--end`，left:100%、translate(-100%, calc(-100% - base-unit)) 右缘贴齐绘图区。 | 1280 多系列/面积示例 `overSvgRight=0`、`overCardRight=-19px`；390/320 同为 `overSvgRight=0`、`overCardRight=-19px`（修复前 1280 超卡片 2.7/14.9px，390/320 超卡片 11.2/13.5px）；`scrollWidth` 不增长。 |
| 3 | BarChart 横向 tipTop 改为柱顶 y，tooltip 追加 `wui-bar-chart__tooltip--horizontal` 使用 translate(-50%,-100%)，底边贴柱顶、不压柱端。 | 1280「华东 86」提示框与柱重叠高度 0（修复前 10.07px），距柱顶约 0.002px；390/320 重叠高度 0，三档均在卡片内、无横向滚动；轴文字同步为 12px。 |
| 4 | DonutChart 提示框改为方位避让：keepout=innerRadius×0.5，tipY<=cy 置上、否则置下；tipX>=cx 右缘贴齐 100%、否则左缘 0%，配合 `--left/--right/--above/--below` 修饰类 translate；不再以扇区中点居中。 | 1280/390/320 两例环图提示框均 `tipInSvg=true`、`overSvgRight=0`、`tipInCard=true`；中心数值与标签遮挡面积均为 0（修复前首例超 SVG 30.25px、遮中心数值 382px²）；无横向滚动。 |

- **真实浏览器方法**：最终构建 `showcase/dist`（docs-DcE6AU7H.js）经 `npm run preview` 服务；桌面 1280×720 为会话内置 Chromium Browser，窄屏为同源真实布局 iframe 390×844 / 320×844；指针交互使用真实鼠标事件，逐项读取 DOM 矩形与 computed style，控制台无 warn/error。
- **修复后回归**：`npx vitest run tests/batch-charts-a.test.jsx tests/batch-charts-b.test.jsx` 86/86 通过；最终全量 `npx vitest run --reporter=dot`：**48 个测试文件、1132/1132 通过**（耗时 1314.92s）；`build-ai-index --check` 88 组件，selection-index 88 项全部 `contract-reviewed`，evals 198 条契约 0 error / 0 warning，离线规则审计 12 条 0 未通过，DESIGN.md 结构校验通过。
- **构建与收尾**：最终 `showcase/dist` 构建成功（13 个入口页面 / 271 个本地资源引用通过），未推送、未部署、未发布；后续 2026-12-26 已随 `ece2008` 提交并推送至 GitHub 公开仓库 `zhwangsir/WineryUI`（`main`）。
- **2026-12-26 再复验**：图表测试 `tests/batch-charts-a.test.jsx` + `tests/batch-charts-b.test.jsx` 86/86 通过；静态门禁全部通过（AI 索引入口 88 组件、selection-index 88 项全部 `contract-reviewed`、DESIGN.md 生成与结构校验、离线规则审计 12 条 0 未通过、组件令牌 88 个、令牌门禁 185 处登记一致、evals 198 条契约 0 error / 0 warning）。真实内置 Chromium（1280×720，以及同源 390×844 / 320×844 iframe）复测四项修复：LineChart/BarChart 窄屏 viewBox 为 318×159 与 248×124，轴文字有效字号 12px，X 标签无重叠；LineChart 首点/次末点/末点及面积示例末点提示框均在 SVG 与卡片内（末点 `overSvgRight=0`、距卡片右缘 20px）；BarChart 横向提示框与柱体重叠 0px（垂直间距约 0.002px），三档均在卡片内；DonutChart 桌面两例 5 个扇区及 390/320 首例 3 个扇区提示框均未超出 SVG，中心数值与标签遮挡面积 0，320 下图例换行至环图下方且 `scrollWidth=320`。全程 0 console warn/error、0 失败或 4xx/5xx 请求。

