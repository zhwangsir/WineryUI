<template>
  <component v-bind="$attrs" :is="tag" :class="textClass" :style="style">
    <slot />
  </component>
</template>
<script setup>
import { computed } from "vue";
import "../css/typography.css";
defineOptions({ inheritAttrs: false });

const props = defineProps({
  type: String,
  disabled: Boolean,
  mark: Boolean,
  code: Boolean,
  underline: Boolean,
  delete: Boolean,
  strong: Boolean,
  className: { type: String, default: "" },
  style: { type: Object, default: () => ({}) },
});

const tag = computed(() => {
  if (props.code) return "code";
  if (props.mark) return "mark";
  if (props.underline) return "u";
  if (props.delete) return "del";
  if (props.strong) return "strong";
  return "span";
});

const textClass = computed(() =>
  [
    "wui-typography-text",
    props.type && `wui-typography-text--${props.type}`,
    props.disabled && "wui-typography-text--disabled",
    props.mark && "wui-typography-text--mark",
    props.code && "wui-typography-text--code",
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);
</script>
