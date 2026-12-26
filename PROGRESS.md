# 当前交接：18:41 浏览器观察成功，真实页面证据已获取（2026-12-11T18:41:46+08:00）

本轮浏览器观察成功：首页浅色/暗色主题、组件文档页、主题跨页面持久化均获真实截图证据。预览服务本轮启动（此前未运行），30秒超时后停止。无源码/测试/构建/HTTP改动。

- 首页（1728x873，浅色）：完整渲染，组件工作台五核心组件（Button/TextField/Switch/Modal/Tabs）可见，导航链接完整，主题切换按钮可用。
- 组件文档页：组件目录22项、搜索框、预览与源码区域、查看代码/复制代码按钮、面包屑导航。
- 暗色主题切换：点击后所有组件正常渲染暗色版本。
- 主题跨页面导航持久化：暗色主题从首页导航到docs.html保持（未验证跨重载/冷启动）。
- 响应式视口（375/768/1440）：首页与组件文档页均正确渲染——375单列+汉堡导航、768双列、1440完整桌面布局。

已修复：404处理——未知路径现在返回404状态码+404.html内容（vite.config.js添加notFoundPlugin插件+appType:'mpa'）。全部主要页面回归200。

补充测试通过：冷启动存储（默认editorial）、触摸交互（按钮反馈）、键盘导航（Tab焦点）、搜索Escape（清除）。

仍阻塞：reduce motion真实环境（需CDP或真实设备）、真实IME设备、读屏实机、HTTP部署策略（生产服务器配置）。

下一项：继续有限观察更多视口/环境，或等待明确可达反例。本轮记录前缀`research/validation/visual-refresh/round-20261211-1840-`。本轮由定时任务"WineryUI进展巡检与持续优化"触发。

## 上轮交接与历史（以下非当前占用）

# 当前交接：13:07 无新安全后备，阻塞收口 RELEASED（2026-12-11T13:15:16.241588+08:00）

本轮没有新的源码审查、公开研究、产品修改、测试、构建或HTTP验收；不机械重复已排除范围，不添加测试制造进度。完整性指纹一致不是行为通过，也不是全库无缺陷结论。

Main唯一观察13:09:57 HKT在输出/页面/进度前绑定超时，根因未知，无恢复依据；未导航、重载、截图或恢复，浏览器已交还。MCP独立未完、本轮未操作。

释放前284非接力来源、205历史冻结与5本轮冻结输入匹配，仅PROGRESS/占用变化；94工作区条目、diff check及原5199进程核对，无服务重启。检查器的解码/工作目录断言处理不是产品RED。1107仍为最新工程证据，产品源、测试、research/validation/results.json及docs/ai原字节保留。

新版视觉、真实尺寸/主题/reduce、原生交互/导航、type=search默认行为/真实IME、真实存储策略、触屏/读屏仍未验。下一项等待新的受支持现场条件或明确可达反例后再登记，不凭定时触发或RELEASED开工程。

本轮前缀`research/validation/visual-refresh/round-20261211-1307-`，只呈现本轮阻塞记录，旧包不重发。本轮由定时任务“WineryUI进展巡检与持续优化”触发，13:37前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：12:37 只读阻塞收口，RELEASED（2026-12-11T12:43:24.544710+08:00）

唯一后备：Vue文档主题存取异常时的初始化/切换降级。已读真实HTML入口、main-vue、App、按钮callee与已有断言，未形成安全新反例；不新增提醒、重试、清理或接口，不把缺另一个断言当缺陷。

- Main唯一观察12:39:31 HKT在输出/页面/进度前绑定超时，根因未知，未导航、重载、截图或恢复。浏览器已交还，全部页面动作停止。
- 本轮未改产品源、测试、CSS/tokens、接口及公开AI资料，未跑项目测试、构建或HTTP验收。1107仍是最新工程/本地构建证据，不算本轮新通过；research/validation/results.json和docs/ai原字节保留。
- 本轮只读到已有setItem受控异常用例；不能称其为main-vue读取异常实跑或本轮新测试。未读取真实浏览器存储、改隐私策略或清除用户数据。
- 释放前284非接力来源、193历史冻结及7本轮冻结输入匹配；仅PROGRESS/占用变化。94工作区条目、diff check及原5199进程核对，无服务重启。
- 真实存储策略下冷启动/跨重载、主题像素、尺寸/reduce、原生点击/焦点/导航、触屏/读屏、type=search默认行为/真实IME仍缺现场。MCP独立未完、本轮未操作，不作旁路或归因。

下一项等待新的受支持页面观察条件或明确可达反例。本轮前缀`research/validation/visual-refresh/round-20261211-1237-`，只呈现本轮记录包，旧包不重发。本轮由定时任务“WineryUI进展巡检与持续优化”触发，13:07前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：12:07 只读阻塞收口，RELEASED（2026-12-11T12:14:19.742128+08:00）

唯一后备：Vue TextField标签、提示/错误与原生输入框关联。已实读真实文档链、组件、三个SFC示例、公开契约和既有断言，未形成安全新反例；不以违反契约的手造输入或缺任意新增断言制造修复。

- Main唯一观察12:09:36 HKT在输出/页面/进度前绑定超时，原因未知；没有导航、重载、截图或恢复动作。浏览器已交还，全部页面动作停止。
- 本轮未改运行源、测试、CSS/tokens、接口或公开AI资料；未跑项目测试、构建或HTTP验收。1107仍为最新工程/本地构建证据，不算1207新通过。research/validation/results.json和docs/ai原字节保留。
- 释放前284份非接力来源与181份历史冻结匹配，7份本轮冻结输入保留；只有PROGRESS/占用接力记录变化。94工作区条目、diff check与原5199进程核对通过，无服务重启。
- 新版视觉、真实尺寸/主题/reduce、原生标签点击/焦点、键盘/导航、type=search默认行为/真实IME、触屏/读屏仍未验。MCP独立未完，本轮未操作，不作旁路或归因。

