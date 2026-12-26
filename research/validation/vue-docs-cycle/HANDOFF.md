# Vue 五核心详情切片交接

## 写入状态

产品源码和测试已停止写入，交由集成方统一视觉/全套/build。本代理未修改 main-vue.js、Vue 核心组件、共享 CSS、React 页面、根配置/依赖、PROGRESS 或接力记录。未操作浏览器，未安装依赖、提交或推送。

目标路径：当前 Mac `/Volumes/NAS/WineryUI`；Git 起点 779c10b，保护现有多切片未提交状态。

## 修改清单

修改：
- showcase/src/vue/App.vue
- tests/showcase-vue.test.js

新增：
- showcase/src/vue/LegacyExamples.vue（保留原有完整展示，改为清晰的旧版待复核折叠区域）
- showcase/src/vue/SourceExample.vue
- showcase/src/vue/core-catalog.js
- showcase/src/vue/vue-docs.css（仅局部样式，集成方将继续修正字体与对比度）
- tests/vue-docs.test.js
- showcase/src/vue/examples/ButtonAction.vue
- showcase/src/vue/examples/ButtonVariants.vue
- showcase/src/vue/examples/ButtonForm.vue
- showcase/src/vue/examples/TextFieldEdit.vue
- showcase/src/vue/examples/TextFieldValidation.vue
- showcase/src/vue/examples/TextFieldStates.vue
- showcase/src/vue/examples/SwitchControlled.vue
- showcase/src/vue/examples/SwitchUncontrolled.vue
- showcase/src/vue/examples/SwitchDisabled.vue
- showcase/src/vue/examples/ModalConfirm.vue
- showcase/src/vue/examples/ModalForm.vue
- showcase/src/vue/examples/ModalInfo.vue
- showcase/src/vue/examples/TabsBasic.vue
- showcase/src/vue/examples/TabsControlled.vue
- showcase/src/vue/examples/TabsDisabled.vue

独立日志仅在 research/validation/vue-docs-cycle/。

## 行为

- 与 React core-examples.jsx 对应的五类各三组真实 SFC：状态名称、内容、反馈可比。
- registry 对相同文件同时进行普通 SFC 编译导入与 ?raw 导入；复制不做字符串拼装或伪代码替换。15 份源码含完整 imports/script/template，导入路径对应原文件所在目录；复制到其他位置时需调整相对路径。
- 每个示例列出真实事件参数：Button @click(MouseEvent)；TextField @input(Event/InputEvent) 读取 target.value；Switch v-model 的 update:modelValue(boolean) 与原生 @change(Event) 分开；Modal @dismiss() 无参数；Tabs @change(value) 不使用 event.target。
- 复制 pending 同步防重入、按钮禁用和 aria-busy；失败提示可重试，完整源代码可聚焦/全选；卸载后忽略旧 Promise 的 UI 结果。最终补充：即使等待期间收起源码，失败也会重新展开供手选。
- /vue.html#doc-button、#doc-text-field、#doc-switch、#doc-modal、#doc-tabs 均可达；示例锚点 #example-*。深链能清空冲突筛选，待 DOM 更新后聚焦目标。筛选隐藏而非卸载，保留示例状态。
- 独立入口 main-vue.js 已初始化根主题；App 仅一个 live theme 状态和控件，尊重当前根主题，不反读存储覆盖。存储失败不阻止当前页切换。
- 返回 React 首页/文档以及逐组件 React 对照链接可达。
- 旧版内容未删除：明确标注待复核，展开才挂载；旧 Message 与 Modal 仍需显式触发。
- Switch 契约最后已同步挂载时 defaultChecked、reset 完成时恢复该初值、受控保持父 props、尊重 preventDefault、不伪造 change、动态 form 关联。未增加 reset 演示，未改 Switch 本体。

## 新增测试与真实结果

唯一执行范围：
`npm test -- --no-cache tests/vue-docs.test.js tests/showcase-vue.test.js`

1. 01-tracer-red.log：旧页缺少15个复制入口，1个已发现测试发生行为失败（预期15，实际0）；不是编译或发现失败。
2. 02-tracer-green.log / .exit：实现后同一 tracer 通过，退出码0。
3. 03-directed-suite.log / .exit：扩展套件初次失败，退出码1。原因是测试中混淆预览 output/status 与复制 status、Vite import.meta.url 的测试文件路径、旧 Textarea CSS 选择器；已更正查询/路径并赋予复制状态可访问名称。
4. 04-directed-suite.log / .exit：最后完整完成的定向执行，2文件13测试全通过，退出码0，无stderr告警。
5. 05-final-directed.log：最新收尾执行被消息中断，仅有 RUN，无测试汇总且没有 .exit 文件。只读检查无对应测试进程存活；没有再次启动。不得将此轮记为通过。

13测试覆盖：
- 五组/15入口和 React 返回/对照链接。
- 循环核验全部15份复制内容与磁盘真实SFC逐字相等，展示代码与实际复制参数相同。
- pending 同步重复点击只有一次剪贴板调用；拒绝/不可用恢复、手选范围、重试成功。
- 卸载后旧复制结果不污染重新挂载页面。
- Button反馈、禁用、默认不提交与显式提交。
- TextField受控输入、required、hint/error关联及恢复、readonly/disabled。
- Switch受控/非受控/禁用真实事件效果。
- Modal确认/输入反馈、Tab边界、Escape、返回触发器焦点。
- Tabs键盘、禁用跳过、外部受控值及唯一关联ID。
- 初始组件hash、后续组件/示例hash、筛选无结果/恢复、保留状态。
- 唯一主题、持久化失败、旧版保留与按需消息。

## 尚待集成验证

- 04通过后只有复制失败重新展开源码及对应新增断言、Switch契约文字发生最终变更。05无最终结果，需集成方统一全套覆盖这些差异。
- 集成方发现 vue-docs.css 源码 textarea 的 font 简写引用未定义 --winery-font-mono，以及部分 muted 文本对比度；已明确由集成方接管修正，本代理不重复改动。
- 未进行真实浏览器/真实剪贴板权限/视口排版验证；测试的 clipboard 是边界替身。
- 按授权只跑定向单测，未运行构建或全库套件；全库完成与性能/视觉结论均未声明。
