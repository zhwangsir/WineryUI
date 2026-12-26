import { useCallback, useEffect, useId, useRef, useState } from "react";
import "../css/popconfirm.css";

/**
 * WineryUI · PopConfirm — 气泡确认。对标 antd Popconfirm / Element Plus el-popconfirm。
 * 自带 absolute 定位，不复用 components/react/popover.jsx。
 * children 是触发元素；点击它切换气泡；点击外部或 Esc 关闭。
 */

const PLACEMENT_CLASS = {
  top: "wui-popconfirm--top",
  bottom: "wui-popconfirm--bottom",
  left: "wui-popconfirm--left",
  right: "wui-popconfirm--right",
};

export function PopConfirm({
  title,
  description,
  onConfirm,
  onCancel,
  okText = "确定",
  cancelText = "取消",
  placement = "top",
  disabled = false,
  className = "",
  style,
  children,
  ...rest
}) {
  const generatedId = useId();
  const titleId = `wui-popconfirm-${generatedId}-title`;
  const descriptionId = `wui-popconfirm-${generatedId}-description`;
  const bubbleId = `wui-popconfirm-${generatedId}-bubble`;
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const bubbleRef = useRef(null);
  const triggerRef = useRef(null);
  const okRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) close();
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  // 打开时把焦点移入气泡，关闭后焦点回到触发元素。
  useEffect(() => {
    if (open) okRef.current?.focus();
  }, [open]);

  const cancel = () => {
    close();
    onCancel?.();
    triggerRef.current?.focus();
  };

  const confirm = () => {
    close();
    onConfirm?.();
    triggerRef.current?.focus();
  };

  const toggle = () => {
    if (disabled) return;
    setOpen((prev) => !prev);
  };

  const cls = [
    "wui-popconfirm",
    PLACEMENT_CLASS[placement] ?? PLACEMENT_CLASS.top,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span {...rest} ref={rootRef} className={cls} style={style}>
      <span
        ref={triggerRef}
        className="wui-popconfirm__trigger"
        tabIndex={0}
        role="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? bubbleId : undefined}
        aria-disabled={disabled || undefined}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          toggle();
        }}
      >
        {children}
      </span>
      {open && (
        <div
          ref={bubbleRef}
          id={bubbleId}
          className="wui-popconfirm__bubble"
          role="dialog"
          aria-modal="false"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descriptionId : undefined}
        >
          {title && (
            <div id={titleId} className="wui-popconfirm__title">
              {title}
            </div>
          )}
          {description && (
            <div id={descriptionId} className="wui-popconfirm__description">
              {description}
            </div>
          )}
          <div className="wui-popconfirm__footer">
            <button type="button" className="wui-popconfirm__btn" onClick={cancel}>
              {cancelText}
            </button>
            <button
              ref={okRef}
              type="button"
              className="wui-popconfirm__btn wui-popconfirm__btn--primary"
              onClick={confirm}
            >
              {okText}
            </button>
          </div>
        </div>
      )}
    </span>
  );
}

export default PopConfirm;
