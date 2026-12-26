<template>
  <div v-bind="$attrs" ref="rootRef" :class="classes" :style="style">
    <div v-if="!hasData" class="wui-line-chart__empty" role="status">{{ emptyText }}</div>
    <template v-else>
      <div class="wui-line-chart__plot">
        <svg
          ref="svgRef"
          class="wui-line-chart__svg"
          :viewBox="viewBox"
          :width="w"
          :height="h"
          role="img"
          :aria-label="resolvedAria"
          :tabindex="showTooltip ? 0 : undefined"
          @pointermove="handlePointerMove"
          @pointerleave="clearHover"
          @keydown="handleKeyDown"
          @blur="clearHover"
        >
          <g v-if="showGrid">
            <g v-for="(tick, index) in tickItems" :key="'grid-' + index">
              <line class="wui-line-chart__grid" :x1="plotLeft" :x2="plotRight" :y1="tick.y" :y2="tick.y" />
              <text class="wui-line-chart__axis-label" :x="plotLeft - 8" :y="tick.y" text-anchor="end" dominant-baseline="middle">{{ tick.text }}</text>
            </g>
          </g>
          <line class="wui-line-chart__axis" :x1="plotLeft" :x2="plotRight" :y1="plotBottom" :y2="plotBottom" />
          <g v-for="(item, index) in geometry" :key="'series-' + index">
            <path v-if="item.areaPath" class="wui-line-chart__area" :d="item.areaPath" :fill="item.color" />
            <path v-if="item.linePath" class="wui-line-chart__line" :d="item.linePath" :stroke="item.color" />
            <template v-if="showPoints || pointCount === 1">
              <template v-for="(point, i) in item.points" :key="'point-' + i">
                <circle v-if="point" class="wui-line-chart__point" :cx="point.x" :cy="point.y" r="3" :fill="item.color" />
              </template>
            </template>
          </g>
          <text
            v-for="item in xLabels"
            :key="'x-' + item.index"
            class="wui-line-chart__axis-label"
            :x="item.x"
            :y="plotBottom + 18"
            :text-anchor="item.anchor"
          >{{ item.text }}</text>
          <g v-if="showTooltip && hover">
            <line class="wui-line-chart__crosshair" :x1="hover.x" :x2="hover.x" :y1="plotTop" :y2="plotBottom" />
            <template v-for="(item, index) in hover.points" :key="'hover-' + index">
              <circle v-if="item" class="wui-line-chart__point" :cx="item.x" :cy="item.y" r="4" :fill="geometry[index].color" />
            </template>
          </g>
        </svg>
        <div
          v-if="showTooltip && hover"
          class="wui-line-chart__tooltip"
          :class="{ 'wui-line-chart__tooltip--end': tooltipAtEnd }"
          role="status"
          :style="tooltipStyle"
        >
          <div class="wui-line-chart__tooltip-title">{{ hover.title }}</div>
          <ul class="wui-line-chart__tooltip-list">
            <li v-for="row in hover.rows" :key="row.key">
              <span class="wui-line-chart__swatch" :style="{ background: row.color }" aria-hidden="true" />
              <span class="wui-line-chart__tooltip-name">{{ row.name }}</span>
              <strong class="wui-line-chart__tooltip-value">{{ row.text }}</strong>
            </li>
          </ul>
        </div>
      </div>
      <ul v-if="showLegend" class="wui-line-chart__legend" aria-label="图例">
        <li v-for="(item, index) in list" :key="'legend-' + index" class="wui-line-chart__legend-item">
          <span class="wui-line-chart__swatch" :style="{ background: item.color }" aria-hidden="true" />
          <span>{{ item.name }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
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

defineOptions({ inheritAttrs: false });

const props = defineProps({
  series: { type: Array, default: () => [] },
  labels: { type: Array, default: () => [] },
  width: { type: Number, default: 480 },
  height: { type: Number, default: 240 },
  showGrid: { type: Boolean, default: true },
  showLegend: { type: Boolean, default: true },
  showTooltip: { type: Boolean, default: true },
  showPoints: { type: Boolean, default: false },
  area: { type: Boolean, default: false },
  smooth: { type: Boolean, default: false },
  yMin: { type: Number, default: undefined },
  yMax: { type: Number, default: undefined },
  yTicks: { type: Number, default: 4 },
  formatValue: { type: Function, default: undefined },
  emptyText: { type: String, default: "暂无数据" },
  ariaLabel: { type: String, default: "" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const PAD_LEFT = 44;
const PAD_RIGHT = 16;
const PAD_TOP = 16;
const PAD_BOTTOM = 28;
const svgRef = ref(null);
const rootRef = ref(null);
const hoverIndex = ref(null);
const fitWidth = ref(0);

const toSize = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const baseW = computed(() => toSize(props.width, 480));
const baseH = computed(() => toSize(props.height, 240));
const fitted = computed(() => fitWidth.value > 0 && fitWidth.value < baseW.value);
const w = computed(() => (fitted.value ? fitWidth.value : baseW.value));
const h = computed(() => {
  if (fitted.value) {
    return (baseH.value * fitWidth.value) / baseW.value;
  }
  return baseH.value;
});
const syncWidth = () => {
  const node = rootRef.value;
  if (!node || typeof node.getBoundingClientRect !== "function") return;
  const rect = node.getBoundingClientRect();
  const next = rect && rect.width ? rect.width : 0;
  if (Math.abs(fitWidth.value - next) > 0.5) fitWidth.value = next;
};
let widthObserver = null;
onMounted(() => {
  syncWidth();
  if (typeof ResizeObserver === "function" && rootRef.value) {
    widthObserver = new ResizeObserver(syncWidth);
    widthObserver.observe(rootRef.value);
  } else if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("resize", syncWidth);
  }
});
onBeforeUnmount(() => {
  if (widthObserver) widthObserver.disconnect();
  else if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
    window.removeEventListener("resize", syncWidth);
  }
});
const plotLeft = computed(() => PAD_LEFT);
const plotRight = computed(() => w.value - PAD_RIGHT);
const plotTop = computed(() => PAD_TOP);
const plotBottom = computed(() => h.value - PAD_BOTTOM);
const viewBox = computed(() => "0 0 " + w.value + " " + h.value);
const format = computed(() => (typeof props.formatValue === "function" ? props.formatValue : formatDefault));
const list = computed(() =>
  (Array.isArray(props.series) ? props.series : []).map((item, index) => {
    const raw = item && Array.isArray(item.data) ? item.data : [];
    return {
      name: item && item.name != null && String(item.name) !== "" ? String(item.name) : "系列 " + (index + 1),
      color: (item && item.color) || CHART_PALETTE[index % CHART_PALETTE.length],
      data: raw.map((value) => (isFiniteNumber(value) ? value : null)),
    };
  })
);
const labelList = computed(() => (Array.isArray(props.labels) ? props.labels : []).map((label) => (label == null ? "" : String(label))));
const pointCount = computed(() => {
  let maxLength = labelList.value.length;
  list.value.forEach((item) => { if (item.data.length > maxLength) maxLength = item.data.length; });
  return Math.max(0, maxLength);
});
const allValues = computed(() => {
  const values = [];
  list.value.forEach((item) => item.data.forEach((value) => { if (value !== null) values.push(value); }));
  return values;
});
const hasData = computed(() => list.value.length > 0 && pointCount.value > 0 && allValues.value.length > 0);
const classes = computed(() => ["wui-line-chart", props.className].filter(Boolean).join(" "));
const resolvedAria = computed(() => props.ariaLabel || "折线图：" + list.value.length + " 个系列，" + pointCount.value + " 个数据点");
const domain = computed(() => {
  const autoDomain = computeDomain(allValues.value, { includeZero: props.area, paddingRatio: 0.1 });
  const domainMin = isFiniteNumber(props.yMin) ? props.yMin : autoDomain[0];
  let domainMax = isFiniteNumber(props.yMax) ? props.yMax : autoDomain[1];
  if (domainMax <= domainMin) domainMax = domainMin + 1;
  return { min: domainMin, max: domainMax };
});
const yFor = computed(() => linearScale(domain.value.min, domain.value.max, plotBottom.value, plotTop.value));
const xFor = (index) => {
  if (pointCount.value === 1) return (plotLeft.value + plotRight.value) / 2;
  return plotLeft.value + (index / (pointCount.value - 1)) * (plotRight.value - plotLeft.value);
};
const ticks = computed(() => Math.max(1, Math.floor(Number(props.yTicks) > 0 ? Number(props.yTicks) : 4)));
const tickItems = computed(() => {
  const items = [];
  for (let i = 0; i <= ticks.value; i += 1) {
    const value = domain.value.min + ((domain.value.max - domain.value.min) * i) / ticks.value;
    items.push({ value, y: yFor.value(value), text: format.value(value) });
  }
  return items;
});
const geometry = computed(() =>
  list.value.map((item) => {
    const points = [];
    for (let i = 0; i < pointCount.value; i += 1) {
      const value = i < item.data.length ? item.data[i] : null;
      points.push(value === null ? null : { x: xFor(i), y: yFor.value(value) });
    }
    return {
      name: item.name,
      color: item.color,
      data: item.data,
      points,
      linePath: buildLinePath(points, props.smooth),
      areaPath: props.area ? buildAreaPath(points, plotBottom.value, props.smooth) : "",
    };
  })
);
const labelStep = computed(() => Math.max(1, Math.ceil(pointCount.value / 8)));
const xLabels = computed(() => {
  if (!labelList.value.length) return [];
  const items = [];
  for (let i = 0; i < pointCount.value; i += 1) {
    if (i % labelStep.value !== 0 && i !== pointCount.value - 1) continue;
    const raw = labelList.value[i];
    const anchor = pointCount.value === 1 || fitted.value ? "middle" : i === 0 ? "start" : i === pointCount.value - 1 ? "end" : "middle";
    items.push({ index: i, text: raw !== undefined && raw !== "" ? raw : String(i + 1), x: xFor(i), anchor });
  }
  return items;
});
const hover = computed(() => {
  const index = hoverIndex.value;
  if (index === null || index < 0 || index >= pointCount.value) return null;
  const points = geometry.value.map((item) => item.points[index] || null);
  const present = points.filter(Boolean);
  const top = present.length ? Math.min.apply(null, present.map((point) => point.y)) : plotTop.value;
  const titleRaw = labelList.value[index];
  const rows = [];
  geometry.value.forEach((item, sIndex) => {
    const value = item.data[index];
    if (value === null || value === undefined) return;
    rows.push({ key: "tooltip-" + sIndex, color: item.color, name: item.name, text: format.value(value) });
  });
  return {
    index,
    x: xFor(index),
    top,
    title: titleRaw !== undefined && titleRaw !== "" ? titleRaw : "第 " + (index + 1) + " 项",
    points,
    rows,
  };
});
const tooltipAtEnd = computed(() => Boolean(hover.value && pointCount.value > 1 && hover.value.index === pointCount.value - 1));
const tooltipStyle = computed(() => {
  if (!hover.value) return {};
  return {
    left: tooltipAtEnd.value ? "100%" : (hover.value.x / w.value) * 100 + "%",
    top: (hover.value.top / h.value) * 100 + "%",
  };
});

function handlePointerMove(event) {
  if (!props.showTooltip || !svgRef.value) return;
  if (typeof event.clientX !== "number" || typeof svgRef.value.getBoundingClientRect !== "function") return;
  const rect = svgRef.value.getBoundingClientRect();
  if (!rect || !rect.width) return;
  const x = ((event.clientX - rect.left) / rect.width) * w.value;
  const ratio = (x - plotLeft.value) / (plotRight.value - plotLeft.value || 1);
  hoverIndex.value = clamp(Math.round(ratio * (pointCount.value - 1)), 0, pointCount.value - 1);
}

function handleKeyDown(event) {
  if (!props.showTooltip) return;
  const key = event.key;
  if (key === "Escape") { hoverIndex.value = null; return; }
  if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") return;
  event.preventDefault();
  const start = hoverIndex.value === null ? 0 : hoverIndex.value;
  if (key === "Home") hoverIndex.value = 0;
  else if (key === "End") hoverIndex.value = pointCount.value - 1;
  else if (key === "ArrowLeft") hoverIndex.value = clamp(start - 1, 0, pointCount.value - 1);
  else hoverIndex.value = clamp(start + 1, 0, pointCount.value - 1);
}

function clearHover() {
  if (props.showTooltip) hoverIndex.value = null;
}
</script>
