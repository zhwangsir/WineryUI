import "../css/button.css";

/**
 * WineryUI · Button — editorial「Contrast Lockup」配方。
 * React / Vue 使用同一原生按钮与 CSS；焦点、禁用、reduced-motion 均由配方处理。
 * 默认不提交表单；提交操作请显式传 type="submit"。图标按钮必须提供 aria-label。
 * React 19 的 ref 与原生事件通过 rest 传到实际 button；调用方 className 只追加。
 */
export function Button({
  variant = "solid", type = "button", disabled = false, className = "",
  "aria-label": ariaLabel, children, ...rest
}) {
  return (
    <button
      {...rest}
      type={type}
      className={["wui-btn", "wui-btn--" + variant, className].filter(Boolean).join(" ")}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

export default Button;
