<script setup>
import { computed, inject } from "vue";
import "../css/radio.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  label: String,
  value: [String, Number],
  name: String,
  disabled: Boolean,
});

const groupName = inject("wui-radio-group-name", undefined);
const groupDisabled = inject(
  "wui-radio-group-disabled",
  computed(() => false)
);
const resolvedName = computed(() =>
  props.name !== undefined ? props.name : groupName ? groupName.value : undefined
);
const isDisabled = computed(() => Boolean(props.disabled || (groupDisabled && groupDisabled.value)));
</script>

<template>
  <label class="wui-radio" :class="{ 'wui-radio--disabled': isDisabled }">
    <input
      type="radio"
      class="wui-radio__input"
      :value="props.value"
      :name="resolvedName"
      :disabled="isDisabled"
      v-bind="$attrs"
    />
    <span class="wui-radio__circle" aria-hidden="true"></span>
    <span v-if="props.label" class="wui-radio__label">{{ props.label }}</span>
  </label>
</template>
