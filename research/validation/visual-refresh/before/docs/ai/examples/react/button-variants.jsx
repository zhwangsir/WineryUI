import { useState } from 'react';
import Button from '../../components/react/button.jsx';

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
