import "../css/tooltip.css";

/**
 * WineryUI · Tooltip — hover / focus-within 浮现的发丝描边提示。
 * <Tooltip content="提示文字">触发元素</Tooltip>
 */
export function Tooltip({ content, children, ...rest }) {
  return (
    <span className="wui-tooltip" {...rest}>
      <span className="wui-tooltip__content" role="tooltip">
        {content}
        <span className="wui-tooltip__arrow" aria-hidden="true"></span>
      </span>
      {children}
    </span>
  );
}

export default Tooltip;
