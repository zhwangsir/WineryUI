import { useState, forwardRef } from "motion/react";
import { motion, useReducedMotion } from "motion/react";
import "../css/input.css";

/**
 * WineryUI · Input — editorial「Input Field」配方。
 * 支持前缀/后缀、清除、密码模式。
 * 所有数值来自 --winery-* 令牌（input.css），组件本身零硬编码。
 *
 * @param {string} type - 输入类型：text / password / email / number
 * @param {string} placeholder - 占位符
 * @param {string} prefix - 前缀图标/文本
 * @param {string} suffix - 后缀图标/文本
 * @param {boolean} clearable - 是否可清除
 * @param {boolean} disabled - 是否禁用
 */
export const Input = forwardRef(({ 
  type = "text", 
  placeholder, 
  prefix, 
  suffix, 
  clearable = false,
  disabled = false,
  value,
  onChange,
  ...rest 
}, ref) => {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const reduced = useReducedMotion();

  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <div className={"wui-input" + (focused ? " wui-input--focused" : "") + (disabled ? " wui-input--disabled" : "")}>
      {prefix && <span className="wui-input__prefix">{prefix}</span>}
      <input
        ref={ref}
        type={inputType}
        className="wui-input__field"
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
      />
      {type === "password" && (
        <button 
          type="button"
          className="wui-input__toggle"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "隐藏密码" : "显示密码"}
        >
          {showPassword ? "👁" : "👁‍🗨"}
        </button>
      )}
      {clearable && value && (
        <button 
          type="button"
          className="wui-input__clear"
          onClick={() => onChange?.({ target: { value: "" } })}
          aria-label="清除"
        >
          ×
        </button>
      )}
      {suffix && <span className="wui-input__suffix">{suffix}</span>}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
