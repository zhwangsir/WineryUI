import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/text-field.css";

/**
 * WineryUI · TextField — editorial「Hairline Field」配方。
 * label 12px 大写石墨色；输入框无框，仅底部 1px 发丝线，聚焦加深（200ms）。
 * 支持 hint / error 两种说明态。
 * Motion 微交互：error/hint 切换走 status 档 160ms 淡入上移。
 */
export function TextField({ label, hint, error, id, ...rest }) {
  const inputId = id ?? (label ? "wui-field-" + label : undefined);
  const reduced = useReducedMotion();
  const statusTransition = { duration: 0.16, ease: [0.2, 0, 0, 1] };
  const statusInitial = reduced ? { opacity: 0 } : { opacity: 0, y: -4 };
  return (
    <div className={"wui-text-field" + (error ? " wui-text-field--error" : "")}>
      {label ? (
        <label className="wui-text-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <input id={inputId} className="wui-text-field__input" {...rest} />
      <AnimatePresence mode="wait" initial={false}>
        {error ? (
          <motion.p
            key="error"
            className="wui-text-field__error"
            initial={statusInitial}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={statusTransition}
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            className="wui-text-field__hint"
            initial={statusInitial}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={statusTransition}
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default TextField;
