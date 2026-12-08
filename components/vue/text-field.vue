<script setup>
import "../css/text-field.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({ label: String, hint: String, error: String, id: String });
const inputId = props.id ?? (props.label ? "wui-field-" + props.label : undefined);
</script>

<template>
  <div class="wui-text-field" :class="{ 'wui-text-field--error': !!error }">
    <label v-if="label" class="wui-text-field__label" :for="inputId">{{ label }}</label>
    <input :id="inputId" class="wui-text-field__input" v-bind="$attrs" />
    <p v-if="error" class="wui-text-field__error">{{ error }}</p>
    <p v-else-if="hint" class="wui-text-field__hint">{{ hint }}</p>
  </div>
</template>
