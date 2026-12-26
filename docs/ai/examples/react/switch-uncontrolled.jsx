import { useState } from 'react';
import Switch from '../../components/react/switch.jsx';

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
