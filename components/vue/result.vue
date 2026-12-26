<template>
  <div v-bind="$attrs" :class="['wui-result', className]" :style="style" role="status" aria-live="polite">
    <div :class="`wui-result__icon wui-result__icon--${status}`" aria-hidden="true">
      <slot name="icon">
        <component :is="icon" v-if="isVNode(icon)" />
        <template v-else>{{ icon ?? STATUS_ICONS[status] ?? STATUS_ICONS.info }}</template>
      </slot>
    </div>
    <div v-if="title || $slots.title" class="wui-result__title">
      <slot name="title">
        <component :is="title" v-if="isVNode(title)" />
        <template v-else>{{ title }}</template>
      </slot>
    </div>
    <div v-if="subTitle || $slots['sub-title']" class="wui-result__subtitle">
      <slot name="sub-title">
        <component :is="subTitle" v-if="isVNode(subTitle)" />
        <template v-else>{{ subTitle }}</template>
      </slot>
    </div>
    <div v-if="extra || $slots.extra" class="wui-result__extra">
      <slot name="extra">
        <component :is="extra" v-if="isVNode(extra)" />
        <template v-else>{{ extra }}</template>
      </slot>
    </div>
  </div>
</template>
<script setup>
import { isVNode } from "vue";
import "../css/result.css";

defineOptions({ inheritAttrs: false });

defineProps({
  status: { type: String, default: "info" },
  title: [String, Object],
  subTitle: [String, Object],
  extra: [String, Object],
  icon: [String, Object],
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const STATUS_ICONS = {
  success: "✓",
  error: "✗",
  info: "ℹ",
  warning: "⚠",
  404: "404",
  403: "403",
  500: "500",
};
</script>
