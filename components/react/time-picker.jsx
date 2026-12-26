import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/time-picker.css";

/**
 * WineryUI · TimePicker — 时间选择。对标 antd TimePicker / Element Plus el-time-picker。
 * 不使用原生 input[type=time]（浏览器差异大），改为三列可键盘操作的面板。
 * 受控：value + onChange；非受控：defaultValue 起步由组件持有。
 * value 形如 'HH:mm' 或 'HH:mm:ss'；onChange(value|null, timeString)。
 */

const TWO = (value) => String(value).padStart(2, "0");

const buildHours = (step) => {
  const result = [];
  for (let hour = 0; hour < 24; hour += step) result.push(hour);
  return result;
};

const buildMinutes = (step) => {
  const result = [];
  for (let minute = 0; minute < 60; minute += step) result.push(minute);
  return result;
};

const buildSeconds = (step) => {
  const result = [];
  for (let second = 0; second < 60; second += step) result.push(second);
  return result;
};

// 解析 'HH:mm' 或 'HH:mm:ss'，缺秒按 0 处理；非法输入返回 null。
export function parseTime(value) {
  if (typeof value !== "string") return null;
  const parts = value.trim().split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  const numbers = parts.map((part) => Number(part));
  if (numbers.some((item) => !Number.isInteger(item) || item < 0)) return null;
  const [hour, minute, second = 0] = numbers;
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
}

export function formatTime(time, format = "HH:mm") {
  if (!time) return "";
  const base = `${TWO(time.hour)}:${TWO(time.minute)}`;
  return format === "HH:mm:ss" ? `${base}:${TWO(time.second)}` : base;
}

export function TimePicker({
  value,
  defaultValue = null,
  format = "HH:mm",
  hourStep = 1,
  minuteStep = 1,
  secondStep = 1,
  disabled = false,
  disabledTime,
  placeholder = "选择时间",
  allowClear = true,
  onChange,
  onOpenChange,
  className = "",
  style,
  ...rest
}) {
  const generatedId = useId();
  const triggerId = `wui-time-picker-${generatedId}`;
  const panelId = `${triggerId}-panel`;
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => parseTime(defaultValue) ?? { hour: 0, minute: 0, second: 0 });
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const columnRefs = useRef({});

  const selected = controlled ? value : inner;
  const selectedTime = useMemo(() => parseTime(selected), [selected]);

  const hours = useMemo(() => buildHours(Math.max(1, hourStep)), [hourStep]);
  const minutes = useMemo(() => buildMinutes(Math.max(1, minuteStep)), [minuteStep]);
  const seconds = useMemo(() => buildSeconds(Math.max(1, secondStep)), [secondStep]);

  const showSeconds = format === "HH:mm:ss";

  // disabledTime(hour, minute, second) 返回 true 表示该时刻不可选。
  const isTimeDisabled = useCallback(
    (hour, minute, second) => (typeof disabledTime === "function" ? !!disabledTime(hour, minute, second) : false),
    [disabledTime]
  );

  const close = useCallback(() => {
    setOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const commit = useCallback(
    (time) => {
      if (!controlled) setInner(formatTime(time, format));
      onChange?.(formatTime(time, format), formatTime(time, "HH:mm:ss"));
    },
    [controlled, format, onChange]
  );

  const openPanel = useCallback(() => {
    if (disabled) return;
    setDraft(selectedTime ?? { hour: 0, minute: 0, second: 0 });
    setOpen(true);
    onOpenChange?.(true);
  }, [disabled, onOpenChange, selectedTime]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) close();
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  const clear = () => {
    if (!controlled) setInner(null);
    onChange?.(null, "");
    close();
  };

  // 列内键盘操作：上下键移动高亮项，Enter 确认，Home/End 跳到首尾。
  const onColumnKeyDown = (event, kind, options) => {
    const current = draft[kind];
    const index = options.indexOf(current);
    let next = null;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const delta = event.key === "ArrowUp" ? -1 : 1;
      const bounded = (index + delta + options.length) % options.length;
      next = options[bounded];
    } else if (event.key === "Home") {
      event.preventDefault();
      next = options[0];
    } else if (event.key === "End") {
      event.preventDefault();
      next = options[options.length - 1];
    } else return;
    const candidate = { ...draft, [kind]: next };
    if (isTimeDisabled(candidate.hour, candidate.minute, candidate.second)) return;
    setDraft(candidate);
    columnRefs.current[kind]?.focus({ preventScroll: true });
  };

  const renderColumn = (kind, options, label) => {
    const current = draft[kind];
    return (
      <div
        key={kind}
        className="wui-time-picker__column"
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${kind}-${current}`}
        tabIndex={0}
        ref={(element) => {
          columnRefs.current[kind] = element;
        }}
        onKeyDown={(event) => onColumnKeyDown(event, kind, options)}
      >
        {options.map((option) => {
          const disabled = isTimeDisabled(
            kind === "hour" ? option : draft.hour,
            kind === "minute" ? option : draft.minute,
            kind === "second" ? option : draft.second
          );
          const active = option === current;
          return (
            <button
              key={option}
              type="button"
              role="option"
              id={`${kind}-${option}`}
              aria-selected={active}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              className={[
                "wui-time-picker__option",
                active ? "wui-time-picker__option--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                const candidate = { ...draft, [kind]: option };
                if (isTimeDisabled(candidate.hour, candidate.minute, candidate.second)) return;
                setDraft(candidate);
                commit(candidate);
              }}
            >
              {TWO(option)}
            </button>
          );
        })}
      </div>
    );
  };

  const cls = ["wui-time-picker", className].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={rootRef} className={cls} style={style}>
      <button
        id={triggerId}
        ref={triggerRef}
        type="button"
        className={[
          "wui-time-picker__trigger",
          disabled ? "wui-time-picker__trigger--disabled" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            openPanel();
          }
        }}
      >
        <span className={selectedTime ? "wui-time-picker__value" : "wui-time-picker__placeholder"}>
          {selectedTime ? formatTime(selectedTime, format) : placeholder}
        </span>
      </button>
      {allowClear && selectedTime && !disabled && (
        <button type="button" className="wui-time-picker__clear" aria-label="清除时间" onClick={clear}>
          ×
        </button>
      )}
      {open && !disabled && (
        <div
          id={panelId}
          className="wui-time-picker__panel"
          role="dialog"
          aria-label="时间选择器"
          aria-modal="false"
        >
          {renderColumn("hour", hours, "小时")}
          {renderColumn("minute", minutes, "分钟")}
          {showSeconds && renderColumn("second", seconds, "秒")}
        </div>
      )}
    </div>
  );
}

export default TimePicker;
