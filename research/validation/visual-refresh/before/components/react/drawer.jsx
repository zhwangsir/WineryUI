import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/drawer.css";

/**
 * WineryUI · Drawer — 抽屉。受控用 open + onClose。
 * Motion 微交互：从右侧滑入 + 遮罩 fade，关闭时反向，surface 档 280ms。
 */
export function Drawer({ open, onClose, title, children, placement = "right", ...rest }) {
  const reduced = useReducedMotion();
  const surface = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const panelVariants = {
    right: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } },
    left: { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } },
    bottom: { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } },
  };
  const v = panelVariants[placement] || panelVariants.right;

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            className="wui-drawer__overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduced ? noAnim : surface}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            className={"wui-drawer wui-drawer--" + placement}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={reduced ? { opacity: 0 } : v.initial}
            animate={reduced ? { opacity: 1 } : v.animate}
            exit={reduced ? { opacity: 0 } : v.exit}
            transition={reduced ? noAnim : surface}
            {...rest}
          >
            {title ? <div className="wui-drawer__title">{title}</div> : null}
            <div className="wui-drawer__body">{children}</div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export default Drawer;
