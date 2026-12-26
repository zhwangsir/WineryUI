import { useState } from "react";
import "../css/donut-chart.css";
import {
  CHART_PALETTE,
  arcPath,
  clamp,
  formatDefault,
  isFiniteNumber,
  percentOf,
  polarPoint,
} from "../chart-utils.js";

function toSize(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * WineryUI · DonutChart — 环形占比图：非正数被忽略，间隙按角度计算。
 * SVG 自研；中心摘要、图例、提示框与键盘聚焦段。
 */
export function DonutChart({
  data = [],
  size = 180,
  thickness = 24,
  gap = 2,
  showLegend = true,
  showTooltip = true,
  centerValue,
  centerLabel,
  formatValue,
  emptyText = "暂无数据",
  ariaLabel,
  className,
  style,
  ...rest
}) {
  const [hoverIndex, setHoverIndex] = useState(null);
  const s = toSize(size, 180);
  const th = toSize(thickness, 24);
  const gapNumber = Number(gap);
  const gapDeg = clamp(Number.isFinite(gapNumber) ? gapNumber : 2, 0, 45);
  const cx = s / 2;
  const cy = s / 2;
  const outerRadius = s / 2 - 1;
  const innerRadius = Math.max(outerRadius * 0.2, outerRadius - th);
  const format = typeof formatValue === "function" ? formatValue : formatDefault;
  const items = (Array.isArray(data) ? data : [])
    .filter(function (item) { return item && isFiniteNumber(item.value) && item.value > 0; })
    .map(function (item, index) {
      return {
        label: item.label != null && String(item.label) !== "" ? String(item.label) : String(index + 1),
        value: item.value,
        color: item.color || CHART_PALETTE[index % CHART_PALETTE.length],
      };
    });
  const total = items.reduce(function (sum, item) { return sum + item.value; }, 0);
  const classes = ["wui-donut-chart", className].filter(Boolean).join(" ");
  const resolvedAria = ariaLabel || ("环形图：" + items.length + " 个分类，总计 " + format(total));

  if (!items.length || total <= 0) {
    return (
      <div {...rest} className={classes} style={style}>
        <div className="wui-donut-chart__empty" role="status">{emptyText}</div>
      </div>
    );
  }

  const gapAngle = items.length > 1 ? (gapDeg * Math.PI) / 180 : 0;
  const available = Math.PI * 2 - gapAngle * items.length;
  let cursor = 0;
  const segments = items.map(function (item) {
    const sweep = (item.value / total) * available;
    const start = cursor + gapAngle / 2;
    const end = start + sweep;
    cursor = end + gapAngle / 2;
    const mid = start + sweep / 2;
    const point = polarPoint(cx, cy, outerRadius * 0.72, mid);
    return {
      label: item.label,
      value: item.value,
      color: item.color,
      percent: percentOf(item.value, total),
      d: arcPath(cx, cy, outerRadius, innerRadius, start, end),
      tipX: point.x,
      tipY: point.y,
    };
  });
  const resolvedCenterValue = centerValue === undefined ? format(total) : centerValue;
  const hasCenterValue = resolvedCenterValue !== null && resolvedCenterValue !== undefined && resolvedCenterValue !== "";
  const hasCenterLabel = centerLabel != null && centerLabel !== "";
  const active = hoverIndex !== null ? segments[hoverIndex] : null;
  const keepout = innerRadius * 0.5;
  const tooltipAbove = active ? active.tipY <= cy : true;
  const tooltipSide = active && active.tipX >= cx ? "right" : "left";
  const tooltipTop = tooltipAbove ? cy - keepout : cy + keepout;

  return (
    <div {...rest} className={classes} style={style}>
      <div className="wui-donut-chart__plot">
        <svg
          className="wui-donut-chart__svg"
          viewBox={"0 0 " + s + " " + s}
          width={s}
          height={s}
          role="group"
          aria-label={resolvedAria}
        >
          {segments.map(function (segment, index) {
            const dim = hoverIndex !== null && hoverIndex !== index;
            return (
              <path
                key={"segment-" + index}
                className={"wui-donut-chart__segment" + (dim ? " wui-donut-chart__segment--dim" : "")}
                d={segment.d}
                fill={segment.color}
                role="img"
                aria-label={segment.label + "：" + format(segment.value) + "，" + segment.percent + "%"}
                tabIndex={0}
                onPointerEnter={function () { setHoverIndex(index); }}
                onPointerLeave={function () { setHoverIndex(null); }}
                onFocus={function () { setHoverIndex(index); }}
                onBlur={function () { setHoverIndex(null); }}
              />
            );
          })}
          {hasCenterValue && (
            <text
              className="wui-donut-chart__center-value"
              x={cx}
              y={hasCenterLabel ? cy - s * 0.02 : cy}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {resolvedCenterValue}
            </text>
          )}
          {hasCenterLabel && (
            <text
              className="wui-donut-chart__center-label"
              x={cx}
              y={cy + s * 0.12}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {centerLabel}
            </text>
          )}
        </svg>
        {showTooltip && active && (
          <div
            className={
              "wui-donut-chart__tooltip wui-donut-chart__tooltip--" + tooltipSide +
              (tooltipAbove ? " wui-donut-chart__tooltip--above" : " wui-donut-chart__tooltip--below")
            }
            role="status"
            style={{ left: tooltipSide === "right" ? "100%" : "0%", top: (tooltipTop / s) * 100 + "%" }}
          >
            <span className="wui-donut-chart__tooltip-label">{active.label}</span>
            <strong className="wui-donut-chart__tooltip-value">{format(active.value) + " · " + active.percent + "%"}</strong>
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="wui-donut-chart__legend" aria-label="图例">
          {segments.map(function (segment, index) {
            return (
              <li key={"legend-" + index} className="wui-donut-chart__legend-item">
                <span className="wui-donut-chart__swatch" style={{ background: segment.color }} aria-hidden="true" />
                <span className="wui-donut-chart__legend-label">{segment.label}</span>
                <span className="wui-donut-chart__legend-value">{format(segment.value)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default DonutChart;
