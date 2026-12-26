import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/select.css";

let selectIdCounter = 0;

/**
 * WineryUI · Select — 发丝下拉。受控用 value + onChange，非受控用 defaultValue。
 * 无障碍：键盘导航（↑↓/Enter/Escape）、aria-activedescendant、焦点管理、aria-controls。
 * Motion 微交互：展开时 slide-down + fade，收起时 slide-up + fade，navigation 档 200ms。
 */
export function Select({ options = [], value, defaultValue, onChange, placeholder = "请选择", label, ...rest }) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selected = value !== undefined ? value : inner;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxRef = useRef(null);
  const id = useRef(`wui-select-${++selectIdCounter}`);
  const navigation = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  const current = options.find((o) => o.value === selected);

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (open) {
      listboxRef.current?.focus();
      const selIdx = options.findIndex((o) => o.value === selected);
      setActiveIndex(selIdx >= 0 ? selIdx : 0);
    }
  }, [open]);

  const handleTriggerKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) setOpen(true);
    }
  };

  const handleListboxKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, options.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < options.length) pick(options[activeIndex]);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const pick = (o) => {
    setInner(o.value);
    onChange?.(o.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="wui-select" ref={rootRef} {...rest}>
      {label ? <span className="wui-select__label">{label}</span> : null}
      <button
        ref={triggerRef}
        type="button"
        className="wui-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id.current}-listbox`}
        onClick={() => setOpen(!open)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={current ? "wui-select__value" : "wui-select__placeholder"}>
          {current ? current.label : placeholder}
        </span>
        <span className="wui-select__caret" aria-hidden="true"></span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            ref={listboxRef}
            id={`${id.current}-listbox`}
            className="wui-select__menu"
            role="listbox"
            tabIndex={0}
            aria-activedescendant={activeIndex >= 0 ? `${id.current}-option-${activeIndex}` : undefined}
            onKeyDown={handleListboxKeyDown}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={reduced ? noAnim : navigation}
            style={{ transformOrigin: "top center" }}
          >
            {options.map((o, i) => (
              <li
                key={String(o.value)}
                id={`${id.current}-option-${i}`}
                role="option"
                aria-selected={o.value === selected}
                className={"wui-select__option" + (o.value === selected ? " wui-select__option--selected" : "")}
                onClick={() => pick(o)}
              >
                {o.label}
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default Select;
