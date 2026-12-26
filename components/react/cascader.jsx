import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../css/cascader.css";

/**
 * WineryUI · Cascader — 对齐 antd Cascader：
 * options 树形结构、showSearch 过滤、changeOnSelect、clearable、displayRender、
 * onLoad 懒加载（返回子节点数组，未返回时等待父级更新 options）、loading 整体加载态。
 */
function findPath(options, targetValue) {
  const path = [];
  function dfs(nodes, trail) {
    for (const node of nodes) {
      if (node.value === targetValue) {
        path.push(...trail, node);
        return true;
      }
      if (node.children?.length && dfs(node.children, [...trail, node])) return true;
    }
    return false;
  }
  dfs(options, []);
  return path;
}

function filterOptions(options, keyword) {
  if (!keyword) return options;
  // Search flattens every matching node into a single list, like antd's search panel.
  const result = [];
  function dfs(nodes) {
    for (const node of nodes) {
      const matches = node.label.toLowerCase().includes(keyword.toLowerCase());
      const filteredChildren = node.children ? dfs(node.children) : [];
      if (matches || filteredChildren.length > 0) {
        result.push({ ...node, children: filteredChildren.length > 0 ? filteredChildren : node.children });
      }
    }
    return result;
  }
  dfs(options);
  return result;
}

function mergeLoadedChildren(nodes, loaded) {
  return nodes.map((node) => {
    const children = loaded[node.value];
    const source = children ?? node.children;
    const next = { ...node };
    if (source?.length) next.children = mergeLoadedChildren(source, loaded);
    return next;
  });
}

