# WineryUI other-platforms AI契约

从 contracts/other-platforms.json 生成；源码SHA位于同一JSON。路径均相对仓库，不是npm包名。未执行的端与环境不得推断为通过。

<a id="component-button-vanilla"></a>
## Button（HTML模板） / vanilla

稳定ID：`component.button`

源码：[components/vanilla/patterns.html](./source/components/vanilla/patterns.html.txt)、[showcase/vanilla.html](./source/showcase/vanilla.html.txt)、[components/css/button.css](./source/components/css/button.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要原生 HTML button 与现有 solid/outline 视觉配方，业务点击由应用自行绑定。

### 何时不用

- 需要可直接导入的 JS Button 类、React onClick props 或框架级状态管理；当前没有这类Vanilla封装。

### 所需上下文

- HTML文档先加载tokens CSS，再加载button.css；祖先明确data-winery-theme为editorial或dark-console。
- 在表单内使用时显式决定type；现存模板未写type，不能沿用React/Vue默认type=button的承诺。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"<link rel=\"stylesheet\" href=\"../../tokens/dist/wineryui.css\" />","relativeTo":"components/vanilla","kind":"existing-html-link"}
- {"path":"components/css/button.css","syntax":"<link rel=\"stylesheet\" href=\"../css/button.css\" />","relativeTo":"components/vanilla","kind":"existing-html-link"}

### 依赖

- 浏览器原生HTML/CSS；该模板不依赖组件框架或JS模块。

### 同源最小示例与状态例

- {"path":"components/vanilla/patterns.html","locator":"21-23行，button.wui-btn","minimum":true,"kind":"existing-html-markup","status":"not-run","notes":"真实模板而非编译过的JS组件；示例按钮没有type或业务事件处理器。"}
- {"path":"showcase/vanilla.html","locator":"78-79行","minimum":false,"status":"not-run"}

### 属性与默认值

- {"name":"class","type":"HTML class attribute","default":"模板显式使用wui-btn + wui-btn--solid或wui-btn--outline","notes":"不是variant JS参数；CSS另有small/large/block修饰类，未做几何运行验证。"}
- {"name":"type","type":"原生button type","default":"模板省略；表单内通常按原生submit语义处理","notes":"普通动作须由调用者明确写type=button，不能假定组件层自动补齐。"}
- {"name":"disabled及其他原生属性","type":"HTML attributes","default":"模板未设置disabled","notes":"直接写在button，不存在属性透传层；仅wui-btn--disabled类不会产生原生禁用语义。"}

### 事件签名

- {"name":"click","signature":"浏览器Event；currentTarget为HTMLButtonElement","notes":"模板没有预绑定handler；应用可用原生addEventListener，自行负责清理。没有库级onClick回调API。"}

### 状态契约

- 无内部JS状态；hover/focus-visible/disabled由浏览器和CSS选择器表达。
- 原生键盘激活与焦点行为未在本轮浏览器执行；不能凭button标签宣称所有输入方式已验证。

### 组合约束

- 保留真实button元素和可访问名称；不把纯div换上同类名当等价控件。
- 复制其他目录时重算相对CSS路径，保留所需主题祖先。

### 设计令牌

- tokens/dist/wineryui.css 中的 --winery-text、--winery-accent-contrast、--winery-font-body、--winery-text-body-lg-*、--winery-text-label-weight、--winery-layout-base-unit。
- CSS已有16px正文级控制字、正常字距与44px最低尺寸声明；仅源码证据，不是触点或字体像素测量。

### 允许定制

- 使用已存在的变体类和主题变量；局部--wui-btn-pad-x/--wui-btn-pad-y改变padding但须重新验证触点与换行。

### 禁止做法

- 不得虚构wineryui/vanilla npm导出或Button构造函数。
- 不得把共享CSS、原生按钮标签或本轮静态审查写成浏览器/读屏通过。

### 跨平台及环境适配

