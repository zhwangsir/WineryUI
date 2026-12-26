<template>
  <div v-bind="$attrs" ref="rootRef" :class="classes" :style="style">
    <div v-if="!geometry.length" class="wui-bar-chart__empty" role="status">{{ emptyText }}</div>
    <div v-else class="wui-bar-chart__plot">
      <svg
        class="wui-bar-chart__svg"
        :viewBox="viewBox"
        :width="w"
        :height="h"
        role="group"
        :aria-label="resolvedAria"
      >
        <g v-if="showGrid">
          <template v-for="(tick, index) in tickItems" :key="'grid-' + index">
            <template v-if="horizontal">
              <line class="wui-bar-chart__grid" :x1="tick.pos" :x2="tick.pos" :y1="plotTop" :y2="plotBottom" />
              <text class="wui-bar-chart__axis-label" :x="tick.pos" :y="plotBottom + 18" text-anchor="middle">{{ tick.text }}</text>
            </template>
            <template v-else>
              <line class="wui-bar-chart__grid" :x1="plotLeft" :x2="plotRight" :y1="tick.pos" :y2="tick.pos" />
              <text class="wui-bar-chart__axis-label" :x="plotLeft - 8" :y="tick.pos" text-anchor="end" dominant-baseline="middle">{{ tick.text }}</text>
            </template>
          </template>
        </g>
        <line v-if="horizontal" class="wui-bar-chart__axis" :x1="plotLeft" :x2="plotLeft" :y1="plotTop" :y2="plotBottom" />
        <line v-else class="wui-bar-chart__axis" :x1="plotLeft" :x2="plotRight" :y1="plotBottom" :y2="plotBottom" />
        <g v-for="(item, index) in geometry" :key="'item-' + index">
          <rect
            :class="['wui-bar-chart__bar', hoverIndex !== null && hoverIndex !== index ? 'wui-bar-chart__bar--dim' : '']"
            :x="item.x"
            :y="item.y"
            :width="item.width"
            :height="item.height"
            :fill="item.color"
            role="img"
            :aria-label="item.label + '：' + format(item.value)"
            :tabindex="0"
            @pointerenter="hoverIndex = index"
            @pointerleave="hoverIndex = null"
            @focus="hoverIndex = index"
            @blur="hoverIndex = null"
          />
          <text v-if="horizontal" class="wui-bar-chart__axis-label" :x="plotLeft - 8" :y="item.centerY" text-anchor="end" dominant-baseline="middle">{{ item.label }}</text>
          <text v-else class="wui-bar-chart__axis-label" :x="item.centerX" :y="plotBottom + 18" text-anchor="middle">{{ item.label }}</text>
        </g>
      </svg>
      <div
        v-if="showTooltip && active"
        class="wui-bar-chart__tooltip"
        :class="{ 'wui-bar-chart__tooltip--horizontal': horizontal }"
        role="status"
        :style="tooltipStyle"
      >
        <span class="wui-bar-chart__tooltip-label">{{ active.label }}</span>
        <strong class="wui-bar-chart__tooltip-value">{{ format(active.value) }}</strong>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import "../css/bar-chart.css";
