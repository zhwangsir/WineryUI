import "../css/empty.css";

/**
 * WineryUI · Empty — 空状态：description + 可选 action 节点。
 */
export function Empty({ description, children }) {
  return (
    <div className="wui-empty" role="status" aria-live="polite">
      <span className="wui-empty__icon" aria-hidden="true"></span>
      {description ? <span className="wui-empty__desc">{description}</span> : null}
      {children ? <div className="wui-empty__action">{children}</div> : null}
    </div>
  );
}

export default Empty;
