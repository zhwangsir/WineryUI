import { useEffect, useImperativeHandle, useRef, useState } from "react";
import "../css/switch.css";

/**
 * WineryUI · Switch — editorial 方形轨道配方，状态与动效由原生 checked + 共享 CSS 驱动。
 * checked 已提供时由父级持有状态；否则 defaultChecked 仅初始化一次，随后由组件持有。
 * onChange 保持原生 change event 契约；父级不提交新 checked 时受控状态不改变。
 * form.reset() 完成默认动作后同步初值/受控值，不派发 change；被取消的 reset 不改状态。
 */
export function Switch({
  checked, defaultChecked = false, label, id, required = false, disabled = false,
  className = "", onChange, ref: forwardedRef, ...rest
}) {
  const initialChecked = useRef(!!defaultChecked);
  const inputRef = useRef(null);
  const checkedRef = useRef(checked);
  checkedRef.current = checked;
  const [inner, setInner] = useState(initialChecked.current);
  const isOn = checked !== undefined ? !!checked : inner;
  useImperativeHandle(forwardedRef, () => inputRef.current, []);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    let active = true;
    const handleReset = (event) => {
      if (input.form !== event.target) return;
      // reset fires before the browser's default action. Wait until all listeners can cancel it.
      queueMicrotask(() => {
        if (!active || event.defaultPrevented || inputRef.current !== input || input.form !== event.target) return;
        const next = checkedRef.current === undefined ? initialChecked.current : !!checkedRef.current;
        if (checkedRef.current === undefined) setInner(next);
        // Use the public DOM setter so the next native click also starts from the restored value.
        input.checked = next;
      });
    };
    // Resolve the live form owner, including form="id" and owner changes; unrelated forms are ignored.
    input.ownerDocument.addEventListener("reset", handleReset, true);
    return () => {
      active = false;
      input.ownerDocument.removeEventListener("reset", handleReset, true);
    };
  }, []);

  const handleChange = (event) => {
    if (disabled) return;
    if (checked === undefined) setInner(event.target.checked);
    onChange?.(event);
  };
  return (
    <label className={"wui-switch" + (disabled ? " wui-switch--disabled" : "")}>
      <input
        {...rest}
        ref={inputRef}
        type="checkbox"
        role="switch"
        className={["wui-switch__input", className].filter(Boolean).join(" ")}
        checked={isOn}
        disabled={disabled}
        required={required}
        id={id}
        aria-checked={isOn}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        onChange={handleChange}
      />
      <span className="wui-switch__track" aria-hidden="true">
        <span className="wui-switch__knob" />
      </span>
      {label ? <span className="wui-switch__label">{label}</span> : null}
    </label>
  );
}

export default Switch;
