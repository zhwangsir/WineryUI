<script setup>
import { computed } from "vue";
import "../css/divider.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({ spacing: { type: [Boolean, String], default: true } });

const spacingClasses = computed(() => {
  if (props.spacing === false || props.spacing === "none") return [];
  if (props.spacing === "small") return ["wui-divider--spaced", "wui-divider--spaced-small"];
  if (props.spacing === "large") return ["wui-divider--spaced", "wui-divider--spaced-large"];
  return ["wui-divider--spaced"];
});
</script>

<template>
  <hr v-bind="$attrs" class="wui-divider" :class="spacingClasses" />
</template>
