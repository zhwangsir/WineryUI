<template>
  <main v-bind="$attrs" :class="['wui-layout__content', className]" :style="style">
    <slot />
  </main>
</template>
<script setup>
defineOptions({ inheritAttrs: false, name: "LayoutContent" });
defineProps({ className: { type: String, default: "" }, style: { type: Object, default: () => ({}) } });
</script>
