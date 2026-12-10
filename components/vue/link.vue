<script setup>
import "../css/link.css";

defineProps({ accent: Boolean, ariaLabel: String });
</script>

<template>
  <a class="wui-link" :class="{ 'wui-link--accent': accent }" :aria-label="ariaLabel">
    <slot />
  </a>
</template>
