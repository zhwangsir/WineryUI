<script setup>
import "../css/tooltip.css";

defineOptions({ inheritAttrs: false });

defineProps({
  content: String,
});
</script>

<template>
  <span class="wui-tooltip" v-bind="$attrs">
    <span class="wui-tooltip__content" role="tooltip">
      {{ content }}
      <span class="wui-tooltip__arrow" aria-hidden="true"></span>
    </span>
    <slot />
  </span>
</template>
