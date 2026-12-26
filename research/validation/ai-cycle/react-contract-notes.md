# React 五核心 AI 契约：本轮源码审阅与边界

## 结论与身份

已形成符合现有 schema 的 React 五条契约，引用同源的 15 个既有手写示例，其中每个组件明确标出一个最小示例。本轮是源码契约制作与静态核验，不是产品回归、AI 新生成页面执行或设备视觉验收。

- 唯一目标仓库：/Volumes/NAS/WineryUI。
- 本轮实测 HEAD：779c10b42f08ff84c4d17159d7f0e88f258fbf0c。保留原有未提交成果，实际审阅身份由契约内 16 份文件的 SHA-256 固定。
- 审阅批次时间：2026-12-10，America/Los_Angeles；契约批次标记为 2026-12-10T12:12:58-08:00。
- 唯一写入：docs/ai/contracts/react-core.json 与本 notes。未修改组件、CSS、示例、测试、依赖、Docs、registry/manifest、共享记录；未提交、暂存、重置或推送。
- 契约 SHA-256：94de11210102db76a761194b9605d8f13ad11aafe02d5e44ce780c09e9245e68。
- 使用的 docs/ai/contract-schema.json SHA-256：13420575db20bc54e0037f642533ff3824b0b5652f7d5f0b2f6a23c745e459b2。

## 证据矩阵

