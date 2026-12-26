import Switch from '../../components/react/switch.jsx';

export function SwitchDisabled() {
  return (
    <div className="core-demo-stack">
      <Switch label="已开启，当前不可修改" checked disabled />
      <Switch label="已关闭，当前不可修改" checked={false} disabled />
    </div>
  );
}
