import { useState } from 'react';
import TextField from '../../components/react/text-field.jsx';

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
