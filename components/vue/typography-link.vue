<template>
  <a v-bind="$attrs" :class="['wui-typography-link', className]" :href="href" :target="target" :rel="rel" :style="style">
    <slot />
  </a>
</template>
<script setup>
import { computed } from "vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  href: String,
  target: String,
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const rel = computed(() => (props.target === "_blank" ? "noopener noreferrer" : undefined));
</script>
