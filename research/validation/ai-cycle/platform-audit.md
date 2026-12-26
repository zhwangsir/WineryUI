# AI 跨平台契约：Vanilla / Flutter 只读审计

## 结论

已完成五核心两端共10条源码契约，以及由 components/registry.json 的22个注册项映射导出的44条 inventory。正式实现口径已经确认：

| 平台 | source-present-unverified | unsupported | 含义 |
| --- | ---: | ---: | --- |
| Vanilla | 11 | 11 | 正式 HTML 模板存在，但本轮未运行；其余没有正式模板/控制器 |
| Flutter | 21 | 1 | 注册组件对应的 Dart 类存在，但未编译/运行；Icon没有实现 |

这不是完成率，也不是四端功能、主题、像素或可访问性通过。

本轮只写 docs/ai/contracts/other-platforms.json 和本报告。没有修改产品CSS、React/Vue/Flutter组件、测试、依赖、配置或共享记录；没有安装SDK、build、全套测试、GUI、commit/reset/stash/push。既有未提交成果保留。

## 审查范围与生成口径

- 五核心逐项读取正式 Vanilla HTML、共享CSS、五份 Flutter 组件及 winery_theme.dart，核对构造参数、回调、状态、焦点、键盘、语义与主题。
- 其他17注册项仅做正式模板/文件/公开类库存映射，不将存在性核对扩大为行为审查。
- inventory 的每条记录包含 id、registryName、framework、sourceFiles、status、notes；以 framework + id 区分同名跨端条目。
- 以 registry 的实际 items 驱动22项，而不是手写一份固定全清单：
  1. Vanilla 从注册项实际 React 源文件名取得对应根类名，在 components/vanilla/patterns.html 用 HTMLParser 读取的 class 集合中核准；Button 对应 wui-btn，Textarea 对应 wui-text-field__textarea。只有模板命中才列正式源码及注册表中真实CSS路径。
  2. Flutter 将注册名横线转下划线定位 Dart 文件；仅使用实际存在的 switch → switch_widget.dart、textarea → text_field.dart 两个例外，再核对公开 Wui 类声明。
  3. TextField 与 Textarea 共用 text_field.dart；Radio/RadioGroup是同一注册项，不能把类数直接当组件数。
  4. site/index.html 的静态展示碎片只作为限制说明，不计正式平台能力；共享CSS存在也不能填补Vanilla控制器缺失。
- reviewedSourceHashes 记录47个被引用/核对文件的 SHA-256。它绑定当前源码和库存快照，不表示47个文件全部经过运行或完整语义审查。
- 所有公开证据使用仓库相对路径；没有写入本机绝对路径、用户名、账号或设备标识。

## 运行条件：当前实际核验

| 项目 | 观察 | 证据或方法 |
| --- | --- | --- |
| 执行环境 | macOS / Darwin | 系统查询；没有使用旧设备或云机结论 |
| Flutter / Dart | 当前PATH均未发现 | command -v无返回路径；Python shutil.which两者均为False |
| Flutter工程 | 仓库未找到pubspec.yaml、pubspec.yml、pubspec.lock | 文件名扫描，无匹配 |
| Flutter入口 | 找到组件Dart文件，没有main/runApp入口 | 仓库Dart清单及声明/入口检索 |
| SDK版本 | 未知 | 没有SDK及版本约束，未安装 |
| Vanilla入口 | showcase/vanilla.html存在 | 实际HTML链接tokens/CSS；vite.config.js:24-26列入多页input |
| Vanilla执行 | not-run | 未启动服务器、build或浏览器；入口接线不是运行证据 |
| Flutter执行 | not-run / environment-block | 未编译、analyze、widget test、设备运行或语义树检查 |

仅在仓库范围判断“未建立可运行Flutter工程”，没有宣称整台电脑或其他项目不存在Flutter工程。

## 五核心 API 与差异

### Button

**Vanilla**：components/vanilla/patterns.html:21-23 是原生 button，使用 wui-btn 与 solid/outline 类；没有JS导出或预绑定点击逻辑。模板未写 type，因此不能继承React/Vue默认 type=button的契约。表单内普通动作须明确type。原生属性直接写到button，不存在props透传层。引用的最小例是现存HTML模板，标为未运行。

**Flutter**：components/flutter/button.dart:8-20 的 WuiButton 参数为 key、必填 String label、variant=WuiButtonVariant.solid、VoidCallback? onPressed、disabled=false。GestureDetector.onTap只在 !disabled 且 onPressed非空时调用，无DOM事件参数。内部只管理_hover；反色条件仅检查disabled，因此onPressed为空仍可进入hover反色。没有Focus、Shortcuts/Actions或显式键盘绑定；Semantics.button不是键盘通过证据。

