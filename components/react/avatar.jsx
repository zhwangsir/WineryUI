import { useEffect, useState } from "react";
import "../css/avatar.css";

/**
 * WineryUI · Avatar — Product Studio。
 * 头像：图片/文字/图标，尺寸变体（预设名或数值），圆形/方形。
 * src 加载失败时回退到 children 插槽内容；src 变化后重试图片。
 */
export function Avatar({
  src, alt = "", size = "medium", shape = "circle",
  style, className = "", children, ...rest
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  const showImage = Boolean(src) && !failed;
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
      {showImage ? (
        <img
          src={src}
          alt={alt}
          className="wui-avatar__img"
          onError={() => setFailed(true)}
        />
      ) : (
        children
      )}
    </span>
  );
}
