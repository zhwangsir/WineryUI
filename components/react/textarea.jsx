import "../css/text-field.css";
import "../css/text-field-extra.css";

/**
 * WineryUI · Textarea — 与 TextField 同一发丝线配方，多行版。
 * 无障碍：aria-describedby 关联 hint/error、aria-invalid、aria-required。
 */
export function Textarea({ label, hint, error, rows = 4, id, required, ...rest }) {
  const inputId = id ?? (label ? "wui-area-" + label : undefined);
  const describedBy = inputId ? (error ? inputId + "-error" : hint ? inputId + "-hint" : undefined) : undefined;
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
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        {...rest}
      />
      {error ? (
        <p id={inputId + "-error"} className="wui-text-field__error">{error}</p>
      ) : hint ? (
        <p id={inputId + "-hint"} className="wui-text-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default Textarea;
