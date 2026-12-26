# WineryUI vue-core AI契约

从 contracts/vue-core.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-button"></a>
## Button

稳定ID：`component.button`

源码：[components/vue/button.vue](./source/components/vue/button.vue.txt)、[components/css/button.css](./source/components/css/button.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/vue/examples/ButtonAction.vue](./source/showcase/src/vue/examples/ButtonAction.vue.txt)、[showcase/src/vue/examples/ButtonVariants.vue](./source/showcase/src/vue/examples/ButtonVariants.vue.txt)、[showcase/src/vue/examples/ButtonForm.vue](./source/showcase/src/vue/examples/ButtonForm.vue.txt)、[showcase/src/main-vue.js](./source/showcase/src/main-vue.js.txt)、[showcase/src/vue/core-catalog.js](./source/showcase/src/vue/core-catalog.js.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[package.json](./source/package.json.txt)、[showcase/src/vue/App.vue](./source/showcase/src/vue/App.vue.txt)、[showcase/src/vue/SourceExample.vue](./source/showcase/src/vue/SourceExample.vue.txt)、[showcase/src/vue/LegacyExamples.vue](./source/showcase/src/vue/LegacyExamples.vue.txt)、[showcase/src/vue/vue-docs.css](./source/showcase/src/vue/vue-docs.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)

### 何时选用

- 需要执行一个明确的本地操作、提交或重置表单，并保留原生 button 键盘语义
- 需要 solid 主操作与 outline 次操作，以及真正不可激活的 disabled 状态

### 何时不用

- 跨页面或下载导航应使用真实链接，不把 Button 的 href 当作导航 API
- 异步操作需要 loading、防重入或错误重试时，不能假定组件已内建这些业务状态

### 所需上下文

- Vue 3 SFC 编译环境；当前仓库使用 vue 3.5.47 与 @vitejs/plugin-vue 5.2.4
- 入口加载 tokens/dist/wineryui.css，并在祖先设置 data-winery-theme=editorial 或 dark-console；组件不会自动加载令牌、切换主题或写存储
- CSS 是全局 .wui-* 配方，不使用 CSS 框架；提供可见动作文字，纯图标按钮必须有 ariaLabel
- 示例可独立作为 SFC 编译；若要复现 core-demo-stack/core-demo-row 展示布局，额外加载现有 core-docs.css
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"path":"components/vue/button.vue","syntax":"import WuiButton from '../../../../components/vue/button.vue';","relativeTo":"showcase/src/vue/examples","kind":"default SFC"}
- {"path":"tokens/dist/wineryui.css","syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","kind":"入口样式"}
- {"path":"showcase/src/core-docs.css","syntax":"import '../../core-docs.css';","relativeTo":"showcase/src/vue/examples","kind":"可选示例布局样式"}

### 依赖

- {"name":"vue","versionInRepository":"3.5.47","purpose":"SFC props/emits/template","source":"package.json"}
- {"path":"components/css/button.css","loading":"组件内部自动 import"}
- {"path":"tokens/dist/wineryui.css","loading":"调用方入口负责"}

### 同源最小示例与状态例

