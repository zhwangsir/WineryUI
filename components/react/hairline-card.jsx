import { motion, useReducedMotion } from "motion/react";
import "../css/hairline-card.css";

/**
 * WineryUI · HairlineCard — editorial「Hairline Card」配方。
 * 顶部 1px 发丝线 + padding-top；hover 线加深、图片 1.02 慢速放大。
 * Motion 微交互：hover 上浮 2px，navigation 档 240ms emphasized。
 * size: "small" | "large"；elevated / bordered 对应 CSS 修饰类。
 */
export function HairlineCard({
  image,
  imageAlt = "",
  title,
  meta,
  size = "default",
  elevated = false,
  bordered = false,
  className,
  children,
  ...rest
}) {
  const reduced = useReducedMotion();
  const cls = [
    "wui-hairline-card",
    size !== "default" && `wui-hairline-card--${size}`,
    elevated && "wui-hairline-card--elevated",
    bordered && "wui-hairline-card--bordered",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.article
      {...rest}
      className={cls}
      whileHover={reduced ? undefined : { y: -2 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    >
      {image ? (
        <div className="wui-hairline-card__media">
          <img src={image} alt={imageAlt} loading="lazy" />
        </div>
      ) : null}
      <div>
        {title ? <h3 className="wui-hairline-card__title">{title}</h3> : null}
        {children}
        {meta ? <p className="wui-hairline-card__meta">{meta}</p> : null}
      </div>
    </motion.article>
  );
}

export default HairlineCard;
