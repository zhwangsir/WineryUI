# P2 四端与参考资料证据审计

> **这是库级重制前的基线审计快照。** 此后本轮已修复 React/Vue Button、TextField、Switch，以及 Modal/Tabs，并重做首页和核心详情。下方差异用于说明修复动机，不代表最终源码仍有这些问题；当前状态和最终运行证据统一以 `../PROGRESS.md`、`validation/rebuild-tests-final.log` 为准。Flutter 与像素级对比仍未验收。

**结论边界：PARTIAL（源码与清单核验完成；应用运行、Flutter 编译、视觉像素对比未完成）。**

- 唯一目标：当前 Mac 的 `/Volumes/NAS/WineryUI`。本轮 `pwd`、`git rev-parse --show-toplevel` 均返回该路径；HEAD 为 `779c10b42f08ff84c4d17159d7f0e88f258fbf0c`。
- 核验日期：2026-12-11，最终清单快照 02:31:53 HKT（UTC+8）。工作树并行开发中，不是干净 checkout。本报告只新增本文件，不安装、不启动 GUI、不提交，不写 `PROGRESS.md`。
- 只读范围：docs manifest/生成器/registry；四端文件清单和入口接线；Button、Switch、TextField 的实现、共享 CSS、Flutter 主题镜像；基线四份测试；下列九个指定参考来源。
- 未纳入质量判定：并行修改的 App、Glass、Modal、Tabs、Sidebar、根依赖和构建配置的中间态。旧设备的 C:/、ops_bash、旧 job、旧 browser bridge 诊断、Motion 1.19.0、P0/P1 完成比例均不作为当前事实。

## 1. 证据矩阵与三个核心结论

状态：confirmed=本轮直接核验；inferred=源码支持但待执行；unknown=未验证；conflicted=声明与证据冲突。

| 阶段 | 定位 | 实际读取/分支 | 能证明什么 | 状态 |
|---|---|---|---|---|
| 文档数量 | `docs/manifest.json:3–4`；`scripts/build-docs-manifest.mjs:240–245` | JSON 数组与唯一 name 均为 22；初读 count=25，最终 count=22 | 数量字段已由集成方在本轮纠正；不代表新增了组件或四端齐备 | confirmed |
| 文档渲染接线 | `showcase/src/Docs.jsx:298–301,314,331–342` | 标题用 count，章节来自 components.filter().map() | 初读会形成“标题25、目录22”的静态接线差异；修 count 后该差异消除 | confirmed（源码） |
| 四端库存 | `git ls-tree -r --name-only 779c10b`；`components/{react,vue,flutter,vanilla}` | React 30 JSX、Vue 26 SFC、Flutter 21 Dart、Vanilla 一份 patterns HTML | 文件数不等于独立组件数、更不等于可运行覆盖率 | confirmed |
| Web 入口 | `showcase/index.html:30–40`；`src/main.jsx:1–10`；`src/main-vue.js:1–5` | 同页分别挂载 React #root 与 Vue #vue-root | 存在可追踪入口，不证明页面本轮已运行成功 | confirmed / unknown |
| Flutter 入口 | 源码树查找 `pubspec.yaml`、`main.dart`、`*_test.dart`；PATH 查找 | 未找到上述项目文件；flutter、dart 均未在当前 PATH 找到 | 本仓库仍是源码移植层，不能宣称 Flutter 可运行或通过测试 | confirmed（所查范围） |
| 三组件差异 | 本文 §4 的逐项文件/行号 | React Motion、Vue attrs/快照、Flutter widget 与 Vanilla markup 不同 | 共享 CSS 只说明部分样式复用，不推出行为或像素一致 | confirmed |
| 测试 | `tests/button.test.jsx`、`input.test.jsx`、`form.test.jsx`、`table.test.jsx` | 基线 4 份 suite、15 个 it 声明，均为 React | 只能说明断言存在，不能当作执行成功或覆盖率 | confirmed / unknown |
| 指定参考 | 本文 §5 的原 URL | 本轮正文获取；designeer 改用直接 HTTP 解析成功 | 只支持表中读到的内容及一个待应用原则 | confirmed |

**核心结论**