Flutter仍是12px大写、2.4逻辑像素字距、AnimatedContainer反色；Web共享配方已是16px正常字距、44px最低框、即时反色。两者不能称同配方已验证。

### TextField

**Vanilla**：patterns.html:39-43 的 f1、showcase/vanilla.html:88-92 的 v-email都是静态ID，没有自动去重。label关联存在，但hint段落没有id，input没有aria-describedby；error类不会生成aria-invalid或动态描述关系。input/change事件由应用自行监听并读取DOM值。没有统一value/defaultValue/onChange参数。

**Flutter**：text_field.dart:6-23 仅暴露 label/hint/error/controller/obscure=false/maxLines=1/enabled=true/key。没有onChanged、focusNode、validator、keyboardType、required或原生属性透传。controller是值接口，外传controller生命周期由调用者管理。

- hint进入InputDecoration.hintText，是占位提示，不是Web下方helper段落。
- _underline实际上返回OutlineInputBorder，不能按注释称“仅底线”。
- WuiTextField.maxLines声明为int；同文件WuiTextarea在89行传null，并未使用其minLines字段。记录为源码类型不一致风险，**不是本轮dart analyze实测失败**。
- 输入文字16px/1.6，但标签仍12px大写；错误色WineryColors.error为#B3261E，与WinerySemantic.danger的#A03C32不同。

### Switch

**Vanilla**：patterns.html:55-59是label包裹原生checkbox，role=switch；showcase例带checked初始属性。checked状态由浏览器维护，CSS读取:checked。它没有库级onChanged、defaultChecked/v-model或reset监听闭环。disabled原生属性与视觉wrapper类不是同一件事；仅加类不能禁用。

**Flutter**：switch_widget.dart:5-30 声明 value=false、ValueChanged<bool>? onChanged、disabled=false、label/key。_on从value初始化，只在didUpdateWidget发现父级value变化时更新。tap只是请求!_on，不内部提交新状态；父级不提交时重复点击会请求同一个反值。因此不能写成非受控开关示例。

- FocusNode会dispose，但没有Space/Enter动作或Shortcuts/Actions。
- hasFocus在build读取，没有onFocusChange驱动组件重建；焦点环是否及时更新仍需运行检查。
- disabled未配置Focus.canRequestFocus或Semantics.enabled。
- 轨道固定40×20、标签12px，没有44px最小目标声明。
- 源码写Semantics(toggleButton:true, checked:_on)；当前官方构造表不列toggleButton，列为SDK/API兼容风险，未当作已观测编译失败。

### Modal

**Vanilla**：正式patterns与showcase入口没有Modal实现。site/index.html:168只有固定展示和无handler的关闭按钮；不存在open/onDismiss、Escape、初次焦点、Tab闭环、触发器恢复或背景隔离。契约标 unsupported，sourceFiles/imports/examples/props/events均不填虚构接口；相关CSS/site仅列referenceFiles。

**Flutter**：modal.dart:6-13 的 WuiModal 为必填open/title与可选onDismiss/body/footer/key；open=false返回SizedBox.shrink。只有×的GestureDetector调用onDismiss；注释中的“点遮罩关闭”没有处理器实现。

这是普通Container/Center/Column，不是showDialog、Navigator或Overlay管理的模态路由。FocusScope(autofocus:true)没有建立明确初次子焦点、Escape、Tab闭环、关闭恢复opener或顶层堆叠协议。关闭控件只是16px Text手势，未声明44px目标。固定宽384，无SafeArea、最大高度或滚动容器，长内容风险未运行。

源码Semantics(dialog:true)也不在当前官方构造表中；仅记录兼容风险，不把这行视作dialog语义或编译通过。

### Tabs

**Vanilla**：正式层没有实现。site/index.html:174的两按钮与固定panel没有切换handler、aria-selected、ID关联或roving tabindex，不能升格为组件；契约标 unsupported且无虚构API/示例。

**Flutter**：tabs.dart:5-11 的参数为必填 List<String> labels、initialIndex=0、ValueChanged<int>? onChanged、可选 List<Widget> panels、key。_active只初始化一次，没有受控value，也不响应后续initialIndex变化。tap先setState再回调，重复点击当前项也回调。

没有disabled项、稳定业务value、箭头/Home/End、焦点路由或选中Semantics实现。Flutter不使用DOM ARIA ID，但当前源码也没有相应焦点/语义映射。panels非null时直接索引[_active]，没有范围或长度检查；列表重排保持旧索引。记录越界和状态错配风险，未声称观测到崩溃。Row未换行/滚动，未建立panel保活策略。

## 主题与语义 API 源码风险

