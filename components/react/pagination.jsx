import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/pagination.css";

// Page list with ellipsis: first page, a window around the current page, last page.
function buildPages(current, totalPages) {
  const pagerCount = 7;
  if (totalPages <= pagerCount) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const pages = [];
  const half = (pagerCount - 1) / 2;
  if (current <= half) {
    for (let index = 1; index <= pagerCount - 1; index++) pages.push(index);
    pages.push(null, totalPages);
  } else if (current > totalPages - half) {
    pages.push(1, null);
    for (let index = totalPages - pagerCount + 2; index <= totalPages; index++) pages.push(index);
  } else {
    const offset = Math.floor(pagerCount / 2) - 1;
    for (let index = current - offset; index <= current + offset; index++) pages.push(index);
    if (current - offset > 2) pages.unshift(null, 1);
    else if (current - offset === 2) pages.unshift(1);
    if (current + offset < totalPages - 1) pages.push(null, totalPages);
    else if (current + offset === totalPages - 1) pages.push(totalPages);
  }
  return pages;
}

/**
 * WineryUI · Pagination — 页码导航。受控用 current + onChange，非受控用 defaultCurrent；
 * 每页条数受控用 pageSize，非受控用 defaultPageSize。
 * 无障碍：nav landmark，页码按钮 aria-current="page"，每页条数选择器带可读名称。
 * Motion 微交互：当前页码 fade 过渡，feedback 档 160ms。
 */
export function Pagination({
  total = 0,
  pageSize: controlledPageSize,
  defaultPageSize = 10,
  current: controlledCurrent,
  defaultCurrent = 1,
  onChange,
  showSizeChanger = false,
  pageSizeOptions = [10, 20, 50, 100],
  showTotal = false,
  disabled = false,
  size = "default",
  centered = false,
  className,
  ...rest
}) {
  const reduced = useReducedMotion();
  const [innerCurrent, setInnerCurrent] = useState(defaultCurrent);
  const [innerPageSize, setInnerPageSize] = useState(defaultPageSize);

  const pageSize = Math.max(1, controlledPageSize ?? innerPageSize);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const raw = controlledCurrent !== undefined ? controlledCurrent : innerCurrent;
  const current = Math.min(Math.max(raw, 1), totalPages);

  const pages = useMemo(() => buildPages(current, totalPages), [current, totalPages]);

  const goTo = (page) => {
    if (disabled) return;
    const next = Math.min(Math.max(page, 1), totalPages);
    if (next === current) return;
    if (controlledCurrent === undefined) setInnerCurrent(next);
    onChange?.(next, pageSize);
  };

  const changePageSize = (nextSize) => {
    if (disabled) return;
    const next = Math.max(1, nextSize);
    const nextTotalPages = Math.max(1, Math.ceil(total / next));
    const nextPage = Math.min(current, nextTotalPages);
    if (next === pageSize && nextPage === current) return;
    if (controlledPageSize === undefined) setInnerPageSize(next);
    if (controlledCurrent === undefined) setInnerCurrent(nextPage);
    onChange?.(nextPage, next);
  };

  const rootClass = [
    "wui-pagination",
    size !== "default" && `wui-pagination--${size}`,
    centered && "wui-pagination--centered",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav className={rootClass} aria-label="分页" {...rest}>
      <button
        type="button"
        className="wui-pagination__prev"
        aria-label="上一页"
        disabled={disabled || current <= 1}
        onClick={() => goTo(current - 1)}
      >
        ‹
      </button>
      <ul className="wui-pagination__items">
        {pages.map((page, index) =>
          page === null ? (
            <li key={`ellipsis-${index}`} className="wui-pagination__ellipsis-item">
              <span className="wui-pagination__ellipsis" aria-hidden="true">
                …
              </span>
            </li>
          ) : (
            <li key={page}>
              {page === current ? (
                <motion.button
                  type="button"
                  className="wui-pagination__item wui-pagination__current"
                  aria-label={`第 ${page} 页`}
                  aria-current="page"
                  disabled={disabled}
                  onClick={() => goTo(page)}
                  initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {page}
                </motion.button>
              ) : (
                <button
                  type="button"
                  className="wui-pagination__item"
                  aria-label={`第 ${page} 页`}
                  disabled={disabled}
                  onClick={() => goTo(page)}
                >
                  {page}
                </button>
              )}
            </li>
          )
        )}
      </ul>
      <button
        type="button"
        className="wui-pagination__next"
        aria-label="下一页"
        disabled={disabled || current >= totalPages}
        onClick={() => goTo(current + 1)}
      >
        ›
      </button>
      {showSizeChanger ? (
        <span className="wui-pagination__size">
          <span className="wui-pagination__size-label" aria-hidden="true">
            每页
          </span>
          <select
            className="wui-pagination__size-select"
            aria-label="每页条数"
            value={pageSize}
            disabled={disabled}
            onChange={(event) => changePageSize(Number(event.target.value))}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option} 条
              </option>
            ))}
          </select>
        </span>
      ) : null}
      {showTotal ? <span className="wui-pagination__total">共 {total} 条</span> : null}
    </nav>
  );
}

export default Pagination;
