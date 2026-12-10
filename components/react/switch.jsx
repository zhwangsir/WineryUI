import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/switch.css";

/**
 * WineryUI · Switch — editorial 配方：40×20 直角轨道，方形墨色滑钮。
 * 开 = 轨道墨黑填充、滑钮纸色右移（160ms feedback）。
 * Motion 微交互：滑钮 spring 弹性位移，feedback 档。
 */
export function Switch({ checked, defaultChecked, label, id, required, ...rest }) {
  const reduced = useReducedMotion();
  const [inner, setInner] = useState(!!defaultChecked);
  const isOn = checked !== undefined ? checked : inner;
  const handleChange = (e) => {
    if (checked === undefined) setInner(e.target.checked);
    rest.onChange?.(e);
  };
  return (
    <label className="wui-switch">
      <input
        type="checkbox"
        role="switch"
        className="wui-switch__input"
        checked={checked}
        defaultChecked={defaultChecked}
        id={id}
        aria-checked={isOn}
        aria-required={required}
        {...rest}
        onChange={handleChange}
      />
      <span className="wui-switch__track" aria-hidden="true">
        <motion.span
          className="wui-switch__knob"
          style={{ transition: "none" }}
          animate={{ x: isOn ? 20 : 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }}
        />
      </span>
      {label ? <span className="wui-switch__label">{label}</span> : null}
    </label>
  );
}

export default Switch;
