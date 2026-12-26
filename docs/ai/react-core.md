# WineryUI react-core AI契约

从 contracts/react-core.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-button"></a>
## Button

稳定ID：`component.button`

源码：[components/react/button.jsx](./source/components/react/button.jsx.txt)、[components/css/button.css](./source/components/css/button.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/core-examples.jsx](./source/showcase/src/core-examples.jsx.txt)、[showcase/src/CoreExamples.jsx](./source/showcase/src/CoreExamples.jsx.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[showcase/src/main-docs.jsx](./source/showcase/src/main-docs.jsx.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/Docs.jsx](./source/showcase/src/Docs.jsx.txt)、[showcase/src/docs-refresh.css](./source/showcase/src/docs-refresh.css.txt)、[showcase/src/Sidebar.jsx](./source/showcase/src/Sidebar.jsx.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/docs.css](./source/showcase/src/docs.css.txt)、[showcase/src/ErrorBoundary.jsx](./source/showcase/src/ErrorBoundary.jsx.txt)

### 何时选用

- 提交、确认、重试、打开对话框等操作；提交表单时显式传 type=submit。
- 需要原生禁用、键盘激活、可见焦点及真实 HTMLButtonElement ref。

### 何时不用

- 跳转URL或下载资源应使用语义链接，不用Button模拟a。
- 二态设置使用Switch；互斥面板切换使用Tabs。
- 需要内置loading、请求去重、权限判定或自动通知时；当前Button不提供这些能力。

### 所需上下文

- 按源码路径引入；根package为private，不存在本契约可证明可安装的WineryUI公共包入口。
- 应用入口只引入一次tokens/dist/wineryui.css；组件自身已引入button.css。选择已定义的data-winery-theme（editorial或dark-console），并由页面设置合适的背景和文字色。
- 使用React JSX自动转换的构建链；演示入口在showcase/src。图标按钮必须提供有意义的aria-label，提交按钮的type必须显式。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"syntax":"import { Button } from '../../components/react/button.jsx';","relativeTo":"showcase/src","path":"components/react/button.jsx","exportName":"Button","kind":"named"}
- {"syntax":"import Button from '../../components/react/button.jsx';","relativeTo":"showcase/src","path":"components/react/button.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"JSX运行时与事件/ref语义；版本来自当前根package.json，不是最低支持版本声明"}
- {"name":"react-dom","declaredVersion":"19.3.1","role":"Web宿主挂载；不是本组件的显式import"}
- {"path":"components/css/button.css","moduleSpecifier":"../css/button.css","relativeTo":"components/react","role":"组件自动加载的共享配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主必须加载的变量定义；不需要WineryProvider或第三方UI库"}

### 同源最小示例与状态例

- {"path":"showcase/src/core-examples.jsx","exportName":"ButtonAction","demoId":"button-action","minimal":true,"scenario":"有真实结果输出的操作按钮"}
- {"path":"showcase/src/core-examples.jsx","exportName":"ButtonVariants","demoId":"button-variants","minimal":false,"scenario":"solid、outline与disabled"}
- {"path":"showcase/src/core-examples.jsx","exportName":"ButtonForm","demoId":"button-form","minimal":false,"scenario":"普通按钮不提交，显式submit提交本地表单"}

### 属性与默认值

- {"name":"variant","type":"'solid' | 'outline'","default":"solid","notes":"只对这两个值有正式配方；React不做运行时枚举校验。"}
- {"name":"type","type":"'button' | 'submit' | 'reset'","default":"button","notes":"覆盖浏览器button在form中的隐式submit默认；保留显式原生类型。"}
- {"name":"disabled","type":"boolean","default":false,"notes":"写入原生disabled；aria-disabled从此值派生，false时省略。"}
- {"name":"className","type":"string","default":"","notes":"追加到wui-btn与wui-btn--{variant}，不替换默认类；目标为button。"}
- {"name":"aria-label","type":"string | undefined","default":"undefined","notes":"给无可见文本的按钮命名；不会自动生成。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"原样渲染在button中；不得嵌套button/a/input等交互控件。"}
- {"name":"ref","type":"React 19 ref<HTMLButtonElement>","default":"undefined","notes":"通过rest落到实际button；不是组件实例或自定义命令对象。"}
- {"name":"onClick","type":"(event: React.MouseEvent<HTMLButtonElement>) => void","default":"undefined","notes":"原生button事件透传；组件不等待Promise、不节流，不自动设置disabled。"}
- {"name":"...rest","type":"其余原生button属性与React DOM事件","default":"未提供","notes":"包括id/name/value/form/title/style/tabIndex/data-*/aria-*以及onFocus/onBlur/onKeyDown等；最终type、className、disabled、aria-disabled、aria-label由上列组件字段覆盖。key不是可读取或透传的DOM属性。没有size/loading/icon/block组件prop。"}

### 事件签名

- {"name":"onClick","signature":"(event: React.MouseEvent<HTMLButtonElement>) => void","notes":"符合原生button激活语义；disabled时用户激活不调用。一次真正激活对应一次处理，重复用户激活不去重。"}
- {"name":"原生事件透传","signature":"对应React button DOM事件签名，例如onFocus/onBlur(event: React.FocusEvent<HTMLButtonElement>)、onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>)","notes":"不包裹业务逻辑，不承诺停止传播、表单提交或请求成功。"}

### 状态契约

- 无内部业务状态；外部持有disabled及操作结果。
- variant与disabled可组合；禁用态保留原生disabled和ARIA一致。
- type=submit必须在目标form内或用原生form属性关联；type=button不会隐式提交。
- 忙碌期由调用方持有状态并设置disabled；没有内置loading时不要仅展示旋转图形而继续重复提交。
- 当前共享CSS使用body-lg文字、不大写、不加跳跃缩放；Button自身没有颜色transition。两个兼容主题中最小高与最小宽由base-unit×5.5计算，不能把CSS声明当作设备像素测量。

### 组合约束

- 与form组合时明确type；form属性可关联外部表单。
- 可作为Modal打开/取消/确认按钮，父级负责更新open。
- core-demo-stack/core-demo-row来自showcase/src/core-docs.css，是示例页面布局而非组件API。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"最小尺寸与局部padding计算"}
- {"name":"--winery-font-body","usage":"正文无衬线字体"}
- {"name":"--winery-text-body-lg-size","usage":"按钮文字字号"}
- {"name":"--winery-text-label-weight","usage":"按钮文字字重"}
- {"name":"--winery-text-body-lg-line-height","usage":"按钮文字行高"}
- {"name":"--wui-btn-pad-y","usage":"button.css局部变量，默认base-unit×1；须在实际button选择器或style上覆盖"}
- {"name":"--wui-btn-pad-x","usage":"button.css局部变量，默认base-unit×2；须在实际button选择器或style上覆盖"}
- {"name":"--winery-radius-control","usage":"控件圆角（当前8px）"}
- {"name":"--winery-accent","usage":"solid背景/默认边界与outline hover边界"}
- {"name":"--winery-accent-contrast","usage":"solid文字"}
- {"name":"--winery-surface","usage":"outline背景"}
- {"name":"--winery-text","usage":"outline文字"}
- {"name":"--winery-border-strong","usage":"outline默认边界"}
- {"name":"--winery-surface-alt","usage":"outline hover背景"}
- {"name":"--winery-focus","usage":"2px独立焦点轮廓"}

### 允许定制

- 优先用variant和应用的已定义主题变量；允许className/style追加且不能擦掉基础配方。
- 可在button作用域调整--wui-btn-pad-x/y；保留可见焦点、可读文字和足够操作面积。
- 页面布局放在外层容器；演示的core-demo-row/stack来自showcase/src/core-docs.css，不是Button API。

### 禁止做法

- 不要使用未核验的npm包名、WineryProvider、Button.Group或loading/size图标API。
- Button圆角使用--winery-radius-control；默认8px，不再沿用旧直角规则。
- 不要用onClick加location跳转替代链接语义；不要移除焦点轮廓或通过CSS伪装disabled。
- 不要为实现旧文档的hover动画重新加入React专属Motion缩放。

### 跨平台及环境适配

- 仅限本契约的React Web路径；React 19 ref直传是已使用的前提，不能无验证声称React 18兼容。
- 源码交付要求构建器处理JSX与CSS import；本组件不依赖motion、浏览器存储或网络。
- 原生button负责键盘激活；屏幕阅读器、移动浏览器与SSR集成仍需宿主验证。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/button.jsx:1-27",
      "components/css/button.css:1-79",
      "showcase/src/core-examples.jsx:8-55"
    ],
    "identity": "以顶层reviewedSourceHashes绑定本轮读取内容"
  },
  "handwrittenExamples": {
    "status": "existing-handwritten-evidence-reviewed-not-rerun",
    "testFiles": [
      "tests/core-docs.test.jsx",
      "tests/button.test.jsx",
      "tests/core-controls.test.jsx"
    ],
    "logs": [
      "research/validation/cycle2/tests-final.log",
      "research/validation/cycle2/build-final.log",
      "research/validation/cycle2/visual-green.log"
    ],
    "scope": "已读现有手写示例模块、三项导出及同源复制接线；日志中的core-docs四项测试和Button/核心控件回归通过，不是本契约新生成场景的执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未据此契约生成新页面、编译生成代码或进行浏览器交互"
  },
  "gaps": [
    "未将既有日志与本轮全部文件哈希建立历史同版本证明；不把日志阅读写成重跑。",
    "未验证所有原生属性组合、异步重复操作策略、SSR或特定设备尺寸。"
  ],
  "deviceEnvironment": {
    "status": "not-run-in-contract-review",
    "notes": "本轮未执行浏览器、设备尺寸、辅助技术或Flutter验收；不沿用其它轮次通过作为AI生成执行证据。"
  }
}
```

<a id="component-text-field"></a>
## TextField

稳定ID：`component.text-field`

源码：[components/react/text-field.jsx](./source/components/react/text-field.jsx.txt)、[components/css/text-field.css](./source/components/css/text-field.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/core-examples.jsx](./source/showcase/src/core-examples.jsx.txt)、[showcase/src/CoreExamples.jsx](./source/showcase/src/CoreExamples.jsx.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[showcase/src/main-docs.jsx](./source/showcase/src/main-docs.jsx.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/Docs.jsx](./source/showcase/src/Docs.jsx.txt)、[showcase/src/docs-refresh.css](./source/showcase/src/docs-refresh.css.txt)、[showcase/src/Sidebar.jsx](./source/showcase/src/Sidebar.jsx.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/docs.css](./source/showcase/src/docs.css.txt)、[showcase/src/ErrorBoundary.jsx](./source/showcase/src/ErrorBoundary.jsx.txt)

### 何时选用

- 单行文本、邮箱、密码等原生input类型，且需要稳定标签与提示关联。
- 业务自行持有value及校验结果，通过error给出文字反馈。

### 何时不用

- 多行文本使用独立Textarea实现，不给TextField虚构rows/resize API。
- 需要选择器、日期弹层、掩码或富文本时，不能凭原生type透传推断这些库级能力已实现。
- 只有装饰性占位符却没有label或aria-label的输入，不符合可访问命名要求。

### 所需上下文

- 入口加载tokens/dist/wineryui.css；text-field.css由组件加载，透明背景依赖宿主的主题背板。
- 同一实例中value/onChange由宿主配对，或仅传defaultValue作非受控初值。error是展示状态，不会自动调用setCustomValidity。
- id可显式指定且必须文档唯一；不指定则每实例useId派生，不依赖label文本。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"syntax":"import { TextField } from '../../components/react/text-field.jsx';","relativeTo":"showcase/src","path":"components/react/text-field.jsx","exportName":"TextField","kind":"named"}
- {"syntax":"import TextField from '../../components/react/text-field.jsx';","relativeTo":"showcase/src","path":"components/react/text-field.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useId/useState、JSX运行时与原生input事件"}
- {"name":"react-dom","declaredVersion":"19.3.1","role":"Web宿主挂载"}
- {"path":"components/css/text-field.css","moduleSpecifier":"../css/text-field.css","relativeTo":"components/react","role":"共享input配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主全局变量定义"}
- {"path":"components/react/button.jsx","role":"仅TextFieldValidation示例提交按钮的依赖，非TextField内部依赖"}

### 同源最小示例与状态例

- {"path":"showcase/src/core-examples.jsx","exportName":"TextFieldEdit","demoId":"text-field-edit","minimal":true,"scenario":"受控编辑与即时结果"}
- {"path":"showcase/src/core-examples.jsx","exportName":"TextFieldValidation","demoId":"text-field-validation","minimal":false,"scenario":"业务校验及hint/error切换"}
- {"path":"showcase/src/core-examples.jsx","exportName":"TextFieldStates","demoId":"text-field-states","minimal":false,"scenario":"readOnly与disabled的区别"}

### 属性与默认值

- {"name":"label","type":"ReactNode（建议非空string）","default":"undefined","notes":"truthy才生成label；htmlFor指向当前inputId。无可见label时调用方必须提供aria-label或有效aria-labelledby。"}
- {"name":"hint","type":"ReactNode（建议string）","default":"undefined","notes":"error为falsy且hint为truthy时显示，生成{id}-hint。"}
- {"name":"error","type":"ReactNode（建议string）","default":"undefined","notes":"truthy优先于hint，立即显示{id}-error并强制aria-invalid=true；不是校验函数。"}
- {"name":"id","type":"string | undefined","default":"wui-field- + useId()（id为null/undefined时）","notes":"显式id更新时标签和描述ID随之更新；自动ID不因label改变而改变。"}
- {"name":"required","type":"boolean","default":false,"notes":"同时设置原生required与aria-required；false时ARIA省略。"}
- {"name":"disabled","type":"boolean","default":false,"notes":"同时设置原生disabled、ARIA和包装禁用类；原生表单规则排除disabled控件。"}
- {"name":"className","type":"string","default":"","notes":"追加到input的wui-text-field__input，不是外层div。"}
- {"name":"onFocus","type":"(event: React.FocusEvent<HTMLInputElement>) => void","default":"undefined","notes":"先将内部focused设true，再调用外部handler。"}
- {"name":"onBlur","type":"(event: React.FocusEvent<HTMLInputElement>) => void","default":"undefined","notes":"先将内部focused设false，再调用外部handler。"}
- {"name":"aria-describedby","type":"string | undefined","default":"仅当前hint/error ID，或undefined","notes":"外部ID列表排在前，追加当前消息ID并按空白拆分去重；调用方负责外部ID真实存在。"}
- {"name":"aria-invalid","type":"原生aria-invalid值","default":"error为truthy时true，否则沿用调用方值","notes":"有error不能由外部false覆盖；无error时保留调用方原生ARIA取值。"}
- {"name":"value","type":"原生input受控value","default":"undefined","notes":"经rest透传；组件不存储输入文字，通常与onChange配对。"}
- {"name":"defaultValue","type":"原生input非受控defaultValue","default":"undefined","notes":"经rest透传；不要同时使用value来混合所有权。"}
- {"name":"onChange","type":"(event: React.ChangeEvent<HTMLInputElement>) => void","default":"undefined","notes":"原样透传，输入值从event.target.value读取；没有(value)回调API。"}
- {"name":"type","type":"原生input type","default":"组件不设；浏览器默认text","notes":"受原生类型语义约束；不要借此改造成checkbox/switch等已有专用组件。"}
- {"name":"readOnly","type":"boolean","default":"组件不设；原生默认false","notes":"保留原生只读能力，与disabled不是同一状态。"}
- {"name":"ref","type":"React 19 ref<HTMLInputElement>","default":"undefined","notes":"经rest直达原生input，不是外层div。"}
- {"name":"...rest","type":"其余原生input属性与React DOM事件","default":"未提供","notes":"包括name/form/placeholder/autoComplete/min/max/minLength/maxLength/pattern/inputMode/size/aria-label/aria-labelledby/data-*/style/tabIndex及onInput等。之后绑定的id、className、required、disabled、aria-invalid/describedby/required/disabled、focus/blur按上述契约处理。size仅是原生input字符宽度属性，不是视觉大小变体；没有status/clearable/rows组件prop。"}

### 事件签名

- {"name":"onChange","signature":"(event: React.ChangeEvent<HTMLInputElement>) => void","notes":"原生输入事件透传；调用方更新value，组件不发送纯字符串。"}
- {"name":"onFocus / onBlur","signature":"(event: React.FocusEvent<HTMLInputElement>) => void","notes":"与内部focused状态合并，外部回调不替换内部处理；焦点可见性另由共享CSS提供。"}
- {"name":"其他原生事件","signature":"对应React input事件，如onInput(event: React.FormEvent<HTMLInputElement>)、onKeyDown(event: React.KeyboardEvent<HTMLInputElement>)","notes":"不自动执行校验、提交或阻止冒泡。"}

### 状态契约

- 文字值由原生input或父级控制；组件仅持有focused。
- error与hint同时传入时只渲染error；hint→error→无消息即时重算描述ID，不等待退出动画。
- required、disabled、readOnly可按原生语义组合；disabled优先于用户编辑及原生约束校验，错误文字仍可显示。
- 自动ID跨普通重渲染稳定；重复label实例不共享ID。显式重复id不会被组件自动修正。
- error并不让浏览器原生validity自动失败；业务校验及提交拦截由宿主负责。
- 外部onFocus/onBlur执行后不会自动重置调用方状态；程序化更改DOMvalue不等于触发onChange。
- 共享直接label/input/p结构；全边框使用border-strong，键盘焦点是2px focus轮廓，error有独立文字与危险色。没有React专属label缩放或Motion层。

### 组合约束

- 与form和Button组合时由宿主选择原生校验或noValidate加业务校验；error不是内建校验器。
- 可放入Modal.children；需要跨卸载保留的文本值应提升到父级。
- className/style只作用于input，外层宽度和间距由宿主容器管理。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"间距、padding和最小高度"}
- {"name":"--winery-font-body","usage":"标签/input/说明字体"}
- {"name":"--winery-text-body-lg-size","usage":"标签/input字号"}
- {"name":"--winery-text-label-weight","usage":"标签字重"}
- {"name":"--winery-text-body-lg-line-height","usage":"标签/input行高"}
- {"name":"--winery-text","usage":"label/input/hint文字及focus后备值"}
- {"name":"--winery-surface","usage":"输入表面"}
- {"name":"--winery-border-strong","usage":"完整输入边框"}
- {"name":"--winery-radius-input","usage":"输入圆角（当前8px）"}
- {"name":"--winery-text-muted","usage":"placeholder实色文字，opacity:1"}
- {"name":"--winery-focus","usage":"焦点边界与独立键盘轮廓"}
- {"name":"--winery-danger","usage":"错误边框和错误文字"}
- {"name":"--winery-text-body-size","usage":"hint/error字号"}
- {"name":"--winery-text-body-line-height","usage":"hint/error行高"}
- {"name":"--winery-text-caption-size","usage":"CSS补充small类引用；当前tokens文件未定义，不作为可用公开定制承诺","definedInReviewedTokens":false}
- {"name":"--winery-success","usage":"CSS补充success类引用；没有对应公开prop，不应由AI自动使用"}

### 允许定制

- 用原生placeholder/type/name/autoComplete等表达输入意图，value与onChange使用真实业务状态。
- 用input作用域className/style及已定义主题tokens定制；布局宽度和外层间距由宿主容器负责。
- 保留label与描述关系、required/disabled原生属性以及可见focus；说明文案须能解释如何修复错误。

### 禁止做法

- 不把placeholder当作唯一标签；不手写与内部ID冲突的固定hint/error DOM。
- 不向input传children；不伪造TextField.Area、clearable、视觉size、loading或内建rules API。
- 不以aria-required代替required，不用CSS禁用外观代替disabled，不隐藏有error时的提示文字。
- 不使用未定义的--winery-text-caption-size来保证尺寸；不把success/small补充类写成公开prop。

### 跨平台及环境适配

- 需要React useId及React 19 ref语义；SSR使用一致的组件树与ID配置，水合行为未在本契约制作时运行。
- CSS依赖原生:focus-visible、CSS变量及prefers-reduced-motion；不可用时须由宿主做明确降级，而不是承诺旧浏览器自动适配。
- 原生输入类型在移动键盘/浏览器上的表现由平台决定；IME、密码管理器和自动填充不在现有示例测试范围。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/text-field.jsx:1-48",
      "components/css/text-field.css:1-100",
      "showcase/src/core-examples.jsx:57-114"
    ]
  },
  "handwrittenExamples": {
    "status": "existing-handwritten-evidence-reviewed-not-rerun",
    "testFiles": [
      "tests/core-controls.test.jsx",
      "tests/core-docs.test.jsx",
      "tests/core-recipes.test.js"
    ],
    "logs": [
      "research/validation/cycle2/tests-final.log",
      "research/validation/cycle2/build-final.log"
    ],
    "scope": "已有手写测试覆盖独立ID、描述动态切换、焦点回调、原生required/disabled、演示校验与静态CSS；本次只读取源码及日志。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未生成新的表单并执行编译/交互"
  },
  "gaps": [
    "未运行IME/自动填充、全部原生类型、SSR或辅助技术测试。",
    "日志中的静态颜色/尺寸断言不是本轮浏览器像素或所有背板的动态视觉证明。"
  ],
  "deviceEnvironment": {
    "status": "not-run-in-contract-review",
    "notes": "本轮未执行浏览器、设备尺寸、辅助技术或Flutter验收；不沿用其它轮次通过作为AI生成执行证据。"
  }
}
```

