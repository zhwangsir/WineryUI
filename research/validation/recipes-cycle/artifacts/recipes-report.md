# 五核心共享 CSS 配方闭环

## 结论与范围

本轮五核心 CSS 配方修复完成。最新实际执行：6 个测试文件、73 个测试通过，exit 0，其中新增静态配方测试为 10/10。证据范围是 CSS 源码声明、双主题 token 数学计算及既有 React/Vue DOM 回归，不是浏览器像素、真实触控命中或屏幕阅读器验收。

唯一工作目录：/Volumes/NAS/WineryUI，实际 Mac 环境。开始核验 HEAD 为 779c10b；工作树已有其他分区改动。本轮差异相对于 research/validation/recipes-cycle/baseline/ 保存的五份实际工作树 CSS，而不是用 Git HEAD 覆盖既有修复。

本轮产品文件仅修改：
- components/css/button.css
- components/css/text-field.css
- components/css/switch.css
- components/css/modal.css
- components/css/tabs.css
- 新增 tests/core-recipes.test.js

其余本轮产物只写入 research/validation/recipes-cycle/。没有修改 React/Vue 逻辑、tokens/生成物、包文件、依赖配置、Docs、ACTIVE 或共享记录；没有安装、提交、推送或浏览器操作。

## 已证实差异与有限修复

### 1. 输入边界不是装饰线

原 TextField 底线复用 border：editorial 是文字色 10% alpha，dark-console 是文字色 12% alpha。与 bg、surface、surface-alt 合成后的必要识别边界均低于 3:1。边界改用现有 text-secondary，不更改 tokens。

| 主题 | 背板 | 原底线 | 新底线 |
| --- | --- | ---: | ---: |
| editorial | bg | 1.219831 | 4.554935 |
| editorial | surface | 1.220138 | 4.594642 |
| editorial | surface-alt | 1.216334 | 4.137385 |
| dark-console | bg | 1.297151 | 9.584340 |
| dark-console | surface | 1.398868 | 8.444482 |
| dark-console | surface-alt | 1.440125 | 6.987572 |

表中显示值作展示舍入，断言使用未舍入结果。最低 4.137384652754968 只用于非文本边界 ≥3 的结论，绝不作为 16px 标签 ≥4.5 的通过依据。border-strong 在 editorial 三背板仍仅约 2.4223–2.4661，故没有把它当作替代方案。

依据：必要识别的控件边界与相邻颜色需达到 3:1，细线抗锯齿仍需实际视觉检查：https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html

### 2. 正常文字统一采用正文控制层级

Button 基础文字、TextField 标签、Switch 标签、Tabs 页签从 12px editorial 标签层级改为既有 body-lg 16px，tracking 0、text-transform none；TextField 输入从 body 14px 改为 body-lg 16px。Button small/large 不再靠缩小字号区分，保留 padding 尺寸差异。Modal close 本已 16px，只补齐字体、行高、字距和盒模型声明；标题继续使用 heading，正文仍为 body 14px。

控制标签、输入、必要提示及 Tabs panel 使用现有 text 主色，保证三个背板都按正常文字 4.5:1 检查。SectionLabel 保持原来的 editorial 12px、大字距、uppercase 配方，未改变。

| 正常文字角色 | editorial 最低值 | dark-console 最低值 |
| --- | ---: | ---: |
| 修复前 secondary 标签/未激活页签 | 4.137385（不足 4.5） | 6.987572 |
| 修复后 text 标签、输入、提示、页签/panel | 14.584700 | 13.830297 |
| 修复前 muted 提示/placeholder（未额外乘 UA opacity 的乐观值） | 4.257573（不足 4.5） | 5.242871 |
| 修复后 placeholder：text × 显式 opacity 0.7 | 5.833075 | 7.532179 |
| 保留 danger 错误文字 | 5.638926 | 5.005855 |

Hint/error 改为 body 14px，并使用对应正文行高。Placeholder 显式设置 opacity 0.7，避免原半透明 token 又被 UA 默认 placeholder opacity 乘一次。

Modal body/close 保留 secondary，但只按组件明确的不透明 surface 背板使用，editorial 为 4.594642160405178，dark-console 为 8.444482127216029；它没有被扩用到 surface-alt。测试日志的 ENABLED_TEXT_MINIMUM=5.005854569700573 是三背板循环集合的最小值，不包含单独检查的 Modal surface 内部文字；全套检查包含该 Modal 最低 4.594642。

正常正文、标签、提示、placeholder 按 ≥4.5:1；16px 并非大文本；inactive/disabled 不被错误纳入正常启用文字的通过声明。依据：https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html

### 3. 44px 最低操作框与直角

五核心操作元素均声明 border-box、至少 44px 的 min-width/min-height（8px base-unit × 5.5）；Switch 最低尺寸加在整个 label 上，而非只扩大视觉 track。Button small、Switch small 仍受最低值保护。Button 默认 padding 调整为横向 16px、纵向 8px，避免文字增大后不必要地膨胀。

TextField 按源配方计算的名义高度：editorial 原 14 × 1.7 + 16 + 1 = 40.8px；dark-console 原 14 × 1.65 + 16 + 1 ≈ 40.1px；新配方均为 16 × 1.7 + 16 + 1 = 44.2px，另有 min-height 44px 声明。此处仅为 CSS 算式，不是浏览器测量。

