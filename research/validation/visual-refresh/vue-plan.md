# Vue Product Studio 分区：修改前取证与测试设计

范围：仅 showcase/src/vue/App.vue、SourceExample.vue、vue-docs.css、tests/vue-docs.test.js，以及本目录 vue-* 证据。占用由协调方确认 ACTIVE；不改组件、共享CSS/tokens、目录元数据、Sidebar或契约。不操作浏览器，不构建，不跑全量。

需求依据：本轮用户指令与 design-direction.md。CONTRIBUTING.md 中旧杂志/零圆角约束与本轮指令冲突，按明确的新 Product Studio 方向执行：紧凑框架顶栏、桌面目录/手机披露、主区搜索和组件契约、预览—事件—源码连续层次。引用官方参考研究由协调方完成；本分区不冒称重新观察第三方或产品GUI。

修改前 SHA-256：
- App.vue: ae6bd7ac927f52294d88f00d727dc3a241203b18fd11115cfaa20a78a4d07e66
- SourceExample.vue: 69aa4a3d54c405a9e272e4f260faaf3d182c40913c73b967738e43898194e157
- vue-docs.css: 40c2b57655961c3d3c3ea86e84b022a0056a6bd0b3034ec9e5ca9483750400c7
- tests/vue-docs.test.js: 23a742596f2044c7e49438a8ba2547e149dd44c39a3ba5423699033e3d0447b6

## 区分性测试

| 编号 | 输入轨迹与可观察结果 | 唯一反例 |
| --- | --- | --- |
| 1 / tracer | 挂载→有名main与框架导航→当前Vue标识→披露组件目录→进入Modal→目录收起、目标聚焦、React链接同组件 | 旧首页式单列散落导航，没有文档main/框架切换/披露目录；仅换色标题不能通过 |
| 2 | 真实Button预览计数→展开源码→预览、事件、源码操作按顺序分区→真实文件名和完整可选源码→收起仍保留预览状态 | 代码替代预览/重新挂载丢状态，或视觉重排后缺失独立事件/源码分区 |
| 3 | 继承暗色根状态→切浅色→唯一主题状态/持久化→展开并收起旧版details | 顶栏重排产生第二主题状态、改变初始化，或删除/预挂载旧功能 |
| 保留原10项 | 15 SFC逐文件原始复制；pending防重入/拒绝恢复/手选重试；卸载旧promise；五类真实状态；搜索空态/深链/筛选保留状态 | 不放宽已有行为断言 |

focused command：从根目录执行 npm test -- tests/vue-docs.test.js --maxWorkers 1。tracer 使用 -t 'Product Studio'，先在旧实现取真实缺失结构的RED，再实现。

CSS约束：所有新增规则以.vue-docs为页面域；不写body、全局变量或共享控件配方。使用现有accent/字体/radius和协调方维护的shadow-card。代码14px且自身可横滚；面板/文档排印由本分区负责，实际浅深色与375/768/1440/reduce视觉结果必须由集成方另验。
