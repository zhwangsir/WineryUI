import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../css/tree.css";

/**
 * WineryUI · Tree — 树形控件：层级展开 + 复选 + 选择。
 * 对标 antd Tree / Element Plus el-tree。
 * checkedKeys / selectedKeys / expandedKeys 三组键都支持受控与非受控：
 * 传入即为受控（父级通过 onCheck/onSelect/onExpand 提交），不传则由 default*Keys 起步由组件持有。
 * ARIA：容器 role="tree"，节点 role="treeitem" 带 aria-level / aria-expanded / aria-selected / aria-checked，
 * roving tabindex 让整棵树只占一个 Tab 停靠点。
 * 键盘：↑↓ 移动、→ 展开或进入子节点、← 收起或回到父节点、Home/End 首尾、Enter 选择、空格勾选。
 */

function collectKeys(treeData) {
  const keys = [];
  const walk = (nodes) => {
    for (const node of nodes) {
      keys.push(node.key);
      if (node.children) walk(node.children);
    }
  };
  walk(treeData);
  return keys;
}

function flattenVisible(treeData, expandedKeys) {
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
}

// 后代节点的 key（不含自身），用于勾选级联与半选态推导。
function collectDescendantKeys(node) {
  const keys = [];
  const walk = (nodes) => {
    for (const child of nodes) {
      keys.push(child.key);
      if (child.children && child.children.length) walk(child.children);
    }
  };
  if (node.children && node.children.length) walk(node.children);
  return keys;
}

// 勾选级联只作用于可用后代：disabled 节点及其子树保持原状态。
function collectEnabledDescendantKeys(node) {
  const keys = [];
  const walk = (nodes) => {
    for (const child of nodes) {
      if (child.disabled) continue;
      keys.push(child.key);
      if (child.children && child.children.length) walk(child.children);
    }
  };
  if (node.children && node.children.length) walk(node.children);
  return keys;
}

// 半选（indeterminate）节点：后代被部分勾选，或某个子节点本身处于半选状态。
function computeHalfCheckedKeys(treeData, checkedKeys) {
  const half = new Set();
  const checked = new Set(checkedKeys);
  const walk = (nodes) => {
    for (const node of nodes) {
      const children = node.children || [];
      if (!children.length) continue;
      const descendants = collectDescendantKeys(node);
      const checkedCount = descendants.reduce(
        (count, key) => (checked.has(key) ? count + 1 : count),
        0
      );
      if (checkedCount > 0 && checkedCount < descendants.length) half.add(node.key);
      if (children.some((child) => half.has(child.key))) half.add(node.key);
      walk(children);
    }
  };
  walk(treeData);
  return half;
}

function buildParentMap(treeData) {
  const parents = new Map();
  const walk = (list, parentKey) => {
    for (const node of list) {
      if (parentKey !== undefined) parents.set(node.key, parentKey);
      if (node.children) walk(node.children, node.key);
    }
  };
  walk(treeData, undefined);
  return parents;
}

