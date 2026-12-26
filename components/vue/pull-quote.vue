<script setup>
import "../css/pull-quote.css";

defineProps({
  cite: String,
  size: { type: String, default: "default" },
  bordered: Boolean,
  centered: Boolean,
  className: { type: String, default: "" },
});
</script>

<template>
  <blockquote
    :class="[
      'wui-pull-quote',
      size !== 'default' && `wui-pull-quote--${size}`,
      bordered && 'wui-pull-quote--bordered',
      centered && 'wui-pull-quote--centered',
      className,
    ]"
  >
    <span class="wui-pull-quote__mark" aria-hidden="true">&ldquo;</span>
    <p class="wui-pull-quote__body"><slot /></p>
    <footer v-if="cite" class="wui-pull-quote__cite">&mdash; {{ cite }}</footer>
  </blockquote>
</template>
