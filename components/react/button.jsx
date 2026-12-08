import "../css/button.css";

/**
 * WineryUI · Button — editorial「Contrast Lockup」配方。
 * 墨黑填充 / 纸色文字 / 1px 描边 / 直角 / 大写 label。
 * 所有数值来自 --winery-* 令牌（button.css），组件本身零硬编码。
 *
 * @param {"solid"|"outline"} variant
 */
export function Button({ variant = "solid", disabled = false, children, ...rest }) {
  return (
    <button className={"wui-btn wui-btn--" + variant} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}

export default Button;
