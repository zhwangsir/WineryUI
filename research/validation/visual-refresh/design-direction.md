# WineryUI · Product Studio 视觉改版

## 当前决策

用户已明确否定旧杂志风。本轮以可交互组件产品入口与紧凑开发文档为主线，不再将 editorial-monocle、纸墨、衬线、零圆角或零阴影视为约束。保留旧主题slug editorial/dark-console作为兼容标识，而非新视觉名称。自研tokens、React19/Vue3/Vite6、原API与路由不变。

## 实际参考与采用边界

本轮在可用浏览器中实际打开并目视读取官方页面；这不是Mac本机产品验证，也不把第三方历史截图当官网现状。

- https://arco.design/ ：已观察官方首页。顶部横向产品导航，左侧产品说明/主入口，右侧组件拼合展示，下方独立资源分区。采用“说明—真实工作台—资源”的层次；不复制品牌、客户logo、宣传数字、其星级/图标等未实现组件，也不拿装饰替代功能。
- https://ui.shadcn.com/docs/components/base/button ：从原button地址跳转到此页，已观察。紧凑无衬线标题，左目录/右页内导航，圆角预览容器与相接代码区，安装/用法/变体清晰分节。采用预览与真实源码连续路径、低噪声表面层级；不引入Tailwind、CLI、Radix/Base UI或照搬API。
- https://element-plus.org/en-US/component/button.html ：已观察Basic usage/Disabled区和页内目录，并真实点击View source，按钮变为Hide source、代码区展开。采用按状态分组、预览后置源码工具条与准确API组织；不照抄其多色类型/尺寸接口。
- Main交接的完整实读来源：https://element-plus.org/en-US/guide/design.html （一致性、反馈、可控）；https://ant.design/docs/spec/font （系统字体、少量字级、次要文字层次）；https://ui.shadcn.com/docs （open code与组合/分发路径）。不将14px机械当全站标准。

## 落地语言：Product Studio

- 中性冷灰底、白色内容面、深蓝灰夜间面；单一蓝色操作强调。颜色由自研semantic tokens提供，不复制参考品牌色值。
- 标题与正文统一系统无衬线，正文15–16px，API/代码14px，辅助12–13px；h1约44–52px（手机32–36px），文档h1约32px，节标题20–24px。不要旧巨幅衬线、全大写宽字距和空耗留白。
- 面板radius-card=12px、控件radius-control/input=8px；边框与轻微表面阴影表达深度，不用全站玻璃或大片渐变。触控入口保持至少44px交互尺寸。
- 首页改为产品入口：横向主导航、双栏首屏说明与自家真实交互工作台，后续五核心状态卡片、可搜索真实目录、React/Vue与AI路径。不引入虚假后台、登录或持久化。
- React/Vue核心文档统一预览面板、状态/行为说明、可展开完整源码与复制、API/事件区；桌面紧凑导航，手机折叠导航与单列布局，代码自身横滚不能撑宽页面。
- 两主题保持相同布局/圆角/排印；深色不是终端风。尊重reduce，状态不依赖入场动画可见。

## 并行边界

执行方负责tokens、五核心CSS、Sidebar、共享core-docs.css及集成验证/公开契约刷新。React文档仅Docs.jsx、CoreExamples.jsx和独立docs-refresh.css；Vue文档仅vue/App.vue、SourceExample.vue、vue-docs.css；首页仅App.jsx和独立home-refresh.css。各自CSS限定页面根，不能写全局body或变量、覆盖其他分区。组件的运行JS/SFC API保持不变；inert未接入，现仍未验收。

## 验证原则

旧174项与9场景只是旧基线。新目录结构/复制/状态交互用相应测试证明；token与共享CSS影响面决定完整回归范围。运行源码变化须据真实审阅更新来源SHA和AI镜像，不能跳过指纹门禁。需要构建后真实重载与新图，375/768/1440、浅/深、reduce逐项记录实际范围，不能借旧图或PNG尺寸冒充新版页面验证。Mac浏览器本轮两次连接在页面观察前超时，尚不等于新版验收；可用浏览器仅先用于公共参考研究，后续有界处理产品现场。

## 整合复核补充

Main实读官方颜色原则：https://ant.design/docs/spec/colors 。采用品牌/功能/中性分工及按深浅实际背景核验的原则，不引入其颜色包。当前静态源值检查不能替代页面检查。

最终实现的首页展示标题CSS为桌面56px/窄屏40px；这与最初尺度建议并非逐像素一致，需实际重载后观察分行与密度，不能从代码推断视觉通过。新版现场因连接前超时仍未取得，证据范围见integration-result.json。
