import { createContext, useContext } from "react";
import "../css/radio.css";

/**
 * WineryUI · Radio / RadioGroup — editorial 配方：16px 发丝圆环，选中 = 墨黑填充 + 纸色圆点。
 * RadioGroup 用 context 下发 name；单独使用 Radio 时直接传 name。
 * 受控用 checked，非受控用 defaultChecked（原生 input 语义）。
 */
const RadioGroupContext = createContext({ name: undefined, disabled: false });

export function Radio({ value, checked, defaultChecked, label, disabled, name, ...rest }) {
  const group = useContext(RadioGroupContext);
  const isDisabled = Boolean(disabled || group.disabled);
  return (
    <label className={"wui-radio" + (isDisabled ? " wui-radio--disabled" : "")}>
      <input
        type="radio"
        className="wui-radio__input"
        checked={checked}
        defaultChecked={defaultChecked}
        value={value}
        name={name ?? group.name}
        disabled={isDisabled}
        {...rest}
      />
      <span className="wui-radio__circle" aria-hidden="true"></span>
      {label ? <span className="wui-radio__label">{label}</span> : null}
    </label>
  );
}

export function RadioGroup({ name, vertical, disabled = false, className = "", children, ...rest }) {
  return (
    <RadioGroupContext.Provider value={{ name, disabled }}>
      <div
        {...rest}
        className={[
          "wui-radio-group",
          vertical ? "wui-radio-group--vertical" : "",
          disabled ? "wui-radio-group--disabled" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role="radiogroup"
        aria-disabled={disabled || undefined}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
}
