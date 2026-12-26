import { useLayoutEffect, useRef, useState } from "react";
import "../css/line-chart.css";
import {
  CHART_PALETTE,
  buildAreaPath,
  buildLinePath,
  clamp,
  computeDomain,
  formatDefault,
  isFiniteNumber,
  linearScale,
} from "../chart-utils.js";

const PAD = { left: 44, right: 16, top: 16, bottom: 28 };

function toSize(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * WineryUI · LineChart — 多系列折线 / 面积图。
 * SVG 自研；支持图例、网格、指针与键盘提示框；不引入任何图表库。
 */
export function LineChart({
  series = [],
  labels = [],
  width = 480,
  height = 240,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  showPoints = false,
  area = false,
  smooth = false,
  yMin,
  yMax,
  yTicks = 4,
  formatValue,
  emptyText = "暂无数据",
  ariaLabel,
  className,
  style,
  ...rest
}) {
  const rootRef = useRef(null);
  const svgRef = useRef(null);
  const [hoverIndex, setHoverIndex] = useState(null);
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
  const plotLeft = PAD.left;
  const plotRight = w - PAD.right;
  const plotTop = PAD.top;
  const plotBottom = h - PAD.bottom;
  const format = typeof formatValue === "function" ? formatValue : formatDefault;
  const list = (Array.isArray(series) ? series : []).map(function (item, index) {
    const raw = item && Array.isArray(item.data) ? item.data : [];
    return {
      name: item && item.name != null && String(item.name) !== "" ? String(item.name) : "系列 " + (index + 1),
      color: (item && item.color) || CHART_PALETTE[index % CHART_PALETTE.length],
      data: raw.map(function (value) { return isFiniteNumber(value) ? value : null; }),
    };
  });
  const labelList = (Array.isArray(labels) ? labels : []).map(function (label) {
    return label == null ? "" : String(label);
  });
  let maxLength = labelList.length;
  list.forEach(function (item) { if (item.data.length > maxLength) maxLength = item.data.length; });
  const pointCount = Math.max(0, maxLength);
  const allValues = [];
  list.forEach(function (item) {
    item.data.forEach(function (value) { if (value !== null) allValues.push(value); });
  });
  const hasData = list.length > 0 && pointCount > 0 && allValues.length > 0;
  const classes = ["wui-line-chart", className].filter(Boolean).join(" ");
  const resolvedAria = ariaLabel || ("折线图：" + list.length + " 个系列，" + pointCount + " 个数据点");

  if (!hasData) {
    return (
      <div {...rest} ref={rootRef} className={classes} style={style}>
        <div className="wui-line-chart__empty" role="status">{emptyText}</div>
      </div>
    );
  }

  const autoDomain = computeDomain(allValues, { includeZero: area, paddingRatio: 0.1 });
  const domainMin = isFiniteNumber(yMin) ? yMin : autoDomain[0];
  let domainMax = isFiniteNumber(yMax) ? yMax : autoDomain[1];
  if (domainMax <= domainMin) domainMax = domainMin + 1;
  const yFor = linearScale(domainMin, domainMax, plotBottom, plotTop);
  const xFor = function (index) {
    if (pointCount === 1) return (plotLeft + plotRight) / 2;
    return plotLeft + (index / (pointCount - 1)) * (plotRight - plotLeft);
  };
  const ticks = Math.max(1, Math.floor(Number(yTicks) > 0 ? Number(yTicks) : 4));
  const tickValues = [];
  for (let i = 0; i <= ticks; i += 1) {
    tickValues.push(domainMin + ((domainMax - domainMin) * i) / ticks);
  }
  const geometry = list.map(function (item) {
    const points = [];
    for (let i = 0; i < pointCount; i += 1) {
      const value = i < item.data.length ? item.data[i] : null;
      points.push(value === null ? null : { x: xFor(i), y: yFor(value) });
    }
    return {
      name: item.name,
      color: item.color,
      data: item.data,
      points: points,
      linePath: buildLinePath(points, smooth),
      areaPath: area ? buildAreaPath(points, plotBottom, smooth) : "",
    };
  });
  const hoverX = hoverIndex !== null ? xFor(hoverIndex) : null;
  const hoverPoints = hoverIndex !== null
    ? geometry.map(function (item) { return item.points[hoverIndex] || null; }).filter(Boolean)
    : [];
  const tooltipTop = hoverPoints.length
    ? Math.min.apply(null, hoverPoints.map(function (point) { return point.y; }))
    : plotTop;
  const labelStep = Math.max(1, Math.ceil(pointCount / 8));
  const hoverTitle = hoverIndex !== null && labelList[hoverIndex] != null && labelList[hoverIndex] !== ""
    ? labelList[hoverIndex]
    : "第 " + ((hoverIndex === null ? 0 : hoverIndex) + 1) + " 项";
  const tooltipAtEnd = pointCount > 1 && hoverIndex !== null && hoverIndex === pointCount - 1;

  function handlePointerMove(event) {
    if (!showTooltip || !svgRef.current) return;
    if (typeof event.clientX !== "number" || typeof svgRef.current.getBoundingClientRect !== "function") return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const x = ((event.clientX - rect.left) / rect.width) * w;
    const ratio = (x - plotLeft) / (plotRight - plotLeft || 1);
    setHoverIndex(clamp(Math.round(ratio * (pointCount - 1)), 0, pointCount - 1));
  }

  function handleKeyDown(event) {
    if (!showTooltip) return;
    const key = event.key;
    if (key === "Escape") { setHoverIndex(null); return; }
    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") return;
    event.preventDefault();
    setHoverIndex(function (prev) {
      const start = prev === null ? 0 : prev;
      if (key === "Home") return 0;
      if (key === "End") return pointCount - 1;
      if (key === "ArrowLeft") return clamp(start - 1, 0, pointCount - 1);
      if (key === "ArrowRight") return clamp(start + 1, 0, pointCount - 1);
      return start;
    });
  }

  function clearHover() {
    if (showTooltip) setHoverIndex(null);
  }

  return (
    <div {...rest} ref={rootRef} className={classes} style={style}>
      <div className="wui-line-chart__plot">
        <svg
          ref={svgRef}
          className="wui-line-chart__svg"
          viewBox={"0 0 " + w + " " + h}
          width={w}
          height={h}
          role="img"
          aria-label={resolvedAria}
          tabIndex={showTooltip ? 0 : undefined}
          onPointerMove={handlePointerMove}
          onPointerLeave={clearHover}
          onKeyDown={handleKeyDown}
          onBlur={clearHover}
        >
          {showGrid && tickValues.map(function (value, index) {
            const y = yFor(value);
            return (
              <g key={"grid-" + index}>
                <line className="wui-line-chart__grid" x1={plotLeft} x2={plotRight} y1={y} y2={y} />
                <text className="wui-line-chart__axis-label" x={plotLeft - 8} y={y} textAnchor="end" dominantBaseline="middle">{format(value)}</text>
              </g>
            );
          })}
          <line className="wui-line-chart__axis" x1={plotLeft} x2={plotRight} y1={plotBottom} y2={plotBottom} />
          {geometry.map(function (item, index) {
            return (
              <g key={"series-" + index}>
                {item.areaPath && <path className="wui-line-chart__area" d={item.areaPath} fill={item.color} />}
                {item.linePath && <path className="wui-line-chart__line" d={item.linePath} stroke={item.color} />}
                {(showPoints || pointCount === 1) && item.points.map(function (point, i) {
                  if (!point) return null;
                  return <circle key={"point-" + i} className="wui-line-chart__point" cx={point.x} cy={point.y} r="3" fill={item.color} />;
                })}
              </g>
            );
          })}
          {labelList.length > 0 && Array.from({ length: pointCount }, function (_, i) { return i; }).map(function (i) {
            if (i % labelStep !== 0 && i !== pointCount - 1) return null;
            const text = labelList[i] !== "" ? labelList[i] : String(i + 1);
            const anchor = pointCount === 1 || fitToContainer ? "middle" : i === 0 ? "start" : i === pointCount - 1 ? "end" : "middle";
            return (
              <text key={"x-" + i} className="wui-line-chart__axis-label" x={xFor(i)} y={plotBottom + 18} textAnchor={anchor}>{text}</text>
            );
          })}
          {showTooltip && hoverIndex !== null && hoverX !== null && (
            <g>
              <line className="wui-line-chart__crosshair" x1={hoverX} x2={hoverX} y1={plotTop} y2={plotBottom} />
              {geometry.map(function (item, index) {
                const point = item.points[hoverIndex];
                if (!point) return null;
                return <circle key={"hover-" + index} className="wui-line-chart__point" cx={point.x} cy={point.y} r="4" fill={item.color} />;
              })}
            </g>
          )}
        </svg>
        {showTooltip && hoverIndex !== null && (
          <div
            className={"wui-line-chart__tooltip" + (tooltipAtEnd ? " wui-line-chart__tooltip--end" : "")}
            role="status"
            style={{ left: tooltipAtEnd ? "100%" : (hoverX / w) * 100 + "%", top: (tooltipTop / h) * 100 + "%" }}
          >
            <div className="wui-line-chart__tooltip-title">{hoverTitle}</div>
            <ul className="wui-line-chart__tooltip-list">
              {geometry.map(function (item, index) {
                const value = item.data[hoverIndex];
                if (value === null || value === undefined) return null;
                return (
                  <li key={"tooltip-" + index}>
                    <span className="wui-line-chart__swatch" style={{ background: item.color }} aria-hidden="true" />
                    <span className="wui-line-chart__tooltip-name">{item.name}</span>
                    <strong className="wui-line-chart__tooltip-value">{format(value)}</strong>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="wui-line-chart__legend" aria-label="图例">
          {list.map(function (item, index) {
            return (
              <li key={"legend-" + index} className="wui-line-chart__legend-item">
                <span className="wui-line-chart__swatch" style={{ background: item.color }} aria-hidden="true" />
                <span>{item.name}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default LineChart;
