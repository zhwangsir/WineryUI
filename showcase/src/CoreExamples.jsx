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
    contract: '默认 type="button"。业务反馈由调用方持有；禁用属性阻止用户激活，不是加载状态。',
    examples: [['button-action', '真实操作反馈', demos.ButtonAction], ['button-variants', '主次与禁用', demos.ButtonVariants], ['button-form', '明确的表单提交', demos.ButtonForm]],
  },
  'text-field': {
    summary: '提供 label 时标签保持可见，提示与错误关联到输入框。不要仅用占位符命名。',
    keyboard: 'Tab 聚焦；值编辑遵循原生输入行为。只读仍可选择，禁用不可编辑。',
    contract: '原生属性、className、style 与 ref 落在 input。error 即时优先于 hint；校验逻辑仍由调用方负责。',
    examples: [['text-field-edit', '受控编辑与预览', demos.TextFieldEdit], ['text-field-validation', '从提示到错误', demos.TextFieldValidation], ['text-field-states', '只读与禁用的区别', demos.TextFieldStates]],
  },
  switch: {
    summary: '用于立即生效的二态设置。标签应描述设置本身，不代替提交后的多选项。',
    keyboard: 'Tab 聚焦、Space 切换。disabled 阻止用户激活，但不阻止父级值更新或表单 reset。',
    contract: '受控使用 checked / onChange。非受控 reset 恢复挂载初值；受控以父级为准，不派发伪 change。事件内同步读取 target.checked。',
    examples: [['switch-controlled', '受控设置', demos.SwitchControlled], ['switch-uncontrolled', '初始状态与原生切换', demos.SwitchUncontrolled], ['switch-disabled', '禁用状态', demos.SwitchDisabled]],
  },
  modal: {
    summary: '需要中断当前流程时才使用。明确标题、关闭入口与业务状态所有者。',
    keyboard: '打开后聚焦；Tab / Shift+Tab 循环；Escape 请求关闭，父级关闭后在条件允许时恢复此前焦点。',
    contract: 'open 未传不渲染。footer 接受 ReactNode，不泛透传 DOM 属性。没有背景 inert 或滚动锁。',
    examples: [['modal-confirm', '确认与结果反馈', demos.ModalConfirm], ['modal-form', '对话框内编辑', demos.ModalForm], ['modal-info', '无底部动作', demos.ModalInfo]],
  },
  tabs: {
    summary: '在同一上下文切换信息，不作为跨页面导航。使用稳定 string / number 值。',
    keyboard: 'Left / Right 循环选择可用项，Home / End 到首尾。空或全禁用时无入口；无效受控值可能无选择。',
    contract: 'panel 可省略或放置 ReactNode。只支持横向键盘；非活跃面板内容会卸载，需保留的业务状态应放在父级。',
    examples: [['tabs-basic', '默认切换', demos.TabsBasic], ['tabs-controlled', '受控与外部切换', demos.TabsControlled], ['tabs-disabled', '跳过禁用项', demos.TabsDisabled]],
  },
};
for (const [name, details] of Object.entries(CORE_COMPONENTS)) {
  const contract = reactContracts.entries.find(entry => entry.id === `component.${name}`);
  details.events = contract.events;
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

const STATE_NOTES = {
  'button-action': '点击按钮后更新本地计数；预览不会发送网络请求。',
  'button-variants': '主要与次要动作使用同一接口；禁用按钮不产生操作反馈。',
  'button-form': '默认 type="button" 不提交；只有显式 type="submit" 触发表单提交。',
  'text-field-edit': 'value 由父级状态控制，输入时下方预览立即同步。',
  'text-field-validation': '提交空值显示错误；输入有效署名后恢复提示。校验逻辑由示例负责。',
  'text-field-states': '只读字段仍可聚焦和复制；禁用字段不可编辑，也不进入 Tab 顺序。',
  'switch-controlled': '父级保存 checked，onChange 中读取 event.target.checked 更新状态。',
  'switch-uncontrolled': 'defaultChecked 指定挂载初值，后续切换由原生输入管理。',
  'switch-disabled': '已开启与已关闭都可禁用；禁用不等于切换为关闭。',
  'modal-confirm': '由父级打开与关闭；确认后显示本地结果，不写入外部数据。',
  'modal-form': '字段值由父级保存，关闭后仍展示已输入署名；此例没有表单提交。',
  'modal-info': '不传 footer 仍可关闭；可测试 Tab、Shift+Tab 与 Escape。',
  'tabs-basic': '三组内容在同一上下文中切换，默认选中撰写。',
  'tabs-controlled': 'Tab 点击与外部按钮共用父级 value，保持选择和面板同步。',
  'tabs-disabled': '禁用项不可选中；方向键会跳过它，Home / End 选择可用首尾项。',
};

function Example({ example, index }) {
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
    <section className="core-example" aria-labelledby={`example-${key}`} aria-describedby={`state-${key}`}>
      <header className="docs-refresh__example-header">
        <span className="docs-refresh__example-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div><h3 id={`example-${key}`}>{title}</h3><p id={`state-${key}`}>{STATE_NOTES[key]}</p></div>
      </header>
      <div className="core-example__preview" role="region" aria-label={`${title}交互预览`}><Demo /></div>
      <div className="core-example__toolbar">
        <span className="docs-refresh__source-meta"><strong>JSX</strong><code>core-examples.jsx</code></span>
        <div className="docs-refresh__code-actions">
          <Button variant="outline" aria-expanded={showCode} aria-controls={`code-${key}`} onClick={() => setShowCode(!showCode)}>
            {showCode ? '收起代码' : '查看代码'}
          </Button>
          <Button variant="outline" onClick={copy} disabled={copying} aria-busy={copying} aria-label={`复制${title}代码`}>
            {copying ? '正在复制…' : '复制代码'}
          </Button>
        </div>
      </div>
      <p className="core-example__copy-status" role="status">{copyState}</p>
      {showCode && <pre id={`code-${key}`} className="core-example__code" tabIndex={0} aria-label={`${title}源代码`}>
        <code>{code}</code>
      </pre>}
    </section>
  );
}

export default function CoreExamples({ name }) {
  const spec = CORE_COMPONENTS[name];
  if (!spec) return null;
  return <div className="core-examples">
    <p className="core-docs__lead">{spec.summary}</p>
    <section className="docs-refresh__examples" id={`doc-${name}--examples`} tabIndex={-1} aria-labelledby={`examples-title-${name}`}>
      <div className="docs-refresh__section-heading">
        <h3 className="docs__subtitle" id={`examples-title-${name}`}>预览与源码</h3>
        <span>{spec.examples.length} 个状态示例</span>
      </div>
      <p className="core-docs__source-note">以下为真实 React 示例。预览与“复制代码”读取同一份 <code>core-examples.jsx</code> 源文件；导入路径对应本仓库 <code>showcase/src</code>。</p>
      {spec.examples.map((example, index) => <Example key={example[0]} example={example} index={index} />)}
    </section>
    <section className="docs-refresh__behavior" id={`doc-${name}--behavior`} tabIndex={-1} aria-labelledby={`behavior-title-${name}`}>
      <div className="docs-refresh__section-heading"><h3 className="docs__subtitle" id={`behavior-title-${name}`}>状态与键盘</h3><span>React 使用边界</span></div>
      <dl><div><dt>状态约束</dt><dd>{spec.contract}</dd></div><div><dt>键盘操作</dt><dd>{spec.keyboard}</dd></div></dl>
      <a className="core-docs__vue-link" href={`/vue.html#doc-${name}`}>打开 Vue 对照页 →</a>
    </section>
  </div>;
}