| 阶段 | 当前定位与所见分支 | 支持的结论范围 | 状态 |
| --- | --- | --- | --- |
| Button | components/react/button.jsx:9–27；CSS:3–57 | 默认 type=button；className 合并；React 19 ref 经 rest 到 button；disabled/ARIA同源 | confirmed（源码） |
| TextField | components/react/text-field.jsx:10–48 | useId；error 优先 hint；即时描述关联；原生 required/disabled；focus/blur 合并 | confirmed（源码） |
| Switch | components/react/switch.jsx:10–75 | 受控 checked 或挂载初值；原生 reset 捕获后微任务检查取消/归属/卸载；不派发 change | confirmed（源码与既有日志，未重跑） |
| Modal | components/react/modal.jsx:21–109 | 父级 open；Escape 无参请求、点击有事件；条件焦点恢复；无原生属性泛透传/portal/滚动锁 | confirmed（源码） |
| Tabs | components/react/tabs.jsx:8–81 | 横向自动激活；不可用受控值可无选择；panel 可省略；非活跃内容卸载；无泛透传 | confirmed（源码） |
| 同源示例 | showcase/src/core-examples.jsx:8–280；CoreExamples.jsx:3–5、45–56、84–124 | 15 个导出真实存在；预览与复制读取同一模块；复制只剔除未使用 import | confirmed（源码与静态关联） |
| 样式与主题 | 五份 components/css/*.css；tokens/dist/wineryui.css:3–150；main-docs.jsx:1–9 | 组件 CSS 自动加载，tokens 由入口加载；主题需祖先 data-winery-theme；共享 CSS 不等于跨端像素证明 | confirmed（源码） |
| AI 新生成使用 | 未生成新页面或执行其编译/交互 | 不提供新生成代码可运行或视觉通过结论 | unknown / not-run |

## 契约覆盖与最小入口

平台固定 react；ID 为 component.button、component.text-field、component.switch、component.modal、component.tabs。采用 schemaVersion=1 和 entries 数组，stateContract/composition/adaptation 均按 schema 为数组。

全部示例均指向 showcase/src/core-examples.jsx，不复制第二套演示代码：

| 组件 | 最小 exportName | 同组件其余真实导出 |
| --- | --- | --- |
| Button | ButtonAction | ButtonVariants、ButtonForm |
| TextField | TextFieldEdit | TextFieldValidation、TextFieldStates |
| Switch | SwitchControlled | SwitchUncontrolled、SwitchDisabled |
| Modal | ModalInfo | ModalConfirm、ModalForm |
| Tabs | TabsBasic | TabsControlled、TabsDisabled |

导入同时记录 default/named 两种真实导出及 relativeTo=showcase/src。根 package.json 的 react/react-dom 声明均为 19.3.1；这不是最低兼容版本证明。五组件没有直接导入 motion，不能因为根包有 motion 就要求这些控件使用它。源码交付也不等于存在可安装的公开 WineryUI npm 包。

公开 props/default、原生透传边界、事件签名、状态所有权、组合、tokens、允许定制与禁止事项均分组件列出。重点避免把 Vue modelValue、Modal className/style、Tabs orientation、Button loading 或 CSS 补充类误写成 React 公共 API。

## 本轮实际静态核验

运行只读校验命令，逐项递归检查当前 schema 实际使用的 type、required、properties、items、const、enum、pattern、additionalProperties 约束；另做项目语义关联检查。实际退出码为 0。

- schema 约束检查通过，访问 161 个 schema 节点；五个 ID 唯一且与指定集合一致。
- 15 条 import 的 syntax、relativeTo 与实际文件路径一致，default/named 导出均存在。
- 15 个示例 exportName 与真实 @demo 标记一一对应，并在 CoreExamples.jsx 接线；每组件恰有一个最小示例。
- 60 项按组件计数的 CSS 变量引用与对应共享 CSS 的 var(...) 引用集合完全一致；未定义的 caption 变量明确标记不可保证可用。
- sourceFiles 并集恰为 reviewedSourceHashes 的 16 个文件，SHA-256 全部与本轮实际文件一致。只包含产品/示例/入口/CSS；测试、日志、manifest、package 元数据不冒充组件源码。
- props 均具有 name/type/default/notes，events 均具有 name/signature/notes；所有证据文件引用存在，源码行范围有效。
- AI 执行状态全部为 not-run；设备证据单独为 not-run-in-contract-review。
- 定向 git diff --check 返回 0；该命令不覆盖未跟踪文件内容，因此另对契约全文检查尾随空白，结果通过。

这里的“导入/导出关联通过”是静态结果，不是本轮新执行 JSX 编译。未运行 npm test/npm run build，未操作浏览器。

## 既有证据与本轮证据分开

本轮读取 research/validation/cycle2/tests-final.log，其中记录 15 files / 144 tests passed，末行 PROCESS_EXIT_CODE=0；读取 build-final.log，其中记录 635 modules、10 个 HTML 入口与 PROCESS_EXIT_CODE=0。这些是既有手写实现/示例的历史集成日志，不是本轮重新执行，不把它们改名为 AI 生成验收。

- tests/core-docs.test.jsx:29–108 的四项手写测试覆盖真实 Button 操作及复制、异步复制失败/重试、导航与部分 TextField/Switch 状态，以及遍历 15 份代码片段。其第7行明确：片段语法由最终 Vite build 验证，而非在 jsdom 中编译文本。不能称为“15个AI生成测试”。
- tests/button.test.jsx:5–35 覆盖 Sidebar 类合并/ref 等；core-controls.test.jsx 中包含 React/Vue 核心控件及 reset 轨迹，不能把混合平台35项说成35项React专项。
- tests/modal.test.jsx:16–130 和 tests/tabs.test.jsx:18–115 分别给出7项与6项已有手写行为测试；它们自己明确 DOM/JSDOM 事件不是浏览器原生Tab或读屏证明。
- tests/core-recipes.test.js:6、101–265 明确为静态配方证据，无布局、像素采集、指针命中或辅助技术验收。
- visual-green.log 中的9项通过也仅按日志读取；本契约不据此声称任何浏览器尺寸通过。现有日志没有逐项绑定本轮全部16份哈希，不作为历史同版本的完整证明。

## 现有 Docs/API 待统一同步的位置

以下均未直接修改，交由集成方同步；“历史 manifest 内容”和“当前页面实际消费”严格区分。

| 位置 | 当前不精确/过时之处 | 源码依据与建议 |
| --- | --- | --- |
| showcase/src/CoreExamples.jsx:13、27、34、41 | React/Vue 混排的 className/class、checked/modelValue、onChange/@change、footer/#footer 等容易被直接抽成错误 React API | 按平台标注或拆栏；React Switch 只用 checked/defaultChecked，React onChange 是 React.ChangeEvent，读取 target.checked；不能生成 v-model/modelValue。 |
| CoreExamples.jsx:16、20 | “标签始终可见”未说明 label 可省略；通用“原生透传”没有解释 input 与 wrapper 目标及被管理的ARIA | text-field.jsx:25–37。改为“提供 label 时保持可见”；列明 className/style/ref 到 input、描述合并与 error 强制 aria-invalid。 |
| CoreExamples.jsx:24 | “禁用时值和回调均不改变”范围过宽 | switch.jsx:26–35、45–65。限定为禁用用户激活不改变；父级 checked 更新及 form.reset 仍可改变禁用控件值。 |
| CoreExamples.jsx:31；core-examples.jsx:222 | “Escape关闭并恢复触发器”写成无条件效果 | modal.jsx:39–44 仅请求关闭，64–72 条件恢复。建议写“Escape请求关闭；父级关闭后，条件允许时恢复此前焦点”。示例当前闭环可关闭，但不宜泛化成所有消费场景保证。 |
| CoreExamples.jsx:34 | open 默认 false 可解释为有效关闭行为，但不是源码默认赋值；未说明其它属性不落DOM | modal.jsx:21、105–106：open未传返回null，Surface只消费四项内容/回调。建议标“未传不渲染”，列明无className/style/ref/aria-label透传。 |
| CoreExamples.jsx:38–41 | “方向键”可能包含Up/Down；“单一可聚焦页签和选中内容”忽略空/全禁用/无效受控value；value仅列string；panel写成必需 | tabs.jsx:8–14、25–38、43、64–74。明确Left/Right/Home/End；空/全禁用无入口，无效受控值可有入口但无选择；支持稳定string/number，panel可省略；默认tablist名称为“标签页”。 |
| showcase/src/Docs.jsx:291–312、366–385 | 五核心摘要/API来自CoreExamples，但CSS Variables仍无条件来自manifest | 优先修正当前页面实际显示的过时CSS变量表；不要因为摘要已替换就认为manifest已无消费。 |
| docs/manifest.json:9–10、22、43–48；scripts/build-docs-manifest.mjs:20–25 | Button仍写12px大写/0.2em、200ms hover、text-muted禁用及radius/motion变量 | button.css:14–25、51–53：body-lg、正常大小写/字距0、即时反色、禁用opacity0.4；实际未消费radius-control与motion-feedback。更新生成器和产物，避免再次生成旧说明。 |
| manifest.json:281–282、319–324；生成器:90–95 | TextField仍写200ms/大写label和装饰border变量 | text-field.css:9–40、70–82：body-lg label；底线text-secondary；placeholder为text×0.7；反馈时长由所选主题决定。CSS表应列实际引用，不以--winery-border冒充输入边界。 |
| manifest.json:453–456；生成器:122 | Switch defaultChecked仍为“—” | switch.jsx:11、14：默认false，挂载时捕获；建议补充原生required/disabled、React事件签名及reset收敛边界。 |
| manifest.json:804、819–822、838–841、854–862；生成器:191–195 | Modal仍声称fade+rise，CSS表列装饰border及motion-surface；回调只列无参形式 | modal.css:15–24、56、75–92：border-strong，只有close颜色transition；旧keyframes未接入。无参handler仍可用，但精确签名须覆盖Escape无参、点击可选React事件；明确是关闭请求。 |
| manifest.json:931–956；生成器:210–214；tabs.css:1 | Tabs旧大写label文案、string限定、panel必需表达 | tabs.css:25–35采用body-lg正常大小写/无过渡；tabs.jsx允许稳定number，panel可省略，disabled参与键盘及选择。同步生成器与注释，不改变历史审计日期含义。 |

## 定制与验证缺口

1. tokens 只有主题选择器定义，没有自动给所有组件选择主题。示例页面加载 tokens 不代表搬运单个组件时也自动得到变量；契约明确宿主入口责任。
2. TextField/Tabs 的补充 small CSS引用 --winery-text-caption-size，但当前 tokens 文件没有该变量声明。补充 success/size/vertical类不等于公共组件prop；契约明确不自动推荐它们。
3. Switch方钮14px、20px行程和2px偏移仍为固定值，与token轨道几何混合；只改base-unit不保证匹配。Button轮廓/圆角、Modal遮罩/层级也不全由token控制，不能宣称“所有数值均来自tokens”。
4. Modal正文未在modal.css单独声明font-family；Tabs按钮选择器也未单独声明font-family，依赖宿主/浏览器继承规则。这是待独立消费环境检查的适配问题，不是本轮已复现的视觉缺陷。
5. SSR/水合、IME/自动填充、RTL/纵向Tabs、Shadow DOM、移动虚拟键盘、真实Tab遍历和读屏未在本轮运行。Switch同步reset-click竞态、活动离线form仍保持此前边界，未用旧通过扩张保证。
6. AI生成执行全部未做；后续应使用这份契约生成消费案例后另行编译、交互和视觉验收。此次没有将15份既有手写示例重新包装成AI生成示例。
