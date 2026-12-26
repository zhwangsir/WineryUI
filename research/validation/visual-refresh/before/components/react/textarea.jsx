import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/text-field.css";
import "../css/text-field-extra.css";

/**
 * WineryUI · Textarea — 与 TextField 同一发丝线配方，多行版。
 * 无障碍：aria-describedby 关联 hint/error、aria-invalid、aria-required。
 * Motion 微交互：focus 时边框渐变 + label 上移，status 档 160ms。
 */
export function Textarea({ label, hint, error, rows = 4, id, required, ...rest }) {
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const inputId = id ?? (label ? "wui-area-" + label : undefined);
  const describedBy = inputId ? (error ? inputId + "-error" : hint ? inputId + "-hint" : undefined) : undefined;
  const status = { duration: 0.16, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  return (
    <div className={"wui-text-field" + (error ? " wui-text-field--error" : "")}>
      {label ? (
        <motion.label
          className="wui-text-field__label"
          htmlFor={inputId}
          animate={focused ? { y: -2, scale: 0.95 } : { y: 0, scale: 1 }}
          transition={reduced ? noAnim : status}
          style={{ display: "inline-block", transformOrigin: "left bottom" }}
        >
          {label}
        </motion.label>
      ) : null}
      <div style={{ position: "relative" }}>
        <textarea
          id={inputId}
          rows={rows}
          className="wui-text-field__input wui-text-field__textarea"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
        <motion.div
          aria-hidden="true"
          style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 1, transformOrigin: "left", background: "currentColor" }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={focused ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
          transition={reduced ? noAnim : status}
        />
      </div>
      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="error"
            id={inputId + "-error"}
            className="wui-text-field__error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={reduced ? noAnim : status}
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            id={inputId + "-hint"}
            className="wui-text-field__hint"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={reduced ? noAnim : status}
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default Textarea;
