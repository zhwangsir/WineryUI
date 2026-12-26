import { motion, useReducedMotion } from "motion/react";
import "../css/alert.css";

/**
 * WineryUI · Alert — 发丝卡片 + 2px 色条。变体：info（默认 accent）/ success / warning / danger（error 归一为 danger）。
 * danger 变体带 role="alert"，其余 role="status"。
 * closable 时渲染关闭按钮并回调 onClose，由父级决定是否卸载；根节点透传 rest 属性。
 * Motion 微交互：出现时 slide-in + fade，消失时 slide-out + fade，surface 档 280ms。
 * 父级需用 AnimatePresence 包裹以支持 exit 动画。
 */
export function Alert({
  variant = "info",
  title,
  closable = false,
  onClose,
  className = "",
  children,
  ...rest
}) {
  const reduced = useReducedMotion();
  const surface = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  const normalized = variant === "error" ? "danger" : variant;
  const cls = [
    "wui-alert",
    normalized && normalized !== "info" ? "wui-alert--" + normalized : "",
    closable ? "wui-alert--dismissible" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <motion.div
      {...rest}
      className={cls}
      role={normalized === "danger" ? "alert" : "status"}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
      transition={reduced ? noAnim : surface}
    >
      <div className="wui-alert__body">
        {title ? <div className="wui-alert__title">{title}</div> : null}
        {children ? <div className="wui-alert__desc">{children}</div> : null}
      </div>
      {closable ? (
        <button
          type="button"
          className="wui-alert__close"
          onClick={(event) => onClose?.(event)}
          aria-label="关闭"
        >
          ×
        </button>
      ) : null}
    </motion.div>
  );
}

export default Alert;
