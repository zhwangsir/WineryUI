import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/pagination.css";

/**
 * WineryUI · Pagination — 页码导航。受控用 current + onChange，非受控用 defaultCurrent。
 * Motion 微交互：页码切换时数字 scale + fade 过渡，feedback 档 160ms。
 */
export function Pagination({ total = 10, pageSize = 1, current: controlledCurrent, defaultCurrent = 1, onChange, ...rest }) {
  const reduced = useReducedMotion();
  const [innerCurrent, setInnerCurrent] = useState(defaultCurrent);
  const current = controlledCurrent !== undefined ? controlledCurrent : innerCurrent;
  const totalPages = Math.ceil(total / pageSize);
  const feedback = { duration: 0.16, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  const goTo = (page) => {
    if (controlledCurrent === undefined) setInnerCurrent(page);
    onChange?.(page);
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="wui-pagination" aria-label="分页" {...rest}>
      <button
        type="button"
        className="wui-pagination__prev"
        disabled={current <= 1}
        onClick={() => goTo(current - 1)}
        aria-label="上一页"
      >
        ‹
      </button>
      <AnimatePresence mode="wait">
        <motion.span
          key={current}
          className="wui-pagination__current"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
          transition={reduced ? noAnim : feedback}
          style={{ display: "inline-block" }}
        >
          {current} / {totalPages}
        </motion.span>
      </AnimatePresence>
      <button
        type="button"
        className="wui-pagination__next"
        disabled={current >= totalPages}
        onClick={() => goTo(current + 1)}
        aria-label="下一页"
      >
        ›
      </button>
    </nav>
  );
}

export default Pagination;
