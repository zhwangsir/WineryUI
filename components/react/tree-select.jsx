import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../css/tree-select.css";

/**
 * WineryUI · TreeSelect — 树选择。对标 antd TreeSelect / Element Plus el-tree-select。
 * 自带节点渲染，不复用 components/react/tree.jsx。
 * 受控：value + onChange；非受控：defaultValue 起步由组件持有。
 * 单选 value 是 key 字符串；多选 value 是 key 数组，勾选联动含半选态。
 */

const collectDescendantKeys = (node) => {
  const keys = [];
  const walk = (nodes) => {
    for (const child of nodes) {
      keys.push(child.key);
      if (child.children && child.children.length) walk(child.children);
    }
  };
  if (node.children && node.children.length) walk(node.children);
  return keys;
};

// 半选节点：后代被部分勾选，或某个子节点本身处于半选状态。
const computeHalfCheckedKeys = (treeData, checkedKeys) => {
  const half = new Set();
  const checked = new Set(checkedKeys);
  const walk = (nodes) => {
    for (const node of nodes) {
      const children = node.children || [];
      if (!children.length) continue;
      const descendants = collectDescendantKeys(node);
      const checkedCount = descendants.reduce((count, key) => (checked.has(key) ? count + 1 : count), 0);
      if (checkedCount > 0 && checkedCount < descendants.length) half.add(node.key);
      if (children.some((child) => half.has(child.key))) half.add(node.key);
      walk(children);
    }
  };
  walk(treeData);
  return half;
};

const buildParentMap = (treeData) => {
  const parents = new Map();
  const walk = (list, parentKey) => {
    for (const node of list) {
      if (parentKey !== undefined) parents.set(node.key, parentKey);
      if (node.children) walk(node.children, node.key);
    }
  };
  walk(treeData, undefined);
  return parents;
};

const collectAllKeys = (treeData) => {
  const keys = [];
  const walk = (nodes) => {
    for (const node of nodes) {
      keys.push(node.key);
      if (node.children) walk(node.children);
    }
  };
  walk(treeData);
  return keys;
};

const flattenVisible = (treeData, expandedKeys) => {
  const nodes = [];
  const walk = (list, level) => {
    for (const node of list) {
      nodes.push({ node, level });
      if (node.children && node.children.length && expandedKeys.includes(node.key)) {
        walk(node.children, level + 1);
      }
    }
  };
  walk(treeData, 1);
  return nodes;
};

// 按标题过滤：命中节点及其祖先保留，其余剔除。
const filterTree = (nodes, keyword) => {
  if (!keyword) return nodes;
  const result = [];
  for (const node of nodes) {
    const children = node.children ? filterTree(node.children, keyword) : [];
    const selfMatch = String(node.title ?? "").toLowerCase().includes(keyword);
    if (selfMatch || children.length) {
      result.push({ ...node, children: selfMatch && node.children ? node.children : children });
    }
  }
  return result;
};

