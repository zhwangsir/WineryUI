<script setup>
import "../css/link.css";

defineProps({ accent: Boolean });
</script>

<template>
  <a class="wui-link" :class="{ 'wui-link--accent': accent }">
    <slot />
  </a>
</template>
