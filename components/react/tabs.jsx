import { useState } from "react";
import "../css/tabs.css";

/**
 * WineryUI · Tabs — tabs=[{value,label,panel}]；受控 value/onChange，非受控 defaultValue。
 */
export function Tabs({ tabs = [], value, defaultValue, onChange }) {
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.value);
  const active = value !== undefined ? value : inner;
  const current = tabs.find((t) => t.value === active);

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
            onClick={() => {
              setInner(t.value);
              onChange?.(t.value);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      {current?.panel !== undefined ? <div className="wui-tabs__panel" role="tabpanel">{current.panel}</div> : null}
    </div>
  );
}

export default Tabs;
