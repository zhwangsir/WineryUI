# 首页 Product Studio 视觉重做｜本分区结果

## 完成范围

实际目标为当前 Mac `/Volumes/NAS/WineryUI`，所有测试显式从该仓库根运行。先读取并依照 `research/validation/visual-refresh/design-direction.md`，保留其他分区和用户的未提交成果。

仅修改/新增：
- `showcase/src/App.jsx`
- `showcase/src/home-refresh.css`（由 App.jsx 导入）
- `tests/home.test.jsx`
- 本 `home-*` 证据文件

未改 Sidebar、tokens、shared CSS、组件、契约、配置依赖和其他页；未安装、提交、重置、暂存或推送。未操作浏览器、未构建、未跑全量测试。

## 源码落地

1. **真正双栏首屏**：左侧产品说明/主次行动/使用特点；右侧把 Button、TextField、Switch、Modal、Tabs 五个真实组件拼成可操作工作台，不使用示意图片、虚假后台或数字统计。
2. **明确产品路径**：五核心文档卡 → React/Vue/AI 三条路径 → 完整可搜索组件目录。全部目录仍由 `docs/manifest.json` 驱动，顺序、数量及旧组件锚点均保留。
3. **Product Studio 层次**：页面限定 CSS 使用现有语义颜色、font-body、radius 和新 shadow-card token。系统无衬线，桌面 h1 44–52px、手机 34–36px；冷灰背景与内容面、单蓝操作、圆角及适度密度取代纸墨/杂志语言。
4. **真实状态而非模拟后台**：五组件的本地反馈、输入预览、紧凑开关、Tabs 切换及 Modal 确认/取消均保留。明确说明“仅本页演示 · 不连接后台”。不虚构登录、发送请求或保存数据。
5. **行为不退化**：目录搜索、清空、Escape、空态恢复、焦点恢复、主题存储及异常回退、回顶、初始/动态 reduce 全部继续由原实现承担；未新增动效或玻璃。
6. 保持 `.wui-layout.showcase-home` 根、`Sidebar active="home"`、`#main` 以及原文档/AI路由。

### 固定定位与样式隔离

Modal 处于静态 `CorePlayground` 内；`motion.header` 与工作台是兄弟节点，不是 Modal 的祖先。新增 CSS 不给 root/main/hero/workbench/preview-grid/preview 添加 transform、contain、filter、perspective、will-change 或 overflow 裁切。页面根限定全部选择器；没有全局 body、全局 token 或 keyframes。

这项源码防护**不等于真实浏览器 Modal 遮罩已验收**；最终仍需与 Sidebar 和全局样式一起实测。

## 测试设计与实际结果

新增三类独立守卫：
1. 产品首屏包含五个真实可交互组件、明确本地范围，区分“只换文案或装饰图”的错误实现。
2. 五核心、React/Vue/AI 入口保持真实路径，区分新布局丢失入口或伪造路由。
3. PostCSS 解析新 CSS，逐条检查 home 作用域和 Modal 祖先无变换/裁切，区分样式外泄与固定定位风险。

原16项首页行为测试保留，最终共19项。

### 真实 RED

命令：`cd /Volumes/NAS/WineryUI && npm test -- --no-cache tests/home.test.jsx -t 'composes a product hero'`

旧首页结果：**1 failed / exit 1**，`.home-product-hero` 为 null，失败断言 `expect(hero).not.toBeNull()`。此为有效结构缺失 RED，不是编译或环境错误。

该次短路径还发现集成方的 `research/validation/visual-refresh/before/tests/home.test.jsx`，但其16项全部 skipped，未执行。集成方随后将其备份测试加 `.snapshot` 后缀；本分区不修改该备份或测试配置，最终改用绝对测试文件路径。

日志：`/tmp/winery-glass-s0000vwLlmFY/artifacts/home-refresh/home-red.log`。

### 最终 GREEN

命令：`cd /Volumes/NAS/WineryUI && npm test -- --no-cache /Volumes/NAS/WineryUI/tests/home.test.jsx`

结果：**Vitest 3.2.7，1 文件，19 tests passed，exit 0，67.23s**。没有并行运行其他测试文件。

运行真实 App、Sidebar、设计系统组件与 Motion，只控制浏览器 API。覆盖目录完整性/搜索/恢复、五组件状态、Modal 焦点与反馈、主题和存储异常、回顶以及动态减少动效。Motion 的 reduce 提示是测试环境提示，不是失败。

日志：`/tmp/winery-glass-s0000vwLlmFY/artifacts/home-refresh/home-targeted.log`。

`git diff --check` 通过。样式检查证明语法可解析及本文件选择器边界，不证明实际排版、断点和色彩像素。

## 公开来源闭包

来源观察来自本轮已读取的 `design-direction.md` 与集成方提供的官方页面实看记录；**本分区没有再次打开浏览器，也不声称亲自做了官方页面或产品页面的视觉验收**。

| 官方来源 | 本分区采用 | 落点 / 不采用 |
| --- | --- | --- |
| https://arco.design/ | 左侧说明与右侧真实组件拼合、下方资源层次 | `.home-product-hero`、CorePlayground、使用路径；不复制品牌、客户标识、营销数字、装饰图或未实现组件 |
| https://ui.shadcn.com/docs/components/base/button | 紧凑系统字体、低噪声预览表面、预览后有真实源码/API路径 | 工作台与 React/Vue 文档入口；不引入 Tailwind、CLI、Radix/Base UI，不复制其 API |
| https://element-plus.org/en-US/component/button.html | 先试状态，再进入完整文档/源码 | 五核心可交互预览与原锚点；不复制颜色变体和尺寸 API |
| https://element-plus.org/en-US/guide/design.html | 一致性、可见反馈、用户可控 | 本地 Button 状态、可清空搜索、显式 Modal、reduce；不把原则当浏览器验证证据 |
| https://ant.design/docs/spec/font | 系统字体、少量字号、主次文本层次 | home-refresh.css；不机械照搬全站14px |
| https://ui.shadcn.com/docs | 源码可读、组合与使用路径 | React/Vue/AI入口；不宣称已有第三方分发/安装能力 |

没有下载或复制第三方图片、标志、字体文件和代码；采用的是信息层次与交互组织原则，运行组件仍为仓库自己的实现。

## 最终文件摘要

- App.jsx：`7373097d65a3245288cc61fbf6c961eca048dfcec5ad054337eb237aa643dd88`
- home-refresh.css：`c49f9e9692386e960e811af173a9f443fc9442d1e4f6733860a30c64181cb712`
- home.test.jsx：`4bb970a72068b196b894144693de3ccb247f2f41efca063d4a8e3f50e69c95ed`

## 明确未验收与集成交接

- 浏览器未测；没有新截图，没有375/768/1440、浅/深色、真实reduce、滚动/遮罩/焦点的新版现场验收。不借旧174项、旧9场景或旧截图声称本轮通过。
- 需要集成方构建并真实重载，检查首屏两栏密度、手机单列、导航展开、目录长内容、主题对比、回顶、Modal遮罩及层级。
- App 新增 `./home-refresh.css` 导入。请契约/AI镜像分区审阅后更新 App 相关源码摘要及该新 CSS 的依赖闭包；本分区按权限未改契约/镜像，也未运行它们的测试。
- 回退只处理本分区文件。仓库外备份在 `/tmp/winery-glass-s0000vwLlmFY/artifacts/home-refresh/`，不要用整树 reset/stash 覆盖并行成果。
