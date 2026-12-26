<script setup>
import "../css/badge.css";

defineProps({ accent: Boolean });
</script>

<template>
  <span class="wui-badge" :class="{ 'wui-badge--accent': accent }" role="status" aria-live="polite"><slot /></span>
</template>
