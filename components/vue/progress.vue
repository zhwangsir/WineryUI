<script setup>
import { computed, useAttrs } from "vue";
import "../css/progress.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  label: String,
  showValue: Boolean,
});

const attrs = useAttrs();
const toFiniteNumber = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};
const effectiveMax = computed(() => {
  const n = toFiniteNumber(props.max, 0);
  return n > 0 ? n : 0;
});
const ariaNow = computed(() => {
  if (effectiveMax.value <= 0) return 0;
  const n = toFiniteNumber(props.value, 0);
  return Math.min(Math.max(n, 0), effectiveMax.value);
});
const pct = computed(() => (effectiveMax.value > 0 ? (ariaNow.value / effectiveMax.value) * 100 : 0));
const resolvedLabel = computed(() => {
  const external = attrs["aria-label"];
  if (external !== undefined && external !== null && String(external) !== "") return external;
  if (props.label !== undefined && props.label !== null && String(props.label) !== "") return props.label;
  return "进度";
});
</script>

<template>
  <div
    class="wui-progress"
    v-bind="$attrs"
    role="progressbar"
    :aria-valuenow="ariaNow"
    :aria-valuemin="0"
    :aria-valuemax="effectiveMax"
    :aria-label="resolvedLabel"
  >
    <div v-if="label || showValue" class="wui-progress__meta">
      <span v-if="label" class="wui-progress__label">{{ label }}</span>
      <span v-if="showValue" class="wui-progress__value">{{ Math.round(pct) }}%</span>
    </div>
    <div class="wui-progress__track">
      <div class="wui-progress__fill" :style="{ width: pct + '%' }"></div>
    </div>
  </div>
</template>
