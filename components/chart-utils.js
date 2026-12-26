// WineryUI · 图表共享数学与 SVG 工具（React 与 Vue 共用，纯函数，无副作用）。
export const CHART_PALETTE = [
  "var(--winery-accent)",
  "var(--winery-success)",
  "var(--winery-warning)",
  "var(--winery-danger)",
  "var(--winery-text-secondary)",
];

export function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function formatDefault(value) {
  if (!isFiniteNumber(value)) return "—";
  return String(Math.round(value * 100) / 100);
}

export function computeDomain(values, options) {
  const opts = options || {};
  const includeZero = Boolean(opts.includeZero);
  const paddingRatio = typeof opts.paddingRatio === "number" ? opts.paddingRatio : 0.1;
  const finite = (Array.isArray(values) ? values : []).filter(isFiniteNumber);
  if (finite.length === 0) return [0, 1];
  let min = Math.min.apply(null, finite);
  let max = Math.max.apply(null, finite);
  if (includeZero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  if (min === max) {
    const delta = Math.abs(min) * (paddingRatio || 0.1) || 1;
    if (includeZero && min >= 0) return [0, max + delta];
    return [min - delta, max + delta];
  }
  const pad = (max - min) * paddingRatio;
  return [min - pad, max + pad];
}

export function linearScale(domainMin, domainMax, rangeMin, rangeMax) {
  const span = domainMax - domainMin || 1;
  return function (value) {
    return rangeMin + ((value - domainMin) / span) * (rangeMax - rangeMin);
  };
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}

export function buildLinePath(points, smooth) {
  const list = Array.isArray(points) ? points : [];
  let d = "";
  let segment = [];
  const flush = function () {
    if (segment.length >= 2) {
      if (!smooth) {
        d += "M" + round(segment[0].x) + " " + round(segment[0].y);
        for (let i = 1; i < segment.length; i += 1) {
          d += "L" + round(segment[i].x) + " " + round(segment[i].y);
        }
      } else {
        d += "M" + round(segment[0].x) + " " + round(segment[0].y);
        for (let i = 1; i < segment.length; i += 1) {
          const prev = segment[i - 1];
          const cur = segment[i];
          const midX = round((prev.x + cur.x) / 2);
          d += "C" + midX + " " + round(prev.y) + " " + midX + " " + round(cur.y) + " " + round(cur.x) + " " + round(cur.y);
        }
      }
    }
    segment = [];
  };
  for (let i = 0; i < list.length; i += 1) {
    if (list[i]) segment.push(list[i]);
    else flush();
  }
  flush();
  return d;
}

export function buildAreaPath(points, baselineY, smooth) {
  const list = Array.isArray(points) ? points : [];
  let d = "";
  let segment = [];
  const flush = function () {
    if (segment.length >= 2) {
      const line = buildLinePath(segment, smooth);
      if (line) {
        const first = segment[0];
        const last = segment[segment.length - 1];
        d += line + "L" + round(last.x) + " " + round(baselineY) + "L" + round(first.x) + " " + round(baselineY) + "Z";
      }
    }
    segment = [];
  };
  for (let i = 0; i < list.length; i += 1) {
    if (list[i]) segment.push(list[i]);
    else flush();
  }
  flush();
  return d;
}

export function polarPoint(cx, cy, radius, angle) {
  return {
    x: round(cx + radius * Math.sin(angle)),
    y: round(cy - radius * Math.cos(angle)),
  };
}

export function arcPath(cx, cy, outerRadius, innerRadius, startAngle, endAngle) {
  const sweep = clamp(endAngle - startAngle, 0, Math.PI * 2 - 0.0001);
  if (sweep <= 0) return "";
  const largeArc = sweep > Math.PI ? 1 : 0;
  const oStart = polarPoint(cx, cy, outerRadius, startAngle);
  const oEnd = polarPoint(cx, cy, outerRadius, startAngle + sweep);
  const iEnd = polarPoint(cx, cy, innerRadius, startAngle + sweep);
  const iStart = polarPoint(cx, cy, innerRadius, startAngle);
  return [
    "M" + oStart.x + " " + oStart.y,
    "A" + round(outerRadius) + " " + round(outerRadius) + " 0 " + largeArc + " 1 " + oEnd.x + " " + oEnd.y,
    "L" + iEnd.x + " " + iEnd.y,
    "A" + round(innerRadius) + " " + round(innerRadius) + " 0 " + largeArc + " 0 " + iStart.x + " " + iStart.y,
    "Z",
  ].join(" ");
}

export function percentOf(value, total) {
  if (!isFiniteNumber(value) || !isFiniteNumber(total) || total <= 0) return 0;
  return Math.round((value / total) * 1000) / 10;
}
