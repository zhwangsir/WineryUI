import "../css/checkbox.css";

/**
 * WineryUI · Checkbox — editorial 配方：16px 直角方框，勾选 = 墨黑填充 + 纸色对勾。
 * 非受控用 defaultChecked，受控用 checked。
 */
export function Checkbox({ checked, defaultChecked, label, id, ...rest }) {
  return (
    <label className="wui-checkbox">
      <input
        type="checkbox"
        className="wui-checkbox__input"
        checked={checked}
        defaultChecked={defaultChecked}
        id={id}
        {...rest}
      />
      <span className="wui-checkbox__box" aria-hidden="true"></span>
      {label ? <span className="wui-checkbox__label">{label}</span> : null}
    </label>
  );
}

export default Checkbox;
