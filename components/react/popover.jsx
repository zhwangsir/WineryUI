import { useCallback, useEffect, useId, useRef, useState } from "react";
import "../css/popover.css";

/**
 * WineryUI · Popover — Product Studio。
 * 气泡卡片：触发器、内容区域、位置。
 * trigger 支持 click / hover；触发器可聚焦，Enter/Space 切换，Escape 关闭。
 * 传 open 时由父级持有开合状态；不传时用 defaultOpen 初始化并由组件持有。
 * 关闭态不输出 aria-controls：内容节点此时并不存在，悬空引用对辅助技术无效。
 * 触发器内嵌原生控件（button / a / input 等）时不再处理 Enter/Space：
 * 由原生控件自己派发 click 走同一条开关路径，避免一次按键切换两次。
 */

const NATIVE_ACTIVATION = "button, a[href], input, select, textarea";
const isNativeControl = (target) =>
  Boolean(target && typeof target.closest === "function" && target.closest(NATIVE_ACTIVATION));

export function Popover({
  trigger = "click", content, placement = "bottom",
  open, defaultOpen = false, onOpenChange,
  className = "", children, ...rest
}) {
  const controlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = controlled ? open : innerOpen;
  const rootRef = useRef(null);
  const contentId = useId();

  const setOpen = useCallback((next) => {
    if (!controlled) setInnerOpen(next);
    onOpenChange?.(next);
  }, [controlled, onOpenChange]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen, setOpen]);

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && isOpen) { event.preventDefault(); setOpen(false); return; }
    if (trigger !== "click") return;
    if (event.key !== "Enter" && event.key !== " ") return;
    // 原生控件会自行派发 click（浏览器默认行为），此处不再重复切换。
    if (isNativeControl(event.target)) return;
    event.preventDefault();
    setOpen(!isOpen);
  };

  const isHover = trigger === "hover";

  return (
    <span
      {...rest}
      ref={rootRef}
      className={["wui-popover", className].filter(Boolean).join(" ")}
      onMouseEnter={isHover ? () => setOpen(true) : undefined}
      onMouseLeave={isHover ? () => setOpen(false) : undefined}
    >
      <span
        className="wui-popover__trigger"
        role="button"
        tabIndex={0}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={isOpen ? contentId : undefined}
        onClick={trigger === "click" ? () => setOpen(!isOpen) : undefined}
        onKeyDown={handleKeyDown}
      >
        {children}
      </span>
      {isOpen ? (
        <div
          id={contentId}
          className={["wui-popover__content", "wui-popover__content--" + placement].filter(Boolean).join(" ")}
          role="tooltip"
        >
          {content}
        </div>
      ) : null}
    </span>
  );
}
