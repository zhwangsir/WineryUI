import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import TextField from '../../components/react/text-field.jsx';
import Switch from '../../components/react/switch.jsx';
import Modal from '../../components/react/modal.jsx';
import Tabs from '../../components/react/tabs.jsx';

// @demo button-action
export function ButtonAction() {
  const [count, setCount] = useState(0);
  return (
    <div className="core-demo-stack">
      <Button onClick={() => setCount(count + 1)}>记录一次操作</Button>
      <output aria-live="polite">已记录 {count} 次操作</output>
    </div>
  );
}
// @end

// @demo button-variants
export function ButtonVariants() {
  const [choice, setChoice] = useState('尚未选择');
  return (
    <div className="core-demo-stack">
      <div className="core-demo-row">
        <Button onClick={() => setChoice('主要操作')}>主要操作</Button>
        <Button variant="outline" onClick={() => setChoice('次要操作')}>次要操作</Button>
        <Button disabled>不可用</Button>
      </div>
      <output aria-live="polite">{choice}</output>
    </div>
  );
}
// @end

// @demo button-form
export function ButtonForm() {
  const [message, setMessage] = useState('只有提交按钮会提交表单');
  function submit(event) {
    event.preventDefault();
    setMessage('本地表单已提交；未发送网络请求');
  }
  return (
    <form className="core-demo-stack" onSubmit={submit}>
      <div className="core-demo-row">
        <Button variant="outline" onClick={() => setMessage('普通按钮：未提交表单')}>
          普通按钮
        </Button>
        <Button type="submit">提交表单</Button>
      </div>
      <output aria-live="polite">{message}</output>
    </form>
  );
}
// @end

// @demo text-field-edit
export function TextFieldEdit() {
  const [title, setTitle] = useState('留白与秩序');
  return (
    <div className="core-demo-stack">
      <TextField
        label="文章标题"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        hint="输入会立即同步到下方预览"
      />
      <output>预览：{title || '未命名'}</output>
    </div>
  );
}
// @end

// @demo text-field-validation
export function TextFieldValidation() {
  const [value, setValue] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const invalid = submitted && !value.trim();
  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
  }
  return (
    <form className="core-demo-stack" noValidate onSubmit={submit}>
      <TextField
        label="署名"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        required
        hint="请填写公开署名"
        error={invalid ? '署名不能为空' : undefined}
      />
      <Button type="submit">检查署名</Button>
      <output aria-live="polite">{submitted && !invalid ? '署名检查通过' : ''}</output>
    </form>
  );
}
// @end

// @demo text-field-states
export function TextFieldStates() {
  return (
    <div className="core-demo-stack">
      <TextField
        label="只读编号"
        value="ISSUE-01"
        readOnly
        hint="可以聚焦、选择和复制，不能修改"
      />
      <TextField label="停用字段" defaultValue="暂不可编辑" disabled />
    </div>
  );
}
// @end

// @demo switch-controlled
export function SwitchControlled() {
  const [enabled, setEnabled] = useState(false);
  return (
    <div className="core-demo-stack">
      <Switch
        label="接收编辑周报"
        checked={enabled}
        onChange={(event) => setEnabled(event.target.checked)}
      />
      <output aria-live="polite">周报：{enabled ? '已开启' : '已关闭'}</output>
    </div>
  );
}
// @end

// @demo switch-uncontrolled
export function SwitchUncontrolled() {
  const [last, setLast] = useState('开启');
  return (
    <div className="core-demo-stack">
      <Switch
        label="自动保存草稿"
        defaultChecked
        onChange={(event) => setLast(event.target.checked ? '开启' : '关闭')}
      />
      <output aria-live="polite">当前：{last}</output>
    </div>
  );
}
// @end

// @demo switch-disabled
export function SwitchDisabled() {
  return (
    <div className="core-demo-stack">
      <Switch label="已开启，当前不可修改" checked disabled />
      <Switch label="已关闭，当前不可修改" checked={false} disabled />
    </div>
  );
}
// @end

// @demo modal-confirm
export function ModalConfirm() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('尚未确认');
  function confirm() {
    setResult('已确认此演示；未写入外部数据');
    setOpen(false);
  }
  return (
    <div className="core-demo-stack">
      <Button variant="outline" onClick={() => setOpen(true)}>打开确认对话框</Button>
      <output aria-live="polite">{result}</output>
      <Modal
        open={open}
        title="保存当前草稿？"
        onDismiss={() => setOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button onClick={confirm}>确认保存</Button>
          </>
        }
      >
        <p>此处演示焦点约束和确认反馈。不会发布内容，也不会发出网络请求。</p>
      </Modal>
    </div>
  );
}
// @end

// @demo modal-form
export function ModalForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  return (
    <div className="core-demo-stack">
      <Button variant="outline" onClick={() => setOpen(true)}>打开编辑对话框</Button>
      <Modal
        open={open}
        title="编辑署名"
        onDismiss={() => setOpen(false)}
        footer={<Button onClick={() => setOpen(false)}>完成</Button>}
      >
        <TextField
          label="对话框内的署名"
          value={name}
          onChange={(event) => setName(event.target.value)}
          hint="Tab 在对话框内移动；Escape 关闭"
        />
      </Modal>
      <output>当前署名：{name || '未填写'}</output>
    </div>
  );
}
// @end

// @demo modal-info
export function ModalInfo() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button variant="outline" onClick={() => setOpen(true)}>打开说明对话框</Button>
      <Modal open={open} title="键盘操作" onDismiss={() => setOpen(false)}>
        <p>打开后焦点进入对话框。Tab / Shift+Tab 在可用控件间循环；Escape 关闭并恢复到触发按钮。</p>
        <p>此示例无 footer，仍可使用关闭按钮和 Escape。</p>
      </Modal>
    </div>
  );
}
// @end

// @demo tabs-basic
export function TabsBasic() {
  return (
    <Tabs
      tabs={[
        { value: 'write', label: '撰写', panel: '从一个清晰的标题开始。' },
        { value: 'review', label: '校对', panel: '检查结构、事实与措辞。' },
        { value: 'publish', label: '发布', panel: '确认所有检查后再发布。' },
      ]}
      defaultValue="write"
    />
  );
}
// @end

// @demo tabs-controlled
export function TabsControlled() {
  const [value, setValue] = useState('draft');
  return (
    <div className="core-demo-stack">
      <Tabs
        value={value}
        onChange={setValue}
        tabs={[
          { value: 'draft', label: '草稿', panel: '当前为草稿内容。' },
          { value: 'archive', label: '归档', panel: '当前为归档内容。' },
        ]}
      />
      <Button variant="outline" onClick={() => setValue(value === 'draft' ? 'archive' : 'draft')}>
        从外部切换
      </Button>
      <output aria-live="polite">当前：{value}</output>
    </div>
  );
}
// @end

// @demo tabs-disabled
export function TabsDisabled() {
  return (
    <Tabs
      tabs={[
        { value: 'ready', label: '可用', panel: '键盘方向键会跳过禁用项。' },
        { value: 'locked', label: '不可用', disabled: true, panel: '此内容不可选中。' },
        { value: 'next', label: '下一项', panel: 'Home / End 可移动到首尾可用项。' },
      ]}
      defaultValue="ready"
    />
  );
}
// @end