<a id="component-switch"></a>
## Switch

稳定ID：`component.switch`

源码：[components/react/switch.jsx](./source/components/react/switch.jsx.txt)、[components/css/switch.css](./source/components/css/switch.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/core-examples.jsx](./source/showcase/src/core-examples.jsx.txt)、[showcase/src/CoreExamples.jsx](./source/showcase/src/CoreExamples.jsx.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[showcase/src/main-docs.jsx](./source/showcase/src/main-docs.jsx.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/Docs.jsx](./source/showcase/src/Docs.jsx.txt)、[showcase/src/docs-refresh.css](./source/showcase/src/docs-refresh.css.txt)、[showcase/src/Sidebar.jsx](./source/showcase/src/Sidebar.jsx.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/docs.css](./source/showcase/src/docs.css.txt)、[showcase/src/ErrorBoundary.jsx](./source/showcase/src/ErrorBoundary.jsx.txt)

### 何时选用

- 偏好/通知等立即生效的开关，且开关文字能说明被控制的设置。
- 需要明确受控/非受控所有权、原生required/disabled或form.reset周期。

### 何时不用

- 多选列表、提交前统一确认的勾选使用Checkbox语义；不要只因视觉相似就替换。
- 需要三态、拖拽滑块或内建异步保存时，当前Switch未提供。
- 不允许用户操作但仍想保持普通交互外观时，不要用readOnly冒充禁用checkbox。

### 所需上下文

- 入口加载tokens；共享switch.css由源码自动加载。label嵌套input，无id时仍可通过可见label命名。
- checked存在即受控，应在onChange读取event.target.checked并由父级决定更新；不传checked时defaultChecked只初始化一次。
- form.reset在默认动作、微任务与框架提交后收敛；关联表单reset事件须能到达当前ownerDocument捕获监听。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"syntax":"import { Switch } from '../../components/react/switch.jsx';","relativeTo":"showcase/src","path":"components/react/switch.jsx","exportName":"Switch","kind":"named"}
- {"syntax":"import Switch from '../../components/react/switch.jsx';","relativeTo":"showcase/src","path":"components/react/switch.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useEffect/useImperativeHandle/useRef/useState与JSX"}
- {"name":"react-dom","declaredVersion":"19.3.1","role":"Web原生表单/事件宿主"}
- {"path":"components/css/switch.css","moduleSpecifier":"../css/switch.css","relativeTo":"components/react","role":"共享checkbox轨道配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主变量定义"}
- {"name":"DOM平台能力","role":"input.form、ownerDocument捕获reset、queueMicrotask；非npm依赖"}

