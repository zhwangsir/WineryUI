import { useId, useState } from "react";
import "../css/approval-card.css";

/**
 * WineryUI · ApprovalCard — Agent 审批/接管卡。
 * requireReason 为真时，拒绝按钮在原因为空前禁用，点击拒绝也不会触发 onReject。
 * onApprove(reason) / onReject(reason) 收到去除首尾空白后的原因文本；onReasonChange(reason) 跟随输入。
 * status 决定卡片终态（pending / approved / rejected）；终态下不再渲染输入与动作。
 */

const STATUS_LABELS = {
  pending: "等待处理",
  approved: "已批准",
  rejected: "已拒绝",
};

function normalizeStatus(status) {
  return Object.prototype.hasOwnProperty.call(STATUS_LABELS, status) ? status : "pending";
}

export function ApprovalCard({
  title = "需要你的确认",
  description = "",
  onApprove,
  onReject,
  requireReason = false,
  onReasonChange,
  status = "pending",
  disabled = false,
  className,
  ...rest
}) {
  const reasonId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [reason, setReason] = useState("");
  const resolvedStatus = normalizeStatus(status);
  const isPending = resolvedStatus === "pending";
  const trimmed = reason.trim();
  const canApprove = !disabled;
  const canReject = !disabled && (!requireReason || trimmed.length > 0);

  const handleReasonChange = (event) => {
    const next = event.target.value;
    setReason(next);
    onReasonChange?.(next);
  };

  const handleApprove = () => {
    if (!canApprove) return;
    onApprove?.(trimmed);
  };

  const handleReject = () => {
    if (!canReject) return;
    onReject?.(trimmed);
  };

  const rootClass = [
    "wui-approval-card",
    `wui-approval-card--${resolvedStatus}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} {...rest}>
      <h3 className="wui-approval-card__title">{title}</h3>
      {description ? <p className="wui-approval-card__description">{description}</p> : null}
      {isPending ? (
        <>
          <div className="wui-approval-card__reason">
            <label className="wui-approval-card__reason-label" htmlFor={reasonId}>
              {requireReason ? "拒绝原因（必填）" : "备注（可选）"}
            </label>
            <textarea
              id={reasonId}
              className="wui-approval-card__textarea"
              value={reason}
              disabled={disabled}
              onChange={handleReasonChange}
            />
            {requireReason && !trimmed ? (
              <p className="wui-approval-card__hint">拒绝前需要填写原因</p>
            ) : null}
          </div>
          <div className="wui-approval-card__actions">
            <button
              type="button"
              className="wui-approval-card__button wui-approval-card__button--approve"
              disabled={!canApprove}
              onClick={handleApprove}
            >
              批准
            </button>
            <button
              type="button"
              className="wui-approval-card__button wui-approval-card__button--reject"
              disabled={!canReject}
              onClick={handleReject}
            >
              拒绝
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="wui-approval-card__status">{STATUS_LABELS[resolvedStatus]}</p>
          {trimmed ? <p className="wui-approval-card__description">{trimmed}</p> : null}
        </>
      )}
    </div>
  );
}

export default ApprovalCard;
