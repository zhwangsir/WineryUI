import "../css/pull-quote.css";

/**
 * WineryUI · PullQuote — editorial「Pull Quote」配方。
 * 衬线斜体 28–36px、左 2px 墨黑竖线、引号陈玫色 1.5 倍字号。
 */
export function PullQuote({ cite, children }) {
  return (
    <blockquote className="wui-pull-quote">
      <span className="wui-pull-quote__mark" aria-hidden="true">
        &ldquo;
      </span>
      <p className="wui-pull-quote__body">{children}</p>
      {cite ? <footer className="wui-pull-quote__cite">&mdash; {cite}</footer> : null}
    </blockquote>
  );
}

export default PullQuote;
