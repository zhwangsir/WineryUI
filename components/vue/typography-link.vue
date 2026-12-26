<template>
  <a v-bind="$attrs" :class="['wui-typography-link', className]" :href="href" :target="target" :rel="mergedRel" :style="style">
    <slot />
  </a>
</template>
<script setup>
import { computed } from "vue";
import "../css/typography.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  href: String,
  target: String,
  rel: String,
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const mergedRel = computed(() => {
  const tokens = [props.rel, props.target === "_blank" ? "noopener noreferrer" : ""]
    .filter(Boolean)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean);
  return [...new Set(tokens)].join(" ") || undefined;
});
</script>
