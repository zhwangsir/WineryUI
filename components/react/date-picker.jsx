import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/date-picker.css";

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
const MONTHS = Array.from({ length: 12 }, (_, index) => `${index + 1}月`);
const VIEW_ORDER = ["year", "month", "day"];

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const isSameDay = (a, b) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
const addDays = (date, amount) => {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + amount);
  return next;
};

function formatDate(date, fmt = "YYYY-MM-DD") {
  if (!date) return "";
  const parts = {
    YYYY: String(date.getFullYear()),
    MM: String(date.getMonth() + 1).padStart(2, "0"),
    DD: String(date.getDate()).padStart(2, "0"),
  };
  return fmt.replace(/YYYY|MM|DD/g, (token) => parts[token]);
}

function CalendarPanel({
  selected, rangeStart, rangeEnd, viewDate, onViewDateChange, view, onViewChange,
  disabledDate, onSelect, focusedDate, onFocusedDateChange, headerId, format = "YYYY-MM-DD",
}) {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const today = useMemo(() => startOfDay(new Date()), []);

  const weeks = useMemo(() => {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const prevMonthDays = getDaysInMonth(year, month - 1);
    const cells = [];
    for (let index = firstDay - 1; index >= 0; index--) {
      cells.push({ date: new Date(year, month - 1, prevMonthDays - index), otherMonth: true });
    }
    for (let index = 1; index <= daysInMonth; index++) {
      cells.push({ date: new Date(year, month, index), otherMonth: false });
    }
    for (let index = 42 - cells.length; index >= 1; index--) {
      cells.push({ date: new Date(year, month + 1, index), otherMonth: true });
    }
    const result = [];
    for (let index = 0; index < cells.length; index += 7) result.push(cells.slice(index, index + 7));
    return result;
  }, [year, month]);

  const shift = (delta) => {
    if (view === "day") onViewDateChange(new Date(year, month + delta, 1));
    else if (view === "month") onViewDateChange(new Date(year + delta, month, 1));
    else onViewDateChange(new Date(year + delta * 12, month, 1));
  };

  const title =
    view === "day" ? `${year}年 ${MONTHS[month]}`
      : view === "month" ? `${year}年`
        : `${year - 5} - ${year + 6}`;

  const shiftLabel = (delta) => {
    if (view === "day") return delta < 0 ? "上个月" : "下个月";
    if (view === "month") return delta < 0 ? "上一年" : "下一年";
    return delta < 0 ? "上一组年份" : "下一组年份";
  };

  const handleGridKeyDown = (event) => {
    if (!focusedDate) return;
    let next = null;
    if (event.key === "ArrowLeft") next = addDays(focusedDate, -1);
    else if (event.key === "ArrowRight") next = addDays(focusedDate, 1);
    else if (event.key === "ArrowUp") next = addDays(focusedDate, -7);
    else if (event.key === "ArrowDown") next = addDays(focusedDate, 7);
    else if (event.key === "Home") next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), 1);
    else if (event.key === "End") {
      next = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), getDaysInMonth(focusedDate.getFullYear(), focusedDate.getMonth()));
    } else if (event.key === "PageUp") {
      next = new Date(focusedDate.getFullYear(), focusedDate.getMonth() - (event.shiftKey ? 12 : 1), focusedDate.getDate());
    } else if (event.key === "PageDown") {
      next = new Date(focusedDate.getFullYear(), focusedDate.getMonth() + (event.shiftKey ? 12 : 1), focusedDate.getDate());
    } else return;
    event.preventDefault();
    onFocusedDateChange(next);
    if (next.getMonth() !== month || next.getFullYear() !== year) {
      onViewDateChange(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  };

  const monthSelected = !!selected && selected.getMonth() === month && selected.getFullYear() === year;

  return (
    <div className="wui-date-picker__calendar">
      <div className="wui-date-picker__views" role="group" aria-label="视图切换">
        {VIEW_ORDER.map((item) => (
          <button
            key={item}
            type="button"
            className={[
              "wui-date-picker__view-btn",
              view === item ? "wui-date-picker__view-btn--active" : "",
            ].filter(Boolean).join(" ")}
            aria-pressed={view === item}
            onClick={() => onViewChange(item)}
          >
            {item === "year" ? "年" : item === "month" ? "月" : "日"}
          </button>
        ))}
      </div>
      <div className="wui-date-picker__header">
        <button type="button" className="wui-date-picker__header-btn" aria-label={shiftLabel(-1)} onClick={() => shift(-1)}>
          ‹
        </button>
        <span className="wui-date-picker__header-title" id={headerId}>{title}</span>
        <button type="button" className="wui-date-picker__header-btn" aria-label={shiftLabel(1)} onClick={() => shift(1)}>
          ›
        </button>
      </div>

      {view === "day" && (
        <div className="wui-date-picker__calendar-grid" role="grid" aria-labelledby={headerId}>
          <div className="wui-date-picker__weekdays" role="row">
            {WEEKDAYS.map((day) => (
              <div key={day} role="columnheader" className="wui-date-picker__weekday">{day}</div>
            ))}
          </div>
          <div className="wui-date-picker__days" role="rowgroup" onKeyDown={handleGridKeyDown}>
            {weeks.map((week, weekIndex) => (
              <div className="wui-date-picker__row" role="row" key={weekIndex}>
                {week.map(({ date, otherMonth }) => {
                  const disabled = disabledDate ? !!disabledDate(date) : false;
                  const isSelected = isSameDay(date, selected);
                  const isRangeStart = isSameDay(date, rangeStart);
                  const isRangeEnd = isSameDay(date, rangeEnd);
                  const inRange = !!rangeStart && !!rangeEnd && date > rangeStart && date < rangeEnd;
                  return (
                    <button
                      key={dayKey(date)}
                      type="button"
                      role="gridcell"
                      data-focus-key={dayKey(date)}
                      tabIndex={focusedDate && isSameDay(date, focusedDate) ? 0 : -1}
                      className={[
                        "wui-date-picker__day",
                        otherMonth ? "wui-date-picker__day--other-month" : "",
                        isSameDay(date, today) ? "wui-date-picker__day--today" : "",
                        isSelected ? "wui-date-picker__day--selected" : "",
                        inRange ? "wui-date-picker__day--in-range" : "",
                        isRangeStart ? "wui-date-picker__day--range-start" : "",
                        isRangeEnd ? "wui-date-picker__day--range-end" : "",
                        disabled ? "wui-date-picker__day--disabled" : "",
                      ].filter(Boolean).join(" ")}
                      disabled={disabled}
                      onClick={() => !disabled && onSelect(date)}
                      onFocus={() => onFocusedDateChange(date)}
                      aria-label={formatDate(date, format)}
                      aria-selected={isSelected || isRangeStart || isRangeEnd}
                      aria-current={isSameDay(date, today) ? "date" : undefined}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "month" && (
        <div className="wui-date-picker__months">
          {MONTHS.map((label, index) => (
            <button
              key={label}
              type="button"
              data-focus-key={`month-${index}`}
              tabIndex={-1}
              className={[
                "wui-date-picker__month",
                monthSelected && index === selected.getMonth() ? "wui-date-picker__month--selected" : "",
              ].filter(Boolean).join(" ")}
              aria-pressed={monthSelected && index === selected.getMonth()}
              onClick={() => {
                onViewDateChange(new Date(year, index, 1));
                onViewChange("day");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {view === "year" && (
        <div className="wui-date-picker__years">
          {Array.from({ length: 12 }, (_, index) => year - 5 + index).map((item) => (
            <button
              key={item}
              type="button"
              data-focus-key={`year-${item}`}
              tabIndex={-1}
              className={[
                "wui-date-picker__year",
                selected && selected.getFullYear() === item ? "wui-date-picker__year--selected" : "",
              ].filter(Boolean).join(" ")}
              aria-pressed={!!selected && selected.getFullYear() === item}
              onClick={() => {
                onViewDateChange(new Date(item, month, 1));
                onViewChange("month");
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function useOutsideClose({ open, rootRef, onClose, inputRef }) {
  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) onClose();
    };
    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      onClose();
      inputRef.current?.focus();
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, rootRef, inputRef]);
}

function usePendingFocus(panelRef) {
  const pendingFocus = useRef(null);
  useEffect(() => {
    const key = pendingFocus.current;
    if (!key || !panelRef.current) return;
    const target = panelRef.current.querySelector(`[data-focus-key="${key}"]`);
    if (target) {
      target.focus();
      pendingFocus.current = null;
    }
  });
  return pendingFocus;
}

export function DatePicker({
  value, defaultValue = null, onChange,
  placeholder = "选择日期", disabled = false, disabledDate, presets,
  format = "YYYY-MM-DD", allowClear = true, className = "", id, ...rest
}) {
  const generatedId = useId();
  const inputId = id ?? `wui-date-picker-${generatedId}`;
  const panelId = `${inputId}-panel`;
  const headerId = `${inputId}-header`;
  const controlled = value !== undefined;

  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => defaultValue ?? new Date());
  const [view, setView] = useState("day");
  const [focusedDate, setFocusedDate] = useState(() => defaultValue ?? new Date());
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const pendingFocus = usePendingFocus(panelRef);

  const selected = controlled ? value : inner;
  const selectedKey = selected ? dayKey(selected) : "";
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  useEffect(() => {
    const next = selectedRef.current;
    if (!next) return;
    setViewDate(next);
    setFocusedDate(next);
  }, [selectedKey]);

  const close = useCallback(() => setOpen(false), []);
  useOutsideClose({ open, rootRef, onClose: close, inputRef });

  const commit = (date) => {
    if (!controlled) setInner(date);
    onChange?.(date, formatDate(date, format));
  };

  const selectDate = (date) => {
    commit(date);
    setOpen(false);
    setView("day");
    if (date) {
      setViewDate(date);
      setFocusedDate(date);
    }
  };

  const changeView = (next) => {
    setView(next);
    if (next === "day") pendingFocus.current = dayKey(focusedDate);
    else if (next === "month") pendingFocus.current = `month-${viewDate.getMonth()}`;
    else pendingFocus.current = `year-${viewDate.getFullYear()}`;
  };

  const handleInputKeyDown = (event) => {
    if (disabled) return;
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div {...rest} ref={rootRef} className={["wui-date-picker", className].filter(Boolean).join(" ")}>
      <input
        id={inputId}
        ref={inputRef}
        type="text"
        readOnly
        className={[
          "wui-date-picker__input",
          !selected ? "wui-date-picker__input--placeholder" : "",
          disabled ? "wui-date-picker__input--disabled" : "",
        ].filter(Boolean).join(" ")}
        value={formatDate(selected, format)}
        placeholder={placeholder}
        disabled={disabled}
        onClick={() => !disabled && setOpen((state) => !state)}
        onKeyDown={handleInputKeyDown}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
      />
      {allowClear && selected && !disabled && (
        <button
          type="button"
          className="wui-date-picker__clear"
          aria-label="清除日期"
          onClick={() => {
            commit(null);
            setOpen(false);
          }}
        >
          ×
        </button>
      )}
      {open && !disabled && (
        <div
          className="wui-date-picker__panel"
          id={panelId}
          ref={panelRef}
          role="dialog"
          aria-label="日期选择器"
          aria-modal="false"
        >
          {presets?.length ? (
            <div className="wui-date-picker__presets">
              {presets.map((preset, index) => (
                <button
                  key={preset.label ?? index}
                  type="button"
                  className="wui-date-picker__preset"
                  onClick={() => selectDate(preset.value())}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          ) : null}
          <CalendarPanel
            selected={selected}
            viewDate={viewDate}
            onViewDateChange={setViewDate}
            view={view}
            onViewChange={changeView}
            disabledDate={disabledDate}
            onSelect={selectDate}
            focusedDate={focusedDate}
            onFocusedDateChange={setFocusedDate}
            headerId={headerId}
            format={format}
          />
          <div className="wui-date-picker__footer">
            <button
              type="button"
              className="wui-date-picker__footer-btn"
              disabled={disabledDate ? !!disabledDate(startOfDay(new Date())) : false}
              onClick={() => selectDate(startOfDay(new Date()))}
            >
              今天
            </button>
            <button type="button" className="wui-date-picker__footer-btn" onClick={() => selectDate(null)}>
              清除
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function RangePicker({
  value, defaultValue = [null, null], onChange,
  placeholder = ["开始日期", "结束日期"], disabled = false,
  disabledDate, presets, format = "YYYY-MM-DD", allowClear = true, className = "", id, ...rest
}) {
  const generatedId = useId();
  const inputId = id ?? `wui-range-picker-${generatedId}`;
  const panelId = `${inputId}-panel`;
  const headerId = `${inputId}-header`;
  const controlled = value !== undefined;

  const [inner, setInner] = useState(defaultValue);
  const [pending, setPending] = useState(() => [defaultValue?.[0] ?? null, defaultValue?.[1] ?? null]);
  const [activeField, setActiveField] = useState("start");
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => defaultValue?.[0] ?? new Date());
  const [view, setView] = useState("day");
  const [focusedDate, setFocusedDate] = useState(() => defaultValue?.[0] ?? new Date());
  const rootRef = useRef(null);
  const startRef = useRef(null);
  const endRef = useRef(null);
  const panelRef = useRef(null);
  const pendingFocus = usePendingFocus(panelRef);

  const current = controlled ? value : inner;
  const currentKey = `${current?.[0] ? dayKey(current[0]) : ""}|${current?.[1] ? dayKey(current[1]) : ""}`;

  const currentRef = useRef(current);
  currentRef.current = current;

  useEffect(() => {
    const next = currentRef.current;
    setPending([next?.[0] ?? null, next?.[1] ?? null]);
    if (next?.[0]) {
      setViewDate(next[0]);
      setFocusedDate(next[0]);
    }
  }, [currentKey]);

  const close = useCallback(() => setOpen(false), []);
  useOutsideClose({ open, rootRef, onClose: close, inputRef: startRef });

  const commit = (dates) => {
    if (!controlled) setInner(dates);
    onChange?.(dates, dates.map((date) => formatDate(date, format)));
  };

  const selectDate = (date) => {
    if (activeField === "start") {
      const end = pending[1] && pending[1] >= date ? pending[1] : null;
      setPending([date, end]);
      setFocusedDate(date);
      if (!end) {
        setActiveField("end");
        return;
      }
      commit([date, end]);
    } else {
      const start = pending[0] && pending[0] <= date ? pending[0] : date;
      const end = pending[0] && pending[0] <= date ? date : pending[0];
      setPending([start, end]);
      setFocusedDate(date);
      commit([start, end]);
    }
    setOpen(false);
    setView("day");
  };

  const changeView = (next) => {
    setView(next);
    if (next === "day") pendingFocus.current = dayKey(focusedDate);
    else if (next === "month") pendingFocus.current = `month-${viewDate.getMonth()}`;
    else pendingFocus.current = `year-${viewDate.getFullYear()}`;
  };

  const applyPreset = (preset) => {
    const [start, end] = preset.value();
    setPending([start, end]);
    setFocusedDate(start);
    commit([start, end]);
    setOpen(false);
    setView("day");
  };

  const clear = () => {
    setPending([null, null]);
    commit([null, null]);
    setOpen(false);
  };

  const focusField = (field, event) => {
    if (disabled) return;
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setActiveField(field);
      setOpen(true);
      return;
    }
    setActiveField(field);
    setOpen((state) => (field === activeField ? !state : true));
  };

  return (
    <div {...rest} ref={rootRef} className={["wui-date-picker", "wui-date-picker--range", className].filter(Boolean).join(" ")}>
      <div className="wui-date-picker__range-inputs">
        <input
          id={inputId}
          ref={startRef}
          type="text"
          readOnly
          className={[
            "wui-date-picker__input",
            !pending[0] ? "wui-date-picker__input--placeholder" : "",
            disabled ? "wui-date-picker__input--disabled" : "",
          ].filter(Boolean).join(" ")}
          value={formatDate(pending[0], format)}
          placeholder={placeholder[0]}
          disabled={disabled}
          onClick={(event) => focusField("start", event)}
          onKeyDown={(event) => focusField("start", event)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
        />
        <span className="wui-date-picker__separator" aria-hidden="true"> ~ </span>
        <input
          id={`${inputId}-end`}
          ref={endRef}
          type="text"
          readOnly
          className={[
            "wui-date-picker__input",
            !pending[1] ? "wui-date-picker__input--placeholder" : "",
            disabled ? "wui-date-picker__input--disabled" : "",
          ].filter(Boolean).join(" ")}
          value={formatDate(pending[1], format)}
          placeholder={placeholder[1]}
          disabled={disabled}
          onClick={(event) => focusField("end", event)}
          onKeyDown={(event) => focusField("end", event)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
        />
      </div>
      {allowClear && pending[0] && !disabled && (
        <button type="button" className="wui-date-picker__clear" aria-label="清除日期范围" onClick={clear}>
          ×
        </button>
      )}
      {open && !disabled && (
        <div
          className="wui-date-picker__panel wui-date-picker__panel--range"
          id={panelId}
          ref={panelRef}
          role="dialog"
          aria-label="日期范围选择器"
          aria-modal="false"
        >
          {presets?.length ? (
            <div className="wui-date-picker__presets">
              {presets.map((preset, index) => (
                <button
                  key={preset.label ?? index}
                  type="button"
                  className="wui-date-picker__preset"
                  onClick={() => applyPreset(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          ) : null}
          <CalendarPanel
            selected={pending[0]}
            rangeStart={pending[0]}
            rangeEnd={pending[1]}
            viewDate={viewDate}
            onViewDateChange={setViewDate}
            view={view}
            onViewChange={changeView}
            disabledDate={disabledDate}
            onSelect={selectDate}
            focusedDate={focusedDate}
            onFocusedDateChange={setFocusedDate}
            headerId={headerId}
            format={format}
          />
          <div className="wui-date-picker__footer">
            <button
              type="button"
              className="wui-date-picker__footer-btn"
              disabled={disabledDate ? !!disabledDate(startOfDay(new Date())) : false}
              onClick={() => {
                const today = startOfDay(new Date());
                setPending([today, today]);
                commit([today, today]);
                setOpen(false);
              }}
            >
              今天
            </button>
            <button type="button" className="wui-date-picker__footer-btn" onClick={clear}>清除</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DatePicker;
