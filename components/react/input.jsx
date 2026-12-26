import { forwardRef, useId, useState } from "react";
import "../css/input.css";

/**
 * WineryUI · Input — editorial「Input Field」配方。
 * 支持前缀/后缀、清除、密码可见切换、label 与错误提示关联。
 * 所有数值来自 --winery-* 令牌（input.css），组件本身零硬编码。
 *
 * 受控：传入 value 时由父级持有；非受控：传入 defaultValue 后由组件持有。
 * 原生 input attrs / ref 透传，错误提示通过 aria-describedby 关联。
 */
export const Input = forwardRef(({
  type = "text",
  label,
  hint,
  error,
  id,
  placeholder,
  prefix,
  suffix,
  clearable = false,
  disabled = false,
  value,
  defaultValue = "",
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  className = "",
  ...rest
}, ref) => {
  const generatedId = useId();
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [innerValue, setInnerValue] = useState(defaultValue);

  const controlled = value !== undefined;
  const currentValue = controlled ? value : innerValue;
  const inputId = id ?? `wui-input-${generatedId}`;
  const messageId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  const describedBy = [rest["aria-describedby"], messageId].filter(Boolean).join(" ") || undefined;

  const inputType = type === "password" && showPassword ? "text" : type;

  const handleChange = (event) => {
    if (!controlled) setInnerValue(event.target.value);
    onChange?.(event);
  };

  const handleClear = () => {
    if (disabled) return;
    if (!controlled) setInnerValue("");
    onChange?.({ target: { value: "" }, currentTarget: { value: "" }, type: "change" });
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && clearable && currentValue && !disabled) {
      event.preventDefault();
      handleClear();
    }
  };

  return (
    <div
      className={[
        "wui-input",
        focused && !disabled ? "wui-input--focused" : "",
        disabled ? "wui-input--disabled" : "",
        error ? "wui-input--error" : "",
      ].filter(Boolean).join(" ")}
    >
      {label ? <label className="wui-input__label" htmlFor={inputId}>{label}</label> : null}
      <div className="wui-input__field-wrap">
        {prefix ? <span className="wui-input__prefix">{prefix}</span> : null}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          type={inputType}
          className={["wui-input__field", className].filter(Boolean).join(" ")}
          placeholder={placeholder}
          disabled={disabled}
          value={currentValue}
          onChange={handleChange}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          onKeyDown={(event) => { handleKeyDown(event); onKeyDown?.(event); }}
          aria-invalid={error ? true : rest["aria-invalid"]}
          aria-errormessage={error ? messageId : undefined}
          aria-describedby={describedBy}
        />
        {type === "password" ? (
          <button
            type="button"
            className="wui-input__toggle"
            onClick={() => setShowPassword((state) => !state)}
            disabled={disabled}
            aria-label={showPassword ? "隐藏密码" : "显示密码"}
            aria-pressed={showPassword}
          >
            {showPassword ? "👁" : "👁‍🗨"}
          </button>
        ) : null}
        {clearable && currentValue && !disabled ? (
          <button
            type="button"
            className="wui-input__clear"
            onClick={handleClear}
            aria-label="清除"
          >
            ×
          </button>
        ) : null}
        {suffix ? <span className="wui-input__suffix">{suffix}</span> : null}
      </div>
      {error ? (
        <p id={messageId} className="wui-input__error" role="alert">{error}</p>
      ) : hint ? (
        <p id={messageId} className="wui-input__hint">{hint}</p>
      ) : null}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