### 同源最小示例与状态例

- {"path":"showcase/src/core-examples.jsx","exportName":"SwitchControlled","demoId":"switch-controlled","minimal":true,"scenario":"父级更新checked"}
- {"path":"showcase/src/core-examples.jsx","exportName":"SwitchUncontrolled","demoId":"switch-uncontrolled","minimal":false,"scenario":"defaultChecked与业务输出"}
- {"path":"showcase/src/core-examples.jsx","exportName":"SwitchDisabled","demoId":"switch-disabled","minimal":false,"scenario":"禁用的开启和关闭状态"}

### 属性与默认值

- {"name":"checked","type":"boolean | undefined","default":"undefined","notes":"只要不为undefined即受控；运行时归一为boolean，AI应传真正boolean而非null。"}
- {"name":"defaultChecked","type":"boolean","default":false,"notes":"挂载时捕获；非受控reset恢复此初值，之后改此prop不改初值。"}
- {"name":"label","type":"ReactNode（建议非空string）","default":"undefined","notes":"truthy时生成可见标签；无label必须提供原生aria-label/aria-labelledby。"}
- {"name":"id","type":"string | undefined","default":"undefined","notes":"传给原生input；本组件不自动生成id。"}
- {"name":"required","type":"boolean","default":false,"notes":"原生required及aria-required；false时省略ARIA。"}
- {"name":"disabled","type":"boolean","default":false,"notes":"原生disabled、aria-disabled与包装类一致；禁用点击不触发onChange。"}
- {"name":"className","type":"string","default":"","notes":"追加到input的wui-switch__input，不是外层label或track。"}
- {"name":"onChange","type":"(event: React.ChangeEvent<HTMLInputElement>) => void","default":"undefined","notes":"非受控先更新inner，再调用；受控仅请求变化，父级不提交时checked保持props。"}
- {"name":"ref","type":"React 19 ref<HTMLInputElement>","default":"undefined","notes":"useImperativeHandle暴露实际input，卸载清空；不暴露自定义toggle方法。"}
- {"name":"name / value / form","type":"原生checkbox属性","default":"组件不设（value未设时遵循原生checkbox默认）","notes":"经rest透传；form可指向外部表单，value是表单提交值，不是checked。"}
- {"name":"...rest","type":"其余原生input属性与React DOM事件","default":"未提供","notes":"包括aria-label/aria-labelledby/data-*/style/tabIndex/onInput/onFocus/onBlur等；后绑定的ref/type=checkbox/role=switch/className/checked/disabled/required/id/aria-checked/aria-required/aria-disabled/onChange不能被rest覆盖。没有modelValue/v-model/children/indeterminate API。"}

