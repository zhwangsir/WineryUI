import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/checkbox.css";

/**
 * WineryUI · Checkbox — editorial 配方：16px 直角方框，勾选 = 墨黑填充 + 纸色对勾。
 * 非受控用 defaultChecked，受控用 checked；支持 disabled、size 与 indeterminate。
 * Motion 微交互：勾选时 checkmark scale + fade，feedback 档 160ms。
 */
export function Checkbox({
  checked,
  defaultChecked,
  label,
  id,
  disabled = false,
  size,
  indeterminate = false,
  onChange,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);
  const inputRef = useRef(null);
  const isChecked = checked !== undefined ? checked : internalChecked;
  const feedback = { duration: 0.16, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  const handleChange = (e) => {
    if (checked === undefined) setInternalChecked(e.target.checked);
    onChange?.(e);
  };

  const classes = [
    "wui-checkbox",
    size === "small" ? "wui-checkbox--small" : size === "large" ? "wui-checkbox--large" : "",
    disabled ? "wui-checkbox--disabled" : "",
    indeterminate ? "wui-checkbox--indeterminate" : "",
  ].filter(Boolean).join(" ");

  return (
    <label className={classes}>
      <input
        {...rest}
        ref={inputRef}
        type="checkbox"
        className={rest.className ? "wui-checkbox__input " + rest.className : "wui-checkbox__input"}
        checked={checked}
        defaultChecked={defaultChecked}
        id={id}
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : undefined}
        onChange={handleChange}
      />
      <span className="wui-checkbox__box" aria-hidden="true" style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        <motion.svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          className="wui-checkbox__check"
          style={{ position: "absolute" }}
          initial={{ opacity: 0, scale: 0 }}
          animate={indeterminate || isChecked ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
          transition={reduced ? noAnim : feedback}
        >
          <path d={indeterminate ? "M2 5 L8 5" : "M2 5 L4 7 L8 3"} stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </span>
      {label ? <span className="wui-checkbox__label">{label}</span> : null}
    </label>
  );
}

export default Checkbox;
