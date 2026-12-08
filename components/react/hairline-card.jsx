import "../css/hairline-card.css";

/**
 * WineryUI · HairlineCard — editorial「Hairline Card」配方。
 * 顶部 1px 发丝线 + padding-top；hover 线加深、图片 1.02 慢速放大。
 */
export function HairlineCard({ image, imageAlt = "", title, meta, children, ...rest }) {
  return (
    <article className="wui-hairline-card" {...rest}>
      {image ? (
        <div className="wui-hairline-card__media">
          <img src={image} alt={imageAlt} loading="lazy" />
        </div>
      ) : null}
      <div className="wui-hairline-card__body">
        {title ? <h3 className="wui-hairline-card__title">{title}</h3> : null}
        {children}
        {meta ? <p className="wui-hairline-card__meta">{meta}</p> : null}
      </div>
    </article>
  );
}

export default HairlineCard;
