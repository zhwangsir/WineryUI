import { useMemo, useState } from "react";
import "../css/transfer.css";

/**
 * WineryUI · Transfer — 穿梭框：双列表 + 移动按钮 + 搜索。
 * 对标 antd Transfer / Element Plus el-transfer。
 * targetKeys + onChange：targetKeys 受控（父级提交），未传 targetKeys 时由 defaultTargetKeys 起步的非受控模式。
 * onChange(nextTargetKeys, direction, movedKeys) 与 Vue 端 change 事件载荷一致。
 */
export function Transfer({
  dataSource = [],
  targetKeys,
  defaultTargetKeys = [],
  onChange,
  titles = ["Source", "Target"],
  disabled = false,
  className,
  style,
  ...rest
}) {
  const [innerTargetKeys, setInnerTargetKeys] = useState(defaultTargetKeys);
  const [leftSelected, setLeftSelected] = useState([]);
  const [rightSelected, setRightSelected] = useState([]);
  const [leftSearch, setLeftSearch] = useState("");
  const [rightSearch, setRightSearch] = useState("");

  const isControlled = targetKeys !== undefined;
  const currentTargetKeys = isControlled ? targetKeys : innerTargetKeys;

  const sourceItems = useMemo(
    () => dataSource.filter((item) => !currentTargetKeys.includes(item.key)),
    [dataSource, currentTargetKeys]
  );
  const targetItems = useMemo(
    () => dataSource.filter((item) => currentTargetKeys.includes(item.key)),
    [dataSource, currentTargetKeys]
  );
  const filteredSource = useMemo(
    () => sourceItems.filter((item) => String(item.title ?? "").toLowerCase().includes(leftSearch.toLowerCase())),
    [sourceItems, leftSearch]
  );
  const filteredTarget = useMemo(
    () => targetItems.filter((item) => String(item.title ?? "").toLowerCase().includes(rightSearch.toLowerCase())),
    [targetItems, rightSearch]
  );

  const commit = (nextTargetKeys, direction, movedKeys) => {
    if (!isControlled) setInnerTargetKeys(nextTargetKeys);
    onChange?.(nextTargetKeys, direction, movedKeys);
  };

  const handleMoveRight = () => {
    const moved = leftSelected.filter((key) => !currentTargetKeys.includes(key));
    if (!moved.length) return;
    commit([...currentTargetKeys, ...moved], "right", moved);
    setLeftSelected([]);
  };

  const handleMoveLeft = () => {
    const moved = rightSelected.filter((key) => currentTargetKeys.includes(key));
    if (!moved.length) return;
    commit(currentTargetKeys.filter((key) => !moved.includes(key)), "left", moved);
    setRightSelected([]);
  };

  const toggleLeft = (key) => {
    setLeftSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const toggleRight = (key) => {
    setRightSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const cls = ["wui-transfer", className].filter(Boolean).join(" ");
  const safeTitles = Array.isArray(titles) ? titles : [];
  const leftTitle = safeTitles[0] ?? "Source";
  const rightTitle = safeTitles[1] ?? "Target";

  const renderList = (items, selected, toggle, title, count, search, setSearch) => (
    <div className="wui-transfer__list">
      <div className="wui-transfer__header">
        <span>{title}</span>
        <span className="wui-transfer__count">
          {selected.length}/{count}
        </span>
      </div>
      <input
        className="wui-transfer__search"
        type="text"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="搜索"
        aria-label={`搜索${title}`}
        disabled={disabled}
      />
      <ul className="wui-transfer__items" role="group" aria-label={title}>
        {items.length === 0 ? (
          <li className="wui-transfer__empty">暂无数据</li>
        ) : (
          items.map((item) => (
            <li
              key={item.key}
              className={[
                "wui-transfer__item",
                (item.disabled || disabled) && "wui-transfer__item--disabled",
                selected.includes(item.key) && "wui-transfer__item--selected",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={(event) => {
                if (event.target instanceof HTMLInputElement) return;
                if (item.disabled || disabled) return;
                toggle(item.key);
              }}
            >
              <input
                type="checkbox"
                checked={selected.includes(item.key)}
                disabled={item.disabled || disabled}
                aria-label={String(item.title ?? item.key)}
                onChange={() => toggle(item.key)}
              />
              <span>{item.title}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );

  return (
    <div {...rest} className={cls} style={style}>
      {renderList(filteredSource, leftSelected, toggleLeft, leftTitle, sourceItems.length, leftSearch, setLeftSearch)}
      <div className="wui-transfer__operations">
        <button
          type="button"
          className="wui-transfer__btn"
          disabled={leftSelected.length === 0 || disabled}
          onClick={handleMoveRight}
          aria-label="移到右侧"
        >
          →
        </button>
        <button
          type="button"
          className="wui-transfer__btn"
          disabled={rightSelected.length === 0 || disabled}
          onClick={handleMoveLeft}
          aria-label="移到左侧"
        >
          ←
        </button>
      </div>
      {renderList(filteredTarget, rightSelected, toggleRight, rightTitle, targetItems.length, rightSearch, setRightSearch)}
    </div>
  );
}

export default Transfer;
