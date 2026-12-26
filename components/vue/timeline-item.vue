<script setup>
import "../css/timeline.css";

defineOptions({ inheritAttrs: false });

defineProps({
  color: { type: String, default: "blue" },
  label: { type: String, default: "" },
  className: { type: String, default: "" },
});
</script>

<template>
  <div
    v-bind="$attrs"
    :class="['wui-timeline__item', 'wui-timeline__item--' + color, className]"
    role="listitem"
  >
    <div class="wui-timeline__dot" aria-hidden="true" />
    <div class="wui-timeline__content">
      <div v-if="label" class="wui-timeline__label">{{ label }}</div>
      <div class="wui-timeline__body"><slot /></div>
    </div>
  </div>
</template>
