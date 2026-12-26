<script setup>
import "../css/timeline.css";

defineOptions({ inheritAttrs: false });

defineProps({
  className: { type: String, default: "" },
});
</script>

<template>
  <div v-bind="$attrs" :class="['wui-timeline', className]" role="list">
    <slot />
  </div>
</template>
