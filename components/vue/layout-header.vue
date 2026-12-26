<template>
  <header v-bind="$attrs" :class="['wui-layout__header', className]" :style="style">
    <slot />
  </header>
</template>
<script setup>
defineOptions({ inheritAttrs: false, name: "LayoutHeader" });
defineProps({ className: { type: String, default: "" }, style: { type: Object, default: () => ({}) } });
</script>
