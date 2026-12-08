import { useEffect, useRef, useState } from "react";
import "../css/select.css";

/**
 * WineryUI · Select — 发丝下拉。受控用 value + onChange，非受控用 defaultValue。
 * 菜单：外点关闭 / Escape 关闭；选项按钮 role=option。
 */
export function Select({ options = [], value, defaultValue, onChange, placeholder = "请选择", label, ...rest }) {
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue);
  const selected = value !== undefined ? value : inner;
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === selected);

  return (
    <div className="wui-select" ref={rootRef} {...rest}>
      {label ? <span className="wui-select__label">{label}</span> : null}
      <button
        type="button"
        className="wui-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={current ? "wui-select__value" : "wui-select__placeholder"}>
          {current ? current.label : placeholder}
        </span>
        <span className="wui-select__caret" aria-hidden="true"></span>
      </button>
      {open ? (
        <ul className="wui-select__menu" role="listbox">
          {options.map((o) => (
            <li key={String(o.value)}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === selected}
                className={"wui-select__option" + (o.value === selected ? " wui-select__option--selected" : "")}
                onClick={() => {
                  setInner(o.value);
                  onChange?.(o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default Select;
