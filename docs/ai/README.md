# WineryUI：给 AI 的跨平台设计与实现入口

目标不是让代理看截图猜实现，而是用稳定标识找到真实源码、选择合适状态模型、组合界面，再以测试和页面验证结果。保持 Product Studio 视觉方向与自研设计令牌（旧 editorial-monocle 已不是约束）；不需要外部 AI 服务、账号、CSS 框架或额外组件库。代理构建与验证规则见根目录 `AGENTS.md`，视觉规范见根目录 `DESIGN.md`。

## 入口与真相源

- [L0 速查卡](./start.md)：≤2.5KB 最小入口，先读它再按需下钻。

- [机器索引](./index.json)：组件登记、动效目录、编译示例和现有页面组合的统一目录。`id` 稳定；`revision` 与源码 SHA 标识当前内容，不是发布版本。
- [选型索引](./selection-index.json)：在 `useWhen` / `avoidWhen` 之外给出场合、语气、视觉重量与不适用场景，用来挑组件而不是只查 API。
- [人读目录](./CATALOG.md)：与机器索引同源生成，区分完整契约、仅元数据和旧版待复核。
- [React 五核心契约](./react-core.md) / [Vue 五核心契约](./vue-core.md)
- [效果契约](./effects.md) / [Vanilla 与 Flutter 边界](./other-platforms.md)
- [实际验证状态](./verification.json)：区分手写示例、按此入口生成的用例、真实页面和未验证环境。
- 各契约的 JSON 在 `contracts/`；逐条带实际导入、属性、默认值、事件、状态、组合约束和源码指纹。

本地仓库对应 `docs/ai/`；本机网站对应 `/ai/`。源码下载以机器索引的 `sources[].url` 为准，规范路径为 `/ai/source/<仓库相对路径>.txt`，确保静态服务返回text/plain而不是执行HTML或依赖未知扩展名的MIME；原无.txt路径保留兼容字节。这是源码分发，不代表存在 `wineryui-react`、`wineryui-vue` 等 npm 包。安装命令以根 `package.json` 与锁文件为准。

## 检索 → 选型 → 组合 → 生成 → 验证

1. **补齐上下文**：框架及版本、文件将放在哪里、主题、桌面/移动与键盘/触控需求、状态由谁维护、表单提交或即时设置、是否异步、减少动态要求。缺少会改变 API 的信息时，不要猜。
2. **检索稳定 ID**：例如 `component.text-field`、`component.modal`。先看平台契约而不是只看 `source-present`。`metadata-only`、`legacy-awaiting-contract` 或页面存在均不代表 AI 可直接复现。
3. **选择状态模型**：一次决定受控或非受控；不要混写。先区分 React 合成事件、Vue 原生 Event、Vue `update:modelValue` 的布尔值、Tabs 的值和 Modal 无参数关闭请求。
4. **读取最小同源例**：React 示例由实际编译文件 `showcase/src/core-examples.jsx` 的标记区间提取；Vue 直接使用同一真实 SFC。索引中的 `relativeTo` 是导入路径基准，不是让你在 `docs/ai/examples` 原地运行。换目录必须重新计算相对路径；保留真实组件导入和 tokens/CSS 依赖。
5. **再组合业务**：先保证静态布局、语义、状态与焦点，再选择效果。Vue Tabs 只把 `tabs[].panel` 当文本，不支持虚构的 `#panel` 插槽；复杂业务内容可放在受控页签之外的关联内容区，或先明确需要新增平台能力，不机械翻译 ReactNode。
6. **生成后核验**：先构建解析导入和语法，再跑行为回归，最后打开真实页面。JSON 有效、文件存在、组件截图好看都不能单独证明 AI 用法正确。

## 当前仓库的运行基线

根目录 Node 22 / npm；React 19、Vue 3、Motion 15 与 Vite 6 的准确锁定版本见 `package.json`。只在根目录安装依赖，不在 `showcase/` 重复安装。生产预览默认 `http://127.0.0.1:5199/`；dev 与 preview 共用端口，不同时启动。

```sh
npm ci
node scripts/build-ai-index.mjs --check
npm test -- --maxWorkers 2
npm run build
npm run preview
```

仅在契约和源码完成复核后运行 `node scripts/build-ai-index.mjs` 刷新派生产物。源码 SHA 不符时先审阅差异，不盲目改 SHA 让校验变绿。`--check` 是资料一致性检查，不是 AI 复现测试。