- 相对React/Vue：无默认type修正、ref/props透传契约或回调封装；相对Flutter：原生HTML按钮，不是GestureDetector。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vanilla/patterns.html:6-7,21-23",
      "showcase/vanilla.html:78-79",
      "components/css/button.css"
    ]
  },
  "handwrittenExamples": {
    "status": "source-present-not-run",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run",
    "notes": "未生成新应用示例"
  },
  "deviceEnvironment": {
    "status": "not-run",
    "notes": "未操作浏览器、键盘、触屏或辅助技术"
  },
  "gaps": [
    "无Vanilla专用事件、表单和跨浏览器实测。"
  ]
}
```

<a id="component-text-field-vanilla"></a>
## TextField（HTML模板） / vanilla

稳定ID：`component.text-field`

源码：[components/vanilla/patterns.html](./source/components/vanilla/patterns.html.txt)、[showcase/vanilla.html](./source/showcase/vanilla.html.txt)、[components/css/text-field.css](./source/components/css/text-field.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 需要原生input和显式label，应用能够自行处理值、校验与描述关联。

### 何时不用

- 需要自动稳定ID、hint/error ARIA关联、验证器或受控组件接口。

### 所需上下文

- 加载tokens与text-field.css，并选择真实双主题之一。
- 每个label for/input id由调用者管理唯一性；不能重复复制f1或v-email。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"<link rel=\"stylesheet\" href=\"../../tokens/dist/wineryui.css\" />","relativeTo":"components/vanilla","kind":"existing-html-link"}
- {"path":"components/css/text-field.css","syntax":"<link rel=\"stylesheet\" href=\"../css/text-field.css\" />","relativeTo":"components/vanilla","kind":"existing-html-link"}

### 依赖

- 浏览器原生input/label；模板没有JS封装或校验库。

### 同源最小示例与状态例

- {"path":"components/vanilla/patterns.html","locator":"39-43行，label[for=f1]与input#f1","minimum":true,"kind":"existing-html-markup","status":"not-run","notes":"hint段落没有id，input没有aria-describedby；不可把当前模板当作完整描述关联范例。"}
- {"path":"showcase/vanilla.html","locator":"88-92行","minimum":false,"status":"not-run"}

### 属性与默认值

- {"name":"id / label for","type":"HTML attributes","default":"模式模板f1；展示页v-email","notes":"静态字面值，不自动生成或去重。"}
- {"name":"type","type":"原生input type","default":"现存TextField例显式为email","notes":"不是组件统一默认；复制后按业务选原生类型。"}
- {"name":"value / placeholder / required / disabled / readonly等","type":"HTML attributes / HTMLInputElement properties","default":"仅实际HTML中显式存在的属性生效","notes":"直接写input，没有框架透传或required/error同步层；disabled视觉wrapper类须自行维护。"}
- {"name":"hint / error","type":"独立HTML段落和wrapper类，不是JS props","default":"模板有hint段落；error类例在Textarea上","notes":"样式不创建aria-invalid或aria-describedby；错误替换、描述ID和可访问关系由应用补齐。"}

### 事件签名

- {"name":"input / change","signature":"浏览器Event；通过currentTarget.value读取字符串","notes":"模板没有处理器；不提供onChange(value)等库级签名。"}
- {"name":"focus / blur","signature":"浏览器FocusEvent","notes":"焦点样式由原生伪类触发，应用监听器需自行管理。"}

### 状态契约

- 值由原生DOM维护；程序赋值、业务校验和事件派发没有库层协调。
- focus-visible与error/disabled类是CSS配方，不会自动生成语义属性。
- 未提供React/Vue修复中的useId、描述ID合并和动态hint/error切换能力。

### 组合约束

- 保持wrapper、label、input、hint/error实际结构；添加描述ID后由input准确引用，删除提示时同步移除引用。
- Textarea是另一个原生元素，正式模板共用text-field结构并另载text-field-extra.css，不是TextField的多行prop。

### 设计令牌

- --winery-text、--winery-border-strong（完整输入边界）、--winery-radius-input、--winery-surface、--winery-danger、--winery-focus、--winery-text-body-lg-*、--winery-text-body-*、--winery-layout-base-unit及feedback motion变量。
- 双主题支持来自CSS变量；不是Flutter主题支持。

### 允许定制

- 可调整原生属性和现有主题变量；保持完整输入边框、独立focus-visible outline与错误文字，不只依靠错误颜色。

### 禁止做法

- 不得宣称静态模板有自动ARIA关联或唯一ID。
- 不得用wui-text-field--error类替代业务校验和aria-invalid。

### 跨平台及环境适配

- Vanilla事件取DOM值；React合成事件、Vue原生事件透传和Flutter controller不能机械互译。
- Flutter hint进入InputDecoration.hintText，而此Vanilla hint是input后方段落。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vanilla/patterns.html:38-48",
      "showcase/vanilla.html:88-96",
      "components/css/text-field.css"
    ]
  },
  "handwrittenExamples": {
    "status": "source-present-not-run",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "not-run"
  },
  "gaps": [
    "无本轮原生表单、IME、自动填充、缩放、焦点或读屏实测。"
  ]
}
```

<a id="component-switch-vanilla"></a>
## Switch（HTML模板） / vanilla

稳定ID：`component.switch`

源码：[components/vanilla/patterns.html](./source/components/vanilla/patterns.html.txt)、[showcase/vanilla.html](./source/showcase/vanilla.html.txt)、[components/css/switch.css](./source/components/css/switch.css.txt)、[tokens/dist/wineryui.css](./source/tokens/dist/wineryui.css.txt)

### 何时选用

- 应用需要原生checkbox状态，外观呈现switch，并能自行读取和持久化布尔值。

### 何时不用

- 需要库级checked/defaultChecked、onChange或v-model控制协议。

### 所需上下文

- 先加载tokens与switch.css；保留input:checked + track相邻结构。
- label包裹input与文字；只保留轨道而删除原生input会失去当前实现基础。

