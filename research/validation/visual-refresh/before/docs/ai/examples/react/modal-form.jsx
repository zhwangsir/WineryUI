import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import TextField from '../../components/react/text-field.jsx';
import Modal from '../../components/react/modal.jsx';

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
