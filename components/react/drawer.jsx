import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "../css/drawer.css";

let scrollLocks = 0;
let previousOverflow = "";

function lockBodyScroll() {
  if (scrollLocks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) {
      document.body.style.overflow = previousOverflow;
      previousOverflow = "";
    }
  };
}

// Check visibility without layout metrics (also works before the first paint).
function isAvailable(element, container) {
  if (element.matches(":disabled") || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  for (let node = element; node; node = node.parentElement) {
    const style = node.ownerDocument.defaultView.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
    if (node === container) break;
  }
  return true;
}

function tabbableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'button, a[href], area[href], input, select, textarea, summary, [tabindex], [contenteditable="true"], audio[controls], video[controls]'
    )
  )
    .filter((element) => element.tabIndex >= 0 && isAvailable(element, container))
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

const PLACEMENTS = ["right", "left", "top", "bottom"];

const PANEL_VARIANTS = {
  right: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } },
  left: { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } },
  top: { initial: { y: "-100%" }, animate: { y: 0 }, exit: { y: "-100%" } },
  bottom: { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } },
};

/**
 * WineryUI · Drawer — 抽屉。受控用 open + onClose。
 * 无障碍：焦点陷阱、关闭后还原焦点、锁定 body 滚动、关闭按钮，对齐 Modal 的既有做法。
 * Motion 微交互：从边缘滑入 + 遮罩 fade，关闭时反向，surface 档 280ms。
 */
export function Drawer({
  open,
  onClose,
  title,
  footer,
  children,
  placement: placementProp = "right",
  width,
  height,
  closable = true,
  maskClosable = true,
  keyboard = true,
  size = "default",
  className,
  style,
  ...rest
}) {
  const reduced = useReducedMotion();
  const titleId = `wui-drawer-title-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  const keyboardRef = useRef(keyboard);

  useLayoutEffect(() => {
    closeRef.current = onClose;
    keyboardRef.current = keyboard;
  }, [onClose, keyboard]);

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    if (!panel) return undefined;
    const doc = panel.ownerDocument;
    const previouslyFocused = doc.activeElement;
    const releaseScroll = lockBodyScroll();
    const focusables = () => tabbableElements(panel);
    const focusFirst = () => (focusables()[0] || panel).focus();
    if (!panel.contains(doc.activeElement)) focusFirst();

    const onKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape" && keyboardRef.current) {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current?.();
      } else if (event.key === "Tab") {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        const active = doc.activeElement;
        if (!items.length) {
          event.preventDefault();
          panel.focus();
        } else if (!items.includes(active) || (event.shiftKey ? active === first : active === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    const onFocusIn = (event) => {
      if (!panel.contains(event.target)) focusFirst();
    };
    doc.addEventListener("keydown", onKeyDown);
    doc.addEventListener("focusin", onFocusIn);
    return () => {
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("focusin", onFocusIn);
      releaseScroll();
      // Restore the opener unless the caller deliberately moved focus elsewhere.
      if (
        (panel.contains(doc.activeElement) || doc.activeElement === doc.body) &&
        previouslyFocused &&
        previouslyFocused.isConnected &&
        !panel.contains(previouslyFocused) &&
        typeof previouslyFocused.focus === "function" &&
        isAvailable(previouslyFocused, panel)
      ) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  const placement = PLACEMENTS.includes(placementProp) ? placementProp : "right";
  const variant = PANEL_VARIANTS[placement];
  const panelClass = [
    "wui-drawer",
    `wui-drawer--${placement}`,
    size !== "default" && `wui-drawer--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const panelStyle = {
    ...(width === undefined ? null : { "--wui-drawer-width": typeof width === "number" ? `${width}px` : width }),
    ...(height === undefined ? null : { "--wui-drawer-height": typeof height === "number" ? `${height}px` : height }),
    ...style,
  };

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="overlay"
            className="wui-drawer__overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={maskClosable ? onClose : undefined}
            aria-hidden="true"
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            ref={panelRef}
            className={panelClass}
            style={panelStyle}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : "抽屉"}
            tabIndex={-1}
            initial={reduced ? { opacity: 0 } : variant.initial}
            animate={reduced ? { opacity: 1 } : variant.animate}
            exit={reduced ? { opacity: 0 } : variant.exit}
            transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            {...rest}
          >
            <div className="wui-drawer__header">
              {title ? (
                <span id={titleId} className="wui-drawer__title">
                  {title}
                </span>
              ) : null}
              {closable ? (
                <button type="button" className="wui-drawer__close" aria-label="关闭" onClick={onClose}>
                  ×
                </button>
              ) : null}
            </div>
            <div className="wui-drawer__body">{children}</div>
            {footer ? <div className="wui-drawer__footer">{footer}</div> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export default Drawer;