import {
  CHART_PALETTE,
  clamp,
  computeDomain,
  formatDefault,
  isFiniteNumber,
  linearScale,
} from "../chart-utils.js";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  data: { type: Array, default: () => [] },
  orientation: { type: String, default: "vertical" },
  width: { type: Number, default: 480 },
  height: { type: Number, default: 240 },
  showGrid: { type: Boolean, default: true },
  showTooltip: { type: Boolean, default: true },
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
  yTicks: { type: Number, default: 4 },
  color: { type: String, default: "" },
  formatValue: { type: Function, default: undefined },
  emptyText: { type: String, default: "暂无数据" },
  ariaLabel: { type: String, default: "" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const PAD_VERTICAL = { left: 44, right: 16, top: 16, bottom: 28 };
const PAD_HORIZONTAL = { left: 88, right: 24, top: 16, bottom: 28 };
const hoverIndex = ref(null);
const rootRef = ref(null);
const fitWidth = ref(0);

const toSize = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const baseW = computed(() => toSize(props.width, 480));
const baseH = computed(() => toSize(props.height, 240));
const w = computed(() => (fitWidth.value > 0 && fitWidth.value < baseW.value ? fitWidth.value : baseW.value));
const h = computed(() => {
  if (fitWidth.value > 0 && fitWidth.value < baseW.value) {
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
const horizontal = computed(() => props.orientation === "horizontal");
const plotLeft = computed(() => (horizontal.value ? PAD_HORIZONTAL.left : PAD_VERTICAL.left));
const plotRight = computed(() => w.value - (horizontal.value ? PAD_HORIZONTAL.right : PAD_VERTICAL.right));
const plotTop = computed(() => (horizontal.value ? PAD_HORIZONTAL.top : PAD_VERTICAL.top));
const plotBottom = computed(() => h.value - (horizontal.value ? PAD_HORIZONTAL.bottom : PAD_VERTICAL.bottom));
const viewBox = computed(() => "0 0 " + w.value + " " + h.value);
const format = computed(() => (typeof props.formatValue === "function" ? props.formatValue : formatDefault));
const items = computed(() =>
  (Array.isArray(props.data) ? props.data : [])
    .filter((item) => item && isFiniteNumber(item.value))
    .map((item, index) => ({
      label: item.label != null && String(item.label) !== "" ? String(item.label) : String(index + 1),
      value: item.value,
      color: item.color || props.color || CHART_PALETTE[0],
    }))
);
const classes = computed(() => ["wui-bar-chart", props.className].filter(Boolean).join(" "));
const resolvedAria = computed(() => props.ariaLabel || (horizontal.value ? "横向柱状图：" : "柱状图：") + items.value.length + " 个数据项");
const domain = computed(() => {
  const values = items.value.map((item) => item.value);
  const autoDomain = computeDomain(values, { includeZero: true, paddingRatio: 0.1 });
  const domainMin = isFiniteNumber(props.min) ? props.min : autoDomain[0];
  let domainMax = isFiniteNumber(props.max) ? props.max : autoDomain[1];
  if (domainMax <= domainMin) domainMax = domainMin + 1;
  return { min: domainMin, max: domainMax };
});
const zeroValue = computed(() => clamp(0, domain.value.min, domain.value.max));
const ticks = computed(() => Math.max(1, Math.floor(Number(props.yTicks) > 0 ? Number(props.yTicks) : 4)));
const valueScale = computed(() =>
  horizontal.value
    ? linearScale(domain.value.min, domain.value.max, plotLeft.value, plotRight.value)
    : linearScale(domain.value.min, domain.value.max, plotBottom.value, plotTop.value)
);
const tickItems = computed(() => {
  const itemsList = [];
  for (let i = 0; i <= ticks.value; i += 1) {
    const value = domain.value.min + ((domain.value.max - domain.value.min) * i) / ticks.value;
    itemsList.push({ value, pos: valueScale.value(value), text: format.value(value) });
  }
  return itemsList;
});
const geometry = computed(() => {
  if (!items.value.length) return [];
  const zeroPos = valueScale.value(zeroValue.value);
  const bandSize = horizontal.value
    ? (plotBottom.value - plotTop.value) / items.value.length
    : (plotRight.value - plotLeft.value) / items.value.length;
  const barSize = bandSize * 0.62;
  return items.value.map((item, index) => {
    const valuePos = valueScale.value(item.value);
    if (horizontal.value) {
      const y = plotTop.value + bandSize * index + (bandSize - barSize) / 2;
      const x = Math.min(valuePos, zeroPos);
      const width = Math.abs(zeroPos - valuePos);
      return {
        label: item.label,
        value: item.value,
        color: item.color,
        x,
        y,
        width,
        height: barSize,
        centerX: x + width,
        centerY: y + barSize / 2,
        tipLeft: Math.max(x + width, zeroPos),
        tipTop: y,
      };
    }
    const x = plotLeft.value + bandSize * index + (bandSize - barSize) / 2;
    const y = Math.min(valuePos, zeroPos);
    const height = Math.abs(zeroPos - valuePos);
    return {
      label: item.label,
      value: item.value,
      color: item.color,
      x,
      y,
      width: barSize,
      height,
      centerX: x + barSize / 2,
      centerY: y + height / 2,
      tipLeft: x + barSize / 2,
      tipTop: y,
    };
  });
});
const active = computed(() => (hoverIndex.value !== null ? geometry.value[hoverIndex.value] : null));
const tooltipStyle = computed(() => {
  if (!active.value) return {};
  return { left: (active.value.tipLeft / w.value) * 100 + "%", top: (active.value.tipTop / h.value) * 100 + "%" };
});
</script>
