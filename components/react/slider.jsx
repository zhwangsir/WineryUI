import { useCallback, useEffect, useRef, useState } from "react";
import "../css/slider.css";

/**
 * WineryUI · Slider — Product Studio。
 * 滑块：范围选择、拖拽、键盘支持（← / → / Home / End / PageUp / PageDown）。
 * 传 value 时由父级持有数值；不传时用 defaultValue 初始化并由组件持有。
 */
export function Slider({
  value, defaultValue = 0, onChange, min = 0, max = 100, step = 1, disabled = false,
  className = "", "aria-label": ariaLabel = "滑块", ...rest
}) {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef(null);
  const current = controlled ? value : internal;

  const stateRef = useRef({ current, min, max, step, disabled });
  stateRef.current = { current, min, max, step, disabled };

  const commit = useCallback((next) => {
    if (!controlled) setInternal(next);
    onChange?.(next);
  }, [controlled, onChange]);

  const clamp = useCallback((raw, bounds) => {
    const safeStep = bounds.step > 0 ? bounds.step : 1;
    const snapped = bounds.min + Math.round((raw - bounds.min) / safeStep) * safeStep;
    return Math.min(Math.max(snapped, bounds.min), bounds.max);
  }, []);

  const valueFromClientX = useCallback((clientX) => {
    const track = trackRef.current;
    const bounds = stateRef.current;
    if (!track) return bounds.current;
    const rect = track.getBoundingClientRect();
    if (!rect.width) return bounds.current;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return clamp(bounds.min + ratio * (bounds.max - bounds.min), bounds);
  }, [clamp]);

  useEffect(() => {
    if (!dragging) return undefined;
    const handleMove = (event) => {
      if (stateRef.current.disabled) return;
      commit(valueFromClientX(event.clientX));
    };
    const handleUp = () => setDragging(false);
    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleUp);
    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", handleUp);
    };
  }, [commit, dragging, valueFromClientX]);

  const handleKeyDown = (event) => {
    const bounds = stateRef.current;
    if (bounds.disabled) return;
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = bounds.current + bounds.step;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = bounds.current - bounds.step;
    if (event.key === "Home") next = bounds.min;
    if (event.key === "End") next = bounds.max;
    if (event.key === "PageUp") next = bounds.current + bounds.step * 10;
    if (event.key === "PageDown") next = bounds.current - bounds.step * 10;
    if (next === null) return;
    event.preventDefault();
    // 键盘路径必须和鼠标拖拽一样按 step 对齐，否则 value=7、step=5 时 ArrowRight 会得到 12 而不是 10。
    commit(clamp(next, bounds));
  };

  const percentage = max === min ? 0 : ((current - min) / (max - min)) * 100;

  return (
    <div {...rest} className={["wui-slider", disabled ? "wui-slider--disabled" : "", className].filter(Boolean).join(" ")}>
      <div ref={trackRef} className="wui-slider__track" onMouseDown={(event) => {
        if (disabled) return;
        setDragging(true);
        commit(valueFromClientX(event.clientX));
      }}>
        <div className="wui-slider__fill" style={{ width: percentage + "%" }} />
        <div
          className="wui-slider__thumb"
          style={{ left: percentage + "%" }}
          role="slider"
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          onKeyDown={handleKeyDown}
        />
      </div>
      <span className="wui-slider__value" aria-hidden="true">{current}</span>
    </div>
  );
}
