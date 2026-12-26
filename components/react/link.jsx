import "../css/link.css";

/**
 * WineryUI · TextLink — editorial「Underline Text Link」配方。
 * 12px 大写 0.2em 字距；1px 下划线 hover 时展开（500ms emphasized）。
 * size: "small" | "large" 对应 CSS 尺寸修饰类；underline 常显下划线；
 * disabled 时移除 href、阻止点击并输出 aria-disabled。
 *
 * @param {string} aria-label - 图标链接必须提供
 */
export function TextLink({
  accent = false,
  size = "default",
  underline = false,
  disabled = false,
  href,
  "aria-label": ariaLabel,
  className,
  children,
  onClick,
  tabIndex,
  ...rest
}) {
  const cls = [
    "wui-link",
    accent && "wui-link--accent",
    size !== "default" && `wui-link--${size}`,
    underline && "wui-link--underline",
    disabled && "wui-link--disabled",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      {...rest}
      className={cls}
      href={disabled ? undefined : href}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : tabIndex}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}

export default TextLink;
