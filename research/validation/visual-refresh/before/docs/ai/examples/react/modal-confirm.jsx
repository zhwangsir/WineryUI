import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import Modal from '../../components/react/modal.jsx';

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
