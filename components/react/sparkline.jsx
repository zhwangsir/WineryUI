import "../css/sparkline.css";
import {
  buildAreaPath,
  buildLinePath,
  computeDomain,
  formatDefault,
  isFiniteNumber,
  linearScale,
} from "../chart-utils.js";

function toSize(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * WineryUI · Sparkline — 迷你趋势折线：无坐标轴，可带面积与平滑曲线。
 * SVG 自研，颜色默认取 --winery-accent，可通过 color 覆盖。
 */
export function Sparkline({
  data = [],
  width = 120,
  height = 32,
  strokeWidth = 2,
  area = false,
  smooth = false,
  color,
  ariaLabel,
  className,
  style,
  ...rest
}) {
  const w = toSize(width, 120);
  const h = toSize(height, 32);
  const stroke = toSize(strokeWidth, 2);
  const pad = Math.max(stroke, 1);
  const values = Array.isArray(data) ? data : [];
  const finite = values.map(function (value) { return isFiniteNumber(value) ? value : null; });
  const valid = finite.filter(function (value) { return value !== null; });
  const count = finite.length;
  const classes = ["wui-sparkline", valid.length ? "" : "wui-sparkline--empty", className].filter(Boolean).join(" ");
  const mergedStyle = Object.assign({}, color ? { color: color } : null, style);

  if (!valid.length) {
    return (
      <div {...rest} className={classes} style={mergedStyle} role="img" aria-label={ariaLabel || "迷你趋势图：暂无数据"}>
        <span className="wui-sparkline__empty" aria-hidden="true">—</span>
      </div>
    );
  }

  const domain = computeDomain(valid, { paddingRatio: 0.08 });
  const min = Math.min.apply(null, valid);
  const max = Math.max.apply(null, valid);
  const yRaw = linearScale(domain[0], domain[1], h - pad, pad);
  const yFor = function (value) { return min === max ? h / 2 : yRaw(value); };
  const xFor = function (index) {
    if (count === 1) return w / 2;
    return pad + (index / (count - 1)) * (w - pad * 2);
  };
  const points = finite.map(function (value, index) {
    return value === null ? null : { x: xFor(index), y: yFor(value) };
  });
  const linePath = buildLinePath(points, smooth);
  const areaPath = area ? buildAreaPath(points, h - pad, smooth) : "";
  let lastPoint = null;
  for (let i = points.length - 1; i >= 0; i -= 1) {
    if (points[i]) { lastPoint = points[i]; break; }
  }
  const label = ariaLabel || ("迷你趋势图：" + count + " 个数据点，" + formatDefault(min) + " 至 " + formatDefault(max));

  return (
    <div {...rest} className={classes} style={mergedStyle} role="img" aria-label={label}>
      <svg
        className="wui-sparkline__svg"
        viewBox={"0 0 " + w + " " + h}
        width={w}
        height={h}
        aria-hidden="true"
        focusable="false"
      >
        {area && areaPath && <path className="wui-sparkline__area" d={areaPath} />}
        {linePath && <path className="wui-sparkline__line" d={linePath} strokeWidth={stroke} />}
        {lastPoint && <circle className="wui-sparkline__dot" cx={lastPoint.x} cy={lastPoint.y} r={stroke} strokeWidth={stroke} />}
      </svg>
    </div>
  );
}

export default Sparkline;
