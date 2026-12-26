import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/checkbox.css";

/**
 * WineryUI · Checkbox — editorial 配方：16px 直角方框，勾选 = 墨黑填充 + 纸色对勾。
 * 非受控用 defaultChecked，受控用 checked。
 * Motion 微交互：勾选时 checkmark scale + fade，feedback 档 160ms。
 */
export function Checkbox({ checked, defaultChecked, label, id, ...rest }) {
  const reduced = useReducedMotion();
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);
  const isChecked = checked !== undefined ? checked : internalChecked;
  const feedback = { duration: 0.16, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  const handleChange = (e) => {
    if (checked === undefined) setInternalChecked(e.target.checked);
  };

  return (
    <label className="wui-checkbox">
      <input
        type="checkbox"
        className="wui-checkbox__input"
        checked={checked}
        defaultChecked={defaultChecked}
        id={id}
        onChange={handleChange}
        {...rest}
      />
      <span className="wui-checkbox__box" aria-hidden="true" style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        <motion.svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          style={{ position: "absolute" }}
          initial={{ opacity: 0, scale: 0 }}
          animate={isChecked ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
          transition={reduced ? noAnim : feedback}
        >
          <path d="M2 5 L4 7 L8 3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </span>
      {label ? <span className="wui-checkbox__label">{label}</span> : null}
    </label>
  );
}

export default Checkbox;
