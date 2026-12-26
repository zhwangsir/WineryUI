<script setup>
import { inject } from "vue";
import "../css/radio.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  label: String,
  value: [String, Number],
  name: String,
  disabled: Boolean,
});

const groupName = inject("wui-radio-group-name", undefined);
</script>

<template>
  <label class="wui-radio">
    <input
      type="radio"
      class="wui-radio__input"
      :value="props.value"
      :name="props.name ?? groupName"
      :disabled="props.disabled"
      v-bind="$attrs"
    />
    <span class="wui-radio__circle" aria-hidden="true"></span>
    <span v-if="props.label" class="wui-radio__label">{{ props.label }}</span>
  </label>
</template>
