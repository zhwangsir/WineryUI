<script setup>
import { computed } from "vue";
import "../css/progress.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  label: String,
  showValue: Boolean,
});

const pct = computed(() => Math.max(0, Math.min(100, (props.value / props.max) * 100)));
</script>

<template>
  <div
    class="wui-progress"
    role="progressbar"
    :aria-valuenow="value"
    :aria-valuemin="0"
    :aria-valuemax="max"
    :aria-label="label"
    v-bind="$attrs"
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
