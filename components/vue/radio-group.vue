<script setup>
import { provide } from "vue";
import "../css/radio.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({ name: String, vertical: Boolean });

provide("wui-radio-group-name", props.name);
</script>

<template>
  <div
    class="wui-radio-group"
    :class="{ 'wui-radio-group--vertical': props.vertical }"
    role="radiogroup"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>
