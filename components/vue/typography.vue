<template>
  <div v-bind="$attrs" :class="['wui-typography', className]">
    <slot />
  </div>
</template>
<script setup>
import "../css/typography.css";

defineOptions({ inheritAttrs: false });

defineProps({ className: { type: String, default: "" } });
</script>
