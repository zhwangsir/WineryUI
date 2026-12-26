import "../css/tag.css";

/**
 * WineryUI · Tag — Product Studio。
 * 标签：可关闭、颜色变体、尺寸、禁用态。关闭按钮可聚焦，回调收到原始事件；disabled 时关闭按钮不可点且不触发 onClose。
 */
export function Tag({
  color = "default", closable = false, disabled = false, onClose, size = "medium",
  className = "", children, ...rest
}) {
  return (
    <span
      {...rest}
      className={[
        "wui-tag",
        "wui-tag--" + color,
        "wui-tag--" + size,
        disabled ? "wui-tag--disabled" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-disabled={disabled || undefined}
    >
      {children}
      {closable ? (
        <button
          type="button"
          className="wui-tag__close"
          disabled={disabled || undefined}
          onClick={(event) => {
            if (disabled) return;
            onClose?.(event);
          }}
          aria-label="关闭标签"
        >
          ×
        </button>
      ) : null}
    </span>
  );
}
