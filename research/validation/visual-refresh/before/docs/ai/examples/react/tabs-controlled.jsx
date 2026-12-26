import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import Tabs from '../../components/react/tabs.jsx';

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