### 真实导入与路径基准

- {"path":"tokens/dist/wineryui.css","syntax":"<link rel=\"stylesheet\" href=\"../../tokens/dist/wineryui.css\" />","relativeTo":"components/vanilla","kind":"existing-html-link"}
- {"path":"components/css/switch.css","syntax":"<link rel=\"stylesheet\" href=\"../css/switch.css\" />","relativeTo":"components/vanilla","kind":"existing-html-link"}

### 依赖

- 浏览器原生checkbox与CSS伪类；没有Vanilla状态同步JS。

### 同源最小示例与状态例

- {"path":"components/vanilla/patterns.html","locator":"55-59行，label.wui-switch","minimum":true,"kind":"existing-html-markup","status":"not-run","notes":"默认未勾选；使用role=switch，无独立aria-checked字符串。"}
- {"path":"showcase/vanilla.html","locator":"103-107行","minimum":false,"status":"not-run","notes":"checked属性表示初始勾选。"}

### 属性与默认值

- {"name":"type / role","type":"HTML attributes","default":"模板显式type=checkbox、role=switch","notes":"状态来源是原生input，不存在Switch JS构造器。"}
- {"name":"checked","type":"HTML初始属性 / HTMLInputElement.checked布尔property","default":"patterns省略；showcase显式存在","notes":"区分初始checked/defaultChecked与当前checked；不能把HTML属性误当持续受控prop。"}
- {"name":"disabled / required / name / form / id","type":"原生input attributes","default":"这两个现存Switch模板均未设置","notes":"可直接应用原生属性，但不会自动增加wui-switch--disabled视觉类或库级ARIA字符串。"}
- {"name":"label","type":"label内的文字span","default":"模板显式文案","notes":"不是label参数；原生包裹关系提供名称来源，实际辅助技术输出未验证。"}

### 事件签名

- {"name":"change","signature":"浏览器Event；currentTarget为HTMLInputElement，读取checked布尔值","notes":"无预绑定回调；程序修改checked不等于业务事件已经触发。"}

### 状态契约

- 点击/原生键盘和表单reset依赖浏览器checkbox行为；本轮未执行。
- CSS通过:checked绘制状态，不管理React/Vue那样的父级提交或reset监听闭环。
- disabled属性负责交互禁用，视觉类单独负责淡化；仅加类不足以禁用。

### 组合约束

- input与track必须直接相邻，knob在track内；轨道aria-hidden=true，焦点保留在被视觉裁剪而非display:none的input。

### 设计令牌

- --winery-text、--winery-accent-contrast、--winery-layout-base-unit、--winery-text-body-lg-*和feedback motion变量。
- 源码声明整个label最低44px、focus-visible轨道outline和reduce下禁用过渡；没有几何/动态偏好实测。

### 允许定制

- 可用已有label-left修饰类或主题变量；保留input与track顺序。

### 禁止做法

- 不得把role=switch和CSS存在写成读屏通过。
- 不得人为维护一份与原生checked不同步的aria-checked字符串，或虚构Vanilla onChanged API。

### 跨平台及环境适配

- HTML currentTarget.checked与Flutter onChanged(bool)不同；Flutter须父级提交value，当前Vanilla模板本身由原生DOM维护。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/vanilla/patterns.html:55-59",
      "showcase/vanilla.html:103-107",
      "components/css/switch.css"
    ]
  },
  "handwrittenExamples": {
    "status": "source-present-not-run",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "not-run"
  },
  "gaps": [
    "未执行原生reset、禁用切换、键盘或辅助技术；不能借用React/Vue测试作为Vanilla证据。"
  ]
}
```

<a id="component-modal-vanilla"></a>
## Modal（正式Vanilla实现缺失） / vanilla

稳定ID：`component.modal`

源码：

### 何时选用

- 仅用于识别平台能力缺口，不能作为可调用组件选型。

### 何时不用

- 任何需要打开/关闭、Escape、初次焦点、Tab闭环、恢复触发器或背景隔离的实际对话框。

### 所需上下文

- 在新增正式控制器、真实调用示例和回归前，不能把CSS壳作为Modal。

### 真实导入与路径基准

无；不暗示额外API。

### 依赖

无；不暗示额外API。

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

无；不暗示额外API。

### 事件签名

无；不暗示额外API。

### 状态契约

- 正式Vanilla模板中没有Modal状态或控制器；不存在open/onDismiss接口。
- site/index.html仅有静态展示，关闭按钮没有关闭handler；没有Escape、初次焦点、Tab闭环或触发器恢复实现。

### 组合约束

- 不提供最小可运行组合；site展示不是实现。

### 设计令牌

- 存在components/css/modal.css和主题变量，但它们只定义视觉，不提供模态语义、生命周期和焦点管理。

### 允许定制

- 在明确新增平台支持前只可研究视觉参考，不发布虚构组件接口。

### 禁止做法

- 禁止虚构new Modal、open/close导出、npm包或可运行最小例。
- 禁止把site静态碎片或共享CSS记成Vanilla Modal支持。

### 跨平台及环境适配

- 不能复制React/Vue JSX/SFC后只换成HTML就宣称完成；必须另行建立原生dialog或控制器契约并验证。此处不新增实现。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "absence-and-reference-reviewed",
    "locators": [
      "components/vanilla/patterns.html",
      "showcase/vanilla.html",
      "site/index.html:168",
      "components/css/modal.css"
    ]
  },
  "handwrittenExamples": {
    "status": "unsupported",
    "notes": "只有静态站点展示碎片，非正式最小例"
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "not-run"
  },
  "gaps": [
    "平台实现本身缺失。"
  ]
}
```

