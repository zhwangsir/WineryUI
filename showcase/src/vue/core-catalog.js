import { markRaw } from 'vue';

// Each file is both a compiled SFC preview and the exact raw copy payload.
const components = import.meta.glob('./examples/*.vue', { eager: true, import: 'default' });
const sources = import.meta.glob('./examples/*.vue', { eager: true, query: '?raw', import: 'default' });
function example(id, title, file, events) {
  const path = `./examples/${file}.vue`;
  return { id, title, file: `${file}.vue`, events, component: markRaw(components[path]), source: sources[path] };
}

export const CORE_GROUPS = [
  {
    name: 'button', title: 'Button',
    summary: '用明确的动作标签建立主次。普通按钮不隐式提交表单；禁用时不执行操作。',
    keyboard: 'Tab 聚焦；Enter / Space 激活。禁用按钮不进入键盘焦点顺序。',
    contract: 'variant 为 solid / outline；默认 type="button"。业务状态由调用方维护。@click 接收原生 MouseEvent。',
    examples: [
      example('button-action', '真实操作反馈', 'ButtonAction', '@click(event: MouseEvent)：本例不读取参数，每次有效点击累计一次。'),
      example('button-variants', '主次与禁用', 'ButtonVariants', '@click(event: MouseEvent)：主次按钮更新 choice；disabled 不发出 click。'),
      example('button-form', '明确的表单提交', 'ButtonForm', '@click(event: MouseEvent) 仅更新提示；原生 form 的 @submit(event: SubmitEvent) 由 .prevent 阻止导航。'),
    ],
  },
  {
    name: 'text-field', title: 'TextField',
    summary: '标签始终可见，提示与错误通过描述关系连接到输入框。避免用占位符代替标签。',
    keyboard: 'Tab 聚焦；可编辑值遵循原生输入行为。只读仍可选择，禁用不可编辑。',
    contract: '使用 :value + @input，不假设组件支持 v-model。@input 透传原生输入事件；@focus / @blur 接收 FocusEvent。',
    examples: [
      example('text-field-edit', '受控编辑与预览', 'TextFieldEdit', '@input(event: Event / InputEvent)：从 event.target.value 读取字符串并更新 ref。'),
      example('text-field-validation', '从提示到错误', 'TextFieldValidation', '@input(event: Event / InputEvent) 更新 value；@submit(event: SubmitEvent) 标记已检查。required 与 error 同步到原生约束和描述。'),
      example('text-field-states', '只读与禁用的区别', 'TextFieldStates', '本例不注册业务回调。readonly 保留聚焦、选择与复制；disabled 不接受编辑。默认值经原生 defaultValue 初始化。'),
    ],
  },
  {
    name: 'switch', title: 'Switch',
    summary: '用于立即生效的二态设置，而不是需要提交后才生效的多选项。标签描述设置本身。',
    keyboard: 'Tab 聚焦；Space 切换。禁用时值和回调均不改变。',
    contract: 'v-model 对应 modelValue + update:modelValue(boolean)；@change 保留原生 Event。defaultChecked 只取挂载时的非受控初值，不随后续属性更新重置。表单 reset 经默认动作、微任务与框架提交后恢复该挂载初值；受控值保持父级 props。取消 reset 会保留当前状态，reset 不伪造 change 事件，form 属性关联按当前值生效。',
    examples: [
      example('switch-controlled', '受控设置', 'SwitchControlled', '@update:modelValue(next: boolean)：v-model 将新布尔值提交到 enabled；不是 DOM 事件参数。'),
      example('switch-uncontrolled', '初始状态与原生切换', 'SwitchUncontrolled', '@change(event: Event)：在回调中读取 event.target.checked。组件自行维护 defaultChecked 初始化后的状态。'),
      example('switch-disabled', '禁用状态', 'SwitchDisabled', '本例使用 :checked 的固定状态及 disabled，不注册业务回调；禁用时不应发送 change 或 update:modelValue。'),
    ],
  },
  {
    name: 'modal', title: 'Modal',
    summary: '只在需要中断当前流程时使用对话框。提供清晰标题、关闭入口，并让焦点有来有回。',
    keyboard: '打开后焦点进入；Tab / Shift+Tab 在可用控件中循环；Escape 关闭并恢复触发器焦点。',
    contract: 'open 是受控值。@dismiss() 无参数，只请求关闭；调用方必须将 open 设为 false。底部内容使用 #footer。',
    examples: [
      example('modal-confirm', '确认与结果反馈', 'ModalConfirm', '@dismiss() 不带事件参数；按钮 @click(event: MouseEvent) 更新 open/result。确认仅更新本地演示反馈。'),
      example('modal-form', '对话框内编辑', 'ModalForm', '@dismiss() 关闭；@input(event: Event / InputEvent) 从 target.value 更新署名；完成按钮 @click 关闭。'),
      example('modal-info', '无底部动作', 'ModalInfo', '@dismiss() 由 Escape、遮罩或关闭按钮请求关闭。无 #footer 时仍保留关闭与焦点恢复。'),
    ],
  },
  {
    name: 'tabs', title: 'Tabs',
    summary: '在同一上下文切换内容，不把页签当作跨页面导航。箭头键只访问可用项。',
    keyboard: '方向键循环移动并选择；Home / End 到首尾可用项；Tab 离开页签列表进入内容。',
    contract: 'tabs 项为 value / label / panel / disabled；@change(value: string | number) 通知选中值，不传 DOM 事件。',
    examples: [
      example('tabs-basic', '默认切换', 'TabsBasic', '@change(value: string | number) 为可选通知；本例不监听，使用 defaultValue 非受控切换。'),
      example('tabs-controlled', '受控与外部切换', 'TabsControlled', '@change(nextValue: string | number)：直接提交 value；外部按钮 @click(event: MouseEvent) 切换同一受控 ref。'),
      example('tabs-disabled', '跳过禁用项', 'TabsDisabled', '@change(value: string | number) 只对应可用项；本例不监听。方向键、Home / End 跳过 disabled。'),
    ],
  },
];
