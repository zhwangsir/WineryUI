import { useEffect, useRef } from "react";
import "../css/toast.css";

/**
 * WineryUI · Toast — 轻量吐司通知：固定定位 + 自动关闭 + 语义色左边线。
 * 对标 antd message / Element Plus ElMessage。
 * props: type（success/error/warning/info）, duration（ms，0=常显）, position, size, onClose。
 * 定时器随 duration 重置，回调通过 ref 读取，避免父级每次渲染传入新函数导致计时重置。
 */
export function Toast({
  type,
  duration = 3000,
  position = "top-center",
  size = "default",
  onClose,
  children,
  className,
  style,
  ...rest
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!duration) return undefined;
    const timer = setTimeout(() => onCloseRef.current?.(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  const isError = type === "error" || type === "danger";
  const cls = [
    "wui-toast",
    type && `wui-toast--${type}`,
    `wui-toast--${position}`,
    size !== "default" && `wui-toast--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      {...rest}
      className={cls}
      style={style}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
    >
      {children}
    </div>
  );
}

export default Toast;
