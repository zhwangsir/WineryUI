<script setup>
import "../css/empty.css";

defineOptions({ inheritAttrs: false });

defineProps({
  description: String,
});
</script>

<template>
  <div class="wui-empty" role="status" aria-live="polite" v-bind="$attrs">
    <span class="wui-empty__icon" aria-hidden="true"></span>
    <span v-if="description" class="wui-empty__desc">{{ description }}</span>
    <div v-if="$slots.default" class="wui-empty__action"><slot /></div>
  </div>
</template>
