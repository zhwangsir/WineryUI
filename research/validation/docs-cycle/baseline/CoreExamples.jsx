import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import * as demos from './core-examples.jsx';
import source from './core-examples.jsx?raw';
import './core-docs.css';

export const CORE_COMPONENTS = {
  button: {
    summary: '用明确的动作标签建立主次。普通按钮不隐式提交表单；禁用时不执行操作。',
    keyboard: 'Tab 聚焦；Enter / Space 激活。禁用按钮不进入键盘焦点顺序。',
    contract: 'React 与 Vue 共用 CSS 变体和原生 button 语义。业务状态由调用方决定。',
    examples: [['button-action', '真实操作反馈', demos.ButtonAction], ['button-variants', '主次与禁用', demos.ButtonVariants], ['button-form', '明确的表单提交', demos.ButtonForm]],
    api: [['variant', 'solid | outline', 'solid', '主操作或次要操作'], ['type', 'button | submit | reset', 'button', '明确原生表单行为'], ['disabled', 'boolean', 'false', '禁止点击与键盘激活'], ['className / class', 'string', '—', '合并自有配方类，不替换基础样式'], ['onClick / @click', '事件回调', '—', '只在可用状态触发']],
  },
  'text-field': {
    summary: '标签始终可见，提示与错误通过描述关系连接到输入框。避免用占位符代替标签。',
    keyboard: 'Tab 聚焦；可编辑值遵循原生输入行为。只读仍可选择，禁用不可编辑。',
    contract: 'React 与 Vue 共享底线输入配方；实例 ID 独立，hint/error 更新同步到可访问描述。',
    examples: [['text-field-edit', '受控编辑与预览', demos.TextFieldEdit], ['text-field-validation', '从提示到错误', demos.TextFieldValidation], ['text-field-states', '只读与禁用的区别', demos.TextFieldStates]],
    api: [['label', 'string', '—', '可见标签'], ['id', 'string', '自动生成', '显式传入时优先使用，未传入时每实例独立'], ['hint / error', 'string', '—', '错误优先；描述 ID 随内容更新'], ['required', 'boolean', 'false', '原生必填约束及对应语义'], ['原生属性 / 事件', 'input 属性', '—', 'value、readOnly、disabled、焦点与输入事件透传']],
  },
  switch: {
    summary: '用于立即生效的二态设置，而不是需要提交后才生效的多选项。标签应描述设置本身。',
    keyboard: 'Tab 聚焦；Space 切换。禁用时值和回调均不改变。',
    contract: 'React checked + onChange 为受控；defaultChecked 为非受控。Vue 支持 v-model，同时保留原生输入与初始状态兼容。',
    examples: [['switch-controlled', '受控设置', demos.SwitchControlled], ['switch-uncontrolled', '初始状态与原生切换', demos.SwitchUncontrolled], ['switch-disabled', '禁用状态', demos.SwitchDisabled]],
    api: [['label', 'string', '—', '可访问名称与可见标签'], ['checked / modelValue', 'boolean', '—', '受控状态；调用方更新值'], ['defaultChecked', 'boolean', 'false', '非受控初始值'], ['disabled / required', 'boolean', 'false', '原生约束与禁用语义'], ['onChange / @change', '原生事件', '—', '从 event.target.checked 读取状态']],
  },
  modal: {
    summary: '只在需要中断当前流程时使用对话框。提供清晰标题、关闭入口，并让焦点有来有回。',
    keyboard: '打开后焦点进入；Tab / Shift+Tab 在可用控件中循环；Escape 关闭并恢复触发器焦点。',
    contract: '两端都由 open 驱动；React onDismiss 与 Vue @dismiss 请求关闭。关闭动作仍由调用方更新状态。',
    examples: [['modal-confirm', '确认与结果反馈', demos.ModalConfirm], ['modal-form', '对话框内编辑', demos.ModalForm], ['modal-info', '无底部动作', demos.ModalInfo]],
    api: [['open', 'boolean', 'false', '受控显示状态'], ['title', 'ReactNode / string', '—', '对话框可访问名称'], ['onDismiss / @dismiss', '回调', '—', 'Escape、遮罩或关闭入口请求关闭'], ['footer / #footer', '内容', '—', '可选底部动作'], ['children / 默认插槽', '内容', '—', '正文区域']],
  },
  tabs: {
    summary: '在同一上下文切换内容，不把页签当作跨页面导航。箭头键只访问可用项。',
    keyboard: '方向键循环移动并选择；Home / End 到首尾可用项；Tab 离开页签列表进入内容。',
    contract: 'tabs 项包含 value / label / panel / disabled。两端维护关联 ID、单一可聚焦页签和选中内容。',
    examples: [['tabs-basic', '默认切换', demos.TabsBasic], ['tabs-controlled', '受控与外部切换', demos.TabsControlled], ['tabs-disabled', '跳过禁用项', demos.TabsDisabled]],
    api: [['tabs', '数组', '[]', '每项 value、label、panel，可选 disabled'], ['value', 'string', '—', '受控当前项'], ['defaultValue', 'string', '首个可用项', '非受控初始项'], ['onChange / @change', '(value) => void', '—', '选择时通知调用方']],
  },
};

const imports = source.slice(0, source.indexOf('// @demo'));
export function exampleSource(key) {
  const start = source.indexOf(`// @demo ${key}\n`);
  if (start < 0) return '';
  const body = source.slice(start + `// @demo ${key}\n`.length).split('// @end')[0].trim();
  return `${imports.trim()}\n\n${body}\n`;
}

function Example({ example }) {
  const [key, title, Demo] = example;
  const [copyState, setCopyState] = useState('');
  const [showCode, setShowCode] = useState(false);
  const code = exampleSource(key);
  async function copy() {
    setShowCode(true);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code);
      setCopyState('已复制当前示例源代码');
    } catch {
      setCopyState('未能复制，请从下方代码中手动选择。');
    }
  }
  return <section className="core-example" aria-labelledby={`example-${key}`}>
    <h3 id={`example-${key}`}>{title}</h3>
    <div className="core-example__preview"><Demo /></div>
    <div className="core-example__toolbar"><Button variant="outline" aria-expanded={showCode} aria-controls={`code-${key}`} onClick={() => setShowCode(!showCode)}>{showCode ? '收起代码' : '查看代码'}</Button><Button variant="outline" onClick={copy} aria-label={`复制${title}代码`}>复制代码</Button></div>
    <p className="core-example__copy-status" role="status">{copyState}</p>
    {showCode && <pre id={`code-${key}`} className="core-example__code" tabIndex={0} aria-label={`${title}源代码`}><code>{code}</code></pre>}
  </section>;
}
export default function CoreExamples({ name }) {
  const spec = CORE_COMPONENTS[name];
  if (!spec) return null;
  return <div className="core-examples">
    <p className="core-docs__lead">{spec.summary}</p>
    <div className="core-docs__contract"><strong>键盘与状态契约</strong><p>{spec.keyboard}</p><p>{spec.contract}</p></div>
    <p className="core-docs__source-note">以下为真实 React 示例。预览与“复制代码”读取同一份 <code>core-examples.jsx</code> 源文件；导入路径对应本仓库 showcase/src。Vue 行为在独立对照页与回归测试中核验。</p>
    <a className="core-docs__vue-link" href="/vue.html">打开 Vue 对照页 →</a>
    {spec.examples.map(example => <Example key={example[0]} example={example} />)}
  </div>;
}
