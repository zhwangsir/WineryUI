import { motion, useReducedMotion } from "motion/react";
import "../css/button.css";

/**
 * WineryUI · Button — editorial「Contrast Lockup」配方。
 * 墨黑填充 / 纸色文字 / 1px 描边 / 直角 / 大写 label。
 * 所有数值来自 --winery-* 令牌（button.css），组件本身零硬编码。
 * Motion 微交互：hover scale 1.02 / tap 0.97，feedback 档 160ms ease-out。
 *
 * @param {"solid"|"outline"} variant
 * @param {string} aria-label - 图标按钮必须提供
 */
export function Button({ variant = "solid", disabled = false, "aria-label": ariaLabel, children, ...rest }) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      className={"wui-btn wui-btn--" + variant}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={disabled || reduced ? undefined : { scale: 1.02 }}
      whileTap={disabled || reduced ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export default Button;
