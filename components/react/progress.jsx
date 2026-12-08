import "../css/progress.css";

/**
 * WineryUI · Progress — 发丝轨道 + 墨黑填充。label / showValue 可选；role=progressbar。
 */
export function Progress({ value = 0, max = 100, label, showValue = false }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="wui-progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      {label || showValue ? (
        <div className="wui-progress__meta">
          {label ? <span className="wui-progress__label">{label}</span> : null}
          {showValue ? <span className="wui-progress__value">{Math.round(pct)}%</span> : null}
        </div>
      ) : null}
      <div className="wui-progress__track">
        <div className="wui-progress__fill" style={{ width: pct + "%" }}></div>
      </div>
    </div>
  );
}

export default Progress;
