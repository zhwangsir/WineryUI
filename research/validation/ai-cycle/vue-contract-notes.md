# Vue 五核心 AI 契约：源码证据与交付边界

仓库：/Volumes/NAS/WineryUI；HEAD：779c10b。工作区含其他分区未提交内容，本契约绑定当前工作区源码 SHA-256，不把 HEAD 内容或构建资源哈希当作已审阅源码。

本分区只写两份文件：

- docs/ai/contracts/vue-core.json
- research/validation/ai-cycle/vue-contract-notes.md

## 结论与证据矩阵

| 阶段 | 字面定位 | 实际分支/边界 | 结论范围 | 状态 |
| --- | --- | --- | --- | --- |
| Button | components/vue/button.vue:5–28；components/css/button.css:3–58 | 默认 type=button；disabled=false 才 emit click；attrs 与 default slot 落在原生 button | 两个变体、原生事件、真正禁用；不内建 loading/导航 | confirmed |
| TextField | components/vue/text-field.vue:6–18、22–42 | 仅声明 focus/blur；input 原生事件与 value 经 attrs 透传；describedBy 每次渲染去重合并 | 没有 modelValue/update:modelValue；class/style 作用于 input 而非 wrapper | confirmed |
| Switch 值与事件 | components/vue/switch.vue:6–18、40–48 | modelValue 优先 checked，再 inner；先 boolean 更新、再原生 Event，随后恢复 DOM 权威值 | 不能混淆布尔值和 Event；异步读取旧 Event.target 不保证还是请求值 | confirmed |
| Switch reset | components/vue/switch.vue:14、20–39 | 捕获挂载初值；ownerDocument 捕获 reset 后微任务重查取消/存活/当前 form 归属 | 非受控恢复挂载初值；受控保持 props；不伪造 change/update:modelValue | confirmed |
| Modal | components/vue/modal.vue:7–15、33–93、96–118 | open 受控；dismiss 无参；truthy footer prop 文本插值优先，否则 #footer；attrs 在遮罩 | 复杂操作用真实 #footer；焦点恢复有连接/可用/当前焦点条件 | confirmed |
| Tabs | components/vue/tabs.vue:6–47、50–87 | value/defaultValue；change 传值；左右/Home/End 跳过禁用；panel 字段文本插值 | 全文件没有 slot，不能生成 #panel/VNode 面板；当前仅水平语义 | confirmed |
| 示例接线 | showcase/src/vue/core-catalog.js:3–8、11–67 | 同一 examples/*.vue 分别通过编译 glob 和 ?raw glob，再按同一文件名取预览/源码 | 复用现有 15 个 SFC，没有新增重复手写演示或字符串拼接伪源码 | confirmed |
| 历史执行 | research/validation/cycle2/tests-final.log:59–79；build-final.log:7–69 | 15 文件/144 测试通过；635 模块/10 页面构建；均退出 0 | 既有手写样例与集成状态，不是本轮新 AI 页面执行 | confirmed |
| 设备现场 | 集成方当前交接及 cycle2 下对应截图 | 1280×960 的 Vue Modal 焦点闭环、Tabs 禁用跳过、真实 SFC 复制 | 本代理未重新操作或逐像素复核截图；仅保留交接明确确认范围 | confirmed（交接来源） |
| 未验收设备 | 当前交接 | 375/768/1440 与减少动态现场没有通过验收 | 不外推通过，也不在缺少失败轨迹时擅自判定组件代码故障原因 | unknown |
| AI 生成执行 | 本分区 | 只生成契约；没有生成/挂载新组合页面 | 每项均显式 aiGeneratedExecution.status=not-run | confirmed |

契约已经覆盖五个固定 ID、完整 API/事件/状态边界、实际 import 与 relativeTo、依赖、最小现有 SFC、组合/令牌/定制/禁止项、适配及分层验证。sourceFiles 的并集与 reviewedSourceHashes 一一对应，共 30 个真实文件；15 个示例每类三个、每类恰好一个 minimum。

## 决定性契约

### attrs 不是统一的根元素透传

- Button：原生 button。
- TextField：内部 input；不是 .wui-text-field。
- Switch：内部 checkbox input；不是 label/track。
- Modal：外层遮罩 div；不是内部 role=dialog。给遮罩 aria-label 不会替代内部 dialog 的 title 命名逻辑。
- Tabs：外层 .wui-tabs；另外将 aria-label/aria-labelledby 明确用于内部 tablist，后者存在时优先。

显式 prop/ARIA 绑定的优先权已经在相应条目说明；不可为了“可定制”建议调用方随意覆盖控件语义。

### Switch reset 的责任与观察点

对象是 mounted 时获得的真实 checkbox，而不是抽象演示变量。原生 form reset → ownerDocument 捕获监听 → 同步核对 element.form → queueMicrotask → 再检查 active、defaultPrevented、input 身份、当前 form-owner → 非受控 inner 恢复 initialChecked/受控保留 props → checked 对齐 isOn。卸载会移除监听并使已排队操作失效。

结果应在原生默认动作、微任务和 Vue 提交后观察。defaultChecked 后续属性变动不是新的 reset 默认值。取消、无关表单、owner 已变化或已卸载均不能造成越权状态更新。该链不发送用户 change/update:modelValue；没有持久化、网络提交或自动业务重试。

### Modal footer 与 Tabs panel 必须区分

- Modal footer 的声明类型虽然含 Object/Array，但模板使用文本插值；它不等同 ReactNode 渲染。真实 #footer 插槽存在且支持按钮。truthy footer prop 会阻止 #footer 分支显示。
- Tabs 没有默认、命名或 scoped slot。panel !== undefined 才创建关联面板；panel 内容插值为文本。非当前面板 hidden 且插值为空，不能据此宣称任意子组件状态会保留。
- 最小真实用法分别引用 ModalInfo.vue 与 TabsBasic.vue；交互底部操作引用 ModalConfirm.vue/ModalForm.vue。没有生成替代性的假模板。

## 本轮只读验证结果

1. Python 严格 JSON 解析及当前 contract-schema.json 全部实际约束校验：通过，最终退出码 0。逐项检查 schemaVersion/platform、必需字段、类型/枚举/const、SHA-256 正则、对象与数组结构。此为针对当前 schema 所使用关键字的标准库校验，不声称实现了任意 JSON Schema 2020-12 的全部功能。
2. 额外语义检查：5 个 ID 顺序/身份；30 个源文件 SHA-256 重新计算相符；sourceFiles 与哈希键集合相等；15 个既有 SFC、5 个最小示例；15 条 imports 均按 relativeTo 解析到实际文件；每项 props/events 字段完整；各组件 tokens 集合与对应 CSS 的直接引用一致；5 项 AI 执行状态均为 not-run。最终退出码 0。
3. 实际目录使用 import.meta.glob，不是逐项静态 import。首轮接线检查误按逐项 import 查找而退出 1；重新读取 core-catalog.js 后，校验改为真实的编译/原始文本双 glob 与 example 文件映射，最终通过。没有为通过检查而改写任何产品代码。
4. 使用仓库现有 @vue/compiler-sfc（Vue 3.5.47），对 15 个现有 SFC 执行 parse、compileScript、compileTemplate，全部通过，最终退出码 0。仅内存编译，无构建产物、无新示例、无新依赖；不是浏览器挂载或 AI 生成运行。
5. 复核历史日志：npm test -- --maxWorkers 2 的 15 文件/144 测试、npm run build 的 635 模块/10 页面均记录 PROCESS_EXIT_CODE=0。本契约轮没有重跑产品全套或重新构建，避免与集成分区重复操作。
6. 固定尺寸依据已实际计算：8×5.5=44px 控件最小值；8×5=40px、8×2.5=20px Switch 轨道；8×48=384px Modal 默认 max-width。它们来自当前两个主题 base-unit=8px，不是跨任意主题的普遍保证。

结构核验使用标准库，SFC检查使用仓库已有Vue编译器；未引入新的验证依赖。

## 旧 Docs 的适用边界与冲突（仅记录，未修改）

1. docs/manifest.json:2 明示来自 React props 签名，不能当成 Vue API 的统一权威。Button :9–10 仍写 12px 大写/字距与 200ms hover；共享 button.css:14–25 实际是 body-lg、正常大小写、字距0、transition:none。manifest :43、:47 所列 radius/motion 不是当前 Button 基础规则的直接依赖。
2. docs/manifest.json:804 的 Modal fade+rise 8px 说明不能直接用作当前 Vue 动效事实；modal.css 虽定义 keyframes，却没有在 Vue 基础规则中应用该 animation。:825–850 的 ReactNode/children/footer 是平台相关信息；Vue 真正的底部复杂内容入口是 #footer，而不是 footer prop 渲染 VNode。
3. docs/manifest.json:932 仍说 Tabs 大写；当前 tabs.css 为 text-transform:none。:942–956 只记 string/onChange，Vue 实际允许 string/number 并 emit change(value)。:960–963 把 tabs[].panel 放在 slots 数组，不代表 Vue 存在 #panel；组件全模板未发现任何 slot。
4. docs/manifest.json:440–493 的 Switch 条目不足以推导 Vue 的 modelValue 优先权、boolean 更新事件或完整 reset 语义；特别不能把 defaultChecked 当作动态默认值更新协议。
5. showcase/src/vue/core-catalog.js:48 的“恢复触发器焦点”是示例场景的简写。组件实现只在触发器仍连接且可用、关闭时焦点仍在相应范围等条件成立时恢复，不应扩写成无条件保证。
6. text-field.css 与 tabs.css 的附加 small 规则引用 --winery-text-caption-size，但 tokens/dist/wineryui.css 当前没有定义它。CSS 附加尺寸/布局类不等同公开 Vue props；Switch class 还只透传到 input，Tabs vertical 类也没有对应垂直键盘语义。
7. --winery-font-mono 不是当前 tokens 定义。现有 core-docs.css 已使用 ui-monospace/monospace 回退，因此这里不把先前代码字体问题冒称成当前未修复故障。

## 验收分层与剩余边界

- 已有手写示例/自动化：历史完整套件和构建确已成功；本轮另行确认 JSON/路径/源哈希/双 glob 接线，并重新内存编译既有 15 个 SFC。
- AI 新生成内容：只产出契约，尚未生成执行新的组件组合；not-run 不能被“已有样例已跑”覆盖。
- 现场设备：1280×960 仅采用交接明确的 Modal、Tabs、源码复制结果。TextField/Switch 的完整独立设备行为不在该确认范围。
- 375/768/1440、减少动态现场、真实触屏/输入法/辅助技术/跨浏览器未形成通过验收。本地媒体查询或 JSDOM 断言不是现场验收证据。
- research/validation/cycle2/preview-current-build.json 自身声明“HTTP及构建字节一致；不是GUI验收”；它的产物哈希没有被复制进 reviewedSourceHashes。
- 如果后续共享组件、CSS、令牌、入口或示例变化，应重新审阅并更新对应源码哈希；当前契约不是将来版本保证。

没有修改产品、测试、manifest、registry、根配置、依赖或共享记录；没有运行浏览器、安装、发布、提交或推送。此文件交付后本分区停止写入，后续全套/集成验收由协调方统一执行。范围仅为 Vue 五核心契约，不宣告全组件库或 AI 生成能力完成。
