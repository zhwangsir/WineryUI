import { useEffect, useRef, useState } from "react";
import "../css/composer.css";

/**
 * WineryUI · Composer — 提示词输入区。
 * 受控：传 `value` 时由父级持有内容，组件通过 `onChange(value)` 上报；不传 `value` 时组件自持（`defaultValue` 初始化）。
 * Enter 发送，Shift+Enter 换行；`loading` 时把发送按钮换成停止按钮。
 * 发送成功后清空输入：受控模式通过 `onChange("")`，非受控模式清空内部状态。
 */
export function Composer({
  value,
  defaultValue = "",
  onChange,
  onSend,
  onStop,
  loading = false,
  disabled = false,
  maxLength,
  placeholder = "输入消息…",
  rows = 1,
  attachments,
  footer,
  sendLabel = "发送",
  stopLabel = "停止",
  "aria-label": ariaLabel = "消息输入框",
  className = "",
  ...rest
}) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const text = controlled ? value : inner;
  const inputRef = useRef(null);

  useEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = element.scrollHeight + "px";
  }, [text]);

  const applyValue = (next) => {
    if (!controlled) setInner(next);
    onChange?.(next);
  };

  const submit = () => {
    if (disabled || loading) return;
    const trimmed = String(text ?? "").trim();
    if (!trimmed) return;
    onSend?.(trimmed);
    applyValue("");
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Enter") return;
    if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    submit();
  };

  const classes = ["wui-composer", disabled ? "wui-composer--disabled" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} {...rest}>
      {attachments ? <div className="wui-composer__attachments">{attachments}</div> : null}
      <textarea
        ref={inputRef}
        className="wui-composer__input"
        rows={rows}
        value={text ?? ""}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        aria-label={ariaLabel}
        onChange={(event) => applyValue(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="wui-composer__footer">
        <div className="wui-composer__hint">{footer}</div>
        <div className="wui-composer__actions">
          {loading ? (
            <button type="button" className="wui-composer__stop" onClick={() => onStop?.()}>
              {stopLabel}
            </button>
          ) : (
            <button type="button" className="wui-composer__send" disabled={disabled} onClick={submit}>
              {sendLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Composer;