function TreeNode({
  node,
  level,
  checkable,
  selectable,
  checkedKeys,
  halfCheckedKeys,
  selectedKeys,
  expandedKeys,
  focusedKey,
  onCheck,
  onSelect,
  onExpand,
  onFocusKey,
  onKeyDown,
  onRegister,
  disabled,
}) {
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const isExpanded = expandedKeys.includes(node.key);
  const isChecked = checkedKeys.includes(node.key);
  const isIndeterminate = checkable && halfCheckedKeys.has(node.key);
  const isSelected = selectedKeys.includes(node.key);
  const isDisabled = disabled || node.disabled;
  const isFocused = focusedKey === node.key;
  const checkboxRef = useRef(null);

  useEffect(() => {
    if (checkboxRef.current) checkboxRef.current.indeterminate = isIndeterminate;
  }, [isIndeterminate]);

  return (
    <div
      ref={(element) => onRegister(node.key, element)}
      className={[
        "wui-tree__node",
        isSelected && "wui-tree__node--selected",
        isDisabled && "wui-tree__node--disabled",
      ]
        .filter(Boolean)
        .join(" ")}
      role="treeitem"
      aria-level={level}
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-selected={selectable ? isSelected : undefined}
      aria-checked={checkable ? (isIndeterminate ? "mixed" : isChecked) : undefined}
      aria-disabled={isDisabled || undefined}
      tabIndex={isFocused ? 0 : -1}
      onFocus={(event) => {
        if (event.target === event.currentTarget) onFocusKey(node.key);
      }}
      onKeyDown={(event) => onKeyDown(event, node)}
    >
      <div
        className="wui-tree__node-content"
        onClick={() => {
          if (!selectable || isDisabled) return;
          onSelect(node);
        }}
      >
        <span
          className={["wui-tree__switcher", !hasChildren && "wui-tree__switcher--leaf"]
            .filter(Boolean)
            .join(" ")}
          aria-hidden="true"
          onClick={(event) => {
            event.stopPropagation();
            if (!hasChildren || isDisabled) return;
            onExpand(node);
          }}
        >
          {hasChildren ? (isExpanded ? "▼" : "▶") : ""}
        </span>
        {checkable && (
          <input
            type="checkbox"
            className="wui-tree__checkbox"
            ref={checkboxRef}
            checked={isChecked}
            disabled={isDisabled}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            onChange={() => {
              if (isDisabled) return;
              onCheck(node);
            }}
          />
        )}
        <span className="wui-tree__title">{node.title}</span>
      </div>
      {hasChildren && isExpanded && (
        <div className="wui-tree__children" role="group">
          {node.children.map((child) => (
            <TreeNode
              key={child.key}
              node={child}
              level={level + 1}
              checkable={checkable}
              selectable={selectable}
              checkedKeys={checkedKeys}
              halfCheckedKeys={halfCheckedKeys}
              selectedKeys={selectedKeys}
              expandedKeys={expandedKeys}
              focusedKey={focusedKey}
              onCheck={onCheck}
              onSelect={onSelect}
              onExpand={onExpand}
              onFocusKey={onFocusKey}
              onKeyDown={onKeyDown}
              onRegister={onRegister}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Tree({
  treeData = [],
  checkable = false,
  selectable = true,
  checkedKeys: controlledChecked,
  defaultCheckedKeys = [],
  selectedKeys: controlledSelected,
  defaultSelectedKeys = [],
  expandedKeys: controlledExpanded,
  defaultExpandedKeys = [],
  defaultExpandAll = false,
  onCheck,
  onSelect,
  onExpand,
  disabled = false,
  blockNode = false,
  showLine = false,
  className,
  style,
  ...rest
}) {
  const [innerChecked, setInnerChecked] = useState(defaultCheckedKeys);
  const [innerSelected, setInnerSelected] = useState(defaultSelectedKeys);
  const [innerExpanded, setInnerExpanded] = useState(() =>
    defaultExpandAll ? collectKeys(treeData) : defaultExpandedKeys
  );
  const [focusedKey, setFocusedKey] = useState(null);
  const nodeRefs = useRef(new Map());

  const checkedControlled = controlledChecked !== undefined && controlledChecked !== null;
  const selectedControlled = controlledSelected !== undefined && controlledSelected !== null;
  const expandedControlled = controlledExpanded !== undefined && controlledExpanded !== null;
  const checkedKeys = checkedControlled ? controlledChecked : innerChecked;
  const selectedKeys = selectedControlled ? controlledSelected : innerSelected;
  const expandedKeys = expandedControlled ? controlledExpanded : innerExpanded;

  const visibleNodes = useMemo(() => flattenVisible(treeData, expandedKeys), [treeData, expandedKeys]);
  const parentMap = useMemo(() => buildParentMap(treeData), [treeData]);
  const halfCheckedKeys = useMemo(
    () => computeHalfCheckedKeys(treeData, checkedKeys),
    [treeData, checkedKeys]
  );
  const activeKey =
    focusedKey !== null && visibleNodes.some((entry) => entry.node.key === focusedKey)
      ? focusedKey
      : visibleNodes[0]?.node.key ?? null;

  const handleCheck = (node) => {
    if (disabled || node.disabled) return;
    const isChecked = checkedKeys.includes(node.key);
    // 勾选/取消父节点级联到可用后代；disabled 的后代保持原状态，用户无法操作它们。
    const targets = [node.key, ...collectEnabledDescendantKeys(node)];
    const next = [...checkedKeys];
    for (const key of targets) {
      const index = next.indexOf(key);
      if (isChecked) {
        if (index !== -1) next.splice(index, 1);
      } else if (index === -1) {
        next.push(key);
      }
    }
    if (!checkedControlled) setInnerChecked(next);
    onCheck?.(next, { node, checked: !isChecked });
  };

  const handleSelect = (node) => {
    if (!selectable || disabled || node.disabled) return;
    const isSelected = selectedKeys.includes(node.key);
    const next = isSelected
      ? selectedKeys.filter((key) => key !== node.key)
      : [...selectedKeys, node.key];
    if (!selectedControlled) setInnerSelected(next);
    onSelect?.(next, { node, selected: !isSelected });
  };

  const handleExpand = (node) => {
    if (disabled || node.disabled) return;
    const isExpanded = expandedKeys.includes(node.key);
    const next = isExpanded
      ? expandedKeys.filter((key) => key !== node.key)
      : [...expandedKeys, node.key];
    if (!expandedControlled) setInnerExpanded(next);
    onExpand?.(next);
  };

  const focusNode = useCallback((key) => {
    setFocusedKey(key);
    nodeRefs.current.get(key)?.focus();
  }, []);

  const handleKeyDown = (event, node) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target !== event.currentTarget) return;
    const index = visibleNodes.findIndex((entry) => entry.node.key === node.key);
    if (index === -1) return;
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const expanded = expandedKeys.includes(node.key);
    let targetKey = null;
    switch (event.key) {
      case "ArrowDown":
        targetKey = visibleNodes[index + 1]?.node.key ?? null;
        break;
      case "ArrowUp":
        targetKey = visibleNodes[index - 1]?.node.key ?? null;
        break;
      case "Home":
        targetKey = visibleNodes[0]?.node.key ?? null;
        break;
      case "End":
        targetKey = visibleNodes[visibleNodes.length - 1]?.node.key ?? null;
        break;
      case "ArrowRight":
        if (hasChildren && !expanded) {
          event.preventDefault();
          handleExpand(node);
          return;
        }
        if (hasChildren && expanded) targetKey = visibleNodes[index + 1]?.node.key ?? null;
        break;
      case "ArrowLeft":
        if (hasChildren && expanded) {
          event.preventDefault();
          handleExpand(node);
          return;
        }
        targetKey = parentMap.get(node.key) ?? null;
        break;
      case "Enter":
        event.preventDefault();
        handleSelect(node);
        return;
      case " ":
        event.preventDefault();
        if (checkable) handleCheck(node);
        else handleSelect(node);
        return;
      default:
        return;
    }
    if (targetKey !== null) {
      event.preventDefault();
      focusNode(targetKey);
    }
  };

  const registerNode = useCallback((key, element) => {
    if (element) nodeRefs.current.set(key, element);
    else nodeRefs.current.delete(key);
  }, []);

  const previousTreeData = useRef(treeData);
  useEffect(() => {
    if (previousTreeData.current === treeData) return;
    previousTreeData.current = treeData;
    if (!expandedControlled && defaultExpandAll) setInnerExpanded(collectKeys(treeData));
  }, [treeData, defaultExpandAll, expandedControlled]);

  const cls = [
    "wui-tree",
    showLine && "wui-tree--show-line",
    blockNode && "wui-tree--block",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...rest} className={cls} style={style} role="tree" aria-multiselectable="true">
      {treeData.map((node) => (
        <TreeNode
          key={node.key}
          node={node}
          level={1}
          checkable={checkable}
          selectable={selectable}
          checkedKeys={checkedKeys}
          halfCheckedKeys={halfCheckedKeys}
          selectedKeys={selectedKeys}
          expandedKeys={expandedKeys}
          focusedKey={activeKey}
          onCheck={handleCheck}
          onSelect={handleSelect}
          onExpand={handleExpand}
          onFocusKey={setFocusedKey}
          onKeyDown={handleKeyDown}
          onRegister={registerNode}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

export default Tree;
