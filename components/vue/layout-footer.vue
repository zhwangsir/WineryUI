<template>
  <footer v-bind="$attrs" :class="['wui-layout__footer', className]" :style="style">
    <slot />
  </footer>
</template>
<script setup>
defineOptions({ inheritAttrs: false, name: "LayoutFooter" });
defineProps({ className: { type: String, default: "" }, style: { type: Object, default: () => ({}) } });
</script>
