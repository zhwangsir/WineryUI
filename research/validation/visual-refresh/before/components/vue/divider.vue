<script setup>
import "../css/divider.css";

defineProps({ spacing: { type: Boolean, default: true } });
</script>

<template>
  <hr class="wui-divider" :class="{ 'wui-divider--spaced': spacing }" />
</template>