<a id="component-tabs-vanilla"></a>
## Tabs（正式Vanilla实现缺失） / vanilla

稳定ID：`component.tabs`

源码：

### 何时选用

- 仅用于识别平台能力缺口。

### 何时不用

- 需要切换面板、受控/非受控状态、禁用跳过、箭头/Home/End或稳定tab/panel关联的业务。

### 所需上下文

- 正式Vanilla层未提供行为控制器，不能直接按组件契约生成调用。

### 真实导入与路径基准

无；不暗示额外API。

### 依赖

无；不暗示额外API。

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

无；不暗示额外API。

### 事件签名

无；不暗示额外API。

### 状态契约

- 无value/defaultValue/onChange API。
- site/index.html只是两个role=tab按钮和固定panel；没有切换事件、aria-selected、ID关系或roving tabindex实现。

### 组合约束

- 不提供最小调用例。静态站点片段不应作为键盘页签模板传播。

### 设计令牌

- tabs.css存在，但无法独立产生选择状态、禁用逻辑或面板关系。

### 允许定制

- 仅能参考视觉配方；增加正式交互须单独实现和验证。

### 禁止做法

- 不得虚构Tabs构造函数或将CSS激活类当自动状态机。
- 不得把role标签存在当键盘/ARIA通过。

### 跨平台及环境适配

- React/Vue的值标识、键盘路由与ARIA绑定不能由CSS迁移；Flutter索引型API也不是本端已有API。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "absence-and-reference-reviewed",
    "locators": [
      "components/vanilla/patterns.html",
      "showcase/vanilla.html",
      "site/index.html:174",
      "components/css/tabs.css"
    ]
  },
  "handwrittenExamples": {
    "status": "unsupported"
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "not-run"
  },
  "gaps": [
    "平台实现本身缺失。"
  ]
}
```

<a id="component-button-flutter"></a>
## WuiButton / flutter

稳定ID：`component.button`

源码：[components/flutter/button.dart](./source/components/flutter/button.dart.txt)、[components/flutter/winery_theme.dart](./source/components/flutter/winery_theme.dart.txt)

### 何时选用

- 仅在建立Flutter宿主工程并完成编译/输入验证后，评估此本地源码按钮。

### 何时不用

- 需要已验证的键盘激活、焦点环、双主题或与Web五核心一致的正文级按钮配方。

### 所需上下文

- 需要Flutter SDK、可解析package:flutter/material.dart的工程、Directionality与MediaQuery；仓库未提供pubspec或main/runApp。
- 同目录保留winery_theme.dart；字体注册、Material宿主和目标平台须由应用明确。

### 真实导入与路径基准

- {"path":"components/flutter/button.dart","syntax":"import 'button.dart';","relativeTo":"components/flutter","symbols":["WuiButton","WuiButtonVariant"],"status":"source-path-only-not-compiled","notes":"同目录消费时的真实文件相对路径；不是已存在的调用入口或已发布包。"}

### 依赖

- {"import":"package:flutter/material.dart","source":"components/flutter/button.dart:1","version":"未约束、未发现SDK"}
- {"path":"components/flutter/winery_theme.dart","source":"components/flutter/button.dart:2"}

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

- {"name":"key","type":"Key?","default":"null","notes":"super.key；除此之外没有原生属性透传。"}
- {"name":"label","type":"String","default":"必填","notes":"Text显示toUpperCase()，外层Semantics使用原label。"}
- {"name":"variant","type":"WuiButtonVariant","default":"WuiButtonVariant.solid","notes":"枚举仅solid、outline。"}
- {"name":"onPressed","type":"VoidCallback?","default":"null","notes":"为null时不触发onTap；没有DOM事件参数。"}
- {"name":"disabled","type":"bool","default":false,"notes":"与onPressed共同决定enabled；源码未做Web disabled相同的opacity处理。"}

### 事件签名

- {"name":"onPressed","signature":"void Function()","notes":"GestureDetector.onTap仅在!disabled && onPressed != null时调用；没有键盘动作绑定。"}

### 状态契约

- 内部仅_hover；MouseRegion onEnter/onExit调用setState。
- hover反色只检查!disabled，而非enabled；因此onPressed=null且disabled=false仍可能反色。
- 没有Focus/Shortcuts/Actions/FocusableActionDetector或显式键盘处理；Semantics(button/enabled/label)不是键盘运行证明。

### 组合约束

- 只接受String label，没有children、图标或loading插槽；不接受任意按钮原生属性。
- 没有现成可运行Flutter示例，examples保持空，不伪造已编译最小例。

### 设计令牌

- WineryColors.ink/paper、WinerySpacing.baseUnit、WineryShape.zero、WineryTypography.labelSize/labelTracking、WineryFontWeight.label、WineryMotion.feedback。
- 硬编码editorial镜像：12px大写、2.4逻辑像素字距；没有dark-console分派。与当前Web16px正常字距配方不同。
- wineryDuration读取MediaQuery.disableAnimationsOf；源码可返回Duration.zero，但动态偏好未运行。

### 允许定制

- 当前只暴露label/variant/disabled/onPressed/key；更换颜色/主题需要修改本地Dart实现或明确新增主题API，不是覆盖CSS变量。

### 禁止做法

- 不宣称可从wineryui Flutter包导入；仓库无pubspec包定义。
- 不宣称焦点、键盘、44px、双主题或像素一致已通过。

### 跨平台及环境适配

- onPressed无事件参数；Web按钮事件或表单type/submit不能机械移植。
- Web已取消同步反色过渡，Flutter仍用AnimatedContainer颜色过渡，不能称动效等价。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed",
    "locators": [
      "components/flutter/button.dart:4-72",
      "components/flutter/winery_theme.dart"
    ]
  },
  "handwrittenExamples": {
    "status": "not-found",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "environment-block",
    "notes": "当前PATH无Flutter/Dart，仓库无工程入口；未安装"
  },
  "compile": {
    "status": "not-run"
  },
  "gaps": [
    "没有SDK版本、编译、单元/widget/设备、键盘或语义树证据。"
  ]
}
```

