import { useCallback, useId, useState } from "react";
import "../css/thinking-block.css";

/**
 * WineryUI · ThinkingBlock — Agent 思考折叠块。
 * 受控用 expanded + onExpandedChange，非受控用 defaultExpanded。
 * 无障碍：标题是真实 button，带 aria-expanded / aria-controls；正文区始终存在，折叠时用 hidden 隐藏。
 */

function formatDuration(ms) {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return "";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function ThinkingBlock({
  content,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onExpandedChange,
  duration,
  title = "思考过程",
  className,
  ...rest
}) {
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [innerExpanded, setInnerExpanded] = useState(Boolean(defaultExpanded));
  const isControlled = controlledExpanded !== undefined;
  const expanded = isControlled ? Boolean(controlledExpanded) : innerExpanded;

  const toggle = useCallback(() => {
    const next = !expanded;
    if (!isControlled) setInnerExpanded(next);
    onExpandedChange?.(next);
  }, [expanded, isControlled, onExpandedChange]);

  const contentId = `${baseId}-content`;
  const durationText = formatDuration(duration);
  const rootClass = [
    "wui-thinking-block",
    expanded && "wui-thinking-block--expanded",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} {...rest}>
      <button
        type="button"
        className="wui-thinking-block__toggle"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={toggle}
      >
        <span className="wui-thinking-block__caret" aria-hidden="true" />
        <span className="wui-thinking-block__label">{title}</span>
        {durationText ? <span className="wui-thinking-block__duration">{durationText}</span> : null}
      </button>
      <div id={contentId} className="wui-thinking-block__content" hidden={!expanded}>
        {content}
      </div>
    </div>
  );
}

export default ThinkingBlock;
