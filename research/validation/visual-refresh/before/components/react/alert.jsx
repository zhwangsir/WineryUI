import { motion, useReducedMotion } from "motion/react";
import "../css/alert.css";

/**
 * WineryUI · Alert — 发丝卡片 + 2px 色条。变体：info（默认 accent）/ success / warning / danger。
 * danger 变体带 role="alert"，其余 role="status"。
 * Motion 微交互：出现时 slide-in + fade，消失时 slide-out + fade，surface 档 280ms。
 * 父级需用 AnimatePresence 包裹以支持 exit 动画。
 */
export function Alert({ variant = "info", title, children }) {
  const reduced = useReducedMotion();
  const surface = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  const cls = "wui-alert" + (variant && variant !== "info" ? " wui-alert--" + variant : "");
  return (
    <motion.div
      className={cls}
      role={variant === "danger" ? "alert" : "status"}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
      transition={reduced ? noAnim : surface}
    >
      <div className="wui-alert__body">
        {title ? <div className="wui-alert__title">{title}</div> : null}
        {children ? <div className="wui-alert__desc">{children}</div> : null}
      </div>
    </motion.div>
  );
}

export default Alert;
