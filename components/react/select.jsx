import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/select.css";

let selectIdCounter = 0;

/**
 * WineryUI · Select — 发丝下拉。受控用 value + onChange，非受控用 defaultValue。
 * 无障碍：键盘导航（↑↓/Enter/Escape）、aria-activedescendant、焦点管理、aria-controls。
 * Motion 微交互：展开时 slide-down + fade，收起时 slide-up + fade，navigation 档 200ms。
 */
export function Select({
  options = [],
  value,
  defaultValue,
  onChange,
  placeholder = "请选择",
  label,
  disabled = false,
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
  const listboxRef = useRef(null);
  const id = useRef(`wui-select-${++selectIdCounter}`);
  const navigation = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };
  const list = Array.isArray(options) ? options : [];
  const labelId = `${id.current}-label`;

  const current = list.find((o) => o.value === selected);

  const findEnabledIndex = (start, step) => {
    for (let i = start; i >= 0 && i < list.length; i += step) {
      if (!list[i] || !list[i].disabled) return i;
    }
    return -1;
  };

  useEffect(() => {
    if (!disabled) return;
    setOpen(false);
    setActiveIndex(-1);
  }, [disabled]);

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
      const selIdx = list.findIndex((o) => o.value === selected);
      const initial = selIdx >= 0 && list[selIdx] && !list[selIdx].disabled ? selIdx : findEnabledIndex(0, 1);
      setActiveIndex(initial);
    }
  }, [open]);

  const handleTriggerKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) setOpen(true);
    }
  };

  const handleListboxKeyDown = (e) => {
    if (disabled) return;
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault();
        const next = activeIndex < 0 ? findEnabledIndex(0, 1) : findEnabledIndex(activeIndex + 1, 1);
        if (next >= 0) setActiveIndex(next);
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        const prev = findEnabledIndex(activeIndex < 0 ? list.length - 1 : activeIndex - 1, -1);
        if (prev >= 0) setActiveIndex(prev);
        break;
      }
      case "Home": {
        e.preventDefault();
        const first = findEnabledIndex(0, 1);
        if (first >= 0) setActiveIndex(first);
        break;
      }
      case "End": {
        e.preventDefault();
        const last = findEnabledIndex(list.length - 1, -1);
        if (last >= 0) setActiveIndex(last);
        break;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < list.length) pick(list[activeIndex]);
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
    if (disabled || !o || o.disabled) return;
    setInner(o.value);
    onChange?.(o.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      {...rest}
      className={["wui-select", disabled ? "wui-select--disabled" : "", className].filter(Boolean).join(" ")}
      aria-disabled={disabled || undefined}
    >
      {label ? <span id={labelId} className="wui-select__label">{label}</span> : null}
      <button
        ref={triggerRef}
        type="button"
        className="wui-select__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id.current}-listbox`}
        aria-labelledby={label ? labelId : undefined}
        onClick={() => { if (!disabled) setOpen((prev) => !prev); }}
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
            {list.map((o, i) => {
              const optionDisabled = Boolean(o && o.disabled);
              return (
                <li
                  key={String(o.value)}
                  id={`${id.current}-option-${i}`}
                  role="option"
                  aria-selected={o.value === selected}
                  aria-disabled={optionDisabled || undefined}
                  className={
                    "wui-select__option" +
                    (o.value === selected ? " wui-select__option--selected" : "") +
                    (optionDisabled ? " wui-select__option--disabled" : "")
                  }
                  onClick={() => pick(o)}
                >
                  {o.label}
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default Select;
