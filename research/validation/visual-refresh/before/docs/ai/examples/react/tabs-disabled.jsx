import Tabs from '../../components/react/tabs.jsx';

export function TabsDisabled() {
  return (
    <Tabs
      tabs={[
        { value: 'ready', label: '可用', panel: '键盘方向键会跳过禁用项。' },
        { value: 'locked', label: '不可用', disabled: true, panel: '此内容不可选中。' },
        { value: 'next', label: '下一项', panel: 'Home / End 可移动到首尾可用项。' },
      ]}
      defaultValue="ready"
    />
  );
}