下一项：等待新的受支持页面观察条件或明确可达反例，再推进真实验收；不重复已排除项目。本轮记录前缀`research/validation/visual-refresh/round-20261211-1207-`，仅呈现本轮只读记录包，旧包不重发。本轮由定时任务“WineryUI进展巡检与持续优化”触发，12:37前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：11:37 只读阻塞收口，RELEASED（2026-12-11T11:46:07.145160+08:00）

本轮唯一后备：首页工作台Tabs概览/用法/约束切换。实读调用、实际原生控件/状态接线和既有断言，未形成安全新反例；不新增功能或测试以制造进度。

- Main唯一观察11:39:58 HKT在代码输出/页面/进度前绑定超时，原因未知；没有导航、重载、截图或恢复动作。浏览器已交还，所有页面动作停止。
- 本轮未改运行源、测试、CSS/tokens、接口或公开AI资料；未运行测试、构建或HTTP验收。1107仍是最新工程/本地构建证据，不算本轮新通过。research/validation/results.json与docs/ai资料原字节保留。
- 释放前284份非接力来源与169份历史冻结证据匹配，7份本轮冻结输入保留；仅PROGRESS/占用两项接力记录变化。94工作区条目、diff check与原5199预览进程均核对，无服务重启。
- 新版视觉、真实尺寸/主题/reduce、原生键盘/导航、type=search默认行为/真实IME、触屏/读屏仍未验。MCP独立停步骤2，未启动，不作为浏览器失败归因。

本轮记录前缀`research/validation/visual-refresh/round-20261211-1137-`，只呈现本轮只读记录包；1107及更早不重发。本轮由定时任务“WineryUI进展巡检与持续优化”触发，12:07前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：11:07 Vue编码深链上下文修正已收口，RELEASED（2026-12-11T11:23:44+08:00）

只在已有成功解码且knownAnchors命中时同步activeHash，运行源增加一行。原URL/history、异常catch、未知ID守卫及reveal保持，不重做Escape/复制/404，不动React、核心接口、CSS/tokens或依赖。

- 真实DOM RED：编码#%64oc-tabs目标已获焦，但React框架href仍为/docs.html，丢失#doc-tabs上下文；1失败13跳过，源/测试SHA前后不变。
- 既有用例增强后14项GREEN、本轮20文件190项全量通过；先同步AI索引再全量，未增加用例数量。编码组件初始装载与示例hashchange、原地址保留、异常/未知/空hash无操作及普通hash恢复均按DOM边界验证，旧示例状态和Escape断言保留。
- 本轮651模块本地构建、元数据复建、check:ai及241项限定HTTP通过，包含194份规范源码镜像。原5199未重启，无外部部署。
- 11:09:45 HKT Main唯一观察在输出/页面/进度前绑定超时；无导航/重载/截图/resync，原因未知。MCP独立停步骤2、未启动。DOM导航模型不等于浏览器滚动/历史导航、视觉或跨平台通过；type=search默认行为、真实IME等仍缺现场。≤820/821仍仅受控matchMedia回归。
- 成功result/RELEASED前，8项白名单、134份历史和24份本轮冻结SHA、源/测试绑定、历史数组、契约仅来源SHA、diff与原进程门禁均通过。

本轮Main实读参考：https://developer.mozilla.org/en-US/docs/Web/API/Location/hash 、https://developer.mozilla.org/en-US/docs/Web/API/URL/hash 、https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent 。只支持解码/异常边界，不替代本项目运行证据。

本轮记录前缀`research/validation/visual-refresh/round-20261211-1107-`。1037及更早成果不重发。本轮由定时任务“WineryUI进展巡检与持续优化”触发，11:37前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：10:37 Vue搜索已标记组合态保护已收口，RELEASED（2026-12-11T10:54:59+08:00）

仅为Vue搜索现有Escape增加本地保护：原生event.isComposing、keyCode229或defaultPrevented时不清空。保留原.esc键名筛选、clearSearch和按钮路径，不动React、Vue目录处理器、WuiTextField接口、CSS、tokens或依赖。

- 真实DOM RED：非空tabs查询收到isComposing=true的Escape，期望保留tabs却变空；1失败13跳过，运行源SHA前后不变。增强已有用例后14项单文件GREEN、本轮20文件190项全量通过，未增加用例数量，React act/Vue警告均0。
- 首次全量189通过/1失败，既有发布镜像守卫拦下尚未同步的Vue App索引；保留原日志。先执行原计划build:ai再补跑最终190项，无源码/测试/断言修改，不当作新404缺陷或另开修复。
- 程序化DOM证明已标记事件不清空、Enter和已消费事件不改变查询，普通Escape及清空按钮仍恢复5核心15示例并还焦，hash/既有示例状态保留。不是实机IME故障或WCAG违规结论。
- 原目录≤820/821仅受控matchMedia边界回归，非真实视口/像素通过。type=search浏览器默认Escape、真实IME、Safari/跨浏览器、主题/reduce、读屏触控仍缺现场。
- 本轮651模块/13编译入口＋静态404构建、元数据复建、check:ai通过；限定HTTP 241项，含194规范源码镜像。Vue契约仅App来源SHA改变，原5199服务保留未重启。
- Main唯一观察在任何代码输出、页面或动作进度前绑定超时，10:39:24 HKT校时；无导航/重载/截图/resync，原因未知，无有据恢复条件。MCP独立停步骤2，不归因、不重试或旁路。
- 成功result与RELEASED之前已完成8项变更白名单、98份冻结证据SHA、历史数组形状、API仅来源指纹变化、diff check及实际原进程门禁。

