import "../css/card.css";

/**
 * WineryUI · Card — Product Studio。
 * 内容卡片：标题/描述、正文区域、meta 区域。
 * 使用 --winery-shadow-card 与 --winery-radius-card。
 */
export function Card({
  title, description, bordered = true, hoverable = false, meta, className = "", children, ...rest
}) {
  return (
    <div
      {...rest}
      className={[
        "wui-card",
        bordered ? "wui-card--bordered" : "",
        hoverable ? "wui-card--hoverable" : "",
        className
      ].filter(Boolean).join(" ")}
    >
      {(title || description) ? (
        <div className="wui-card__header">
          {title ? <div className="wui-card__title">{title}</div> : null}
          {description ? <div className="wui-card__description">{description}</div> : null}
        </div>
      ) : null}
      <div className="wui-card__body">{children}</div>
      {meta !== undefined && meta !== null && meta !== false ? (
        <div className="wui-card__meta">{meta}</div>
      ) : null}
    </div>
  );
}

export function CardMeta({ title, description, className = "", children, ...rest }) {
  return (
    <div {...rest} className={["wui-card__meta", className].filter(Boolean).join(" ")}>
      {title ? <div className="wui-card__meta-title">{title}</div> : null}
      {description ? <div className="wui-card__meta-description">{description}</div> : null}
      {children}
    </div>
  );
}
