import { createContext, useContext } from "react";
import "../css/radio.css";

/**
 * WineryUI · Radio / RadioGroup — editorial 配方：16px 发丝圆环，选中 = 墨黑填充 + 纸色圆点。
 * RadioGroup 用 context 下发 name；单独使用 Radio 时直接传 name。
 * 受控用 checked，非受控用 defaultChecked（原生 input 语义）。
 */
const RadioGroupName = createContext(undefined);

export function Radio({ value, checked, defaultChecked, label, disabled, name, ...rest }) {
  const groupName = useContext(RadioGroupName);
  return (
    <label className="wui-radio">
      <input
        type="radio"
        className="wui-radio__input"
        checked={checked}
        defaultChecked={defaultChecked}
        value={value}
        name={name ?? groupName}
        disabled={disabled}
        {...rest}
      />
      <span className="wui-radio__circle" aria-hidden="true"></span>
      {label ? <span className="wui-radio__label">{label}</span> : null}
    </label>
  );
}

export function RadioGroup({ name, vertical, children, ...rest }) {
  return (
    <RadioGroupName.Provider value={name}>
      <div
        className={"wui-radio-group" + (vertical ? " wui-radio-group--vertical" : "")}
        role="radiogroup"
        {...rest}
      >
        {children}
      </div>
    </RadioGroupName.Provider>
  );
}