参考：本轮Main实读https://vuejs.org/guide/essentials/event-handling.html 的Method Handlers/Key Modifiers；完整重读https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing ；Main与记录方定向实读https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event 的IME段。仅支持已标记事件的保护策略，不是设备证明。

本轮记录前缀`research/validation/visual-refresh/round-20261211-1037-`。不重复1007及更早交付。本轮由定时任务“WineryUI进展巡检与持续优化”触发，11:07前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：10:07 React搜索Escape有界增强已收口，RELEASED（2026-12-11T10:25:52+08:00）

仅补齐React文档目录搜索：非空且未消费、未标记组合态的Escape复用原clearSearch；清空并还焦。保护nativeEvent.isComposing/229、空值、其他键及核心预览；不扩展目录关闭或全局键盘，不改TextField接口、CSS、tokens和依赖。

- 真实DOM RED：输入非空查询后Escape，期望空值但仍no-such-component-escape；1失败10跳过，运行源SHA前后不变。11项单文件GREEN与本轮20文件190项全量实跑通过，增强原用例未加数量。
- 首次11项/190项虽exit0，但各有两条TextField未包act警告；旧日志与当时测试版本保留。仅包两处真实focus后补跑最终11项/190项，act警告归零，未为此重改运行源、重复运行源构建或重启服务。
- 这是用户验收要求补齐/有界增强，不从缺少处理器推断WCAG违规或既知浏览器回归。程序化DOM事件只证明已标记组合态保护，不证明真实键盘/IME、Safari或全浏览器；真实像素/主题/reduce/读屏触控仍缺。
- 本轮651模块/13编译入口＋静态404构建、元数据复建、check:ai通过；限定HTTP 241项，含194规范源码镜像。React Docs来源SHA已绑定，原React清空还焦与Vue目录Escape保留。
- Main唯一import+snapshot在任何输出/页面/进度前绑定超时，10:10:05 HKT校时；无导航/重载/截图/resync，根因未知。MCP未启动且独立停步骤2，不归因、不重试或另建控制链。
- 成功result与RELEASED前完成白名单、冻结证据SHA、历史数组形状、API仅来源指纹变化、diff check和实际进程门禁；见`round-20261211-1007-pre-release-gate.json`。

参考：Main完整实读https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing ；Main定向实读https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event 的keydown events with IME段。参考支持保护策略，非设备证明。

记录为`research/validation/visual-refresh/round-20261211-1007-result.json`、`round-20261211-1007-production-http.json`、`round-20261211-1007-fingerprints.json`。原5199服务不重启，不重发0937包。本轮由定时任务“WineryUI进展巡检与持续优化”触发，10:37前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：09:37 Vue目录Escape小项已收口，RELEASED（2026-12-11T09:56:13+08:00）

仅Vue文档折叠目录：事件限制在目录aside内，展开且受控媒体条件≤820时Escape关闭并还焦原控制按钮；宽屏不抢焦，目录外搜索Escape与正常hash导航保持。保留原生nav/a，不改CSS、tokens、核心接口或依赖，不新增可选按键/全局导航逻辑。

- 真实DOM RED：展开后聚焦链接并派发Escape，aria-expanded仍true；1失败13跳过，源SHA前后不变。同断言GREEN：Vue单文件14项；本轮全量20文件190项通过，均为实际重跑，增强原用例未增加数量。
- 820/821是受控matchMedia边界测试，不是真实视口或像素通过；程序化KeyboardEvent不替代原生键盘、读屏或触控。本轮未声明WCAG1.4.13违规或完整可访问性通过。
- 实际651模块/13编译入口＋静态404构建、元数据复建、check:ai通过；最终限定HTTP 241项，含194规范源码镜像。Vue App唯一来源SHA已绑定，React清空还焦和旧冻结证据保留。
- Main唯一观察在任何输出/页面前绑定超时，09:43:52 HKT校时；无导航/重载/截图/resync，根因未知。MCP独立停步骤2，不重试、不归因或另建控制链。
- 在成功result和RELEASED写入之前已完成变更白名单、冻结证据SHA、历史数组形状、diff check和原仓进程门禁；见`round-20261211-0937-pre-release-gate.json`。

参考为Main本轮完整实读：https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ 。记录为`research/validation/visual-refresh/round-20261211-0937-result.json`、`round-20261211-0937-production-http.json`与`round-20261211-0937-fingerprints.json`。原5199服务不重启，不重发0907包。本轮由定时任务“WineryUI进展巡检与持续优化”触发，10:07前交还。

## 上轮交接与历史（以下非当前占用）

# 当前交接：09:07清空焦点小项已收口，RELEASED（2026-12-11T09:36:04+08:00）

由同一定时任务触发。仅修复React文档目录清空按钮卸载后焦点丢到body：既有TextField的React19 ref透传到真实input，Docs用输入ref在清空时还焦；未改TextField接口、CSS、tokens或依赖，未新增Escape功能或测试数量。

