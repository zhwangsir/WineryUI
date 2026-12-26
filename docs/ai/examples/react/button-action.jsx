import { useState } from 'react';
import Button from '../../components/react/button.jsx';

export function ButtonAction() {
  const [count, setCount] = useState(0);
  return (
    <div className="core-demo-stack">
      <Button onClick={() => setCount(count + 1)}>记录一次操作</Button>
      <output aria-live="polite">已记录 {count} 次操作</output>
    </div>
  );
}
