import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/autocomplete.css";

/**
 * WineryUI · AutoComplete — 自动完成：输入框 + 过滤下拉。
 * 对标 antd AutoComplete / Element Plus el-autocomplete。
 * value + onChange + onSelect：value 受控（父级提交），未传 value 时由 defaultValue 起步的非受控模式。
 * open / defaultOpen 控制展开；options 变化后过滤结果与键盘高亮同步重算。
 * 键盘：↑↓ 移动高亮（跳过禁用项）、Home/End 跳到首尾、Enter 选中、Esc 关闭。
 * ARIA：input 为 combobox，列表为 listbox，通过 aria-activedescendant 指向高亮项。
 */
export function AutoComplete({
  options = [],
  value,
  defaultValue = "",
  onChange,
  onSelect,
  onOpenChange,
  placeholder,
  disabled = false,
  loading = false,
  filterOption = true,
  open: controlledOpen,
  defaultOpen = false,
  className,
  style,
  id,
  onFocus,
  onBlur,
  ...rest
}) {
  const generatedId = useId();
  const listboxId = `wui-autocomplete-${generatedId}-listbox`;
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const blurTimer = useRef(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;
  const isOpen = controlledOpen !== undefined ? controlledOpen : innerOpen;
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const normalizedOptions = useMemo(
    () => options.map((option) => (typeof option === "string" ? { value: option, label: option } : option)),
    [options]
  );

  const matchesFilter = useCallback(
    (option, inputValue) => {
      if (typeof filterOption === "function") return filterOption(inputValue, option);
      if (filterOption === false) return true;
      const text = String(inputValue ?? "").toLowerCase();
      return (
        String(option.label ?? "").toLowerCase().includes(text) ||
        String(option.value ?? "").toLowerCase().includes(text)
      );
    },
    [filterOption]
  );

  const filteredOptions = useMemo(
    () => normalizedOptions.filter((option) => matchesFilter(option, currentValue)),
    [normalizedOptions, matchesFilter, currentValue]
  );

  const enabledIndexes = useMemo(
    () => filteredOptions.reduce((acc, option, index) => {
      if (!option.disabled) acc.push(index);
      return acc;
    }, []),
    [filteredOptions]
  );

  const optionId = (index) => `${listboxId}-option-${index}`;

  const clearBlurTimer = () => {
    if (blurTimer.current !== null) {
      clearTimeout(blurTimer.current);
      blurTimer.current = null;
    }
  };

  const setValue = (next) => {
    if (!isControlled) setInnerValue(next);
    onChange?.(next);
  };

  const setOpen = (next) => {
    if (next === isOpenRef.current) return;
    if (controlledOpen === undefined) setInnerOpen(next);
    if (!next) setActiveIndex(-1);
    onOpenChange?.(next);
  };

  const selectOption = (option) => {
    if (!option || option.disabled) return;
    setValue(option.value);
    onSelect?.(option.value, option);
    clearBlurTimer();
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleInput = (event) => {
    setValue(event.target.value);
    setOpen(true);
    setActiveIndex(-1);
  };

  const handleFocus = (event) => {
    clearBlurTimer();
    setOpen(true);
    onFocus?.(event);
  };

  const handleBlur = (event) => {
    onBlur?.(event);
    clearBlurTimer();
    blurTimer.current = setTimeout(() => {
      blurTimer.current = null;
      setOpen(false);
      setActiveIndex(-1);
    }, 150);
  };

  const moveActive = (delta) => {
    if (!enabledIndexes.length) {
      setActiveIndex(-1);
      return;
    }
    const position = enabledIndexes.indexOf(activeIndex);
    const next = position === -1
      ? (delta > 0 ? enabledIndexes[0] : enabledIndexes[enabledIndexes.length - 1])
      : enabledIndexes[(position + delta + enabledIndexes.length) % enabledIndexes.length];
    setActiveIndex(next);
  };

  const handleKeyDown = (event) => {
    if (event.defaultPrevented) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!isOpen) {
          setOpen(true);
          return;
        }
        moveActive(event.key === "ArrowDown" ? 1 : -1);
        break;
      case "Home":
      case "End":
        if (!isOpen) return;
        event.preventDefault();
        setActiveIndex(
          enabledIndexes.length
            ? (event.key === "Home" ? enabledIndexes[0] : enabledIndexes[enabledIndexes.length - 1])
            : -1
        );
        break;
      case "Enter":
        if (!isOpen) return;
        event.preventDefault();
        if (activeIndex >= 0 && filteredOptions[activeIndex]) selectOption(filteredOptions[activeIndex]);
        else setOpen(false);
        break;
      case "Escape":
        if (!isOpen) return;
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const handler = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      listRef.current.children[activeIndex]?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex >= filteredOptions.length) setActiveIndex(-1);
  }, [activeIndex, filteredOptions.length]);

  useEffect(() => () => clearBlurTimer(), []);

  const cls = ["wui-autocomplete", className].filter(Boolean).join(" ");

  return (
    <div ref={containerRef} className={cls} style={style}>
      <input
        {...rest}
        ref={inputRef}
        id={id}
        className="wui-autocomplete__input"
        type="text"
        value={currentValue}
        onChange={handleInput}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
      />
      <ul
        ref={listRef}
        id={listboxId}
        className="wui-autocomplete__dropdown"
        role="listbox"
        aria-label={placeholder}
        hidden={!isOpen}
      >
        {loading ? (
          <li className="wui-autocomplete__empty">加载中…</li>
        ) : filteredOptions.length === 0 ? (
          <li className="wui-autocomplete__empty">无匹配项</li>
        ) : (
          filteredOptions.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              className={[
                "wui-autocomplete__option",
                index === activeIndex && "wui-autocomplete__option--active",
                option.disabled && "wui-autocomplete__option--disabled",
              ].filter(Boolean).join(" ")}
              role="option"
              aria-selected={index === activeIndex}
              aria-disabled={option.disabled || undefined}
              onMouseDown={(event) => {
                event.preventDefault();
                selectOption(option);
              }}
              onMouseEnter={() => {
                if (!option.disabled) setActiveIndex(index);
              }}
            >
              {option.label ?? option.value}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default AutoComplete;
