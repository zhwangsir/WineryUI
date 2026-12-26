<script setup>
import { computed, provide } from "vue";
import "../css/radio.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({ name: String, vertical: Boolean, disabled: Boolean });

provide(
  "wui-radio-group-name",
  computed(() => props.name)
);
provide(
  "wui-radio-group-disabled",
  computed(() => Boolean(props.disabled))
);
</script>

<template>
  <div
    v-bind="$attrs"
    class="wui-radio-group"
    :class="{
      'wui-radio-group--vertical': props.vertical,
      'wui-radio-group--disabled': props.disabled,
    }"
    role="radiogroup"
    :aria-disabled="props.disabled || undefined"
  >
    <slot />
  </div>
</template>
