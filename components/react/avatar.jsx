import "../css/avatar.css";

/**
 * WineryUI · Avatar — Product Studio。
 * 头像：图片/文字/图标，尺寸变体（预设名或数值），圆形/方形。
 * src 存在时渲染图片（alt 缺省为空，视为装饰图）；否则渲染子节点。
 */
export function Avatar({
  src, alt = "", size = "medium", shape = "circle",
  style, className = "", children, ...rest
}) {
  const custom = typeof size === "number";
  const customStyle = custom
    ? { width: size, height: size, fontSize: Math.round(size / 2.6) }
    : null;
  return (
    <span
      {...rest}
      className={[
        "wui-avatar",
        custom ? "" : "wui-avatar--" + size,
        "wui-avatar--" + shape,
        className
      ].filter(Boolean).join(" ")}
      style={customStyle ? { ...style, ...customStyle } : style}
    >
      {src ? <img src={src} alt={alt} className="wui-avatar__img" /> : children}
    </span>
  );
}