- {"path":"showcase/src/vue/examples/ButtonAction.vue","format":"SFC","exportName":"default","minimum":true,"purpose":"点击计数；手写现有可编译示例"}
- {"path":"showcase/src/vue/examples/ButtonVariants.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"solid/outline/disabled"}
- {"path":"showcase/src/vue/examples/ButtonForm.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"默认普通按钮与显式 submit"}

### 属性与默认值

- {"name":"variant","type":"'solid' | 'outline'","default":"solid","notes":"运行时 validator 只校验，不将任意非法值自动转为合法视觉变体；nullish 类名回退 solid。"}
- {"name":"type","type":"string；使用原生 'button' | 'submit' | 'reset'","default":"button","notes":"显式绑定到原生 button.type；组件不负责表单业务。"}
- {"name":"disabled","type":"boolean","default":false,"notes":"绑定原生 disabled 和 aria-disabled；handleClick 中再次检查，不仅是视觉类。"}
- {"name":"ariaLabel","type":"string","default":"undefined","notes":"模板可传 aria-label；绑定到按钮 aria-label。"}
- {"name":"$attrs","type":"剩余原生 button 属性和未声明事件","default":"{}","notes":"inheritAttrs=false，显式透传到同一个 <button>。class/style 合并到按钮；id/name/form/title/data-* 等可用。type/disabled/aria-disabled/aria-label 由显式绑定拥有，不应试图用 attrs 改写。不是 href、as、size 或 loading 组件 API。"}

### 事件签名

- {"name":"click","signature":"(event: MouseEvent) => void","notes":"组件 emit 的原生 click 事件；浏览器也可能提供 MouseEvent 子类 PointerEvent。仅 disabled=false 时发出。处理函数同步执行一次，不内建 debounce/async 等待或业务重试。"}
- {"name":"未声明原生事件，例如 keydown/focus/blur","signature":"相应原生 Event","notes":"$attrs 绑定到 button；不能将 Button @click 与外层 form @submit 混为同一个事件。"}

### 插槽

- {"name":"default","scope":"无 slot props","notes":"渲染为按钮内容。禁止嵌入另一按钮、链接或输入控件等交互后代。"}

### 状态契约

- 按钮不维护业务值；状态和网络副作用属于调用方。
- 默认 type=button 不隐式提交；只有显式 submit 或 reset 使用原生表单行为。
- Tab/Enter/Space 来自原生按钮；disabled 排除原生激活。busy 并非 disabled，异步业务应由调用方同步锁定重复提交并在失败后恢复。
- 主按钮使用accent/contrast，hover为即时brightness(0.93)；outline使用surface与strong边界，hover切surface-alt/accent边界。CSS transition:none，无颜色淡入。

### 组合约束

- 置于原生 form 内，提交处理放在 form @submit.prevent；参考 ButtonForm.vue，普通按钮与提交按钮职责分开。
- 可放入 Modal 的 #footer；确认按钮由外层业务改变 Modal.open，而不是期待 Modal 自动保存。
- 图标内容可配文字或 ariaLabel，但没有专用 icon/loading 插槽。

### 设计令牌

- --winery-layout-base-unit
- --winery-font-body
- --winery-text-body-lg-size
- --winery-text-label-weight
- --winery-text-body-lg-line-height
- --wui-btn-pad-y
- --wui-btn-pad-x
- --winery-radius-control
- --winery-accent
- --winery-accent-contrast
- --winery-surface
- --winery-text
- --winery-border-strong
- --winery-surface-alt
- --winery-focus

### 允许定制

- 使用 variant、原生 attrs 和附加 class/style；不替换 .wui-btn 基础类或移除 :focus-visible。
- 优先在受限祖先上调整已有令牌；当前两个主题 base-unit=8px，默认 min-width/min-height=5.5倍即44px。
- CSS 存在 --wui-btn-pad-x/--wui-btn-pad-y 局部变量，可局部调整留白但不得取消可达尺寸。圆角使用 --winery-radius-control，当前两个主题均为8px。
- .wui-btn--large/--small/--block 是已有 CSS 类，不是 size/block props；.wui-btn--disabled 仅视觉，不能代替 disabled 属性。

### 禁止做法

- 虚构从 wineryui npm 包导入或虚构 loading、size、as、href props
- 只加禁用类却仍允许原生按钮点击
- 为主题切换给全局所有元素增加 transition，覆盖配方反馈或造成反色中间态低对比
- 以示例点击计数证明真实发布、保存或远端请求已执行

### 跨平台及环境适配

- 迁移目录时按实际文件位置调整 SFC 相对 imports，同时保留 components/css 与 tokens 依赖。
- 将 JSX onClick/children 改为 @click/default slot；不要照抄 JSX 属性表达式到 Vue 模板。
- 窄屏操作组在调用方容器换行；375/768/1440及减少动态现场尚未形成通过证据。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/button.vue:defineProps/handleClick/template",
      "components/css/button.css:.wui-btn"
    ],
    "hashBinding": "sourceFiles 对应 reviewedSourceHashes"
  },
  "handwrittenExamples": {
    "status": "passed-existing-evidence",
    "testFiles": [
      "tests/vue-docs.test.js"
    ],
    "evidence": "research/validation/cycle2/tests-final.log",
    "fullSuite": {
      "files": 15,
      "tests": 144,
      "exitCode": 0
    },
    "buildEvidence": "research/validation/cycle2/build-final.log",
    "build": {
      "modules": 635,
      "pages": 10,
      "exitCode": 0
    },
    "scope": "既有手写SFC编译、按钮状态/表单及源码复制；本契约轮未重跑产品"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "notes": "本轮只生成契约，未生成或执行新的AI组合页面；现有手写示例通过不能替代AI生成验收。"
  },
  "deviceEnvironment": {
    "status": "partial",
    "confirmed": [
      {
        "viewport": "1280x960",
        "scope": "Vue真实SFC源码复制",
        "origin": "集成方本轮交接；非本代理重新操作",
        "evidence": "research/validation/cycle2/vue-button-code-light.png"
      }
    ],
    "notVerified": [
      "按钮全部状态的独立设备矩阵",
      "375px",
      "768px",
      "1440px",
      "减少动态现场",
      "真实触屏/屏幕阅读器/跨浏览器"
    ]
  }
}
```

<a id="component-text-field"></a>
## TextField

稳定ID：`component.text-field`

源码：[components/vue/text-field.vue](./source/components/vue/text-field.vue.txt)、[components/css/text-field.css](./source/components/css/text-field.css.txt)、[components/vue/button.vue](./source/components/vue/button.vue.txt)、[components/css/button.css](./source/components/css/button.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/vue/examples/TextFieldEdit.vue](./source/showcase/src/vue/examples/TextFieldEdit.vue.txt)、[showcase/src/vue/examples/TextFieldValidation.vue](./source/showcase/src/vue/examples/TextFieldValidation.vue.txt)、[showcase/src/vue/examples/TextFieldStates.vue](./source/showcase/src/vue/examples/TextFieldStates.vue.txt)、[showcase/src/main-vue.js](./source/showcase/src/main-vue.js.txt)、[showcase/src/vue/core-catalog.js](./source/showcase/src/vue/core-catalog.js.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[package.json](./source/package.json.txt)、[showcase/src/vue/App.vue](./source/showcase/src/vue/App.vue.txt)、[showcase/src/vue/SourceExample.vue](./source/showcase/src/vue/SourceExample.vue.txt)、[showcase/src/vue/LegacyExamples.vue](./source/showcase/src/vue/LegacyExamples.vue.txt)、[showcase/src/vue/vue-docs.css](./source/showcase/src/vue/vue-docs.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)

### 何时选用

- 需要单行原生输入、稳定可见标签、提示与错误描述
- 需要调用方用 :value + @input 同步预览，或使用原生默认值/只读/禁用状态

### 何时不用

- 多行内容应使用独立 Textarea，不能假设 TextField 存在 multiline prop
- 需要表单校验引擎、格式化、异步查重、自动提交时，不能把 hint/error 当成已执行验证

### 所需上下文

- Vue 3.5的 useId；当前仓库 vue 3.5.47。标签关联ID必须唯一，显式id优先。
- 入口加载 tokens/dist/wineryui.css 并设置有效 data-winery-theme；TextField只自动引入自己的CSS。
- 调用方决定 value、校验时机与 error；缺省组件不拥有输入业务值。
- 复制现有SFC只需调整真实相对路径；示例布局类在 showcase/src/core-docs.css，不是组件本体内置布局。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"path":"components/vue/text-field.vue","syntax":"import WuiTextField from '../../../../components/vue/text-field.vue';","relativeTo":"showcase/src/vue/examples","kind":"default SFC"}
- {"path":"tokens/dist/wineryui.css","syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","kind":"入口样式"}
- {"path":"components/vue/button.vue","syntax":"import WuiButton from '../../../../components/vue/button.vue';","relativeTo":"showcase/src/vue/examples","kind":"仅校验示例依赖"}

### 依赖

- {"name":"vue","versionInRepository":"3.5.47","apis":["computed","ref","useAttrs","useId"]}
- {"path":"components/css/text-field.css","loading":"组件自动 import"}
- {"path":"tokens/dist/wineryui.css","loading":"入口负责"}
- {"id":"component.button","path":"components/vue/button.vue","scope":"TextFieldValidation.vue的提交按钮，不是TextField本体依赖"}

### 同源最小示例与状态例

- {"path":"showcase/src/vue/examples/TextFieldEdit.vue","format":"SFC","exportName":"default","minimum":true,"purpose":"受控字符串输入与预览"}
- {"path":"showcase/src/vue/examples/TextFieldValidation.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"required、hint/error切换和调用方校验"}
- {"path":"showcase/src/vue/examples/TextFieldStates.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"readonly/disabled/defaultValue"}

### 属性与默认值

- {"name":"label","type":"string","default":"undefined","notes":"truthy时渲染label并用for关联输入；缺省时调用方需为input提供可访问名称。"}
- {"name":"hint","type":"string","default":"undefined","notes":"error为假且hint为真时显示；描述ID为inputId-hint。"}
- {"name":"error","type":"string","default":"undefined","notes":"truthy时优先于hint，生成inputId-error、aria-invalid=true及错误配方；空字符串不进入错误态。不会自行运行校验。"}
- {"name":"id","type":"string","default":"undefined → 'wui-field-' + useId()","notes":"使用nullish回退；不要提供空字符串或重复ID。"}
- {"name":"required","type":"boolean","default":false,"notes":"同时绑定原生required及true时aria-required。"}
- {"name":"disabled","type":"boolean","default":false,"notes":"绑定原生disabled/aria-disabled与wrapper禁用类；disabled时不显示focused类。"}
- {"name":"value/defaultValue/readonly/type/name/form/placeholder/autocomplete/maxLength等","type":"原生input属性；并非额外defineProps","default":"调用方省略后遵循原生input默认","notes":"由$attrs绑定到内部<input>；:value + @input可由调用方控制。没有modelValue或update:modelValue。"}
- {"name":"$attrs，包括class/style/aria-describedby/aria-invalid","type":"剩余input属性/原生监听器","default":"{}","notes":"inheritAttrs=false；目标是<input>，不是外层.wui-text-field。class与基础input类合并。外部aria-describedby按空格拆分去重，再合并当前hint/error ID。error真时aria-invalid强制true，否则保留外部值；id/required/disabled/aria-required/aria-disabled由显式绑定拥有。"}

### 事件签名

- {"name":"input","signature":"(event: Event | InputEvent) => void","notes":"不是组件emit；通过$attrs直接监听原生input，读取event.target.value字符串。"}
- {"name":"focus","signature":"(event: FocusEvent) => void","notes":"组件更新focused=true后重新emit同一个原生事件。"}
- {"name":"blur","signature":"(event: FocusEvent) => void","notes":"组件更新focused=false后重新emit同一个原生事件。"}
- {"name":"change/keydown等未声明事件","signature":"相应原生Event","notes":"透传到input；不是接收字符串值的自定义change API。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 内部只维护focused，不维护输入业务value；Vue父层v-model默认协议不适用。
- 每次渲染重新合并useAttrs的aria-describedby，避免attrs变更但computed不更新；切换error/hint时描述关系同步。
- required只启用原生约束；TextFieldValidation.vue使用form novalidate和调用方computed error演示自定义检查，不应推断所有表单均已校验。
- readonly保留选择和聚焦，disabled禁止原生编辑且不参与有效约束；不把二者当作等价的灰色视觉态。
- 错误输入仍保留独立的focus-visible轮廓；不要用颜色变化替代焦点标记。

### 组合约束

- 可放入Modal默认插槽；ID由每个实例独立生成，参考ModalForm.vue。
- 将验证结果转成error字符串；同时保留公开标签，不以placeholder替代名称。
- 如需改变整个字段宽度或外层间距，用调用方wrapper或作用域选择器；传class只落在input，不能假设它替换wrapper。

### 设计令牌

- --winery-layout-base-unit
- --winery-font-body
- --winery-text-body-lg-size
- --winery-text-label-weight
- --winery-text-body-lg-line-height
- --winery-text
- --winery-surface
- --winery-border-strong
- --winery-radius-input
- --winery-text-muted
- --winery-focus
- --winery-danger
- --winery-text-body-size
- --winery-text-body-line-height
- --winery-text-caption-size
- --winery-success

### 允许定制

- 优先已有语义令牌和父容器布局；默认输入使用surface背景、border-strong全边框及radius-input，不使用装饰border作为必要边界。
- 当前令牌base-unit=8px，input最小44px；文本为body-lg，提示/错误为body。
- --winery-text-caption-size在当前tokens文件未定义，只被附加.small规则引用；不要据此生成已保证可用的size='small' API。success附加类也不是状态prop。
- 输入边界即时切换，transition:none；placeholder为text-muted、opacity:1，不叠加透明度。

### 禁止做法

- 虚构v-model、modelValue、@update:modelValue或自动校验能力
- 将@input当成直接字符串参数，或把class/style当成wrapper透传
- 写死重复id、覆盖关联描述、移除focus-visible
- 修改视觉错误类但不提供error/aria-invalid/错误文本
- 把未定义caption令牌或未验证的小尺寸类当作完整适配能力

### 跨平台及环境适配

- 将React onChange(e.target.value)明确换为Vue :value和@input(e.target.value)，保留原生name/type/form等真实属性。
- 原生事件可能处于输入法组合阶段；组件没有组合输入去抖/提交策略，业务需要时在调用方处理。
- 窄屏、长标签、缩放和减少动态现场需另行实测；375/768/1440本轮未形成通过结论。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/text-field.vue:describedBy/handleFocus/handleBlur/template",
      "components/css/text-field.css"
    ],
    "hashBinding": "sourceFiles → reviewedSourceHashes"
  },
  "handwrittenExamples": {
    "status": "passed-existing-evidence",
    "testFiles": [
      "tests/vue-docs.test.js",
      "tests/core-controls.test.jsx"
    ],
    "evidence": "research/validation/cycle2/tests-final.log",
    "fullSuite": {
      "files": 15,
      "tests": 144,
      "exitCode": 0
    },
    "buildEvidence": "research/validation/cycle2/build-final.log",
    "build": {
      "modules": 635,
      "pages": 10,
      "exitCode": 0
    },
    "scope": "既有SFC输入/描述关联/只读禁用/原生属性回归；非新生成页面"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "notes": "本轮没有执行AI生成的调用方组合或新SFC。"
  },
  "deviceEnvironment": {
    "status": "not-verified-for-this-component",
    "notes": "当前1280x960交接确认范围是Vue Modal/Tabs/源码复制，不外推为TextField全部设备行为已通过。",
    "notVerified": [
      "375px",
      "768px",
      "1440px",
      "减少动态现场",
      "输入法/屏幕阅读器/跨浏览器"
    ]
  }
}
```

