import { motion, useReducedMotion } from "motion/react";
import "../css/badge.css";

/**
 * WineryUI · Badge — editorial 配方：1px 描边直角标签，大写 0.2em。
 * accent 变体用陈玫色（选中态/强调，面积纪律同引文）。
 * 根节点透传 className / id / style / data-* 等 rest 属性。
 * Motion 微交互：出现时 scale 0.9→1 + fade，feedback 档 160ms。
 * 消失动画需父级用 AnimatePresence 包裹。
 */
export function Badge({ accent = false, className = "", children, ...rest }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      {...rest}
      className={["wui-badge", accent ? "wui-badge--accent" : "", className].filter(Boolean).join(" ")}
      role="status"
      aria-live="polite"
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.span>
  );
}

export default Badge;
