import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import "../css/collapse.css";

/**
 * WineryUI · Collapse — 折叠面板。受控用 activeKey + onChange，非受控用 defaultActiveKey。
 * Motion 微交互：展开时内容 fade + scaleY，收起时反向，surface 档 280ms。
 * 注：height 动画用 scaleY + transform-origin: top 替代（遵守 transform/opacity 规则）。
 */
export function Collapse({ items = [], activeKey: controlledActiveKey, defaultActiveKey, onChange, accordion = false, ...rest }) {
  const reduced = useReducedMotion();
  const [innerActiveKey, setInnerActiveKey] = useState(defaultActiveKey);
  const activeKey = controlledActiveKey !== undefined ? controlledActiveKey : innerActiveKey;
  const surface = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
  const noAnim = { duration: 0 };

  const toggle = (key) => {
    const next = accordion ? (activeKey === key ? null : key) : (activeKey === key ? null : key);
    if (controlledActiveKey === undefined) setInnerActiveKey(next);
    onChange?.(next);
  };

  return (
    <div className={"wui-collapse" + (accordion ? " wui-collapse--accordion" : "")} {...rest}>
      {items.map((item) => (
        <div key={item.key} className="wui-collapse__item">
          <button
            type="button"
            className="wui-collapse__header"
            aria-expanded={activeKey === item.key}
            onClick={() => toggle(item.key)}
          >
            {item.title}
          </button>
          <AnimatePresence initial={false}>
            {activeKey === item.key ? (
              <motion.div
                className="wui-collapse__content"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0 }}
                animate={{ opacity: 1, scaleY: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0 }}
                transition={reduced ? noAnim : surface}
                style={{ transformOrigin: "top", overflow: "hidden" }}
              >
                {item.content}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export default Collapse;
