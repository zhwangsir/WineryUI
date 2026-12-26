// New composition from the frozen public AI handbook/contracts; not a renamed core example.
import { useRef, useState } from 'react';
import { Button } from '../../components/react/button.jsx';
import { TextField } from '../../components/react/text-field.jsx';
import { Switch } from '../../components/react/switch.jsx';
import { Modal } from '../../components/react/modal.jsx';
import { Tabs } from '../../components/react/tabs.jsx';
import '../../components/css/link.css';

const tabs = [
  { value: 'edit', label: '编辑', panel: '为草稿命名，然后检查确认内容。' },
  { value: 'future', label: '团队同步（未启用）', panel: '没有远端服务。', disabled: true },
  { value: 'preview', label: '预览', panel: '这里只预览当前草稿，不提交网络请求。' },
];
export default function AiGeneratedReact() {
  const [title, setTitle] = useState('');
  const [marks, setMarks] = useState(true);
  const [tab, setTab] = useState('edit');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [result, setResult] = useState('还没有确认任何草稿。');
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-winery-theme') || 'editorial');
  const input = useRef(null);
  const opener = useRef(null);
  const chooseTheme = value => { setTheme(value); document.documentElement.setAttribute('data-winery-theme', value); };
  const dismiss = () => { setPending(null); setResult('已取消，草稿仍保留。'); };
  function requestSave(event) {
    event.preventDefault();
    if (!title.trim()) { setError('请填写草稿标题，不能只有空格。'); input.current?.focus(); return; }
    setError('');
    opener.current?.focus();
    setPending({ title: title.trim(), marks });
  }
  function confirm() {
    if (!pending) return;
    setResult(`本页已记录：${pending.title}。刷新后会清除，未发送网络请求。`);
    setCount(value => value + 1);
    setPending(null);
  }
  return <main id="main" className="ai-case" tabIndex={-1}>
    <a className="wui-link" href="/ai.html">返回 AI 契约目录</a>
    <p>公开资料消费用例 / React</p>
    <h1>设置草稿</h1>
    <p>一份可编辑、可预览、可取消的本地草稿。演示只在当前页面保留结果。</p>
    <div className="ai-case__actions" role="group" aria-label="演示主题">
      <Button variant="outline" aria-pressed={theme === 'editorial'} onClick={() => chooseTheme('editorial')}>浅色</Button>
      <Button variant="outline" aria-pressed={theme === 'dark-console'} onClick={() => chooseTheme('dark-console')}>深色</Button>
    </div>
    <Tabs tabs={tabs} value={tab} onChange={setTab} />
    {tab === 'edit' ? <form className="ai-case__form" noValidate onSubmit={requestSave}>
      <h2>草稿内容</h2>
      <TextField ref={input} label="草稿标题" name="title" required maxLength={40} value={title}
        onChange={event => { setTitle(event.target.value); setError(''); }} error={error}
        hint={marks ? `校对标记：${title.length}/40 字；确认时去除前后空格。` : '校对标记已关闭，确认时仍会检查必填。'} />
      <Switch label="显示校对标记" checked={marks} onChange={event => setMarks(event.target.checked)} />
      <Button ref={opener} type="submit">检查并确认</Button>
    </form> : <section className="ai-case__form" aria-labelledby="draft-preview-react">
      <h2 id="draft-preview-react">当前预览</h2><p className="ai-case__summary">{title.trim() || '尚未命名'}</p>
      <p>校对标记：{marks ? '开启' : '关闭'}</p><Button variant="outline" onClick={() => setTab('edit')}>返回编辑</Button>
    </section>}
    <p role="status">{result}</p><p>本页确认次数：{count}</p>
    <Modal open={pending !== null} title="确认这份草稿" onDismiss={dismiss} footer={<>
      <Button variant="outline" onClick={dismiss}>取消</Button><Button onClick={confirm}>确认本地记录</Button>
    </>}>
      <p>标题：{pending?.title}</p><p>确认只更新当前页面；不代表服务器保存成功。</p>
    </Modal>
  </main>;
}
