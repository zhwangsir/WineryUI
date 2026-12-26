import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import Modal from '../../components/react/modal.jsx';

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
