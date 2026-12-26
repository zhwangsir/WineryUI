import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import "../css/steps.css";

/**
 * WineryUI · Steps — Product Studio。
 * 步骤条：水平/垂直，当前步骤高亮，已完成/等待/错误状态。
 * Step 未显式给出 status 时按 current 自动推导：之前为 finish，当前为 process，其余为 wait。
 */
const StepsContext = createContext({ current: 0 });

export function Steps({
  current = 0, direction = "horizontal", size = "default", className = "", children, ...rest
}) {
  return (
    <div
      {...rest}
      className={[
        "wui-steps",
        "wui-steps--" + direction,
        size === "small" ? "wui-steps--small" : "",
        className
      ].filter(Boolean).join(" ")}
      role="list"
    >
      <StepsContext.Provider value={{ current }}>{children}</StepsContext.Provider>
    </div>
  );
}

export function Step({ title, description, status, className = "", children, ...rest }) {
  const { current } = useContext(StepsContext);
  const rootRef = useRef(null);
  const [index, setIndex] = useState(-1);

  // 序号取决于条目在 DOM 中的位置：子节点插入 / 删除 / 重排后必须重新测量，
  // 否则会沿用旧序号（依赖 current 变化无法感知 children 变化）。
  useLayoutEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const measure = () => {
      let position = 0;
      let node = element.previousElementSibling;
      while (node) {
        if (node.classList.contains("wui-step")) position += 1;
        node = node.previousElementSibling;
      }
      setIndex((previous) => (previous === position ? previous : position));
    };
    measure();
    const parent = element.parentElement;
    if (!parent || typeof MutationObserver === "undefined") return undefined;
    const observer = new MutationObserver(measure);
    observer.observe(parent, { childList: true });
    return () => observer.disconnect();
  }, []);

  const derived = index < 0 ? "wait" : index < current ? "finish" : index === current ? "process" : "wait";
  const resolved = status ?? derived;

  return (
    <div
      {...rest}
      ref={rootRef}
      className={["wui-step", "wui-step--" + resolved, className].filter(Boolean).join(" ")}
      role="listitem"
      aria-current={resolved === "process" ? "step" : undefined}
    >
      <div className="wui-step__indicator" aria-hidden="true">
        {resolved === "finish" ? "✓" : resolved === "error" ? "×" : index >= 0 ? index + 1 : ""}
      </div>
      <div className="wui-step__content">
        {title ? <div className="wui-step__title">{title}</div> : null}
        {description ? <div className="wui-step__description">{description}</div> : null}
        {children}
      </div>
    </div>
  );
}
