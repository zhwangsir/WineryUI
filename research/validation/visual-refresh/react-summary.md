# React 五核心文档 · Product Studio 改版结果

## 结论

本分区实现及定向回归完成：最终 1 个文件、11 项测试通过，退出码 0。新结构不是仅换色：增加完整组件目录与搜索恢复、页内导引、分状态真实预览、连续 JSX 源码工具区、独立 API / 事件 / 设计变量 / 接入区。浏览器视觉与整合构建未在本分区执行。

范围基于本轮 ACTIVE 授权。保留既有未提交实现；没有改组件实现、共享 CSS、tokens、Sidebar、契约、manifest、依赖、占用或公共 SHA；没有接入 inert，没有 commit/stash/reset/push。

## 修改文件

- showcase/src/Docs.jsx：引入 .react-docs 根与 docs-refresh.css；目录覆盖 5 核心 + 17 旧条目，Sidebar 只保留共享主导航。保留 #doc-*、title-*、example-*、code-* 标识；新增 #doc-<name>--examples/behavior/api/events/tokens/source 页内定位。页内定位不会把 Tabs 等误判为 Button，也不重挂载当前组件预览。窄屏首次进入默认折叠目录，可原生展开/收起。
- showcase/src/CoreExamples.jsx：15 项真实编译预览、各自具体状态说明、编号标题、相接源码工具条。仍使用 core-examples.jsx 及同文件 ?raw；保留复制同步锁、pending/disabled/aria-busy、失败展开和成功重试。增加事件区的数据出口，来自现有 React 契约；未发明 API。
- showcase/src/docs-refresh.css：所有选择器限定 .react-docs。无衬线文档层级（h1 32px、组件标题 24px、节标题 20–22px、正文 15–16px、API/代码 14px），用既有 semantic tokens 的面板/控件圆角与新增 shadow-card；目录、页内导航、圆角预览/源码连接面。宽屏右侧导引，中间尺寸导引置于内容前，窄屏单列；长代码与 API 表格各自滚动，不设置全局变量或改组件配方。
- tests/core-docs.test.jsx：原 4 项行为测试保留，新增 7 项区分性测试，共 11 项。

## 新证据与真实退出码

全部命令 cwd 为 /Volumes/NAS/WineryUI。后续运行按集成要求采用绝对测试路径；没有运行全量测试。

| 阶段 | 实际命令 | 发现与结果 | exit | 文件 |
|---|---|---|---|---|
| 行为 RED | npm test -- --no-cache --maxWorkers 1 tests/core-docs.test.jsx -t "provides a complete component directory" | 发现5，1失败、4跳过 | 1 | react-tracer-red.log / .json |
| 同断言 GREEN | npm test -- --no-cache --maxWorkers 1 /Volumes/NAS/WineryUI/tests/core-docs.test.jsx -t "provides a complete component directory" | 发现5，1通过、4跳过 | 0 | react-tracer-green.log / .json |
| 扩展首次 | npm test -- --no-cache --maxWorkers 1 /Volumes/NAS/WineryUI/tests/core-docs.test.jsx | 发现11，10通过、1失败 | 1 | react-focused-first.log / .json |
| 最终定向 | npm test -- --no-cache --maxWorkers 1 /Volumes/NAS/WineryUI/tests/core-docs.test.jsx | 1文件，11/11通过 | 0 | react-focused-green.log / .json |

- RED 为真实缺失结构：无法找到 navigation「组件目录」，不是编译/收集失败。旧 Docs 与 CoreExamples 在该次运行前后指纹相同。RED 运行期间集成方更新了共享 Sidebar/core-docs.css，元数据已如实记录；这不改变缺少页面目录的反例断言。
- 扩展首次失败分类为 test_failure：原生 details 折叠会隐藏而不是移除子 DOM，原断言错误要求目录不在文档中。改为保持 open=false 并断言不可见，真实点击展开后可见、22条入口存在，再点击后隐藏；未放宽组件交互断言。
- 最终运行于 2026-12-11 07:10:17–07:11:23（Asia/Shanghai）。四个本分区文件及记录的八个直接输入在运行前后均未改变。
- 日志保留旧组件 Motion 的 reduced-motion 提示；这不是实际设备/浏览器动效验收。没有测试失败或未处理异常报告。
- 分区 git diff --check 退出 0；未跟踪的新文件由本次 Vitest 导入/解析及 CSSOM 声明测试覆盖，不把 git 对未跟踪文件的空输出当完整校验。

