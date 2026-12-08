import "../css/switch.css";

/**
 * WineryUI · Switch — editorial 配方：40×20 直角轨道，方形墨色滑钮。
 * 开 = 轨道墨黑填充、滑钮纸色右移（160ms feedback）。
 */
export function Switch({ checked, defaultChecked, label, id, ...rest }) {
  return (
    <label className="wui-switch">
      <input
        type="checkbox"
        role="switch"
        className="wui-switch__input"
        checked={checked}
        defaultChecked={defaultChecked}
        id={id}
        {...rest}
      />
      <span className="wui-switch__track" aria-hidden="true">
        <span className="wui-switch__knob"></span>
      </span>
      {label ? <span className="wui-switch__label">{label}</span> : null}
    </label>
  );
}

export default Switch;
