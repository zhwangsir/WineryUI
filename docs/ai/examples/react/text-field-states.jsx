import TextField from '../../components/react/text-field.jsx';

export function TextFieldStates() {
  return (
    <div className="core-demo-stack">
      <TextField
        label="只读编号"
        value="ISSUE-01"
        readOnly
        hint="可以聚焦、选择和复制，不能修改"
      />
      <TextField label="停用字段" defaultValue="暂不可编辑" disabled />
    </div>
  );
}
