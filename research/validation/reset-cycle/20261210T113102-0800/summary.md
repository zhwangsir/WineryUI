# Switch form.reset() 本轮验证与修复

**结果：限定范围已修复并验证。新的行为 RED 为4项失败；相同示踪修后4项通过；最终单文件定向回归35项通过，进程退出码0。** 不引用此前通过记录作为本轮证据。

## 范围与身份

- 仓库：`/Volumes/NAS/WineryUI`，HEAD `779c10b42f08ff84c4d17159d7f0e88f258fbf0c`。
- 独立证据目录：`research/validation/reset-cycle/20261210T113102-0800/`。
- 本轮时间：2026-12-10 11:31–11:41，America/Los_Angeles（UTC-08:00）；每次运行的精确起止时间保存在对应JSON中。Vitest原始日志自身的显示时区未改写。
- 只修改三个已授权源码/测试文件：`components/react/switch.jsx`、`components/vue/switch.vue`、`tests/core-controls.test.jsx`。其余新文件均是本目录的证据、快照及本轮增量补丁。
- 保留任务开始前所有未提交实现；未改根配置/依赖/CSS/Docs/示例/接力记录；未浏览器、未build、未提交。

## 先获得的真实缺陷

基线运行 `tracer-red.log` 第8–18行保存了完整状态/事件轨迹。每个React/Vue用例均实际调用原生 `form.reset()` 与 `input.click()`，没有mock重置逻辑。

| 基线组件 | 初始→点击→reset | 下一次点击 | 分类 |
|---|---|---|---|
| React，defaultChecked=false | false→true→原生false，但ARIA仍true | 原生change累计2次，组件onChange仍只有1次 | behavior_failure：状态分裂，并丢失下一次组件回调 |
| React，defaultChecked=true | true→false→原生true，但ARIA仍false | 原生change累计2次，组件onChange仍只有1次 | behavior_failure：同一缺陷的另一布尔边界 |
| Vue，defaultChecked=false | false→true→仍true | 再点击变false，没有回到预期重置周期 | behavior_failure：未恢复初值 |
| Vue，defaultChecked=true | true→false→仍false | 再点击变true，没有回到预期重置周期 | behavior_failure：未恢复初值 |

证据：`tracer-red.log`、`tracer-red.json`。退出码1，4 failed / 20 skipped；两个实现的SHA-256与本轮基线一致，运行期间未改源文件。

## 最小修复与已验证契约

两个实现均捕获当前关联表单的reset，在原生默认动作结束后的微任务中同步状态：

1. **非受控**：恢复挂载时的defaultChecked；不是重置成“最近点击后的值”。后续改defaultChecked不会改写该初值，保持此前“仅初始化一次”的契约。
2. **受控**：React checked、Vue checked/modelValue的最新props继续拥有状态；reset不代替父级提交。
3. **取消**：在所有reset监听器有机会执行后检查defaultPrevented；即使在document冒泡阶段才取消，也不改当前状态。
4. **事件**：reset不派发change，也不发Vue update:modelValue；真正每次点击恰好一个原生change和一次组件onChange/对应模型请求。
5. **表单归属**：每次事件读取input.form，支持form属性指定的外部表单及归属变更，忽略无关表单。
6. **生命周期**：卸载移除监听并使已排队任务失效；React原生input ref仍可取得节点，卸载后置空。
7. **一致性**：React用公开的input.checked赋值同步原生状态，避免reset后下一次事件被陈旧状态吞掉；没有访问React私有字段。

本轮新增15个重置用例：默认值真假4项；React checked、Vue checked/modelValue受控3项（每项覆盖真假及父级更新）；晚取消reset真假4项；外部表单/归属变化/重复reset/禁用2项；排队reset时卸载2项。

## 新运行记录（真实退出码）

| 记录 | 范围 | 实际结果 | 退出码 |
|---|---|---|---:|
| tracer-red.log / .json | 4条原始示踪 | 4失败，20跳过 | 1 |
| tracer-green.log / .json | 同样4条示踪、同样测试指纹 | 4通过，20跳过 | 0 |
| reset-boundaries-green.log / .json | 扩展15条重置边界 | 14通过、1失败，20跳过 | 1 |
| reset-boundaries-verified.log / .json | 修正卸载夹具后同15条边界 | 15通过，20跳过 | 0 |
| targeted-final.log / .json | 仅core-controls.test.jsx整文件 | 35通过、无跳过 | 0 |

**中间失败未隐藏：** `reset-boundaries-green`虽然文件名含green，实际退出码为1，不能视为通过。其唯一失败是卸载测试再次调用已脱离文档的旧form.reset()；React保留的原生子树仍可被该原生操作重置，不能将其误认为组件的迟到回写。夹具改为在排队重置后卸载，等待微任务，再断言节点已脱离文档且没有被组件改变；不再发第二次原生reset。此项修正只改测试，没有再改生产实现。归类为test_failure。

### 可复跑的定向命令

工作目录为仓库根。

- 重置边界：`npm test -- tests/core-controls.test.jsx --no-cache --configLoader runner --maxWorkers 2 --reporter verbose -t "Switch form reset cycle"`
- 最终文件回归：`npm test -- tests/core-controls.test.jsx --no-cache --configLoader runner --maxWorkers 2 --reporter verbose`

`run-targeted.py`为本目录留证脚本，记录命令、工作目录、起止时间、真实子进程退出码、运行前后指纹。每个phase必须使用新名称，拒绝覆盖旧证据。`verification.json`确认所有运行的前后指纹一致、交付源码与最终测试源码一致，且限定文件的git diff --check退出码为0。

## 最终源码指纹（SHA-256）

| 文件 | SHA-256 |
|---|---|
| components/react/switch.jsx | 836f063fdc6385c9881de2b455277d51bb0bbfe9efc663a0aca885816123dc87 |
| components/vue/switch.vue | 9361ae4f17d2e0a1d9b6f7476aac462a50f13908f7fab32a5340f3d29a343234 |
| tests/core-controls.test.jsx | e9ac61d4a209d6fd23d073c4bdfec8510c7b8a047f01078a527bfb398f4a1514 |

## 恢复与验证边界

- `*.before`是本轮开始时三个文件的原件；`baseline.json`包含其SHA-256。`reset-only.patch`只包含本轮增量，不包含此前Button/TextField等未提交改动；`baseline-scoped.diff`仅作旧工作树证据，不应用来覆盖当前仓库。
- 没有执行恢复。若要撤销本轮，应先确认文件未被后续任务改动，再用本轮原件/增量补丁逐文件核对；不能对整个仓库reset。
- 验收点是**reset默认动作完成、微任务及框架提交之后**，不是reset事件分派中的同步瞬间。未宣称同一调用栈中reset后立即程序化click的竞态已覆盖。
- 测试使用真实React/Vue组件与jsdom原生表单事件；不是浏览器兼容性、视觉像素或读屏实测。未运行全仓测试。
- 外部表单与动态归属在连接到document的场景已测；Shadow DOM以及从document脱离但仍未卸载的活动表单不在本轮覆盖范围。