1. **真实文档口径是 22 个条目，而非统一的“25 个四端组件”。** 初始 count=25 是基线事实；本轮最终已修为22。React额外文件、Vue拆分文件、Flutter共文件类、Vanilla样例都不能直接相加成“完成量”。
2. **三组件已有足够源码反例推翻“共享 CSS 即视觉与交互完全一致”。** React额外动效、Vue TextField描述关联的非响应式快照、Flutter边框/状态/键盘接线差异均需单独验收；本轮没有像素截图证据。
3. **运行与交付承诺应设独立闸门。** 本轮只完成清单检查及六个Web源文件的内存解析；未跑应用测试。Flutter当前既缺PATH中的SDK，也缺仓库内可运行工程。九个指定来源均已读到内容，但引用不等于本仓库已落地。

## 2. 数量口径：计算而非沿用历史数字

计算方法：Python `json.loads` 读取真实文件，分别计算 `len(components)`、`len(set(name))`；Git基线清单和当前目录逐文件交叉核对。未执行会写文件的 manifest/token 构建脚本。

| 对象 | 实测 | 限定说明 |
|---|---:|---|
| docs manifest | 22 条，22 个唯一 name | 分类计数：通用4、布局1、数据展示3、数据录入6、反馈7、导航1；合计22 |
| React | 30 个 .jsx 文件 | 22个文档name均有对应文件；未入manifest的8个文件为 carousel、collapse、drawer、dropdown、form、input、pagination、table |
| Vue | 26 个 .vue 文件 | 22个文档name可按文件名大小写匹配；此外 Form/Input/Table，以及单独的 radio-group.vue；文件拆分不能当作新增文档条目 |
| Flutter | 21 个 .dart 文件 | 20个组件文件 + winery_theme.dart；正则匹配到22个公开 Wui Widget类（radio.dart、text_field.dart各含两个）；Icon无对应Dart文件 |
| Vanilla | patterns.html + README.md | patterns实际包含 Button、TextLink、SectionLabel、HairlineCard、TextField、Textarea、Checkbox、Switch、Badge、PullQuote、Divider 共11类markup；不是22个独立实现模块 |
| 共享CSS | 43 个 .css 文件 | 样式文件库存，不等于43个完整组件；不据此推断四端功能覆盖 |
| registry | 22 items | 所有登记file路径存在；登记目标含react/css/vue，未含flutter。路径存在不代表复制后依赖齐全或可运行 |

manifest的22个name：button、link、section-label、divider、hairline-card、badge、pull-quote、text-field、textarea、checkbox、switch、radio、select、alert、progress、skeleton、tooltip、modal、message、tabs、empty、icon。

**本轮时间边界：** 基线 `git show 779c10b:docs/manifest.json` 与首次读取均为 count=25 / 数组22；02:31最终读取为22/22/22。生成器本来使用 `components.length`（242行）。最终读取时generator字符串仍标注“2026-12-09”；本轮保留这个历史来源日期，未重新核验全部props，不能把日期字符串当作当前完整审查证明。

## 3. 入口、测试与实际执行记录

### 3.1 入口接线

