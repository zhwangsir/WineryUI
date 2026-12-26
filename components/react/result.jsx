import "../css/result.css";

/**
 * WineryUI · Result — 结果页：状态图标 + 标题 + 副标题 + 操作区。
 * 对标 antd Result。status: success / error / info / warning / 404 / 403 / 500。
 */
const STATUS_ICONS = {
  success: "✓",
  error: "✗",
  info: "ℹ",
  warning: "⚠",
  404: "404",
  403: "403",
  500: "500",
};

export function Result({ status = "info", title, subTitle, extra, icon, className, style, ...rest }) {
  const glyph = icon ?? STATUS_ICONS[status] ?? STATUS_ICONS.info;
  return (
    <div
      {...rest}
      className={["wui-result", className].filter(Boolean).join(" ")}
      style={style}
      role="status"
      aria-live="polite"
    >
      <div className={`wui-result__icon wui-result__icon--${status}`} aria-hidden="true">
        {glyph}
      </div>
      {title && <div className="wui-result__title">{title}</div>}
      {subTitle && <div className="wui-result__subtitle">{subTitle}</div>}
      {extra && <div className="wui-result__extra">{extra}</div>}
    </div>
  );
}

export default Result;
