# WineryUI batch-b1-react AI契约

从 contracts/batch-b1-react.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-conversation"></a>
## Conversation

稳定ID：`component.conversation`

源码：[components/react/conversation.jsx](./source/components/react/conversation.jsx.txt)、[components/css/conversation.css](./source/components/css/conversation.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要把一串消息渲染成可滚动的会话区，并在新增消息时自动跟随底部。
- 需要空态与加载态占位，并希望滚动行为由组件自己掌控。

### 何时不用

- 只展示一条静态说明文字时不要用容器。
- 需要会话持久化、重试、历史分支等数据能力时不要指望本组件，它只负责渲染与滚动。
- 表单提交不在本组件职责内；输入请用 Composer。

### 所需上下文

- 宿主入口需引入 tokens/dist/wineryui.css；组件自身已引入 conversation.css。
- 消息内容由调用方提供：React 用 children，Vue 用默认插槽；messages 只用于变化检测与空态判定。
- 滚动容器需要父级给出确定高度，否则不会产生滚动。

### 真实导入与路径基准

- {"syntax":"import { Conversation } from '../components/react/conversation.jsx';","relativeTo":"tests","path":"components/react/conversation.jsx","exportName":"Conversation","kind":"named"}
- {"syntax":"import Conversation from '../components/react/conversation.jsx';","relativeTo":"tests","path":"components/react/conversation.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/conversation.css","moduleSpecifier":"../css/conversation.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-b1-chat.test.jsx","exportName":"Conversation (React + Vue)","minimal":true,"scenario":"会话滚动容器：内容变化自动跟随底部，用户上滚后出现回到底部按钮，并提供空态与加载态。"}

### 属性与默认值

- {"name":"messages","type":"Array","default":"undefined","notes":"消息列表引用。仅用于「内容变化自动跟随」与空态判定；未提供 children 时按数组顺序渲染（元素可以是任意 ReactNode）。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"消息本体，优先于 messages 数组渲染。"}
- {"name":"loading","type":"boolean","default":"false","notes":"显示加载提示，并给滚动容器写 aria-busy。"}
- {"name":"empty","type":"ReactNode","default":"undefined","notes":"空态内容，没有消息时渲染在 .wui-conversation__empty 中。"}
- {"name":"autoScroll","type":"boolean","default":"true","notes":"关闭后内容变化不再自动跟随底部。"}
- {"name":"scrollToBottomLabel","type":"string","default":"回到底部","notes":"回到底部按钮的可见文案。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-conversation，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性","default":"未提供","notes":"透传到根 div；组件自身不消费任何 DOM 事件。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 rest 透传。"}

### 插槽

- {"name":"children（等价插槽）","notes":"React 没有插槽语义；children 对应 Vue 的默认插槽，empty 对应 Vue 的 empty 插槽。"}

### 状态契约

- 内部状态只有 atBottom（是否贴底）与 stick（是否继续跟随），没有业务状态。
- messages 或 children 变化时：stick 为真才把 scrollTop 设为 scrollHeight；stick 为假（用户已上滚）时不改动滚动位置。
- 用户滚动后按 scrollHeight - scrollTop - clientHeight <= 24 判定是否贴底，判定为非贴底时显示回到底部按钮。
- 点击回到底部按钮会恢复 stick 并把 scrollTop 设回 scrollHeight。
- loading 只影响 aria-busy 与加载提示，不改变滚动跟随逻辑。

### 组合约束

- 与 ChatMessage 组合：Conversation 只负责滚动与占位，气泡结构交给 ChatMessage。
- 与 Composer 组合：两者通常是兄弟节点，Composer 不属于 Conversation 的滚动内容。
- 与 MessageActions 组合：放在 ChatMessage 的 actions 区或气泡外部。

### 设计令牌

- {"name":"--winery-accent","usage":"强调色"}
- {"name":"--winery-bg","usage":"页面背景色"}
- {"name":"--winery-border-strong","usage":"强调边界色"}
- {"name":"--winery-focus","usage":"焦点轮廓色"}
- {"name":"--winery-font-body","usage":"正文字体栈"}
- {"name":"--winery-layout-base-unit","usage":"间距与尺寸计算的基准单位"}
- {"name":"--winery-radius-control","usage":"控件圆角"}
- {"name":"--winery-shadow-card","usage":"卡片阴影"}
- {"name":"--winery-surface","usage":"主表面色"}
- {"name":"--winery-text","usage":"主要文字色"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text-body-size","usage":"正文字号"}
- {"name":"--winery-text-caption-line-height","usage":"辅助文字行高"}
- {"name":"--winery-text-caption-size","usage":"辅助文字字号"}
- {"name":"--winery-text-muted","usage":"弱化文字色"}
- {"name":"--winery-text-secondary","usage":"次级文字色"}

### 允许定制

- className 追加在 wui-conversation 上，不替换基础类。
- 可在 .wui-conversation 作用域覆盖 --wui-conversation-gap、--wui-conversation-padding、--wui-conversation-jump-inset。
- 背景与滚动条沿用宿主的 bg / surface 配方。

### 禁止做法

- 不要用 scrollIntoView 驱动滚动：jsdom 未实现，测试会失败。
- 不要把 messages 当成数据源读取消息体；消息内容由 children / 默认插槽提供。
- 不要移除 role=log 与 aria-live，否则会话追加不会被读屏播报。

### 跨平台及环境适配

- React 19：ref 直传 DOM，本组件不使用 forwardRef。
- 滚动位置在挂载后计算，不做 SSR 端的尺寸测量。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/conversation.jsx:1-89",
      "components/css/conversation.css:1-77",
      "tokens/dist/wineryui.css:1-undefined"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b1-chat.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b1-chat.test.jsx",
    "scope": "本批 26 条断言全部通过：滚动跟随与回到底部、空态与加载态、气泡角色/状态/变体、Enter 与 Shift+Enter、流式光标与完成回调、复制回调、禁用与动作上报。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器滚动性能与滚动惯性验证，滚动判定阈值 24 为源码常量。",
    "未验证剪贴板被拒绝权限、下载被拦截等受限环境下的实际表现。",
    "未验证长会话下 DOM 规模对滚动跟随的影响。"
  ]
}
```

<a id="component-chat-message"></a>
## ChatMessage

稳定ID：`component.chat-message`

源码：[components/react/chat-message.jsx](./source/components/react/chat-message.jsx.txt)、[components/css/chat-message.css](./source/components/css/chat-message.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要区分用户、助手、系统与工具消息并给出不同视觉层级。
- 需要在气泡上显示署名、时间、发送状态或操作入口。

### 何时不用

- 需要顶部居中吐司提示时不要用本组件；那是 components/react/message.jsx（role=status 的浮层）。
- 需要整段会话的滚动与空态时用 Conversation。
- 需要操作按钮条时用 MessageActions，本组件只提供 actions 挂载点。

### 所需上下文

- 宿主入口需引入 tokens/dist/wineryui.css；组件自身已引入 chat-message.css。
- role 决定视觉与 data-role 属性；正文由 children / 默认插槽提供。
- 状态文案（发送中/已发送/发送失败）由组件按 status 映射，调用方不需要自己写标签。

### 真实导入与路径基准

- {"syntax":"import { ChatMessage } from '../components/react/chat-message.jsx';","relativeTo":"tests","path":"components/react/chat-message.jsx","exportName":"ChatMessage","kind":"named"}
- {"syntax":"import ChatMessage from '../components/react/chat-message.jsx';","relativeTo":"tests","path":"components/react/chat-message.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/chat-message.css","moduleSpecifier":"../css/chat-message.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-b1-chat.test.jsx","exportName":"ChatMessage (React + Vue)","minimal":true,"scenario":"角色气泡：user/assistant/system/tool 四种角色，含头像、署名、时间、发送状态与操作区。"}

### 属性与默认值

- {"name":"role","type":"'user' | 'assistant' | 'system' | 'tool'","default":"'assistant'","notes":"决定视觉变体类与 data-role 属性；不做运行时枚举校验。"}
- {"name":"avatar","type":"ReactNode","default":"undefined","notes":"头像内容，渲染在 .wui-chat-message__avatar；为空则不渲染头像区。"}
- {"name":"name","type":"string | ReactNode","default":"undefined","notes":"署名，原样渲染。"}
- {"name":"timestamp","type":"string | number | Date","default":"undefined","notes":"时间戳；Date 按 toLocaleTimeString() 输出。"}
- {"name":"status","type":"'sending' | 'sent' | 'error'","default":"undefined","notes":"发送状态，映射为发送中/已发送/发送失败文本并带 role=status。"}
- {"name":"actions","type":"ReactNode","default":"undefined","notes":"操作区内容，通常放 MessageActions。"}
- {"name":"variant","type":"'bubble' | 'plain'","default":"'bubble'","notes":"bubble 带底色气泡，plain 为无底色排版。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-chat-message，不替换基础类。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"消息正文。"}
- {"name":"...rest","type":"其余原生 article 属性","default":"未提供","notes":"透传到根 article。"}

### 事件签名

- {"name":"（无自定义事件）","signature":"—","notes":"组件不派发业务事件；根元素上其余原生事件通过 rest 透传。"}

### 插槽

- {"name":"children / avatar / actions（等价插槽）","notes":"React 用 props 表达插槽：children=默认插槽，avatar=avatar 插槽，actions=actions 插槽。"}

### 状态契约

- 没有内部状态：状态、署名、时间与操作区全部来自属性。
- status 取 sending / sent / error，渲染为 .wui-chat-message__status 文本并带 role=status。
- variant 取 bubble（默认，带底色气泡）或 plain（无底色排版）。
- avatar 为空时整个头像区不渲染，署名与时间为空时整个头部不渲染。

### 组合约束

- 与 Conversation 组合：Conversation 负责滚动，ChatMessage 负责单条消息结构。
- 与 StreamingText 组合：把 StreamingText 放进正文区即可获得流式与最小 Markdown。
- 与 MessageActions 组合：把 MessageActions 放进 actions 区。

### 设计令牌

- {"name":"--winery-accent","usage":"强调色"}
- {"name":"--winery-accent-contrast","usage":"强调色之上的文字色"}
- {"name":"--winery-border","usage":"常规边界色"}
- {"name":"--winery-danger","usage":"危险语义色"}
- {"name":"--winery-font-body","usage":"正文字体栈"}
- {"name":"--winery-layout-base-unit","usage":"间距与尺寸计算的基准单位"}
- {"name":"--winery-radius-card","usage":"卡片圆角"}
- {"name":"--winery-radius-control","usage":"控件圆角"}
- {"name":"--winery-success","usage":"成功语义色"}
- {"name":"--winery-surface","usage":"主表面色"}
- {"name":"--winery-surface-alt","usage":"次表面色"}
- {"name":"--winery-text","usage":"主要文字色"}
- {"name":"--winery-text-body-family","usage":"正文字体栈（body 语义变量）"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text-body-size","usage":"正文字号"}
- {"name":"--winery-text-caption-line-height","usage":"辅助文字行高"}
- {"name":"--winery-text-caption-size","usage":"辅助文字字号"}
- {"name":"--winery-text-label-weight","usage":"标签字重"}
- {"name":"--winery-text-muted","usage":"弱化文字色"}
- {"name":"--winery-text-secondary","usage":"次级文字色"}

### 允许定制

- className 追加在 wui-chat-message 上，不替换基础类。
- 角色与变体类由 role / variant 派生，不要手写类名去覆盖。
- 可在 .wui-chat-message 作用域覆盖 --wui-chat-message-gap、--wui-chat-message-padding、--wui-chat-message-avatar-size。

### 禁止做法

- 不要用本组件替代顶部吐司 message 组件。
- 不要在正文里塞入第二个可聚焦控件而不加说明；正文区适合放文本与流式渲染。
- 不要给 status 另加 aria-live，会与 role=status 重复播报。

### 跨平台及环境适配

- React 19：ref 直传 DOM，本组件不使用 forwardRef。
- timestamp 传 Date 时按 toLocaleTimeString() 输出，显示随宿主 locale 变化。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/chat-message.jsx:1-66",
      "components/css/chat-message.css:1-108",
      "tokens/dist/wineryui.css:1-undefined"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b1-chat.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b1-chat.test.jsx",
    "scope": "本批 26 条断言全部通过：滚动跟随与回到底部、空态与加载态、气泡角色/状态/变体、Enter 与 Shift+Enter、流式光标与完成回调、复制回调、禁用与动作上报。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器滚动性能与滚动惯性验证，滚动判定阈值 24 为源码常量。",
    "未验证剪贴板被拒绝权限、下载被拦截等受限环境下的实际表现。",
    "未验证长会话下 DOM 规模对滚动跟随的影响。"
  ]
}
```

<a id="component-composer"></a>
## Composer

稳定ID：`component.composer`

源码：[components/react/composer.jsx](./source/components/react/composer.jsx.txt)、[components/css/composer.css](./source/components/css/composer.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要多行提示词输入，且希望 Enter 发送、Shift+Enter 换行。
- 需要在流式生成期间提供停止按钮，或在发送期间禁止再次提交。

### 何时不用

- 单行输入请用 TextField。
- 需要富文本或代码编辑器时不要用本组件。
- 需要自动提交或防抖发送时不要指望本组件，它只在明确动作时发送。

### 所需上下文

- 宿主入口需引入 tokens/dist/wineryui.css；组件自身已引入 composer.css。
- 受控：传 value 时内容由父级持有，组件通过 onChange / update:modelValue 上报；不传 value 时组件自持，defaultValue 只在挂载时生效。
- aria-label 默认是「消息输入框」，有可见标签时应由调用方覆盖。

### 真实导入与路径基准

- {"syntax":"import { Composer } from '../components/react/composer.jsx';","relativeTo":"tests","path":"components/react/composer.jsx","exportName":"Composer","kind":"named"}
- {"syntax":"import Composer from '../components/react/composer.jsx';","relativeTo":"tests","path":"components/react/composer.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/composer.css","moduleSpecifier":"../css/composer.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-b1-chat.test.jsx","exportName":"Composer (React + Vue)","minimal":true,"scenario":"提示词输入区：高度随内容自适应，Enter 发送、Shift+Enter 换行，加载时切换为停止按钮。"}

### 属性与默认值

- {"name":"value","type":"string","default":"undefined","notes":"受控值。提供即受控，组件不再自行持有内容。"}
- {"name":"defaultValue","type":"string","default":"\"\"","notes":"非受控初值，只在挂载时生效。"}
- {"name":"onChange","type":"(value: string) => void","default":"undefined","notes":"内容变化回调，每次输入与发送后清空都会调用。"}
- {"name":"onSend","type":"(value: string) => void","default":"undefined","notes":"发送回调，参数是 trim 后的文本；空白内容不发送。"}
- {"name":"onStop","type":"() => void","default":"undefined","notes":"停止回调，只在 loading 为真且点击停止按钮时调用。"}
- {"name":"loading","type":"boolean","default":"false","notes":"为真时把发送按钮换成停止按钮，并阻止发送。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"输入框与发送按钮都进入原生 disabled。"}
- {"name":"maxLength","type":"number","default":"undefined","notes":"写入原生 textarea 的 maxlength。"}
- {"name":"placeholder","type":"string","default":"输入消息…","notes":"占位文案。"}
- {"name":"rows","type":"number","default":"1","notes":"textarea 初始行数；高度随后随内容自适应。"}
- {"name":"attachments","type":"ReactNode","default":"undefined","notes":"附件区内容，渲染在 .wui-composer__attachments。"}
- {"name":"footer","type":"ReactNode","default":"undefined","notes":"页脚区内容，渲染在 .wui-composer__hint。"}
- {"name":"sendLabel","type":"string","default":"发送","notes":"发送按钮文案。"}
- {"name":"stopLabel","type":"string","default":"停止","notes":"停止按钮文案。"}
- {"name":"aria-label","type":"string","default":"消息输入框","notes":"输入框的无障碍名称。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-composer，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性","default":"未提供","notes":"透传到根 div；textarea 上的原生属性需自行包裹。"}

### 事件签名

- {"name":"onChange","signature":"(value: string) => void","notes":"输入或发送后清空时调用；不是原生 Event。"}
- {"name":"onSend","signature":"(value: string) => void","notes":"Enter 或点击发送按钮时调用一次，参数是 trim 后的文本。"}
- {"name":"onStop","signature":"() => void","notes":"loading 状态下点击停止按钮时调用。"}

### 插槽

- {"name":"attachments / footer（等价插槽）","notes":"React 用 props 表达插槽：attachments=attachments 插槽，footer=footer 插槽。"}

### 状态契约

- 受控与非受控二选一：传 value 即受控，组件不再自行持有内容；不传 value 时组件持有内容。
- 发送前对内容 trim，去掉空白后的空内容不会发送。
- Enter 发送；Shift+Enter 以及 Ctrl/Cmd/Alt+Enter 都只换行不发送。
- 发送成功后清空输入：受控模式通过 onChange('')（Vue 同时发 update:modelValue），非受控模式清空内部状态。
- loading 为真时渲染停止按钮并调用 onStop，同时阻止发送；disabled 为真时输入框与发送按钮都是原生 disabled。
- 文本框高度随内容自适应：先置 height=auto 再设为 scrollHeight。

### 组合约束

- 与 Conversation 组合：Composer 通常是 Conversation 的兄弟节点，放在滚动区之外。
- 与 MessageActions 组合：Composer 的 footer 区适合放次要说明或计数，不要放主操作按钮组。
- 与 CodeBlock 组合：需要粘贴代码时由调用方自行处理，Composer 不解析 Markdown。

### 设计令牌

- {"name":"--winery-accent","usage":"强调色"}
- {"name":"--winery-accent-contrast","usage":"强调色之上的文字色"}
- {"name":"--winery-border","usage":"常规边界色"}
- {"name":"--winery-border-strong","usage":"强调边界色"}
- {"name":"--winery-focus","usage":"焦点轮廓色"}
- {"name":"--winery-font-body","usage":"正文字体栈"}
- {"name":"--winery-layout-base-unit","usage":"间距与尺寸计算的基准单位"}
- {"name":"--winery-radius-card","usage":"卡片圆角"}
- {"name":"--winery-radius-control","usage":"控件圆角"}
- {"name":"--winery-surface","usage":"主表面色"}
- {"name":"--winery-text","usage":"主要文字色"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text-body-size","usage":"正文字号"}
- {"name":"--winery-text-caption-line-height","usage":"辅助文字行高"}
- {"name":"--winery-text-caption-size","usage":"辅助文字字号"}
- {"name":"--winery-text-muted","usage":"弱化文字色"}

### 允许定制

- className 追加在 wui-composer 上，不替换基础类。
- 可在 .wui-composer 作用域覆盖 --wui-composer-gap、--wui-composer-padding、--wui-composer-min-height。
- 发送/停止文案由 sendLabel / stopLabel 覆盖。

### 禁止做法

- 不要伪造 change 事件：Vue 版的 change 与 update:modelValue 都携带字符串，不是原生 Event。
- 不要在 disabled 状态下仍然期望 onSend 被调用。
- 不要用 onSend 的返回值决定清空，清空由 value 与 onChange 决定。

### 跨平台及环境适配

- React 19：ref 直传 DOM，本组件不使用 forwardRef。
- Vue 版用 defineEmits(['update:modelValue','change','send','stop'])，change 已声明因此不会与原生 change 事件冲突。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/composer.jsx:1-99",
      "components/css/composer.css:1-97",
      "tokens/dist/wineryui.css:1-undefined"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b1-chat.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b1-chat.test.jsx",
    "scope": "本批 26 条断言全部通过：滚动跟随与回到底部、空态与加载态、气泡角色/状态/变体、Enter 与 Shift+Enter、流式光标与完成回调、复制回调、禁用与动作上报。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器滚动性能与滚动惯性验证，滚动判定阈值 24 为源码常量。",
    "未验证剪贴板被拒绝权限、下载被拦截等受限环境下的实际表现。",
    "未验证长会话下 DOM 规模对滚动跟随的影响。"
  ]
}
```

<a id="component-streaming-text"></a>
## StreamingText

稳定ID：`component.streaming-text`

源码：[components/react/streaming-text.jsx](./source/components/react/streaming-text.jsx.txt)、[components/css/streaming-text.css](./source/components/css/streaming-text.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[components/react/code-block.jsx](./source/components/react/code-block.jsx.txt)、[components/css/code-block.css](./source/components/css/code-block.css.txt)

### 何时选用

- 需要逐字渲染模型输出，并在生成中显示光标。
- 需要把模型输出的 Markdown 以受控方式渲染（标题、列表、粗斜体、行内代码、围栏代码块、链接）。

### 何时不用

- 需要完整 Markdown（表格、引用块、嵌套列表、脚注）时不要用本组件，它只实现最小子集。
- 不可信 HTML 输入不要交给本组件渲染。
- 不需要任何格式化、只要纯文本时用 markdown=false。

### 所需上下文

- 宿主入口需引入 tokens/dist/wineryui.css；组件自身已引入 streaming-text.css。
- 围栏代码块由 CodeBlock 组件渲染，streaming-text 会自动 import 同平台的 code-block 实现。
- content 由调用方按流式更新；组件自身不持有文本。

### 真实导入与路径基准

- {"syntax":"import { StreamingText } from '../components/react/streaming-text.jsx';","relativeTo":"tests","path":"components/react/streaming-text.jsx","exportName":"StreamingText","kind":"named"}
- {"syntax":"import StreamingText from '../components/react/streaming-text.jsx';","relativeTo":"tests","path":"components/react/streaming-text.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/streaming-text.css","moduleSpecifier":"../css/streaming-text.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}
- {"path":"components/react/code-block.jsx","role":"围栏代码块内部渲染所依赖的同平台实现"}

### 同源最小示例与状态例

- {"path":"tests/batch-b1-chat.test.jsx","exportName":"StreamingText (React + Vue)","minimal":true,"scenario":"流式文本渲染：自实现最小 Markdown 子集，流式末尾显示光标。"}

### 属性与默认值

- {"name":"content","type":"string","default":"\"\"","notes":"待渲染文本，由调用方按流式更新。"}
- {"name":"streaming","type":"boolean","default":"false","notes":"为真时显示末尾光标并设置 aria-live / aria-busy。"}
- {"name":"markdown","type":"boolean","default":"true","notes":"为 false 时整段按纯文本渲染并保留换行。"}
- {"name":"onComplete","type":"(content: string) => void","default":"undefined","notes":"streaming 由 true 变 false 时调用一次，参数是最终 content。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-streaming-text，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性","default":"未提供","notes":"透传到根 div。"}

### 事件签名

- {"name":"onComplete","signature":"(content: string) => void","notes":"streaming 由 true 变 false 时调用一次。"}

### 插槽

- {"name":"（无插槽）","notes":"内容只由 content 属性提供。"}

### 状态契约

- 没有业务状态；解析结果由 content 派生。
- streaming 为真时末尾渲染光标，容器带 aria-live=polite 与 aria-busy=true。
- onComplete 只在 streaming 由 true 变 false 时触发一次，参数是最终 content。
- markdown 为 false 时整段按纯文本渲染并保留换行。
- Markdown 子集：#~###### 标题、无序/有序列表、粗体、斜体、行内代码、围栏代码块、链接、段落与换行。
- 行内代码内容不再解析其它标记；链接只允许 http/https/mailto 与站内相对路径，其它协议降级为纯文本。

### 组合约束

- 与 ChatMessage 组合：放进 ChatMessage 的正文区。
- 与 CodeBlock 组合：围栏代码块内部自动使用 CodeBlock，可独立使用 CodeBlock 展示工具输出。

### 设计令牌

- {"name":"--winery-accent","usage":"强调色"}
- {"name":"--winery-focus","usage":"焦点轮廓色"}
- {"name":"--winery-font-body","usage":"正文字体栈"}
- {"name":"--winery-layout-base-unit","usage":"间距与尺寸计算的基准单位"}
- {"name":"--winery-motion-status-duration","usage":"状态动效时长"}
- {"name":"--winery-motion-status-easing","usage":"状态动效缓动"}
- {"name":"--winery-radius-control","usage":"控件圆角"}
- {"name":"--winery-surface-alt","usage":"次表面色"}
- {"name":"--winery-text","usage":"主要文字色"}
- {"name":"--winery-text-body-family","usage":"正文字体栈（body 语义变量）"}
- {"name":"--winery-text-body-lg-size","usage":"大号正文字号"}
- {"name":"--winery-text-body-line-height","usage":"正文行高"}
- {"name":"--winery-text-body-size","usage":"正文字号"}
- {"name":"--winery-text-caption-size","usage":"辅助文字字号"}
- {"name":"--winery-text-heading-family","usage":"标题字体栈"}
- {"name":"--winery-text-heading-line-height","usage":"标题行高"}
- {"name":"--winery-text-heading-size","usage":"标题字号"}
- {"name":"--winery-text-heading-weight","usage":"标题字重"}
- {"name":"--winery-text-label-weight","usage":"标签字重"}
- {"name":"--winery-text-subheading-line-height","usage":"次级标题行高"}
- {"name":"--winery-text-subheading-size","usage":"次级标题字号"}
- {"name":"--winery-text-subheading-weight","usage":"次级标题字重"}

### 允许定制

- className 追加在 wui-streaming-text 上，不替换基础类。
- 可在 .wui-streaming-text 作用域覆盖 --wui-streaming-text-gap。
- 光标动画使用 --winery-motion-status-*，并在 prefers-reduced-motion: reduce 下停用。

### 禁止做法

- 不得使用 dangerouslySetInnerHTML（React）或 v-html（Vue）。
- 不得引入第三方 Markdown 依赖。
- 不要宣称支持表格、引用块、嵌套列表等未实现的语法。

### 跨平台及环境适配

- React 19：ref 直传 DOM，本组件不使用 forwardRef。
- Vue 版用 defineComponent 内部的递归渲染组件表达行内标记，避免 v-html。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/streaming-text.jsx:1-226",
      "components/css/streaming-text.css:1-89",
      "tokens/dist/wineryui.css:1-undefined",
      "components/react/code-block.jsx:1-119",
      "components/css/code-block.css:1-94"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b1-chat.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b1-chat.test.jsx",
    "scope": "本批 26 条断言全部通过：滚动跟随与回到底部、空态与加载态、气泡角色/状态/变体、Enter 与 Shift+Enter、流式光标与完成回调、复制回调、禁用与动作上报。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器滚动性能与滚动惯性验证，滚动判定阈值 24 为源码常量。",
    "未验证剪贴板被拒绝权限、下载被拦截等受限环境下的实际表现。",
    "未验证长会话下 DOM 规模对滚动跟随的影响。"
  ]
}
```

<a id="component-code-block"></a>
## CodeBlock

稳定ID：`component.code-block`

源码：[components/react/code-block.jsx](./source/components/react/code-block.jsx.txt)、[components/css/code-block.css](./source/components/css/code-block.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要展示代码或结构化文本，并提供复制按钮。
- 需要行号、语言标签、换行模式或限制可视高度。

### 何时不用

- 展示普通富文本时不要用代码块。
- 需要语法高亮时不要指望本组件，它只做等宽排版，不做高亮。
- 需要真实文件下载服务时用 downloadable 的尽力而为路径。

### 所需上下文

- 宿主入口需引入 tokens/dist/wineryui.css；组件自身已引入 code-block.css。
- code 为纯文本内容；组件不会解析或执行它。
- 复制依赖剪贴板权限，失败时通过 onCopy 的 ok 参数告知调用方。

### 真实导入与路径基准

- {"syntax":"import { CodeBlock } from '../components/react/code-block.jsx';","relativeTo":"tests","path":"components/react/code-block.jsx","exportName":"CodeBlock","kind":"named"}
- {"syntax":"import CodeBlock from '../components/react/code-block.jsx';","relativeTo":"tests","path":"components/react/code-block.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/code-block.css","moduleSpecifier":"../css/code-block.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-b1-chat.test.jsx","exportName":"CodeBlock (React + Vue)","minimal":true,"scenario":"代码块：语言标签、可选行号、复制与下载动作，支持换行模式与最大高度限制。"}

### 属性与默认值

- {"name":"code","type":"string","default":"\"\"","notes":"代码文本，纯文本，不解析不执行。"}
- {"name":"language","type":"string","default":"\"\"","notes":"语言标签文本。"}
- {"name":"showLineNumbers","type":"boolean","default":"false","notes":"显示行号槽。"}
- {"name":"copyable","type":"boolean","default":"true","notes":"为 false 时不渲染复制按钮。"}
- {"name":"onCopy","type":"(code: string, ok: boolean) => void","default":"undefined","notes":"复制动作后调用，ok 表示剪贴板写入是否成功。"}
- {"name":"wrap","type":"boolean","default":"false","notes":"为真时代码按 pre-wrap 换行。"}
- {"name":"maxHeight","type":"number | string","default":"undefined","notes":"覆盖 --wui-code-block-max-height；数字按 px 处理。"}
- {"name":"downloadable","type":"boolean","default":"false","notes":"为真时渲染下载按钮。"}
- {"name":"filename","type":"string","default":"snippet.txt","notes":"下载文件名。"}
- {"name":"copyLabel","type":"string","default":"复制","notes":"复制按钮文案。"}
- {"name":"copiedLabel","type":"string","default":"已复制","notes":"复制成功后的按钮文案。"}
- {"name":"downloadLabel","type":"string","default":"下载","notes":"下载按钮文案。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-code-block，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性","default":"未提供","notes":"透传到根 div。"}

### 事件签名

- {"name":"onCopy","signature":"(code: string, ok: boolean) => void","notes":"复制动作后调用；ok=false 表示剪贴板写入失败。"}

### 插槽

- {"name":"（无插槽）","notes":"代码只由 code 属性提供。"}

### 状态契约

- 内部只有 copied（复制后短时显示已复制文案，1.5 秒后复位）。
- 复制优先 navigator.clipboard.writeText，不可用时退回 document.execCommand('copy')，都失败则 ok=false。
- onCopy(code, ok) 在复制动作后触发，ok 表示剪贴板写入是否成功。
- maxHeight 覆盖 --wui-code-block-max-height，数字按 px 处理，字符串按原样写入。
- 下载是尽力而为：无法创建 Object URL 时静默失败，不抛错。

### 组合约束

- 与 StreamingText 组合：围栏代码块自动使用本组件。
- 与 MessageActions 组合：需要更多动作时把 MessageActions 放在气泡外部。

### 设计令牌

- {"name":"--winery-accent","usage":"强调色"}
- {"name":"--winery-border","usage":"常规边界色"}
- {"name":"--winery-border-strong","usage":"强调边界色"}
- {"name":"--winery-focus","usage":"焦点轮廓色"}
- {"name":"--winery-font-body","usage":"正文字体栈"}
- {"name":"--winery-layout-base-unit","usage":"间距与尺寸计算的基准单位"}
- {"name":"--winery-radius-control","usage":"控件圆角"}
- {"name":"--winery-surface","usage":"主表面色"}
- {"name":"--winery-surface-alt","usage":"次表面色"}
- {"name":"--winery-text","usage":"主要文字色"}
- {"name":"--winery-text-body-family","usage":"正文字体栈（body 语义变量）"}
- {"name":"--winery-text-caption-line-height","usage":"辅助文字行高"}
- {"name":"--winery-text-caption-size","usage":"辅助文字字号"}
- {"name":"--winery-text-muted","usage":"弱化文字色"}
- {"name":"--winery-text-secondary","usage":"次级文字色"}

### 允许定制

- className 追加在 wui-code-block 上，不替换基础类。
- 可在 .wui-code-block 作用域覆盖 --wui-code-block-max-height、--wui-code-block-padding。
- 按钮文案由 copyLabel / copiedLabel / downloadLabel 覆盖。

### 禁止做法

- 不要把代码当 HTML 注入。
- 不要在复制失败时谎报成功；用 onCopy 的 ok 参数区分。
- 不要在代码块内放可编辑控件，它不是编辑器。

### 跨平台及环境适配

- React 19：ref 直传 DOM，本组件不使用 forwardRef。
- 剪贴板与下载 API 不可用时降级为静默失败，代码文本始终可读。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/code-block.jsx:1-119",
      "components/css/code-block.css:1-94",
      "tokens/dist/wineryui.css:1-undefined"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b1-chat.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b1-chat.test.jsx",
    "scope": "本批 26 条断言全部通过：滚动跟随与回到底部、空态与加载态、气泡角色/状态/变体、Enter 与 Shift+Enter、流式光标与完成回调、复制回调、禁用与动作上报。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器滚动性能与滚动惯性验证，滚动判定阈值 24 为源码常量。",
    "未验证剪贴板被拒绝权限、下载被拦截等受限环境下的实际表现。",
    "未验证长会话下 DOM 规模对滚动跟随的影响。"
  ]
}
```

<a id="component-message-actions"></a>
## MessageActions

稳定ID：`component.message-actions`

源码：[components/react/message-actions.jsx](./source/components/react/message-actions.jsx.txt)、[components/css/message-actions.css](./source/components/css/message-actions.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要在消息下方提供复制、重新生成、编辑、不喜欢、分支等动作。
- 需要自定义动作标签或单独禁用某一条动作。

### 何时不用

- 需要菜单式多选时用 Dropdown，不要用操作条。
- 需要真正执行动作时不要写在组件里，本组件只上报动作名。
- 需要整条消息的删除与编辑表单时用 Modal 或独立页面。

### 所需上下文

- 宿主入口需引入 tokens/dist/wineryui.css；组件自身已引入 message-actions.css。
- actions 传预设名或 { name, label?, disabled? } 对象；未知名称回退为名称本身作为标签。
- 动作的真实逻辑由调用方在 onAction / action 事件里实现。

### 真实导入与路径基准

- {"syntax":"import { MessageActions } from '../components/react/message-actions.jsx';","relativeTo":"tests","path":"components/react/message-actions.jsx","exportName":"MessageActions","kind":"named"}
- {"syntax":"import MessageActions from '../components/react/message-actions.jsx';","relativeTo":"tests","path":"components/react/message-actions.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import 'tokens/dist/wineryui.css';","relativeTo":"应用入口","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX 运行时与事件语义；版本来自当前根 package.json，不是最低支持版本声明"}
- {"path":"components/css/message-actions.css","moduleSpecifier":"../css/message-actions.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要 WineryProvider 或第三方 UI 库"}

### 同源最小示例与状态例

- {"path":"tests/batch-b1-chat.test.jsx","exportName":"MessageActions (React + Vue)","minimal":true,"scenario":"消息操作条：copy/regenerate/edit/dislike/branch 预设动作，支持单条禁用与 sm/md 尺寸。"}

### 属性与默认值

- {"name":"actions","type":"Array<string | { name: string, label?: string, disabled?: boolean }>","default":"[]","notes":"预设名 copy/regenerate/edit/dislike/branch 或动作对象；未知名称回退为名称本身作为标签。"}
- {"name":"onAction","type":"(name: string, item: object) => void","default":"undefined","notes":"动作回调，item 是归一化后的动作对象。"}
- {"name":"disabled","type":"boolean","default":"false","notes":"禁用全部动作。"}
- {"name":"loading","type":"boolean","default":"false","notes":"给容器加 aria-busy，不改变按钮可用状态。"}
- {"name":"size","type":"'sm' | 'md'","default":"'md'","notes":"按钮内边距档位。"}
- {"name":"className","type":"string","default":"\"\"","notes":"追加到 wui-message-actions，不替换基础类。"}
- {"name":"...rest","type":"其余原生 div 属性","default":"未提供","notes":"透传到根 div。"}

### 事件签名

- {"name":"onAction","signature":"(name: string, item: object) => void","notes":"点击动作按钮时调用；组件不执行动作本身。"}

### 插槽

- {"name":"（无插槽）","notes":"动作只由 actions 属性提供。"}

### 状态契约

- 没有内部状态：动作列表由 actions 派生。
- disabled 禁用全部动作；单条 disabled 只禁用该条。
- loading 只给容器加 aria-busy，不改变按钮可用状态。
- 点击派发 onAction(name, item)，组件自身不执行任何动作。
- size 取 sm 或 md，只影响按钮内边距。

### 组合约束

- 与 ChatMessage 组合：放进 ChatMessage 的 actions 区。
- 与 Conversation 组合：放在消息列表之后作为整段会话的操作条。

### 设计令牌

- {"name":"--winery-focus","usage":"焦点轮廓色"}
- {"name":"--winery-font-body","usage":"正文字体栈"}
- {"name":"--winery-layout-base-unit","usage":"间距与尺寸计算的基准单位"}
- {"name":"--winery-radius-control","usage":"控件圆角"}
- {"name":"--winery-surface-alt","usage":"次表面色"}
- {"name":"--winery-text","usage":"主要文字色"}
- {"name":"--winery-text-caption-line-height","usage":"辅助文字行高"}
- {"name":"--winery-text-caption-size","usage":"辅助文字字号"}
- {"name":"--winery-text-secondary","usage":"次级文字色"}

### 允许定制

- className 追加在 wui-message-actions 上，不替换基础类。
- 可在 .wui-message-actions 作用域覆盖 --wui-message-actions-gap。
- 动作文案通过 { name, label } 覆盖预设文案。

### 禁止做法

- 不要用 div 模拟按钮，交互必须是原生 button。
- 不要把动作实现写进组件，组件只上报。
- 不要移除焦点轮廓，键盘可达是硬要求。

### 跨平台及环境适配

- React 19：ref 直传 DOM，本组件不使用 forwardRef。
- Vue 版用 defineEmits(['action'])，参数与 React 的 onAction 对齐。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/message-actions.jsx:1-60",
      "components/css/message-actions.css:1-39",
      "tokens/dist/wineryui.css:1-undefined"
    ],
    "identity": "以顶层 reviewedSourceHashes 绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "run-passing",
    "testFiles": [
      "tests/batch-b1-chat.test.jsx"
    ],
    "command": "npx vitest run tests/batch-b1-chat.test.jsx",
    "scope": "本批 26 条断言全部通过：滚动跟随与回到底部、空态与加载态、气泡角色/状态/变体、Enter 与 Shift+Enter、流式光标与完成回调、复制回调、禁用与动作上报。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互。"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未执行浏览器、读屏、移动端尺寸、prefers-reduced-motion 或 Flutter 验收；行为仅在 jsdom 中验证。"
  },
  "gaps": [
    "未做真实浏览器滚动性能与滚动惯性验证，滚动判定阈值 24 为源码常量。",
    "未验证剪贴板被拒绝权限、下载被拦截等受限环境下的实际表现。",
    "未验证长会话下 DOM 规模对滚动跟随的影响。"
  ]
}
```