| 端 | 源码入口链 | 本轮可证明的范围 / 阻塞 |
|---|---|---|
| React | 根package的 `dev/build/preview` → 根Vite配置root=showcase → index.html → main.jsx → App；docs.html另有main-docs.jsx | 根配置及依赖正在集成；只确认文件/脚本接线，不运行全站，也不判中间态失败 |
| Vue | index.html同时加载main-vue.js → createApp(App).mount('#vue-root') → showcase/src/vue/App.vue | 不是独立Vue站点；main-vue.js:4明确依赖main.jsx全局载入tokens。App.vue:2–21含组件导入，81–85含本次TextField/Switch示例 |
| Vanilla | showcase/vanilla.html（Vite多页input含vanilla）及 components/vanilla/patterns.html | link样式、原生button/input/checkbox是可追踪静态路径；没有本轮浏览器交互验证；vanilla.html:122–125还有service worker注册，不能照抄“没有一行JS”的文案 |
| Flutter | components/flutter/*.dart 相互导入 winery_theme.dart | 查找排除 `.git/node_modules/.maintenance/dist/.cache` 的仓库源码树：未见pubspec.yaml、main.dart、*_test.dart；无本仓库启动/test命令可据此认定通过 |

根Vite配置 `vite.config.js:8–30` 和package脚本属于本轮在改工作树，仅用于解释当前意图，不当成稳定发行契约。未启动服务、未运行旧 `cdp-check.*`。旧CDP脚本绑定固定9222页面ID，且只读console/HTML长度（`cdp-check.cjs:2–14`、`cdp-check.py:7–21`），不是跨端断言或像素基线。

### 3.2 测试覆盖是“断言范围”，不是覆盖率

基线 `779c10b` 下4份测试共15个 `it(...)` 声明，由读取后计数得到：Button4 + Input4 + Form3 + Table4。

- Button：文字渲染、outline文字、disabled属性、class；**没有**点击/键盘/hover/reduced-motion/像素断言（`tests/button.test.jsx:4–25`）。
- Input：placeholder、password、clear按钮存在、disabled；测试的是 `components/react/input.jsx`，**不是TextField**（`tests/input.test.jsx:2–23`）。
- Form：标签、必填星号、submit回调；TextField只作为子元素出现，没有hint→error、重复label、描述关联更新或焦点行为的专项断言（`tests/form.test.jsx:2–39`）。
- Table：数据、表头、分页文字、checkbox数量（`tests/table.test.jsx:15–39`）。
- `vitest.config.js:16–20` 配置jsdom和setup；没有本轮coverage产物或分支/行覆盖率测量。
- 最终目录还出现并行新增的 glass-webgl2/home/modal/sidebar/tabs 测试；只记录存在，未审其断言、未运行，既不计入基线结果也不判失败。在本轮所查测试文件名/导入范围内未发现Vue、Flutter、Vanilla的专项suite，也未发现Switch专项suite。

### 3.3 本轮真正执行了什么

| 检查 | 结果 | 不可外推 |
|---|---|---|
| Git身份/差异、JSON清单计数、登记路径存在性、SDK PATH探测 | 完成；记录见本报告 | 不等于build/test通过 |
| Node版本 | 实机 `node --version` = v22.23.2 | 不等于全部依赖可解析 |
| 已安装包元数据最终读数 | motion 15.0.2、React 19.3.1、Vue 3.5.47、Vitest 3.2.7、jsdom 26.1.0 | 仅文件内version值；不引用旧Motion版本，不将安装中瞬时缺包认定为失败 |
| React Button/Switch/TextField | esbuild.transform在内存解析3份JSX，全部无解析错误 | 未执行组件、未加载完整应用 |
| Vue Button/Switch/TextField | @vue/compiler-sfc parse + compileScript + compileTemplate在内存执行3份SFC，全部无编译错误 | 不验证响应式结果、DOM交互或视觉 |
| 单元测试/应用build/浏览器交互 | **未执行**；避免写缓存/产物及干扰并行集成 | 不报告通过数、失败数或完成比例 |
| Flutter analyze/test | **BLOCKED**：PATH中flutter/dart均未找到；仓库无Flutter工程入口 | 不是“已证明全部Dart编译失败”；未安装SDK |
| 视觉像素对比 | **未执行**：未打开GUI、未截图、未设字体/DPR/视口/动画时间基线 | 历史PNG、共享CSS、语法检查都不是本轮像素证据 |

本轮不依赖“旧browser bridge未启动”的历史判断。集成方反馈本轮browser new_tab/snapshot成功属于其独立执行记录；本审计没有自行复现GUI，因此既不声称浏览器不可用，也不把他方记录写成本审计视觉结果。

## 4. Button / Switch / TextField 的当前差异

以下均是**源码对比**。三个组件四端文件对基线的限定 `git diff` 为空；因此不是拿并行修改中的Modal/Tabs等来报错。表中的运行影响若未执行，一律保留为待证假设。

### Button

- **React额外缩放，Vue/Vanilla没有该接线（confirmed）。** React使用motion.button，普通hover=scale 1.02、tap=0.97，disabled或reduced时不设该变换，transition硬编码0.16秒（`components/react/button.jsx:13–23`）。Vue是原生button（`components/vue/button.vue:4–14`），Vanilla是两种原生button（`components/vanilla/patterns.html:21–23`）。共享CSS只覆盖反色、focus outline和disabled opacity（`components/css/button.css:21–55`），不能抹掉Motion差异。
- **文档时长存在矛盾（conflicted）。** docs Button写200ms/navigation（`docs/manifest.json:10`），CSS实际取feedback，而editorial该值160ms（`components/css/button.css:21–23`；`tokens/dist/wineryui.css:138–141`）。本轮不替使用方决定应保留哪套节奏。
- **Flutter已有部分改进，不能照抄旧缺陷单（confirmed）。** 已有Semantics(enabled/button/label)、WinerySpacing与wineryDuration（`components/flutter/button.dart:35–52`；`winery_theme.dart:96–99`）；但本实现无显式Focus/键盘激活路径，也没有disabled的Opacity。hover反色判断只看disabled、不看onPressed是否为空；outline的未填充背景是paper，不是Web的transparent（`button.dart:31–35,54–67`）。这些是源码差异，实际键盘/语义树/绘制需Flutter测试。
- **原生表单type没有统一默认（confirmed）。** 三个Web样例/包装默认未显式写type；React rest/Vue attrs可由调用方补。应先确立“普通按钮不意外提交”的契约，再测表单内默认行为。

### Switch

- **状态和动画并非同一机制（confirmed）。** React的inner处理defaultChecked，checked存在时读受控值，handleChange更新非受控状态并调用外部onChange；滑块Motion spring且内联transition:none（`components/react/switch.jsx:10–37`）。Vue仅声明label/id/required并向原生input透传attrs，没有modelValue/update:modelValue的显式契约（`components/vue/switch.vue:4–14`）。Vanilla由原生checked和相邻CSS选择器驱动（`patterns.html:49–58`；`components/css/switch.css:41–47`）。
- **disabled视觉不等于native disabled（confirmed，限定本库样式）。** CSS有 `.wui-switch--disabled`（78–81行），但React/Vue包装没有因disabled自动附加该类；全仓相关CSS/模板搜索只命中这条class规则。原生input禁用与轨道透明度是两项不同验收。
- **required只写ARIA（confirmed）。** React/Vue均消耗required并设aria-required，未向input设置原生required（React10、28行；Vue6、11行）。表单约束验证不能靠ARIA代替；本轮未执行submit复现。
- **Flutter不是旧报告所述“无focus/disabled/语义”（confirmed）。** 当前有Focus、Opacity、Semantics和reduced-motion duration，AnimatedContainer也不再同时传color和decoration（`components/flutter/switch_widget.dart:35–73`）。
- **Flutter仍有待证的接线风险（inferred）。** `_on`仅初始化及didUpdateWidget同步；tap只回调，不setState，必须由父级更新value。FocusNode.hasFocus用于绘制，但没有onFocusChange/listener触发重绘；也无显式Space/Enter处理。enabled用“非disabled且有callback”，opacity只用disabled，语义只设toggleButton/checked。需键盘和语义树测试，而不是直接判定符合/违反无障碍标准（同文件18–25、35–52行）。
- **可直接读取的尺寸配方差异（confirmed）。** Web label gap为baseUnit×1.5，Flutter用elementGap；当前editorial分别为12与8逻辑单位；Web标签有uppercase/weight/tracking，Flutter该Text只显式设size/color（`switch.css:5,55–60`；`switch_widget.dart:76–78`；`winery_theme.dart:49,55`）。不把名义40×20尺寸当作最终像素测量。

### TextField

- **React有额外DOM/动效（confirmed）。** label上移/缩放、叠加focus底线、hint/error出入动画；Vue与Vanilla是更直接的label/input/p结构（`components/react/text-field.jsx:20–76`；`components/vue/text-field.vue:11–24`；`patterns.html:38–47`）。
- **Vue描述关联可能在属性更新后陈旧（inferred）。** inputId与describedBy在setup读取props后成为普通const，并非computed；template中的error/hint却继续读取props。初始hint后改error的最小用例应检查aria-describedby是否仍指向已移除hint（`components/vue/text-field.vue:6–8,18,22–23`）。React每次render重算关联，但两端由label派生ID，重复label存在重复ID风险（React15–16行、Vue7行）。
- **React外部焦点回调会覆盖内部状态处理（confirmed接线；影响待运行）。** input先写onFocus/onBlur，随后展开rest（`components/react/text-field.jsx:34–42`）；传入外部同名handler时内部setFocused不会自动合并。Vue无上述Motion状态，但attrs事件透传还需独立契约。
- **Vanilla示例缺少hint/error关联属性（confirmed）。** patterns中hint/error段落没有关联ID，input没有aria-describedby/aria-invalid；不是React/Vue包装的同一可访问性接线（`patterns.html:39–47`）。React/Vue required也仅用于ARIA，未设native required。
- **Flutter边框、文案位置与字阶不同（confirmed源码）。** `_underline`实际构造OutlineInputBorder，不是只画底线；hint映射hintText而非Web下方提示段。Flutter正文16、height1.6、纵padding=baseUnit×1.5，Web正文14、line-height1.7、padding=baseUnit×1（`components/flutter/text_field.dart:25–28,39,54–64`；`components/css/text-field.css:18–28`；`tokens/dist/wineryui.css:118–127`）。不把此判断写成已截图看到的现象。
- **错误色来源没有统一（confirmed）。** TextField实际用WineryColors.error=#B3261E；theme另有WinerySemantic.danger=#A03C32，Web editorial danger也是#a03c32（`text_field.dart:58–62`；`winery_theme.dart:16,90–93`；`tokens/dist/wineryui.css:90`）。
- **同文件阻塞线索（inferred，待analyze）。** WuiTextarea给WuiTextField的int maxLines传null，minLines声明后未传递（`text_field.dart:13,22,73–89`）。这是具体类型/行为风险，不冒充本轮Dart分析器输出。

**历史结论处理：** `research/consistency-audit.md:25,253` 的“共享CSS所以完全一致”不能继承；其Flutter“无reduced motion/语义/disabled”的概括也与当前局部实现冲突（该历史文档未改）。反之，发现当前有Focus或Semantics包装也不能直接升级为“键盘/读屏已通过”。Flutter主题文件自述为手动JSON镜像（`winery_theme.dart:3–5`），不等于Web CSS实际被Flutter执行。

## 5. 指定参考来源：本轮访问、读到内容与一条应用原则

仅下表为本轮指定来源证据。页面正文获取不等于点过其中demo、不等于已安装/运行任何工具。四个官方组件页及style-atlas使用web_fetch正文（缓存优先，未另作HTTP实时性保证）；其余指定来源用crawl_only，designeer例外详列。**不引用历史learning-log来证明本轮学习；不抄目录总数、stars或下载量。**

| 来源与准确URL | 实际访问/读到的内容 | 本轮可应用的一条具体原则（建议，未改代码） |
|---|---|---|
| Element Plus官方：https://element-plus.org/zh-CN/component/button.html | 成功获取Button正文；有禁用、loading示例，API列出native-type默认button | 给Winery Button写明普通button与submit的原生type契约，并用表单内点击测试验证；不只展示外观变体 |
| Ant Design官方：https://ant.design/components/switch-cn | 成功；正文区分Switch即时改变与Checkbox通常配合提交；API区分checked/defaultChecked、onChange | 文档和测试明确Switch受控/非受控状态所有者，验证回调后是否需要父级更新，不把“能点”当作状态管理完成 |
| TDesign官方：https://tdesign.tencent.com/vue-next/components/input | 成功；“不同状态”分别演示disabled/readonly、status与tips；API区分value与defaultValue | TextField验收同时检查状态及提示文字关联，至少覆盖hint切error和readonly/disabled差别，不只测placeholder存在 |
| Arco Design官方：https://arco.design/react/components/button | 成功；loading段明确加载中不触发点击，API另有loadingFixedWidth | 将“视觉忙碌”和“禁止重复触发”分开验收；未来如加入loading，必须有回调次数断言，不能只增加spinner |
| style-atlas：https://weepwood.github.io/style-atlas/ | 成功；动效实验室说明反馈不阻塞后续操作，支持系统prefers-reduced-motion及手动覆盖，减少动画仍直接显示结果 | 三组件对照fixture固定普通/减少动画两种模式；结果状态独立于动画可见，不把固定毫秒数当作跨端一致性的全部标准 |
| stylekit（指定仓库）：https://github.com/AnxForever/stylekit | 成功（crawl_only）；README写每套风格含令牌、组件配方、Tailwind约束、示例，并明确不保证产出直接可上线 | 将Winery风格契约拆成token值、组件配方、可检验约束；对“已集成/已验证”另列证据，不能以引用风格包替代本项目验收 |
| designeer（指定页）：https://designeer.org/zh/inspiration | web_fetch因正文体积限制失败；本机标准库HTTP只读请求该**同一URL**最终HTTP200，HTMLParser去除script/style/svg后读到“灵感画廊/界面设计/设计阅读”，含按区块研究与UI Playbook状态说明。没有运行页面JS | 在研究记录中分开灵感示例、实现工具和规范依据；本次三个控件只把可回溯的状态规则纳入验收，不用画廊收录当作行为保证 |
| fehub（指定站）：https://fehub.app | 首次请求被新消息打断；重试crawl_only成功。正文有技术/动画/UI设计等标签，tweakcn条目明确“实时预览和代码生成” | 对可复制样例要求“预览状态和导出代码同源”的契约检查，不因工具导航收录就断言生成代码正确；本轮未访问其外链工具 |
| uiskills（指定站）：https://uiskills.design/zh | crawl_only成功；正文明确每个来源说明值得观察什么并附原站链接；案例区区分截图、设计观察和原站参考 | 每条研究结论附“观察点+准确URL+获取状态”，与本仓库实现证据分列；不把参考站的案例数或安装量作为项目完成证明 |

早期探索曾访问stylekit官网风格页及同名ui-skills.com、designeer其他路由；它们**不替代**上表指定URL，也不计入指定来源的完成判断。指定designeer页面本轮已用只读HTTP恢复正文读取，因此不是仍然打不开；这里只保留工具限制造成的真实失败记录。所有应用原则是本报告的有限建议，不宣称来源作者提出了WineryUI专用实现规范。

## 6. 下轮仅三个有界任务

三项都避开当前App/Glass/Modal/Tabs/Sidebar与根依赖并行区；开始前重新固定revision和工作树。下面是下一轮授权范围建议，不是本轮实施记录。

### T1 — 文档/注册表的真实性闸门（不扩组件数量）

- **影响：** 防止已纠正的count回退，避免把React示例包装成四端均有的实现/验证承诺。
- **文件：** `scripts/build-docs-manifest.mjs`、`docs/manifest.json`、`components/registry.json`、`showcase/src/Docs.jsx`、新增 `tests/docs-manifest.test.js`。仅处理现有22个文档条目及本次三组件的声明；不顺手新增8篇组件文档、不改App。
- **可证伪验收：** count等于components.length且name唯一；每个登记路径存在；每个条目分列各端“源码/示例/运行/视觉”状态；Button时长及Switch状态所有者与实际源码不冲突；生成日期不得暗示未做过的props复审。测试刻意把count改错或路径改成不存在值时必须失败。
- **阻塞/交接：** count=22已由集成方修好，不重复修复；generator日期保持历史来源，不暗示本轮重审全部API。测试可用现有Node环境；若测试配置尚在集成，先交纯只读断言，再由集成方执行。

### T2 — Web三个控件的状态与语义契约（先行为，后像素）

- **影响：** 解决TextField描述关联/事件合并风险，明确Switch状态所有者和disabled/native required，阻止“共享CSS即全部一致”的回归。
- **文件：** `components/react/{button,switch,text-field}.jsx`、`components/vue/{button,switch,text-field}.vue`、对应三份 `components/css/*.css`、`components/vanilla/patterns.html`；现有 `tests/button.test.jsx` 与新增 `tests/core-controls-react.test.jsx`、`tests/core-controls-vue.test.js`、`tests/core-controls-vanilla.test.js`。不动其他组件和根依赖。
- **可证伪验收：** 受控Switch父级更新与default初值分别测；disabled时回调次数为0且状态不变；TextField由hint→error→无提示后描述ID始终指向存在节点；同label两个实例ID不重复；外部onFocus/onBlur和内部焦点逻辑都执行；普通Button在form内不意外提交；required表单语义按明确契约测试。普通/减少动画两模式的最终状态相同，并明确记录是否保留React专属动效。
- **阻塞/交接：** 需在依赖集成稳定后运行jsdom/框架测试；测试不能证明布局。像素比较另需获准浏览器执行、固定主题/字体/视口/DPR/动画时刻，同状态截图及差异图；本轮没有这类证据，不设虚构通过率。

### T3 — Flutter三控件最小可运行验证包（SDK门禁优先）

- **影响：** 把“有Dart文件”升级为能分析/运行的证据；优先验证TextField/同文件Textarea类型、Switch键盘/受控同步、Button禁用/语义接线。
- **文件：** `components/flutter/{button,switch_widget,text_field,winery_theme}.dart`；拟新增 `components/flutter/pubspec.yaml`、`components/flutter/test/core_controls_test.dart`、`components/flutter/example/pubspec.yaml`、`components/flutter/example/lib/main.dart`。只承载本次三控件，不把其余Flutter组件整体重写。
- **可证伪验收：** 在明确记录版本的Flutter SDK环境执行analyze及test；maxLines/minLines不存在当前null→int风险；开关父级重建更新value后语义checked同步，Space/Enter、禁用时回调次数有断言；焦点变化有可观测绘制更新；减少动画为零时长且状态仍可达。TextField底线/提示位置/错误token先选择明确规范，再在固定字体和像素密度下建golden，不宣称天然等同Web。
- **阻塞/交接：** 当前PATH没有Flutter/Dart且无工程脚手架，故本项执行BLOCKED。需指定已备好SDK的执行环境或单独获得安装授权；不能因缺SDK在本轮私装，也不能用另一环境文件未同步的结果代替本Mac仓库验证。

## 7. 可复核边界

- 本轮已运行的只读计算：manifest数组/唯一值/分类计数；Git基线源文件计数；registry文件存在性；测试it声明计数；六份Web源码内存解析；当前PATH/包version读取。
- 无覆盖率、性能数据、截图差异率、P0/P1完成比例。未知不按通过处理，旧记录也不按当前失败处理。
- 核心源码SHA-256前12位（用于识别之后的变化，不是发布签名）：React Button `1c838ef85fd8` / Switch `07920624ded9` / TextField `1cde3b4a4e29`；Vue Button `a46d5465e9be` / Switch `784df41266ce` / TextField `7a2922ccf05d`；Flutter Button `54a9145af595` / Switch `ef05087f11b2` / TextField `1e75050a2735` / Theme `2832c57594ef`。
- 后续若因代码改变使报告过时，应按源码指纹重新核验，不反向篡改这次观察。

## 8. 第二轮参考补充（2026-12-10 PST / 12-11 HKT）

以下为后续追加，不改写上方九来源与源码基线。落地结果和最终源码摘要以 `../PROGRESS.md` 与本轮独立验证记录为准。

| 本轮实际读取 | 采用原则与对应改动 | 明确未采用 |
|---|---|---|
| https://base-ui.com/react/components/switch | 可访问名称不可省略；checked/defaultChecked分开受控/非受控；form标识实际表单归属。Winery继续使用原生checkbox+label，并验证本地form.reset后DOM、ARIA及下一次change一致，包含外置form归属与取消reset。 | 不安装Base UI、不复制其`onCheckedChange(checked,eventDetails)` API。Winery现有React/Vue回调仍从原生事件`event.target.checked`读取值。官网只提供对照原则，本地reset缺陷及修复由本仓库真实测试证明。 |
| https://ui.shadcn.com/docs/components/base/switch.md | 手工使用步骤区分依赖、复制源文件、调整导入路径。Vue示例把真实SFC同时用于编译预览与raw复制，展示原文件位置；React仅提取实际demo函数与必要导入，明确路径相对当前仓库。 | 不引入其组件依赖、Tailwind类或预设风格；不宣称复制到任意项目任意路径即可运行，也不把示例源码等同于完整依赖包。 |

以上页面的当前正文已复核。它们不是Winery API的权威替代，更不是Flutter、触屏或视觉一致性的通过证据。

## 9. AI优先资料组织与复现边界（2026-12-10 PST / 12-11 HKT）

本轮只读巡检已实读以下官方页，以下为采用原则，不是额外依赖或服务接入。

| 来源 | 采用 | 不采用/不推断 |
|---|---|---|
| https://ui.shadcn.com/docs/registry | 现有registry继续作为登记来源；稳定name、真实文件与依赖分开，机器目录复用既有登记而不重写22项清单。 | 不引入Tailwind、CLI或组件依赖；有效JSON不是安装或复制运行的证明。 |
| https://ui.shadcn.com/docs/registry/registry-item-json | 使用条目meta/docs表达AI资料和平台来源，区分文件存在、契约复核与执行状态。 | 不从React文件列表推断Vue不存在；不从Dart文件存在推断Flutter通过。 |
| https://motion.dev/docs/ai-kit | 将当前API、推荐示例真实源码、动态参数、性能/清理约束和验证记录组成代理可消费资料。 | 不依赖付费例子、MCP或外部AI账号；当前任务不增加外部服务。 |
| https://motion.dev/docs | React/JS与Vue的实际依赖和导入入口必须分列。 | 本仓库只有motion15.0.2，没有motion-v；不机械改写React语法后宣称Vue动画能力等价。 |

### 实际落地方向

- 五核心分别编写React/Vue来源绑定契约，最小例引用实际编译示例；Vanilla/Flutter按正式实现和运行条件单列，静态site片段不升格为行为实现。
- 动效页面与机器目录消费同一纯元数据目录；未补完整契约仍标metadata-only。Glass保持合成纹理边界，禁止写任意DOM采样或真实DOM折射。
- `llms.txt`、`rules/SKILL.md`与AI使用手册互相接入；任务式生成必须再走真实导入、状态、焦点、构建与页面验证。已有手写样例与schema检查不计入新AI复现。
- 同步五核心registry/manifest及生成脚本，防止旧12px/大字距和Modal fade+rise文字在下次生成时回流。主题Button说明同步但运行时token值不变。
- 同步主题说明时发现原token生成器会丢掉dist中历史兼容尾部。已把原尾部作为 `tokens/compatibility.css` 明确输入再生成，runtime CSS SHA恢复为第二轮基线的完全相同字节；未借机重写原有兼容行为。

具体完成项和失败/修正证据以当前 `PROGRESS.md`、`research/validation/results.json` 与 `docs/ai/verification.json` 为准。本节不宣称全库、四端、移动/读屏、现场reduced-motion或GPU验收。

## 10. AI阶段收口的公开参考复读（2026-12-11 HKT）

以下来自本轮只读参考核验的交接；采用资料结构和验收维度，不把外部实现当本库能力。

| 官方来源 | 采用原则与本库边界 |
|---|---|
| https://base-ui.com/react/components/input 、https://base-ui.com/react/components/input.md | 任务场景、语义名称、原生元素、受控/defaultValue、精确事件、CSS Modules例子及状态表适合资料组织。其onValueChange(value,eventDetails)不是WineryUI API；不引入Base UI、Tailwind或render API。 |
| https://vuejs.org/guide/components/v-model.html | 组件v-model需要modelValue/update:modelValue或具名协议。当前WuiTextField仍是:value+@input并同步读取event.target.value，不虚构v-model/onValueChange；WuiSwitch的update:modelValue是boolean，change是原生Event，两种载荷不能互混或延迟读取target。 |
| https://www.radix-ui.com/primitives/docs/components/dialog 、https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ | 初始焦点要依内容与流程选择；检查双向Tab、Escape、合理还焦、可见关闭按钮、名称与可选说明。复杂结构不机械拼成aria-describedby；aria-modal本身不证明背景隔离或辅助技术完整可用。当前两端契约明确不保证自动背景inert、滚动锁或Portal，不因JSDOM通过就宣称补齐，也不引入Radix依赖。 |

05:37续接复读 https://ui.shadcn.com/docs/registry/registry-item-json ：后续AI复制/组合资料应区分files.path（来源）与target（落地路径），区分npm dependencies和registryDependencies；跨库依赖分别固定版本，不假设引用版本自动继承。这里只采用资料精确性原则，不在本轮引入shadcn CLI/Tailwind，也不声称WineryUI自有schema已兼容该协议。

Element Plus Input页这轮因资源过大未取回，未计作研究完成。上述资料不替代当前组件源码审阅、真实生成尝试、构建和页面证据；本轮不为迁就错误生成代码而改变组件API。

## 11. 浏览器恢复后的减少动态证据边界（2026-12-11 06:07 HKT）

恢复输入 `validation/ai-cycle/browser-recovery-20261211.json` 附有官方来源核验：https://motion.dev/docs/react-accessibility?platform=react 。官方说明 `reducedMotion="user"` 会关闭 transform 与 layout 动画，但 opacity、backgroundColor 等仍可保留；`useReducedMotion` 用于定制各自的策略。这里采用分层验收原则，不改变依赖或照搬示例导入路径。

本轮三页各观察375×812深色+reduce、768×1024浅色+normal、1440×1000浅色+normal，共9个主场景；CSS视口/媒体信号来自页面观察，截图像素是另一维度。不能把reduce=true等同于所有动画停止或无障碍通过，也不能将这9种场景写成完整尺寸×主题×媒体矩阵。React的关键交互在reduce=true下；Vue必填在normal下、Modal与Tabs在reduce下。后续仍应分别检验每个效果的动画、滚动与过渡策略，不升级未验证效果或平台。

九张-full主图的逐图视觉审阅来自该输入记录，记录合并时另核对文件SHA与PNG尺寸；旧449外壳及裁切图明确排除。Modal双向Tab、Escape与还焦的实际操作不新增背景inert、滚动锁或Portal/Teleport，也不代替读屏、触屏、跨浏览器、GPU或Flutter验收。历史连接超时保留；其原因未确认，不将恢复归因于未验证的权限或服务变化。

