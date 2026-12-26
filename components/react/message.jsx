import { useEffect, useRef } from "react";
import "../css/message.css";

/**
 * WineryUI · Message — 顶部居中吐司。autoClose=0 常显；否则到期调 onDone。
 * 无障碍：role="status" + aria-live="polite" 确保屏幕阅读器播报。
 * 回调通过 ref 读取最新 onDone，避免父级每次渲染传入新函数导致计时重置或调用旧闭包。
 */
export function Message({ type, autoClose = 3000, onDone, className = "", style, children, ...rest }) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!autoClose) return undefined;
    const timer = setTimeout(() => onDoneRef.current?.(), autoClose);
    return () => clearTimeout(timer);
  }, [autoClose]);

  const cls = ["wui-message", type ? "wui-message--" + type : "", className].filter(Boolean).join(" ");

  return (
    <div {...rest} className={cls} style={style} role="status" aria-live="polite">
      {children}
    </div>
  );
}

export default Message;
