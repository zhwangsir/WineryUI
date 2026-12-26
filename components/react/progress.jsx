import { motion, useReducedMotion } from "motion/react";
import "../css/progress.css";

function toFiniteNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * WineryUI · Progress — 发丝轨道 + 墨黑填充。label / showValue 可选；role=progressbar。
 * Motion 微交互：填充 scaleX 0→pct，surface 档 280ms emphasized（仅 transform）。
 */
export function Progress({
  value = 0,
  max = 100,
  label,
  showValue = false,
  className,
  "aria-label": ariaLabel,
  ...rest
}) {
  const reduced = useReducedMotion();
  const safeMax = toFiniteNumber(max, 0);
  const effectiveMax = safeMax > 0 ? safeMax : 0;
  const rawValue = toFiniteNumber(value, 0);
  const clampedValue = effectiveMax > 0 ? Math.min(Math.max(rawValue, 0), effectiveMax) : 0;
  const pct = effectiveMax > 0 ? (clampedValue / effectiveMax) * 100 : 0;
  const rounded = Math.round(pct);
  const resolvedLabel = ariaLabel !== undefined && ariaLabel !== null && String(ariaLabel) !== ""
    ? ariaLabel
    : label !== undefined && label !== null && String(label) !== ""
      ? label
      : "进度";
  const classes = ["wui-progress", className].filter(Boolean).join(" ");

  return (
    <div
      {...rest}
      className={classes}
      role="progressbar"
      aria-valuenow={clampedValue}
      aria-valuemin={0}
      aria-valuemax={effectiveMax}
      aria-label={resolvedLabel}
    >
      {label || showValue ? (
        <div className="wui-progress__meta">
          {label ? <span className="wui-progress__label">{label}</span> : null}
          {showValue ? <span className="wui-progress__value">{rounded}%</span> : null}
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
