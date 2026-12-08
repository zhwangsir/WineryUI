import "../css/modal.css";

/**
 * WineryUI · Modal — 受控：open + onDismiss；footer 放动作按钮。点遮罩或 × 关闭。
 */
export function Modal({ open, title, onDismiss, footer, children }) {
  if (!open) return null;
  return (
    <div className="wui-modal" onClick={onDismiss}>
      <div className="wui-modal__dialog" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="wui-modal__head">
          <span className="wui-modal__title">{title}</span>
          <button type="button" className="wui-modal__close" aria-label="关闭" onClick={onDismiss}>
            ×
          </button>
        </div>
        {children ? <div className="wui-modal__body">{children}</div> : null}
        {footer ? <div className="wui-modal__foot">{footer}</div> : null}
      </div>
    </div>
  );
}

export default Modal;
