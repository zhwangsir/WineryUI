import "../css/tag.css";

/**
 * WineryUI · Tag — Product Studio。
 * 标签：可关闭、颜色变体、尺寸。关闭按钮可聚焦，回调收到原始事件。
 */
export function Tag({
  color = "default", closable = false, onClose, size = "medium",
  className = "", children, ...rest
}) {
  return (
    <span
      {...rest}
      className={["wui-tag", "wui-tag--" + color, "wui-tag--" + size, className].filter(Boolean).join(" ")}
    >
      {children}
      {closable ? (
        <button
          type="button"
          className="wui-tag__close"
          onClick={(event) => onClose?.(event)}
          aria-label="关闭标签"
        >
          ×
        </button>
      ) : null}
    </span>
  );
}
