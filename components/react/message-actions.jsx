import "../css/message-actions.css";

/**
 * WineryUI · MessageActions — 消息操作条。
 * `actions` 可以是预设名（copy / regenerate / edit / dislike / branch）或 { name, label?, disabled? } 对象。
 * `onAction(name, item)` 在点击时触发；`disabled` 禁用全部动作，`loading` 标记忙碌。
 */
const PRESET_ACTIONS = {
  copy: "复制",
  regenerate: "重新生成",
  edit: "编辑",
  dislike: "不喜欢",
  branch: "分支"
};

export function MessageActions({
  actions = [],
  onAction,
  disabled = false,
  loading = false,
  size = "md",
  className = "",
  ...rest
}) {
  const items = actions.map((item, index) => {
    if (typeof item === "string") {
      return { name: item, label: PRESET_ACTIONS[item] ?? item, disabled: false, index };
    }
    const name = item?.name ?? "";
    return {
      name,
      label: item?.label ?? PRESET_ACTIONS[name] ?? name,
      disabled: !!item?.disabled,
      index
    };
  });
  const classes = ["wui-message-actions", `wui-message-actions--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} role="group" aria-busy={loading || undefined} {...rest}>
      {items.map((item) => (
        <button
          key={`${item.name}-${item.index}`}
          type="button"
          className="wui-message-actions__item"
          disabled={disabled || item.disabled}
          aria-disabled={disabled || item.disabled || undefined}
          onClick={() => onAction?.(item.name, item)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export default MessageActions;
