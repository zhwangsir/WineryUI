import { useCallback, useEffect, useRef, useState } from "react";
import "../css/anchor.css";

/**
 * WineryUI · Anchor — 对齐 antd Anchor：
 * items 支持 children 嵌套、affix 固钉、offsetTop / targetOffset / bounds 偏移、
 * getCurrentAnchor 自定义当前锚点。滚动与 resize 走 rAF 节流，指示器随布局重算。
 */
function resolveTargetId(item) {
  return item.href?.replace(/^#/, "") || item.key;
}

function flattenItems(items) {
  const list = [];
  for (const item of items || []) {
    list.push(item);
    if (item.children?.length) list.push(...item.children);
  }
  return list;
}

export function Anchor({
  items = [],
  direction = "vertical",
  affix = false,
  offsetTop = 0,
  targetOffset = 0,
  bounds = 5,
  container,
  getCurrentAnchor,
  onClick,
  className = "",
  style,
  ...rest
}) {
  const [activeKey, setActiveKey] = useState(items[0]?.key ?? "");
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const containerRef = useRef(null);
  const linkRefs = useRef({});
  const frameRef = useRef(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const getScrollContainer = useCallback(() => {
    if (typeof container === "function") return container();
    if (typeof container === "string") return document.querySelector(container);
    if (container) return container;
    return window;
  }, [container]);

  const updateIndicator = useCallback((key) => {
    const activeLink = linkRefs.current[key];
    const root = containerRef.current;
    if (!activeLink || !root) return;
    const linkRect = activeLink.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    setIndicatorStyle(
      direction === "vertical"
        ? { top: linkRect.top - rootRect.top, height: linkRect.height }
        : { left: linkRect.left - rootRect.left, width: linkRect.width }
    );
  }, [direction]);

  const computeActiveKey = useCallback(() => {
    const custom = getCurrentAnchor?.();
    if (custom !== undefined && custom !== null) return custom;
    const scrollContainer = getScrollContainer() || window;
    const scrollTop = scrollContainer === window ? window.scrollY : scrollContainer.scrollTop;
    const containerTop = scrollContainer === window ? 0 : scrollContainer.getBoundingClientRect().top;
    let current = itemsRef.current[0]?.key ?? "";
    for (const item of flattenItems(itemsRef.current)) {
      const element = document.getElementById(resolveTargetId(item));
      if (!element) continue;
      const elementTop = element.getBoundingClientRect().top - containerTop;
      if (elementTop - targetOffset <= scrollTop + bounds) current = item.key;
    }
    return current;
  }, [getCurrentAnchor, getScrollContainer, targetOffset, bounds]);

  const sync = useCallback(() => {
    frameRef.current = 0;
    const next = computeActiveKey();
    setActiveKey((previous) => (previous === next ? previous : next));
    updateIndicator(next);
  }, [computeActiveKey, updateIndicator]);

  const scheduleSync = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(sync);
  }, [sync]);

  useEffect(() => {
    scheduleSync();
    const scrollContainer = getScrollContainer() || window;
    const target = scrollContainer === window ? window : scrollContainer;
    target.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    return () => {
      target.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, [scheduleSync, getScrollContainer]);

  const handleClick = (event, item) => {
    event.preventDefault();
    onClick?.(item, event);
    const element = document.getElementById(resolveTargetId(item));
    if (element) {
      // targetOffset keeps the target this far below the viewport edge after scrolling.
      element.style.scrollMarginTop = `${targetOffset}px`;
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveKey(item.key);
    updateIndicator(item.key);
  };

  const linkClass = (key) =>
    ["wui-anchor__link", activeKey === key ? "wui-anchor__link--active" : ""].filter(Boolean).join(" ");

  return (
    <nav
      {...rest}
      ref={containerRef}
      className={["wui-anchor", `wui-anchor--${direction}`, affix ? "wui-anchor--affix" : "", className].filter(Boolean).join(" ")}
      style={{ ...style, ...(affix ? { top: `${offsetTop}px` } : null) }}
      role="navigation"
      aria-label="页面锚点导航"
    >
      <div className="wui-anchor__indicator" style={indicatorStyle} aria-hidden="true" />
      {items.map((item) => (
        <div className="wui-anchor__entry" key={item.key}>
          <a
            href={item.href || `#${item.key}`}
            ref={(element) => { linkRefs.current[item.key] = element; }}
            className={linkClass(item.key)}
            onClick={(event) => handleClick(event, item)}
            aria-current={activeKey === item.key ? "location" : undefined}
          >
            {item.title}
          </a>
          {item.children?.length ? (
            <div className="wui-anchor__sub">
              {item.children.map((child) => (
                <a
                  key={child.key}
                  href={child.href || `#${child.key}`}
                  ref={(element) => { linkRefs.current[child.key] = element; }}
                  className={linkClass(child.key)}
                  onClick={(event) => handleClick(event, child)}
                  aria-current={activeKey === child.key ? "location" : undefined}
                >
                  {child.title}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </nav>
  );
}

export default Anchor;