export function TreeSelect({
  value,
  defaultValue,
  multiple = false,
  treeData = [],
  placeholder = "请选择",
  allowClear = true,
  searchable = false,
  disabled = false,
  onChange,
  onOpenChange,
  className = "",
  style,
  ...rest
}) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(() => {
    if (defaultValue === undefined || defaultValue === null) return multiple ? [] : null;
    return defaultValue;
  });
  const [open, setOpen] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState([]);
  const [keyword, setKeyword] = useState("");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  const selected = controlled ? value : inner;
  const selectedKeys = useMemo(() => {
    if (selected === undefined || selected === null) return [];
    return Array.isArray(selected) ? selected : [selected];
  }, [selected]);

  const searching = keyword.trim() !== "";
  const visibleTree = useMemo(() => filterTree(treeData, keyword.trim().toLowerCase()), [treeData, keyword]);
  const halfCheckedKeys = useMemo(
    () => computeHalfCheckedKeys(treeData, selectedKeys),
    [treeData, selectedKeys]
  );
  const parentMap = useMemo(() => buildParentMap(treeData), [treeData]);

  const close = useCallback(() => {
    setOpen(false);
    setKeyword("");
    onOpenChange?.(false);
  }, [onOpenChange]);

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

  const openPanel = () => {
    if (disabled) return;
    setOpen(true);
    onOpenChange?.(true);
  };

  const commit = (nextKeys) => {
    const nextValue = multiple ? nextKeys : nextKeys[0] ?? null;
    if (!controlled) setInner(nextValue);
    onChange?.(nextValue, multiple ? nextKeys : nextKeys[0] ?? null);
  };

  const toggleExpand = (key) => {
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleCheck = (node) => {
    if (node.disabled) return;
    const isChecked = selectedKeys.includes(node.key);
    const targets = [node.key, ...collectDescendantKeys(node)];
    const next = [...selectedKeys];
    for (const key of targets) {
      const index = next.indexOf(key);
      if (isChecked) {
        if (index !== -1) next.splice(index, 1);
      } else if (index === -1) {
        next.push(key);
      }
    }
    commit(next);
  };

  const handleSelect = (node) => {
    if (node.disabled) return;
    if (multiple) {
      handleCheck(node);
      return;
    }
    commit([node.key]);
  };

  const clear = () => {
    const next = multiple ? [] : null;
    if (!controlled) setInner(next);
    onChange?.(next, next);
  };

  // 单选时展示已选节点的标题；多选时展示选中数量。
  const label = useMemo(() => {
    if (!selectedKeys.length) return "";
    if (multiple) {
      const titles = [];
      const walk = (nodes) => {
        for (const node of nodes) {
          if (selectedKeys.includes(node.key) && !node.children?.length) titles.push(node.title);
          if (node.children) walk(node.children);
        }
      };
      walk(treeData);
      return titles.join("、");
    }
    let found = "";
    const walk = (nodes) => {
      for (const node of nodes) {
        if (node.key === selectedKeys[0]) found = String(node.title ?? "");
        if (node.children) walk(node.children);
      }
    };
    walk(treeData);
    return found;
  }, [multiple, selectedKeys, treeData]);

  const renderNode = (node, level) => {
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isExpanded = expandedKeys.includes(node.key) || searching;
    const isChecked = selectedKeys.includes(node.key);
    const isHalfChecked = halfCheckedKeys.has(node.key);
    const isSelected = selectedKeys.includes(node.key);
    const isDisabled = !!node.disabled;

    return (
      <div
        key={node.key}
        className={[
          "wui-tree-select__node",
          isSelected ? "wui-tree-select__node--selected" : "",
          isDisabled ? "wui-tree-select__node--disabled" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        role="treeitem"
        aria-level={level}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={multiple ? undefined : isSelected}
        aria-checked={multiple ? (isHalfChecked ? "mixed" : isChecked) : undefined}
        aria-disabled={isDisabled || undefined}
      >
        <div
          className="wui-tree-select__node-content"
          onClick={() => !isDisabled && handleSelect(node)}
        >
          <span
            className={[
              "wui-tree-select__switcher",
              hasChildren ? "" : "wui-tree-select__switcher--leaf",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-hidden={hasChildren ? undefined : "true"}
            onClick={(event) => {
              if (!hasChildren || isDisabled) return;
              event.stopPropagation();
              toggleExpand(node.key);
            }}
          >
            {hasChildren ? (isExpanded ? "▼" : "▶") : ""}
          </span>
          {multiple && (
            <input
              type="checkbox"
              className="wui-tree-select__checkbox"
              checked={isChecked}
              disabled={isDisabled}
              aria-checked={isHalfChecked ? "mixed" : isChecked}
              onClick={(event) => event.stopPropagation()}
              onChange={() => handleCheck(node)}
            />
          )}
          <span className="wui-tree-select__title">{node.title}</span>
        </div>
        {hasChildren && isExpanded && (
          <div className="wui-tree-select__children" role="group">
            {node.children.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const cls = ["wui-tree-select", className].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={rootRef} className={cls} style={style}>
      <button
        ref={triggerRef}
        type="button"
        className={[
          "wui-tree-select__trigger",
          disabled ? "wui-tree-select__trigger--disabled" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        disabled={disabled}
        aria-haspopup="tree"
        aria-expanded={open}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            openPanel();
          }
        }}
      >
        <span className={label ? "wui-tree-select__value" : "wui-tree-select__placeholder"}>
          {label || placeholder}
        </span>
      </button>
      {allowClear && selectedKeys.length > 0 && !disabled && (
        <button type="button" className="wui-tree-select__clear" aria-label="清除选择" onClick={clear}>
          ×
        </button>
      )}
      {open && !disabled && (
        <div ref={panelRef} className="wui-tree-select__panel">
          {searchable && (
            <input
              ref={searchRef}
              type="search"
              className="wui-tree-select__search"
              placeholder="搜索"
              aria-label="搜索节点"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          )}
          <div role="tree" aria-multiselectable={multiple ? "true" : undefined}>
            {visibleTree.map((node) => renderNode(node, 1))}
          </div>
        </div>
      )}
    </div>
  );
}

export default TreeSelect;
