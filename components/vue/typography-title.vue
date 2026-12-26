<template>
  <component
    v-bind="$attrs"
    :is="`h${level}`"
    :class="['wui-typography-title', `wui-typography-title--${level}`, type && `wui-typography-title--${type}`, className]"
    :style="style"
  >
    <slot />
  </component>
</template>
<script setup>
defineOptions({ inheritAttrs: false });

defineProps({
  level: { type: Number, default: 1 },
  type: String,
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});
</script>
