<script setup>
import "../css/button.css";

defineOptions({ inheritAttrs: false });
const props = defineProps({
  variant: { type: String, default: "solid", validator: (v) => ["solid", "outline"].includes(v) },
  type: { type: String, default: "button" },
  disabled: Boolean,
  ariaLabel: String,
});
const emit = defineEmits(["click"]);
function handleClick(event) {
  if (!props.disabled) emit("click", event);
}
</script>

<template>
  <button
    v-bind="$attrs"
    class="wui-btn"
    :class="'wui-btn--' + (variant ?? 'solid')"
    :type="type"
    :disabled="disabled"
    :aria-disabled="disabled || undefined"
    :aria-label="ariaLabel"
    @click="handleClick"
  >
    <slot />
  </button>
</template>
