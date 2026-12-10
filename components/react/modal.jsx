import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/modal.css";

/**
 * WineryUI · Modal — 受控：open + onDismiss；footer 放动作按钮。点遮罩或 × 关闭。
 * Motion 微交互：遮罩 fade + 对话框 scale 0.96→1 + y 8→0，surface 档 280ms emphasized。
 */
export function Modal({ open, title, onDismiss, footer, children }) {
  const reduced = useReducedMotion();
  const surface = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="wui-modal"
          style={{ animation: "none" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? noAnim : surface}
          onClick={onDismiss}
        >
          <motion.div
            className="wui-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            style={{ animation: "none" }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={reduced ? noAnim : surface}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wui-modal__head">
              <span className="wui-modal__title">{title}</span>
              <button type="button" className="wui-modal__close" aria-label="关闭" onClick={onDismiss}>
                ×
              </button>
            </div>
            {children ? <div className="wui-modal__body">{children}</div> : null}
            {footer ? <div className="wui-modal__foot">{footer}</div> : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Modal;