## 最小示例如何真正挂载

React 示例已在仓库编译。可以在 `showcase/src/` 中用如下入口消费现有函数，而不是从字符串伪造组件：

```jsx
import { createRoot } from 'react-dom/client';
import { ButtonAction } from './core-examples.jsx';
import '../../tokens/dist/wineryui.css';
import './core-docs.css';
createRoot(document.getElementById('root')).render(<ButtonAction />);
```

Vue 在相同入口目录可直接消费真实 SFC：

```js
import { createApp } from 'vue';
import ButtonAction from './vue/examples/ButtonAction.vue';
import '../../tokens/dist/wineryui.css';
import './vue/vue-docs.css';
createApp(ButtonAction).mount('#root');
```

HTML 必须有 `id="root"` 的挂载元素和指向真实入口的 module script；在加载前用 `data-winery-theme="editorial"` 或 `dark-console` 确定主题。Vite 开发可访问该 HTML；新增生产页面还需列入根构建入口。这只是手写示例消费，不标成新的 AI 生成验收。

## 任务式生成示例：设置草稿与确认

输入给代理的任务应具体到状态与交互，例如：

> 在现有仓库创建 React 和 Vue 的本地设置草稿演示。只用公开契约中的 Button、TextField、Switch、Modal、Tabs。页签在“编辑 / 预览”之间切换，面板描述使用文本，两端业务输入区独立于 Tabs；标题由受控 TextField 编辑，显示必填错误；Switch 表示即时“显示校对标记”，不是待提交的复选项。Button 请求确认保存，Modal 确认后仅把标题写到页面结果，不请求网络。取消及 Escape 恢复打开按钮焦点。两端保留输入状态，禁止把 Vue 事件当布尔值。增加有意义的文档文字链接，按效果契约使用真实下划线类，不新增动画依赖。使用已有 tokens，浅深主题都可读。记录生成输入版本、失败原因、修正，以及实际执行的测试和截图。

这不是发布系统：不加入后端、登录、数据上传或假成功网络提示。具体复现记录以 `verification.json` 为准；未运行时不能把该任务文本当作已交付示例。

## 跨平台不是翻译语法

- **React / Vue**：分别消费各自导出和同源例。共享 CSS 只说明样式配方共用，不保证事件、插槽或组件生命周期等价。
- **Vanilla**：读取真实 HTML/CSS/脚本条件。原生按钮/输入可工作，不等于具备 React/Vue Modal 焦点管理、Tabs 键盘控制或组件回调 API。
- **Flutter**：只有已找到的 Dart 源码才列入来源；未建立可运行工程、未发现 SDK或未编译时明确标为未验证，不能宣称 Web CSS token 自动跨端。
- **动效**：根依赖的 `motion` 用于现有 React/JS 用法；不能推断有 `motion-v` 或 Vue Motion 组件。Vue 可用的 CSS 效果按实际 HTML/CSS 契约使用。
- **环境矩阵**：框架、尺寸、输入方式、浅深主题、reduced-motion、浏览器、辅助技术、GPU 必须分别记录。1280×960 桌面证据不能替代375/768/1440、触屏或读屏。

## 生成后检查清单

- [ ] 所有导入路径存在；默认/命名导出、React/Vue文件、所需 tokens 和 CSS 准确；没有虚构包名。
- [ ] props、默认值、回调参数和 slot 来自当前平台契约；native attributes 透传到正确元素。
- [ ] 控制值由调用者更新；disabled不触发业务；错误和描述关联及时更新；不存在双状态源。
- [ ] Switch reset 按挂载初值/父级 props 恢复，尊重 preventDefault；不人工触发 change。
- [ ] Modal 打开焦点进入、双向Tab闭环、Escape/关闭与恢复；Tabs跳过禁用并保持aria关联与roving tabindex。
- [ ] 复制/异步操作有pending防重复和失败恢复；卸载或旧结果不会覆盖新界面。
- [ ] 效果的触发、目标、清理、参数、减少动态及静态降级均明确；不宣称玻璃采样任意DOM。
- [ ] 构建和测试实际执行，保留完整退出码；真实页面检查文字、间距、焦点、主题和溢出，不只检查HTML存在。
- [ ] 记录本次生成输入、尝试、失败与修正；将手写示例已跑、AI生成已跑、未验证分开，不给虚假全量完成率。
