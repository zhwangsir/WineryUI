import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../css/calendar.css";

/**
 * WineryUI · Calendar — 月视图日历。对标 antd Calendar / Element Plus el-calendar。
 * 受控：value + onSelect；非受控：defaultValue 起步由组件持有。
 * value / defaultValue 支持 Date 或 'YYYY-MM-DD' 字符串。
 * onSelect(date: Date)；onPanelChange(date: Date) 在月份面板切换时触发。
 */

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const isSameDay = (a, b) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
const toISODay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// 接受 Date 或 'YYYY-MM-DD' 字符串；其它输入返回 null。
export function parseCalendarDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "string") {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

export function Calendar({
  value,
  defaultValue = null,
  disabledDate,
  onSelect,
  onPanelChange,
  className = "",
  style,
  ...rest
}) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(() => parseCalendarDate(defaultValue));
  const selected = controlled ? parseCalendarDate(value) : inner;

  const initialSelected = controlled ? parseCalendarDate(value) : parseCalendarDate(defaultValue);
  const [panelDate, setPanelDate] = useState(() => {
    const initial = initialSelected ?? new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });
  const [focusedDate, setFocusedDate] = useState(() => initialSelected ?? startOfDay(new Date()));
  const rootRef = useRef(null);
  const today = useMemo(() => startOfDay(new Date()), []);

  // 受控值变化时，面板跟随到该值所在月份。
  useEffect(() => {
    if (!selected) return;
    setPanelDate(new Date(selected.getFullYear(), selected.getMonth(), 1));
    setFocusedDate(selected);
  }, [selected ? dayKey(selected) : ""]);

  const year = panelDate.getFullYear();
  const month = panelDate.getMonth();

  const weeks = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const cells = [];
    for (let index = firstDay - 1; index >= 0; index -= 1) {
      cells.push({ date: new Date(year, month - 1, prevMonthDays - index), otherMonth: true });
    }
    for (let index = 1; index <= daysInMonth; index += 1) {
      cells.push({ date: new Date(year, month, index), otherMonth: false });
    }
    for (let index = 42 - cells.length; index >= 1; index -= 1) {
      cells.push({ date: new Date(year, month + 1, index), otherMonth: true });
    }
    const result = [];
    for (let index = 0; index < cells.length; index += 7) result.push(cells.slice(index, index + 7));
    return result;
  }, [year, month]);

  const shiftPanel = useCallback(
    (delta) => {
      const next = new Date(year, month + delta, 1);
      setPanelDate(next);
      setFocusedDate(new Date(next.getFullYear(), next.getMonth(), 1));
      onPanelChange?.(next);
    },
    [month, onPanelChange, year]
  );

  const selectDate = useCallback(
    (date) => {
      if (disabledDate && disabledDate(date)) return;
      if (!controlled) setInner(date);
      onSelect?.(date);
    },
    [controlled, disabledDate, onSelect]
  );

  const handleGridKeyDown = (event) => {
    if (!focusedDate) return;
    let next = null;
    if (event.key === "ArrowLeft") next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() - 1);
    else if (event.key === "ArrowRight") next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() + 1);
    else if (event.key === "ArrowUp") next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() - 7);
    else if (event.key === "ArrowDown") next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), focusedDate.getDate() + 7);
    else if (event.key === "PageUp") {
      event.preventDefault();
      shiftPanel(-1);
      return;
    } else if (event.key === "PageDown") {
      event.preventDefault();
      shiftPanel(1);
      return;
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectDate(focusedDate);
      return;
    } else return;
    event.preventDefault();
    setFocusedDate(next);
    if (next.getMonth() !== month || next.getFullYear() !== year) {
      const moved = new Date(next.getFullYear(), next.getMonth(), 1);
      setPanelDate(moved);
      onPanelChange?.(moved);
    }
  };

  const cls = ["wui-calendar", className].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={rootRef} className={cls} style={style}>
      <div className="wui-calendar__header">
        <button
          type="button"
          className="wui-calendar__nav"
          aria-label="上个月"
          onClick={() => shiftPanel(-1)}
        >
          ‹
        </button>
        <span className="wui-calendar__title" aria-live="polite">
          {year}年 {month + 1}月
        </span>
        <button
          type="button"
          className="wui-calendar__nav"
          aria-label="下个月"
          onClick={() => shiftPanel(1)}
        >
          ›
        </button>
      </div>

      <div className="wui-calendar__weekdays" role="row">
        {WEEKDAYS.map((day) => (
          <div key={day} role="columnheader" className="wui-calendar__weekday">
            {day}
          </div>
        ))}
      </div>

      <div className="wui-calendar__grid" role="grid" onKeyDown={handleGridKeyDown}>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} role="row" className="wui-calendar__row">
            {week.map(({ date, otherMonth }) => {
              const disabled = disabledDate ? !!disabledDate(date) : false;
              const isSelected = isSameDay(date, selected);
              return (
                <div key={dayKey(date)} role="gridcell" className="wui-calendar__cell">
                  <button
                    type="button"
                    className={[
                      "wui-calendar__day",
                      otherMonth ? "wui-calendar__day--other-month" : "",
                      isSameDay(date, today) ? "wui-calendar__day--today" : "",
                      isSelected ? "wui-calendar__day--selected" : "",
                      disabled ? "wui-calendar__day--disabled" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    tabIndex={focusedDate && isSameDay(date, focusedDate) ? 0 : -1}
                    disabled={disabled}
                    aria-label={toISODay(date)}
                    aria-selected={isSelected}
                    aria-current={isSameDay(date, today) ? "date" : undefined}
                    onClick={() => selectDate(date)}
                    onFocus={() => setFocusedDate(date)}
                  >
                    {date.getDate()}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="wui-calendar__footer">
        <button
          type="button"
          className="wui-calendar__today"
          disabled={disabledDate ? !!disabledDate(today) : false}
          onClick={() => {
            selectDate(today);
            const next = new Date(today.getFullYear(), today.getMonth(), 1);
            setPanelDate(next);
            setFocusedDate(today);
            onPanelChange?.(next);
          }}
        >
          今天
        </button>
      </div>
    </div>
  );
}

export default Calendar;