components/flutter/winery_theme.dart是静态editorial镜像：ink、paper、graphite、12px label等常量，没有dark-console或Theme.of分派，不读取Web CSS变量。更改Web主题不会自动改变Flutter颜色。字体注册和真实平台回退也未确认。

按Flutter官方Color(int)的AARRGGBB解释，alpha取bits24-31。实际计算：

| 本地源码值 | alpha字节计算结果 | 源码注释意图 |
| --- | ---: | --- |
| Color(0x1A1C1C) | 0 | ink约10% |
| Color(0x661C1C) | 0 | ink约40% |

因此这两个常量是透明alpha，而不是注释所称的10%/40%。这是位运算与官方构造定义的静态结论，不是Flutter像素测量。来源：components/flutter/winery_theme.dart:12-15；https://api.flutter.dev/flutter/dart-ui/Color/Color.html

当前官方Semantics构造参数包含role、checked、toggled等，不含dialog或toggleButton。Modal与Switch中这两个命名实参须在建立明确SDK工程后核实/处理。仓库没有版本约束，**未执行编译器，不给“编译失败已复现”标签**。来源：components/flutter/modal.dart:18-20、components/flutter/switch_widget.dart:48-50；https://api.flutter.dev/flutter/widgets/Semantics/Semantics.html

wineryDuration读取MediaQuery.disableAnimationsOf并可返回Duration.zero；Button/Switch调用它，Modal/Tabs未调用。源码存在不等于动态切换减少动态偏好已验证。

## 需要消除的四端宣传

以下是本轮读取时的文字，不在本分区修改；集成方正在更新registry/manifest时，应同步审视其余入口：

| 文件位置 | 需限定或移除的表达 | 原因 |
| --- | --- | --- |
| site/index.html:72,134,185,206 | 22组件×四件套、全部活体渲染、四生态等价、四生态共享同份CSS | Flutter不是CSS消费者；Vanilla只11正式模板，Modal/Tabs无控制器 |
| PLAN.md:9；PLAN-v2.md:90 | 四生态与多主题全部落地、四端同像素 | 当前库存/运行条件不支持这种验收结论 |
| docs/philosophy.md:23,50 | 四生态等价、换一层tokens四生态源码零改动 | Flutter固定editorial常量且存在与Web token差异 |
| README.md:57,67 | 四生态打勾、源码级文件数与“四生态齐” | 必须拆开源文件存在、正式能力和运行证据；旧文件计数也不能当完成量 |
| showcase/vanilla.html:37 | 25组件支持四种框架 | registry实际22条；正式实现与验证状态应按平台分别列出 |
| showcase/vanilla.html:69-70 | 页面没有一行JS、交互全靠CSS | 同文件58-59行主题按钮内联脚本及122-125行serviceWorker脚本存在；原生简单状态不覆盖Modal/Tabs交互 |

不要用“源码级移植”一句附注抵消其他位置笼统的“四端一致/全部可用”承诺。

## 实际文档验证

已实际执行一次无写入的Python标准库检查，退出码0，输出：

- JSON_PARSE=PASS
- SCHEMA_CURRENT_KEYWORDS=PASS
- ENTRIES=10（framework + id唯一）
- INVENTORY=44（22个registry名称 × 两端，逐项重新映射）
- IMPORT_PATHS=PASS（所有相对路径存在且按relativeTo可解析）
- NO_LOCAL_PATHS=PASS
- REVIEWED_HASH_COUNT=47
- HASH_DRIFT=[]
- HASHES=PASS
- EXIT_CODE=0

当前环境没有python-jsonschema，未安装依赖；校验器只针对docs/ai/contract-schema.json当前实际使用的type/required/properties/items/additionalProperties/const/enum/pattern做递归检查，并拒绝未识别验证关键词。不是宣称运行了通用Draft 2020-12完整测试集。

另行核对unsupported项不带伪sourceFiles/imports/examples/props/events；Flutter导入表达的路径与公开类均真实存在，但标为source-path-only-not-compiled，examples保持空。

本轮没有运行任何产品测试或build，没有AI生成应用执行结果，没有浏览器/移动/读屏/Flutter设备证据。以前Web测试或共享CSS证据不转记成本轮平台执行。

## 集成交接

- 机器契约：docs/ai/contracts/other-platforms.json。
- 本报告：research/validation/ai-cycle/platform-audit.md。
- 集成阶段将按新的React契约补全registry/manifest元数据，保持22项和既有名称/路径。若集成时components/registry.json指纹变化，应只在实际复核该明确元数据差异后更新hash，不盲目刷新所有来源。
- Flutter/Vanilla实现本轮保持只读；能力缺口与SDK阻塞已明确，后续开发与运行验证不属于本次审计交付。
