import { motion, useReducedMotion } from "motion/react";
import "../css/progress.css";

/**
 * WineryUI · Progress — 发丝轨道 + 墨黑填充。label / showValue 可选；role=progressbar。
 * Motion 微交互：填充 scaleX 0→pct，surface 档 280ms emphasized（仅 transform）。
 */
export function Progress({ value = 0, max = 100, label, showValue = false }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const reduced = useReducedMotion();
  return (
    <div className="wui-progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      {label || showValue ? (
        <div className="wui-progress__meta">
          {label ? <span className="wui-progress__label">{label}</span> : null}
          {showValue ? <span className="wui-progress__value">{Math.round(pct)}%</span> : null}
        </div>
      ) : null}
      <div className="wui-progress__track">
        <motion.div
          className="wui-progress__fill"
          style={{ width: "100%", transformOrigin: "left", transition: "none" }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: pct / 100 }}
          transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

export default Progress;
