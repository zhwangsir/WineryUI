<script setup>
import { computed, ref, useAttrs, useId } from "vue";
import "../css/text-field.css";
import "../css/text-field-extra.css";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  label: String,
  hint: String,
  error: String,
  rows: { type: Number, default: 4 },
  id: String,
  required: Boolean,
  modelValue: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
});
const emit = defineEmits(["update:modelValue"]);
const attrs = useAttrs();

const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const inputId = computed(() => props.id ?? "wui-area-" + generatedId);
const messageId = computed(() =>
  props.error ? inputId.value + "-error" : props.hint ? inputId.value + "-hint" : undefined
);
const describedBy = computed(() => {
  const external = attrs["aria-describedby"];
  return [external, messageId.value].filter(Boolean).join(" ") || undefined;
});

const controlled = computed(() => props.modelValue !== undefined);
const innerValue = ref(props.defaultValue);
const currentValue = computed(() => {
  if (controlled.value) return props.modelValue;
  if (attrs.value !== undefined) return attrs.value;
  return innerValue.value;
});

function onInput(event) {
  if (!controlled.value && attrs.value === undefined) innerValue.value = event.target.value;
  emit("update:modelValue", event.target.value);
}
</script>

<template>
  <div class="wui-text-field" :class="{ 'wui-text-field--error': !!error }">
    <label v-if="label" class="wui-text-field__label" :for="inputId">{{ label }}</label>
    <textarea
      v-bind="$attrs"
      :id="inputId"
      :rows="rows"
      :value="currentValue"
      :required="required || undefined"
      class="wui-text-field__input wui-text-field__textarea"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      :aria-required="required || undefined"
      @input="onInput"
    />
    <p v-if="error" :id="messageId" class="wui-text-field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" :id="messageId" class="wui-text-field__hint">{{ hint }}</p>
  </div>
</template>
