import "../css/text-field.css";

/**
 * WineryUI · TextField — editorial「Hairline Field」配方。
 * label 12px 大写石墨色；输入框无框，仅底部 1px 发丝线，聚焦加深（200ms）。
 * 支持 hint / error 两种说明态。
 */
export function TextField({ label, hint, error, id, ...rest }) {
  const inputId = id ?? (label ? "wui-field-" + label : undefined);
  return (
    <div className={"wui-text-field" + (error ? " wui-text-field--error" : "")}>
      {label ? (
        <label className="wui-text-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <input id={inputId} className="wui-text-field__input" {...rest} />
      {error ? (
        <p className="wui-text-field__error">{error}</p>
      ) : hint ? (
        <p className="wui-text-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default TextField;
