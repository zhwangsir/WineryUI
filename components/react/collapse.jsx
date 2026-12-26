import { useCallback, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "../css/collapse.css";

function normalizeKeys(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? [...value] : [value];
}

/**
 * WineryUI · Collapse — 折叠面板。受控用 activeKey + onChange，非受控用 defaultActiveKey。
 * activeKey 支持单个值或数组；accordion 只保留一个面板，普通模式允许多个面板同时展开。
 * 无障碍：标题按钮 aria-expanded + aria-controls，内容区 role=region + aria-labelledby。
 * Motion 微交互：展开时内容 fade + scaleY，收起时反向，surface 档 280ms。
 * 注：height 动画用 scaleY + transform-origin: top 替代（遵守 transform/opacity 规则）。
 */
export function Collapse({
  items = [],
  activeKey: controlledActiveKey,
  defaultActiveKey,
  onChange,
  accordion = false,
  bordered = false,
  size = "default",
  className,
  ...rest
}) {
  const reduced = useReducedMotion();
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [innerActiveKey, setInnerActiveKey] = useState(() => normalizeKeys(defaultActiveKey));

  const activeKeys = useMemo(() => {
    const raw = controlledActiveKey !== undefined ? controlledActiveKey : innerActiveKey;
    return normalizeKeys(raw);
  }, [controlledActiveKey, innerActiveKey]);

  const toggle = useCallback(
    (key) => {
      const isActive = activeKeys.some((active) => String(active) === String(key));
      const next = accordion
        ? isActive
          ? []
          : [key]
        : isActive
          ? activeKeys.filter((active) => String(active) !== String(key))
          : [...activeKeys, key];
      if (controlledActiveKey === undefined) setInnerActiveKey(next);
      onChange?.(next);
    },
    [accordion, activeKeys, controlledActiveKey, onChange]
  );

  const rootClass = [
    "wui-collapse",
    accordion && "wui-collapse--accordion",
    bordered && "wui-collapse--bordered",
    size !== "default" && `wui-collapse--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClass} {...rest}>
      {items.map((item, index) => {
        const isOpen = activeKeys.some((active) => String(active) === String(item.key));
        const headerId = `${baseId}-header-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div key={item.key} className="wui-collapse__item">
            <h3 className="wui-collapse__heading">
              <button
                type="button"
                id={headerId}
                className="wui-collapse__header"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                disabled={item.disabled}
                onClick={() => toggle(item.key)}
              >
                <span className="wui-collapse__label">{item.title}</span>
                <span className="wui-collapse__arrow" aria-hidden="true" />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key="content"
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  className="wui-collapse__content"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="wui-collapse__panel">{item.content}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default Collapse;
