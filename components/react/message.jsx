import { useEffect } from "react";
import "../css/message.css";

/**
 * WineryUI · Message — 顶部居中吐司。autoClose=0 常显；否则到期调 onDone。
 */
export function Message({ type, autoClose = 3000, onDone, children }) {
  useEffect(() => {
    if (!autoClose) return;
    const t = setTimeout(() => onDone?.(), autoClose);
    return () => clearTimeout(t);
  }, [autoClose]);

  return (
    <div className={"wui-message" + (type ? " wui-message--" + type : "")} role="status">
      {children}
    </div>
  );
}

export default Message;
