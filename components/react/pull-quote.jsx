import "../css/pull-quote.css";

/**
 * WineryUI · PullQuote — editorial「Pull Quote」配方。
 * 衬线斜体 28–36px、左 2px 墨黑竖线、引号陈玫色 1.5 倍字号。
 * size: "small" | "large"；bordered / centered 对应 CSS 修饰类。
 */
export function PullQuote({ cite, size = "default", bordered = false, centered = false, className, children, ...rest }) {
  const cls = [
    "wui-pull-quote",
    size !== "default" && `wui-pull-quote--${size}`,
    bordered && "wui-pull-quote--bordered",
    centered && "wui-pull-quote--centered",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <blockquote {...rest} className={cls}>
      <span className="wui-pull-quote__mark" aria-hidden="true">
        &ldquo;
      </span>
      <p className="wui-pull-quote__body">{children}</p>
      {cite ? <footer className="wui-pull-quote__cite">&mdash; {cite}</footer> : null}
    </blockquote>
  );
}

export default PullQuote;
