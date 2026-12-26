<script setup>
import { computed, ref, useAttrs, useId } from "vue";
import "../css/text-field.css";

defineOptions({ inheritAttrs: false });
const props = defineProps({ label: String, hint: String, error: String, id: String, required: Boolean, disabled: Boolean });
const emit = defineEmits(["focus", "blur"]);
const attrs = useAttrs();
const generatedId = useId();
const focused = ref(false);
const inputId = computed(() => props.id ?? "wui-field-" + generatedId);
const messageId = computed(() => props.error ? inputId.value + "-error" : props.hint ? inputId.value + "-hint" : undefined);
// useAttrs values update during rendering but are not reactive computed dependencies.
function describedBy() {
  return [...new Set([attrs["aria-describedby"], messageId.value].filter(Boolean).join(" ").split(/\s+/).filter(Boolean))].join(" ") || undefined;
}
function handleFocus(event) { focused.value = true; emit("focus", event); }
function handleBlur(event) { focused.value = false; emit("blur", event); }
</script>

<template>
  <div class="wui-text-field" :class="{
    'wui-text-field--error': !!error,
    'wui-text-field--focused': focused && !disabled,
    'wui-text-field--disabled': disabled,
  }">
    <label v-if="label" class="wui-text-field__label" :for="inputId">{{ label }}</label>
    <input
      v-bind="$attrs"
      :id="inputId"
      class="wui-text-field__input"
      :required="required"
      :disabled="disabled"
      :aria-invalid="error ? true : $attrs['aria-invalid']"
      :aria-describedby="describedBy()"
      :aria-required="required || undefined"
      :aria-disabled="disabled || undefined"
      @focus="handleFocus"
      @blur="handleBlur"
    />
    <p v-if="error" :id="messageId" class="wui-text-field__error">{{ error }}</p>
    <p v-else-if="hint" :id="messageId" class="wui-text-field__hint">{{ hint }}</p>
  </div>
</template>
