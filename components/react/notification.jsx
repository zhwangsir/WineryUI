import { useCallback, useEffect, useRef, useState } from "react";
import "../css/notification.css";

/**
 * WineryUI · Notification — Product Studio。
 * 全局通知：success/error/warning/info，可自动消失，也可手动关闭。
 * duration 为 0 时不自动消失；onClose 只触发一次（手动关闭后计时器不再重复回调）。
 */
export function Notification({
  type = "info", title, description, duration = 4500, onClose,
  className = "", children, ...rest
}) {
  const [visible, setVisible] = useState(true);
  const closedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const close = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    setVisible(false);
    onCloseRef.current?.();
  }, []);

  useEffect(() => {
    if (!(duration > 0)) return undefined;
    const timer = setTimeout(close, duration);
    return () => clearTimeout(timer);
  }, [close, duration]);

  if (!visible) return null;

  const isError = type === "error" || type === "danger";

  return (
    <div
      {...rest}
      className={["wui-notification", "wui-notification--" + type, className].filter(Boolean).join(" ")}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
    >
      <div className="wui-notification__content">
        {title ? <div className="wui-notification__title">{title}</div> : null}
        {description ? <div className="wui-notification__description">{description}</div> : null}
        {children}
      </div>
      <button type="button" className="wui-notification__close" onClick={close} aria-label="关闭">×</button>
    </div>
  );
}
