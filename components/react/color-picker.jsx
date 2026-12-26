import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/color-picker.css";

/**
 * WineryUI · ColorPicker — 对齐 antd ColorPicker：
 * value 为颜色字符串（hex 或 rgb），presets 色板，透明度滑块，format 在 hex / rgb 间切换。
 * 十六进制输入做严格校验，滑块与色板支持键盘操作，色板拖动即时回调 onChange。
 */
const DEFAULT_PRESETS = [
  "#ff4d4f", "#ff7a45", "#ffa940", "#ffd666", "#fff566", "#95de64",
  "#5cdbd3", "#40a9ff", "#597ef7", "#9254de", "#f759ab", "#ffffff", "#000000",
];

const HEX_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_PATTERN = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([0-9]*\.?[0-9]+)\s*)?\)$/i;

function hsvToRgb(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r;
  let g;
  let b;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Parse a hex or rgb()/rgba() color. Returns { rgb, alpha } or null when invalid. */
export function parseColor(input) {
  if (typeof input !== "string") return null;
  const text = input.trim();
  if (!text) return null;
  const hexMatch = text.match(HEX_PATTERN);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex.split("").map((char) => char + char).join("");
    const rgb = [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
    const alpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { rgb, alpha };
  }
  const rgbMatch = text.match(RGB_PATTERN);
  if (rgbMatch) {
    const channels = [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map(Number);
    if (channels.some((channel) => channel > 255)) return null;
    const alpha = rgbMatch[4] === undefined ? 1 : clamp(Number(rgbMatch[4]), 0, 1);
    return { rgb: channels, alpha };
  }
  return null;
}

function formatHex(rgb, alpha) {
  const hex = rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("");
  return alpha < 1 ? `#${hex}${Math.round(alpha * 255).toString(16).padStart(2, "0")}` : `#${hex}`;
}

function formatRgb(rgb, alpha) {
  return alpha < 1
    ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Number(alpha.toFixed(2))})`
    : `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export function ColorPicker({
  value,
  onChange,
  presets = DEFAULT_PRESETS,
  allowClear = true,
  disabled = false,
  format = "hex",
  className = "",
  ...rest
}) {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState([0, 1, 1]);
  const [alpha, setAlpha] = useState(1);
  const [inputValue, setInputValue] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [activeFormat, setActiveFormat] = useState(format);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const errorId = `wui-color-picker-input-error-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const formatRef = useRef(activeFormat);
  formatRef.current = activeFormat;

  const rgb = useMemo(() => hsvToRgb(hsv[0], hsv[1], hsv[2]), [hsv]);
  const currentText = useMemo(
    () => (activeFormat === "rgb" ? formatRgb(rgb, alpha) : formatHex(rgb, alpha)),
    [rgb, alpha, activeFormat]
  );

  useEffect(() => {
    setActiveFormat(format);
  }, [format]);

  useEffect(() => {
    const parsed = parseColor(value);
    if (!parsed) return;
    setHsv(rgbToHsv(...parsed.rgb));
    setAlpha(parsed.alpha);
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const emitColor = useCallback(
    (nextRgb, nextAlpha) => {
      const text = formatRef.current === "rgb" ? formatRgb(nextRgb, nextAlpha) : formatHex(nextRgb, nextAlpha);
      onChange?.(text);
    },
    [onChange]
  );

  const applyHsv = useCallback(
    (nextHsv, nextAlpha = alpha) => {
      setHsv(nextHsv);
      setAlpha(nextAlpha);
      emitColor(hsvToRgb(nextHsv[0], nextHsv[1], nextHsv[2]), nextAlpha);
    },
    [alpha, emitColor]
  );

  const ratioFromEvent = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: rect.width ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0,
      y: rect.height ? clamp((event.clientY - rect.top) / rect.height, 0, 1) : 0,
    };
  };

  const handleSbChange = useCallback(
    (event) => {
      const { x, y } = ratioFromEvent(event);
      applyHsv([hsv[0], x, 1 - y]);
    },
    [hsv, applyHsv]
  );

  const handleHueChange = useCallback(
    (event) => {
      const { x } = ratioFromEvent(event);
      applyHsv([x * 360, hsv[1], hsv[2]]);
    },
    [hsv, applyHsv]
  );

  const handleAlphaChange = useCallback(
    (event) => {
      const { x } = ratioFromEvent(event);
      applyHsv(hsv, x);
    },
    [hsv, applyHsv]
  );

  const handleHueKeyDown = (event) => {
    const step = event.shiftKey ? 10 : 1;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") applyHsv([clamp(hsv[0] + step, 0, 360), hsv[1], hsv[2]]);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") applyHsv([clamp(hsv[0] - step, 0, 360), hsv[1], hsv[2]]);
    else if (event.key === "Home") applyHsv([0, hsv[1], hsv[2]]);
    else if (event.key === "End") applyHsv([360, hsv[1], hsv[2]]);
    else return;
    event.preventDefault();
  };

  const handleAlphaKeyDown = (event) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") applyHsv(hsv, clamp(alpha + step, 0, 1));
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") applyHsv(hsv, clamp(alpha - step, 0, 1));
    else if (event.key === "Home") applyHsv(hsv, 0);
    else if (event.key === "End") applyHsv(hsv, 1);
    else return;
    event.preventDefault();
  };

  const handleSbKeyDown = (event) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    if (event.key === "ArrowRight") applyHsv([hsv[0], clamp(hsv[1] + step, 0, 1), hsv[2]]);
    else if (event.key === "ArrowLeft") applyHsv([hsv[0], clamp(hsv[1] - step, 0, 1), hsv[2]]);
    else if (event.key === "ArrowUp") applyHsv([hsv[0], hsv[1], clamp(hsv[2] + step, 0, 1)]);
    else if (event.key === "ArrowDown") applyHsv([hsv[0], hsv[1], clamp(hsv[2] - step, 0, 1)]);
    else return;
    event.preventDefault();
  };

  const handleInputChange = (event) => {
    const text = event.target.value;
    setInputValue(text);
    const parsed = parseColor(text);
    if (!parsed) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setHsv(rgbToHsv(...parsed.rgb));
    setAlpha(parsed.alpha);
    onChange?.(formatRef.current === "rgb" ? formatRgb(parsed.rgb, parsed.alpha) : formatHex(parsed.rgb, parsed.alpha));
  };

  const handleInputBlur = () => {
    setInputValue("");
    setInvalid(false);
  };

  const handlePresetClick = (color) => {
    const parsed = parseColor(color);
    if (!parsed) return;
    setHsv(rgbToHsv(...parsed.rgb));
    setAlpha(parsed.alpha);
    onChange?.(color);
  };

  const handleClear = () => {
    setHsv([0, 1, 1]);
    setAlpha(1);
    setInputValue("");
    setInvalid(false);
    onChange?.(null);
    setOpen(false);
  };

  const toggleFormat = () => {
    const next = formatRef.current === "rgb" ? "hex" : "rgb";
    setActiveFormat(next);
    onChange?.(next === "rgb" ? formatRgb(rgb, alpha) : formatHex(rgb, alpha));
  };

  return (
    <div {...rest} ref={rootRef} className={["wui-color-picker", className].filter(Boolean).join(" ")}>
      <button
        ref={triggerRef}
        type="button"
        className={["wui-color-picker__trigger", disabled ? "wui-color-picker__trigger--disabled" : ""].filter(Boolean).join(" ")}
        onClick={() => !disabled && setOpen((state) => !state)}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="颜色选择器"
      >
        <span className="wui-color-picker__swatch" style={{ background: currentText }} />
        <span className={value ? "wui-color-picker__value" : "wui-color-picker__placeholder"}>
          {value || "选择颜色"}
        </span>
      </button>
      {open && !disabled && (
        <div className="wui-color-picker__panel" role="dialog" aria-label="颜色选择器">
          <div
            className="wui-color-picker__sb"
            role="application"
            tabIndex={0}
            aria-label="饱和度与明度，使用方向键调整"
            onMouseDown={handleSbChange}
            onMouseMove={(event) => event.buttons === 1 && handleSbChange(event)}
            onKeyDown={handleSbKeyDown}
          >
            <div
              className="wui-color-picker__sb-thumb"
              style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, background: formatHex(hsvToRgb(hsv[0], 1, 1), 1) }}
            />
          </div>
          <div
            className="wui-color-picker__hue"
            role="slider"
            tabIndex={0}
            aria-label="色相"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={Math.round(hsv[0])}
            onMouseDown={handleHueChange}
            onMouseMove={(event) => event.buttons === 1 && handleHueChange(event)}
            onKeyDown={handleHueKeyDown}
          >
            <div className="wui-color-picker__hue-thumb" style={{ left: `${(hsv[0] / 360) * 100}%` }} />
          </div>
          <div
            className="wui-color-picker__alpha"
            style={{ "--wui-color-picker-alpha-color": formatHex(rgb, 1) }}
            role="slider"
            tabIndex={0}
            aria-label="透明度"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(alpha * 100)}
            onMouseDown={handleAlphaChange}
            onMouseMove={(event) => event.buttons === 1 && handleAlphaChange(event)}
            onKeyDown={handleAlphaKeyDown}
          >
            <div className="wui-color-picker__alpha-thumb" style={{ left: `${alpha * 100}%` }} />
          </div>
          <div className="wui-color-picker__inputs">
            <input
              className={[
                "wui-color-picker__input",
                invalid ? "wui-color-picker__input--invalid" : "",
              ].filter(Boolean).join(" ")}
              value={inputValue || currentText}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              placeholder={activeFormat === "rgb" ? "rgb(0, 0, 0)" : "#000000"}
              aria-label="颜色值"
              aria-invalid={invalid || undefined}
              aria-errormessage={invalid ? errorId : undefined}
            />
            {invalid ? (
              <p id={errorId} className="wui-color-picker__input-error">
                颜色格式无效
              </p>
            ) : null}
          </div>
          <div className="wui-color-picker__presets">
            {presets.map((color) => (
              <button
                key={color}
                type="button"
                className={["wui-color-picker__preset", value === color ? "wui-color-picker__preset--selected" : ""].filter(Boolean).join(" ")}
                style={{ background: color }}
                onClick={() => handlePresetClick(color)}
                aria-label={`选择 ${color}`}
              />
            ))}
          </div>
          <div className="wui-color-picker__footer">
            <button type="button" className="wui-color-picker__format-btn" onClick={toggleFormat}>
              {activeFormat === "rgb" ? "切换为 HEX" : "切换为 RGB"}
            </button>
            {allowClear ? (
              <button type="button" className="wui-color-picker__clear-btn" onClick={handleClear}>
                清除
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default ColorPicker;