### 事件签名

- {"name":"onChange","signature":"(event: React.ChangeEvent<HTMLInputElement>) => void","notes":"读取event.target.checked作为请求值；不是onChange(boolean)。受控请求被拒绝时可见状态仍由checked决定。"}
- {"name":"form.reset","signature":"关联HTMLFormElement的原生reset事件（不是Switch prop）","notes":"等待默认动作及全部取消机会；未取消时恢复初值或最新checked，不主动派发change；卸载后排队任务失效。"}
- {"name":"其他原生事件","signature":"对应React input DOM事件签名","notes":"透传，不自动持久化设置或进行远端调用。"}

### 状态契约

- checked !== undefined：父级；否则组件inner，初始为!!defaultChecked。
- 不要在同一实例生命周期反复切换受控与非受控；defaultChecked不能覆盖checked。
- 原生checked、aria-checked及CSS :checked由同一逻辑值驱动；轨道不另用React spring/transform。
- reset被preventDefault时保持当前状态；未取消时微任务后恢复初值/受控props且不增加change次数。
- form归属变化按当前input.form判定；禁用控件仍可被所属表单重置，但禁用用户点击不触发变化。
- required不是业务授权校验；未勾选会按原生表单有效性处理。
- 未选轨道使用surface-alt，选中使用accent背景/contrast圆形滑块；轨道固定44×26px、旋钮18px、位移18px。wrapper触点仍由base-unit×5.5约束；任意改尺寸必须重新核验几何。

