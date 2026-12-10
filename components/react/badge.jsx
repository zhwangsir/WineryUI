import { motion, useReducedMotion } from "motion/react";
import "../css/badge.css";

/**
 * WineryUI · Badge — editorial 配方：1px 描边直角标签，大写 0.2em。
 * accent 变体用陈玫色（选中态/强调，面积纪律同引文）。
 * Motion 微交互：出现时 scale 0.9→1 + fade，feedback 档 160ms。
 * 消失动画需父级用 AnimatePresence 包裹。
 */
export function Badge({ accent = false, children }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={accent ? "wui-badge wui-badge--accent" : "wui-badge"}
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
