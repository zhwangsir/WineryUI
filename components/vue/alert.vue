<script setup>
import { computed } from "vue";
import "../css/alert.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  variant: { type: String, default: "info" },
  title: String,
  description: String,
  closable: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
const emit = defineEmits(["close"]);

const normalizedVariant = computed(() => (props.variant === "error" ? "danger" : props.variant));
const alertClass = computed(() => [
  "wui-alert",
  normalizedVariant.value && normalizedVariant.value !== "info"
    ? "wui-alert--" + normalizedVariant.value
    : "",
  props.closable ? "wui-alert--dismissible" : "",
  props.className,
]);
</script>

<template>
  <div
    v-bind="$attrs"
    :class="alertClass"
    :role="normalizedVariant === 'danger' ? 'alert' : 'status'"
  >
    <div class="wui-alert__body">
      <div v-if="title" class="wui-alert__title">{{ title }}</div>
      <div v-if="description || $slots.default" class="wui-alert__desc">
        <slot>{{ description }}</slot>
      </div>
    </div>
    <button
      v-if="closable"
      type="button"
      class="wui-alert__close"
      @click="emit('close', $event)"
      aria-label="关闭"
    >
      ×
    </button>
  </div>
</template>
