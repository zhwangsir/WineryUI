import { useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/modal.css";

let modalIdCounter = 0;

/**
 * WineryUI · Modal — 受控：open + onDismiss；footer 放动作按钮。点遮罩或 × 关闭。
 * Motion 微交互：遮罩 fade + 对话框 scale 0.96→1 + y 8→0，surface 档 280ms emphasized。
 * 无障碍：焦点陷阱、Escape 关闭、关闭后焦点返回触发元素、aria-labelledby 关联标题。
 */
export function Modal({ open, title, onDismiss, footer, children }) {
  const reduced = useReducedMotion();
  const surface = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  const dialogRef = useRef(null);
  const previouslyFocused = useRef(null);
  const titleId = useRef(`wui-modal-title-${++modalIdCounter}`);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement;
    dialogRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onDismiss?.();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused.current && typeof previouslyFocused.current.focus === "function") {
        previouslyFocused.current.focus();
      }
    };
  }, [open]);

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
            ref={dialogRef}
            className="wui-modal__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId.current}
            tabIndex={-1}
            style={{ animation: "none" }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={reduced ? noAnim : surface}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wui-modal__head">
              <span id={titleId.current} className="wui-modal__title">{title}</span>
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
