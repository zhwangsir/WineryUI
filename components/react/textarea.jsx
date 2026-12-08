import "../css/text-field.css";
import "../css/text-field-extra.css";

/**
 * WineryUI · Textarea — 与 TextField 同一发丝线配方，多行版。
 */
export function Textarea({ label, hint, error, rows = 4, id, ...rest }) {
  const inputId = id ?? (label ? "wui-area-" + label : undefined);
  return (
    <div className={"wui-text-field" + (error ? " wui-text-field--error" : "")}>
      {label ? (
        <label className="wui-text-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <textarea
        id={inputId}
        rows={rows}
        className="wui-text-field__input wui-text-field__textarea"
        {...rest}
      />
      {error ? (
        <p className="wui-text-field__error">{error}</p>
      ) : hint ? (
        <p className="wui-text-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default Textarea;
