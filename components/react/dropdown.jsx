import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "../css/dropdown.css";

const PLACEMENTS = ["bottomLeft", "bottomRight", "topLeft", "topRight"];

/**
 * WineryUI · Dropdown — 发丝下拉菜单。受控用 value + onChange，非受控用 defaultValue。
 * 无障碍：combobox 模式，焦点留在触发器，aria-controls + aria-activedescendant 指向选项；
 * 键盘支持 ↑↓/Home/End 移动、Enter/Space 选择、Escape 关闭，禁用项被跳过。
 * Motion 微交互：展开时 slide-down + fade，收起时 slide-up + fade，navigation 档 200ms。
 */
export function Dropdown({
  options = [],
  value,
  defaultValue,
  onChange,
  placeholder = "请选择",
  disabled = false,
  placement = "bottomLeft",
  size = "default",
  label = "下拉选择",
  className,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selected = value !== undefined ? value : inner;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = `wui-dropdown-menu-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const current = options.find((option) => option.value === selected);
  const enabledIndexes = useMemo(
    () => options.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index !== -1),
    [options]
  );

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) close(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, close]);

  const openWith = useCallback(
    (index) => {
      setOpen(true);
      setActiveIndex(index);
    },
    []
  );

  const moveActive = useCallback(
    (direction) => {
      if (!enabledIndexes.length) return;
      const position = enabledIndexes.indexOf(activeIndex);
      const next =
        position === -1
          ? enabledIndexes[0]
          : enabledIndexes[Math.min(Math.max(position + direction, 0), enabledIndexes.length - 1)];
      setActiveIndex(next);
    },
    [activeIndex, enabledIndexes]
  );

  const pick = useCallback(
    (option) => {
      if (!option || option.disabled) return;
      if (value === undefined) setInner(option.value);
      onChange?.(option.value);
      close(true);
    },
    [close, onChange, value]
  );

  const handleTriggerKeyDown = (event) => {
    if (disabled || event.defaultPrevented) return;
    if (!enabledIndexes.length && event.key !== "Escape") return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (open) moveActive(1);
        else openWith(enabledIndexes[0]);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (open) moveActive(-1);
        else openWith(enabledIndexes[enabledIndexes.length - 1]);
        break;
      case "Home":
        event.preventDefault();
        if (!open) setOpen(true);
        setActiveIndex(enabledIndexes[0]);
        break;
      case "End":
        event.preventDefault();
        if (!open) setOpen(true);
        setActiveIndex(enabledIndexes[enabledIndexes.length - 1]);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (!open) {
          openWith(enabledIndexes[0]);
        } else if (activeIndex >= 0) {
          pick(options[activeIndex]);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          close(true);
        }
        break;
      case "Tab":
        if (open) close(false);
        break;
      default:
        break;
    }
  };

  const toggle = useCallback(() => {
    if (disabled) return;
    if (open) close(true);
    else if (enabledIndexes.length) openWith(enabledIndexes[0]);
  }, [close, disabled, enabledIndexes, open, openWith]);

  const position = PLACEMENTS.includes(placement) ? placement : "bottomLeft";
  const rootClass = [
    "wui-dropdown",
    `wui-dropdown--${position}`,
    size !== "default" && `wui-dropdown--${size}`,
    disabled && "wui-dropdown--disabled",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} ref={rootRef} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        className="wui-dropdown__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        aria-activedescendant={open && activeIndex >= 0 ? `${menuId}-option-${activeIndex}` : undefined}
        aria-label={label}
        onClick={toggle}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={current ? "wui-dropdown__value" : "wui-dropdown__placeholder"}>
          {current ? current.label : placeholder}
        </span>
        <span className="wui-dropdown__caret" aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            id={menuId}
            className="wui-dropdown__menu"
            role="listbox"
            aria-label={label}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onMouseDown={(event) => event.preventDefault()}
          >
            {options.map((option, index) => (
              <li
                key={String(option.value)}
                id={`${menuId}-option-${index}`}
                role="option"
                aria-selected={option.value === selected}
                aria-disabled={option.disabled || undefined}
                className={
                  "wui-dropdown__option" +
                  (index === activeIndex ? " wui-dropdown__option--active" : "") +
                  (option.value === selected ? " wui-dropdown__option--selected" : "")
                }
                onMouseEnter={() => {
                  if (!option.disabled) setActiveIndex(index);
                }}
                onClick={() => pick(option)}
              >
                {option.label}
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default Dropdown;
