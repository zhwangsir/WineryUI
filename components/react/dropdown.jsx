import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/dropdown.css";

let dropdownIdCounter = 0;

/**
 * WineryUI · Dropdown — 发丝下拉菜单。受控用 value + onChange，非受控用 defaultValue。
 * Motion 微交互：展开时 slide-down + fade，收起时 slide-up + fade，navigation 档 200ms。
 */
export function Dropdown({ options = [], value, defaultValue, onChange, placeholder = "请选择", ...rest }) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const selected = value !== undefined ? value : inner;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const id = useRef(`wui-dropdown-${++dropdownIdCounter}`);
  const navigation = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  const current = options.find((o) => o.value === selected);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const pick = (o) => {
    setInner(o.value);
    onChange?.(o.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="wui-dropdown" ref={rootRef} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        className="wui-dropdown__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      >
        <span className={current ? "wui-dropdown__value" : "wui-dropdown__placeholder"}>
          {current ? current.label : placeholder}
        </span>
        <span className="wui-dropdown__caret" aria-hidden="true"></span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            className="wui-dropdown__menu"
            role="listbox"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={reduced ? noAnim : navigation}
            style={{ transformOrigin: "top center" }}
          >
            {options.map((o) => (
              <li
                key={String(o.value)}
                role="option"
                aria-selected={o.value === selected}
                className={"wui-dropdown__option" + (o.value === selected ? " wui-dropdown__option--selected" : "")}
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

export default Dropdown;
