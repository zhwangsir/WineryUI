<script setup>
import "../css/pull-quote.css";

defineProps({ cite: String });
</script>

<template>
  <blockquote class="wui-pull-quote">
    <span class="wui-pull-quote__mark" aria-hidden="true">&ldquo;</span>
    <p class="wui-pull-quote__body"><slot /></p>
    <footer v-if="cite" class="wui-pull-quote__cite">&mdash; {{ cite }}</footer>
  </blockquote>
</template>