<a id="component-switch"></a>
## Switch

稳定ID：`component.switch`

源码：[components/vue/switch.vue](./source/components/vue/switch.vue.txt)、[components/css/switch.css](./source/components/css/switch.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/vue/examples/SwitchControlled.vue](./source/showcase/src/vue/examples/SwitchControlled.vue.txt)、[showcase/src/vue/examples/SwitchUncontrolled.vue](./source/showcase/src/vue/examples/SwitchUncontrolled.vue.txt)、[showcase/src/vue/examples/SwitchDisabled.vue](./source/showcase/src/vue/examples/SwitchDisabled.vue.txt)、[showcase/src/main-vue.js](./source/showcase/src/main-vue.js.txt)、[showcase/src/vue/core-catalog.js](./source/showcase/src/vue/core-catalog.js.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[package.json](./source/package.json.txt)、[showcase/src/vue/App.vue](./source/showcase/src/vue/App.vue.txt)、[showcase/src/vue/SourceExample.vue](./source/showcase/src/vue/SourceExample.vue.txt)、[showcase/src/vue/LegacyExamples.vue](./source/showcase/src/vue/LegacyExamples.vue.txt)、[showcase/src/vue/vue-docs.css](./source/showcase/src/vue/vue-docs.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)

### 何时选用

- 一个有明确标签、即时生效的二态设置
- 需要Vue v-model受控值，或非受控初值和原生表单reset行为

### 何时不用

- 多选清单或必须统一提交的选择组通常应采用Checkbox，而非暗示立即生效的开关
- 三态/indeterminate、异步保存/失败回滚、滑动手势或loading并非本组件内建能力

### 所需上下文

- Vue SFC环境，当前vue 3.5.47；浏览器需具备queueMicrotask、原生form/reset和Document事件监听。
- 入口加载tokens并设置有效主题；组件内部自动引入switch.css，不依赖Motion。
- 提供label或经$attrs传入input的aria-label/aria-labelledby，保持可访问名称。
- 外部form关联通过真实form='id'；校验reset结果需等待原生默认动作、microtask及Vue提交，不能只在form.reset()返回时读取DOM。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"path":"components/vue/switch.vue","syntax":"import WuiSwitch from '../../../../components/vue/switch.vue';","relativeTo":"showcase/src/vue/examples","kind":"default SFC"}
- {"path":"tokens/dist/wineryui.css","syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","kind":"入口样式"}

