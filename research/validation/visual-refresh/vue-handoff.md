# Vue Product Studio 文档分区交接

## 状态

本分区代码与定向验证完成；停止写入。仅改四个授权源码/测试文件和本目录 vue-* 证据，未操作组件实现、组件CSS、tokens、共享core-docs.css、core-catalog.js、Sidebar、契约、占用或其他分区。未接入 inert，未浏览器操作、构建或全量测试。

## 修改文件

- showcase/src/vue/App.vue：紧凑品牌顶栏、明确React/Vue框架切换、同组件链接；桌面侧目录与手机披露目录；有名main和跳过导航；主区搜索/统计；组件API与键盘契约分栏；保留全部深链、筛选、空态恢复、唯一主题和旧版按需折叠。
- showcase/src/vue/SourceExample.vue：示例标题/框架标识 → 可交互预览 → 事件契约 → 真实文件工具条 → 可展开完整SFC源码面板。新增可访问分区、完整源码描述关系和wrap=off；不改变异步复制pending守卫、错误重开/手选重试、卸载旧Promise隔离，也不重挂载预览。
- showcase/src/vue/vue-docs.css：全部选择器限定.vue-docs；系统无衬线、32px文档h1/22–24px组件标题、15–16px正文、14px代码。语义蓝强调/冷灰面、12px面板/8px控件来自共享新tokens。桌面侧目录、820px以下披露两列目录、600px以下单列契约和紧凑顶栏；代码区域自身滚动且min-width=0。不写body或任何自定义变量，不对全站主题添加transition。
- tests/vue-docs.test.js：原10项行为保留并新增3项；未放宽15个真实SFC来源、事件或状态断言。

## 新增测试与结果

最终命令（从/Volumes/NAS/WineryUI根执行）：

npm test -- /Volumes/NAS/WineryUI/tests/vue-docs.test.js --maxWorkers 1

结果：1文件，13测试通过，exit 0。记录：vue-04-final-directed.log。最终日志没有此前的JSDOM导航警告。

新增的3项分别覆盖：

1. Product Studio 的有名main/搜索、框架Vue当前页、可披露目录、进入Modal后目录收起/目标聚焦/当前项标识、React同组件深链；等待真实hashchange完成，确保原生导航不泄漏到teardown。
2. 预览→事件契约→源码工具条→完整源码的阅读顺序；显示真实ButtonAction.vue；展开/收起代码不丢点击计数；源码完整且可自身横滚。
3. 继承入口暗色状态、唯一主题控制与浅色持久化；旧版区域展开才挂载、收起销毁，展开不自动弹Modal或Message。

原10项继续覆盖：15份SFC逐文件一致复制、pending同步去重、拒绝/缺Clipboard时源码恢复与手选重试、卸载隔离、Button表单/disabled、TextField value+input/required/error/readonly、Switch布尔与原生事件、Modal焦点/无参dismiss/footer、Tabs禁用跳过/外部值、搜索空态/深链/筛选保留状态。

## RED与过程中发现的边界

- vue-02-red-focused.log：在旧实现上只运行新Product Studio tracer；1文件、2行为失败、11跳过，exit 1。真实失败分别是缺有名main与缺交互预览分区，不是编译或环境失败。旧页面仅换色不能通过这两项。
- vue-01-red.log：最早一次相对测试路径同时匹配仓内before/tests备份，出现额外模块收集错误；协调方已将备份改为.snapshot。本分区没有改配置或备份，随后全部改用绝对测试路径。
- vue-03-directed.log：13/13曾通过，但新测试的原生锚点导航在teardown改写URL之后才执行，造成JSDOM“不支持页面导航”提示。修正测试以等待实际hashchange结束，未屏蔽console、未mock导航，最终vue-04日志无该提示。
- vue-05-style-audit.log：PostCSS实际解析129条规则；所有选择器均限定.vue-docs，自定义变量写入0，exit 0。记录四个最终文件SHA-256。额外静态核对代码字体14px、overflow:auto、min-width:0；这些是源码检查，不是浏览器溢出验收。
- git diff --check 指定四个文件：无空白错误。

## 集成依赖与公开源码

没有新增运行时依赖、图片、字体资源或新的伪代码演示文件。15个真实examples/*.vue及core-catalog.js均未改；预览/复制仍由其编译glob和?raw glob提供。

现有公开源依赖仍是：App.vue → core-catalog.js / SourceExample.vue / LegacyExamples.vue / core-docs.css / vue-docs.css；SourceExample使用真实Vue Button，具体示例自行导入五核心。局部外观依赖协调方的新semantic tokens，特别是--winery-accent、--winery-accent-contrast、--winery-font-body、--winery-radius-card/control/input和--winery-shadow-card，以及共享组件配方。已只读确认当前tokens有系统无衬线、12/8px半径和shadow-card值。

协调方需在最终整合中刷新涉及的公开源码镜像/清单指纹与构建，再真实重载页面；本分区未绕过指纹门禁、未自己运行build:ai或构建。源依赖没有新增npm包或外部网络资源。

本轮方向来自design-direction.md中协调方已实看的官方页面：
- https://ui.shadcn.com/docs/components/base/button ：采用紧凑文档层次、相接的预览/源码面板；不引入其框架或API。
- https://element-plus.org/en-US/component/button.html ：采用状态分组、源码工具条和清晰事件说明；不复制类型/尺寸接口。

## 未验证与后续验收

浏览器未测。这里不声称新的颜色对比、375/768/1440布局、触控、浅/深模式或减少动态现场已经通过。JSDOM证明结构/状态/来源，不证明像素布局；CSS媒体规则存在也不等价真实手机验收。

建议集成现场优先检查：手机目录展开/关闭与目标聚焦、顶栏框架和主题入口、长事件签名换行、完整SFC长行只在代码区域滚动、Modal不被预览容器裁剪、浅深色活动项与代码可读性。没有新增入场动效；所有内容默认可见，深链滚动仍是auto。inert保持未接入/未验收，不被本视觉切片冒称完成。