- 真实DOM RED：先focus清空按钮再click，期望input而实际body；1失败10跳过，运行源前后SHA不变。同一断言GREEN：单文件11项通过；本轮真实全量20文件190项通过（数量未增加），不是沿用历史通过。
- 实际构建651模块、13编译入口＋静态404；仅Docs来源SHA更新，公开index和源码镜像已同步。最终metadata复建与check:ai exit0；限定HTTP 241项：三页/直接资产/公开入口与194规范来源，字节匹配。没有把旧491项当本轮新增。
- Main唯一观察在输出/页面前绑定超时，09:17:42 HKT校时；无导航、重载、截图或resync。根因未知。MCP独立停止步骤2，不与binding问题混同，未重试安装或另建控制链。
- 依据为Main定向读取APG Persistence of focus段落：https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ 。DOM focus→click不是原生Enter/Space、真实浏览器、读屏或移动触控证明；新版视觉矩阵仍缺。

本轮在09:37前交还，无运行中的测试/构建。记录：`research/validation/visual-refresh/round-20261211-0907-result.json`、`round-20261211-0907-production-http.json`及`round-20261211-0907-fingerprints.json`；旧冻结证据不覆盖。未扩展404/alias/reset/复制/CATALOG/inert/Glass或其他目录导航。

## 上轮交接与历史（以下非当前占用）

# 当前交接：08:37只读阻塞轮已收口，RELEASED（2026-12-11T08:44:43+08:00）

本轮由**同一定时任务**触发。Main唯一一次受支持页面观察在任何输出/页面前绑定超时，08:40:04校时；无导航、重载或截图，没有resync或新恢复依据。Main已停止并交还浏览器；这不是MCP安装测试，未重试安装或另建控制链。

**Button/Switch限定审查未确认可安全复现的新小项，本轮没有工程修改、测试或构建重跑。** 已读双端真实button/checkbox、属性/事件接线、选中例及core-controls现有回归；默认button/显式submit/disabled已有覆盖，Switch初值/受控、取消reset、外部form归属、重复/禁用reset和卸载边界已有实现及测试，不重做历史修复。Vue布尔update与原生change及同步读取边界已明确，不把框架差异本身当缺陷。未执行FormData或真实浏览器表单/键盘，不以外观或ARIA宣称原生表单全部通过。

Main官方实读参考已单列：Radix https://www.radix-ui.com/primitives/docs/components/switch ，APG https://www.w3.org/WAI/ARIA/apg/patterns/switch/ （后者带尾斜杠实读成功，早先失败抓取不作为来源）。Enter为可选，不因此添加键盘逻辑或照抄第三方签名。Main对工作台固定标签/compact派生状态的只读检查也未确认新问题。限定范围未发现确定候选不等于全库无缺陷。

284份非可变接力来源无漂移，Button/Switch双端条目合并32份来源SHA匹配；原仓仅原5199 preview及既有辅助进程。仅占用/PROGRESS和0837新证据变化，公开verification/index/dist未改。历史190项/651模块/491 HTTP不当本轮新增；未扩展TextField/复制/CATALOG/404、旧alias、inert/Glass或无关UI。

已在09:07前明确交还占用，不继续浏览器、安装或候选分支。新版首页/React/Vue真实尺寸、主题、reduce、交互和新截图仍未验收；自研tokens、真实接口与源码闭包保留，Product Studio不冻结风格。当前记录：`research/validation/visual-refresh/round-20261211-0837-result.json`、`round-20261211-0837-readonly-review.json`、`round-20261211-0837-main-browser-blocker.json`和`round-20261211-0837-fingerprints.json`。

## 上轮交接与历史（以下非当前占用）

# 当前交接：08:07只读阻塞轮已收口，RELEASED（2026-12-11T08:18:18+08:00）

本轮由**同一定时任务**触发。Main唯一一次页面观察在返回页面/代码输出前绑定超时，08:13:23校时；无页面、导航、重载或新截图。没有resync、没有新的恢复依据，不重试MCP安装或另建控制链；MCP第2步阻塞事实未改变。

**本轮无新增工程改动，没有测试或构建重跑。** 记录方只读对照Vue Tabs/Modal真实事件、文本面板/footer边界、选中示例及Vue契约API表绑定；Main只读核对TextField、复制反馈、公开锚点与历史视觉证据分层。限定范围内未确认可安全复现的小项，不为进度增加功能、测试数量或改UI；不等于证明全库无缺陷。404及旧alias不再作为本轮候选，不回inert/Glass或扩大样式范围。

登记后284份非可变来源仍全部匹配，Tabs/Modal条目合并26份契约绑定来源SHA匹配。原仓仅保留原5199 preview及既有辅助进程，无测试/构建。上轮190项/651模块/491 HTTP保持历史证据，不当本轮新增；公开verification/index/dist未改，不为记录阻塞另行重建。自研tokens、真实接口、源码闭包和既有工作区保留。

占用已明确交还，后续先具备真实可观察条件或取得新问题的复现证据，再登记相应占用。新版首页/React/Vue的375/768/1440、实际主题、reduce、交互和新截图仍未验收；Product Studio不作为固定风格约束。

本轮记录：`research/validation/visual-refresh/round-20261211-0807-result.json`、`round-20261211-0807-readonly-review.json`、`round-20261211-0807-main-browser-blocker.json`、`round-20261211-0807-fingerprints.json`。

## 上轮交接与历史（以下非当前占用）

# 当前交接：07:37轮404工程已收口，占用RELEASED（2026-12-11T08:05:10+08:00）

**本轮只修复生产静态404的明确资源与恢复目标，不是视觉验收。** 源和dist原来请求的两条/src CSS均返回首页HTML；#main目标不存在。现沿用原tokens、showcase/sidebar CSS原字节，在开发与dist发布三条/styles样式URL；保留原六个恢复入口、根404草稿，补main目标与tabindex=-1。公开目录绑定真正的public/404来源、三份CSS及发布脚本，仍为page-inventory-only。

