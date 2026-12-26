import "../css/chat-message.css";

/**
 * WineryUI · ChatMessage — 角色气泡（user / assistant / system / tool）。
 * 无内部状态：状态由 `status` 属性呈现，`actions` 由调用方提供。
 * `variant="bubble"` 为默认气泡，`variant="plain"` 为无底色排版。
 */
const STATUS_LABEL = { sending: "发送中", sent: "已发送", error: "发送失败" };

function formatTimestamp(value) {
  if (value instanceof Date) return value.toLocaleTimeString();
  return String(value);
}

export function ChatMessage({
  role = "assistant",
  avatar,
  name,
  timestamp,
  status,
  actions,
  variant = "bubble",
  className = "",
  children,
  ...rest
}) {
  const classes = [
    "wui-chat-message",
    `wui-chat-message--${role}`,
    `wui-chat-message--${variant}`,
    className
  ]
    .filter(Boolean)
    .join(" ");
  const statusText = status ? (STATUS_LABEL[status] ?? status) : "";

  return (
    <article className={classes} data-role={role} {...rest}>
      {avatar ? <div className="wui-chat-message__avatar">{avatar}</div> : null}
      <div className="wui-chat-message__body">
        {name || timestamp ? (
          <header className="wui-chat-message__header">
            {name ? <span className="wui-chat-message__name">{name}</span> : null}
            {timestamp ? (
              <span className="wui-chat-message__timestamp">{formatTimestamp(timestamp)}</span>
            ) : null}
          </header>
        ) : null}
        <div className="wui-chat-message__content">{children}</div>
        {status ? (
          <span
            className={`wui-chat-message__status wui-chat-message__status--${status}`}
            role="status"
            aria-label={statusText}
          >
            {statusText}
          </span>
        ) : null}
        {actions ? <div className="wui-chat-message__actions">{actions}</div> : null}
      </div>
    </article>
  );
}

export default ChatMessage;
