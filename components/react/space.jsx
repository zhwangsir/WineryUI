import { Children } from "react";
import "../css/space.css";

/**
 * WineryUI · Space — 间距容器。对标 antd Space / Element Plus el-space。
 * 用 flex gap 实现；子元素直接作为 flex item，不额外包一层，DOM 保持可预测。
 * split 作为分隔元素插入到相邻子元素之间。
 */
const ALIGN_CLASS = {
  start: "wui-space--align-start",
  end: "wui-space--align-end",
  center: "wui-space--align-center",
  baseline: "wui-space--align-baseline",
};

const SIZE_CLASS = {
  sm: "wui-space--sm",
  md: "wui-space--md",
  lg: "wui-space--lg",
};

export function Space({
  direction = "horizontal",
  size = "sm",
  align,
  wrap = false,
  split = null,
  className = "",
  style,
  children,
  ...rest
}) {
  const items = Children.toArray(children);
  const numericSize = typeof size === "number";
  const cls = [
    "wui-space",
    direction === "vertical" ? "wui-space--vertical" : "wui-space--horizontal",
    numericSize ? "" : SIZE_CLASS[size] ?? SIZE_CLASS.sm,
    align ? ALIGN_CLASS[align] ?? "" : "",
    wrap ? "wui-space--wrap" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // 数字 size 直接作为 gap 像素值；预设 size 走 CSS 变量。
  const resolvedStyle = numericSize ? { ...style, gap: `${size}px` } : style;

  const content = [];
  items.forEach((child, index) => {
    if (index > 0 && split !== null && split !== undefined && split !== false) {
      content.push(
        <span key={`split-${index}`} className="wui-space__split" aria-hidden="true">
          {split}
        </span>
      );
    }
    content.push(child);
  });

  return (
    <div {...rest} className={cls} style={resolvedStyle}>
      {content}
    </div>
  );
}

export default Space;
