import "../css/alert.css";

/**
 * WineryUI · Alert — 发丝卡片 + 2px 色条。变体：info（默认 accent）/ success / warning / danger。
 * danger 变体带 role="alert"，其余 role="status"。
 */
export function Alert({ variant = "info", title, children }) {
  const cls = "wui-alert" + (variant && variant !== "info" ? " wui-alert--" + variant : "");
  return (
    <div className={cls} role={variant === "danger" ? "alert" : "status"}>
      <div className="wui-alert__body">
        {title ? <div className="wui-alert__title">{title}</div> : null}
        {children ? <div className="wui-alert__desc">{children}</div> : null}
      </div>
    </div>
  );
}

export default Alert;
