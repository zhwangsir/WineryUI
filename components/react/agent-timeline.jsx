import { useId, useState } from "react";
import "../css/agent-timeline.css";

/**
 * WineryUI · AgentTimeline — Agent 步骤时间线。
 * steps 由外部持有；activeId 高亮当前步骤（受控）；onStepClick(step, index) 仅在提供时绑定到标题按钮。
 * collapsible 为真时，每个步骤的 detail 由内部展开状态控制，标题按钮不受影响。
 * 无障碍：列表使用 ol/li 语义，当前项 aria-current="step"；详情折叠用真实 button + aria-expanded/aria-controls。
 */

const STATUS_LABELS = {
  pending: "待执行",
  running: "执行中",
  done: "已完成",
  failed: "失败",
  skipped: "已跳过",
};

function normalizeStatus(status) {
  return Object.prototype.hasOwnProperty.call(STATUS_LABELS, status) ? status : "pending";
}

function formatDuration(ms) {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return "";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function AgentTimeline({
  steps = [],
  activeId,
  onStepClick,
  collapsible = false,
  className,
  ...rest
}) {
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [expandedIds, setExpandedIds] = useState([]);

  const toggleStep = (key) => {
    setExpandedIds((previous) =>
      previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]
    );
  };

  const rootClass = ["wui-agent-timeline", className].filter(Boolean).join(" ");

  return (
    <ol className={rootClass} {...rest}>
      {steps.map((step, index) => {
        const status = normalizeStatus(step.status);
        const key = String(step.id);
        const isActive = activeId !== undefined && String(activeId) === key;
        const hasDetail = Boolean(step.detail);
        const isOpen = collapsible && expandedIds.includes(key);
        const detailId = `${baseId}-detail-${index}`;
        const durationText = formatDuration(step.duration);

        return (
          <li
            key={key}
            className={[
              "wui-agent-timeline__step",
              `wui-agent-timeline__step--${status}`,
              isActive && "wui-agent-timeline__step--active",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={isActive ? "step" : undefined}
          >
            <span
              className={[
                "wui-agent-timeline__marker",
                `wui-agent-timeline__marker--${status}`,
              ]
                .filter(Boolean)
                .join(" ")}
              aria-hidden="true"
            />
            <div className="wui-agent-timeline__body">
              <div className="wui-agent-timeline__head">
                {onStepClick ? (
                  <button
                    type="button"
                    className="wui-agent-timeline__title"
                    onClick={() => onStepClick(step, index)}
                  >
                    {step.title}
                  </button>
                ) : (
                  <span className="wui-agent-timeline__title wui-agent-timeline__title--static">
                    {step.title}
                  </span>
                )}
                <span className="wui-agent-timeline__status">{STATUS_LABELS[status]}</span>
                {durationText ? (
                  <span className="wui-agent-timeline__duration">{durationText}</span>
                ) : null}
              </div>
              {collapsible && hasDetail ? (
                <>
                  <button
                    type="button"
                    className="wui-agent-timeline__toggle"
                    aria-expanded={isOpen}
                    aria-controls={detailId}
                    onClick={() => toggleStep(key)}
                  >
                    {isOpen ? "收起详情" : "展开详情"}
                  </button>
                  <div id={detailId} className="wui-agent-timeline__detail" hidden={!isOpen}>
                    {step.detail}
                  </div>
                </>
              ) : null}
              {!collapsible && hasDetail ? (
                <div className="wui-agent-timeline__detail">{step.detail}</div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default AgentTimeline;
