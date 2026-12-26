import { useId, useState } from "react";
import "../css/text-field.css";

/**
 * WineryUI · TextField — editorial「Hairline Field」配方。
 * 每实例稳定 ID；显式 id 优先。error 优先于 hint，描述随当前状态更新。
 * 原生 input attrs/ref 透传；外部描述 ID 与组件描述合并，焦点事件不覆盖内部状态。
 * React / Vue 共用 DOM 与 CSS 焦点/动效配方，不叠加框架专属变换。
 */
export function TextField({
  label, hint, error, id, required = false, disabled = false, className = "",
  onFocus, onBlur, "aria-describedby": externalDescription, "aria-invalid": ariaInvalid, ...rest
}) {
  const generatedId = useId();
  const [focused, setFocused] = useState(false);
  const inputId = id ?? "wui-field-" + generatedId;
  const messageId = error ? inputId + "-error" : hint ? inputId + "-hint" : undefined;
  const describedBy = [...new Set([externalDescription, messageId].filter(Boolean).join(" ").split(/\s+/).filter(Boolean))].join(" ") || undefined;

  return (
    <div className={[
      "wui-text-field", error && "wui-text-field--error",
      focused && !disabled && "wui-text-field--focused", disabled && "wui-text-field--disabled",
    ].filter(Boolean).join(" ")}>
      {label ? <label className="wui-text-field__label" htmlFor={inputId}>{label}</label> : null}
      <input
        {...rest}
        id={inputId}
        className={["wui-text-field__input", className].filter(Boolean).join(" ")}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      />
      {error ? (
        <p id={messageId} className="wui-text-field__error">{error}</p>
      ) : hint ? (
        <p id={messageId} className="wui-text-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

export default TextField;
