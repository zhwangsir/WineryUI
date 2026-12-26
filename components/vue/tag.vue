<script setup>
import "../css/tag.css";

defineOptions({ inheritAttrs: false });

defineProps({
  color: { type: String, default: "default" },
  closable: { type: Boolean, default: false },
  size: { type: String, default: "medium" },
  className: { type: String, default: "" },
});
const emit = defineEmits(["close"]);
</script>

<template>
  <span
    v-bind="$attrs"
    :class="['wui-tag', 'wui-tag--' + color, 'wui-tag--' + size, className]"
  >
    <slot />
    <button
      v-if="closable"
      type="button"
      class="wui-tag__close"
      @click="emit('close', $event)"
      aria-label="关闭标签"
    >
      ×
    </button>
  </span>
</template>