- 本轮真实RED：HTTP类型/内容错误，以及2项回归失败。最终单文件8项通过；全量20文件190项通过，Vitest 114.77s（07:55启动）。8项和16项AI子集均包含在190中，不相加。
- 本轮实际构建651模块、13编译入口＋1静态404。最终仅验收元数据复建exit0、Vite58.17s；check:ai通过。原5199 preview保留，无构建/测试进程、无新增团队或浏览器链。
- 最终HTTP491项通过：447入口/资料/来源＋41个三入口直接资产＋3份404样式；194规范.txt及194兼容源码镜像。三份样式均text/css且与原仓、dist逐字节一致；65个旧兼容alias无MIME仅保留观察。
- 新版视觉仍未验：Main本轮两次连接前超时，无页面、导航或新截图，恢复是否执行未知。本轮未继续重试、未重启；MCP配置分支未完成，不宣称安装成功或浏览器恢复。未知路径回退/HTTP404部署策略、404渲染/真实键盘及全站可访问性均未验。
- 仅4份产品/测试文件有本项修改，另有派生目录与接力证据；组件JS/SFC、原CSS、tokens、package与锁未改。旧包SHA及包内17份旧冻结证据逐字节匹配。本轮一份运行中断与一份默认5秒用例超时已排除；后者沿用同类用例30秒时限后通过，断言未删减。

当前记录：`research/validation/visual-refresh/round-20261211-0737-result.json`、`round-20261211-0737-fingerprints.json`、`round-20261211-0737-production-http.json`及`round-20261211-0737-main-browser-blocker.json`。旧188项/旧图仅历史，不重发旧包。开发占用已交还，后续先确认可观察的产品浏览器，再按新构建有界补验375/768/1440与实际主题、reduce和交互；不把Product Studio代号冻结为风格，也不回到inert/Glass主线。

后续布局参考（Main官方实读）：https://element-plus.org/en-US/component/layout 。布局重排与间距分开测，不隐藏核心内容冒称无溢出；本轮未引入框架或照搬断点。

## 本轮验证占用历史（已交还）

# 07:37续接验证占用历史（2026-12-11T07:42:09+08:00）

本轮**产品浏览器由Main独占**；原仓负责人只维护占用/接力并等待结果。原成员均已收口、无运行中成员；原仓相关进程仅保留既有5199 preview父子进程，未发现测试/构建任务。与07:30最终指纹比对（排除占用及本接力文件）无来源漂移。

源码修改、测试/构建、依赖安装和记录方浏览器动作均暂停，不另启并行链。Main先观察当前会话，必要时仅一次有依据恢复；结果返回后才决定下一工程动作。新证据使用 `research/validation/visual-refresh/round-20261211-0737-*`，不覆盖旧冻结证据。

目标仍为参考站驱动、AI-first、自研tokens与公开依赖闭包；不把Product Studio代号冻结成风格约束，不按旧inert/Glass摘要执行。当前尚无本轮浏览器结果，不重复宣称此前测试/构建/HTTP是本轮重跑或visual完成。

## 上轮交接与历史（以下非当前占用）

# 当前状态：Product Studio已开发并构建，视觉现场仍待验收

用户明确要求按参考站重新开发，旧editorial-monocle、Glass及inert均不是当前主线。首页、React/Vue首批五核心文档、移动导航与共享控件配方已在原仓落地；原五核心JS/SFC与props/events/slots未改。inert在只读阶段安全暂停，无helper或测试接入。

- **最终运行源回归：20文件188项通过**（07:17启动，111.95s，integration-full-tests.log）。此前首页19、React11、Vue13仅分区记录；Vue整合完整API表后为14项，最终CSS已在本轮全量重新读取。
- **构建：651模块、13编译入口＋1静态404**。最终验收元数据重建exit 0、56.04s，check:ai通过。保留5199原preview进程，不重启服务、不远端发布。
- **真实HTTP：443个入口/资料/来源检查＋41个页面直接引用资源，共484项**。规范192份text/plain镜像及192兼容副本逐字节匹配仓库与dist；65个旧alias无MIME仅记录，不宣称修复。
- **源码闭包：三入口AST检查111文件、196导入边，无缺失**。home-refresh.css、docs-refresh.css、Docs/CoreExamples、Sidebar、Vue壳及源码工具区明确公开并绑定SHA；契约JSON沿用canonical路径。
- **当前未获任何新版截图**。本机三次尝试均在页面观察前连接超时（最后一次在新构建之后），不是页面缺陷诊断；没有导航、重启或接管。375/768/1440、浅深、normal/reduce的新页面矩阵全部尚未观察。旧174项/9图仅历史。
- 静态源色值配对文字最低约5.26:1；暗色输入边界反例2.8249:1修至3.3056:1。仅是指定token计算与配方守卫，不是整站实际对比度/可访问性通过。

**开发占用已交还，停止源码写入和浏览器重试。** 待确认验证占用后可由验证方有界补验：先真实重载首页/React/Vue，再观察375/768/1440与实际主题/reduce状态；优先看首页标题分行、React多栏阅读密度、Vue代码/API区、移动目录及键盘焦点。若连接仍失败，记录阻塞，不能以旧图替代。07/37调度不变；本轮没有npm安装、stash/reset、commit/push或删除用户文件。

最新记录：research/validation/visual-refresh/integration-result.json、final-fingerprints.json、production-http.json、browser-blocker.json。旧分区摘要/指纹保留原样作为阶段证据，不覆盖当前最终文件。