<a id="component-text-field-flutter"></a>
## WuiTextField / flutter

稳定ID：`component.text-field`

源码：[components/flutter/text_field.dart](./source/components/flutter/text_field.dart.txt)、[components/flutter/winery_theme.dart](./source/components/flutter/winery_theme.dart.txt)

### 何时选用

- 建立Flutter工程后审阅其Material TextField封装；先解决同文件类型风险再考虑使用。

### 何时不用

- 需要即插即用的已编译表单、validator/onChanged/focusNode接口，或Web TextField相同的hint、输入配方与主题语义。

### 所需上下文

- Material TextField所需的Flutter宿主、Material/Directionality/本地化与MediaQuery上下文；当前无pubspec/SDK。
- 外传TextEditingController生命周期由调用者管理；组件没有创建或dispose外部controller的逻辑。

### 真实导入与路径基准

- {"path":"components/flutter/text_field.dart","syntax":"import 'text_field.dart';","relativeTo":"components/flutter","symbols":["WuiTextField","WuiTextarea"],"status":"source-path-only-not-compiled","notes":"公开类存在，但整文件还包含未解决的nullable类型风险，不能标为可编译示例。"}

### 依赖

- {"import":"package:flutter/material.dart","source":"components/flutter/text_field.dart:1","version":"未约束、未发现SDK"}
- {"path":"components/flutter/winery_theme.dart","source":"components/flutter/text_field.dart:2"}

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

- {"name":"key","type":"Key?","default":"null","notes":"super.key；没有任意TextField参数透传。"}
- {"name":"label","type":"String?","default":"null","notes":"作为大写InputDecoration.labelText，不是外置HTML label。"}
- {"name":"hint","type":"String?","default":"null","notes":"传给hintText，占位提示；不是Web input下方helper段落。"}
- {"name":"error","type":"String?","default":"null","notes":"传给InputDecoration.errorText；非自动校验结果。"}
- {"name":"controller","type":"TextEditingController?","default":"null","notes":"唯一暴露的值读取/控制入口；没有value/defaultValue/onChanged。"}
- {"name":"obscure","type":"bool","default":false,"notes":"传给obscureText。"}
- {"name":"maxLines","type":"int","default":1,"notes":"源码为非nullable int；同文件WuiTextarea传null与此签名不一致。"}
- {"name":"enabled","type":"bool","default":true,"notes":"传给原生TextField，同时外层opacity变为0.5；不是disabled参数。"}

### 事件签名

无；不暗示额外API。

### 状态契约

- 没有库级onChanged/onSubmitted/focus/blur事件参数；需消费controller或先明确扩展。
- 值和焦点行为依赖Material TextField，组件只传controller、enabled、obscureText与maxLines；本轮未执行。
- _underline实际返回OutlineInputBorder，四边轮廓，不是源码注释所称的仅底线。

### 组合约束

