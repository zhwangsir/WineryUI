import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/mentions.css";

/**
 * WineryUI · Mentions — 提及：textarea + 触发字符下拉。
 * 对标 antd Mentions。
 * value + onChange + onSelect：value 受控（父级提交），未传 value 时由 defaultValue 起步的非受控模式。
 * prefix 触发字符后弹出过滤下拉；触发字符必须位于文本开头或空白之后，避免邮箱等误触发。
 * 键盘：↑↓ 移动高亮（跳过禁用项）、Enter 插入提及（无高亮时保留换行）、Esc 关闭。
 * ARIA：textarea 为 combobox，列表为 listbox，通过 aria-activedescendant 指向高亮项。
 */
export function Mentions({
  options = [],
  value,
  defaultValue = "",
  prefix = "@",
  filterOption = true,
  onChange,
  onSelect,
  placeholder,
  disabled = false,
  loading = false,
  rows = 4,
  className,
  style,
  id,
  ...rest
}) {
  const generatedId = useId();
  const listboxId = `wui-mentions-${generatedId}-listbox`;
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [mention, setMention] = useState(null);
  const textareaRef = useRef(null);
  const containerRef = useRef(null);
  const listRef = useRef(null);
  const frameRef = useRef(0);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;
  const open = mention !== null;

  const normalizedOptions = useMemo(
    () => options.map((option) => (typeof option === "string" ? { value: option, label: option } : option)),
    [options]
  );

  const matchesFilter = useCallback(
    (option, query) => {
      if (typeof filterOption === "function") return filterOption(query, option);
      if (filterOption === false) return true;
      const text = String(query ?? "").toLowerCase();
      return (
        String(option.label ?? "").toLowerCase().includes(text) ||
        String(option.value ?? "").toLowerCase().includes(text)
      );
    },
    [filterOption]
  );

  const filteredOptions = useMemo(
    () => (mention ? normalizedOptions.filter((option) => matchesFilter(option, mention.query)) : []),
    [normalizedOptions, matchesFilter, mention]
  );

  const enabledIndexes = useMemo(
    () => filteredOptions.reduce((acc, option, index) => {
      if (!option.disabled) acc.push(index);
      return acc;
    }, []),
    [filteredOptions]
  );

  const optionId = (index) => `${listboxId}-option-${index}`;

  const detectMention = (text, cursor) => {
    const lastPrefix = text.lastIndexOf(prefix, cursor - 1);
    if (lastPrefix === -1) return null;
    // The trigger must start a word, otherwise "user@example.com" would open the dropdown.
    if (lastPrefix > 0 && /[A-Za-z0-9_]/.test(text[lastPrefix - 1])) return null;
    return { start: lastPrefix, end: cursor, query: text.slice(lastPrefix + prefix.length, cursor) };
  };

  const setValue = (next) => {
    if (!isControlled) setInnerValue(next);
    onChange?.(next);
  };

  const close = () => {
    setMention(null);
    setActiveIndex(-1);
  };

  const handleInput = (event) => {
    const text = event.target.value;
    const cursor = event.target.selectionStart;
    setValue(text);
    const detected = detectMention(text, cursor);
    setMention(detected);
    setActiveIndex(-1);
  };

  const insertMention = (option) => {
    if (!mention || !option || option.disabled) return;
    const textarea = textareaRef.current;
    const text = currentValue;
    const before = text.slice(0, mention.start);
    const after = text.slice(mention.end);
    const inserted = `${prefix}${option.value} `;
    const newText = before + inserted + after;
    setValue(newText);
    onSelect?.(option.value, option);
    close();
    const caret = mention.start + inserted.length;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      if (!textarea) return;
      textarea.setSelectionRange(caret, caret);
      textarea.focus();
    });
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
        if (!open) return;
        event.preventDefault();
        moveActive(event.key === "ArrowDown" ? 1 : -1);
        break;
      case "Enter":
        if (!open) return;
        if (activeIndex < 0 || !filteredOptions[activeIndex]) return;
        event.preventDefault();
        insertMention(filteredOptions[activeIndex]);
        break;
      case "Escape":
        if (!open) return;
        event.preventDefault();
        close();
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const handler = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) close();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      listRef.current.children[activeIndex]?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex >= filteredOptions.length) setActiveIndex(-1);
  }, [activeIndex, filteredOptions.length]);

  useEffect(
    () => () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    },
    []
  );

  const cls = ["wui-mentions", className].filter(Boolean).join(" ");

  return (
    <div ref={containerRef} className={cls} style={style}>
      <textarea
        {...rest}
        ref={textareaRef}
        id={id}
        className="wui-mentions__textarea"
        value={currentValue}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
      />
      <ul
        ref={listRef}
        id={listboxId}
        className="wui-mentions__dropdown"
        role="listbox"
        aria-label={placeholder}
        hidden={!open}
      >
        {loading ? (
          <li className="wui-mentions__empty">加载中…</li>
        ) : filteredOptions.length === 0 ? (
          <li className="wui-mentions__empty">无匹配项</li>
        ) : (
          filteredOptions.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              className={[
                "wui-mentions__option",
                index === activeIndex && "wui-mentions__option--active",
                option.disabled && "wui-mentions__option--disabled",
              ].filter(Boolean).join(" ")}
              role="option"
              aria-selected={index === activeIndex}
              aria-disabled={option.disabled || undefined}
              onMouseDown={(event) => {
                event.preventDefault();
                insertMention(option);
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

export default Mentions;