## 本轮实施过程与此前历史（以下不是最新状态）

# 新主线：参考站驱动的产品型视觉重做

更新：2026-12-11T06:49:28+08:00。用户明确不喜欢旧风格，要求重新学习参考站并直接开发。**editorial-monocle不再是新版视觉约束**；旧杂志风与下文旧计划仅作历史，不得作为新验收目标。保留自研tokens、React19/Vue3/Vite6、公开接口/路由与已验证交互；不引入CSS框架。

当前占用：**ACTIVE**，仅本轮首页、五核心React/Vue文档与导航视觉工作。旧AI元数据/9场景已闭环，不重复作为开发主线。inert轮次已安全暂停：执行方及两端负责人均未改运行源码、未启动测试或创建helper；原缺口仍未验收。

已核实参考原则：Element Plus一致性/反馈/可控、Ant Design系统字体与少量字级、shadcn预览—真实源码—依赖连续路径。已在可用的公开参考浏览器真实观察 Arco 官方首页、shadcn 当前 base/button 文档、Element Plus 按钮页，并实际展开后者源码；证据与取舍见 design-direction.md。Mac 本机产品浏览器此前两次在观察前超时；公开参考已观察不等于新版产品已验收，旧图仅before。

07:02 实施中：自研浅/深tokens和Button/TextField/Switch/Tabs/Modal共享配方、首页横向导航与文档紧凑导航已改；主题slug仅为兼容保留。三个页面分区仍在实施，尚未整合测试、构建或刷新5199。仅本轮创建的20份测试备份追加.snapshot，防止Vitest重复收集，原字节保留且映射记入baseline.json。新版验收不得引用旧174项或旧9张页面图。

原07/37调度不变，不新增团队、依赖、账号、仓库或远端发布。运行前快照与指纹保留在research/validation/visual-refresh/before和baseline.json。

---

## 以下是06:31及更早的历史接力

# WineryUI 库级重制 · 持续接力

更新：2026-12-11T06:31:19+08:00；原Mac仓库 `/Volumes/NAS/WineryUI`，main / 779c10b。保留所有未提交成果；未stash/reset/commit/push/远端部署，未改依赖或调度。

## 当前结论与占用

**AI阶段执行与三页浏览器补验已完成有界收口。此前浏览器超时已成为历史，不再写作当前无法连接；不宣称全库或四端完成。**

开发占用：**RELEASED**（以 `.maintenance/active-work.json` 为准），本轮写入结束。Task #4和阻塞Task #6的本轮范围已闭环；剩余平台/全站边界不是等待浏览器的占用理由。5199保留且未重启，5200仍停止，其他项目服务未动。

- 既有完整回归：20文件174项exit0，`closeout-full-tests.log`；既有AI定向3文件14项exit0，`closeout-directed-02.log`。本次没有重跑这些测试，历史快照不相加。
- 本次仅公开元数据复建：`npm run build`，648模块、13编译入口exit0，`browser-recovery-metadata-build.log`；public/404与镜像HTML不计编译入口。
- 新公开资料核对：5199的421个入口/资料URL及另20个三页引用资源，内容/字节/适用MIME通过；181个规范.txt为text/plain。旧alias仍有62个无MIME，仅兼容字节，不冒称已修复。`browser-recovery-http.json`。
- 当前索引revision：`d1b297402616cf502c213f76ca722c728d09ca8769e33aba26a8cfcbe0052e97`。verification与索引一致，生成和浏览器证据均为passed-bounded；不改写8份冻结输入、不声称独立第三方盲测。
- `check:ai`、`git diff --check`通过；235份代码/配置/测试来源、锁文件及运行token CSS未变。9张新主图SHA/尺寸已核对，逐图视觉审阅及真实交互来自恢复输入，本次未重复操作浏览器或发图、未创建新证据包。
- 搜索反例-02的0项/13项行为RED仍有效；初次manifest收集失败不计RED。原产品未被变异。

## 三页浏览器补验（2026-12-11 06:07 HKT，有界完成）

权威输入：`research/validation/ai-cycle/browser-recovery-20261211.json`；汇总：`closeout-browser.json`、`docs/ai/verification.json`与`research/validation/results.json`。三次历史超时完整保留，原因未确认。

- AI、React、Vue各覆盖375×812深色+reduce、768×1024浅色+normal、1440×1000浅色+normal，共9场景，document水平溢出均0；**不是完整尺寸×主题×媒体矩阵**。CSS视口与截图像素独立记录；9张-full图是完整视口内容，非长截图。7张旧内存/外壳/clip裁切图排除，Vue初态图只作辅助。
- AI真实重载后main padding=24px；搜索0→Modal组件过滤1→全部77→复核13；窄屏菜单Escape还焦，规范Modal源码链接读到真源码。
- 两端必填、输入/开关、Modal关闭初焦/双向Tab/Escape还焦/取消0→确认1、Tabs跳禁用及草稿保留均有实际操作。React关键交互在reduce下；Vue必填在normal、Modal/Tabs在reduce下。React768/1440截图是重新导航后取消0次，Vue对应图为确认1次，不混淆阶段。
- 最后清除模拟，回到AI入口449×626、浅色、reduce=false、菜单收起。元数据同步没有再操作浏览器，也不宣称对这次纯元数据复建另做了视觉回归。

## 保留边界（不扩本轮范围）

