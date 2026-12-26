<template>
  <div
    v-bind="$attrs"
    :class="['wui-statistic', loading && 'wui-statistic--loading', className]"
    :style="style"
    :aria-busy="loading || undefined"
  >
    <div v-if="hasContent(title) || $slots.title" class="wui-statistic__title">
      <slot name="title">
        <component :is="title" v-if="isVNode(title)" />
        <template v-else>{{ title }}</template>
      </slot>
    </div>
    <div class="wui-statistic__content">
      <span v-if="hasContent(prefix) || $slots.prefix" class="wui-statistic__prefix">
        <slot name="prefix">
          <component :is="prefix" v-if="isVNode(prefix)" />
          <template v-else>{{ prefix }}</template>
        </slot>
      </span>
      <span class="wui-statistic__value" :style="valueStyle">{{ displayValue }}</span>
      <span v-if="hasContent(suffix) || $slots.suffix" class="wui-statistic__suffix">
        <slot name="suffix">
          <component :is="suffix" v-if="isVNode(suffix)" />
          <template v-else>{{ suffix }}</template>
        </slot>
      </span>
    </div>
  </div>
</template>
<script setup>
import { computed, isVNode } from "vue";
import "../css/statistic.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  title: [String, Number, Object],
  value: [Number, String],
  precision: Number,
  prefix: [String, Number, Object],
  suffix: [String, Number, Object],
  valueStyle: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
  formatter: Function,
  groupSeparator: { type: String, default: "," },
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

// 与 antd 一致：precision 未定义时保留原始小数（不四舍五入成整数）；
// 提供 formatter 时不再预处理，formatter 收到原始值（antd es/statistic/Number.js 同款语义）。
function hasContent(value) {
  return value !== undefined && value !== null && value !== false && value !== "";
}

const formattedValue = computed(() => {
  const value = props.value;
  if (value === null || value === undefined || value === "") return "";
  if (typeof value !== "number") return String(value);
  let str = String(value);
  if (props.precision !== undefined && props.precision !== null) {
    const digits = Number.isFinite(Number(props.precision))
      ? Math.min(20, Math.max(0, Math.trunc(Number(props.precision))))
      : 0;
    str = value.toFixed(digits);
  }
  if (props.groupSeparator) {
    const [int, dec] = str.split(".");
    const withSep = int.replace(/\B(?=(\d{3})+(?!\d))/g, props.groupSeparator);
    str = dec ? `${withSep}.${dec}` : withSep;
  }
  return str;
});

const displayValue = computed(() =>
  props.formatter ? props.formatter(props.value) : formattedValue.value
);
</script>
