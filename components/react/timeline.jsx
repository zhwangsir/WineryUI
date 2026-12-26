import "../css/timeline.css";

/**
 * WineryUI · Timeline — Product Studio。
 * 时间线：垂直时间轴，节点、内容、颜色变体。
 */
export function Timeline({ className = "", children, ...rest }) {
  return (
    <div {...rest} className={["wui-timeline", className].filter(Boolean).join(" ")} role="list">
      {children}
    </div>
  );
}

export function TimelineItem({ color = "blue", label, className = "", children, ...rest }) {
  return (
    <div
      {...rest}
      className={["wui-timeline__item", "wui-timeline__item--" + color, className].filter(Boolean).join(" ")}
      role="listitem"
    >
      <div className="wui-timeline__dot" aria-hidden="true" />
      <div className="wui-timeline__content">
        {label ? <div className="wui-timeline__label">{label}</div> : null}
        <div className="wui-timeline__body">{children}</div>
      </div>
    </div>
  );
}
