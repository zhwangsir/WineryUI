import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/table.css";

/**
 * WineryUI · Table — editorial「Data Grid」配方。
 * 支持排序、多选、分页与列筛选；行身份由 rowKey 决定，跨排序、筛选与翻页保持稳定。
 * 所有数值来自 --winery-* 令牌（table.css），组件本身零硬编码。
 *
 * @param {Array} columns - 列配置 [{ key, title, sortable, filters, onFilter, width, align, render }]
 * @param {Array} data - 数据源
 * @param {boolean} selectable - 是否支持多选
 * @param {number} pageSize - 每页条数
 * @param {string|Function} rowKey - 行唯一标识字段名或取值函数
 * @param {function} onSort - 排序回调
 * @param {function} onFilter - 筛选回调
 * @param {function} onSelectionChange - 选中行变化回调
 * @param {function} onPageChange - 分页变化回调
 */
export function Table({
  columns = [],
  data = [],
  selectable = false,
  pageSize = 10,
  rowKey = "key",
  emptyText = "暂无数据",
  onSort,
  onFilter,
  onSelectionChange,
  onPageChange,
  className = "",
  ...rest
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [activeFilters, setActiveFilters] = useState({});
  const reduced = useReducedMotion();
  const headerCheckboxRef = useRef(null);

  const getRowKey = (row, index) => {
    if (typeof rowKey === "function") return rowKey(row, index);
    const value = row?.[rowKey];
    return value === undefined || value === null ? `row-${index}` : value;
  };

  const rows = useMemo(
    () => data.map((row, index) => ({ row, index, key: getRowKey(row, index) })),
    [data, rowKey]
  );

  const filteredRows = useMemo(() => {
    const active = Object.entries(activeFilters).filter(([, values]) => values?.length);
    if (!active.length) return rows;
    return rows.filter(({ row }) =>
      active.every(([key, values]) => {
        const column = columns.find((item) => item.key === key);
        const cell = row?.[key];
        if (column?.onFilter) return values.some((value) => column.onFilter(value, row));
        return values.includes(cell);
      })
    );
  }, [rows, activeFilters, columns]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    return [...filteredRows].sort((a, b) => {
      const aVal = a.row[sortKey];
      const bVal = b.row[sortKey];
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      const order = aVal < bVal ? -1 : 1;
      return sortOrder === "asc" ? order : -order;
    });
  }, [filteredRows, sortKey, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const pageKeys = paginatedRows.map((item) => item.key);
  const selectedOnPage = pageKeys.filter((key) => selectedKeys.includes(key));
  const allSelected = pageKeys.length > 0 && selectedOnPage.length === pageKeys.length;
  const someSelected = selectedOnPage.length > 0 && !allSelected;

  useEffect(() => {
    if (headerCheckboxRef.current) headerCheckboxRef.current.indeterminate = someSelected;
  }, [someSelected]);

  const commitSelection = (nextKeys) => {
    setSelectedKeys(nextKeys);
    const selectedRows = sortedRows.filter((item) => nextKeys.includes(item.key)).map((item) => item.row);
    onSelectionChange?.(nextKeys, selectedRows);
  };

  const handleSort = (key) => {
    const nextOrder = sortKey === key && sortOrder === "asc" ? "desc" : "asc";
    setSortKey(key);
    setSortOrder(nextOrder);
    onSort?.({ key, order: nextOrder });
  };

  const handleFilterToggle = (key, value) => {
    const current = activeFilters[key] ?? [];
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    setActiveFilters((previous) => ({ ...previous, [key]: next }));
    setCurrentPage(1);
    onFilter?.({ key, values: next });
  };

  const handleSelectAll = () => {
    if (allSelected) {
      commitSelection(selectedKeys.filter((key) => !pageKeys.includes(key)));
    } else {
      commitSelection([...new Set([...selectedKeys, ...pageKeys])]);
    }
  };

  const handleSelectRow = (key) => {
    commitSelection(selectedKeys.includes(key) ? selectedKeys.filter((item) => item !== key) : [...selectedKeys, key]);
  };

  const goToPage = (page) => {
    const next = Math.min(Math.max(1, page), totalPages);
    if (next === currentPage) return;
    setCurrentPage(next);
    onPageChange?.(next, pageSize);
  };

  return (
    <div className={["wui-table", className].filter(Boolean).join(" ")} {...rest}>
      <table className="wui-table__table">
        <thead className="wui-table__head">
          <tr>
            {selectable && (
              <th className="wui-table__th wui-table__th--checkbox">
                <input
                  ref={headerCheckboxRef}
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                  aria-label="全选"
                />
              </th>
            )}
            {columns.map((col) => {
              const active = sortKey === col.key;
              const selected = activeFilters[col.key] ?? [];
              return (
                <th
                  key={col.key}
                  className={["wui-table__th", col.sortable ? "wui-table__th--sortable" : ""].filter(Boolean).join(" ")}
                  style={col.width ? { width: col.width } : undefined}
                  aria-sort={col.sortable ? (active ? (sortOrder === "asc" ? "ascending" : "descending") : "none") : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className="wui-table__sort-btn" onClick={() => handleSort(col.key)}>
                      {col.title}
                      <span className="wui-table__sort-icon" aria-hidden="true">
                        {active ? (sortOrder === "asc" ? "↑" : "↓") : "↕"}
                      </span>
                    </button>
                  ) : (
                    col.title
                  )}
                  {col.filters?.length ? (
                    <div className="wui-table__filters" role="group" aria-label={`${col.title} 筛选`}>
                      {col.filters.map((filter) => (
                        <button
                          key={filter.value}
                          type="button"
                          className={[
                            "wui-table__filter-btn",
                            selected.includes(filter.value) ? "wui-table__filter-btn--active" : "",
                          ].filter(Boolean).join(" ")}
                          aria-pressed={selected.includes(filter.value)}
                          onClick={() => handleFilterToggle(col.key, filter.value)}
                        >
                          {filter.text}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="wui-table__body">
          {paginatedRows.map(({ row, index, key }) => (
            <motion.tr
              key={key}
              className="wui-table__row"
              whileHover={reduced ? undefined : { backgroundColor: "var(--winery-surface-alt)" }}
              transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            >
              {selectable && (
                <td className="wui-table__td wui-table__td--checkbox">
                  <input
                    type="checkbox"
                    checked={selectedKeys.includes(key)}
                    onChange={() => handleSelectRow(key)}
                    aria-label={`选择第 ${index + 1} 行`}
                  />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.key} className="wui-table__td" style={col.align ? { textAlign: col.align } : undefined}>
                  {col.render ? col.render(row[col.key], row, index) : row[col.key]}
                </td>
              ))}
            </motion.tr>
          ))}
          {paginatedRows.length === 0 && (
            <tr className="wui-table__row wui-table__row--empty">
              <td className="wui-table__td wui-table__td--empty" colSpan={columns.length + (selectable ? 1 : 0)}>
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="wui-table__pagination">
          <button
            type="button"
            className="wui-table__page-btn"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
          >
            ← 上一页
          </button>
          <span className="wui-table__page-info">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            className="wui-table__page-btn"
            disabled={currentPage === totalPages}
            onClick={() => goToPage(currentPage + 1)}
          >
            下一页 →
          </button>
        </div>
      )}
    </div>
  );
}

export default Table;
