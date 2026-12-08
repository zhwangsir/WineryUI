<script setup>
import "../css/alert.css";

defineOptions({ inheritAttrs: false });

defineProps({
  variant: { type: String, default: "info" },
  title: String,
  description: String,
});
</script>

<template>
  <div
    :class="['wui-alert', variant !== 'info' ? 'wui-alert--' + variant : '']"
    :role="variant === 'danger' ? 'alert' : 'status'"
  >
    <div class="wui-alert__body">
      <div v-if="title" class="wui-alert__title">{{ title }}</div>
      <div v-if="description || $slots.default" class="wui-alert__desc">
        <slot>{{ description }}</slot>
      </div>
    </div>
  </div>
</template>
