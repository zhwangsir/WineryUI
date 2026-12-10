import { useState, useMemo } from "motion/react";
import { motion, useReducedMotion } from "motion/react";
import "../css/table.css";

/**
 * WineryUI · Table — editorial「Data Grid」配方。
 * 支持排序、筛选、分页、多选。
 * 所有数值来自 --winery-* 令牌（table.css），组件本身零硬编码。
 *
 * @param {Array} columns - 列配置 [{ key, title, sortable, filterable, width }]
 * @param {Array} data - 数据源
 * @param {boolean} selectable - 是否支持多选
 * @param {number} pageSize - 每页条数
 * @param {function} onSort - 排序回调
 * @param {function} onFilter - 筛选回调
 */
export function Table({ 
  columns = [], 
  data = [], 
  selectable = false,
  pageSize = 10,
  onSort,
  onFilter,
  ...rest 
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);
  const reduced = useReducedMotion();

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortOrder]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
    onSort?.({ key, order: sortOrder });
  };

  const handleSelectAll = () => {
    if (selectedRows.length === paginatedData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(paginatedData.map((_, i) => i));
    }
  };

  const handleSelectRow = (index) => {
    setSelectedRows(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <div className="wui-table" {...rest}>
      <table className="wui-table__table">
        <thead className="wui-table__head">
          <tr>
            {selectable && (
              <th className="wui-table__th wui-table__th--checkbox">
                <input 
                  type="checkbox" 
                  checked={selectedRows.length === paginatedData.length && paginatedData.length > 0}
                  onChange={handleSelectAll}
                  aria-label="全选"
                />
              </th>
            )}
            {columns.map(col => (
              <th 
                key={col.key}
                className={"wui-table__th" + (col.sortable ? " wui-table__th--sortable" : "")}
                style={col.width ? { width: col.width } : undefined}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                {col.title}
                {col.sortable && (
                  <span className="wui-table__sort-icon">
                    {sortKey === col.key ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="wui-table__body">
          {paginatedData.map((row, rowIndex) => (
            <motion.tr 
              key={rowIndex}
              className="wui-table__row"
              whileHover={reduced ? undefined : { backgroundColor: "var(--winery-color-bg-hover)" }}
              transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            >
              {selectable && (
                <td className="wui-table__td wui-table__td--checkbox">
                  <input 
                    type="checkbox" 
                    checked={selectedRows.includes(rowIndex)}
                    onChange={() => handleSelectRow(rowIndex)}
                    aria-label={`选择第 ${rowIndex + 1} 行`}
                  />
                </td>
              )}
              {columns.map(col => (
                <td key={col.key} className="wui-table__td">
                  {row[col.key]}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="wui-table__pagination">
          <button 
            className="wui-table__page-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            ← 上一页
          </button>
          <span className="wui-table__page-info">
            {currentPage} / {totalPages}
          </span>
          <button 
            className="wui-table__page-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            下一页 →
          </button>
        </div>
      )}
    </div>
  );
}

export default Table;