局部 border-radius 0 保持五核心直角；没有改变 dark-console 的全局 radius tokens，没有新增阴影、渐变或框架。

44×44 是本轮明确设计目标；WAI 对应 Target Size (Enhanced) 是 AAA 条目，不能误称所有 WCAG AA 控件必须 44px：https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html

### 4. 状态区分与非必要过渡

保留已有 2px focus-visible 独立 outline 和 2px offset。TextField error 底线/错误文字采用 danger，未用 error 覆盖掉 focus outline；disabled 保留 opacity/cursor 区分，启用控件没有整体淡化。

Button 前景/背景反转不再同时渐变；Switch 轨道/旋钮即时换色，仅保留旋钮位置 transform 反馈。两端反色的同步连续过渡会使前景和背景明度相交；测试采用 sRGB 中点数学模型得到 1:1，不宣称已经测量浏览器每一帧。Tabs 原同色冗余 color transition 也取消。

所有相关 CSS 在 prefers-reduced-motion: reduce 中继续关闭 transition，Modal 不重新添加默认入场 animation。此证据仅是 CSS media 规则，不包含运行时切换系统偏好的验证，也没有修改 React/Vue 动画逻辑。

## 真实 RED → GREEN 与回归

所有测试从仓库根执行（通过 npm --prefix 指定根目录），使用现有 Vitest 3.2.7 和现有 PostCSS；没有安装依赖。新测试用 Node 环境解析真实 CSS 与 shipped tokens，避免把 JSDOM 当作布局引擎。

| 日志 | 运行阶段 | 实际结果 | 退出码 |
| --- | --- | --- | ---: |
| 01-tracer-red.log | alpha 基准 + 原输入底线 tracer | 1 失败 / 1 通过；边界对比断言失败 | 1 |
| 02-tracer-green.log | 只修输入底线后的同一 tracer | 2 通过 | 0 |
| 03-expanded-red.log | 扩充到 10 项、其他配方尚未修复 | 5 失败 / 5 通过 | 1 |
| 04-recipes-green.log | 第一版完整配方修复 | 10 通过 | 0 |
| 05-switch-color-red.log | 再扩展反色过渡契约到 Switch | 1 失败 / 9 跳过；实际 background-color transition 与 none 契约不同 | 1 |
| 06-final-regression.log | 最终配方 + 既有五核心 DOM 回归 | 6 文件、73 测试通过；含 10 个配方测试 | 0 |

RED 均为实际执行、实际发现用例后的配方断言失败，不是模块收集或环境错误。

完整配方定向命令：
npm --prefix "/Volumes/NAS/WineryUI" test -- tests/core-recipes.test.js --reporter=verbose --maxWorkers=2

Switch 反色定向 RED 命令：
npm --prefix "/Volumes/NAS/WineryUI" test -- tests/core-recipes.test.js -t 'inverted button or Switch' --reporter=verbose --maxWorkers=2

最终回归命令：
npm --prefix "/Volumes/NAS/WineryUI" test -- tests/core-recipes.test.js tests/core-controls.test.jsx tests/button.test.jsx tests/modal.test.jsx tests/tabs.test.jsx tests/vue-a11y.test.js --reporter=verbose --maxWorkers=2

最后一轮包含并行分区已提供的最新 Switch reset 等测试，只说明当时工作树整体回归通过，不将其他代理的逻辑修改记成本代理成果。

## 交接文件与范围核验

本目录 artifacts/ 内：
- recipes-cycle.patch：五 CSS 相对本轮基线的增量及新增测试；工作树已经应用，勿重复套用。
- contrast-and-sizing.json：72 行 before/after 前景、alpha、合成 RGB、未舍入比值与阈值数据，及名义高度算式。
- baseline-hashes.json / scope-verification.json：开始/结束 hash 及受保护范围核对。
- 01–06 日志：真实发现数量、断言及显式 EXIT_CODE。

SectionLabel CSS、base tokens、两主题 JSON、tokens/dist/wineryui.css、package.json、package-lock.json、vitest.config.js 的开始/结束 SHA-256 一致。五 CSS 的 git diff --check 通过；增量补丁 git apply --check --reverse 通过（仅检查，没有反向应用）。新测试语法/导入已由最终 Vitest 执行验证。

## 明确未测与后续集成边界

- 未操作浏览器：真实元素尺寸、触点命中、字体加载、抗锯齿、缩放、长文本/窄屏换行、极窄容器中 TextField min-width、视觉层级和截图差异未测。
- 未做屏幕阅读器或四端验证；DOM/ARIA 回归不能替代这些检查。
- 未测真实浏览器动画逐帧或动态切换 reduced-motion；静态规则存在不等于运行时表现已验证。
- 没有修改组件 API 或焦点逻辑；Modal 初次焦点/恢复等既有 DOM 测试本轮重跑通过，但 Portal、SSR、多 Vue app、触发器移除、业务 finalFocus 等整链边界仍不能由本 CSS 分区推导通过。
- 当前主题 component 描述 JSON 中仍有旧 12px/大字距文案，因 tokens/Docs 不属本轮授权，未改；集成方需另行处理描述与新配方的一致性。
- 没有全库 build/全部测试或发布验收结论；这不是库级重制完成声明。
