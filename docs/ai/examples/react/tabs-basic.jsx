import Tabs from '../../components/react/tabs.jsx';

export function TabsBasic() {
  return (
    <Tabs
      tabs={[
        { value: 'write', label: '撰写', panel: '从一个清晰的标题开始。' },
        { value: 'review', label: '校对', panel: '检查结构、事实与措辞。' },
        { value: 'publish', label: '发布', panel: '确认所有检查后再发布。' },
      ]}
      defaultValue="write"
    />
  );
}
