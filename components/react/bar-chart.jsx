import { useLayoutEffect, useRef, useState } from "react";
import "../css/bar-chart.css";
import {
  CHART_PALETTE,
  clamp,
  computeDomain,
  formatDefault,
  isFiniteNumber,
  linearScale,
} from "../chart-utils.js";

const PAD_VERTICAL = { left: 44, right: 16, top: 16, bottom: 28 };
const PAD_HORIZONTAL = { left: 88, right: 24, top: 16, bottom: 28 };

function toSize(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * WineryUI · BarChart — 柱状图，支持 vertical / horizontal、负值与提示框。
 * SVG 自研；数值轴自动包含 0，除非显式传 min / max。
 */
export function BarChart({
  data = [],
  orientation = "vertical",
  width = 480,
  height = 240,
  showGrid = true,
  showTooltip = true,
  min,
  max,
  yTicks = 4,
  color,
  formatValue,
  emptyText = "暂无数据",
  ariaLabel,
  className,
  style,
  ...rest
}) {
  const [hoverIndex, setHoverIndex] = useState(null);
  const rootRef = useRef(null);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  useLayoutEffect(function () {
    const node = rootRef.current;
    if (!node || typeof node.getBoundingClientRect !== "function") return undefined;
    function syncWidth() {
      const rect = node.getBoundingClientRect();
      const next = rect && rect.width ? rect.width : 0;
      setMeasuredWidth(function (prev) { return Math.abs(prev - next) > 0.5 ? next : prev; });
    }
    syncWidth();
    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(syncWidth);
      observer.observe(node);
      return function () { observer.disconnect(); };
    }
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("resize", syncWidth);
      return function () { window.removeEventListener("resize", syncWidth); };
    }
    return undefined;
  }, []);
  const baseW = toSize(width, 480);
  const baseH = toSize(height, 240);
  const fitToContainer = measuredWidth > 0 && measuredWidth < baseW;
  const w = fitToContainer ? measuredWidth : baseW;
  const h = fitToContainer ? (baseH * measuredWidth) / baseW : baseH;
  const horizontal = orientation === "horizontal";
  const pad = horizontal ? PAD_HORIZONTAL : PAD_VERTICAL;
  const plotLeft = pad.left;
  const plotRight = w - pad.right;
  const plotTop = pad.top;
  const plotBottom = h - pad.bottom;
  const format = typeof formatValue === "function" ? formatValue : formatDefault;
  const items = (Array.isArray(data) ? data : [])
    .filter(function (item) { return item && isFiniteNumber(item.value); })
    .map(function (item, index) {
      return {
        label: item.label != null && String(item.label) !== "" ? String(item.label) : String(index + 1),
        value: item.value,
        color: item.color || color || CHART_PALETTE[0],
      };
    });
  const classes = ["wui-bar-chart", className].filter(Boolean).join(" ");
  const resolvedAria = ariaLabel || ((horizontal ? "横向柱状图：" : "柱状图：") + items.length + " 个数据项");

  if (!items.length) {
    return (
      <div {...rest} ref={rootRef} className={classes} style={style}>
        <div className="wui-bar-chart__empty" role="status">{emptyText}</div>
      </div>
    );
  }

  const values = items.map(function (item) { return item.value; });
  const autoDomain = computeDomain(values, { includeZero: true, paddingRatio: 0.1 });
  const domainMin = isFiniteNumber(min) ? min : autoDomain[0];
  let domainMax = isFiniteNumber(max) ? max : autoDomain[1];
  if (domainMax <= domainMin) domainMax = domainMin + 1;
  const zeroValue = clamp(0, domainMin, domainMax);
  const ticks = Math.max(1, Math.floor(Number(yTicks) > 0 ? Number(yTicks) : 4));
  const tickValues = [];
  for (let i = 0; i <= ticks; i += 1) {
    tickValues.push(domainMin + ((domainMax - domainMin) * i) / ticks);
  }
  const bandSize = horizontal
    ? (plotBottom - plotTop) / items.length
    : (plotRight - plotLeft) / items.length;
  const barSize = bandSize * 0.62;
  const valueScale = horizontal
    ? linearScale(domainMin, domainMax, plotLeft, plotRight)
    : linearScale(domainMin, domainMax, plotBottom, plotTop);
  const zeroPos = valueScale(zeroValue);
  const geometry = items.map(function (item, index) {
    const valuePos = valueScale(item.value);
    if (horizontal) {
      const y = plotTop + bandSize * index + (bandSize - barSize) / 2;
      const x = Math.min(valuePos, zeroPos);
      const width = Math.abs(zeroPos - valuePos);
      return {
        label: item.label,
        value: item.value,
        color: item.color,
        x: x,
        y: y,
        width: width,
        height: barSize,
        centerX: x + width,
        centerY: y + barSize / 2,
        tipLeft: Math.max(x + width, zeroPos),
        tipTop: y,
      };
    }
    const x = plotLeft + bandSize * index + (bandSize - barSize) / 2;
    const y = Math.min(valuePos, zeroPos);
    const height = Math.abs(zeroPos - valuePos);
    return {
      label: item.label,
      value: item.value,
      color: item.color,
      x: x,
      y: y,
      width: barSize,
      height: height,
      centerX: x + barSize / 2,
      centerY: y + height / 2,
      tipLeft: x + barSize / 2,
      tipTop: y,
    };
  });
  const active = hoverIndex !== null ? geometry[hoverIndex] : null;

  return (
    <div {...rest} ref={rootRef} className={classes} style={style}>
      <div className="wui-bar-chart__plot">
        <svg
          className="wui-bar-chart__svg"
          viewBox={"0 0 " + w + " " + h}
          width={w}
          height={h}
          role="group"
          aria-label={resolvedAria}
        >
          {showGrid && tickValues.map(function (value, index) {
            if (horizontal) {
              const x = valueScale(value);
              return (
                <g key={"grid-" + index}>
                  <line className="wui-bar-chart__grid" x1={x} x2={x} y1={plotTop} y2={plotBottom} />
                  <text className="wui-bar-chart__axis-label" x={x} y={plotBottom + 18} textAnchor="middle">{format(value)}</text>
                </g>
              );
            }
            const y = valueScale(value);
            return (
              <g key={"grid-" + index}>
                <line className="wui-bar-chart__grid" x1={plotLeft} x2={plotRight} y1={y} y2={y} />
                <text className="wui-bar-chart__axis-label" x={plotLeft - 8} y={y} textAnchor="end" dominantBaseline="middle">{format(value)}</text>
              </g>
            );
          })}
          {horizontal ? (
            <line className="wui-bar-chart__axis" x1={plotLeft} x2={plotLeft} y1={plotTop} y2={plotBottom} />
          ) : (
            <line className="wui-bar-chart__axis" x1={plotLeft} x2={plotRight} y1={plotBottom} y2={plotBottom} />
          )}
          {geometry.map(function (item, index) {
            const dim = hoverIndex !== null && hoverIndex !== index;
            return (
              <g key={"item-" + index}>
                <rect
                  className={"wui-bar-chart__bar" + (dim ? " wui-bar-chart__bar--dim" : "")}
                  x={item.x}
                  y={item.y}
                  width={item.width}
                  height={item.height}
                  fill={item.color}
                  role="img"
                  aria-label={item.label + "：" + format(item.value)}
                  tabIndex={0}
                  onPointerEnter={function () { setHoverIndex(index); }}
                  onPointerLeave={function () { setHoverIndex(null); }}
                  onFocus={function () { setHoverIndex(index); }}
                  onBlur={function () { setHoverIndex(null); }}
                />
                {horizontal ? (
                  <text className="wui-bar-chart__axis-label" x={plotLeft - 8} y={item.centerY} textAnchor="end" dominantBaseline="middle">{item.label}</text>
                ) : (
                  <text className="wui-bar-chart__axis-label" x={item.centerX} y={plotBottom + 18} textAnchor="middle">{item.label}</text>
                )}
              </g>
            );
          })}
        </svg>
        {showTooltip && active && (
          <div
            className={"wui-bar-chart__tooltip" + (horizontal ? " wui-bar-chart__tooltip--horizontal" : "")}
            role="status"
            style={{ left: (active.tipLeft / w) * 100 + "%", top: (active.tipTop / h) * 100 + "%" }}
          >
            <span className="wui-bar-chart__tooltip-label">{active.label}</span>
            <strong className="wui-bar-chart__tooltip-value">{format(active.value)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default BarChart;
