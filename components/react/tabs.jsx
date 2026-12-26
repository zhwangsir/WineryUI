import { useState, useRef, useId } from "react";
import "../css/tabs.css";

/**
 * WineryUI · Tabs — tabs=[{value,label,panel,disabled?}]。
 * 受控 value/onChange，非受控 defaultValue；横向箭头/Home/End 自动激活可用页签。
 */
export function Tabs({ tabs = [], value, defaultValue, onChange, "aria-label": label = "标签页", "aria-labelledby": labelledBy }) {
  const [inner, setInner] = useState(defaultValue ?? tabs.find((tab) => !tab.disabled)?.value);
  const requested = value !== undefined ? value : inner;
  const current = tabs.find((tab) => tab.value === requested && !tab.disabled) ??
    (value === undefined ? tabs.find((tab) => !tab.disabled) : undefined);
  const active = current?.value;
  const entry = current ?? tabs.find((tab) => !tab.disabled);
  const id = `wui-tabs-${useId()}`;
  const tabRefs = useRef([]);
  // Values are the public identity; insertion/reordering must not rename a tab.
  const itemId = (tab) => `${id}-${typeof tab.value}-${encodeURIComponent(String(tab.value))}`;

  const pick = (tab) => {
    if (tab.disabled) return;
    setInner(tab.value);
    onChange?.(tab.value);
  };
  const handleKeyDown = (event, index) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const enabled = tabs.map((tab, i) => !tab.disabled ? i : -1).filter((i) => i !== -1);
    if (!enabled.length || tabs[index].disabled) return;
    const position = enabled.indexOf(index);
    let next;
    if (event.key === "ArrowRight") next = enabled[(position + 1) % enabled.length];
    else if (event.key === "ArrowLeft") next = enabled[(position - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    else return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
    pick(tabs[next]);
  };

  return (
    <div className="wui-tabs">
      <div className="wui-tabs__list" role="tablist" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy} aria-orientation="horizontal">
        {tabs.map((tab, index) => (
          <button
            key={`${typeof tab.value}-${String(tab.value)}`}
            ref={(element) => { tabRefs.current[index] = element; }}
            type="button"
            role="tab"
            id={`${itemId(tab)}-tab`}
            aria-selected={tab === current}
            aria-controls={tab.panel !== undefined ? `${itemId(tab)}-panel` : undefined}
            disabled={tab.disabled}
            aria-disabled={tab.disabled || undefined}
            tabIndex={tab === entry ? 0 : -1}
            className={"wui-tabs__tab" + (tab === current ? " wui-tabs__tab--active" : "")}
            onClick={() => pick(tab)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.filter((tab) => tab.panel !== undefined).map((tab) => (
        <div
          key={`${typeof tab.value}-${String(tab.value)}`}
          id={`${itemId(tab)}-panel`}
          className="wui-tabs__panel"
          role="tabpanel"
          aria-labelledby={`${itemId(tab)}-tab`}
          hidden={tab.value !== active}
          tabIndex={tab.value === active ? 0 : -1}
        >
          {tab === current ? tab.panel : null}
        </div>
      ))}
    </div>
  );
}

export default Tabs;
