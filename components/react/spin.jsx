import { useState, useEffect } from "react";
import "../css/spin.css";

/**
 * WineryUI · Spin — 加载旋转器：独立或覆盖内容。
 * 对标 antd Spin。支持 spinning / delay / size / tip / children 包裹。
 */
export function Spin({
  spinning = true,
  delay = 0,
  size = "default",
  tip,
  children,
  wrapperClassName,
  className,
  style,
  ...rest
}) {
  const [visible, setVisible] = useState(() => Boolean(spinning) && !delay);

  useEffect(() => {
    if (!spinning) {
      setVisible(false);
      return;
    }
    if (!delay) {
      setVisible(true);
      return;
    }
    setVisible(false);
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [spinning, delay]);

  const spinner = (
    <div
      {...rest}
      className={["wui-spin", size !== "default" && `wui-spin--${size}`, className].filter(Boolean).join(" ")}
      style={style}
      role="status"
      aria-live="polite"
      aria-label={tip ? undefined : "加载中"}
    >
      <div className="wui-spin__dot" aria-hidden="true" />
      {tip && <div className="wui-spin__tip">{tip}</div>}
    </div>
  );

  const hasChildren = children !== undefined && children !== null && children !== false;

  if (hasChildren) {
    return (
      <div
        className={["wui-spin__container", wrapperClassName].filter(Boolean).join(" ")}
        aria-busy={spinning && visible ? true : undefined}
      >
        {children}
        {spinning && visible && <div className="wui-spin__overlay">{spinner}</div>}
      </div>
    );
  }

  return spinning && visible ? spinner : null;
}

export default Spin;
