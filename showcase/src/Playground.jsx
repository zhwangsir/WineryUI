import { useState, useEffect } from "react";
import Sidebar from "./Sidebar.jsx";
import Button from "../../components/react/button.jsx";
import TextLink from "../../components/react/link.jsx";
import SectionLabel from "../../components/react/section-label.jsx";
import HairlineCard from "../../components/react/hairline-card.jsx";
import TextField from "../../components/react/text-field.jsx";
import Textarea from "../../components/react/textarea.jsx";
import Checkbox from "../../components/react/checkbox.jsx";
import Switch from "../../components/react/switch.jsx";
import Badge from "../../components/react/badge.jsx";
import PullQuote from "../../components/react/pull-quote.jsx";
import Divider from "../../components/react/divider.jsx";
import { Radio, RadioGroup } from "../../components/react/radio.jsx";
import Alert from "../../components/react/alert.jsx";
import Select from "../../components/react/select.jsx";
import Progress from "../../components/react/progress.jsx";
import Skeleton from "../../components/react/skeleton.jsx";
import Tooltip from "../../components/react/tooltip.jsx";
import Modal from "../../components/react/modal.jsx";
import Message from "../../components/react/message.jsx";
import Tabs from "../../components/react/tabs.jsx";
import Empty from "../../components/react/empty.jsx";

const COMPONENTS = [
  { name: "button", title: "Button", category: "通用" },
  { name: "link", title: "TextLink", category: "通用" },
  { name: "section-label", title: "SectionLabel", category: "通用" },
  { name: "divider", title: "Divider", category: "布局" },
  { name: "hairline-card", title: "HairlineCard", category: "数据展示" },
  { name: "badge", title: "Badge", category: "数据展示" },
  { name: "pull-quote", title: "PullQuote", category: "数据展示" },
  { name: "text-field", title: "TextField", category: "数据录入" },
  { name: "textarea", title: "Textarea", category: "数据录入" },
  { name: "checkbox", title: "Checkbox", category: "数据录入" },
  { name: "switch", title: "Switch", category: "数据录入" },
  { name: "radio", title: "Radio / RadioGroup", category: "数据录入" },
  { name: "select", title: "Select", category: "数据录入" },
  { name: "alert", title: "Alert", category: "反馈" },
  { name: "progress", title: "Progress", category: "反馈" },
  { name: "skeleton", title: "Skeleton", category: "反馈" },
  { name: "tooltip", title: "Tooltip", category: "反馈" },
  { name: "modal", title: "Modal", category: "反馈" },
  { name: "message", title: "Message", category: "反馈" },
  { name: "empty", title: "Empty", category: "反馈" },
  { name: "tabs", title: "Tabs", category: "导航" },
];

const CODE_MAP = {
  button: '<Button>Read Story</Button>',
  link: '<TextLink href="#">Subscribe</TextLink>',
  "section-label": '<SectionLabel>01 · 通用</SectionLabel>',
  divider: '<Divider />',
  "hairline-card": '<HairlineCard title="Card Title">Card content goes here.</HairlineCard>',
  badge: '<Badge>NEW</Badge>',
  "pull-quote": '<PullQuote>"Design is not just what it looks like. Design is how it works."</PullQuote>',
  "text-field": '<TextField label="Email" placeholder="you@example.com" />',
  textarea: '<Textarea label="Message" placeholder="Your message..." />',
  checkbox: '<Checkbox label="Accept terms" />',
  switch: '<Switch label="Enable notifications" />',
  radio: '<RadioGroup name="demo"><Radio value="a" label="Option A" /><Radio value="b" label="Option B" defaultChecked /></RadioGroup>',
  select: '<Select options={[{ value: "1", label: "Option 1" }, { value: "2", label: "Option 2" }]} />',
  alert: '<Alert title="Heads Up">This is an info alert.</Alert>',
  progress: '<Progress value={5} max={10} />',
  skeleton: '<Skeleton />',
  tooltip: '<Tooltip content="Tooltip text"><Button>Hover me</Button></Tooltip>',
  modal: '<Modal open={open} title="Modal Title" onDismiss={() => setOpen(false)}>Modal content</Modal>',
  message: '<Message type="success">Operation completed successfully.</Message>',
  empty: '<Empty />',
  tabs: '<Tabs defaultValue="tab1" tabs={[{ value: "tab1", label: "Tab 1", panel: "Panel 1" }]} />',
};

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>打开 Modal</Button>
      <Modal open={open} title="Modal Title" onDismiss={() => setOpen(false)}>
        Modal content goes here.
      </Modal>
    </>
  );
}

const DEMO_CONTENT = {
  button: <Button>Read Story</Button>,
  link: <TextLink href="#">Subscribe</TextLink>,
  "section-label": <SectionLabel>01 · 通用</SectionLabel>,
  divider: <Divider />,
  "hairline-card": <HairlineCard title="Card Title">Card content goes here.</HairlineCard>,
  badge: <Badge>NEW</Badge>,
  "pull-quote": <PullQuote>"Design is not just what it looks like. Design is how it works."</PullQuote>,
  "text-field": <TextField label="Email" placeholder="you@example.com" />,
  textarea: <Textarea label="Message" placeholder="Your message..." />,
  checkbox: <Checkbox label="Accept terms" />,
  switch: <Switch label="Enable notifications" />,
  radio: <RadioGroup name="demo"><Radio value="a" label="Option A" /><Radio value="b" label="Option B" defaultChecked /></RadioGroup>,
  select: <Select options={[{ value: "1", label: "Option 1" }, { value: "2", label: "Option 2" }]} />,
  alert: <Alert title="Heads Up">This is an info alert.</Alert>,
  progress: <Progress value={5} max={10} />,
  skeleton: <Skeleton />,
  tooltip: <Tooltip content="Tooltip text"><Button>Hover me</Button></Tooltip>,
  modal: <ModalDemo />,
  message: <Message type="success">Operation completed successfully.</Message>,
  empty: <Empty />,
  tabs: <Tabs defaultValue="tab1" tabs={[{ value: "tab1", label: "Tab 1", panel: "Panel 1 content" }, { value: "tab2", label: "Tab 2", panel: "Panel 2 content" }]} />,
};

export default function Playground() {
  const [selected, setSelected] = useState("button");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  const filtered = COMPONENTS.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = () => {
    const code = CODE_MAP[selected] || '';
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="wui-layout">
      <Sidebar active="playground" />
      <main className="wui-main">
        <div className="playground">
          <h1 className="playground__title">组件 Playground</h1>
          <p className="playground__hint">选择组件，实时预览效果</p>
          
          <div className="playground__controls">
            <input
              type="text"
              className="playground__search"
              placeholder="搜索组件..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="playground__select"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              {filtered.map(c => (
                <option key={c.name} value={c.name}>{c.title} ({c.category})</option>
              ))}
            </select>
          </div>

          <div className="playground__preview">
            <div className="playground__preview-header">
              <div className="playground__preview-label">实时预览</div>
              <button className="playground__copy-btn" onClick={handleCopy}>
                {copied ? '✓ 已复制' : '复制代码'}
              </button>
            </div>
            <div className="playground__preview-content">
              {DEMO_CONTENT[selected]}
            </div>
          </div>

          <div className="playground__code-editor">
            <div className="playground__code-header">
              <span>代码示例</span>
            </div>
            <div className="playground__code-content">
              <code>{CODE_MAP[selected] || ''}</code>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
