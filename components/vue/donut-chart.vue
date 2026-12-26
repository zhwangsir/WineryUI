<template>
  <div v-bind="$attrs" :class="classes" :style="style">
    <div v-if="!segments.length" class="wui-donut-chart__empty" role="status">{{ emptyText }}</div>
    <template v-else>
      <div class="wui-donut-chart__plot">
        <svg
          class="wui-donut-chart__svg"
          :viewBox="viewBox"
          :width="s"
          :height="s"
          role="group"
          :aria-label="resolvedAria"
        >
          <path
            v-for="(segment, index) in segments"
            :key="'segment-' + index"
            :class="['wui-donut-chart__segment', hoverIndex !== null && hoverIndex !== index ? 'wui-donut-chart__segment--dim' : '']"
            :d="segment.d"
            :fill="segment.color"
            role="img"
            :aria-label="segment.label + '：' + format(segment.value) + '，' + segment.percent + '%'"
            :tabindex="0"
            @pointerenter="hoverIndex = index"
            @pointerleave="hoverIndex = null"
            @focus="hoverIndex = index"
            @blur="hoverIndex = null"
          />
          <text
            v-if="hasCenterValue"
            class="wui-donut-chart__center-value"
            :x="cx"
            :y="hasCenterLabel ? cy - s * 0.02 : cy"
            text-anchor="middle"
            dominant-baseline="middle"
          >{{ resolvedCenterValue }}</text>
          <text
            v-if="hasCenterLabel"
            class="wui-donut-chart__center-label"
            :x="cx"
            :y="cy + s * 0.12"
            text-anchor="middle"
            dominant-baseline="middle"
          >{{ centerLabel }}</text>
        </svg>
        <div
          v-if="showTooltip && active"
          class="wui-donut-chart__tooltip"
          :class="[
            'wui-donut-chart__tooltip--' + tooltipSide,
            tooltipAbove ? 'wui-donut-chart__tooltip--above' : 'wui-donut-chart__tooltip--below',
          ]"
          role="status"
          :style="tooltipStyle"
        >
          <span class="wui-donut-chart__tooltip-label">{{ active.label }}</span>
          <strong class="wui-donut-chart__tooltip-value">{{ format(active.value) + " · " + active.percent + "%" }}</strong>
        </div>
      </div>
      <ul v-if="showLegend" class="wui-donut-chart__legend" aria-label="图例">
        <li v-for="(segment, index) in segments" :key="'legend-' + index" class="wui-donut-chart__legend-item">
          <span class="wui-donut-chart__swatch" :style="{ background: segment.color }" aria-hidden="true" />
          <span class="wui-donut-chart__legend-label">{{ segment.label }}</span>
          <span class="wui-donut-chart__legend-value">{{ format(segment.value) }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>
<script setup>
import { computed, ref } from "vue";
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

defineOptions({ inheritAttrs: false });

const props = defineProps({
  data: { type: Array, default: () => [] },
  size: { type: Number, default: 180 },
  thickness: { type: Number, default: 24 },
  gap: { type: Number, default: 2 },
  showLegend: { type: Boolean, default: true },
  showTooltip: { type: Boolean, default: true },
  centerValue: { type: [String, Number], default: undefined },
  centerLabel: { type: String, default: "" },
  formatValue: { type: Function, default: undefined },
  emptyText: { type: String, default: "暂无数据" },
  ariaLabel: { type: String, default: "" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const hoverIndex = ref(null);

const toSize = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const s = computed(() => toSize(props.size, 180));
const th = computed(() => toSize(props.thickness, 24));
const gapDeg = computed(() => {
  const gapNumber = Number(props.gap);
  return clamp(Number.isFinite(gapNumber) ? gapNumber : 2, 0, 45);
});
const cx = computed(() => s.value / 2);
const cy = computed(() => s.value / 2);
const outerRadius = computed(() => s.value / 2 - 1);
const innerRadius = computed(() => Math.max(outerRadius.value * 0.2, outerRadius.value - th.value));
const viewBox = computed(() => "0 0 " + s.value + " " + s.value);
const format = computed(() => (typeof props.formatValue === "function" ? props.formatValue : formatDefault));
const items = computed(() =>
  (Array.isArray(props.data) ? props.data : [])
    .filter((item) => item && isFiniteNumber(item.value) && item.value > 0)
    .map((item, index) => ({
      label: item.label != null && String(item.label) !== "" ? String(item.label) : String(index + 1),
      value: item.value,
      color: item.color || CHART_PALETTE[index % CHART_PALETTE.length],
    }))
);
const total = computed(() => items.value.reduce((sum, item) => sum + item.value, 0));
const classes = computed(() => ["wui-donut-chart", props.className].filter(Boolean).join(" "));
const resolvedAria = computed(() => props.ariaLabel || "环形图：" + items.value.length + " 个分类，总计 " + format.value(total.value));
const segments = computed(() => {
  if (!items.value.length || total.value <= 0) return [];
  const gapAngle = items.value.length > 1 ? (gapDeg.value * Math.PI) / 180 : 0;
  const available = Math.PI * 2 - gapAngle * items.value.length;
  let cursor = 0;
  return items.value.map((item) => {
    const sweep = (item.value / total.value) * available;
    const start = cursor + gapAngle / 2;
    const end = start + sweep;
    cursor = end + gapAngle / 2;
    const mid = start + sweep / 2;
    const point = polarPoint(cx.value, cy.value, outerRadius.value * 0.72, mid);
    return {
      label: item.label,
      value: item.value,
      color: item.color,
      percent: percentOf(item.value, total.value),
      d: arcPath(cx.value, cy.value, outerRadius.value, innerRadius.value, start, end),
      tipX: point.x,
      tipY: point.y,
    };
  });
});
const resolvedCenterValue = computed(() => (props.centerValue === undefined ? format.value(total.value) : props.centerValue));
const hasCenterValue = computed(() => resolvedCenterValue.value !== null && resolvedCenterValue.value !== undefined && resolvedCenterValue.value !== "");
const hasCenterLabel = computed(() => props.centerLabel != null && props.centerLabel !== "");
const active = computed(() => (hoverIndex.value !== null ? segments.value[hoverIndex.value] : null));
const keepout = computed(() => innerRadius.value * 0.5);
const tooltipAbove = computed(() => (active.value ? active.value.tipY <= cy.value : true));
const tooltipSide = computed(() => (active.value && active.value.tipX >= cx.value ? "right" : "left"));
const tooltipStyle = computed(() => {
  if (!active.value) return {};
  const top = tooltipAbove.value ? cy.value - keepout.value : cy.value + keepout.value;
  return {
    left: tooltipSide.value === "right" ? "100%" : "0%",
    top: (top / s.value) * 100 + "%",
  };
});
</script>
