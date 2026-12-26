<script setup>
import "../css/section-label.css";

defineProps({
  size: { type: String, default: "default" },
  tone: { type: String, default: undefined },
  className: { type: String, default: "" },
});
</script>

<template>
  <span
    :class="[
      'wui-section-label',
      size !== 'default' && `wui-section-label--${size}`,
      tone && `wui-section-label--${tone}`,
      className,
    ]"
  >
    <slot />
  </span>
</template>