### 组合约束

- 与原生form组合使用name/value/form；value是提交值而非checked。
- 异步保存、失败回退、乐观更新由父级实现，当前手写示例仅更新本地状态。
- input className不会变成label/track修饰类；整体排版使用宿主容器。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"wrapper最小尺寸×5.5与label间距；轨道/旋钮为独立固定px几何"}
- {"name":"--winery-font-body","usage":"label字体"}
- {"name":"--winery-border-strong","usage":"未选轨道边界"}
- {"name":"--winery-surface-alt","usage":"未选轨道"}
- {"name":"--winery-text-secondary","usage":"未选圆形旋钮"}
- {"name":"--winery-motion-feedback-duration","usage":"仅knob transform位移时长，轨道/旋钮颜色即时切换；reduce为none"}
- {"name":"--winery-motion-feedback-easing","usage":"仅knob位移缓动"}
- {"name":"--winery-accent","usage":"选中轨道与边界"}
- {"name":"--winery-accent-contrast","usage":"选中钮"}
- {"name":"--winery-focus","usage":"键盘轮廓"}
- {"name":"--winery-text-body-lg-size","usage":"label字号"}
- {"name":"--winery-text-label-weight","usage":"label字重"}
- {"name":"--winery-text-body-lg-line-height","usage":"label行高"}
- {"name":"--winery-text","usage":"label文字"}

### 允许定制

- 优先传label、name、value、form与ARIA命名；外层容器负责整体排版。
- 可在宿主作用域提供已定义颜色tokens；不要通过input className假装修改了label/track类。
- 业务异步保存须自行定义乐观更新、失败回退及disabled策略，不在事件回调签名中虚构库内机制。

### 禁止做法

- 不用value当checked，不使用Vue的modelValue/update:modelValue API。
- 不以readOnly阻止checkbox变化，不直接用DOM.setAttribute('checked')替代受控props。
- 不添加React专属弹跳缩放，不移除原生input或只保留装饰轨道。
- 不向原生input传children；不覆盖role/type或派发合成change来伪装reset行为。

### 跨平台及环境适配

