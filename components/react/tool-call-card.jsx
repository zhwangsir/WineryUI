import { useCallback, useId, useState } from "react";
import "../css/tool-call-card.css";

/**
 * WineryUI · ToolCallCard — Agent 工具调用卡。
 * 受控用 expanded + onToggle，非受控用 defaultExpanded；onToggle 只在用户操作时回调，不伪造事件。
 * 无障碍：头部是真实 button（aria-expanded / aria-controls），正文区折叠时用 hidden 隐藏。
 * 安全：参数与结果经 JSON.stringify 序列化为文本节点渲染，不使用 dangerouslySetInnerHTML。
 */

const STATUS_LABELS = {
  pending: "待执行",
  running: "执行中",
  success: "成功",
  error: "失败",
};

function normalizeStatus(status) {
  return Object.prototype.hasOwnProperty.call(STATUS_LABELS, status) ? status : "pending";
}

function toJsonText(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function ToolCallCard({
  name,
  args,
  status = "pending",
  result,
  error,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onToggle,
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
    onToggle?.(next);
  }, [expanded, isControlled, onToggle]);

  const bodyId = `${baseId}-body`;
  const resolvedStatus = normalizeStatus(status);
  const argsText = toJsonText(args);
  const resultText = toJsonText(result);
  const errorText = typeof error === "string" ? error : error ? String(error) : "";

  const rootClass = [
    "wui-tool-call-card",
    `wui-tool-call-card--${resolvedStatus}`,
    expanded && "wui-tool-call-card--expanded",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} {...rest}>
      <button
        type="button"
        className="wui-tool-call-card__toggle"
        aria-expanded={expanded}
        aria-controls={bodyId}
        onClick={toggle}
      >
        <span className="wui-tool-call-card__name">{name}</span>
        <span className="wui-tool-call-card__status">
          <span className="wui-tool-call-card__dot" aria-hidden="true" />
          {STATUS_LABELS[resolvedStatus]}
        </span>
        <span className="wui-tool-call-card__caret" aria-hidden="true" />
      </button>
      <div id={bodyId} className="wui-tool-call-card__body" hidden={!expanded}>
        {argsText ? (
          <div className="wui-tool-call-card__section">
            <span className="wui-tool-call-card__section-label">参数</span>
            <pre className="wui-tool-call-card__code">{argsText}</pre>
          </div>
        ) : null}
        {resultText ? (
          <div className="wui-tool-call-card__section">
            <span className="wui-tool-call-card__section-label">结果</span>
            <pre className="wui-tool-call-card__code">{resultText}</pre>
          </div>
        ) : null}
        {errorText ? (
          <div className="wui-tool-call-card__section">
            <span className="wui-tool-call-card__section-label">错误</span>
            <p className="wui-tool-call-card__error">{errorText}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ToolCallCard;