- 同文件WuiTextarea有minLines=3字段，但build未使用，反而向WuiTextField.maxLines传null；这是静态类型不一致风险，不是本轮dart analyze实测失败。
- obscure与多行组合需符合Flutter自身限制，本封装没有额外防护。

### 设计令牌

- WineryColors.ink/graphite/hairline/error、WineryFontSize.bodyLg、WineryTypography.labelSize/labelTracking、WinerySpacing.baseUnit、WineryShape.zero。
- 输入文字16px/1.6，标签仍12px大写；disabled opacity0.5；内容padding垂直12。
- WineryColors.hairline的0x1A1C1C按Color ARGB定义alpha字节为0；WineryColors.error为#B3261E而WinerySemantic.danger为#A03C32。没有双主题分派。

### 允许定制

- 只能通过列出的构造参数；不能假造validator、keyboardType、focusNode、autofocus或required参数。

### 禁止做法

- 不生成标为已编译的最小例。
- 不能因内部使用Material TextField就宣称此封装及同文件其它类编译或可访问性通过。

### 跨平台及环境适配

- 与Web不同：controller而非DOM值事件；hint是placeholder语义；error颜色、标签排印与边界结构均不一致。
- 必须先修复/分析同文件类型风险、建立真实工程，再讨论组件可运行覆盖。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed-with-risks",
    "locators": [
      "components/flutter/text_field.dart:6-28,32-69,71-93",
      "components/flutter/winery_theme.dart:7-17,89-99"
    ]
  },
  "handwrittenExamples": {
    "status": "not-found",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "environment-block",
    "notes": "Flutter/Dart不在PATH，未找到工程"
  },
  "compile": {
    "status": "not-run",
    "risks": [
      "WuiTextarea.maxLines:null -> WuiTextField.int maxLines"
    ]
  },
  "gaps": [
    "未执行Material断言、IME、焦点、语义树、controller生命周期或渲染检查。"
  ]
}
```

<a id="component-switch-flutter"></a>
## WuiSwitch / flutter

稳定ID：`component.switch`

源码：[components/flutter/switch_widget.dart](./source/components/flutter/switch_widget.dart.txt)、[components/flutter/winery_theme.dart](./source/components/flutter/winery_theme.dart.txt)

### 何时选用

- 仅在工程与SDK建立后审阅由父级value提交的布尔开关源码。

### 何时不用

- 需要非受控defaultChecked、表单reset、原生required/name或已验证键盘/语义的开关。

### 所需上下文

- Flutter material库、MediaQuery与Directionality；父级明确维护value并在onChanged请求后重建。
- 无工程、SDK版本和已编译示例；先检查当前Semantics命名参数兼容性。

### 真实导入与路径基准

- {"path":"components/flutter/switch_widget.dart","syntax":"import 'switch_widget.dart';","relativeTo":"components/flutter","symbols":["WuiSwitch"],"status":"source-path-only-not-compiled"}

### 依赖

- {"import":"package:flutter/material.dart","source":"components/flutter/switch_widget.dart:1","version":"未约束、未发现SDK"}
- {"path":"components/flutter/winery_theme.dart","source":"components/flutter/switch_widget.dart:2"}

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

- {"name":"key","type":"Key?","default":"null","notes":"super.key；无其他属性透传。"}
- {"name":"label","type":"String?","default":"null","notes":"附加Row中的Text；源码没有显式Semantics.label。"}
- {"name":"value","type":"bool","default":false,"notes":"初始化_on，父级值变化时didUpdateWidget同步；不是非受控default值。"}
- {"name":"onChanged","type":"ValueChanged<bool>?","default":"null","notes":"为空时onTap被禁用。"}
- {"name":"disabled","type":"bool","default":false,"notes":"阻止tap并降opacity；未配置Focus.canRequestFocus或Semantics.enabled。"}

### 事件签名

- {"name":"onChanged","signature":"void Function(bool requestedValue)","notes":"启用tap请求!_on；本身不setState切换_on，父级必须提交新value。没有DOM change Event。"}

### 状态契约

- _on初值为widget.value；只在新旧value不同时同步；连续点击但父级不提交时会重复请求同一个反值。
- FocusNode在dispose释放，但没有onKeyEvent/Shortcuts/Actions；Focus存在不等于Space/Enter激活已经实现。
- hasFocus在build读取，未注册onFocusChange触发组件重建，焦点边框更新链路需运行检查。
- 源码Semantics(toggleButton:true, checked:_on)未传enabled；当前官方Semantics构造表没有toggleButton参数，属于待SDK核实的API兼容风险。

### 组合约束

- 整Row在GestureDetector内；轨道固定40×20、旋钮14×14，没有44px最小目标约束。
- 不是FormField，也没有原生Web表单提交、required或reset协议。

### 设计令牌

- WineryColors.ink/paper/graphite、WineryTypography.labelSize、WinerySpacing.elementGap、WineryShape.zero、WineryMotion.feedback。
- 标签12px，固定editorial色；AnimatedContainer与AnimatedAlign用wineryDuration，reduce可返回零时长但未动态验证。

### 允许定制

- 只使用现有label/value/onChanged/disabled；不要注入未声明的checked/defaultChecked/modelValue/focusNode。

### 禁止做法

- 不得把Focus或Semantics源码存在当作键盘/读屏通过。
- 不得把当前源码风险写成已执行的编译失败。

### 跨平台及环境适配

- 相对React/Vue：只有父级value请求/提交路径，无非受控和reset契约；相对Vanilla：不是原生checkbox。
- Web配方已采用16px标签、44px最低label触点和即时换色，这份Dart源码未同步。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed-with-risks",
    "locators": [
      "components/flutter/switch_widget.dart:5-30,35-87",
      "components/flutter/winery_theme.dart:96-99"
    ]
  },
  "handwrittenExamples": {
    "status": "not-found",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "environment-block"
  },
  "compile": {
    "status": "not-run",
    "risks": [
      "Semantics(toggleButton:true)不在本轮读取的当前官方构造表中；工程未约束SDK版本。"
    ]
  },
  "gaps": [
    "未测键盘、焦点重绘、disabled焦点、语义树及尺寸。"
  ]
}
```