- React Web专用；form/reset/queueMicrotask为平台前提。effect在客户端挂载后注册document捕获监听并在卸载时清理。
- 验收点是默认动作、微任务和框架提交后，不承诺reset调用返回的同步瞬间ARIA已更新。
- Shadow DOM、从document脱离但未卸载的活动表单，以及同一调用栈reset后立刻程序化click未覆盖。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/switch.jsx:1-75",
      "components/css/switch.css:1-94",
      "showcase/src/core-examples.jsx:116-157"
    ]
  },
  "handwrittenExamples": {
    "status": "existing-handwritten-evidence-reviewed-not-rerun",
    "testFiles": [
      "tests/core-controls.test.jsx",
      "tests/core-docs.test.jsx",
      "tests/core-recipes.test.js"
    ],
    "logs": [
      "research/validation/cycle2/tests-final.log"
    ],
    "scope": "已有手写受控/非受控、required/disabled及reset默认真假/取消/归属/卸载回归；重置日志记录checked、ARIA和事件数，本次不重新执行。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未生成新的设置页面或调用远端保存接口"
  },
  "gaps": [
    "不把jsdom的原生事件轨迹视为浏览器全平台或读屏保证。",
    "不存在本契约的Flutter/React Native运行验证。"
  ],
  "deviceEnvironment": {
    "status": "not-run-in-contract-review",
    "notes": "本轮未执行浏览器、设备尺寸、辅助技术或Flutter验收；不沿用其它轮次通过作为AI生成执行证据。"
  }
}
```

<a id="component-modal"></a>
## Modal

稳定ID：`component.modal`

源码：[components/react/modal.jsx](./source/components/react/modal.jsx.txt)、[components/css/modal.css](./source/components/css/modal.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/core-examples.jsx](./source/showcase/src/core-examples.jsx.txt)、[showcase/src/CoreExamples.jsx](./source/showcase/src/CoreExamples.jsx.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[showcase/src/main-docs.jsx](./source/showcase/src/main-docs.jsx.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/Docs.jsx](./source/showcase/src/Docs.jsx.txt)、[showcase/src/docs-refresh.css](./source/showcase/src/docs-refresh.css.txt)、[showcase/src/Sidebar.jsx](./source/showcase/src/Sidebar.jsx.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/docs.css](./source/showcase/src/docs.css.txt)、[showcase/src/ErrorBoundary.jsx](./source/showcase/src/ErrorBoundary.jsx.txt)

### 何时选用

- 短暂确认、局部表单或信息阅读，需要阻止焦点进入背景并在关闭后尝试恢复打开者。
- 调用方能提供明确标题、可达的取消操作和onDismiss→open=false状态闭环。

### 何时不用

- 长篇页面导航、大量持续编辑或非阻断提示不应强塞进Modal。
- 需要内置确认Promise、静态Modal.confirm、portal容器、滚动锁、maskClosable/关闭策略配置时，当前API均未提供。
- 无法明确取消/提交含义或打开者不可恢复时，先完善业务流程，不靠aria-modal声称完整可访问性。

### 所需上下文

- 父级持有open；onDismiss只是请求，必须由调用方更新open。建议始终提供可理解的非空title和onDismiss。
- 入口加载tokens；modal.css由组件加载。对话框直接渲染在当前位置，没有createPortal；避免被transform/overflow祖先形成意外包含块或裁剪。
- 客户端需要document、getComputedStyle、focus与键盘事件；组件查询hidden/inert/aria-hidden等属性排除焦点候选，但不会主动设置背景inert或body滚动锁。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"syntax":"import { Modal } from '../../components/react/modal.jsx';","relativeTo":"showcase/src","path":"components/react/modal.jsx","exportName":"Modal","kind":"named"}
- {"syntax":"import Modal from '../../components/react/modal.jsx';","relativeTo":"showcase/src","path":"components/react/modal.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useEffect/useId/useLayoutEffect/useRef与JSX；不导入motion/react"}
- {"name":"react-dom","declaredVersion":"19.3.1","role":"Web宿主；本实现不调用createPortal"}
- {"path":"components/css/modal.css","moduleSpecifier":"../css/modal.css","relativeTo":"components/react","role":"遮罩、对话框、标题/正文/关闭按钮配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主tokens"}
- {"path":"components/react/button.jsx","role":"所引用手写示例使用的打开/关闭操作，不是Modal源码内部依赖"}
- {"path":"components/react/text-field.jsx","role":"仅ModalForm手写示例的输入依赖"}

### 同源最小示例与状态例

- {"path":"showcase/src/core-examples.jsx","exportName":"ModalInfo","demoId":"modal-info","minimal":true,"scenario":"最小可打开/关闭的信息对话框"}
- {"path":"showcase/src/core-examples.jsx","exportName":"ModalConfirm","demoId":"modal-confirm","minimal":false,"scenario":"父级确认结果与取消闭环"}
- {"path":"showcase/src/core-examples.jsx","exportName":"ModalForm","demoId":"modal-form","minimal":false,"scenario":"对话框内受控输入，footer完成按钮关闭；没有原生form提交"}

### 属性与默认值

- {"name":"open","type":"boolean","default":"undefined（按关闭分支返回null；无JS默认赋值）","notes":"truthy挂载ModalSurface，关闭即卸载；AI应传真正boolean。"}
- {"name":"title","type":"ReactNode（建议非空string）","default":"undefined","notes":"truthy时以useId关联标题；否则dialog退回aria-label='对话框'。不能依赖有意义的自动标题。"}
- {"name":"onDismiss","type":"(event?: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => void","default":"undefined","notes":"Escape调用无参数；关闭按钮与遮罩点击传入对应React鼠标事件。回调不自动改open，也不等待Promise。"}
- {"name":"footer","type":"ReactNode","default":"undefined","notes":"truthy时渲染右对齐footer容器；是内容，不是render函数或内置确认按钮配置。"}
- {"name":"children","type":"ReactNode","default":"undefined","notes":"truthy时生成body容器；纯0/空字符串不会按普通正文渲染。"}
- {"name":"原生属性透传边界","type":"不支持...rest","default":"未定义属性被忽略","notes":"className/style/id/ref/aria-label/aria-describedby/onClose/width/portalContainer等不会透传到dialog；没有imperative ref API。"}

### 事件签名

- {"name":"onDismiss","signature":"Escape: () => void；close/backdrop: (event: React.MouseEvent) => void","notes":"只有顶层标记dialog响应未被defaultPrevented的Escape；按钮/遮罩触发关闭请求，正文点击stopPropagation；未改变open仍保持打开。"}
- {"name":"焦点生命周期（内部）","signature":"无公开回调prop","notes":"打开时选择首个有效可Tab元素（通常关闭按钮），否则dialog自身；Tab/Shift+Tab圈定；非顶层dialog不抢焦点；关闭时在条件允许且打开者仍连接时恢复。"}

### 状态契约

- open与业务结果仅由父级持有；ModalSurface持有DOM/回调ref而不持有open。
- onDismiss缺失时仍渲染关闭按钮但不会自行关闭；业务生成必须提供处理函数。
- 受控关闭返回null，没有退出动画保留层；CSS虽定义旧keyframes，但没有animation声明把它们接入当前dialog。
- 多个打开dialog按document中的data-wui-modal-open节点顺序判断顶层，不是独立的z-index/全局栈管理服务。
- 子控件可用preventDefault消费Escape；焦点筛选跳过disabled、tabIndex<0、hidden/inert及CSS隐藏后代。
- 焦点恢复仅在焦点仍由当前dialog占有且打开者有效时发生，不保证无条件抢回焦点。
- 没有网络请求、dirty确认、关闭拦截Promise、背景滚动锁或背景统一inert。
- 共享CSS固定遮罩、radius-card圆角、border边界及shadow-overlay；dialog的max-height为calc(100dvh - base-unit×8)，480px以下改扣base-unit×4，overflow-y:auto。此为源码声明而非设备实测。

### 组合约束

- title命名对话框，children放业务内容，footer放Button并明确处理提交和取消。
- 需要跨Modal卸载保存的字段状态持有在父级，不依赖组件保活children。
- footer不自动位于form内；如需原生提交须由调用方建立form归属。既有ModalForm示例只有编辑与完成关闭。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"overlay padding×4、dialog padding×3/max-width×48/max-height扣×8、close最小尺寸×5.5；480px以下overlay padding×2/max-height扣×4"}
- {"name":"--winery-surface","usage":"dialog背景"}
- {"name":"--winery-border","usage":"对话框边界"}
- {"name":"--winery-radius-card","usage":"对话框圆角（当前12px）"}
- {"name":"--winery-shadow-overlay","usage":"对话框层次阴影"}
- {"name":"--winery-font-display","usage":"标题字体；当前两主题与body同为系统无衬线"}
- {"name":"--winery-text-subheading-size","usage":"紧凑标题字号（当前20px）"}
- {"name":"--winery-text-heading-weight","usage":"标题字重"}
- {"name":"--winery-text-heading-line-height","usage":"标题行高"}
- {"name":"--winery-text","usage":"标题与关闭按钮hover文字"}
- {"name":"--winery-font-body","usage":"关闭按钮字体；modal.css正文没有单独声明font-family"}
- {"name":"--winery-text-body-lg-size","usage":"关闭按钮字号"}
- {"name":"--winery-text-body-lg-line-height","usage":"关闭按钮行高"}
- {"name":"--winery-text-secondary","usage":"关闭按钮默认色与正文色"}
- {"name":"--winery-motion-feedback-duration","usage":"仅关闭按钮颜色transition，不是dialog入场动画"}
- {"name":"--winery-motion-feedback-easing","usage":"关闭按钮颜色transition缓动"}
- {"name":"--winery-focus","usage":"关闭按钮独立键盘轮廓"}
- {"name":"--winery-text-body-size","usage":"正文区域字号"}
- {"name":"--winery-text-body-line-height","usage":"正文区域行高"}

### 允许定制

- 使用title/children/footer组合内容；footer中的Button显式处理提交和取消。
- 需要外观定制时在宿主受限作用域覆盖已定义tokens；Modal无className/style直传入口，不要伪造prop。
- 保持dialog标题、关闭操作、焦点圈定和正文可滚动；对话框复杂内容应另做可访问性验收。

### 禁止做法

- 禁止虚构Modal.confirm/useModal/afterClose/destroyOnClose/width/maskClosable/portal API。
- 不要认为传onDismiss就会关闭，必须实际更新open；不要把关闭回调的Promise视作库内等待。
- 不要声明背景全部inert、body已锁滚动、任意嵌套/Shadow DOM或所有读屏器已通过。
- 不要把CSS文件中遗留keyframes名称或旧manifest的motion-surface当作当前播放中的动画。

### 跨平台及环境适配

- Web焦点监听由useEffect注册，最新dismiss由useLayoutEffect同步；依赖document/getComputedStyle/focus，SSR仅渲染不等于已验证水合/焦点。
- 无portal：应用祖先transform/overflow及弹层层级需自行审查；Shadow DOM和iframe跨文档焦点未覆盖。
- 遮罩硬编码rgba墨色、max-height使用dvh；移动视口和虚拟键盘需独立测试，不引用其它页面尺寸结论。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/modal.jsx:1-109",
      "components/css/modal.css:1-115",
      "showcase/src/core-examples.jsx:159-228"
    ]
  },
  "handwrittenExamples": {
    "status": "existing-handwritten-evidence-reviewed-not-rerun",
    "testFiles": [
      "tests/modal.test.jsx",
      "tests/core-docs.test.jsx",
      "tests/core-recipes.test.js"
    ],
    "logs": [
      "research/validation/cycle2/tests-final.log",
      "research/validation/cycle2/build-final.log"
    ],
    "scope": "现有手写测试包含有效焦点筛选、循环、回调更新、Escape消费、StrictMode卸载、顶层对话框和点击传播；日志显示7项Modal测试及示例测试通过。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未生成新的业务对话框/表单并测试"
  },
  "gaps": [
    "现有jsdom焦点事件不等同真实浏览器Tab或读屏验收。",
    "未验证滚动锁（当前未实现）、跨文档/Shadow DOM、SSR及全部视口组合。"
  ],
  "deviceEnvironment": {
    "status": "not-run-in-contract-review",
    "notes": "本轮未执行浏览器、设备尺寸、辅助技术或Flutter验收；不沿用其它轮次通过作为AI生成执行证据。"
  }
}
```

