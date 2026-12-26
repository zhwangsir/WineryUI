import { Fragment, createContext, useContext, useState, useEffect, Children, isValidElement } from "react";
import "../css/descriptions.css";

/**
 * WineryUI · Descriptions — 描述列表：标签 + 内容对。
 * 对标 antd Descriptions / Element Plus el-descriptions。
 * 支持 items 数组与 Descriptions.Item 子元素两种用法；bordered / vertical / size / 响应式 column。
 */

const BREAKPOINTS = { sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1600 };
const ORDER = ["sm", "md", "lg", "xl", "xxl"];

const DescriptionsContext = createContext({ layout: "horizontal", cols: 3 });

// matchMedia 在 SSR 与部分测试环境并不存在，缺失时退回 xs 列数。
function matchMediaSafe(query) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

function resolveColumn(column) {
  if (typeof column === "number") return Math.max(1, column);
  if (typeof window === "undefined") return Math.max(1, column?.xs ?? 3);
  let result = column?.xs;
  for (const key of ORDER) {
    const mql = matchMediaSafe(`(min-width: ${BREAKPOINTS[key]}px)`);
    if (mql && mql.matches && column?.[key] != null) {
      result = column[key];
    }
  }
  return Math.max(1, result ?? 3);
}

function useResponsiveColumn(column) {
  const [cols, setCols] = useState(() => resolveColumn(column));
  useEffect(() => {
    if (typeof column === "number") {
      setCols(Math.max(1, column));
      return;
    }
    const update = () => setCols(resolveColumn(column));
    update();
    const mqls = ORDER.map((key) => matchMediaSafe(`(min-width: ${BREAKPOINTS[key]}px)`)).filter(Boolean);
    mqls.forEach((mql) => {
      if (typeof mql.addEventListener === "function") mql.addEventListener("change", update);
      else mql.addListener?.(update);
    });
    return () =>
      mqls.forEach((mql) => {
        if (typeof mql.removeEventListener === "function") mql.removeEventListener("change", update);
        else mql.removeListener?.(update);
      });
  }, [column]);
  return cols;
}

function packRows(items, column) {
  const rows = [];
  let current = [];
  let used = 0;
  for (const item of items) {
    const span = Math.min(item.span ?? 1, column);
    if (used + span > column) {
      rows.push(current);
      current = [];
      used = 0;
    }
    current.push({ ...item, span });
    used += span;
  }
  if (current.length) rows.push(current);
  return rows;
}

function packChildren(children, column) {
  const rows = [];
  let current = [];
  let used = 0;
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue;
    const span = Math.min(child.props?.span ?? 1, column);
    if (used + span > column) {
      rows.push(current);
      current = [];
      used = 0;
    }
    current.push(child);
    used += span;
  }
  if (current.length) rows.push(current);
  return rows;
}

export function Descriptions({
  title,
  extra,
  bordered = false,
  column = 3,
  size = "default",
  layout = "horizontal",
  items,
  children,
  className,
  ...rest
}) {
  const cols = useResponsiveColumn(column);
  const cls = [
    "wui-descriptions",
    bordered && "wui-descriptions--bordered",
    layout === "vertical" && "wui-descriptions--vertical",
    size !== "default" && `wui-descriptions--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <DescriptionsContext.Provider value={{ layout, cols }}>
      <div {...rest} className={cls}>
        {(title || extra) && (
          <div className="wui-descriptions__header">
            {title && <div className="wui-descriptions__title">{title}</div>}
            {extra && <div className="wui-descriptions__extra">{extra}</div>}
          </div>
        )}
        <table className="wui-descriptions__table">
          <tbody>
            {items
              ? packRows(items, cols).map((row, i) => (
                  <tr key={i}>
                    {row.map((item, j) =>
                      layout === "vertical" ? (
                        <td key={j} colSpan={item.span} className="wui-descriptions__cell">
                          <div className="wui-descriptions__label">{item.label}</div>
                          <div className="wui-descriptions__content">{item.children}</div>
                        </td>
                      ) : (
                        <Fragment key={j}>
                          <th scope="row" className="wui-descriptions__label">
                            {item.label}
                          </th>
                          <td className="wui-descriptions__content">{item.children}</td>
                        </Fragment>
                      )
                    )}
                  </tr>
                ))
              : packChildren(children, cols).map((row, i) => <tr key={i}>{row}</tr>)}
          </tbody>
        </table>
      </div>
    </DescriptionsContext.Provider>
  );
}

export function DescriptionsItem({ label, span = 1, children, className }) {
  const { layout, cols } = useContext(DescriptionsContext);
  const cappedSpan = Math.min(span, cols);
  if (layout === "vertical") {
    return (
      <td colSpan={cappedSpan} className={["wui-descriptions__cell", className].filter(Boolean).join(" ")}>
        <div className="wui-descriptions__label">{label}</div>
        <div className="wui-descriptions__content">{children}</div>
      </td>
    );
  }
  return (
    <Fragment>
      <th scope="row" className={["wui-descriptions__label", className].filter(Boolean).join(" ")}>
        {label}
      </th>
      <td className="wui-descriptions__content">{children}</td>
    </Fragment>
  );
}

Descriptions.Item = DescriptionsItem;

export default Descriptions;
