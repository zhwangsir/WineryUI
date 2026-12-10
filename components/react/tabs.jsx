import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "../css/tabs.css";

/**
 * WineryUI · Tabs — tabs=[{value,label,panel}]；受控 value/onChange，非受控 defaultValue。
 * Motion 微交互：激活下划线用 layoutId 滑动，navigation 档 200ms。
 */
export function Tabs({ tabs = [], value, defaultValue, onChange }) {
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.value);
  const active = value !== undefined ? value : inner;
  const current = tabs.find((t) => t.value === active);
  const reduced = useReducedMotion();

  return (
    <div className="wui-tabs">
      <div className="wui-tabs__list" role="tablist">
        {tabs.map((t) => (
          <button
            key={String(t.value)}
            type="button"
            role="tab"
            aria-selected={t.value === active}
            className={"wui-tabs__tab" + (t.value === active ? " wui-tabs__tab--active" : "")}
            style={t.value === active ? { position: "relative", borderBottomColor: "transparent" } : undefined}
            onClick={() => {
              setInner(t.value);
              onChange?.(t.value);
            }}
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
      {current?.panel !== undefined ? <div className="wui-tabs__panel" role="tabpanel">{current.panel}</div> : null}
    </div>
  );
}

export default Tabs;
