<template>
  <div
    v-bind="$attrs"
    :class="classes"
    :style="mergedStyle"
    role="img"
    :aria-label="label"
  >
    <span v-if="!valid.length" class="wui-sparkline__empty" aria-hidden="true">—</span>
    <svg
      v-else
      class="wui-sparkline__svg"
      :viewBox="viewBox"
      :width="w"
      :height="h"
      aria-hidden="true"
      focusable="false"
    >
      <path v-if="areaPath" class="wui-sparkline__area" :d="areaPath" />
      <path v-if="linePath" class="wui-sparkline__line" :d="linePath" :stroke-width="stroke" />
      <circle
        v-if="lastPoint"
        class="wui-sparkline__dot"
        :cx="lastPoint.x"
        :cy="lastPoint.y"
        :r="stroke"
        :stroke-width="stroke"
      />
    </svg>
  </div>
</template>
<script setup>
import { computed } from "vue";
import "../css/sparkline.css";
import {
  buildAreaPath,
  buildLinePath,
  computeDomain,
  formatDefault,
  isFiniteNumber,
  linearScale,
} from "../chart-utils.js";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  data: { type: Array, default: () => [] },
  width: { type: Number, default: 120 },
  height: { type: Number, default: 32 },
  strokeWidth: { type: Number, default: 2 },
  area: { type: Boolean, default: false },
  smooth: { type: Boolean, default: false },
  color: { type: String, default: "" },
  ariaLabel: { type: String, default: "" },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

function toSize(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const w = computed(() => toSize(props.width, 120));
const h = computed(() => toSize(props.height, 32));
const stroke = computed(() => toSize(props.strokeWidth, 2));
const viewBox = computed(() => "0 0 " + w.value + " " + h.value);
const finite = computed(() => (Array.isArray(props.data) ? props.data : []).map((value) => (isFiniteNumber(value) ? value : null)));
const valid = computed(() => finite.value.filter((value) => value !== null));
const classes = computed(() => ["wui-sparkline", valid.value.length ? "" : "wui-sparkline--empty", props.className].filter(Boolean).join(" "));
const mergedStyle = computed(() => Object.assign({}, props.color ? { color: props.color } : null, props.style));
const points = computed(() => {
  const pad = Math.max(stroke.value, 1);
  const count = finite.value.length;
  if (!valid.value.length) return [];
  const min = Math.min.apply(null, valid.value);
  const max = Math.max.apply(null, valid.value);
  const domain = computeDomain(valid.value, { paddingRatio: 0.08 });
  const yRaw = linearScale(domain[0], domain[1], h.value - pad, pad);
  const yFor = (value) => (min === max ? h.value / 2 : yRaw(value));
  const xFor = (index) => (count === 1 ? w.value / 2 : pad + (index / (count - 1)) * (w.value - pad * 2));
  return finite.value.map((value, index) => (value === null ? null : { x: xFor(index), y: yFor(value) }));
});
const linePath = computed(() => buildLinePath(points.value, props.smooth));
const areaPath = computed(() => {
  if (!props.area) return "";
  const pad = Math.max(stroke.value, 1);
  return buildAreaPath(points.value, h.value - pad, props.smooth);
});
const lastPoint = computed(() => {
  for (let i = points.value.length - 1; i >= 0; i -= 1) {
    if (points.value[i]) return points.value[i];
  }
  return null;
});
const label = computed(() => {
  if (props.ariaLabel) return props.ariaLabel;
  if (!valid.value.length) return "迷你趋势图：暂无数据";
  const min = Math.min.apply(null, valid.value);
  const max = Math.max.apply(null, valid.value);
  return "迷你趋势图：" + finite.value.length + " 个数据点，" + formatDefault(min) + " 至 " + formatDefault(max);
});
</script>