<a id="component-modal-flutter"></a>
## WuiModal / flutter

稳定ID：`component.modal`

源码：[components/flutter/modal.dart](./source/components/flutter/modal.dart.txt)、[components/flutter/winery_theme.dart](./source/components/flutter/winery_theme.dart.txt)

### 何时选用

- 仅作为待补齐模态生命周期与焦点契约的布局源码审阅，不作为生产对话框保证。

### 何时不用

- 需要Escape/系统返回、遮罩关闭、Tab闭环、明确初次焦点、触发器恢复、背景不可交互或路由模态语义。

### 所需上下文

- Flutter工程及明确的宿主布局约束；源码本身不调用showDialog、Navigator或Overlay。
- open由父级维护；是否覆盖全屏由父布局决定，不能假定这个普通Widget自动建立模态路由。

### 真实导入与路径基准

- {"path":"components/flutter/modal.dart","syntax":"import 'modal.dart';","relativeTo":"components/flutter","symbols":["WuiModal"],"status":"source-path-only-not-compiled"}

### 依赖

- {"import":"package:flutter/material.dart","source":"components/flutter/modal.dart:1","version":"未约束、未发现SDK"}
- {"path":"components/flutter/winery_theme.dart","source":"components/flutter/modal.dart:2"}

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

- {"name":"key","type":"Key?","default":"null","notes":"super.key；无透传。"}
- {"name":"open","type":"bool","default":"必填","notes":"false时返回SizedBox.shrink；组件不自行改变open。"}
- {"name":"title","type":"String","default":"必填","notes":"用于标题Text与源码Semantics.label。"}
- {"name":"onDismiss","type":"VoidCallback?","default":"null","notes":"仅接在×的GestureDetector.onTap，父级须更新open。"}
- {"name":"body","type":"Widget?","default":"null","notes":"包DefaultTextStyle与顶部padding，不是children参数。"}
- {"name":"footer","type":"Widget?","default":"null","notes":"放在末尾Row内，右对齐。"}

### 事件签名

- {"name":"onDismiss","signature":"void Function()","notes":"只有关闭文字的tap；源码注释说点遮罩关闭，但Container没有对应handler。"}

### 状态契约

- StatelessWidget、open完全由父级维护；关闭渲染分支不含库级触发器焦点恢复。
- FocusScope(autofocus:true)只声明scope自动聚焦，没有选择首个可操作子节点、显式Tab环、Escape或恢复opener的实现。
- 没有背景inert/语义隔离、滚动锁、堆叠顶层规则或路由生命周期协议。
- Semantics(dialog:true)写在源码中，但当前官方构造表没有dialog命名参数；不应把该行当已支持dialog语义。

### 组合约束

- 普通Container/Center/Column，宽384、padding24；无SafeArea、最大高度和滚动容器。
- 关闭×只是GestureDetector+16px Text，没有44px约束或可键盘激活按钮实现。
- 实际模态容器、长内容和焦点策略需要另行实现；此处不伪造最小可运行例。

### 设计令牌

- 使用固定WineryColors.paper/ink/graphite/hairlineHover；遮罩0x661C1C1C、宽384、间距24、标题28等有字面值。
- hairlineHover源值0x661C1C高8位alpha为0；没有dark-console或CSS变量消费。
- 此Modal没有入场动画，也未调用wineryDuration；不能借Web reduce规则宣称其运行表现。

### 允许定制

- 只有title/body/footer/open/onDismiss/key；不存在initialFocus/finalFocus/barrierDismissible/size/scroll配置。

### 禁止做法

- 禁止声称Flutter Modal已具备React/Vue焦点与键盘契约。
- 禁止将Semantics(dialog:true)视作编译或屏幕阅读器通过。

