<script setup>
import "../css/checkbox.css";

defineOptions({ inheritAttrs: false });

defineProps({ label: String, id: String, required: Boolean });
</script>

<template>
  <label class="wui-checkbox">
    <input type="checkbox" class="wui-checkbox__input" :id="id" :aria-required="required" v-bind="$attrs" />
    <span class="wui-checkbox__box" aria-hidden="true"></span>
    <span v-if="label" class="wui-checkbox__label">{{ label }}</span>
  </label>
</template>
