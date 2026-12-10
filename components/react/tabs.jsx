import { useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/tabs.css";

let tabsIdCounter = 0;

/**
 * WineryUI · Tabs — tabs=[{value,label,panel}]；受控 value/onChange，非受控 defaultValue。
 * Motion 微交互：激活下划线用 layoutId 滑动，navigation 档 200ms。
 * 无障碍：方向键导航、roving tabindex、aria-controls/labelledby 关联面板。
 */
export function Tabs({ tabs = [], value, defaultValue, onChange }) {
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.value);
  const active = value !== undefined ? value : inner;
  const current = tabs.find((t) => t.value === active);
  const reduced = useReducedMotion();
  const id = useRef(`wui-tabs-${++tabsIdCounter}`);
  const tabRefs = useRef([]);

  const handleKeyDown = (e, index) => {
    let newIndex = index;
    if (e.key === "ArrowRight") newIndex = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") newIndex = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") newIndex = 0;
    else if (e.key === "End") newIndex = tabs.length - 1;
    else return;
    e.preventDefault();
    tabRefs.current[newIndex]?.focus();
    setInner(tabs[newIndex].value);
    onChange?.(tabs[newIndex].value);
  };

  return (
    <div className="wui-tabs">
      <div className="wui-tabs__list" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={String(t.value)}
            ref={(el) => (tabRefs.current[i] = el)}
            type="button"
            role="tab"
            id={`${id.current}-tab-${i}`}
            aria-selected={t.value === active}
            aria-controls={`${id.current}-panel`}
            tabIndex={t.value === active ? 0 : -1}
            className={"wui-tabs__tab" + (t.value === active ? " wui-tabs__tab--active" : "")}
            style={t.value === active ? { position: "relative", borderBottomColor: "transparent" } : undefined}
            onClick={() => {
              setInner(t.value);
              onChange?.(t.value);
            }}
            onKeyDown={(e) => handleKeyDown(e, i)}
          >
            {t.label}
            {t.value === active && (
              <motion.span
                layoutId="wui-tabs-indicator"
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 2,
                  background: "var(--winery-text)",
                }}
                transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.2, 0, 0, 1] }}
              />
            )}
          </button>
        ))}
      </div>
      {current?.panel !== undefined ? (
        <div
          id={`${id.current}-panel`}
          className="wui-tabs__panel"
          role="tabpanel"
          aria-labelledby={`${id.current}-tab-${tabs.findIndex((t) => t.value === active)}`}
          tabIndex={0}
        >
          {current.panel}
        </div>
      ) : null}
    </div>
  );
}

export default Tabs;