function OptionColumn({ options, selectedPath, level, onSelect, loadingValues, activeIndex, setActiveIndex, columnRefs }) {
  if (!options?.length) {
    return <div className="wui-cascader__empty">无匹配数据</div>;
  }
  const handleKeyDown = (event) => {
    if (!options.length) return;
    let next = activeIndex;
    if (event.key === "ArrowDown") next = (activeIndex + 1) % options.length;
    else if (event.key === "ArrowUp") next = (activeIndex - 1 + options.length) % options.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    columnRefs.current[level]?.[next]?.focus();
  };
  return (
    <div
      className="wui-cascader__column"
      role="listbox"
      aria-label={`第${level + 1}级`}
      onKeyDown={handleKeyDown}
    >
      {options.map((option, index) => {
        const isSelected = selectedPath[level]?.value === option.value;
        const isLoading = loadingValues.has(option.value);
        const hasChildren = !!option.children?.length || option.isLeaf === false;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            ref={(element) => {
              if (!columnRefs.current[level]) columnRefs.current[level] = [];
              columnRefs.current[level][index] = element;
            }}
            tabIndex={index === activeIndex ? 0 : -1}
            className={[
              "wui-cascader__option",
              isSelected ? "wui-cascader__option--selected" : "",
              option.disabled ? "wui-cascader__option--disabled" : "",
            ].filter(Boolean).join(" ")}
            onFocus={() => setActiveIndex(index)}
            onClick={() => !option.disabled && onSelect(option, level)}
            disabled={option.disabled}
            aria-selected={isSelected}
            aria-busy={isLoading || undefined}
          >
            <span>{option.label}</span>
            {isLoading ? <span className="wui-cascader__option-loading" aria-label="加载中" /> : null}
            {hasChildren && !isLoading ? <span className="wui-cascader__option-arrow" aria-hidden="true">›</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function Cascader({
  options = [],
  value,
  onChange,
  placeholder = "请选择",
  disabled = false,
  showSearch = false,
  changeOnSelect = false,
  loading = false,
  displayRender = (labels) => labels.join(" / "),
  clearable = true,
  onLoad = null,
  className = "",
  ...rest
}) {
  const generatedId = useId();
  const inputId = `wui-cascader-${generatedId}`;
  const dropdownId = `${inputId}-dropdown`;
  const [open, setOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedValues, setSelectedValues] = useState(() =>
    value === undefined || value === null ? [] : findPath(options, value).map((node) => node.value)
  );
  const [loadingValues, setLoadingValues] = useState(() => new Set());
  const [loadedChildren, setLoadedChildren] = useState({});
  const [activeIndexes, setActiveIndexes] = useState({});
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const columnRefs = useRef({});

  const tree = useMemo(() => mergeLoadedChildren(options, loadedChildren), [options, loadedChildren]);

  // The selected path is re-derived from the tree so lazily loaded children stay reachable.
  const selectedPath = useMemo(() => {
    const path = [];
    let nodes = tree;
    for (const key of selectedValues) {
      const node = nodes.find((item) => item.value === key);
      if (!node) break;
      path.push(node);
      nodes = node.children ?? [];
    }
    return path;
  }, [tree, selectedValues]);

  const previousValue = useRef(value);
  useEffect(() => {
    if (previousValue.current === value) return;
    previousValue.current = value;
    setSelectedValues(value === undefined || value === null ? [] : findPath(tree, value).map((node) => node.value));
  }, [value, tree]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    if (showSearch) {
      const timer = setTimeout(() => searchRef.current?.focus(), 0);
      return () => {
        clearTimeout(timer);
        document.removeEventListener("mousedown", handlePointerDown);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, showSearch]);

  const displayOptions = useMemo(() => filterOptions(tree, searchKeyword), [tree, searchKeyword]);

  const columns = useMemo(() => {
    if (searchKeyword) return [displayOptions];
    const result = [displayOptions];
    for (const node of selectedPath) {
      if (!node.children?.length) break;
      result.push(node.children);
    }
    return result;
  }, [displayOptions, selectedPath, searchKeyword]);

  const handleSelect = useCallback(
    async (option, level) => {
      const newPath = [...selectedPath.slice(0, level), option];
      setSelectedValues(newPath.map((node) => node.value));
      const hasChildren = !!option.children?.length;
      const needsLoad = !hasChildren && option.isLeaf === false && !!onLoad;
      if (!hasChildren && !needsLoad) {
        onChange?.(option.value, newPath);
        if (!changeOnSelect) setOpen(false);
        return;
      }
      if (needsLoad && !loadedChildren[option.value]) {
        setLoadingValues((previous) => new Set([...previous, option.value]));
        try {
          const children = await onLoad(option);
          if (Array.isArray(children)) {
            setLoadedChildren((previous) => ({ ...previous, [option.value]: children }));
          }
        } finally {
          setLoadingValues((previous) => {
            const next = new Set(previous);
            next.delete(option.value);
            return next;
          });
        }
      }
      if (changeOnSelect) onChange?.(option.value, newPath);
    },
    [selectedPath, selectedValues, changeOnSelect, onChange, onLoad, loadedChildren]
  );

  const handleClear = () => {
    onChange?.(null, []);
    setSelectedValues([]);
    setOpen(false);
  };

  const displayValue = selectedPath.length ? displayRender(selectedPath.map((node) => node.label)) : "";

  return (
    <div {...rest} ref={rootRef} className={["wui-cascader", className].filter(Boolean).join(" ")}>
      <input
        id={inputId}
        type="text"
        readOnly
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? dropdownId : undefined}
        aria-autocomplete={showSearch ? "list" : undefined}
        aria-busy={loading || undefined}
        className={[
          "wui-cascader__input",
          !displayValue ? "wui-cascader__input--placeholder" : "",
          disabled ? "wui-cascader__input--disabled" : "",
        ].filter(Boolean).join(" ")}
        value={displayValue}
        placeholder={placeholder}
        disabled={disabled}
        onClick={() => !disabled && setOpen((state) => !state)}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      />
      {clearable && displayValue && !disabled && (
        <button type="button" className="wui-cascader__clear" onClick={handleClear} aria-label="清除选择">
          ×
        </button>
      )}
      {open && !disabled && (
        <div className="wui-cascader__dropdown" id={dropdownId} role="dialog" aria-label="级联选择器">
          {showSearch && (
            <div className="wui-cascader__search">
              <input
                ref={searchRef}
                type="text"
                className="wui-cascader__search-input"
                placeholder="搜索..."
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
              />
            </div>
          )}
          {loading ? (
            <div className="wui-cascader__loading" role="status">加载中...</div>
          ) : (
            <div className="wui-cascader__columns">
              {columns.map((column, index) => (
                <OptionColumn
                  key={index}
                  options={column}
                  selectedPath={selectedPath}
                  level={index}
                  onSelect={handleSelect}
                  loadingValues={loadingValues}
                  activeIndex={activeIndexes[index] ?? 0}
                  setActiveIndex={(next) => setActiveIndexes((previous) => ({ ...previous, [index]: next }))}
                  columnRefs={columnRefs}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Cascader;
