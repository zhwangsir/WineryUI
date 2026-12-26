<template>
  <component
    v-bind="$attrs"
    :is="`h${safeLevel}`"
    :class="['wui-typography-title', `wui-typography-title--${safeLevel}`, type && `wui-typography-title--${type}`, className]"
    :style="style"
  >
    <slot />
  </component>
</template>
<script setup>
import { computed } from "vue";
import "../css/typography.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  level: { type: Number, default: 1 },
  type: String,
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const safeLevel = computed(() => {
  const numeric = Number(props.level);
  return Number.isFinite(numeric) ? Math.min(5, Math.max(1, Math.trunc(numeric))) : 1;
});
</script>
