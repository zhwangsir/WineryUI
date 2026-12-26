import { useEffect, useRef, useState } from "react";
import "../css/code-block.css";

/**
 * WineryUI · CodeBlock — 代码块：语言标签、行号、复制与下载动作。
 * `onCopy(code, ok)` 在复制动作后触发，`ok` 表示剪贴板写入是否成功。
 * `maxHeight` 覆盖局部变量 `--wui-code-block-max-height`。
 */
export function CodeBlock({
  code = "",
  language = "",
  showLineNumbers = false,
  copyable = true,
  onCopy,
  wrap = false,
  maxHeight,
  downloadable = false,
  filename = "snippet.txt",
  copyLabel = "复制",
  copiedLabel = "已复制",
  downloadLabel = "下载",
  className = "",
  ...rest
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    const text = String(code);
    let ok = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else if (typeof document !== "undefined" && typeof document.execCommand === "function") {
        ok = document.execCommand("copy");
      }
    } catch {
      ok = false;
    }
    setCopied(ok);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1500);
    onCopy?.(text, ok);
  };

  const handleDownload = () => {
    try {
      const blob = new Blob([String(code)], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      // 下载是尽力而为的能力；不支持的环境保持代码可读，不抛错。
    }
  };

  const lines = String(code).split("\n");
  const gutterText = lines.map((_, index) => index + 1).join("\n");
  const style =
    maxHeight === undefined
      ? undefined
      : { "--wui-code-block-max-height": typeof maxHeight === "number" ? maxHeight + "px" : maxHeight };
  const classes = ["wui-code-block", wrap ? "wui-code-block--wrap" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} style={style} {...rest}>
      <div className="wui-code-block__header">
        <span className="wui-code-block__language">{language}</span>
        <div className="wui-code-block__actions">
          {copyable ? (
            <button
              type="button"
              className="wui-code-block__button"
              aria-label={copied ? copiedLabel : copyLabel}
              onClick={handleCopy}
            >
              {copied ? copiedLabel : copyLabel}
            </button>
          ) : null}
          {downloadable ? (
            <button
              type="button"
              className="wui-code-block__button"
              aria-label={downloadLabel}
              onClick={handleDownload}
            >
              {downloadLabel}
            </button>
          ) : null}
        </div>
      </div>
      <div className="wui-code-block__body">
        {showLineNumbers ? (
          <pre className="wui-code-block__gutter" aria-hidden="true">
            {gutterText}
          </pre>
        ) : null}
        <pre className="wui-code-block__code">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

export default CodeBlock;
