import "../css/empty.css";

/**
 * WineryUI · Empty — 空状态：description + 可选 action 节点；根节点透传 rest 属性。
 */
export function Empty({ description, className = "", children, ...rest }) {
  return (
    <div
      {...rest}
      className={["wui-empty", className].filter(Boolean).join(" ")}
      role="status"
      aria-live="polite"
    >
      <span className="wui-empty__icon" aria-hidden="true"></span>
      {description ? <span className="wui-empty__desc">{description}</span> : null}
      {children ? <div className="wui-empty__action">{children}</div> : null}
    </div>
  );
}

export default Empty;
