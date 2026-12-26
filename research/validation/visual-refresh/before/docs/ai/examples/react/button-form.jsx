import { useState } from 'react';
import Button from '../../components/react/button.jsx';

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