全站首页/详情的本轮视觉回归、完整状态矩阵、真实移动设备/触控/读屏、跨浏览器、GPU、Flutter与跨平台像素等价仍未验收。媒体模拟信号不等于所有动画停止或无障碍通过；Modal未因此获得背景inert、滚动锁、Portal/Teleport。旧public/404开发样式引用未修复。

当前库存仍22组件（5个双端契约、17个待补）、24效果（8条映射5份契约、16条metadata-only）、31示例/页面项；不是完成率。研究新增Motion accessibility来源及采用边界见 `research/p2-evidence-audit.md` 第11节。旧108文件包是05:44阶段历史快照，本轮不重复打包或交付截图。

既有香港07/37分巡检保持原调度，本轮没有新建团队、服务调度、组件或效果。

---

以下保留原设计方向、既有实现与历史记录；旧测试/页面观察仅适用于其对应阶段。

## 最新定位：AI 优先的跨平台设计与实现系统

用户最新追加目标：组件库、动效库与UI组合不仅供人阅读，更要让AI依据公开入口检索、选型、组合、生成并验证真实效果。以下标准与视觉/交互标准同时生效，不能靠增加说明替代修复或真实运行。

- 每个组件/效果/组合需有稳定标识及源码来源；说明何时用/不用、上下文、真实依赖/导入、最小可运行同源例、实际API/事件、状态与组合限制、tokens、可定制与禁用项。
- 效果另列触发目标、动态参数、生命周期清理、reduced-motion、性能/兼容性和静态/CSS降级；玻璃不得宣称任意DOM折射。
- 复用现有registry、manifest与真实示例生成机器索引和人读入口，避免第二份易漂移清单；不引入AI服务、账号、CSS框架或无关依赖。
- React/Vue分别给真实签名与代码。Vanilla/Flutter按实际实现和运行条件分列；框架覆盖不等于桌面/移动、键盘/触控、主题/减少动态覆盖。
- 首批仍限五核心和已有高价值效果，但总索引覆盖现有组件/动效/UI组合，并将未补AI契约、未运行或未验证项显式标记。
- 新核心验收：仅依据公开给AI的资料生成代表性React/Vue组合，实际核验导入、事件、状态、键盘焦点、构建与页面；分开标记“手写例已跑通”“按公开说明生成已跑通”“未验证”。保留生成尝试及修正，不把schema有效或源码存在当AI复现通过。
- 执行顺序：先收口第二轮新回归/构建与可获取的页面证据，再有界扩展AI契约与复现用例；视觉入口阻塞应保留为阻塞，不能用AI文档抹去。

## 当前契约覆盖历史计划

- 接受用户“重新制作”的要求，不再把旧 P0/P1 完成比例作为基线。
- 保持 editorial-monocle、自研组件与 CSS tokens，不引入 CSS 框架，使用 **Vite 6**。
- 当前质量主线是状态/键盘/焦点/真实代码与可见界面，不以目录数量或 P2 百分比替代质量。
- 玻璃降为可选展示；首页不以它作为主视觉。
- `PLAN-v2.md` 的 Vite8、相对周计划，以及旧设备路径、旧服务进程、Motion1.19.0、旧浏览器状态均为历史信息，不能作为当前运行指令或验收证据。
- 历史研究日志与一致性审计不等于本轮通过；`research/p2-evidence-audit.md` 已标注为重制前的基线快照。

## 已实现

### 核心控件与共享配方

- **Button**：默认 type=button；显式 submit 保留；disabled 不回调；class 与基础配方合并；React19 ref 透传。
- **TextField**：每实例稳定 ID、提示/错误即时切换与描述关联、外部描述合并、native required/disabled、外部焦点事件不覆盖内部状态。两端移除不一致的框架专属动画。
- **Switch**：原生 checked 与 ARIA 同步；受控/非受控明确。Vue 新增 modelValue 并保留 checked/defaultChecked 与原生 @change Event，未照搬其他库的回调签名。
- **Modal**：初次焦点、双向 Tab 闭环、Escape、关闭恢复、最新回调和顶层对话框处理。最终 React 去除透明入场/退出依赖，重要内容即时可读；共享 CSS 补窄屏最大高度、滚动与44px关闭触点。
- **Tabs**：方向键/Home/End、跳过 disabled、单一 roving tabindex、稳定 ID 与 panel 互指。最终移除 React 专属滑动下划线，激活状态由两端共享 CSS 即时表达。

### 官网与详情

- 首页改为短品牌引导、五组件工作台和可搜索目录；移除默认弹窗、永久假成功 toast、重复主题入口、自动挂载的整页 Vue 重复展示。
- 导航改为窄屏披露式两列，不使用横向滚动隐藏主导航。Escape 收起并将焦点还给触发按钮；唯一主题入口位于侧栏/移动菜单。
- 首页动效保持轻量；本机 Motion hook 的动态订阅差异由 `home-motion.js` 适配，normal→reduce 会停止 hover 位移并把回顶 smooth 改为 auto。首屏内容不隐藏。
- 核心详情按单组件展示；五组件各提供三个状态/交互示例。`CoreExamples.jsx` 预览与复制均读取 `core-examples.jsx`，不再用字符串替换伪造 HTML。
- 复制失败有可见恢复提示与可选源代码；移除未核验的 npm 包名和“已落地 Portal/asChild”等旧描述。其余17个条目明确标为旧版待复核。
- `/vue.html` 为独立对照入口；持久主题在挂载组件前初始化，避免浅暗 token 混合初态。
- manifest 的计数从错误25修正为实际数组22，首页仍直接使用数组而非手写计数。

### 可选玻璃与研究

