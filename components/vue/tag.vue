<script setup>
import "../css/tag.css";

defineOptions({ inheritAttrs: false });

defineProps({
  color: { type: String, default: "default" },
  closable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: "medium" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["close"]);

function handleClose(event) {
  if (event.currentTarget?.disabled) return;
  emit("close", event);
}
</script>

<template>
  <span
    v-bind="$attrs"
    :class="[
      'wui-tag',
      'wui-tag--' + color,
      'wui-tag--' + size,
      disabled ? 'wui-tag--disabled' : '',
      className,
    ]"
    :aria-disabled="disabled || undefined"
  >
    <slot />
    <button
      v-if="closable"
      type="button"
      class="wui-tag__close"
      :disabled="disabled"
      @click="handleClose"
      aria-label="关闭标签"
    >
      ×
    </button>
  </span>
</template>