### 依赖

- {"name":"vue","versionInRepository":"3.5.47","apis":["computed","ref","onMounted","onBeforeUnmount"]}
- {"path":"components/css/switch.css","loading":"组件自动 import"}
- {"path":"tokens/dist/wineryui.css","loading":"入口负责"}
- {"name":"原生checkbox/form/reset/queueMicrotask","scope":"浏览器运行时；不是附加npm依赖"}

### 同源最小示例与状态例

- {"path":"showcase/src/vue/examples/SwitchControlled.vue","format":"SFC","exportName":"default","minimum":true,"purpose":"v-model布尔值"}
- {"path":"showcase/src/vue/examples/SwitchUncontrolled.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"defaultChecked与原生change"}
- {"path":"showcase/src/vue/examples/SwitchDisabled.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"受控开/关的disabled状态"}

### 属性与默认值

- {"name":"modelValue","type":"boolean","default":"undefined","notes":"只要不是undefined即为最高优先级受控值；false也优先于checked。v-model使用该prop。"}
- {"name":"checked","type":"boolean","default":"undefined","notes":"modelValue为undefined时的受控兼容值；两者都undefined才使用inner。"}
- {"name":"defaultChecked","type":"boolean","default":false,"notes":"setup时捕获为initialChecked，之后属性变更不改挂载初值，也不作为后续reset新目标。"}
- {"name":"label","type":"string","default":"undefined","notes":"渲染于包裹input的label内；没有label内容slot。"}
- {"name":"id","type":"string","default":"undefined","notes":"透传到input；组件不自动生成Switch id，嵌套label仍建立名称关系。"}
- {"name":"required","type":"boolean","default":false,"notes":"原生required与aria-required；不是独立错误消息或业务验证。"}
- {"name":"disabled","type":"boolean","default":false,"notes":"原生disabled、aria-disabled、wrapper类及事件分支共同约束。"}
- {"name":"$attrs，例如name/value/form/class/style/aria-label","type":"剩余原生input属性与未声明监听器","default":"{}","notes":"inheritAttrs=false，目标为内部隐藏视觉但可聚焦的<input>，不是外层label或track。type=checkbox、role=switch、checked、id、required、disabled及对应ARIA显式拥有。name/value用于原生表单序列化；没有传value时遵循checkbox原生默认值。"}

### 事件签名

- {"name":"update:modelValue","signature":"(next: boolean) => void","notes":"非disabled的原生change先发出该布尔通知；即使使用checked或非受控模式也会发出。不是Event。"}
- {"name":"change","signature":"(event: Event) => void","notes":"随后emit同一原生change事件；在回调同步读取event.target.checked可得拟提交布尔值。处理尾部会将DOM checked重新设为权威isOn，延迟读取原Event.target不保证仍是拟提交值。"}
- {"name":"reset","signature":"不发出组件reset/change/update:modelValue事件","notes":"内部仅监听ownerDocument上的原生form reset以校正状态；调用方若需要业务反馈应自己监听form，不制造change来假装用户操作。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 优先级：modelValue !== undefined → modelValue；否则checked !== undefined → checked；否则inner（初始为!!defaultChecked）。不要传null或字符串伪装布尔值。
- 原生change非禁用时：读取event.target.checked；非受控提交inner；emit布尔update:modelValue；emit原生change；最后将DOM checked置为isOn。受控父级未接受新值时，视觉仍保持父级值。
- disabled分支恢复DOM checked为isOn后返回，不发送这两个事件；原生禁用还阻止用户激活。
- mounted捕获该input，并在ownerDocument捕获阶段监听reset；先比较element.form与event.target，再在microtask中重查存活、取消状态、input身份及最新form归属。
- 未取消且归属正确的reset：非受控inner恢复挂载initialChecked；受控保留最新父级props；DOM checked置为isOn，不发出change或update:modelValue。
- 任意reset监听器调用preventDefault时保留当前状态；外部form属性和运行期form-owner变化按当前element.form判断；无关form的reset无效。
- 卸载解除监听并使排队microtask失效。defaultChecked后续变化不是重新初始化机制，动态切换受控模式不应作为常规业务协议。
- 位置由原生:checked + CSS translateX(18px)驱动。轨道与旋钮即时换色，只有位置反馈过渡；减少动态CSS取消过渡。

### 组合约束

- v-model用于直接提交boolean，参考SwitchControlled.vue；不要将其参数写成event.target.checked。
- checked模式需@change或@update:modelValue显式更新父级；非受控使用defaultChecked并可同步记录change快照。
- 可位于原生form内或通过form属性关联外部表单；reset不属于示例业务统计事件。
- input/track必须保持CSS相邻结构，不能用额外包装切断:checked + .wui-switch__track。

### 设计令牌

- --winery-layout-base-unit
- --winery-font-body
- --winery-border-strong
- --winery-surface-alt
- --winery-text-secondary
- --winery-motion-feedback-duration
- --winery-motion-feedback-easing
- --winery-accent
- --winery-accent-contrast
- --winery-focus
- --winery-text-body-lg-size
- --winery-text-label-weight
- --winery-text-body-lg-line-height
- --winery-text

### 允许定制

- 调整已有主题语义令牌，不叠加Motion transform或强制checked视觉。
- 当前base-unit=8px，label最小44px；track固定44×26px，knob为固定18px圆形、位移18px。任意改变base-unit需重新核验knob/track几何，不能声称全尺寸自动适配。
- class/style透传input；CSS里.wui-switch--large/--small/--label-left属于wrapper类，直接传class不会把它放到label上，不应作为已支持size/labelPosition props宣传。
- 不隐藏焦点轮廓或将input设display:none；当前视觉裁剪仍保留原生键盘控件。

### 禁止做法

- 颠倒modelValue和checked优先级
- 把Boolean更新通知当原生Event，或异步读取被归一化后的Event.target作为用户拟提交值
- 监听defaultChecked变化重置当前值或把新defaultChecked写成reset目标
- 取消reset后仍更新状态，或reset时人工emit change/update:modelValue
- 改写共享Switch以满足调用方示例；本契约只描述现有实现
- 以视觉轨道点击模拟替换可聚焦checkbox语义

### 跨平台及环境适配

- 从React迁移时，checked/onChange对应Vue :checked/@change；v-model是Vue额外明确协议，不是所有组件通用规则。
- 业务若在form.reset后读取状态，应等待microtask和nextTick；不要把同步返回时的短暂DOM状态当最终结果。
- 375/768/1440、触屏、减少动态现场与跨浏览器form-owner行为仍需设备验收；自动化通过不替代这些场景。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/switch.vue:initialChecked/controlled/isOn/handleChange/handleReset",
      "components/css/switch.css::checked/:focus-visible"
    ],
    "hashBinding": "sourceFiles → reviewedSourceHashes"
  },
  "handwrittenExamples": {
    "status": "passed-existing-evidence",
    "testFiles": [
      "tests/vue-docs.test.js",
      "tests/core-controls.test.jsx"
    ],
    "evidence": "research/validation/cycle2/tests-final.log",
    "relevantEvidence": "日志包含Vue reset false/true、checked/modelValue受控、取消reset、动态form归属；core-controls共35测试不是35个Vue测试",
    "fullSuite": {
      "files": 15,
      "tests": 144,
      "exitCode": 0
    },
    "buildEvidence": "research/validation/cycle2/build-final.log",
    "build": {
      "modules": 635,
      "pages": 10,
      "exitCode": 0
    }
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "notes": "未生成新reset演示或AI调用方组合；只引用三个现有SFC和既有reset回归。"
  },
  "deviceEnvironment": {
    "status": "not-verified-for-this-component",
    "notVerified": [
      "375px",
      "768px",
      "1440px",
      "减少动态现场",
      "真实设备reset/外部form/辅助技术矩阵"
    ],
    "notes": "1280x960交接的Modal/Tabs/复制现场结果不外推为Switch全部设备reset已通过。"
  }
}
```

<a id="component-modal"></a>
## Modal

稳定ID：`component.modal`

源码：[components/vue/modal.vue](./source/components/vue/modal.vue.txt)、[components/css/modal.css](./source/components/css/modal.css.txt)、[components/vue/button.vue](./source/components/vue/button.vue.txt)、[components/css/button.css](./source/components/css/button.css.txt)、[components/vue/text-field.vue](./source/components/vue/text-field.vue.txt)、[components/css/text-field.css](./source/components/css/text-field.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/vue/examples/ModalConfirm.vue](./source/showcase/src/vue/examples/ModalConfirm.vue.txt)、[showcase/src/vue/examples/ModalForm.vue](./source/showcase/src/vue/examples/ModalForm.vue.txt)、[showcase/src/vue/examples/ModalInfo.vue](./source/showcase/src/vue/examples/ModalInfo.vue.txt)、[showcase/src/main-vue.js](./source/showcase/src/main-vue.js.txt)、[showcase/src/vue/core-catalog.js](./source/showcase/src/vue/core-catalog.js.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[package.json](./source/package.json.txt)、[showcase/src/vue/App.vue](./source/showcase/src/vue/App.vue.txt)、[showcase/src/vue/SourceExample.vue](./source/showcase/src/vue/SourceExample.vue.txt)、[showcase/src/vue/LegacyExamples.vue](./source/showcase/src/vue/LegacyExamples.vue.txt)、[showcase/src/vue/vue-docs.css](./source/showcase/src/vue/vue-docs.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)

### 何时选用

- 确实需要中断当前流程的确认、简短说明或编辑；必须提供清楚标题与返回路径
- 需要由父级open控制显示，同时约束焦点并通过无参dismiss请求关闭

### 何时不用

- 页面初始加载就展示无关确认/假成功，或把长篇主体内容永久放入弹窗
- 需要已内建Teleport、body滚动锁、背景inert、拖动、全屏尺寸API或远端提交时，本组件不提供这些能力

### 所需上下文

- Vue 3.5 useId/nextTick及浏览器Document、getComputedStyle和focus能力。
- 入口加载tokens和有效主题，组件自动引入modal.css；避免放在transform/overflow形成裁剪或固定定位包含块的祖先内，因为没有Teleport。
- 父级拥有open并响应@dismiss；触发按钮应仍在DOM且可用，以便条件性恢复焦点。
- 交互式底部操作用#footer插槽，不把ReactNode/VNode对象传给footer prop。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"path":"components/vue/modal.vue","syntax":"import WuiModal from '../../../../components/vue/modal.vue';","relativeTo":"showcase/src/vue/examples","kind":"default SFC"}
- {"path":"components/vue/button.vue","syntax":"import WuiButton from '../../../../components/vue/button.vue';","relativeTo":"showcase/src/vue/examples","kind":"现有触发器/底部操作示例依赖"}
- {"path":"components/vue/text-field.vue","syntax":"import WuiTextField from '../../../../components/vue/text-field.vue';","relativeTo":"showcase/src/vue/examples","kind":"仅ModalForm示例依赖"}
- {"path":"tokens/dist/wineryui.css","syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","kind":"入口样式"}

### 依赖

- {"name":"vue","versionInRepository":"3.5.47","apis":["ref","watch","onBeforeUnmount","nextTick","useId"]}
- {"path":"components/css/modal.css","loading":"组件自动 import"}
- {"path":"tokens/dist/wineryui.css","loading":"入口负责"}
- {"id":"component.button","path":"components/vue/button.vue","scope":"现有示例触发器/底部按钮；不是Modal内部关闭按钮依赖"}
- {"id":"component.text-field","path":"components/vue/text-field.vue","scope":"仅ModalForm.vue"}

### 同源最小示例与状态例

- {"path":"showcase/src/vue/examples/ModalInfo.vue","format":"SFC","exportName":"default","minimum":true,"purpose":"最小open/@dismiss/default slot，无footer"}
- {"path":"showcase/src/vue/examples/ModalConfirm.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"真实#footer与确认结果"}
- {"path":"showcase/src/vue/examples/ModalForm.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"对话框内输入、关闭后保留父级数据"}

### 属性与默认值

- {"name":"open","type":"boolean","default":false,"notes":"v-if控制挂载，无内部open状态；调用方必须接受dismiss并改变值。"}
- {"name":"title","type":"string","default":"undefined","notes":"truthy时作为可见标题及aria-labelledby；缺省/空标题时dialog固定aria-label='对话框'，因此业务应提供明确title。"}
- {"name":"footer","type":"string | object | array","default":"undefined","notes":"虽然运行时声明接受object/array，但模板仅{{ footer }}文本插值，不渲染VNode/组件。truthy footer优先于#footer插槽；交互动作请省略此prop并使用#footer。"}
- {"name":"$attrs","type":"剩余HTML属性与未声明监听器","default":"{}","notes":"inheritAttrs=false，落在外层.wui-modal遮罩div，不是内部role=dialog。class/style/id/aria-*不会自动转移到dialog；外部aria-label不能替代title控制内部名称。内部dialog的tabindex、role、aria-modal与标题关系由组件拥有。"}

### 事件签名

- {"name":"dismiss","signature":"() => void","notes":"没有Event/boolean参数。Escape、外层遮罩click、内置关闭按钮请求关闭；内部dialog click.stop不触发遮罩dismiss。事件本身不改open、不保存数据。"}
- {"name":"$attrs原生监听器","signature":"对应原生Event","notes":"目标为外层遮罩；不要拿它们替代无参@dismiss，或假定监听器作用于内部dialog。"}

### 插槽

- {"name":"default","scope":"无slot props","notes":"正文；存在该slot时渲染.wui-modal__body。"}
- {"name":"footer","scope":"无slot props","notes":"用<template #footer>提供按钮/控件；仅在footer prop为假时渲染。ModalConfirm.vue和ModalForm.vue为真实用法。"}

### 状态契约

- open监听immediate=true、flush='post'；打开时保存document.activeElement，并在nextTick确认仍打开且dialog已连接后进入焦点。排队打开后立即关闭不会继续抢焦点。
- 可聚焦候选过滤disabled、hidden/inert/aria-hidden祖先、CSS display/visibility以及负tabindex；无可用后代则聚焦dialog本身。
- 键盘与focusin仅由DOM顺序最后一个[data-wui-modal-open=true]处理；Escape尊重defaultPrevented，随后preventDefault/stopPropagation并emit dismiss。
- Tab/Shift+Tab在候选端点循环；尝试将焦点移到外部会被当前顶层dialog收回。
- 关闭/卸载移除监听；仅在当前焦点仍在dialog或body、原触发器仍连接且可用时恢复原焦点，不承诺已移除触发器的恢复。
- 默认不会Teleport、锁body滚动或给背景设置inert。DOM顶层判断不是完整的业务模态栈管理。
- 正文即时可读：CSS里有未绑定的fade/rise keyframes，但当前Vue模板/基础规则未启动它们；不要宣称默认存在fade+rise入场。

### 组合约束

- 将Button、TextField等放入真实default/#footer插槽，并在父级处理确认/取消状态。
- 避免把弹窗嵌入正在transform或裁剪的预览容器；需要Portal/Teleport时应另立适配任务，不能声称现有组件已有能力。
- 无footer时仍有内置关闭按钮与Escape；对高风险业务可在调用方审核关闭策略，但不能传不存在的maskClosable/closable props假装已约束。

### 设计令牌

- --winery-layout-base-unit
- --winery-surface
- --winery-border
- --winery-radius-card
- --winery-shadow-overlay
- --winery-font-display
- --winery-text-subheading-size
- --winery-text-heading-weight
- --winery-text-heading-line-height
- --winery-text
- --winery-font-body
- --winery-text-body-lg-size
- --winery-text-body-lg-line-height
- --winery-text-secondary
- --winery-motion-feedback-duration
- --winery-motion-feedback-easing
- --winery-focus
- --winery-text-body-size
- --winery-text-body-line-height

### 允许定制

- 内部dialog的宽高、overflow与遮罩层级需要分清。class/style透传遮罩；附加.wui-modal--large/--small类不能等同于可靠的dialog size prop。
- 默认dialog max-width=48倍base-unit，max-height使用100dvh；480px以下CSS减小遮罩padding。不能用静态媒体规则存在证明真实小屏已通过。
- 遮罩rgba(28,28,28,0.4)和z-index:50是当前CSS固定值，不是已公开令牌API。
- 保留内置关闭的44px最小目标及焦点轮廓；如局部定制尺寸，必须重新核对长内容、焦点循环和视口可达性。

### 禁止做法

- 把footer ReactNode/VNode当作Vue交互内容传递，或在truthy footer prop存在时期待#footer同时显示
- @dismiss处理器读取event.target或把它当布尔更新
- 声称组件自动保存/关闭、自动Teleport/锁滚动/背景inert
- 只改视觉display而不改变open，留下活跃焦点监听
- 将外层$attrs的role/aria当成内部dialog公共接口并造成双重dialog语义

### 跨平台及环境适配

- React children→Vue默认slot，React footer节点→Vue#footer，onDismiss→@dismiss()，open仍由父级拥有。
- 异步确认应由父级负责pending、防重入、失败提示及成功后关闭；当前组件没有异步完成策略。
- 对长内容、嵌套模态、移动键盘和减少动态现场另作实测，不将1280x960结果外推全部环境。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/modal.vue:watch/stopFocus/tabbableElements/template",
      "components/css/modal.css"
    ],
    "hashBinding": "sourceFiles → reviewedSourceHashes"
  },
  "handwrittenExamples": {
    "status": "passed-existing-evidence",
    "testFiles": [
      "tests/vue-docs.test.js",
      "tests/vue-a11y.test.js"
    ],
    "evidence": "research/validation/cycle2/tests-final.log",
    "fullSuite": {
      "files": 15,
      "tests": 144,
      "exitCode": 0
    },
    "buildEvidence": "research/validation/cycle2/build-final.log",
    "build": {
      "modules": 635,
      "pages": 10,
      "exitCode": 0
    },
    "scope": "现有SFC确认/编辑/无footer、焦点、关闭及回归，不代表新AI组合已执行"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "notes": "未生成或执行新AI Modal表单；最小样例引用既有ModalInfo.vue。"
  },
  "deviceEnvironment": {
    "status": "partial",
    "confirmed": [
      {
        "viewport": "1280x960",
        "scope": "Vue Modal焦点进入、关闭/恢复闭环",
        "origin": "集成方当前任务交接，本代理本轮未重做GUI",
        "evidence": "research/validation/cycle2/vue-modal-dark.png"
      }
    ],
    "notVerified": [
      "375px",
      "768px",
      "1440px",
      "减少动态现场",
      "软键盘/触屏/真实辅助技术/跨浏览器"
    ]
  }
}
```

