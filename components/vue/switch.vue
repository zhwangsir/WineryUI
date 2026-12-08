<script setup>
import "../css/switch.css";

defineOptions({ inheritAttrs: false });

defineProps({ label: String, id: String });
</script>

<template>
  <label class="wui-switch">
    <input type="checkbox" role="switch" class="wui-switch__input" :id="id" v-bind="$attrs" />
    <span class="wui-switch__track" aria-hidden="true">
      <span class="wui-switch__knob"></span>
    </span>
    <span v-if="label" class="wui-switch__label">{{ label }}</span>
  </label>
</template>
