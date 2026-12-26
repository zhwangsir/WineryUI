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
