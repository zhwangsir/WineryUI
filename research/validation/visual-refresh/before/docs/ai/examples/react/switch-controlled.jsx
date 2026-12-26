import { useState } from 'react';
import Switch from '../../components/react/switch.jsx';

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