<a id="component-tabs"></a>
## Tabs

稳定ID：`component.tabs`

源码：[components/vue/tabs.vue](./source/components/vue/tabs.vue.txt)、[components/css/tabs.css](./source/components/css/tabs.css.txt)、[components/vue/button.vue](./source/components/vue/button.vue.txt)、[components/css/button.css](./source/components/css/button.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)、[showcase/src/vue/examples/TabsBasic.vue](./source/showcase/src/vue/examples/TabsBasic.vue.txt)、[showcase/src/vue/examples/TabsControlled.vue](./source/showcase/src/vue/examples/TabsControlled.vue.txt)、[showcase/src/vue/examples/TabsDisabled.vue](./source/showcase/src/vue/examples/TabsDisabled.vue.txt)、[showcase/src/main-vue.js](./source/showcase/src/main-vue.js.txt)、[showcase/src/vue/core-catalog.js](./source/showcase/src/vue/core-catalog.js.txt)、[showcase/src/core-docs.css](./source/showcase/src/core-docs.css.txt)、[package.json](./source/package.json.txt)、[showcase/src/vue/App.vue](./source/showcase/src/vue/App.vue.txt)、[showcase/src/vue/SourceExample.vue](./source/showcase/src/vue/SourceExample.vue.txt)、[showcase/src/vue/LegacyExamples.vue](./source/showcase/src/vue/LegacyExamples.vue.txt)、[showcase/src/vue/vue-docs.css](./source/showcase/src/vue/vue-docs.css.txt)、[showcase/src/showcase.css](./source/showcase/src/showcase.css.txt)、[showcase/src/theme-init.js](./source/showcase/src/theme-init.js.txt)、[showcase/src/sidebar.css](./source/showcase/src/sidebar.css.txt)

