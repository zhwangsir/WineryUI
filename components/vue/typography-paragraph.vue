<template>
  <p v-bind="$attrs" :class="paraClass" :style="style">
    <strong v-if="strong"><slot /></strong>
    <u v-else-if="underline"><slot /></u>
    <del v-else-if="delete"><slot /></del>
    <code v-else-if="code"><slot /></code>
    <mark v-else-if="mark"><slot /></mark>
    <slot v-else />
  </p>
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

const paraClass = computed(() =>
  [
    "wui-typography-paragraph",
    props.type && `wui-typography-paragraph--${props.type}`,
    props.disabled && "wui-typography-paragraph--disabled",
    props.mark && "wui-typography-paragraph--mark",
    props.code && "wui-typography-paragraph--code",
    props.className,
  ]
    .filter(Boolean)
    .join(" ")
);
</script>
