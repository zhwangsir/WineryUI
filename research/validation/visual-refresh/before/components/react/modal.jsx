import { useEffect, useId, useLayoutEffect, useRef } from "react";
import "../css/modal.css";

// Check visibility without layout metrics (also works before the first paint).
function isAvailable(element, dialog) {
  if (element.matches(":disabled") || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  for (let node = element; node; node = node.parentElement) {
    const style = node.ownerDocument.defaultView.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
    if (node === dialog) break;
  }
  return true;
}

function tabbableElements(dialog) {
  return Array.from(dialog.querySelectorAll('button, a[href], area[href], input, select, textarea, summary, [tabindex], [contenteditable="true"], audio[controls], video[controls]'))
    .filter((element) => element.tabIndex >= 0 && isAvailable(element, dialog))
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

function ModalSurface({ title, onDismiss, footer, children }) {
  const dialogRef = useRef(null);
  const dismissRef = useRef(onDismiss);
  const titleId = `wui-modal-title-${useId()}`;

  useLayoutEffect(() => { dismissRef.current = onDismiss; }, [onDismiss]);
  // Passive cleanup runs after React's own commit-time focus restoration.
  useEffect(() => {
    const dialog = dialogRef.current;
    const doc = dialog.ownerDocument;
    const previouslyFocused = doc.activeElement;
    const isTopDialog = () => {
      const dialogs = doc.querySelectorAll('[data-wui-modal-open="true"]');
      return dialogs[dialogs.length - 1] === dialog;
    };
    const focusFirst = () => (tabbableElements(dialog)[0] || dialog).focus();
    if (isTopDialog() && !dialog.contains(doc.activeElement)) focusFirst();

    const onKeyDown = (event) => {
      if (event.defaultPrevented || !isTopDialog()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        dismissRef.current?.();
      } else if (event.key === "Tab") {
        const items = tabbableElements(dialog);
        const first = items[0];
        const last = items[items.length - 1];
        const current = doc.activeElement;
        if (!items.length) {
          event.preventDefault();
          dialog.focus();
        } else if (!items.includes(current) || (event.shiftKey ? current === first : current === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    const onFocusIn = (event) => {
      if (isTopDialog() && !dialog.contains(event.target)) focusFirst();
    };
    doc.addEventListener("keydown", onKeyDown);
    doc.addEventListener("focusin", onFocusIn);
    return () => {
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("focusin", onFocusIn);
      // Do not steal a focus destination deliberately chosen by the caller.
      if ((dialog.contains(doc.activeElement) || doc.activeElement === doc.body) &&
          previouslyFocused?.isConnected && !dialog.contains(previouslyFocused) &&
          typeof previouslyFocused.focus === "function" && isAvailable(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, []);

  // Critical content is visible immediately and uses the same CSS as Vue.
  return (
    <div className="wui-modal" onClick={onDismiss}>
      <div
        ref={dialogRef}
        className="wui-modal__dialog"
        data-wui-modal-open="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : "对话框"}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="wui-modal__head">
          <span id={titleId} className="wui-modal__title">{title}</span>
          <button type="button" className="wui-modal__close" aria-label="关闭" onClick={onDismiss}>×</button>
        </div>
        {children ? <div className="wui-modal__body">{children}</div> : null}
        {footer ? <div className="wui-modal__foot">{footer}</div> : null}
      </div>
    </div>
  );
}

/**
 * WineryUI · Modal — 受控 open/onDismiss；footer 放动作按钮。
 * Escape 请求关闭；焦点在打开时进入并在关闭时恢复。内容不依赖入场动画才可见。
 */
export function Modal({ open, ...props }) {
  return open ? <ModalSurface {...props} /> : null;
}

export default Modal;
