import { useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/model-selector.css";

/**
 * WineryUI · ModelSelector — Agent 模型选择器。
 * 受控用 value + onChange，非受控用 defaultValue；onChange(model, index) 在选中时调用，index 是原始 models 下标。
 * 下拉行为：点击外部关闭、Esc 关闭并把焦点还给触发按钮、↑↓/Home/End 移动、Enter/Space 选中、Tab 关闭。
 * 无障碍：触发按钮 aria-haspopup=listbox + aria-expanded + aria-controls；列表 role=listbox + aria-activedescendant。
 */

export function ModelSelector({
  models = [],
  value,
  defaultValue,
  onChange,
  placeholder = "选择模型",
  disabled = false,
  searchable = false,
  className,
  ...rest
}) {
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [innerValue, setInnerValue] = useState(defaultValue);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;
  const selected = models.find((model) => model.id === currentValue) || null;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return models
      .map((model, index) => ({ model, index }))
      .filter(({ model }) => {
        if (!searchable || !needle) return true;
        const haystack = [model.id, model.name, model.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      });
  }, [models, query, searchable]);

  const filteredRef = useRef(filtered);
  filteredRef.current = filtered;

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    const list = filteredRef.current;
    const position = list.findIndex(({ model }) => model.id === currentValue);
    setActiveIndex(position >= 0 ? position : 0);
    if (searchable) searchRef.current?.focus();
    else listRef.current?.focus();
  }, [open, searchable]);

  const openMenu = () => {
    if (disabled) return;
    setQuery("");
    setOpen(true);
  };

  const closeMenu = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const pick = (model, index) => {
    if (model.disabled) return;
    if (!isControlled) setInnerValue(model.id);
    onChange?.(model, index);
    closeMenu();
    triggerRef.current?.focus();
  };

  const moveActive = (delta) => {
    const list = filteredRef.current;
    if (!list.length) return;
    let next = activeIndex;
    for (let step = 0; step < list.length; step += 1) {
      next = (next + delta + list.length) % list.length;
      if (!list[next].model.disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const edgeActive = (position) => {
    const list = filteredRef.current;
    if (!list.length) return;
    if (position === "first") {
      const first = list.findIndex(({ model }) => !model.disabled);
      if (first >= 0) setActiveIndex(first);
      return;
    }
    for (let index = list.length - 1; index >= 0; index -= 1) {
      if (!list[index].model.disabled) {
        setActiveIndex(index);
        return;
      }
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        closeMenu();
        triggerRef.current?.focus();
      }
      return;
    }
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    if (event.target === triggerRef.current && (event.key === "Enter" || event.key === " ")) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        edgeActive("first");
        break;
      case "End":
        event.preventDefault();
        edgeActive("last");
        break;
      case "Enter":
      case " ": {
        const entry = filteredRef.current[activeIndex];
        if (entry) {
          event.preventDefault();
          pick(entry.model, entry.index);
        }
        break;
      }
      case "Tab":
        closeMenu();
        break;
      default:
        break;
    }
  };

  const listId = `${baseId}-listbox`;
  const rootClass = ["wui-model-selector", open && "wui-model-selector--open", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} ref={rootRef} onKeyDown={handleKeyDown} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        className="wui-model-selector__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        <span className={selected ? "wui-model-selector__value" : "wui-model-selector__placeholder"}>
          {selected ? selected.name : placeholder}
        </span>
        <span className="wui-model-selector__caret" aria-hidden="true" />
      </button>
      {open ? (
        <>
          {searchable ? (
            <input
              ref={searchRef}
              type="text"
              className="wui-model-selector__search"
              placeholder="搜索模型"
              aria-label="搜索模型"
              aria-controls={listId}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
            />
          ) : null}
          <ul
            ref={listRef}
            id={listId}
            className="wui-model-selector__menu"
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
          >
            {filtered.length === 0 ? (
              <li className="wui-model-selector__empty" role="presentation">
                无匹配模型
              </li>
            ) : (
              filtered.map(({ model, index }, position) => (
                <li
                  key={String(model.id)}
                  id={`${listId}-option-${position}`}
                  role="option"
                  aria-selected={model.id === currentValue}
                  aria-disabled={model.disabled ? "true" : undefined}
                  className={[
                    "wui-model-selector__option",
                    position === activeIndex && "wui-model-selector__option--active",
                    model.id === currentValue && "wui-model-selector__option--selected",
                    model.disabled && "wui-model-selector__option--disabled",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => pick(model, index)}
                >
                  <span className="wui-model-selector__option-head">
                    <span className="wui-model-selector__option-name">{model.name}</span>
                    {model.badge ? (
                      <span className="wui-model-selector__option-badge">{model.badge}</span>
                    ) : null}
                  </span>
                  {model.description ? (
                    <span className="wui-model-selector__option-description">{model.description}</span>
                  ) : null}
                </li>
              ))
            )}
          </ul>
        </>
      ) : null}
    </div>
  );
}

export default ModelSelector;
