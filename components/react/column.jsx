import { Children } from "react";
import "../css/column.css";

/**
 * WineryUI · Column — flex 列基元。
 * justify 映射 justify-content，align 映射 align-items。
 * stretch 在 justify-content 没有对应取值，回退为 flex-start（见 column.css）。
 * 未传 weights 时子元素直接作为 flex item；传了才逐个包一层 wui-column__item。
 */

const JUSTIFY_CLASS = {
  start: "wui-column--justify-start",
  center: "wui-column--justify-center",
  end: "wui-column--justify-end",
  "space-between": "wui-column--justify-space-between",
  "space-around": "wui-column--justify-space-around",
  "space-evenly": "wui-column--justify-space-evenly",
  stretch: "wui-column--justify-stretch",
};

const ALIGN_CLASS = {
  start: "wui-column--align-start",
  center: "wui-column--align-center",
  end: "wui-column--align-end",
  stretch: "wui-column--align-stretch",
};

const GAP_CLASS = {
  sm: "wui-column--gap-sm",
  md: "wui-column--gap-md",
  lg: "wui-column--gap-lg",
};

export function Column({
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
    "wui-column",
    JUSTIFY_CLASS[justify] ?? JUSTIFY_CLASS.start,
    ALIGN_CLASS[align] ?? ALIGN_CLASS.stretch,
    numericGap ? "" : GAP_CLASS[gap] ?? GAP_CLASS.md,
    wrap ? "wui-column--wrap" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // 数字 gap 写进组件局部变量，由 CSS 统一消费，不在样式表里写死像素。
  const resolvedStyle = numericGap ? { ...style, "--wui-column-gap": `${gap}px` } : style;

  const items = Children.toArray(children);
  const content = Array.isArray(weights)
    ? items.map((child, index) => {
        const weight = Number(weights[index]);
        return (
          <div
            key={index}
            className="wui-column__item"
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

export default Column;
