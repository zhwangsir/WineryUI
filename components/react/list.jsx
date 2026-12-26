import { Fragment, isValidElement } from "react";
import "../css/list.css";

/**
 * WineryUI · List — 列表：数据项 + Meta + 操作区 + 加载/空态。
 * 对标 antd List。支持 dataSource+renderItem 与 children 两种用法；bordered / split / size / grid。
 */

// 未提供 renderItem 时只渲染可直接渲染的内容，避免把普通对象当子节点渲染而报错。
function defaultRenderItem(item) {
  if (isValidElement(item)) return item;
  if (typeof item === "string" || typeof item === "number") return item;
  return null;
}

function resolveRowKey(rowKey, item, index) {
  if (typeof rowKey === "function") return rowKey(item, index);
  if (typeof rowKey === "string" && item && typeof item === "object") return item[rowKey] ?? index;
  return index;
}

export function List({
  dataSource,
  renderItem,
  rowKey,
  bordered = false,
  loading = false,
  size = "default",
  header,
  footer,
  split = true,
  grid,
  empty = "暂无数据",
  itemLayout = "horizontal",
  className,
  children,
  ...rest
}) {
  const cls = [
    "wui-list",
    bordered && "wui-list--bordered",
    split && "wui-list--split",
    size !== "default" && `wui-list--${size}`,
    grid && "wui-list--grid",
    itemLayout === "vertical" && "wui-list--vertical",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const gridStyle = grid
    ? {
        gridTemplateColumns: `repeat(${typeof grid.column === "number" ? grid.column : 3}, minmax(0, 1fr))`,
        gap: typeof grid.gutter === "number" ? `${grid.gutter}px` : grid.gutter || "16px",
      }
    : undefined;

  const renderContent = () => {
    if (loading) {
      return (
        <div className="wui-list__loading" role="status" aria-live="polite">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="wui-list__skeleton" />
          ))}
        </div>
      );
    }
    if (Array.isArray(dataSource) && dataSource.length > 0) {
      return (
        <ul className="wui-list__items" style={gridStyle}>
          {dataSource.map((item, index) => (
            <Fragment key={resolveRowKey(rowKey, item, index)}>
              {renderItem ? renderItem(item, index) : defaultRenderItem(item)}
            </Fragment>
          ))}
        </ul>
      );
    }
    if (children) {
      return (
        <ul className="wui-list__items" style={gridStyle}>
          {children}
        </ul>
      );
    }
    return (
      <div className="wui-list__empty" role="status">
        {empty}
      </div>
    );
  };

  return (
    <div {...rest} className={cls}>
      {header && <div className="wui-list__header">{header}</div>}
      <div className="wui-list__body">{renderContent()}</div>
      {footer && <div className="wui-list__footer">{footer}</div>}
    </div>
  );
}

function renderMeta(meta) {
  if (!meta) return null;
  if (isValidElement(meta)) return meta;
  const { avatar, title, description } = meta;
  return (
    <div className="wui-list__item-meta">
      {avatar && <div className="wui-list__item-meta-avatar">{avatar}</div>}
      <div className="wui-list__item-meta-content">
        {title && <div className="wui-list__item-meta-title">{title}</div>}
        {description && <div className="wui-list__item-meta-description">{description}</div>}
      </div>
    </div>
  );
}

export function ListItem({ actions, extra, meta, children, className, ...rest }) {
  return (
    <li className={["wui-list__item", className].filter(Boolean).join(" ")} {...rest}>
      {renderMeta(meta)}
      <div className="wui-list__item-content">{children}</div>
      {extra && <div className="wui-list__item-extra">{extra}</div>}
      {actions && actions.length > 0 && (
        <ul className="wui-list__item-action">
          {actions.map((action, i) => (
            <li key={i} className="wui-list__item-action-item">
              {action}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

ListItem.Meta = function ListItemMeta({ avatar, title, description }) {
  return (
    <div className="wui-list__item-meta">
      {avatar && <div className="wui-list__item-meta-avatar">{avatar}</div>}
      <div className="wui-list__item-meta-content">
        {title && <div className="wui-list__item-meta-title">{title}</div>}
        {description && <div className="wui-list__item-meta-description">{description}</div>}
      </div>
    </div>
  );
};

List.Item = ListItem;

export default List;