<a id="component-tabs"></a>
## Tabs

稳定ID：`component.tabs`

源码：[components/react/tabs.jsx](./source/components/react/tabs.jsx.txt)、[components/css/tabs.css](./source/components/css/tabs.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/core-examples.jsx](./source/showcase/src/core-examples.jsx.txt)、[showcase/src/CoreExamples.jsx](./source/showcase/src/CoreExamples.jsx.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[showcase/src/main-docs.jsx](./source/showcase/src/main-docs.jsx.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/Docs.jsx](./source/showcase/src/Docs.jsx.txt)、[showcase/src/docs-refresh.css](./source/showcase/src/docs-refresh.css.txt)、[showcase/src/Sidebar.jsx](./source/showcase/src/Sidebar.jsx.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/docs.css](./source/showcase/src/docs.css.txt)、[showcase/src/ErrorBoundary.jsx](./source/showcase/src/ErrorBoundary.jsx.txt)

### 何时选用

- 同一上下文的少量可直接切换面板，且每项有唯一稳定value与清晰label。
- 需要ArrowLeft/Right、Home/End和disabled跳过，或父级用value/onChange控制选中项。

### 何时不用

- 真正页面导航用链接/路由，不用Tabs冒充URL与历史管理。
- 需要竖向键盘模式、可关闭/拖拽重排、懒加载缓存或手动激活模式时，本API未提供。
- 面板含必须跨切换保留的局部组件状态时，需提升状态到父级；当前非活跃panel内容不保活。

### 所需上下文

- 入口加载tokens，tabs.css自动加载。tabs必须是数组；每项value在该实例内唯一，AI只生成稳定string/number值。
- value存在为受控；defaultValue只初始化inner；不要混合或在生命周期内切换所有权。
- tablist默认aria-label=标签页；建议提供更具体aria-label或有效aria-labelledby，后者truthy时抑制aria-label。省略panel不生成aria-controls。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"syntax":"import { Tabs } from '../../components/react/tabs.jsx';","relativeTo":"showcase/src","path":"components/react/tabs.jsx","exportName":"Tabs","kind":"named"}
- {"syntax":"import Tabs from '../../components/react/tabs.jsx';","relativeTo":"showcase/src","path":"components/react/tabs.jsx","exportName":"default","kind":"alternative-default"}
- {"syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","path":"tokens/dist/wineryui.css","kind":"application-entry-side-effect"}

### 依赖

- {"name":"react","declaredVersion":"19.3.1","role":"useId/useRef/useState与JSX"}
- {"name":"react-dom","declaredVersion":"19.3.1","role":"原生button焦点和Web挂载"}
- {"path":"components/css/tabs.css","moduleSpecifier":"../css/tabs.css","relativeTo":"components/react","role":"共享tab/panel配方"}
- {"path":"tokens/dist/wineryui.css","role":"宿主变量定义；不需要路由库或motion"}
- {"path":"components/react/button.jsx","role":"仅TabsControlled示例的外部切换按钮"}

### 同源最小示例与状态例

- {"path":"showcase/src/core-examples.jsx","exportName":"TabsBasic","demoId":"tabs-basic","minimal":true,"scenario":"非受控三面板，默认write"}
- {"path":"showcase/src/core-examples.jsx","exportName":"TabsControlled","demoId":"tabs-controlled","minimal":false,"scenario":"父级value/onChange与结果输出"}
- {"path":"showcase/src/core-examples.jsx","exportName":"TabsDisabled","demoId":"tabs-disabled","minimal":false,"scenario":"键盘跳过禁用项"}

### 属性与默认值

