<script setup>
import "../css/skeleton.css";

defineOptions({ inheritAttrs: false });

defineProps({
  variant: { type: String, default: "text" },
  width: [String, Number],
  height: [String, Number],
});
</script>

<template>
  <span
    :class="['wui-skeleton', 'wui-skeleton--' + variant]"
    :style="{ width, height }"
    aria-hidden="true"
    v-bind="$attrs"
  ></span>
</template>