### 何时选用

- 在同一上下文切换若干有名称的文本面板
- 需要受控value或非受控defaultValue、可跳过禁用项的水平键盘页签

### 何时不用

- 跨页面导航应使用链接，不把页签当路由器
- 需要复杂VNode/表单面板、#panel scoped slot、垂直方向键语义或异步面板加载时，当前Vue实现并不具备这些API

### 所需上下文

- Vue 3.5 useId，当前vue 3.5.47；tabs各项value应为唯一string/number，同类型同值不得重复。
- 入口加载tokens并设置有效主题；组件自动引入tabs.css。
- 现有实现没有任何<slot>。tabs[].panel是插值文本数据，不是Vue面板插槽；提供复杂内容需先设计扩展，而非生成不存在的slot用法。
- 每个tablist提供适当aria-label或aria-labelledby；未传入则名称为'标签页'。
- 主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。

### 真实导入与路径基准

- {"path":"components/vue/tabs.vue","syntax":"import WuiTabs from '../../../../components/vue/tabs.vue';","relativeTo":"showcase/src/vue/examples","kind":"default SFC"}
- {"path":"components/vue/button.vue","syntax":"import WuiButton from '../../../../components/vue/button.vue';","relativeTo":"showcase/src/vue/examples","kind":"仅TabsControlled外部切换按钮"}
- {"path":"tokens/dist/wineryui.css","syntax":"import '../../tokens/dist/wineryui.css';","relativeTo":"showcase/src","kind":"入口样式"}

