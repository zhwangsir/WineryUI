import "../css/grid.css";

/**
 * WineryUI · Grid — 24 栅格。Grid 是行，GridItem 是列。
 * 只做基础栅格，不做响应式断点；span 1-24，offset 为左侧偏移列数。
 */

const JUSTIFY_CLASS = {
  start: "wui-grid--justify-start",
  center: "wui-grid--justify-center",
  end: "wui-grid--justify-end",
  "space-between": "wui-grid--justify-space-between",
};

const ALIGN_CLASS = {
  top: "wui-grid--align-top",
  middle: "wui-grid--align-middle",
  bottom: "wui-grid--align-bottom",
};

const clampSpan = (value) => Math.min(24, Math.max(1, Number(value) || 1));

export function Grid({
  gutter = 0,
  justify = "start",
  align = "top",
  className = "",
  style,
  children,
  ...rest
}) {
  const [horizontal, vertical] = Array.isArray(gutter) ? gutter : [gutter, gutter];
  const cls = [
    "wui-grid",
    JUSTIFY_CLASS[justify] ?? JUSTIFY_CLASS.start,
    ALIGN_CLASS[align] ?? ALIGN_CLASS.top,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedStyle = {
    ...style,
    "--wui-grid-gutter-x": `${horizontal}px`,
    "--wui-grid-gutter-y": `${vertical}px`,
  };

  return (
    <div {...rest} className={cls} style={resolvedStyle}>
      {children}
    </div>
  );
}

export function GridItem({ span = 24, offset = 0, className = "", style, children, ...rest }) {
  const cls = ["wui-grid__item", className].filter(Boolean).join(" ");
  const resolvedStyle = {
    ...style,
    "--wui-grid-item-span": clampSpan(span),
    "--wui-grid-item-offset": Math.max(0, Number(offset) || 0),
  };
  return (
    <div {...rest} className={cls} style={resolvedStyle}>
      {children}
    </div>
  );
}

GridItem.displayName = "GridItem";

Grid.Item = GridItem;

export default Grid;
