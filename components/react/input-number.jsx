import { useCallback, useState } from "react";
import "../css/input-number.css";

/**
 * WineryUI · InputNumber — Product Studio。
 * 数字输入：步进按钮、范围限制、精度控制、键盘支持（↑ / ↓）。
 * 传 value 时由父级持有数值；不传时用 defaultValue 初始化并由组件持有。
 * 步进与键盘始终基于当前生效值：受控时取父级的 value，非受控时取输入框内容。
 * onChange 只回传可解析的数字：清空回传 null，非法输入保留在输入框内且不触发回调。
 * 外部传入的 onKeyDown 与组件内部的 ↑ / ↓ 步进处理同时生效（与 Vue 端 v-bind 行为一致）。
 */
const toNumber = (raw) => {
  if (raw === null || raw === undefined || raw === "") return null;
  const parsed = Number(raw);
  return Number.isNaN(parsed) ? null : parsed;
};

// 受控值写入输入框时的显示文本：解析后与新值一致则保留用户原始输入（如 "1." / "01"）。
// 不能用 Number(text) 直接比较：Number("") === 0 会让 value=0 永远无法写回输入框。
const syncText = (rawText, nextValue) => {
  const parsed = toNumber(rawText);
  if (parsed !== null && parsed === toNumber(nextValue)) return rawText;
  return nextValue === null || nextValue === undefined ? "" : String(nextValue);
};

export function InputNumber({
  value, defaultValue, onChange, onKeyDown,
  min = -Infinity, max = Infinity, step = 1, precision,
  disabled = false, readOnly = false, placeholder = "", className = "", ...rest
}) {
  const controlled = value !== undefined;
  const [text, setText] = useState(() => (controlled ? "" : String(defaultValue ?? "")));
  const [prevValue, setPrevValue] = useState(undefined);

  // 受控值变化时同步显示文本；用户原始输入（如 "1."）解析后与新值一致时保留原文。
  if (controlled && value !== prevValue) {
    setPrevValue(value);
    const nextText = syncText(text, value);
    if (nextText !== text) setText(nextText);
  }

  const base = controlled ? toNumber(value) : toNumber(text);
  const current = base ?? 0;

  // 先按 precision 舍入，再夹取到 [min, max]：顺序颠倒会让舍入结果越界（如 min=0.04、precision=1 → 0）。
  const clamp = useCallback((raw) => {
    let next = raw;
    if (precision !== undefined && precision !== null) next = Number(next.toFixed(precision));
    if (Number.isFinite(min)) next = Math.max(next, min);
    if (Number.isFinite(max)) next = Math.min(next, max);
    return next;
  }, [min, max, precision]);

  const commit = useCallback((next) => {
    if (!controlled) setText(String(next));
    onChange?.(next);
  }, [controlled, onChange]);

  const increment = useCallback(() => {
    const next = base === null ? (Number.isFinite(min) ? min : step) : base + step;
    commit(clamp(next));
  }, [base, clamp, commit, min, step]);

  const decrement = useCallback(() => {
    const next = base === null ? (Number.isFinite(min) ? min : 0) : base - step;
    commit(clamp(next));
  }, [base, clamp, commit, min, step]);

  const handleChange = (event) => {
    const raw = event.target.value;
    setText(raw);
    if (raw === "") { onChange?.(null); return; }
    const next = toNumber(raw);
    if (next === null) return;
    onChange?.(next);
  };

  const handleKeyDown = (event) => {
    // 调用方传入的 onKeyDown 与内部步进处理共存：用户回调先执行，组件的 ↑ / ↓ 行为不受影响。
    onKeyDown?.(event);
    if (disabled || readOnly) return;
    if (event.key === "ArrowUp") { event.preventDefault(); increment(); }
    if (event.key === "ArrowDown") { event.preventDefault(); decrement(); }
  };

  const atMin = Number.isFinite(min) && current <= min;
  const atMax = Number.isFinite(max) && current >= max;

  return (
    <div className={["wui-input-number", disabled ? "wui-input-number--disabled" : "", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className="wui-input-number__btn wui-input-number__btn--decrement"
        onClick={decrement}
        disabled={disabled || readOnly || atMin}
        aria-label="减少"
        tabIndex={-1}
      >
        −
      </button>
      <input
        {...rest}
        type="text"
        inputMode="numeric"
        className="wui-input-number__input"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuenow={base === null ? undefined : base}
        role="spinbutton"
      />
      <button
        type="button"
        className="wui-input-number__btn wui-input-number__btn--increment"
        onClick={increment}
        disabled={disabled || readOnly || atMax}
        aria-label="增加"
        tabIndex={-1}
      >
        +
      </button>
    </div>
  );
}