### 依赖

- {"name":"vue","versionInRepository":"3.5.47","apis":["computed","ref","watch","useId","useAttrs"]}
- {"path":"components/css/tabs.css","loading":"组件自动 import"}
- {"path":"tokens/dist/wineryui.css","loading":"入口负责"}
- {"id":"component.button","path":"components/vue/button.vue","scope":"仅受控外部切换示例"}

### 同源最小示例与状态例

- {"path":"showcase/src/vue/examples/TabsBasic.vue","format":"SFC","exportName":"default","minimum":true,"purpose":"文本panel字段与defaultValue，未使用slot"}
- {"path":"showcase/src/vue/examples/TabsControlled.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"value/@change(nextValue)及外部切换"}
- {"path":"showcase/src/vue/examples/TabsDisabled.vue","format":"SFC","exportName":"default","minimum":false,"purpose":"禁用跳过与Home/End"}

### 属性与默认值

- {"name":"tabs","type":"Array<{value: string | number, label: 文本, panel?: 文本, disabled?: boolean}>","default":"每实例独立的[]","notes":"运行时只声明Array，不进行项结构验证；value必须唯一且稳定。label与panel均插值输出，不渲染组件或HTML。panel !== undefined才创建tabpanel及aria-controls；null/空字符串仍创建空面板。"}
- {"name":"value","type":"string | number","default":"undefined","notes":"!==undefined时受控；0为合法值。以严格等值匹配，数字1和字符串'1'不是同一项。"}
- {"name":"defaultValue","type":"string | number","default":"undefined → 首个未disabled项的value","notes":"初始化inner；后续修改defaultValue不会重置inner。"}
- {"name":"$attrs，包括class/style/aria-label/aria-labelledby","type":"剩余外层div属性/监听器","default":"{}","notes":"inheritAttrs=false，直接透传到外层.wui-tabs，不是每个tab按钮或tabpanel。额外将aria-label/aria-labelledby用于内部tablist命名；有aria-labelledby时不设置内部aria-label，否则使用显式名称或'标签页'。没有orientation、lazy、modelValue、panel slot等props。"}

### 事件签名

- {"name":"change","signature":"(value: string | number) => void","notes":"pick更新inner后emit所选项value；不是MouseEvent/KeyboardEvent。可用项点击或Arrow/Home/End选择时触发；即使选中同值也不内建去重。disabled项直接返回。"}
- {"name":"$attrs未声明监听器","signature":"相应原生Event","notes":"目标外层div，可能观察冒泡；不能据此虚构每项onSelect API。"}

### 插槽

无；不暗示额外API。

### 状态契约

- 不存在default/#panel/scoped panel slot。真正面板用法见TabsBasic.vue：给tabs数组每项提供panel字符串；模板{{ tab === current ? tab.panel : '' }}只做文本插值。
- 受控时current由value对应的未禁用项决定；未匹配/已禁用的受控value导致无选中项，键盘入口entry仍为首个可用项，不强行替父级改value。
- 非受控时inner初始化defaultValue或首项；请求项消失/禁用时current派生回退到首个可用项，但不会写回inner，因此原项重新可用可能再次匹配。
- value的非undefined更新会同步inner；pick在受控模式也更新inner，但显示仍由父级value决定。不应依赖动态切换受控模式的隐含残留状态。
- tab按钮只有entry的tabindex=0，其余=-1；全禁用时无可用入口，空数组不会产生tab/panel。
- ArrowRight/ArrowLeft循环可用项并聚焦/选择；Home/End到首尾可用项。忽略defaultPrevented、Alt/Ctrl/Meta组合键、禁用当前项及无可用项；保持水平aria-orientation。
- 有panel字段的每项拥有独立稳定ID，类型+编码后的value用于关联。非当前panel保留容器但hidden=true、tabindex=-1且内容插值为空；不等于保留复杂组件内部状态。

### 组合约束

- 外部按钮可更新同一个value ref，参考TabsControlled.vue；@change(nextValue)直接接收值。
- 需要复杂可交互面板时不要把VNode/HTML字符串放panel；当前只支持文本。新增真实插槽能力属于另一个产品扩展，不在本契约中伪造。
- 组件可被外部区域命名；aria-labelledby应指向真实存在的标题ID。
- 不要给同一组件生成重复value或同时在外部再造一套不一致的ARIA关联。

### 设计令牌

- --winery-layout-base-unit
- --winery-font-body
- --winery-surface-alt
- --winery-border
- --winery-radius-card
- --winery-radius-control
- --winery-text-body-lg-size
- --winery-text-label-weight
- --winery-text-body-lg-line-height
- --winery-text
- --winery-surface
- --winery-text-muted
- --winery-focus
- --winery-accent
- --winery-shadow-card
- --winery-text-body-size
- --winery-text-body-line-height
- --winery-text-caption-size

### 允许定制

- class/style作用于外层.wui-tabs，可用作用域样式调整间距，不应移除button/tabpanel角色与hidden关系。
- 当前CSS使用body-lg、正常大小写、可换行tablist与44px最小目标；不是旧文档的12px大写标签。
- .wui-tabs--vertical仅改变CSS排布，组件仍是horizontal/左右箭头语义，不能当作完整垂直Tabs支持。
- 附加.small规则引用的--winery-text-caption-size未在当前tokens定义；不要虚构size prop或已验证小尺寸配方。
- 基础tab反馈transition:none；不加入持续下划线/布局动效掩盖当前即时可读状态。

### 禁止做法

- 生成<template #panel>、scoped panel slot、Vue VNode panel或未经支持的HTML注入
- 将@change参数当作DOM事件，使用event.target.value
- 用CSS隐藏禁用项却仍把它们纳入自造键盘焦点顺序
- 只加vertical CSS类就宣称上下箭头及垂直ARIA已支持
- 把defaultValue当作每次render都生效的受控值或为重复value承诺唯一ID

### 跨平台及环境适配

- React回调onChange(nextValue)迁移为Vue @change(nextValue)，受控prop仍是value；不能默认改成v-model。
- ReactNode面板不能直接移植到当前Vue文本panel；先明确只需文本还是需要另立真正的slot适配。
- 对长中文标签、窄屏换行后的视觉顺序、缩放和辅助技术需专门验收；375/768/1440和减少动态现场尚无通过证据。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vue/tabs.vue:current/entry/panelTabs/pick/handleKeyDown/template",
      "components/css/tabs.css"
    ],
    "hashBinding": "sourceFiles → reviewedSourceHashes",
    "panelSlotFinding": "confirmed：完整组件模板无<slot>，只有panel字段文本插值"
  },
  "handwrittenExamples": {
    "status": "passed-existing-evidence",
    "testFiles": [
      "tests/vue-docs.test.js",
      "tests/vue-a11y.test.js"
    ],
    "evidence": "research/validation/cycle2/tests-final.log",
    "fullSuite": {
      "files": 15,
      "tests": 144,
      "exitCode": 0
    },
    "buildEvidence": "research/validation/cycle2/build-final.log",
    "build": {
      "modules": 635,
      "pages": 10,
      "exitCode": 0
    },
    "scope": "现有SFC受控/非受控/禁用键盘/关联ID回归；不证明不存在的panel slot能运行"
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "notes": "未执行AI生成的新Tabs页面或复杂面板适配。"
  },
  "deviceEnvironment": {
    "status": "partial",
    "confirmed": [
      {
        "viewport": "1280x960",
        "scope": "Vue Tabs键盘跳过禁用项",
        "origin": "集成方当前任务交接，本代理本轮未重做GUI",
        "evidence": "research/validation/cycle2/vue-tabs-light.png"
      }
    ],
    "notVerified": [
      "375px",
      "768px",
      "1440px",
      "减少动态现场",
      "触屏/真实辅助技术/跨浏览器"
    ]
  }
}
```
