import "../css/typography.css";

/**
 * WineryUI · Typography — 排印：Title / Text / Paragraph / Link。
 * 对标 antd Typography。语义化 HTML + 令牌驱动排印。
 */
export function TypographyTitle({ level = 1, type, children, className, style, ...rest }) {
  const Tag = `h${level}`;
  const cls = [
    "wui-typography-title",
    `wui-typography-title--${level}`,
    type && `wui-typography-title--${type}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag {...rest} className={cls} style={style}>
      {children}
    </Tag>
  );
}

function resolveTextTag({ code, mark, underline, delete: del, strong }) {
  if (code) return "code";
  if (mark) return "mark";
  if (underline) return "u";
  if (del) return "del";
  if (strong) return "strong";
  return "span";
}

export function TypographyText({
  type,
  disabled,
  mark,
  code,
  underline,
  delete: del,
  strong,
  children,
  className,
  style,
  ...rest
}) {
  const Tag = resolveTextTag({ code, mark, underline, delete: del, strong });
  const cls = [
    "wui-typography-text",
    type && `wui-typography-text--${type}`,
    disabled && "wui-typography-text--disabled",
    mark && "wui-typography-text--mark",
    code && "wui-typography-text--code",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag {...rest} className={cls} style={style}>
      {children}
    </Tag>
  );
}

export function TypographyParagraph({
  type,
  disabled,
  mark,
  code,
  underline,
  delete: del,
  strong,
  children,
  className,
  style,
  ...rest
}) {
  const cls = [
    "wui-typography-paragraph",
    type && `wui-typography-paragraph--${type}`,
    disabled && "wui-typography-paragraph--disabled",
    mark && "wui-typography-paragraph--mark",
    code && "wui-typography-paragraph--code",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const inner = strong ? (
    <strong>{children}</strong>
  ) : underline ? (
    <u>{children}</u>
  ) : del ? (
    <del>{children}</del>
  ) : code ? (
    <code>{children}</code>
  ) : mark ? (
    <mark>{children}</mark>
  ) : (
    children
  );
  return (
    <p {...rest} className={cls} style={style}>
      {inner}
    </p>
  );
}

export function TypographyLink({ href, target, children, className, style, ...rest }) {
  const cls = ["wui-typography-link", className].filter(Boolean).join(" ");
  const rel = target === "_blank" ? "noopener noreferrer" : undefined;
  return (
    <a {...rest} className={cls} href={href} target={target} rel={rel} style={style}>
      {children}
    </a>
  );
}

export const Typography = {
  Title: TypographyTitle,
  Text: TypographyText,
  Paragraph: TypographyParagraph,
  Link: TypographyLink,
};

export default Typography;
