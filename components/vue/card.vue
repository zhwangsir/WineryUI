<script setup>
import "../css/card.css";

defineOptions({ inheritAttrs: false });

defineProps({
  title: { type: String, default: "" },
  description: { type: String, default: "" },
  bordered: { type: Boolean, default: true },
  hoverable: { type: Boolean, default: false },
  className: { type: String, default: "" },
});
</script>

<template>
  <div
    v-bind="$attrs"
    :class="[
      'wui-card',
      bordered ? 'wui-card--bordered' : '',
      hoverable ? 'wui-card--hoverable' : '',
      className
    ]"
  >
    <div v-if="title || description" class="wui-card__header">
      <div v-if="title" class="wui-card__title">{{ title }}</div>
      <div v-if="description" class="wui-card__description">{{ description }}</div>
    </div>
    <div class="wui-card__body"><slot /></div>
    <div v-if="$slots.meta" class="wui-card__meta"><slot name="meta" /></div>
  </div>
</template>
