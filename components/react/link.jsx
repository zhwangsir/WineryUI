import "../css/link.css";

/**
 * WineryUI · TextLink — editorial「Underline Text Link」配方。
 * 12px 大写 0.2em 字距；1px 下划线 hover 时展开（500ms emphasized）。
 */
export function TextLink({ accent = false, children, ...rest }) {
  return (
    <a className={accent ? "wui-link wui-link--accent" : "wui-link"} {...rest}>
      {children}
    </a>
  );
}

export default TextLink;
