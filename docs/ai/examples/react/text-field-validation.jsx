import { useState } from 'react';
import Button from '../../components/react/button.jsx';
import TextField from '../../components/react/text-field.jsx';

export function TextFieldValidation() {
  const [value, setValue] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const invalid = submitted && !value.trim();
  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
  }
  return (
    <form className="core-demo-stack" noValidate onSubmit={submit}>
      <TextField
        label="署名"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        required
        hint="请填写公开署名"
        error={invalid ? '署名不能为空' : undefined}
      />
      <Button type="submit">检查署名</Button>
      <output aria-live="polite">{submitted && !invalid ? '署名检查通过' : ''}</output>
    </form>
  );
}
