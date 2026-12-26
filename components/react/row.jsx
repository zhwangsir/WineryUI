import { Children } from "react";
import "../css/row.css";

/**
 * WineryUI · Row — flex 行基元。
 * justify 映射 justify-content，align 映射 align-items。
 * stretch 在 justify-content 没有对应取值，回退为 flex-start（见 row.css）。
 * 未传 weights 时子元素直接作为 flex item；传了才逐个包一层 wui-row__item。
 */

const JUSTIFY_CLASS = {
  start: "wui-row--justify-start",
  center: "wui-row--justify-center",
  end: "wui-row--justify-end",
  "space-between": "wui-row--justify-space-between",
  "space-around": "wui-row--justify-space-around",
  "space-evenly": "wui-row--justify-space-evenly",
  stretch: "wui-row--justify-stretch",
};

const ALIGN_CLASS = {
  start: "wui-row--align-start",
  center: "wui-row--align-center",
  end: "wui-row--align-end",
  stretch: "wui-row--align-stretch",
};

const GAP_CLASS = {
  sm: "wui-row--gap-sm",
  md: "wui-row--gap-md",
  lg: "wui-row--gap-lg",
};

export function Row({
  justify = "start",
  align = "stretch",
  gap = "md",
  wrap = false,
  weights,
  className = "",
  style,
  children,
  ...rest
}) {
  const numericGap = typeof gap === "number";
  const cls = [
    "wui-row",
    JUSTIFY_CLASS[justify] ?? JUSTIFY_CLASS.start,
    ALIGN_CLASS[align] ?? ALIGN_CLASS.stretch,
    numericGap ? "" : GAP_CLASS[gap] ?? GAP_CLASS.md,
    wrap ? "wui-row--wrap" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // 数字 gap 写进组件局部变量，由 CSS 统一消费，不在样式表里写死像素。
  const resolvedStyle = numericGap ? { ...style, "--wui-row-gap": `${gap}px` } : style;

  const items = Children.toArray(children);
  const content = Array.isArray(weights)
    ? items.map((child, index) => {
        const weight = Number(weights[index]);
        return (
          <div
            key={index}
            className="wui-row__item"
            style={{ flexGrow: Number.isFinite(weight) ? weight : 0 }}
          >
            {child}
          </div>
        );
      })
    : items;

  return (
    <div {...rest} className={cls} style={resolvedStyle}>
      {content}
    </div>
  );
}

export default Row;