## 回归覆盖与边界

1. 完整 22 条目录链接、选中语义、预览/API/事件/变量/接入真实目标；零结果反馈与清空恢复。
2. 17 个旧组件逐一进入，旧参考边界仍可见，原 JSX 内容逐字保留且复制调用恰 17 次、参数逐项相等。
3. 从 #doc-tabs--api 深链进入；切到预览后同一 Tablist DOM 和 archive 状态保持；TextField 接入锚点及 Switch 示例锚点能选中正确组件。
4. 每个核心 3 个真实预览，共 15 个；具体状态描述、展开/收起状态及 aria-controls 关联；逐项复制调用恰 15 次，参数与原示例源文件同源提取结果一致。
5. 所有公开 props 的名称/类型/默认值与现有 React 契约一致；事件签名逐项相等。此项验证文档接线，不替代对契约本身的源码复核。
6. 原 Button 操作反馈、TextField 错误恢复、Switch 真实切换继续通过；新增 Modal 确认/本地结果/条件还焦与 Tabs 跳过禁用/键盘/外部更新。
7. 复制 pending 的同步去重、失败恢复与后续成功重试，原有断言未删。
8. 窄屏初始折叠目录的 DOM 可见性、CSS 全选择器作用域、源码14px/自身滚动、单列声明。JSDOM 不证明真实像素、横向溢出、触控或原生浏览器阻断。

## 来源与整合闭包

视觉依据为 research/validation/visual-refresh/design-direction.md 中已记录的参考观察，而非本分区新浏览器记录：
- https://ui.shadcn.com/docs/components/base/button ：采用紧凑目录/页内导航、预览与源码连续分区，不引入其依赖或API。
- https://element-plus.org/en-US/component/button.html ：采用按状态说明、查看/收起源码工具条与 API 组织。
- https://arco.design/ ：遵循产品说明与真实交互展示分层，不复制品牌或宣传数据。

真实产品来源：showcase/src/core-examples.jsx（15份示例，未改），五个 components/react 核心组件（未改），docs/ai/contracts/react-core.json（API/事件，未改），docs/manifest.json（22条目录、旧参考与变量，未改），共享 Sidebar/core-docs.css 与 tokens（由集成方维护）。

集成方需重新审阅并刷新 CoreExamples.jsx 对应公开来源 SHA；Docs.jsx 的页面接线、新 docs-refresh.css 也应纳入需要覆盖文档呈现的来源闭包。不得沿用本次改版前的 CoreExamples 指纹。共享组件 CSS、tokens、Sidebar、core-docs.css 及各分区共同改变的公开来源，由集成方统一更新后构建与复验。

最终四文件 SHA-256（同时保存在 react-focused-green.json）：

| 文件 | SHA-256 |
|---|---|
| showcase/src/Docs.jsx | 7e182b16a68e34460caf83c07803d906244687205fe73b5e0292e427848fbc00 |
| showcase/src/CoreExamples.jsx | 823019be7f6fa64422ab226d8654b0b3520e48ee304eab8764373be8d54743f0 |
| showcase/src/docs-refresh.css | 72799d663aa07cb2a081cb535f4e0b4889032cd8cbd5983b7e35916c835921df |
| tests/core-docs.test.jsx | 268dddbbefc28f06929b29c953bad826bbb2ae7994878ece6dfb248ee516f275 |

待整合验证：新版浏览器重载后的375/768/1440浅深主题、真实页面滚动/溢出/触控、真实剪贴板权限，以及最终构建、公开契约来源门禁与跨分区回归。以上均未以历史截图或本次JSDOM结果替代。
