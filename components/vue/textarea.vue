<script setup>
import "../css/text-field.css";
import "../css/text-field-extra.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({ label: String, hint: String, error: String, rows: { type: Number, default: 4 }, id: String, required: Boolean });
const inputId = props.id ?? (props.label ? "wui-area-" + props.label : undefined);
const describedBy = inputId ? (props.error ? inputId + "-error" : props.hint ? inputId + "-hint" : undefined) : undefined;
</script>

<template>
  <div class="wui-text-field" :class="{ 'wui-text-field--error': !!error }">
    <label v-if="label" class="wui-text-field__label" :for="inputId">{{ label }}</label>
    <textarea
      :id="inputId"
      :rows="rows"
      class="wui-text-field__input wui-text-field__textarea"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      :aria-required="required || undefined"
      v-bind="$attrs"
    />
    <p v-if="error" :id="inputId + '-error'" class="wui-text-field__error">{{ error }}</p>
    <p v-else-if="hint" :id="inputId + '-hint'" class="wui-text-field__hint">{{ hint }}</p>
  </div>
</template>