- {"name":"tabs","type":"Array<{value: string | number, label: ReactNode, panel?: ReactNode, disabled?: boolean}>","default":[],"notes":"源码未做值类型/唯一性运行时校验；此契约限制AI使用稳定、唯一string/number。不要传null数组。"}
- {"name":"tabs[].value","type":"string | number（契约限定）","default":"每项必需","notes":"严格相等匹配；参与类型+字符串编码的ID和React key。重复值、对象值与不稳定值不安全。"}
- {"name":"tabs[].label","type":"ReactNode","default":"每项应提供","notes":"渲染在原生button内，禁止嵌套其它交互控件。"}
- {"name":"tabs[].panel","type":"ReactNode | undefined","default":"undefined","notes":"undefined不生成panel和aria-controls；null仍生成空panel容器。仅激活项渲染内容，非激活项容器hidden且内容为null。"}
- {"name":"tabs[].disabled","type":"boolean","default":"未传时按false","notes":"原生disabled、aria-disabled、tabIndex=-1，键盘跳过。"}
- {"name":"value","type":"string | number | undefined","default":"undefined","notes":"存在即受控；不可用值不会自动选中第一项，仅保留首个启用项的键盘入口。"}
- {"name":"defaultValue","type":"string | number | undefined","default":"首个启用项value（defaultValue为null/undefined时）","notes":"只初始化inner；初始化值不可用时显示回退到首个启用项。"}
- {"name":"onChange","type":"(value: string | number) => void","default":"undefined","notes":"每次有效pick调用；只传value，不传DOM event。点击当前项也可能再次调用，不保证仅在值变化时通知。"}
- {"name":"aria-label","type":"string | undefined","default":"标签页","notes":"仅用于tablist；aria-labelledby truthy时被抑制。"}
- {"name":"aria-labelledby","type":"string | undefined","default":"undefined","notes":"仅用于tablist；truthy时优先于aria-label，调用方负责ID存在。"}
- {"name":"原生属性透传边界","type":"不支持...rest","default":"未定义属性被忽略","notes":"className/style/id/ref/onKeyDown/orientation/activationMode/children不会透传。每项也没有自定义button事件或属性透传。"}

### 事件签名

- {"name":"onChange","signature":"(value: string | number) => void","notes":"点击启用项及ArrowLeft/Right/Home/End自动pick调用；受控时先请求，父级value未变则选中面板不变。没有DOM event参数。"}
- {"name":"键盘导航（内部）","signature":"原生button keydown，固定horizontal自动激活","notes":"Left/Right循环启用项、Home/End到首尾，聚焦后pick；忽略defaultPrevented及alt/ctrl/meta组合，不单独忽略shift。不处理Up/Down/Tab；空或全禁用无操作。"}

### 状态契约

- value !== undefined使用父级value；否则inner。pick总会写inner，但受控可见状态仍使用value。
- disabled项不可选；空数组或全部禁用没有选中panel，也没有可Tab的tab。
- 受控value不可用时所有aria-selected=false，但首个启用tab为tabIndex=0；不得把此状态说成自动提交第一项。
- 非受控当前值被删除/禁用时显示首个启用项作为回退，不触发onChange，也不清除保存的inner；旧项恢复后可能恢复原选择。
- panel容器的ID稳定并双向关联；未激活内容被卸载，不能承诺保留子组件局部状态或滚动位置。
- tablist只支持horizontal，ARIA名称默认标签页，可由调用方具体化；无路由同步或焦点恢复到页面其它区域的机制。
- 当前tab文字采用body-lg；tablist使用surface-alt分段容器，选中项使用surface、accent下划线及shadow-card，状态即时显示，无Motion覆盖。

### 组合约束

- 内容由tabs[].panel提供而非children/Tabs.Item；需要跨切换保留的状态提升到父级。
- 父级可用外部Button控制value，参照TabsControlled真实示例。
- Tabs无className/style入口，布局用宿主容器；CSS vertical补充类不等于纵向ARIA/键盘能力。

### 设计令牌

- {"name":"--winery-layout-base-unit","usage":"间距、padding与tab最小高度"}
- {"name":"--winery-font-body","usage":"root与tab button字体"}
- {"name":"--winery-surface-alt","usage":"tablist背景"}
- {"name":"--winery-border","usage":"分段容器与选中项边界"}
- {"name":"--winery-radius-card","usage":"tablist圆角"}
- {"name":"--winery-radius-control","usage":"tab按钮圆角"}
- {"name":"--winery-text-body-lg-size","usage":"tab字号"}
- {"name":"--winery-text-label-weight","usage":"tab字重"}
- {"name":"--winery-text-body-lg-line-height","usage":"tab行高"}
- {"name":"--winery-text","usage":"普通tab/panel文字"}
- {"name":"--winery-surface","usage":"选中/hover背景"}
- {"name":"--winery-text-muted","usage":"disabled文字"}
- {"name":"--winery-focus","usage":"独立键盘轮廓"}
- {"name":"--winery-accent","usage":"选中项文字与下边线"}
- {"name":"--winery-shadow-card","usage":"选中项轻阴影"}
- {"name":"--winery-text-body-size","usage":"panel字号"}
- {"name":"--winery-text-body-line-height","usage":"panel行高"}
- {"name":"--winery-text-caption-size","usage":"CSS补充small类引用；当前tokens未定义且无公开size prop","definedInReviewedTokens":false}

### 允许定制

- 用tabs[].label/panel表达内容与tabs[].disabled表达资格；选中值保持稳定，业务状态存于父级。
- 允许宿主作用域已定义tokens定制；Tabs没有className/style透传，外层布局由调用方包装。
- 需要纵向布局或保活面板时应先扩展实现与键盘/ARIA测试，不能只加现有CSS补充类就声称支持。

### 禁止做法

- 不虚构Tabs.Item、items prop、activeKey、orientation、keepAlive、closable或renderPanel API。
- 不使用重复/不稳定value、对象value或交互元素嵌套在tab按钮中。
- 不覆盖hidden来显示所有panel，不把当前未选面板内容当作已挂载保活。
- 不将onChange当作(event)处理；不要假定点击当前tab不会重复通知或删除项会自动回调。

### 跨平台及环境适配

- 仅React Web原生button/tabpanel；ID由useId与value类型/字符串编码生成，SSR需要一致树及标识。
- 未实现RTL方向反转、竖向键盘模式或移动端拖动；不能从CSS类名推断这些交互已支持。
- 移动可用空间、长label换行、浏览器原生Tab遍历和读屏需宿主另行验证。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/react/tabs.jsx:1-81",
      "components/css/tabs.css:1-72",
      "showcase/src/core-examples.jsx:230-280"
    ]
  },
  "handwrittenExamples": {
    "status": "existing-handwritten-evidence-reviewed-not-rerun",
    "testFiles": [
      "tests/tabs.test.jsx",
      "tests/core-docs.test.jsx",
      "tests/core-recipes.test.js"
    ],
    "logs": [
      "research/validation/cycle2/tests-final.log",
      "research/validation/cycle2/build-final.log"
    ],
    "scope": "既有6项Tabs测试含禁用跳过、唯一ID、重排、受控请求、无panel、不可用value；手写示例业务切换与复制链路另有测试。"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "scope": "未生成新的导航/面板页面并验证"
  },
  "gaps": [
    "本轮没有运行真实浏览器键盘、读屏、SSR/RTL/全部视口。",
    "既有测试日志不是新生成的面板生命周期/网络加载策略证明。"
  ],
  "deviceEnvironment": {
    "status": "not-run-in-contract-review",
    "notes": "本轮未执行浏览器、设备尺寸、辅助技术或Flutter验收；不沿用其它轮次通过作为AI生成执行证据。"
  }
}
```