### 跨平台及环境适配

- 需要先解决SDK API兼容和模态路由/焦点管理，再设计跨端适配；不能只复制外观。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed-with-risks",
    "locators": [
      "components/flutter/modal.dart:6-74",
      "components/flutter/winery_theme.dart:7-17"
    ]
  },
  "handwrittenExamples": {
    "status": "not-found",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "environment-block"
  },
  "compile": {
    "status": "not-run",
    "risks": [
      "Semantics(dialog:true)不在本轮读取的当前官方构造表中；未锁定SDK。"
    ]
  },
  "gaps": [
    "未运行编译、路由、键盘、触摸、焦点、语义树或长内容布局。"
  ]
}
```

<a id="component-tabs-flutter"></a>
## WuiTabs / flutter

稳定ID：`component.tabs`

源码：[components/flutter/tabs.dart](./source/components/flutter/tabs.dart.txt)、[components/flutter/winery_theme.dart](./source/components/flutter/winery_theme.dart.txt)

### 何时选用

- 仅在工程与边界验证后，评估本地索引式页签源码；当前只实现tap切换。

### 何时不用

- 需要受控value、稳定业务ID、disabled项、键盘导航、语义选择关系或可变列表安全处理。

### 所需上下文

- Flutter宿主与Directionality；调用者必须保证initialIndex和panels索引有效。
- 没有已建立的运行工程或源码同源调用示例。

### 真实导入与路径基准

- {"path":"components/flutter/tabs.dart","syntax":"import 'tabs.dart';","relativeTo":"components/flutter","symbols":["WuiTabs"],"status":"source-path-only-not-compiled"}

### 依赖

- {"import":"package:flutter/material.dart","source":"components/flutter/tabs.dart:1","version":"未约束、未发现SDK"}
- {"path":"components/flutter/winery_theme.dart","source":"components/flutter/tabs.dart:2"}

### 同源最小示例与状态例

无；不暗示额外API。

### 属性与默认值

- {"name":"key","type":"Key?","default":"null","notes":"super.key；无任意属性透传。"}
- {"name":"labels","type":"List<String>","default":"必填","notes":"显示时大写，不能包含disabled/value等对象字段。"}
- {"name":"initialIndex","type":"int","default":0,"notes":"只在State初始化一次；没有didUpdateWidget同步。"}
- {"name":"onChanged","type":"ValueChanged<int>?","default":"null","notes":"tap后报告索引；即使为空也会setState切换。"}
- {"name":"panels","type":"List<Widget>?","default":"null","notes":"非null时直接索引panels[_active]，没有边界或数量检查。"}

### 事件签名

- {"name":"onChanged","signature":"void Function(int index)","notes":"每次tab tap先更新_active再回调；重复点击激活项也会回调，没有不同值才触发的保护。"}

### 状态契约

- 内部_active为非受控索引；初始值后父级改变initialIndex不会自动覆盖。
- labels增删重排时保持旧索引，没有按业务value恢复或跳过disabled的机制；非null panels存在越界风险。
- 没有Focus节点、roving焦点、箭头/Home/End、TabBar或选中Semantics实现；Flutter不使用DOM ARIA IDs，当前也没有对应的语义与焦点映射。

### 组合约束

- labels和panels按索引配对；只构建当前panel，没有明确keep-alive协议。
- Row不换行、不滚动，没有44px最小触点约束或长标签适配；实际溢出未测。

### 设计令牌

- WineryColors.ink/graphite/hairline、WineryTypography.labelSize/labelTracking；margin32、垂直padding8、panel间距24为字面值。
- 12px大写、editorial固定配色；无dark-console分派，未使用wineryDuration或动画。

### 允许定制

- 仅labels/initialIndex/onChanged/panels/key；不要传Web tabs对象数组、value/defaultValue或disabled等未声明参数。

### 禁止做法

- 不得将有源文件等同于完整Tabs键盘/选择契约。
- 不得提供声称受控的示例，或把未经运行的索引风险写成已观测崩溃。

### 跨平台及环境适配

- React/Vue以稳定value绑定tab/panel，Flutter当前按数字索引且只初始化initialIndex；两者状态与重排语义不一致。
- 只有Widget panel与Web内容形式相近，不能由此推导API/语义等价。

### 验证事实与缺口

```json
{
  "sourceReview": {
    "status": "reviewed-with-risks",
    "locators": [
      "components/flutter/tabs.dart:5-65",
      "components/flutter/winery_theme.dart"
    ]
  },
  "handwrittenExamples": {
    "status": "not-found",
    "testFiles": []
  },
  "aiGeneratedExecution": {
    "status": "not-run"
  },
  "deviceEnvironment": {
    "status": "environment-block"
  },
  "compile": {
    "status": "not-run"
  },
  "gaps": [
    "未测空列表、越界、重排、键盘、语义、布局或状态保留。"
  ]
}
```
