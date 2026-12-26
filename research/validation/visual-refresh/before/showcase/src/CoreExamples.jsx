import { useRef, useState } from 'react';
import Button from '../../components/react/button.jsx';
import * as demos from './core-examples.jsx';
import source from './core-examples.jsx?raw';
import './core-docs.css';

import reactContracts from '../../docs/ai/contracts/react-core.json';

export const CORE_COMPONENTS = {
  button: {
    summary: '用明确的动作标签建立主次。普通按钮不隐式提交表单；禁用时不执行用户操作。',
    keyboard: 'Tab 聚焦；Enter / Space 激活。禁用按钮不进入键盘焦点顺序。',
    contract: '共用CSS不等于共用框架API。下面表格仅为React；Vue使用独立契约。业务状态由调用方决定。',
    examples: [['button-action', '真实操作反馈', demos.ButtonAction], ['button-variants', '主次与禁用', demos.ButtonVariants], ['button-form', '明确的表单提交', demos.ButtonForm]],
  },
  'text-field': {
    summary: '提供label时标签保持可见，提示与错误关联到输入框。不要仅用占位符命名。',
    keyboard: 'Tab 聚焦；值编辑遵循原生输入行为。只读仍可选择，禁用不可编辑。',
    contract: 'React原生属性、className、style与ref落在input。Vue无modelValue，使用value与input事件；实例描述ID随hint/error更新。',
    examples: [['text-field-edit', '受控编辑与预览', demos.TextFieldEdit], ['text-field-validation', '从提示到错误', demos.TextFieldValidation], ['text-field-states', '只读与禁用的区别', demos.TextFieldStates]],
  },
  switch: {
    summary: '用于立即生效的二态设置。标签应描述设置本身，不代替提交后的多选项。',
    keyboard: 'Tab聚焦、Space切换。disabled阻止用户激活，但不阻止父级值更新或表单reset。',
    contract: 'React checked/onChange；Vue modelValue优先于checked。非受控reset恢复挂载初值；受控以父级为准，不派发伪change。事件内同步读取target.checked。',
    examples: [['switch-controlled', '受控设置', demos.SwitchControlled], ['switch-uncontrolled', '初始状态与原生切换', demos.SwitchUncontrolled], ['switch-disabled', '禁用状态', demos.SwitchDisabled]],
  },
  modal: {
    summary: '需要中断当前流程时才使用。明确标题、关闭入口与业务状态所有者。',
    keyboard: '打开后聚焦；Tab/Shift+Tab循环；Escape请求关闭，父级关闭后在条件允许时恢复此前焦点。',
    contract: 'open未传不渲染。React footer接受ReactNode，不泛透传DOM属性；Vue交互底部用#footer，dismiss无参。没有背景inert或滚动锁。',
    examples: [['modal-confirm', '确认与结果反馈', demos.ModalConfirm], ['modal-form', '对话框内编辑', demos.ModalForm], ['modal-info', '无底部动作', demos.ModalInfo]],
  },
  tabs: {
    summary: '在同一上下文切换信息，不作为跨页面导航。使用稳定string/number值。',
    keyboard: 'Left/Right循环选择可用项，Home/End到首尾。空或全禁用时无入口；无效受控值可能无选择。',
    contract: 'panel可省略；React可放ReactNode，Vue仅文本且没有panel插槽。只支持横向键盘，不提供orientation或背景状态保活保证。',
    examples: [['tabs-basic', '默认切换', demos.TabsBasic], ['tabs-controlled', '受控与外部切换', demos.TabsControlled], ['tabs-disabled', '跳过禁用项', demos.TabsDisabled]],
  },
};
for (const [name, details] of Object.entries(CORE_COMPONENTS)) {
  const contract = reactContracts.entries.find(entry => entry.id === `component.${name}`);
  details.api = contract.props.map(prop => [prop.name, prop.type, typeof prop.default === 'string' ? prop.default : JSON.stringify(prop.default), prop.notes || '']);
  for (const event of contract.events) {
    if (!contract.props.some(prop => prop.name === event.name)) details.api.push([event.name, event.signature, '—', event.notes || '']);
  }
}

const imports = source.slice(0, source.indexOf('// @demo')).trim().split('\n');
export function exampleSource(key) {
  const marker = `// @demo ${key}\n`;
  const start = source.indexOf(marker);
  if (start < 0) return '';
  const body = source.slice(start + marker.length).split('// @end')[0].trim();
  // Preserve the preview body verbatim; omit only imports it does not use.
  const usedImports = imports.filter(line => {
    const binding = line.match(/^import (?:\{ (\w+) \}|(\w+)) from /);
    return binding && new RegExp(`\\b${binding[1] || binding[2]}\\b`).test(body);
  });
  return `${usedImports.join('\n')}\n\n${body}\n`;
}

function Example({ example }) {
  const [key, title, Demo] = example;
  const [copyState, setCopyState] = useState('');
  const [copying, setCopying] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const inFlight = useRef(false);
  const code = exampleSource(key);
  async function copy() {
    if (inFlight.current) return;
    inFlight.current = true;
    setCopying(true);
    setShowCode(true);
    setCopyState('正在复制…');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code);
      setCopyState('已复制当前示例源代码');
    } catch {
      setShowCode(true);
      setCopyState('未能复制，请从下方代码中手动选择。');
    } finally {
      inFlight.current = false;
      setCopying(false);
    }
  }
  return (
    <section className="core-example" aria-labelledby={`example-${key}`}>
      <h3 id={`example-${key}`}>{title}</h3>
      <div className="core-example__preview"><Demo /></div>
      <div className="core-example__toolbar">
        <Button
          variant="outline"
          aria-expanded={showCode}
          aria-controls={`code-${key}`}
          onClick={() => setShowCode(!showCode)}
        >
          {showCode ? '收起代码' : '查看代码'}
        </Button>
        <Button
          variant="outline"
          onClick={copy}
          disabled={copying}
          aria-busy={copying}
          aria-label={`复制${title}代码`}
        >
          {copying ? '正在复制…' : '复制代码'}
        </Button>
      </div>
      <p className="core-example__copy-status" role="status">{copyState}</p>
      {showCode && (
        <pre id={`code-${key}`} className="core-example__code" tabIndex={0} aria-label={`${title}源代码`}>
          <code>{code}</code>
        </pre>
      )}
    </section>
  );
}
export default function CoreExamples({ name }) {
  const spec = CORE_COMPONENTS[name];
  if (!spec) return null;
  return <div className="core-examples">
    <p className="core-docs__lead">{spec.summary}</p>
    <div className="core-docs__contract"><strong>键盘与状态契约</strong><p>{spec.keyboard}</p><p>{spec.contract}</p></div>
    <p className="core-docs__source-note">以下为真实 React 示例。预览与“复制代码”读取同一份 <code>core-examples.jsx</code> 源文件；导入路径对应本仓库 showcase/src。Vue 行为在独立对照页与回归测试中核验。</p>
    <a className="core-docs__vue-link" href={`/vue.html#doc-${name}`}>打开 Vue 对照页 →</a>
    {spec.examples.map(example => <Example key={example[0]} example={example} />)}
  </div>;
}
