<script setup>
import "../css/button.css";

defineProps({
  variant: { type: String, default: "solid", validator: (v) => ["solid", "outline"].includes(v) },
  disabled: Boolean,
  ariaLabel: String,
});
</script>

<template>
  <button class="wui-btn" :class="'wui-btn--' + (variant ?? 'solid')" :disabled="disabled" :aria-label="ariaLabel">
    <slot />
  </button>
</template>
