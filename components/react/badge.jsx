import "../css/badge.css";

/**
 * WineryUI · Badge — editorial 配方：1px 描边直角标签，大写 0.2em。
 * accent 变体用陈玫色（选中态/强调，面积纪律同引文）。
 */
export function Badge({ accent = false, children }) {
  return <span className={accent ? "wui-badge wui-badge--accent" : "wui-badge"}>{children}</span>;
}

export default Badge;