- 保留稳定 canvas、失败清理、context lost/restored、动态 reduced-motion、不可见暂停及资源限制；24项 mock 回归通过。
- 纹理是“主题背景＋光晕”的合成纹理，**不是任意 DOM 背景采样/真实 DOM 折射**。GPU与长期 paused 现场问题未验收。
- 九个用户指定参考来源的实际阅读与应用原则保存在 `research/p2-evidence-audit.md`；源码差异先作为修复动机，再与最终测试区分。

## 历史本机运行参考（最新状态见顶部）

| 项目 | 实测 |
|---|---|
| Node / npm | 22.23.2 / 10.9.8 |
| 根依赖 | Motion15.0.2、React19.3.1、Vue3.5.47、Vite6.4.6、Vitest3.2.7 |
| 安装位置 | 只在仓库根目录；已恢复旧跨系统原生依赖和子目录残留路径问题 |
| Flutter / Dart | 当前 PATH 未找到；未安装 SDK，未运行 Flutter |
| 当前服务 | 最终 `npm run preview`，仅 `127.0.0.1:5199`，不是旧服务 job |
| 最后健康检查 | 03:14 HKT，首页、docs.html、vue.html 均 HTTP200，且有 Node 监听 |

```bash
cd /Volumes/NAS/WineryUI
npm ci
npm test -- --maxWorkers 2
npm run build
npm run dev       # 开发预览；与生产预览共用5199，不要同时启动
npm run preview   # 生产构建预览；当前已在运行
```

启动前先检查5199现有监听，不重复创建、不杀未知进程。早期开发服务曾中止；本轮已恢复为独立本机生产预览。HTTP200只是路由证据，不等于视觉或交互通过。

## 首轮历史验证证据（不替代本次AI阶段）

机器可读索引：`research/validation/results.json`。

| 层级 | 命令/路径 | 结果 |
|---|---|---|
| 完整回归 | `npm test -- --maxWorkers 2` | exit0；13文件、107通过、0失败 |
| 测试完整日志 | `research/validation/rebuild-tests-final.log` | 1162 bytes，UTF-8有效、0 NUL，含完整汇总 |
| 生产构建 | `npm run build` | exit0；Vite6.4.6，601模块、10 HTML入口 |
| 构建完整日志 | `research/validation/rebuild-build-final.log` | 4420 bytes，UTF-8有效、0 NUL |
| 补丁检查 | `git diff --check` | exit0；已修复 main-docs.jsx 换行/空白 |
| 预览日志 | `research/validation/preview-server.log` | 当前本机生产预览，不是部署 |

`integration-tests.log` 是被中断、含 NUL、无全量汇总的旧日志，**不得用于通过结论**。后续每次测试使用独立日志，不覆盖仍在写入的文件。

### 首轮浏览器历史观察

实际 viewport **449×626**，内容宽434px：
- 收起和展开导航均无全页水平溢出；展开导航自身 overflow=0。
- 只有一个主题组、没有默认 toast、没有首页 Vue 重复根节点；浅/暗切换、重载持久化与菜单 Escape 焦点恢复已操作。
- 搜索 Modal→精准文档锚点；不存在项→空结果→Escape清空并保留输入焦点。
- 详情 Button 操作0→1；复制返回“已复制当前示例源代码”，代码来自实际 demo。
- TextField 错误即时显示且描述 ID 指向错误；输入后恢复 hint 和通过反馈。
- Tabs 箭头跳过 disabled，更新 aria-selected/tabIndex/panel；Modal 初始焦点、Shift+Tab/Tab 闭环与 Escape 恢复均曾操作。

可用于当前对应区域的截图：
- `research/validation/rebuild-home-light.png`
- `research/validation/rebuild-home-dark.png`
- `research/validation/rebuild-mobile-navigation.png`
- `research/validation/rebuild-docs-button-code.png`
- `research/validation/rebuild-docs-field-error.png`

**视觉边界**：随后浏览器连接持续超时。最终 Modal 去动画版、Tabs 即时下划线版及恢复后的生产预览未完成再次截图；它们已通过最终完整回归。桌面尺寸调整也未成功。因此不宣称宽屏、读屏、触屏、GPU、Flutter或四端像素验收。`before-*` 与旧 `*-narrow.png` 均为中间/修复前证据，不要当成最终截图。

## 历史规划（当前续接以顶部清单为准）

1. **补完视觉闭环**：浏览器恢复后复验最终 Modal 首帧可见/关闭恢复、Tabs 下划线即时匹配选中项；补390px与1440px的浅/暗截图及核心控件焦点态。验收：无全页/导航横向溢出、内容可读、触点可达；不把 DOM 断言替代真实读屏/视觉。
2. **验证表单 reset 边界**：仅针对 React/Vue Switch 与 `tests/core-controls.test.jsx`，先实测 form.reset() 后原生 checked、内部状态和 aria-checked 是否一致；当前只是待验证假设，不是已复现缺陷。若失败，取得行为 RED 再做最小修复。
3. **补 Vue 同状态详情和精确代码**：以五核心相同数据/状态为输入，收敛独立 Vue 对照页，并提供与实际 Vue demo 同源的可复制代码；逐项验证事件次数、disabled、提示、焦点，不声称共享CSS即同像素。
4. **再扩剩余条目/Flutter**：每轮只选一类，把旧版条目升级成“真实状态→准确代码→测试/截图”；Flutter先建立可运行样例与明确SDK条件，当前不承诺已运行。

所有后续轮次保持有界、可终止、有证据。依赖仅根目录；保护现有未提交修改；不远端推送、不发布、不破坏性清理。遇到活跃开发只读巡检。
